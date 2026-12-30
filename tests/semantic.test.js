import { test } from "node:test";
import assert from "node:assert/strict";
import { prepare, snapshot } from "../src/rules.js";
import { rank, compare } from "../src/semantic.js";
import index from "../src/semantic-index.json" with { type: "json" };
const rules = prepare(snapshot);
const key = (r) => r.id + ":" + r.version;
test("Minden kivonatnak van megfelelő verziójú böngészős vektora", () => {
  assert.deepEqual(index.keys, rules.map(key));
  assert.equal(atob(index.values).length, rules.length * 384);
  assert.throws(() =>
    compare({ ...index, revision: "old" }, new Float32Array(384)),
  );
});
test("Egy biztos szabálypont elsőbbséget kap a téves szemantikai találattal szemben", () => {
  const scores = Object.fromEntries(
    index.keys.map((k) => [k, k.startsWith("15.10:") ? 0.8 : 0.4]),
  );
  const response = rank(
    rules,
    "Boltrablást hány fővel lehet indítani?",
    scores,
    snapshot.date,
    true,
  );
  assert.equal(response.sources[0].id, "15.6");
  assert.match(rank(rules, "Hányan rabolhatunk?", scores).notice, /Boltra/);
  assert.ok(rank(rules, "boltrablás", {}).notice);
});
