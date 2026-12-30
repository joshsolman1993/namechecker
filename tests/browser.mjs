import assert from "node:assert/strict";
import { chromium } from "playwright";
const browser = await chromium.launch({
  executablePath: process.env.RADAR_CHROME || undefined,
});
try {
  const ctx = await browser.newContext({
    viewport: { width: 1366, height: 900 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const p = await ctx.newPage();
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(7000);
  const url = process.env.RADAR_URL || "http://localhost:4173/";
  await p.goto(url);
  const click = (label) =>
    p.getByRole("button", { name: label, exact: true }).first().click();
  const nav = (n) =>
    p
      .locator("aside button")
      .nth(n > 1 ? n + 1 : n)
      .click();
  const scan = async (list) => {
    await p.locator("textarea").fill(list.join("\n"));
    await p.locator(".primary").click();
  };
  let fail = true,
    count = 0;
  await p.route("https://www.wikidata.org/**", async (route) => {
    const params = new URL(route.request().url()).searchParams;
    if (params.get("search") === "Test Example") {
      count++;
      if (fail) return route.fulfill({ status: 500, body: "test" });
    }
    return route.fulfill({ json: { search: [], entities: {} } });
  });
  await p.locator(".tabs button").last().click();
  await scan(Array(10).fill("Test Example"));
  await p.getByText("Hiányos online ellenőrzés", { exact: true }).waitFor();
  assert.equal(count, 2);
  fail = false;
  await click("Újra");
  await p.getByText("Online ellenőrizve", { exact: true }).waitFor();
  assert.equal(count, 4);
  await nav(6);
  await p.locator("input").first().uncheck();
  await nav(1);
  await scan([
    "Kovács Péter",
    "Michael Townley",
    "James Szabó",
    "John Wick",
    "Sean O'Connor",
    ...Array.from({ length: 45 }, (_, i) => "Example Name" + i),
  ]);
  assert.equal(await p.locator(".list button").count(), 50);
  await p.locator("#r1").click();
  assert.match(await p.locator(".detail").innerText(), /Michael De Santa/);
  await p.keyboard.press("ArrowDown");
  await p.getByText("Lehetséges magyar névrész · Szabó").last().waitFor();
  await click("Tiltólista");
  await click("Másolás");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /Saját tiltólista/,
  );
  const wait = p.waitForEvent("download");
  await click("CSV");
  const file = await wait;
  const stream = await file.createReadStream();
  let buf = [];
  for await (const chunk of stream) buf.push(chunk);
  assert.equal(Buffer.concat(buf).toString().split("\r\n").length, 51);
  await p.reload();
  await nav(3);
  assert.match(await p.locator("section").innerText(), /James Szabó/);
  await nav(2);
  await p.locator("input").fill("szabo");
  assert.equal(await p.locator(".line").count(), 1);
  await nav(4);
  assert.equal(await p.locator(".line").count(), 8);
  await nav(5);
  assert.match(await p.locator(".stat").first().innerText(), /60/);
  await p.keyboard.press("Control+k");
  await p.locator("input").fill("John Wick");
  await p.keyboard.press("Enter");
  await p.locator("article").first().waitFor();
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 800 });
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      "overflow " + width,
    );
  }
  await p.keyboard.press("Alt+s");
  const field = p.locator("#rule-question");
  await field.fill("boltrablást hány fővel lehet indítani");
  await p
    .locator(".answer")
    .getByText(/legalább 2 fő/)
    .first()
    .waitFor();
  await p.locator(".answer summary").click({ timeout: 12000 });
  assert.match(await p.locator(".answer details").innerText(), /előRP/);
  await click("Válasz másolása");
  assert.match(
    await p.evaluate(() => navigator.clipboard.readText()),
    /#r-15-6/,
  );
  await field.fill("Hány fővel lehet rabolni?");
  assert.equal(await p.locator(".choices button").count(), 3);
  await p.locator(".choices button").last().click();
  assert.match(await p.locator(".lead").innerText(), /5 fő/);
  await p.route("**/api/classrules", (route) => route.abort());
  await p.reload();
  await p.locator(".rules .notice").waitFor();
  assert.equal(await p.locator(".chapters button").count(), 17);
  await field.fill("bolt rablas hany fovel");
  await p.setViewportSize({ width: 360, height: 800 });
  assert.match(await p.locator(".lead").innerText(), /2 fő/);
  await p.route("**/api/radar-ai", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await field.press("Control+Enter");
  await p.getByText(/A helyi AI nem érhető el/).waitFor();
  await field.fill("Mit jelent az MG?");
  assert.equal(await p.locator(".assist").count(), 0);
  assert.match(await p.locator(".lead").innerText(), /MG/);
  assert.ok(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.deepEqual(errors, []);
  console.log(
    "10 és 50 sor, újrapróbálás, listák, statisztika, vágólap, CSV, navigáció és öt képernyőméret rendben.",
  );
} finally {
  await browser.close();
}
