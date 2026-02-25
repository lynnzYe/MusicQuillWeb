import * as ort from "onnxruntime-web/webgpu";

async function runInference() {
  // Load the model file directly
  const session = await ort.InferenceSession.create("./model.onnx");

  // Prepare input (match the shape used in export)
  const data = new Float32Array(1 * 10 * 32).fill(0.5);
  const tensor = new ort.Tensor("float32", data, [1, 10, 32]);

  // Run and get results
  const feeds = { input: tensor };
  const results = await session.run(feeds);

  console.log(results.output.data);
}
