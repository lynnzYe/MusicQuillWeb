import * as ort from 'onnxruntime-web';
import MultBPTokenizer, { DT_TOKEN_CONFIG } from './MidiTokenizer'
import { Tqdm } from '../util/util'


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

export default class OfflineMBT {
    public tokenizer: MultBPTokenizer = new MultBPTokenizer(DT_TOKEN_CONFIG)

    private encoderSession: ort.InferenceSession | null = null;
    // We use two decoder session to handle first pass no KV cache later cached - ONNX does not like conditional, plus disk/memory cost negligible
    private decoderInitSession: ort.InferenceSession | null = null;
    private decoderIterSession: ort.InferenceSession | null = null;

    private static initPromise: Promise<void> | null = null;

    constructor(private modelPaths: { encoder: string, decoderInit: string, decoderIter: string } = {
        encoder: `${CKPT_DIR}/encoder.onnx`,
        decoderInit: `${CKPT_DIR}/decoder_init.onnx`,
        decoderIter: `${CKPT_DIR}/decoder_iter.onnx`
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

            this.decoderInitSession = await ort.InferenceSession.create(this.modelPaths.decoderInit, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: "extended",
            });

            this.decoderIterSession = await ort.InferenceSession.create(this.modelPaths.decoderIter, {
                executionProviders: ['wasm'],
                graphOptimizationLevel: "extended",
            });
            await this.testModel();
            // await this.testHintedGeneration();
            // await this.testSample();
        })();

        return OfflineMBT.initPromise;
    }


    async predict(midiTokens: number[], maxNote: number = -1, prevBeatTokens: number[] | null = null) {
        if (!this.encoderSession || !this.decoderInitSession || !this.decoderIterSession) throw new Error("Model not initialized");
        const prevBeatTokenLen = prevBeatTokens == null ? 0 : prevBeatTokens.length

        const nLayers = 3;
        const nHeads = 4;
        const batchSize = 1;

        // 0. Sanity Checks
        assert(prevBeatTokenLen <= midiTokens.length, "prev beat tokens cannot exceed input midi token num!")
        assert(prevBeatTokenLen % 2 == 0, `${prevBeatTokenLen}: if prev token provided, it must be pairs of beat tokens`)
        let maxNewLen = maxNote * 2
        if (maxNote < 0) {
            maxNewLen = Math.floor((midiTokens.length - prevBeatTokenLen) / 2) * 2 // Assuming 2 tokens per note, 2 beat token per note
        }
        assert(prevBeatTokenLen + maxNewLen <= midiTokens.length, "can only generate up to provided midi token length")

        const seqLenEnc = midiTokens.length;

        // 1. Run Encoder (Once)
        const encInput = new ort.Tensor('int64', BigInt64Array.from(midiTokens.map(BigInt)), [batchSize, seqLenEnc]);
        const encMask = new ort.Tensor('bool', new Uint8Array(seqLenEnc).fill(1), [batchSize, 1, 1, seqLenEnc]);
        const { enc_hidden, enc_sin, enc_cos } = await this.encoderSession.run({ enc_input: encInput, enc_mask: encMask });

        // 2. Run Initial Decoder Once
        let generated = [this.BOS_TOKEN_ID, ...(prevBeatTokens ?? [])];
        const initPosOffset = new ort.Tensor('int64', BigInt64Array.from([0n]), [batchSize, 1]);
        const initDecInputs: Record<string, ort.Tensor> = {
            dec_input: new ort.Tensor('int64', BigInt64Array.from(generated.map(BigInt)), [batchSize, generated.length]),
            enc_hidden, enc_sin, enc_cos,
            enc_mask: encMask,
            position_offset: initPosOffset,
        };

        const initResult = await this.decoderInitSession.run(initDecInputs)
        let nextToken = this.greedySelect(initResult.logits); // Assuming greedySelect handles [1, seq, vocab] or [1, 1, vocab]
        // Initialize KV Caches from the prefill pass
        let currentKVCaches: Record<string, ort.Tensor> = {};
        for (let l = 0; l < nLayers; l++) {
            currentKVCaches[`past_sk_${l}`] = initResult[`new_sk_${l}`];
            currentKVCaches[`past_sv_${l}`] = initResult[`new_sv_${l}`];
            currentKVCaches[`past_ck_${l}`] = initResult[`new_ck_${l}`];
            currentKVCaches[`past_cv_${l}`] = initResult[`new_cv_${l}`];
        }

        // Prepare for Iteration
        const tqdm = new Tqdm()
        // After prefill, the next token we predict is based on the LAST logit of initResult
        generated.push(nextToken);

        // In the iterative loop, we only feed the single newest token predicted
        let nextTokenInput = [nextToken];

        for (let i = 1; i < maxNewLen; i++) {
            if ((i + 1) % 5 === 0) console.info(tqdm.update(i, maxNewLen));

            const seqLen = 1; // Always 1 for iterative decoding
            const totalSeqLen = generated.length; // Total history including the token we are about to process

            const decInput = new ort.Tensor('int64', BigInt64Array.from(nextTokenInput.map(BigInt)), [batchSize, seqLen]);

            // dec_mask: the new token can see all previous tokens (totalSeqLen)
            const decMask = new ort.Tensor('bool', new Uint8Array(totalSeqLen).fill(1), [batchSize, 1, 1, totalSeqLen]);

            // IMPORTANT: The position offset for RoPE must be the index of the current token
            // If 'generated' length is 5, and we are processing the 5th token, its index is 4.
            const iterPosOffset = new ort.Tensor('int64', BigInt64Array.from([BigInt(totalSeqLen - 1)]), [batchSize, 1]);

            const inputs: Record<string, ort.Tensor> = {
                dec_input: decInput,
                enc_hidden, enc_sin, enc_cos,
                dec_mask: decMask,
                enc_mask: encMask,
                position_offset: iterPosOffset,
                ...currentKVCaches
            };

            const result = await this.decoderIterSession.run(inputs);

            // Update Token
            nextToken = this.greedySelect(result.logits);
            generated.push(nextToken);
            nextTokenInput = [nextToken];

            // Update KV Caches for next iteration
            for (let l = 0; l < nLayers; l++) {
                currentKVCaches[`past_sk_${l}`] = result[`new_sk_${l}`];
                currentKVCaches[`past_sv_${l}`] = result[`new_sv_${l}`];
                currentKVCaches[`past_ck_${l}`] = result[`new_ck_${l}`];
                currentKVCaches[`past_cv_${l}`] = result[`new_cv_${l}`];
            }

            if (nextToken === this.EOS_TOKEN_ID) break;
        }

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
        const t = await fetch(`${CKPT_DIR}/test_offline_long.json`).then((r) => r.json());
        console.debug('Starting Decoder Test (KV-Cached)...');

        const encTokens = t['input_enc'][0];
        const decTokens = t['input_dec'][0];
        const expectedLogits = t['logits'][0]; // Shape: [Seq, 1, Vocab]

        const batchSize = 1;
        const seqLenEnc = encTokens.length;
        const nDecLayers = 3;

        // 1. Encoder pass
        const encInput = new ort.Tensor('int64', BigInt64Array.from(encTokens.map(BigInt)), [batchSize, seqLenEnc]);
        const encMask = new ort.Tensor('bool', new Uint8Array(seqLenEnc).fill(1), [batchSize, 1, 1, seqLenEnc]);

        const encFeats = await this.encoderSession!.run({
            enc_input: encInput,
            enc_mask: encMask
        }) as Record<string, ort.Tensor>;

        const { enc_hidden, enc_sin, enc_cos } = encFeats;
        // console.debug('Encoder result received');

        let currentKVCaches: Record<string, ort.Tensor> = {};
        let totalMSE = 0;

        // --- STEP 0: INITIAL DECODER PASS (Prefill) ---
        // In Python check_onnx_gen: current_dec_input = dec_tokens[:, 0:1]
        const initDecInput = new ort.Tensor('int64', BigInt64Array.from([BigInt(decTokens[0])]), [batchSize, 1]);
        const initPosOffset = new ort.Tensor('int64', BigInt64Array.from([0n]), [batchSize, 1]);

        const initResult = await this.decoderInitSession!.run({
            dec_input: initDecInput,
            enc_hidden, enc_sin, enc_cos,
            enc_mask: encMask,
            position_offset: initPosOffset
        }) as Record<string, ort.Tensor>;
        // console.debug('Initial decoder pass');

        // Update caches from Init
        for (let l = 0; l < nDecLayers; l++) {
            currentKVCaches[`past_sk_${l}`] = initResult[`new_sk_${l}`];
            currentKVCaches[`past_sv_${l}`] = initResult[`new_sv_${l}`];
            currentKVCaches[`past_ck_${l}`] = initResult[`new_ck_${l}`];
            currentKVCaches[`past_cv_${l}`] = initResult[`new_cv_${l}`];
        }

        // Compare Step 0 Logits
        totalMSE += this.calculateMSE(initResult.logits.data as Float32Array, expectedLogits[0]);
        initResult.logits.dispose();

        // --- STEPS 1 to N: ITERATIVE DECODER PASS ---
        const startTime = performance.now();
        const totalSteps = expectedLogits.length;
        const iterInputNames = this.decoderIterSession!.inputNames; // Get expected input names

        console.group("Iter Dec Inference")
        const tqdm = new Tqdm()
        for (let i = 1; i < totalSteps; i++) {
            if ((i + 1) % 16 === 0) console.debug(tqdm.update(i, totalSteps));

            const decInput = new ort.Tensor('int64', BigInt64Array.from([BigInt(decTokens[i])]), [batchSize, 1]);
            const posOffset = new ort.Tensor('int64', BigInt64Array.from([BigInt(i)]), [batchSize, 1]);
            const decMask = new ort.Tensor('bool', new Uint8Array(i + 1).fill(1), [batchSize, 1, 1, i + 1]);

            // 1. Build base inputs
            const iterInputs: Record<string, ort.Tensor> = {
                dec_input: decInput,
                enc_hidden, enc_sin, enc_cos,
                dec_mask: decMask,
                enc_mask: encMask,
                position_offset: posOffset,
            };

            // 2. Map KV caches to required names (Handling the _orig suffix just like Python)
            for (let l = 0; l < nDecLayers; l++) {
                const cacheTypes = ['sk', 'sv', 'ck', 'cv'];
                for (const cacheType of cacheTypes) {
                    const pastKey = `past_${cacheType}_${l}`;
                    const newKey = `new_${cacheType}_${l}`;
                    const cacheTensor = currentKVCaches[pastKey];

                    if (iterInputNames.includes(pastKey)) {
                        iterInputs[pastKey] = cacheTensor;
                    } else if (iterInputNames.includes(`${newKey}_orig`)) {
                        iterInputs[`${newKey}_orig`] = cacheTensor;
                    } else if (iterInputNames.includes(newKey)) {
                        iterInputs[newKey] = cacheTensor;
                    }
                }
            }

            // 3. Run inference
            const result = await this.decoderIterSession!.run(iterInputs) as Record<string, ort.Tensor>;

            // 4. Parity Check
            const stepMSE = this.calculateMSE(result.logits.data as Float32Array, expectedLogits[i]);
            totalMSE += stepMSE

            // 5. Update KV Caches
            const oldCaches = currentKVCaches;
            const newCaches: Record<string, ort.Tensor> = {};

            for (let l = 0; l < nDecLayers; l++) {
                newCaches[`past_sk_${l}`] = result[`new_sk_${l}`];
                newCaches[`past_sv_${l}`] = result[`new_sv_${l}`];
                newCaches[`past_ck_${l}`] = result[`new_ck_${l}`];
                newCaches[`past_cv_${l}`] = result[`new_cv_${l}`];
            }

            // 6. Dispose ALL unused tensors to prevent WASM OOM hangs
            Object.values(oldCaches).forEach(t => t.dispose());
            decInput.dispose();
            posOffset.dispose();
            decMask.dispose();

            // CRITICAL: Dispose logits! It is recreated every step and not carried forward.
            result.logits.dispose();

            currentKVCaches = newCaches;
        }
        console.groupEnd()
        if (totalMSE > 0.015) {
            throw Error(`OfflineMBT test failed with total MSE ${totalMSE.toFixed(4)}`)
        }
        const finalAvgMSE = totalMSE / totalSteps;
        console.info(`✅ Decoder Test Passed. Total MSE: ${totalMSE.toFixed(5)}, Average MSE: ${finalAvgMSE.toFixed(5)}`);
    }

    /**
     * Helper to calculate Mean Squared Error between two logit arrays
     */
    private calculateMSE(actual: Float32Array, expected: number[]): number {
        let mse = 0;
        for (let j = 0; j < actual.length; j++) {
            mse += Math.pow(actual[j] - expected[j], 2);
        }
        return mse / actual.length;
    }

    private async testHintedGeneration() {
        // const t = await fetch(`${CKPT_DIR}/test_offline_short.json`).then((r) => r.json());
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

            if (this.decoderInitSession) {
                await this.decoderInitSession.release();
                this.decoderInitSession = null;
            }
            if (this.decoderIterSession) {
                await this.decoderIterSession.release();
                this.decoderIterSession = null;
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

