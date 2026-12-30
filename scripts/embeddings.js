import { pipeline, env } from "@huggingface/transformers";
import { writeFile } from "node:fs/promises";
import { model, revision, pooling, dim } from "../src/encoder.js";
import { snapshot, prepare } from "../src/rules.js";
env.allowLocalModels = false;
const encode = await pipeline("feature-extraction", model, {
  revision,
  dtype: "q8",
  session_options: { intraOpNumThreads: 4 },
});
const rows = prepare(snapshot).filter((r) => r.summary);
const vectors = [];
for (let i = 0; i < rows.length; i += 8) {
  const texts = rows.slice(i, i + 8).map((r) => r.title + ". " + r.summary);
  const output = await encode(texts, pooling);
  if (output.data.length !== dim * texts.length)
    throw Error("Érvénytelen vektorméret");
  for (const v of output.data) vectors.push(Math.round(127 * v));
}
const index = {
  revision,
  keys: rows.map((r) => r.id + ":" + r.version),
  values: Buffer.from(new Int8Array(vectors)).toString("base64"),
};
await writeFile(
  new URL("../src/semantic-index.json", import.meta.url),
  JSON.stringify(index),
);
console.log("Elkészült", rows.length, "szabálypont.");
