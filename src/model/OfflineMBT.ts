import * as ort from 'onnxruntime-web';
import MultBPTokenizer, { DT_TOKEN_CONFIG } from './MidiTokenizer'


const origin = typeof self !== 'undefined' ? self.location.origin : 'http://localhost:3000';
const CKPT_DIR = origin + "/MusicQuill";
ort.env.logLevel = "error";
ort.env.wasm.wasmPaths = origin + "/MusicQuill/wasm/";
ort.env.wasm.simd = true;

let offlineMbtTestPromise: Promise<void> | null = null;

function assert(condition: boolean, message: string): asserts condition {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

function tqdm(current: number, total: number, startTime: number) {
    const elapsed = (Date.now() - startTime) / 1000;
    const progress = (current / total) * 100;
    const itPerSec = (current / (elapsed + 1e-8)).toFixed(2);
    const remaining = ((total - current) / (current / elapsed)).toFixed(1);

    return `|${"#".repeat(Math.floor(progress / 5))}${"-".repeat(20 - Math.floor(progress / 5))}| ` +
        `${progress.toFixed(0)}% [${current}/${total}, ${itPerSec}it/s, elapsed: ${elapsed}, etc: ${remaining}s]`;
}

export default class OfflineMBT {
    public tokenizer: MultBPTokenizer = new MultBPTokenizer(DT_TOKEN_CONFIG)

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
            console.debug("Init offline MBT and run one-time test");

            this.encoderSession = await ort.InferenceSession.create(this.modelPaths.encoder, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: "extended",
            });

            this.decoderSession = await ort.InferenceSession.create(this.modelPaths.decoder, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: "extended",
            });

            await this.testModel();
            // await this.testHintedGeneration();
            // await this.testSample();
        })();

        return OfflineMBT.initPromise;
    }

    /**
     * Predict beat tokens given tokenized MIDI notes
     * - 2 beat tokens per midi note, (pitch, time) => (tactus, tatum)
     * @param midiTokens sequence of tokenized MIDI notes
     * @param maxLen max number of notes to predict (this is n_notes)
     * @param prevBeatTokens If you want to hint the model with its past predictions!
     * @returns 
     */
    async predict(midiTokens: number[], maxNote: number = -1, prevBeatTokens: number[] | null = null) {
        if (!this.encoderSession || !this.decoderSession) throw new Error("Model not initialized");
        const prevBeatTokenLen = prevBeatTokens == null ? 0 : prevBeatTokens.length

        // 0. Sanity Checks
        assert(prevBeatTokenLen <= midiTokens.length, "prev beat tokens cannot exceed input midi token num!")
        assert(prevBeatTokenLen % 2 == 0, `${prevBeatTokenLen}: if prev token provided, it must be pairs of beat tokens`)

        let maxNewLen = maxNote * 2
        if (maxNote < 0) {
            maxNewLen = Math.floor((midiTokens.length - prevBeatTokenLen) / 2) * 2 // Assuming 2 tokens per note, 2 beat token per note
        }
        assert(prevBeatTokenLen + maxNewLen <= midiTokens.length, "can only generate up to provided midi token length")

        const batchSize = 1;
        const seqLenEnc = midiTokens.length;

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
        let generated = [this.BOS_TOKEN_ID, ...(prevBeatTokens ?? [])];
        const promptLen = generated.length;

        const startTime = Date.now();
        const total = maxNewLen;
        console.group(`Offline MBT Inference Progress: ${total} steps`); // Starts a group
        for (let i = 0; i < maxNewLen; i++) {
            if ((i + 1) % Math.max(Math.round(total / 4), 8) === 0 || i === total - 1) { // Log every 5 steps to avoid lag
                console.info(tqdm(i + 1, total, startTime));
            }

            const decInput = new ort.Tensor('int64', BigInt64Array.from(generated.map(BigInt)), [batchSize, generated.length]);
            // decMask is for placeholder only. ONNX complains about mask=None. Decoder has torch.SDPA handle is_causal for masking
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
        console.groupEnd(); // Closes the group

        return generated;
    }

    private greedySelect(logits: ort.Tensor): number {
        const data = logits.data as Float32Array;
        const dims = logits.dims; // e.g., [1, seq_len, vocab]

        const batchSize = Number(dims[0]); // should b 1
        const seqLen = Number(dims[1]);
        const vocabSize = Number(dims[2]);

        // We want the last token of the first batch
        const lastTokenIdx = seqLen - 1;
        const offset = lastTokenIdx * vocabSize;

        let maxIdx = 0;
        let maxVal = data[offset];

        for (let i = 1; i < vocabSize; i++) {
            const val = data[offset + i];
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
        console.group(`Inference Progress: ${total} steps`); // Starts a group
        // 2. Decoding: logits sampling through teacher forcing 
        for (let i = 0; i < decTokens.length - 1; i++) {
            if ((i + 1) % Math.max(Math.round(total / 4), 8) === 0 || i === total - 1) { // Log every 5 steps to avoid lag
                console.info(tqdm(i + 1, total, startTime));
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
        console.groupEnd(); // Closes the group
        const avgError = totalError / (decTokens.length - 1);

        if (avgError > 0.01) {
            throw new Error(`Model accuracy test failed. High MSE: ${avgError}`);
        }
        console.info(`OfflineMBT passed decoder test. Average Logit MSE: ${avgError.toFixed(6)}`);
    }

    private async testHintedGeneration() {
        // const t = await fetch(`${CKPT_DIR}/test_offline.json`).then((r) => r.json());
        const t = await fetch(`${CKPT_DIR}/test_offline_long.json`).then((r) => r.json());
        console.debug('Starting Offline MBT Test...', t);

        let totalError = 0;

        const encTokens = t['input_enc'][0]
        const decTokens = t['input_dec'][0]

        const expectedLogits = t['logits'][0]

        const batchSize = 1
        const seqLenEnc = encTokens.length

        const contextLen = 16 // N tokens, not n notes
        const maxNotes = (encTokens.length - contextLen) / 2
        const decContext = decTokens.slice(1, contextLen + 1) // Exclude bos token (will be appended in predict)

        const predBeatTokens = await this.predict(encTokens, maxNotes, decContext)
        // const predBeatTokens = await this.predict(encTokens, -1, decContext)
        const actualPredTokens = predBeatTokens.slice(1 + contextLen)
        const targetBeatTokens = decTokens.slice(contextLen + 1) // Careful about BOS token at the beginning
        let matches = 0;
        for (let i = 0; i < targetBeatTokens.length; i++) {
            if (actualPredTokens[i] === targetBeatTokens[i]) {
                matches++;
            } else {
                console.error(`Mismatch at index ${i}: Expected ${targetBeatTokens[i]}, got ${actualPredTokens[i]}`);
            }
        }
        const accuracy = (matches / targetBeatTokens.length) * 100;
        console.debug("pred beat tokens:", predBeatTokens)

        console.debug(`OfflineMBT testHintedGeneration accuracy: ${accuracy.toFixed(2)}%`);
        if (accuracy < 98) {
            throw Error(`OfflineMBT testHintedGeneration failed with accuracy ${accuracy.toFixed(2)}`)
        }
        console.info("OfflineMBT Passed hinted generation test")
    }

    private async testSample() {
        const startTime = performance.now()
        const generated = await this.predict(smplTokens)
        const beatPhase = this.tokenizer.decodeBeat(generated)
        console.debug("Offline MBT: time to quantize 64 notes:", ((performance.now() - startTime) / 1000).toFixed(3))

        let correctTokens = 0;
        const tokenLen = Math.min(generated.length, smplDec.length);
        // console.debug("Generated tokens:", generated)
        // console.debug("Pred beat phase:", beatPhase)

        for (let i = 0; i < tokenLen; i++) {
            if (generated[i] === smplDec[i]) {
                correctTokens++;
            }
        }
        const tokenAcc = (correctTokens / smplDec.length) * 100;

        let correctBeats = 0;
        const beatLen = Math.min(beatPhase.length, smplBeats.length);

        for (let i = 0; i < beatLen; i++) {
            const [genTactus, genTatum] = beatPhase[i];
            const [targetTactus, targetTatum] = smplBeats[i];

            if (genTactus === targetTactus && genTatum === targetTatum) {
                correctBeats++;
            }
        }
        const beatAcc = smplBeats.length > 0 ? (correctBeats / smplBeats.length) * 100 : 0;

        // 4. Print Results
        console.debug(`--- Offline MBT Sanity Check ---`);
        console.debug(`Token Accuracy: ${tokenAcc.toFixed(2)}% (${correctTokens}/${smplDec.length})`);
        console.debug(`Beat Accuracy:  ${beatAcc.toFixed(2)}% (${correctBeats}/${smplBeats.length})`);
        if (tokenAcc < 98 || beatAcc < 98) {
            throw Error("Greedy sample accuracy test failed.")
        }
        console.info("OfflineMBT Passed sampling test")
    }

    private get BOS_TOKEN_ID() { return this.tokenizer.bosToken(); } // TODO: Sync with python tokenizer
    private get EOS_TOKEN_ID() { return this.tokenizer.eosToken(); }

    public async dispose() {
        if (this.encoderSession) {
            // .release() is the ORT method to free GPU/WASM resources
            await this.encoderSession.release();
            this.encoderSession = null;

            if (this.decoderSession) {
                await this.decoderSession.release();
                this.decoderSession = null;
            }
        }
    }
}

const smplTokens = [80, 88, 68, 88, 56, 90, 44, 89, 78, 99, 76, 99, 75, 100, 73, 100, 37, 89, 85, 88, 49, 88, 75, 103, 72, 103, 73, 102, 69, 95, 66, 89, 75, 88, 76, 102, 73, 102, 75, 98, 68, 98, 64, 88, 76, 89, 78, 100, 75, 101, 76, 104, 63, 98, 66, 88, 78, 89, 80, 101, 76, 100, 78, 99, 64, 99, 80, 89, 61, 88, 81, 99, 80, 102, 85, 103, 66, 96, 61, 89, 57, 88, 78, 89, 80, 99, 78, 103, 85, 101, 76, 98, 64, 90, 56, 88, 61, 88, 78, 98, 76, 98, 85, 100, 75, 98, 61, 91, 63, 88, 54, 88, 76, 100, 75, 97, 49, 98, 85, 91, 56, 92, 73, 92, 64, 91, 80, 98]
const smplDec = [374, 345, 349, 345, 349, 345, 349, 345, 349, 345, 355, 345, 361, 345,
    367, 346, 349, 346, 349, 346, 349, 346, 349, 346, 355, 346, 361, 346,
    367, 347, 349, 347, 349, 347, 349, 347, 355, 347, 361, 347, 367, 344,
    349, 344, 349, 344, 349, 344, 355, 344, 361, 344, 367, 345, 349, 345,
    349, 345, 349, 345, 355, 345, 361, 345, 367, 346, 349, 346, 349, 346,
    349, 346, 355, 346, 361, 346, 367, 347, 349, 347, 349, 347, 349, 347,
    349, 347, 355, 347, 361, 347, 367, 344, 349, 344, 349, 344, 349, 344,
    349, 344, 355, 344, 361, 344, 367, 345, 349, 345, 349, 345, 349, 345,
    349, 345, 355, 345, 361, 346, 349, 345, 367, 346, 349, 346, 349, 346,
    349, 346, 355]
const smplBeats = [[1, 0], [1, 0], [1, 0], [1, 0], [1, 6], [1, 12], [1, 18], [2, 0], [2, 0], [2, 0], [2, 0], [2, 6], [2, 12], [2, 18], [3, 0], [3, 0], [3, 0], [3, 6], [3, 12], [3, 18], [0, 0], [0, 0], [0, 0], [0, 6], [0, 12], [0, 18], [1, 0], [1, 0], [1, 0], [1, 6], [1, 12], [1, 18], [2, 0], [2, 0], [2, 0], [2, 6], [2, 12], [2, 18], [3, 0], [3, 0], [3, 0], [3, 0], [3, 6], [3, 12], [3, 18], [0, 0], [0, 0], [0, 0], [0, 0], [0, 6], [0, 12], [0, 18], [1, 0], [1, 0], [1, 0], [1, 0], [1, 6], [1, 12], [2, 0], [1, 18], [2, 0], [2, 0], [2, 0], [2, 6]]

