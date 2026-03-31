import * as ort from 'onnxruntime-web';


const CKPT_DIR = self.location.origin + "/MusicQuill";
ort.env.logLevel = "error";
ort.env.wasm.wasmPaths = self.location.origin + "/MusicQuill/wasm/";

let offlineMbtTestPromise: Promise<void> | null = null;

function tqdm(current: number, total: number, startTime: number) {
    const elapsed = (Date.now() - startTime) / 1000;
    const progress = (current / total) * 100;
    const itPerSec = (current / (elapsed + 1e-8)).toFixed(2);
    const remaining = ((total - current) / (current / elapsed)).toFixed(1);

    return `|${"#".repeat(Math.floor(progress / 5))}${"-".repeat(20 - Math.floor(progress / 5))}| ` +
        `${progress.toFixed(0)}% [${current}/${total}, ${itPerSec}it/s, etc: ${remaining}s]`;
}

export default class OfflineMBT {
    private encoderSession: ort.InferenceSession | null = null;
    private decoderSession: ort.InferenceSession | null = null;
    private static initPromise: Promise<void> | null = null;

    constructor(private modelPaths: { encoder: string, decoder: string } = {
        encoder: `${CKPT_DIR}/encoder.onnx`,
        decoder: `${CKPT_DIR}/decoder.onnx`
    }) { }

    async init() {
        if (OfflineMBT.initPromise) {
            return OfflineMBT.initPromise;
        }
        OfflineMBT.initPromise = (async () => {
            console.debug("Init offline MBT and running one-time test");

            this.encoderSession = await ort.InferenceSession.create(this.modelPaths.encoder, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: "extended",
            });

            this.decoderSession = await ort.InferenceSession.create(this.modelPaths.decoder, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: "extended",
            });

            // Run the test exactly once here
            await this.testModel();
            // console.debug("One-time test completed successfully");
        })();

        return OfflineMBT.initPromise;
    }

    async predict(midiTokens: number[], maxLen: number = -1) {
        if (!this.encoderSession || !this.decoderSession) throw new Error("Model not initialized");

        const batchSize = 1;
        const seqLenEnc = midiTokens.length;
        if (maxLen < 0) {
            maxLen = Math.floor(seqLenEnc / 2)
        }

        // 1. Prepare Encoder Inputs
        const encInput = new ort.Tensor('int64', BigInt64Array.from(midiTokens.map(BigInt)), [batchSize, seqLenEnc]);

        // enc_mask: [1, 1, 1, seqLenEnc] - All true (1) for no padding
        const encMask = new ort.Tensor('bool', new Uint8Array(seqLenEnc).fill(1), [batchSize, 1, 1, seqLenEnc]);

        // 2. Run Encoder (Once)
        const encFeats = await this.encoderSession.run({
            enc_input: encInput,
            enc_mask: encMask
        });

        // Store encoder outputs to reuse in every decoder step
        const { enc_hidden, enc_sin, enc_cos } = encFeats;

        // 3. Autoregressive Decoding Loop
        let generated = [this.BOS_TOKEN_ID]; // You'll get this from your tokenizer constants

        for (let i = 0; i < maxLen; i++) {
            const decInput = new ort.Tensor('int64', BigInt64Array.from(generated.map(BigInt)), [batchSize, generated.length]);

            // dec_mask: Optional if is_causal=true in model, but if required:
            // [1, 1, seqLen, seqLen]
            const decMask = new ort.Tensor('bool', new Uint8Array(generated.length ** 2).fill(1), [batchSize, 1, generated.length, generated.length]);

            const decoderFeats = await this.decoderSession.run({
                dec_input: decInput,
                enc_hidden: enc_hidden,
                enc_sin: enc_sin,
                enc_cos: enc_cos,
                dec_mask: decMask, // Matches your export signature
                enc_mask: encMask
            });

            // 4. Sample the last logit
            const logits = decoderFeats.logits; // [1, 1, vocab_size]
            const nextToken = this.greedySelect(logits);

            generated.push(nextToken);

            if (nextToken === this.EOS_TOKEN_ID) break;
        }

        return generated;
    }

    private greedySelect(logits: ort.Tensor): number {
        const data = logits.data as Float32Array;
        const len = data.length;

        let maxIdx = 0;
        let maxVal = data[0];

        for (let i = 1; i < len; ++i) {
            const val = data[i];
            if (val > maxVal) {
                maxVal = val;
                maxIdx = i;
            }
        }

        return maxIdx;
    }

    private async testModel() {
        const t = await fetch(`${CKPT_DIR}/test_offline.json`).then((r) => r.json());
        // const t = await fetch(`${CKPT_DIR}/test_offline_long.json`).then((r) => r.json());
        console.debug('Starting Offline MBT Test...', t);

        let totalError = 0;

        const encTokens = t['input_enc'][0]
        const decTokens = t['input_dec'][0]
        // let decTokens = t['input_dec'][0] // For debug - it currently produce 0 MSE.
        // decTokens[5] += 1 

        const expectedLogits = t['logits'][0]

        const batchSize = 1
        const seqLenEnc = encTokens.length

        // 1. Encoder pass
        const encInput = new ort.Tensor('int64', BigInt64Array.from(encTokens.map(BigInt)), [batchSize, seqLenEnc]);
        const encMask = new ort.Tensor('bool', new Uint8Array(seqLenEnc).fill(1), [batchSize, 1, 1, seqLenEnc]);
        const encFeats = await this.encoderSession!.run({
            enc_input: encInput,
            enc_mask: encMask
        });

        const { enc_hidden, enc_sin, enc_cos } = encFeats;
        const startTime = Date.now();
        const total = decTokens.length - 1;

        // 2. Decoding: logits sampling through teacher forcing 
        for (let i = 0; i < decTokens.length - 1; i++) {
            if ((i + 1) % Math.max(Math.round(total / 4), 8) === 0 || i === total - 1) { // Log every 5 steps to avoid lag
                console.debug(tqdm(i + 1, total, startTime));
            }
            const currentInput = decTokens.slice(0, i + 1);
            const decInput = new ort.Tensor('int64', BigInt64Array.from(currentInput.map(BigInt)), [batchSize, currentInput.length]);
            // decMask is not used (ignored, replaced with is_causal. But ONNX does not accept None input)
            const decMask = new ort.Tensor('bool', new Uint8Array(currentInput.length ** 2).fill(1), [batchSize, 1, currentInput.length, currentInput.length]);

            const decoderFeats = await this.decoderSession!.run({
                dec_input: decInput,
                enc_hidden: enc_hidden,
                enc_sin: enc_sin,
                enc_cos: enc_cos,
                dec_mask: decMask, // Matches your export signature
                enc_mask: encMask
            });

            // Sample last token's logits
            const actualLogits = decoderFeats.logits.data as Float32Array
            const targetLogits = expectedLogits[i];

            // Calculate MSE
            let stepError = 0;
            for (let j = 0; j < actualLogits.length; j++) {
                stepError += Math.pow(actualLogits[j] - targetLogits[j], 2);
            }
            totalError += (stepError / actualLogits.length);
            // console.debug(`Step ${i}: Logit MSE = ${(stepError / actualLogits.length).toFixed(6)}`);
        }
        const avgError = totalError / (decTokens.length - 1);
        console.info(`Offline Test Finished. Average Logit MSE: ${avgError.toFixed(6)}`);

        if (avgError > 0.01) {
            throw new Error(`Model accuracy test failed. High MSE: ${avgError}`);
        }
    }

    private get BOS_TOKEN_ID() { return 1; } // TODO: Sync with python tokenizer
    private get EOS_TOKEN_ID() { return 2; }
}