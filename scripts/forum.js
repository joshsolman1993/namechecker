import { load } from "cheerio";
import { createHash } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
const url = "https://forum.classrpg.com/pages/fivem-rules/";
const tidy = (text) =>
  text
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;!?])/g, "$1")
    .trim();
export function parse(html) {
  const $ = load(html);
  const main = $(".fivem_rules main");
  const date = main
    .text()
    .match(/módosítva:\s*(\d{4}\.\s*\d{1,2}\.\s*\d{1,2}\.)/i)?.[1];
  const chapters = {};
  const rules = main
    .find("article.rule")
    .toArray()
    .map((el) => {
      const a = $(el),
        id = a.find("h3 .rn").text().trim(),
        chapter = id.split(".")[0];
      if (
        !/^\d+\.\d+$/.test(id) ||
        a.attr("id") !== "r-" + id.replace(".", "-")
      )
        throw Error("Ismeretlen számozás");
      chapters[chapter] = tidy(
        a.closest("section").find("h2 span").eq(1).text(),
      );
      const title = tidy(a.find("h3 span").eq(1).text())
        .replace(/ÚJ$/, "")
        .trim();
      const lines = a
        .children("ul")
        .children("li")
        .toArray()
        .map((li) => tidy($(li).text()).replace(/^ÚJ\s*/, ""))
        .filter(Boolean);
      if (!lines.length || !title || !chapters[chapter])
        throw Error("Hiányos szabálypont");
      const version = createHash("sha256")
        .update(JSON.stringify([title, lines]))
        .digest("hex")
        .slice(0, 16);
      return { id, title, chapter, version, lines };
    });
  if (
    !date ||
    rules.length < 150 ||
    Object.keys(chapters).length < 17 ||
    new Set(rules.map((r) => r.id)).size !== rules.length
  )
    throw Error("Hiányos fórumoldal");
  return { date, chapters, rules };
}
let current,
  expires = 0,
  request;
export async function fresh() {
  if (Date.now() < expires && current) return current;
  if (!request)
    request = fetch(url, {
      signal: AbortSignal.timeout(9000),
      redirect: "error",
    })
      .then(async (res) => {
        if (!res.ok) throw Error(String(res.status));
        current = parse(await res.text());
        expires = Date.now() + 30 * 60000;
        return current;
      })
      .finally(() => {
        request = null;
      });
  return request;
}
if (
  process.argv[1] &&
  pathToFileURL(process.argv[1]).href === import.meta.url
) {
  const data = await fresh();
  // A statikus csomaghoz csak a keresőszótár és a fejezetmutató szükséges.
  for (const item of data.rules) {
    item.terms = [
      ...new Set(
        item.lines
          .join(" ")
          .toLowerCase()
          .match(/[\p{L}\d/]+/gu),
      ),
    ]
      .sort()
      .join(" ");
    delete item.lines;
  }
  await writeFile(
    new URL("../src/forum-index.json", import.meta.url),
    JSON.stringify(data, null, 2),
  );
  console.log(data.date, data.rules.length);
}
