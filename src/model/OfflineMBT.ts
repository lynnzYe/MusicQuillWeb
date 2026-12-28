import * as ort from 'onnxruntime-web';
import MultBPTokenizer, { DT_TOKEN_CONFIG } from './MidiTokenizer'
import { Tqdm } from '../util/util'


const origin = typeof self !== 'undefined' ? self.location.origin : 'http://localhost:3000';
const CKPT_DIR = origin + "/MusicQuillWeb";
ort.env.logLevel = "error";
ort.env.wasm.wasmPaths = origin + "/MusicQuillWeb/wasm/";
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
            // await this.testModel();
            // await this.testHintedGeneration();
            await this.testSample();
        })();

        return OfflineMBT.initPromise;
    }


    async predict(midiTokens: number[], maxNote: number = -1, prevBeatTokens: number[] | null = null) {
        if (!this.encoderSession || !this.decoderInitSession || !this.decoderIterSession) {
            throw new Error("Model not initialized");
        }

        const nLayers = 3;
        const batchSize = 1;
        const iterInputNames = this.decoderIterSession.inputNames;

        // 0. Setup and Constraints
        const prevBeatTokenLen = prevBeatTokens?.length ?? 0;
        let maxNewLen = maxNote < 0
            ? Math.floor((midiTokens.length - prevBeatTokenLen) / 2) * 2
            : maxNote * 2;
        const seqLenEnc = midiTokens.length;

        // Declare long-lived tensors outside the try block so 'finally' can see them
        let encInput: ort.Tensor | null = null;
        let encMask: ort.Tensor | null = null;
        let encFeats: Record<string, ort.Tensor> | null = null;
        let currentKVCaches: Record<string, ort.Tensor> = {};

        try {
            // 1. Run Encoder
            encInput = new ort.Tensor('int64', BigInt64Array.from(midiTokens.map(BigInt)), [batchSize, seqLenEnc]);
            encMask = new ort.Tensor('bool', new Uint8Array(seqLenEnc).fill(1), [batchSize, 1, 1, seqLenEnc]);
            encFeats = await this.encoderSession.run({ enc_input: encInput, enc_mask: encMask });
            const { enc_hidden, enc_sin, enc_cos } = encFeats;

            // 2. Initial Decoder Pass (Prefill)
            let generated = [this.BOS_TOKEN_ID, ...(prevBeatTokens ?? [])];
            const initPosOffset = new ort.Tensor('int64', BigInt64Array.from([0n]), [batchSize, 1]);
            const initDecInput = new ort.Tensor('int64', BigInt64Array.from(generated.map(BigInt)), [batchSize, generated.length]);

            const initResult = await this.decoderInitSession.run({
                dec_input: initDecInput,
                enc_hidden, enc_sin, enc_cos,
                enc_mask: encMask,
                position_offset: initPosOffset,
            });

            // Extract first prediction and init KV Caches
            let nextToken = this.greedySelect(initResult.logits);

            for (let l = 0; l < nLayers; l++) {
                currentKVCaches[`past_sk_${l}`] = initResult[`new_sk_${l}`];
                currentKVCaches[`past_sv_${l}`] = initResult[`new_sv_${l}`];
                currentKVCaches[`past_ck_${l}`] = initResult[`new_ck_${l}`];
                currentKVCaches[`past_cv_${l}`] = initResult[`new_cv_${l}`];
            }

            // Cleanup Init inputs
            initPosOffset.dispose();
            initDecInput.dispose();

            // FIX #3: Iterate over initResult and dispose of ANYTHING we didn't save to currentKVCaches
            for (const key in initResult) {
                if (!Object.values(currentKVCaches).includes(initResult[key])) {
                    initResult[key].dispose();
                }
            }

            // 3. Iterative Decoding
            console.group("Dec Predict")
            const tqdm = new Tqdm();
            for (let i = 0; i < maxNewLen; i++) {
                if ((i + 1) % 5 === 0) console.debug(tqdm.update(i, maxNewLen));

                generated.push(nextToken);
                if (nextToken === this.EOS_TOKEN_ID) break;

                const currentSeqLen = generated.length;

                // Declare these here so we can reliably clean them up at the end of the loop
                const decInput = new ort.Tensor('int64', BigInt64Array.from([BigInt(nextToken)]), [batchSize, 1]);
                const decMask = new ort.Tensor('bool', new Uint8Array(currentSeqLen).fill(1), [batchSize, 1, 1, currentSeqLen]);
                const iterPosOffset = new ort.Tensor('int64', BigInt64Array.from([BigInt(currentSeqLen - 1)]), [batchSize, 1]);

                const inputs: Record<string, ort.Tensor> = {
                    dec_input: decInput,
                    enc_hidden, enc_sin, enc_cos,
                    dec_mask: decMask,
                    enc_mask: encMask,
                    position_offset: iterPosOffset,
                };

                for (let l = 0; l < nLayers; l++) {
                    ['sk', 'sv', 'ck', 'cv'].forEach(type => {
                        const pastKey = `past_${type}_${l}`;
                        const newKey = `new_${type}_${l}`;
                        const cache = currentKVCaches[pastKey];

                        if (iterInputNames.includes(pastKey)) inputs[pastKey] = cache;
                        else if (iterInputNames.includes(`${newKey}_orig`)) inputs[`${newKey}_orig`] = cache;
                        else if (iterInputNames.includes(newKey)) inputs[newKey] = cache;
                    });
                }

                const result = await this.decoderIterSession.run(inputs);

                const oldCaches = currentKVCaches;
                nextToken = this.greedySelect(result.logits);

                const newCaches: Record<string, ort.Tensor> = {};
                for (let l = 0; l < nLayers; l++) {
                    newCaches[`past_sk_${l}`] = result[`new_sk_${l}`];
                    newCaches[`past_sv_${l}`] = result[`new_sv_${l}`];
                    newCaches[`past_ck_${l}`] = result[`new_ck_${l}`];
                    newCaches[`past_cv_${l}`] = result[`new_cv_${l}`];
                }

                // Disposal Logic inside loop
                Object.values(oldCaches).forEach(t => t.dispose());
                decInput.dispose();
                decMask.dispose();
                iterPosOffset.dispose();

                // FIX #3 (Iterative): Dispose anything in result we aren't saving
                for (const key in result) {
                    if (!Object.values(newCaches).includes(result[key])) {
                        result[key].dispose();
                    }
                }

                currentKVCaches = newCaches;
            }
            console.groupEnd()

            return generated;

        } finally {
            // GUARANTEED CLEANUP: This runs even if an error is thrown, or if the loop 'breaks' early
            encInput?.dispose();
            encMask?.dispose();
            if (encFeats) {
                Object.values(encFeats).forEach(t => t.dispose());
            }
            Object.values(currentKVCaches).forEach(t => t.dispose());
        }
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
        const expectedLogits = t['logits'][0];

        const batchSize = 1;
        const seqLenEnc = encTokens.length;
        const nDecLayers = 3;

        // Declare long-lived tensors outside try block
        let encInput: ort.Tensor | null = null;
        let encMask: ort.Tensor | null = null;
        let encFeats: Record<string, ort.Tensor> | null = null;
        let currentKVCaches: Record<string, ort.Tensor> = {};

        let initDecInput: ort.Tensor | null = null;
        let initPosOffset: ort.Tensor | null = null;

        try {
            // 1. Encoder pass
            encInput = new ort.Tensor('int64', BigInt64Array.from(encTokens.map(BigInt)), [batchSize, seqLenEnc]);
            encMask = new ort.Tensor('bool', new Uint8Array(seqLenEnc).fill(1), [batchSize, 1, 1, seqLenEnc]);

            encFeats = await this.encoderSession!.run({
                enc_input: encInput,
                enc_mask: encMask
            }) as Record<string, ort.Tensor>;

            const { enc_hidden, enc_sin, enc_cos } = encFeats;

            let totalMSE = 0;

            // --- STEP 0: INITIAL DECODER PASS (Prefill) ---
            initDecInput = new ort.Tensor('int64', BigInt64Array.from([BigInt(decTokens[0])]), [batchSize, 1]);
            initPosOffset = new ort.Tensor('int64', BigInt64Array.from([0n]), [batchSize, 1]);

            const initResult = await this.decoderInitSession!.run({
                dec_input: initDecInput,
                enc_hidden, enc_sin, enc_cos,
                enc_mask: encMask,
                position_offset: initPosOffset
            }) as Record<string, ort.Tensor>;

            for (let l = 0; l < nDecLayers; l++) {
                currentKVCaches[`past_sk_${l}`] = initResult[`new_sk_${l}`];
                currentKVCaches[`past_sv_${l}`] = initResult[`new_sv_${l}`];
                currentKVCaches[`past_ck_${l}`] = initResult[`new_ck_${l}`];
                currentKVCaches[`past_cv_${l}`] = initResult[`new_cv_${l}`];
            }

            totalMSE += this.calculateMSE(initResult.logits.data as Float32Array, expectedLogits[0]);

            // Clean up initResult using your dynamic pattern
            for (const key in initResult) {
                if (!Object.values(currentKVCaches).includes(initResult[key])) {
                    initResult[key].dispose();
                }
            }

            // Clean up init inputs immediately
            initDecInput.dispose();
            initDecInput = null;
            initPosOffset.dispose();
            initPosOffset = null;

            // --- STEPS 1 to N: ITERATIVE DECODER PASS ---
            const totalSteps = expectedLogits.length;
            const iterInputNames = this.decoderIterSession!.inputNames;

            console.group("Iter Dec Inference");
            const tqdm = new Tqdm();

            for (let i = 1; i < totalSteps; i++) {
                if ((i + 1) % 16 === 0) console.debug(tqdm.update(i, totalSteps));

                const decInput = new ort.Tensor('int64', BigInt64Array.from([BigInt(decTokens[i])]), [batchSize, 1]);
                const posOffset = new ort.Tensor('int64', BigInt64Array.from([BigInt(i)]), [batchSize, 1]);
                const decMask = new ort.Tensor('bool', new Uint8Array(i + 1).fill(1), [batchSize, 1, 1, i + 1]);

                const iterInputs: Record<string, ort.Tensor> = {
                    dec_input: decInput,
                    enc_hidden, enc_sin, enc_cos,
                    dec_mask: decMask,
                    enc_mask: encMask,
                    position_offset: posOffset,
                };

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

                const result = await this.decoderIterSession!.run(iterInputs) as Record<string, ort.Tensor>;

                const stepMSE = this.calculateMSE(result.logits.data as Float32Array, expectedLogits[i]);
                totalMSE += stepMSE;

                const oldCaches = currentKVCaches;
                const newCaches: Record<string, ort.Tensor> = {};

                for (let l = 0; l < nDecLayers; l++) {
                    newCaches[`past_sk_${l}`] = result[`new_sk_${l}`];
                    newCaches[`past_sv_${l}`] = result[`new_sv_${l}`];
                    newCaches[`past_ck_${l}`] = result[`new_ck_${l}`];
                    newCaches[`past_cv_${l}`] = result[`new_cv_${l}`];
                }

                Object.values(oldCaches).forEach(t => t.dispose());
                decInput.dispose();
                posOffset.dispose();
                decMask.dispose();

                // Clean up result using dynamic pattern
                for (const key in result) {
                    if (!Object.values(newCaches).includes(result[key])) {
                        result[key].dispose();
                    }
                }

                currentKVCaches = newCaches;
            }
            console.groupEnd();

            if (totalMSE > 0.015) {
                throw Error(`OfflineMBT test failed with total MSE ${totalMSE.toFixed(4)}`);
            }
            const finalAvgMSE = totalMSE / totalSteps;
            console.info(`✅ Decoder Test Passed. Total MSE: ${totalMSE.toFixed(5)}, Average MSE: ${finalAvgMSE.toFixed(5)}`);

        } finally {
            // GUARANTEED CLEANUP
            encInput?.dispose();
            encMask?.dispose();
            initDecInput?.dispose();
            initPosOffset?.dispose();

            if (encFeats) {
                Object.values(encFeats).forEach(t => t.dispose());
            }
            Object.values(currentKVCaches).forEach(t => t.dispose());
        }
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

        const encTokens = t['input_enc'][0]
        const decTokens = t['input_dec'][0]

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
        // console.debug("pred beat tokens:", predBeatTokens)
        if (accuracy < 98) {
            throw Error(`OfflineMBT testHintedGeneration failed with accuracy ${accuracy.toFixed(2)}`)
        }
        console.info(`OfflineMBT Passed hinted generation test. Accuracy: ${accuracy.toFixed(2)}%`)
    }

    private async testSample() {
        // Refer to `gen_test_beat_tokens` in python inference.py
        const startTime = performance.now()
        const generated = await this.predict(smplTokens)
        const beatPhase = this.tokenizer.decodeBeat(generated)
        console.debug("Offline MBT: time to quantize 64 notes:", ((performance.now() - startTime) / 1000).toFixed(3))
        // console.debug('generated', generated)
        // console.debug('target', smplDec)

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

const smplTokens = [59, 88, 47, 88, 35, 90, 23, 89, 57, 99, 55, 99, 54, 100, 52, 100, 16, 89, 64, 88, 28, 88, 54, 103, 51, 103, 52, 102, 48, 95, 45, 89, 54, 88, 55, 102, 52, 102, 54, 98, 47, 98, 43, 88, 55, 89, 57, 100, 54, 101, 55, 104, 42, 98, 45, 88, 57, 89, 59, 101, 55, 100, 57, 99, 43, 99, 59, 89, 40, 88, 60, 99, 59, 102, 64, 103, 45, 96, 40, 89, 36, 88, 57, 89, 59, 99, 57, 103, 64, 101, 55, 98, 43, 90, 35, 88, 40, 88, 57, 98, 55, 98, 64, 100, 54, 98, 40, 91, 42, 88, 33, 88, 55, 100, 54, 97, 28, 98, 64, 91, 35, 92, 52, 92, 43, 91, 59, 98]
const smplDec = [374, 347, 349, 347, 349, 347, 349, 347, 349, 347, 355, 347, 361, 347,
    367, 344, 349, 344, 349, 344, 349, 344, 349, 344, 355, 344, 361, 344,
    367, 345, 349, 345, 349, 345, 349, 345, 355, 345, 361, 345, 367, 346,
    349, 346, 349, 346, 349, 346, 355, 346, 361, 346, 367, 347, 349, 347,
    349, 347, 349, 347, 355, 347, 361, 347, 367, 344, 349, 344, 349, 344,
    349, 344, 355, 344, 361, 344, 367, 345, 349, 345, 349, 345, 349, 345,
    349, 345, 355, 345, 361, 345, 367, 346, 349, 346, 349, 346, 349, 346,
    349, 346, 355, 346, 361, 346, 367, 347, 349, 347, 349, 347, 349, 347,
    349, 347, 355, 347, 361, 344, 349, 347, 367, 344, 349, 344, 349, 344,
    349, 344, 355]
const smplBeats = [[3, 0], [3, 0], [3, 0], [3, 0], [3, 6], [3, 12], [3, 18], [0, 0], [0, 0], [0, 0], [0, 0], [0, 6], [0, 12], [0, 18], [1, 0], [1, 0], [1, 0], [1, 6], [1, 12], [1, 18], [2, 0], [2, 0], [2, 0], [2, 6], [2, 12], [2, 18], [3, 0], [3, 0], [3, 0], [3, 6], [3, 12], [3, 18], [0, 0], [0, 0], [0, 0], [0, 6], [0, 12], [0, 18], [1, 0], [1, 0], [1, 0], [1, 0], [1, 6], [1, 12], [1, 18], [2, 0], [2, 0], [2, 0], [2, 0], [2, 6], [2, 12], [2, 18], [3, 0], [3, 0], [3, 0], [3, 0], [3, 6], [3, 12], [0, 0], [3, 18], [0, 0], [0, 0], [0, 0], [0, 6]]


