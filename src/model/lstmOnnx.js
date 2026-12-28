import * as ort from "onnxruntime-web";

const HIDDEN_SIZE = 128;
const NUM_LAYERS = 2;

const CKPT_DIR = self.location.origin + "/MusicQuillWeb";

ort.env.logLevel = "error";
ort.env.wasm.wasmPaths = self.location.origin + "/MusicQuillWeb/wasm/";
ort.env.wasm.simd = true;

export class LSTMHiddenState {
  constructor(c, h) {
    this.c = c; // ort.Tensor [2, 1, 128]
    this.h = h; // ort.Tensor [2, 1, 128]
  }
  dispose() {
    this.h.dispose();
    this.c.dispose();
  }
}

export class BeatSSModel {
  constructor() {
    this.modelPath = `${CKPT_DIR}/beatss.onnx`;
    this.session = null;
    this.hiddenSize = HIDDEN_SIZE;
    this.numLayers = NUM_LAYERS;
  }

  async init() {
    this.session = await ort.InferenceSession.create(this.modelPath, {
      executionProviders: ["wasm"],
      graphOptimizationLevel: "extended",
      logSeverityLevel: 3,
    });
  }

  /**
   * Performs a single-step inference
   * @param {number} pitchIdx - The MIDI pitch
   * @param {number} dt - Delta time
   * @param {number[]} label - Your 2-element label array [0, 1]
   * @param {LSTMHiddenState|null} hx - Previous state or null to initialize
   * @returns {[Object, LSTMHiddenState]} - [Outputs, New State]
   */
  async forward(pitchIdx, dt, velocity, label = [0, 0], hx = null) {
    if (!this.session) await this.init();

    // 1. Initialize State if null (zeros)
    if (!hx) {
      const shape = [this.numLayers, 1, this.hiddenSize];
      hx = new LSTMHiddenState(
        new ort.Tensor("float32", new Float32Array(2 * 1 * 128).fill(0), shape),
        new ort.Tensor("float32", new Float32Array(2 * 1 * 128).fill(0), shape),
      );
    }

    // 2. Prepare Input Tensor [batch: 1, seq: 1, features: 5]
    // Structure: [pitch, dt, pitch, label[0], label[1]]
    const inputData = new Float32Array([pitchIdx, dt, velocity, ...label]);
    const xTensor = new ort.Tensor("float32", inputData, [1, 1, 5]);

    // 3. Run Inference
    const feeds = {
      x: xTensor,
      h_in: hx.h,
      c_in: hx.c,
    };
    const results = await this.session.run(feeds);

    // 4. Extract Numbers (Primitives stay in JS memory after tensor disposal)
    const beatProb = results.beat.data[0];
    const downbeatProb = results.downbeat.data[0];

    // 5. Dispose
    xTensor.dispose();
    results.beat.dispose();
    results.downbeat.dispose();
    if (hx) {
      hx.dispose();
    }

    // 6. Return standard numbers and the NEW state
    return [
      { beat: beatProb, downbeat: downbeatProb },
      new LSTMHiddenState(results.c_out, results.h_out),
    ];
  }

  async dispose() {
    // 1. Dispose of the current session
    if (this.session) {
      // .release() is the ORT method to free GPU/WASM resources
      await this.session.release();
      this.session = null;
    }

    // 2. Dispose of any global/last hidden states you are holding
    if (this.lastHidden) {
      this.lastHidden.h.dispose();
      this.lastHidden.c.dispose();
      this.lastHidden = null;
    }

    console.info("BeatSSModel resources released.");
  }
}

export async function testBeatSS() {
  console.debug("Test MidiBeatSS weights (ONNX)");
  const decoder = new BeatSSModel();
  await decoder.init();
  const t = await fetch(`${CKPT_DIR}/test.json`).then((r) => r.json());

  let totalBeatErr = 0;
  let totalDownBeatErr = 0;
  let currentState = null;
  const testThres = 0.05;

  for (let i = 0; i < 128; ++i) {
    const feat = t["feats"][i];
    // feat is [pitch, dt, velocity, b_label, db_label]

    // 1. Run inference
    const [outputs, nextState] = await decoder.forward(
      feat[0], // pitch
      feat[1], // dt
      feat[2], // velocity
      [feat[3], feat[4]], // label
      currentState, // prev state
    );

    // 2. Accumulate Error
    const expectedBeat = t["beat_logits"][i];
    const expectedDownbeat = t["downbeat_logits"][i];

    totalBeatErr += Math.abs(outputs.beat - expectedBeat);
    totalDownBeatErr += Math.abs(outputs.downbeat - expectedDownbeat);

    // 3. Update state reference
    currentState = nextState;
  }
  if (currentState) {
    currentState.h.dispose();
    currentState.c.dispose();
  }

  console.info(
    `ONNX Test Results -> BeatErr: ${totalBeatErr.toFixed(4)}, DownbeatErr: ${totalDownBeatErr.toFixed(4)}`,
  );

  if (totalBeatErr + totalDownBeatErr > testThres) {
    console.warn("OnlineMBT Test failed.");
    throw new Error("OnlineMBT test failed");
  } else {
    console.info("OnlineMBT Passed decoder test.");
  }
}
