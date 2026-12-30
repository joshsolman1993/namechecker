import { rank } from "./semantic.js";
let worker, expiry;
function dispose() {
  worker?.terminate();
  worker = null;
  clearTimeout(expiry);
}
export async function browserAnswer(q, rules, date, local, signal, notify) {
  if (signal.aborted) throw signal.reason;
  clearTimeout(expiry);
  worker ??= new Worker(new URL("./encoder.worker.js", import.meta.url), {
    type: "module",
  });
  const scores = await new Promise((resolve, reject) => {
    const fail = () => {
      signal.removeEventListener("abort", fail);
      dispose();
      reject(Error("Model unavailable"));
    };
    signal.addEventListener("abort", fail, { once: true });
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (data.error) return fail();
      if (data.scores) {
        signal.removeEventListener("abort", fail);
        worker.onerror = worker.onmessage = null;
        expiry = setTimeout(dispose, 180000);
        resolve(data.scores);
      } else notify(data.progress);
    };
    worker.postMessage(q);
  });
  return rank(rules, q, scores, date, local);
}
