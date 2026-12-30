import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.RADAR_CHROME || undefined,
});
try {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 200));
  });
  page.on("requestfailed", (r) =>
    console.log(new URL(r.url()).pathname.slice(0, 80), r.failure()),
  );
  let calls = 0;
  page.on("request", (req) => {
    if (req.method() === "POST") calls++;
  });
  await page.goto("http://127.0.0.1:4182/?ai=browser#szabalyzat");
  for (const [q, id] of [
    ["Fél órára elmentem a géptől, emiatt kirúghatnak?", "5.11"],
    ["Tegnap megölt egy srác, ma visszaadhatom neki?", "3.3"],
    ["Boltrablást hány fővel lehet indítani?", "15.6"],
    ["Hárman vagyunk civilek. Mehetünk ATM-et rabolni?", "15.9"],
    ["Milyen színű a Hold?", null],
  ]) {
    const start = Date.now();
    await page.locator("#rule-question").fill(q);
    await page.getByRole("button", { name: "AI-válasz" }).click();
    await page
      .locator(".assist .spinner")
      .waitFor({ state: "detached", timeout: 245000 });
    const output = await page.locator(".assist").innerText();
    console.log(Date.now() - start, output.slice(0, 250));
    if (id === "5.11") {
      assert.equal(
        await page.locator(".choices .picked small").innerText(),
        "5.11",
      );
      await page.screenshot({ path: "kepernyokepek/bongeszo-ai.png" });
      await page.setViewportSize({ width: 360, height: 800 });
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
    assert.ok(id ? output.includes(id) : output.includes("biztos egyezést"));
  }
  assert.equal(calls, 0);
  assert.deepEqual(errors, []);
  const offline = await browser.newPage({
    viewport: { width: 360, height: 800 },
  });
  await offline.route("https://huggingface.co/**", (route) => route.abort());
  await offline.goto("http://127.0.0.1:4182/?ai=browser#szabalyzat");
  await offline.locator("#rule-question").fill("boltrablás");
  await offline.getByRole("button", { name: "AI-válasz" }).click();
  await offline
    .locator(".assist")
    .getByText(/nem tudta betölteni/)
    .waitFor({ timeout: 15000 });
  assert.match(await offline.locator(".answer").innerText(), /2 fő/);
  console.log("A modell nélküli gyorskeresés rendben.");
} finally {
  await browser.close();
}
