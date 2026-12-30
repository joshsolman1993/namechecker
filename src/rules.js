import snapshot from "./forum-index.json" with { type: "json" };
import answers from "./answers.json" with { type: "json" };
export { snapshot };
export const forum = "https://forum.classrpg.com/pages/fivem-rules/";
export const link = (id) => forum + "#r-" + id.replace(".", "-");
export const norm = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9/]+/g, " ")
    .trim();
const stop = new Set(
  "a az egy es vagy ha hogy en is e mi mit mik miert hany hanyan mennyi mennyit mennyien milyen mikor kellene van volt lehet lehetek lehetseges lehete lehetett lehetnek szabad szabadon tilos kell kotelezo tudok tudom csinalni lehetunk szukseges kellene vagyok nekem azt ezt mondja mivel hanyadik hanyastol szabalya szabaly szabalyok szabalyzat indul inditani kezdeni indithatok indithatunk mehet kellhet hol ki kinek milyen mitol jelent szamit jelenti hogyan akkor azert utan elo egyutt alatt kozben eseten ra rol tehetem vele ugy csinalhatok hanyfot hanyfo fovel fo fonek fenek ember emberrel embert letszam minimum maximum legalabb max min perc percre percet ido ideig meddig mennyire".split(
    " ",
  ),
);
const roots =
  "bolt atm bank tusz rendor mentos rabol rablas frakcio civil serules sziget kezdo szint jatekos vedelem vedett penz atver afk uldoz kilep visszater halal bosszu panasz adminjail admin fegyver jarmu helikopter emberrab sokkolo karakternev nevvaltas nev magyar kulfoldi hiresseg szef eloRP igazoltat horgasz targy csomagtarto engedely csekk bizonyitek buntetes log igazolas fegyverhasznalat memoria parancs anim leadopont camp szolgalat tuning gomba taxi munka szamla kamat bankkartya telefon irat kulcs kazetta tilt frakciovaltas hirdet ingatlan fizet fizetes berles szint szabadulas"
    .toLowerCase()
    .split(" ")
    .sort((a, b) => b.length - a.length);
const words = (s) =>
  norm(s)
    .replace(/(bolt|bank|atm)rab(?:l|ol)\w*/g, "$1 rablas")
    .split(" ")
    .filter(Boolean)
    .map((w) => {
      if (/^(ki)?rab(ol|las|lo|lunk)/.test(w)) return "rablas";
      if (/^(penzautomata|automata)/.test(w)) return "atm";
      if (/^(kisbolt|kozert|uzletrab)/.test(w)) return "bolt";
      if (/^(zsaru|yard|rendved)/.test(w)) return "rendor";
      if (/^(kocsi|auto)/.test(w)) return "jarmu";
      if (/^(kilep|lelep|lecsatlakoz|logol|lelogol)/.test(w)) return "kilep";
      if (/^(meghal|megholt|halal)/.test(w)) return "halal";
      if (/^(szkab|scam)/.test(w)) return "atver";
      return roots.find((k) => w.startsWith(k)) || w;
    });
