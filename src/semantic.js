import { dim, revision } from "./encoder.js";
import { norm, search } from "./rules.js";
export function compare(index, query) {
  if (index.revision !== revision || query.length !== dim)
    throw Error("Eltérő keresőmodell");
  const bytes = Int8Array.from(atob(index.values), (c) => c.charCodeAt(0));
  if (bytes.length !== index.keys.length * dim)
    throw Error("Hiányos szabályindex");
  return Object.fromEntries(
    index.keys.map((key, i) => {
      let product = 0,
        size = 0;
      for (let j = 0; j < dim; j++) {
        const x = bytes[i * dim + j];
        product += x * query[j];
        size += x * x;
      }
      return [key, product / Math.sqrt(size || 1)];
    }),
  );
}
export function rank(rules, q, scores, date, local) {
  const matches = search(rules, q);
  const best = matches[0];
  if (best?.ambiguous)
    return {
      notice: "Boltra, ATM-re vagy bankra gondolsz? A szükséges létszám eltér.",
    };
  const unsure = {
    notice:
      "Nem találtam elég biztos egyezést. Írd körül a helyzetet másképp, vagy válassz a fejezetek közül.",
  };
  const byId = new Map(matches.map((m) => [m.rule.id, m]));
  const ranked = rules
    .filter((r) => r.summary && Number.isFinite(scores[r.id + ":" + r.version]))
    .map((r) => {
      const hit = byId.get(r.id);
      const semantic = scores[r.id + ":" + r.version];
      const boost =
        hit?.score >= 40
          ? 0.45
          : hit?.weak
            ? 0.02
            : Math.min(0.23, (hit?.score || 0) * 0.014);
      return { r, semantic, score: semantic + boost, hit };
    })
    .sort((a, b) => b.score - a.score);
  const strong = best?.score >= 40;
  const first = strong
    ? ranked.find((x) => x.r.id === best.rule.id)
    : ranked[0];
  if (
    !first ||
    (!strong &&
      (first.score < 0.44 ||
        first.semantic < 0.27 ||
        (!first.hit &&
          first.score - ranked[1]?.score < 0.035 &&
          first.semantic < 0.53)))
  )
    return unsure;
  const selected = new Set([first.r.id]);
  const n = norm(q);
  if (["15.7", "15.8", "15.9"].includes(first.r.id)) {
    if (/atm|penzautomata/.test(n)) selected.add("15.7");
    if (/bank/.test(n)) selected.add("15.8");
    selected.add("15.9");
  }
  if (["6.2", "15.12"].includes(first.r.id) && n.includes("sziget"))
    selected.add("15.12");
  if (first.r.id === "15.6" && /kezdo|szint|lvl/.test(n)) selected.add("6.2");
  if (first.r.id === "3.1" && /discord|teamspeak/.test(n)) selected.add("5.8");
  const chosen = [...selected].map((id) => ranked.find((x) => x.r.id === id));
  if (chosen.some((x) => !x)) return unsure;
  return {
    date,
    local,
    answer: chosen.map((x) => x.r.summary).join("\n\n"),
    sources: chosen.map(({ r }) => ({ id: r.id, title: r.title })),
  };
}
