import test from "node:test";
import assert from "node:assert/strict";
import { prepare, snapshot } from "../src/rules.js";
import { candidates, passages, ground } from "../scripts/ai.js";
const db = prepare(snapshot);
function options(q, alt) {
  return passages(db, candidates(db, q, alt), q);
}
test("Az AI csak ismert forrásrészletet választhat", () => {
  const q = "boltrablás",
    snippets = options(q);
  for (const x of [[], [-1], [0, 991], ["0"], null])
    assert.equal(ground(x, snippets, q), null);
  const r = ground([0], snippets, q);
  assert.match(r.answer, /legalább 2 fő/);
  assert.equal(r.sources[0].id, "15.6");
});
test("A közért kipakolásából nem következik a kezdő szint", () => {
  const q = "A haverommal ketten kipakolnánk a közértet, ez belefér?",
    a = options(q);
  assert.doesNotMatch(
    ground(
      a.map((_, i) => i),
      a,
      q,
    ).answer,
    /kezdő/,
  );
});
test("Civil részvétel és létszám együtt jelenik meg", () => {
  for (const [place, n] of [
    ["ATM", 3],
    ["bank", 5],
  ]) {
    const q = "Civilként mehetünk " + place + "ot rabolni?",
      a = options(q),
      r = ground([a.findIndex((x) => x.id === "15.9")], a, q);
    assert.match(r.answer, /Civil nem/);
    assert.ok(r.answer.includes(n + " fő"));
    assert.equal(r.sources.length, 2);
  }
});
test("A modell újrafogalmazása kibővíti a keresést", () => {
  const q = "Nézem a haverom élő adását és odamegyek ahol van.";
  assert.ok(
    options(q, "streamsniping MG").some(
      (r) => r.id === "3.1" || r.id === "5.9",
    ),
  );
});
