import { test } from "node:test";
import assert from "node:assert/strict";
import { local, validate, generate, people, regions } from "../src/names.js";
import { inspect, outcome, flag, report, csv } from "../src/model.js";
import { article } from "../src/wiki.js";
test("Pontos, hasonló, fordított és alternatív nevek", () => {
  for (const [name, reason] of [
    ["Cristiano Ronaldo", "Pontos egyezés"],
    ["Christiano Ronaldo", "Hasonló név"],
    ["Ronaldo Cristiano", "Fordított névsorrend"],
    ["Cristiano Ronaldó", "Eltérő írásmód"],
  ])
    assert.equal(local(name)[0].reason, reason);
  assert.equal(local("Michael Townley")[0].name, "Michael De Santa");
  assert.equal(local("Marshall Mathers")[0].name, "Eminem");
  assert.equal(inspect("John_Wick").hits[0].name, "John Wick");
  assert.equal(local("John Smith").length, 0);
});
test("Minden beépített névalak visszakereshető", () => {
  for (const p of people)
    for (const n of [p.name, ...p.aliases])
      assert.ok(
        local(n).some((h) => h.name === p.name && h.score === 100),
        n,
      );
});
test("Magyar és vegyes nevek, formátum", () => {
  for (const n of ["Kovács Péter", "Peter Kovacs"])
    assert.match(validate(n)[0], /magyar név$/);
  assert.match(validate("James Szabó")[0], /Szabó/);
  assert.match(validate("László Williams")[0], /László/);
  for (const n of [
    "Adam Johnson",
    "José Martínez",
    "Sean O'Connor",
    "Jean-Luc Moreau",
  ])
    assert.deepEqual(validate(n), []);
  assert.match(validate("james walker")[0], /Kisbetű/);
  assert.match(validate("James123 Walker")[0], /Szám/);
});
test("Javaslatok minden régióban", () => {
  regions.forEach((_, i) => {
    const suggestions = generate(i);
    assert.equal(new Set(suggestions).size, 8);
    for (const n of suggestions)
      assert.equal(validate(n).length + local(n).length, 0);
  });
});
test("Sikertelen keresés, helyi listák, magyar CSV, képletvédelem", () => {
  const rows = [
    inspect("James Szabó"),
    inspect("=12+3"),
    inspect("Sean O'Connor"),
  ];
  const lists = { block: ["James Szabo"], allow: [] };
  rows[0].state = "error";
  assert.equal(flag(rows[0], lists), "Saját tiltólista");
  assert.match(report(rows, lists), /Hiányos online/);
  assert.match(csv(rows, lists), /"'=12\+3"/);
  assert.match(csv(rows, lists), /Sean O'Connor/);
  assert.notEqual(outcome(rows[2]), "Nincs találat");
  rows[2].state = "done";
  assert.equal(outcome(rows[2]), "Nincs találat");
});
test("Másik Wikidata-elemhez vezető átirányítás szűrése", async (t) => {
  t.mock.method(global, "fetch", async () =>
    Response.json({
      query: {
        pages: {
          a: { pageprops: { wikibase_item: "Q2" }, extract: "Másik cikk" },
        },
      },
    }),
  );
  assert.deepEqual(
    await article({ title: "Test", id: "Q1", lang: "en" }, () => true),
    { redirect: true },
  );
});
import { consistentTitle } from "./..//src/wiki.js";
test("Eltérő cikkcím és hibás névcímke kiszűrése", () => {
  assert.equal(consistentTitle("Mordecai Brown", ["Cristiano Ronaldo"]), false);
  assert.ok(
    consistentTitle("Carl Johnson (Grand Theft Auto)", ["Carl Johnson"]),
  );
  assert.ok(consistentTitle("Puskás Ferenc", ["Ferenc Puskás"]));
});