const hints = {
  2.1: "ic ooc irl ig rp cp jelentese fogalom",
  3.1: "mg meta gaming metagaming",
  3.2: "dm deathmatch indokolatlan oles",
  3.3: "rk revenge kill bosszu",
  3.4: "pg power gaming hoskodes",
  3.5: "db elutes gazolas drive by",
  3.6: "sk spawn kill",
  3.7: "force rp",
  3.14: "kilep uldoz combatlog combat log",
  3.15: "visszater anim halal tuzharc",
  3.28: "mentos rablas elrabol",
  4.1: "account fiok karakterem",
  4.5: "karakternev nev magyar hiresseg funnev regisztralhatok nevem nevet",
  4.7: "nevvaltas nevet valtoztatni",
  5.5: "cheat makro",
  5.11: "afk kick",
  6.2: "kezdo rablas szint lvl",
  7.3: "emlekszem emlekezhetek memoria",
  9.1: "atver lehuzas",
  "9.10": "/pay",
  10.4: "horgasz rablas",
  13.9: "fk jump frakciovaltas",
  14.7: "rendor elrabol elrablasa",
  14.18: "telefon lefoglalas",
  15.2: "penz rablas osszeg",
  15.6: "bolt boltrabl boltrablas shoprablas",
  15.7: "atm",
  15.8: "bank",
  15.9: "civil bank atm",
  "15.10": "tusz valtsagdij",
  15.12: "sziget rablas",
  15.13: "sniper mesterlovesz",
  16.4: "admin panasz",
  16.5: "jatekos panasz pk",
  16.6: "unban feloldas",
  17.1: "/me /do /b parancs",
};
export const related = {
  15.6: ["15.1", "6.2"],
  15.7: ["15.9", "15.1"],
  15.8: ["15.9", "15.1"],
  15.9: ["15.7", "15.8"],
  "15.10": ["14.7", "14.13"],
  6.2: ["15.12"],
  4.5: ["4.7"],
  3.14: ["3.15"],
  9.1: ["9.3", "9.4"],
  16.5: ["16.10"],
  16.4: ["16.10"],
};
export function prepare(data) {
  return data.rules.map((r) => {
    const answer = answers[r.id];
    const summary = answer?.version === r.version ? answer.text : null;
    const lines = r.lines || [];
    return {
      ...r,
      summary,
      heading: new Set(words(r.title + " " + (hints[r.id] || ""))),
      body: new Set(
        words((r.terms || lines.join(" ")) + " " + (summary || "")),
      ),
      lines,
    };
  });
}
function similarity(token, set) {
  if (set.has(token)) return 1;
  if (token.length < 4) return 0;
  for (const x of set)
    if (x.length >= 4 && (x.startsWith(token) || token.startsWith(x)))
      return 0.72;
  return 0;
}
export function search(rules, q, chapter = "") {
  const query = norm(q);
  const exact = q.match(/\b(\d{1,2}\.\d{1,2})\b/)?.[1];
  const tokens = [
    ...new Set(words(q).filter((t) => !stop.has(t) && t.length > 1)),
  ];
  const has = (t) => tokens.includes(t);
  const count =
    /\b(hany|hanyan|hanyfo|letszam|emberrel|fovel|minimum|min|max|maximum|egyedul|ketten|harm(an|as)|negyen|oten)\w*/.test(
      query,
    );
  const preferred = new Set();
  if (
    /discord|teamspeak|\bts3?\b|\bdc[n]?\b/.test(query) &&
    !/panasz|szid|jelent|hiba/.test(query)
  ) {
    preferred.add("5.8");
    preferred.add("3.1");
  }
  if (/stream|twitch|elo adas|kozvetites/.test(query)) preferred.add("5.9");
  if (/geptol tavol|billentyuzettol|nem vagyok a gep/.test(query))
    preferred.add("5.11");
  if (
    /feltamad|ujraeled/.test(query) &&
    /bosszu|visszaol|visszavag/.test(query)
  )
    preferred.add("3.3");
  if (
    has("bolt") &&
    (has("rablas") || count || has("civil") || tokens.length === 1)
  )
    preferred.add("15.6");
  if (has("atm")) preferred.add("15.7");
  if (
    has("bank") &&
    (has("rablas") || count || has("civil") || tokens.length === 1)
  )
    preferred.add("15.8");
  if ((has("bank") || has("atm")) && has("civil")) preferred.add("15.9");
  if (has("tusz") && !query.includes("targyalo")) preferred.add("15.10");
  if (has("rendor") && /elrabol|elrablas/.test(query)) preferred.add("14.7");
  if (has("kilep") && !has("frakcio")) preferred.add("3.14");
  if (
    has("rablas") &&
    (has("penz") || /mennyit|osszeg/.test(query)) &&
    !has("bank")
  )
    preferred.add("15.2");
  if (has("frakcio") && /valt|jump|kilep/.test(query)) preferred.add("13.9");
  if (has("rablas") && has("mentos")) preferred.add("3.28");
  if (has("rablas") && has("horgasz")) preferred.add("10.4");
  if (has("rablas") && has("sziget")) preferred.add("15.12");
  if (has("rablas") && has("anim")) preferred.add("3.24");
  if (has("rablas") && has("elorp")) preferred.add("15.1");
  if (has("rablas") && (has("kezdo") || has("szint"))) preferred.add("6.2");
  if (has("karakternev") || has("hiresseg") || (has("magyar") && has("nev")))
    preferred.add("4.5");
  if (has("atver") && !has("jarmu")) preferred.add("9.1");
  if (has("afk") && !has("munka")) preferred.add("5.11");
  if (has("panasz") && has("admin")) preferred.add("16.4");
  if (has("panasz") && has("jatekos")) preferred.add("16.5");
  if (
    has("rablas") &&
    count &&
    !preferred.size &&
    !chapter &&
    !exact &&
    tokens.every((t) => ["rablas", "rp"].includes(t))
  )
    return ["15.6", "15.7", "15.8"]
      .map((id) => ({ rule: rules.find((r) => r.id === id), ambiguous: true }))
      .filter((x) => x.rule);
  const ranked = rules
    .filter((r) => !chapter || r.chapter === chapter)
    .map((rule) => {
      const weight = (t) =>
        similarity(t, rule.heading) * 7 + similarity(t, rule.body) * 2;
      const bonus = preferred.has(rule.id)
        ? rule.id === "15.12" && has("sziget")
          ? 65
          : 40
        : 0;
      const coverage = tokens.filter((t) => weight(t)).length;
      const score = exact
        ? rule.id === exact
          ? 100
          : 0
        : !q.trim()
          ? 1
          : bonus +
            tokens.reduce((n, t) => n + weight(t), 0) +
            (query === norm(rule.title) ? 25 : 0);
      const relevance = (line) => {
        const terms = new Set(words(line));
        return (
          tokens.reduce(
            (s, t) => s + similarity(t, terms) * (rule.heading.has(t) ? 1 : 4),
            0,
          ) +
          (count && /\d+\s*fő/.test(line) ? 8 : 0) +
          (/mennyi|meddig|perc|hany/.test(query) && /\d/.test(line) ? 1 : 0)
        );
      };
      const best = rule.lines
        .map((line, i) => ({ line, i, rank: relevance(line) }))
        .sort((a, b) => b.rank - a.rank)[0];
      return {
        rule,
        score,
        coverage,
        best: best?.rank > 0 ? best : null,
        weak:
          !!q.trim() &&
          !exact &&
          !bonus &&
          (!tokens.some((t) => similarity(t, rule.heading)) ||
            coverage < tokens.length / 2),
      };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);
  if (!ranked.length || !q.trim() || exact) return ranked;
  const top = ranked[0];
  if (top.weak && top.score <= 4 && top.coverage < tokens.length) return [];
  if (preferred.size)
    return ranked.filter(
      (x) =>
        preferred.has(x.rule.id) ||
        related[top.rule.id]?.includes(x.rule.id) ||
        (x.coverage === tokens.length && tokens.length > 1),
    );
  return ranked.filter(
    (x) => x.score >= top.score * 0.4 || x.coverage === tokens.length,
  );
}
