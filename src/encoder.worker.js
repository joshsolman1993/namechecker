import { env, pipeline } from "@huggingface/transformers";
import { model, revision, pooling } from "./encoder.js";
import index from "./semantic-index.json";
import { compare } from "./semantic.js";
env.allowLocalModels = false;
env.useBrowserCache = true;
env.backends.onnx.wasm.numThreads = 1;
let encoder;
self.onmessage = async ({ data }) => {
  try {
    if (!encoder)
      encoder = await pipeline("feature-extraction", model, {
        device: "wasm",
        dtype: "q8",
        revision,
        progress_callback: (p) => {
          if (
            p.status === "progress" &&
            p.file.endsWith(".onnx") &&
            Number.isFinite(p.progress)
          )
            self.postMessage({ progress: Math.round(p.progress) });
        },
      });
    const output = await encoder(data, pooling);
    self.postMessage({ scores: compare(index, output.data) });
  } catch (err) {
    console.error("RADAR modellhiba", err.message);
    self.postMessage({ error: true });
  }
};
