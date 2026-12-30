import { test } from "node:test";
import assert from "node:assert/strict";
import { prepare, search, snapshot, link } from "../src/rules.js";
import { parse } from "../scripts/forum.js";
const db = prepare(snapshot);
test("A fejezetek, kivonatok és szabályponthivatkozások teljesek", () => {
  assert.equal(Object.keys(snapshot.chapters).length, 17);
  assert.equal(db.length, 159);
  for (const r of db) {
    assert.ok(
      r.summary && r.title && r.terms && snapshot.chapters[r.chapter],
      r.id,
    );
    assert.equal(search(db, r.id)[0].rule.id, r.id);
  }
  assert.ok(link("15.6").endsWith("#r-15-6"));
});
test("Magyar kérdések és ékezet nélküli változatok", () => {
  for (const [query, id] of Object.entries({
    "boltrablást hány fővel lehet indítani": "15.6",
    "Hanyan mehetunk boltot rabolni?": "15.6",
    "ATM-et hány fővel lehet rabolni?": "15.7",
    "Bankrabláshoz hány ember kell?": "15.8",
    "Rabolhat civil bankot?": "15.9",
    "Hányan kellünk túszejtéshez?": "15.10",
    "Mit jelent az MG?": "3.1",
    "Meddig lehetek AFK?": "5.11",
    "Mennyit rabolhatok?": "15.2",
    "Mennyit lehet átverni?": "9.1",
    "Hányas szinttől lehet rabolni?": "6.2",
    "Mikor válthatok frakciót?": "13.9",
    "Lehet magyar nevem?": "4.5",
    "Lehet szigeten kezdőt rabolni?": "15.12",
    "Mennyi ideig lehet lefoglalni a telefont?": "14.18",
    "Mennyi idő után léphetek ki üldözés után?": "3.14",
    "Mit jelent az RK?": "3.3",
    "Mi a /me?": "17.1",
  }))
    assert.equal(search(db, query)[0]?.rule.id, id, query);
  assert.match(search(db, "boltrablás")[0].rule.summary, /legalább 2 fő/);
});
test("Többértelmű kérdés és ismeretlen pont", () => {
  assert.deepEqual(
    search(db, "Hány fővel lehet rabolni?").map((r) => r.ambiguous),
    [true, true, true],
  );
  assert.deepEqual(search(db, "99.99"), []);
  assert.deepEqual(search(db, "holnap esik az eső"), []);
});
test("Hiányos forrás és megváltozott szöveg", () => {
  assert.throws(() => parse("<html></html>"));
  const r = snapshot.rules.find((x) => x.id === "15.6");
  assert.equal(
    prepare({ rules: [{ ...r, version: "changed" }] })[0].summary,
    null,
  );
});
