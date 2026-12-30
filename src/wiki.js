import { match, fold } from "./names.js";
const endpoint = "https://www.wikidata.org/w/api.php";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let queue = Promise.resolve(),
  pauseUntil = 0;
const cache = new Map();
function read(params, base = endpoint, active = () => true) {
  const url =
    base +
    "?" +
    new URLSearchParams({ ...params, format: "json", origin: "*" });
  const entry = cache.get(url);
  if (entry && entry.until > Date.now() && (entry.complete || entry.active()))
    return entry.promise;
  async function request() {
    for (let n = 0; n < 2; n++) {
      if (pauseUntil > Date.now()) await sleep(pauseUntil - Date.now());
      if (!active()) throw new Error("Megszakítva");
      const res = await fetch(url, {
        signal: AbortSignal.timeout(10500),
        credentials: "omit",
        referrerPolicy: "no-referrer",
      });
      if ([429, 503].includes(res.status)) {
        const delay = Math.max(5, Number(res.headers.get("Retry-After")) || 5);
        pauseUntil = Date.now() + delay * 1000;
        if (!n && delay <= 20) continue;
      }
      if (!res.ok) throw Error("HTTP " + res.status);
      const data = await res.json();
      if (data.error) throw Error(data.error.code);
      return data;
    }
  }
  const promise = queue.then(request).then((result) => {
    record.complete = true;
    return result;
  });
  const record = { promise, active, until: Date.now() + 900000 };
  queue = promise
    .catch(() => {
      if (cache.get(url) === record) cache.delete(url);
    })
    .then(() => sleep(330));
  cache.set(url, record);
  if (cache.size > 240) cache.delete(cache.keys().next().value);
  return promise;
}
export function consistentTitle(title, names) {
  if (!title) return true;
  const base = fold(title.split(" (")[0]);
  return names.filter(Boolean).some((n) => {
    const key = fold(n);
    return (
      base === key ||
      base === key.split(" ").reverse().join(" ") ||
      key
        .split(" ")
        .some((part) => part.length >= 4 && base.split(" ").includes(part))
    );
  });
}
const allowed = new Set(
  "Q5 Q95074 Q15632617 Q15711870 Q15632649 Q1114461 Q3658341 Q15773347 Q15773317 Q1569167 Q21070568 Q15632614".split(
    " ",
  ),
);
export async function lookup(q, local, active) {
  const ids = new Set(local.map((p) => p.id).filter(Boolean));
  let failed = false;
  for (const language of ["en", "hu"]) {
    if (!active()) return { hits: local, state: "error" };
    try {
      const { search } = await read(
        { action: "wbsearchentities", search: q, language, limit: 6 },
        endpoint,
        active,
      );
      for (const x of search)
        if (
          x.id &&
          x.label &&
          match(q, {
            name: x.label,
            aliases: [x.match?.text, ...(x.aliases || [])].filter(Boolean),
          })
        )
          ids.add(x.id);
    } catch {
      failed = true;
    }
  }
  const hits = [...local];
  if (ids.size && active())
    try {
      const { entities } = await read(
        {
          action: "wbgetentities",
          ids: [...ids].join("|"),
          languages: "hu|en",
          props: "labels|aliases|descriptions|sitelinks|claims",
          sitefilter: "huwiki|enwiki",
        },
        endpoint,
        active,
      );
      for (const e of Object.values(entities)) {
        const known = local.find((p) => p.id === e.id);
        const desc =
          e.descriptions?.hu?.value || e.descriptions?.en?.value || "";
        if (
          !known &&
          !e.claims?.P31?.some((x) =>
            allowed.has(x.mainsnak.datavalue?.value?.id),
          ) &&
          !/fictional character|kitalált (szereplő|karakter)/i.test(desc)
        )
          continue;
        const lang = e.sitelinks?.huwiki ? "hu" : "en",
          title = e.sitelinks?.[lang + "wiki"]?.title;
        const name =
          known?.name ||
          e.labels?.hu?.value ||
          e.labels?.en?.value ||
          title?.split(" (")[0];
        if (!name) continue;
        const aliases = [
          ...new Set([
            ...(known?.aliases || []),
            ...Object.values(e.labels || {}).map((x) => x.value),
            ...Object.values(e.aliases || {})
              .flat()
              .map((x) => x.value),
          ]),
        ].filter((v) => v !== name);
        if (
          !known &&
          !consistentTitle(title, [
            name,
            e.labels?.en?.value,
            e.labels?.hu?.value,
          ])
        )
          continue;
        const hit = match(q, {
          name,
          desc: desc || known?.desc || "Wikidata",
          aliases,
          id: e.id,
          title,
          lang,
        });
        if (!hit) continue;
        const idx = hits.findIndex(
          (p) =>
            p.id === e.id ||
            (!p.id && [name, ...aliases].some((v) => fold(p.name) === fold(v))),
        );
        if (idx < 0) hits.push(hit);
        else
          hits[idx] = {
            ...hit,
            desc: hits[idx].desc + " · " + (desc || "Wikidata"),
          };
      }
    } catch {
      failed = true;
    }
  return {
    hits: hits.sort((a, b) => b.score - a.score),
    state: failed ? "error" : "done",
  };
}
export async function article(hit, active) {
  const data = await read(
    {
      action: "query",
      prop: "pageimages|extracts|pageprops",
      ppprop: "wikibase_item",
      titles: hit.title,
      pithumbsize: 280,
      exintro: 1,
      explaintext: 1,
      exsentences: 2,
      redirects: 1,
    },
    "https://" + hit.lang + ".wikipedia.org/w/api.php",
    active,
  );
  const page = Object.values(data.query.pages)[0];
  if (page.pageprops?.wikibase_item !== hit.id) return { redirect: true };
  return { image: page.thumbnail?.source, text: page.extract?.slice(0, 480) };
}
export const wikiLink = (h) =>
  "https://" + h.lang + ".wikipedia.org/wiki/" + encodeURIComponent(h.title);
export const source = (h) =>
  h.id
    ? "https://www.wikidata.org/wiki/" + h.id
    : "https://www.wikidata.org/wiki/Special:Search?search=" +
      encodeURIComponent(h.name);
