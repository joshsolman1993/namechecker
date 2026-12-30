import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  ArrowUpRight,
  BookOpenText,
  Search,
  Copy,
  RefreshCw,
  X,
  ChevronRight,
  Link2,
  Clock3,
  BrainCircuit,
  LoaderCircle,
} from "lucide-react";
import { snapshot, link, forum, prepare, search, related } from "./rules";
import "./rules.css";
const samples = [
  "Boltrablást hány fővel lehet indítani?",
  "Mit jelent az MG?",
  "Meddig lehetek AFK?",
  "Rabolhat civil bankot?",
];
function Reference({ id, children }) {
  return (
    <a
      className="reference"
      href={id ? link(id) : forum}
      rel="noreferrer"
      target="_blank"
    >
      {children}
      <ArrowUpRight />
    </a>
  );
}
export default function Rules({ query, ask, copy }) {
  const localHost =
    ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname) &&
    new URLSearchParams(location.search).get("ai") !== "browser";
  const aiLabel = localHost ? "Helyi AI" : "Böngészős AI";
  const [ai, setAI] = useState(null),
    pending = useRef(null);
  function cancel() {
    pending.current?.abort();
    pending.current = null;
    setAI(null);
  }
  useEffect(() => () => pending.current?.abort(), []);
  async function answer() {
    if (!query.trim() || pending.current) return;
    const control = new AbortController();
    pending.current = control;
    setAI({ loading: true });
    try {
      if (!localHost) {
        const { browserAnswer } = await import("./browser-ai.js");
        const result = await browserAnswer(
          query,
          rules,
          data.date,
          state !== "ok",
          AbortSignal.any([control.signal, AbortSignal.timeout(240000)]),
          (progress) => {
            if (!control.signal.aborted) setAI({ loading: true, progress });
          },
        );
        if (!control.signal.aborted) setAI(result);
        return;
      }
      const res = await fetch("./api/radar-ai", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Radar": "local" },
        body: JSON.stringify({ question: query }),
        signal: AbortSignal.any([control.signal, AbortSignal.timeout(115000)]),
      });
      if (control.signal.aborted) return;
      if (res.status === 429)
        return setAI({
          notice:
            "Egy másik kérdés feldolgozása még tart. Próbáld újra egy kicsit később.",
        });
      if (
        !res.ok ||
        !res.headers.get("content-type")?.includes("application/json")
      )
        throw Error();
      const result = await res.json();
      if (!control.signal.aborted) setAI(result);
    } catch {
      if (!control.signal.aborted)
        setAI({
          notice: !localHost
            ? "A böngésző nem tudta betölteni az AI-modellt. Ellenőrizd a kapcsolatot és a szabad memóriát. A gyorskereső továbbra is használható."
            : "A helyi AI nem érhető el. A RADAR.cmd indító és a qwen3:4b modell szükséges hozzá. A gyorskereső továbbra is használható.",
        });
    } finally {
      if (pending.current === control) pending.current = null;
    }
  }
  const [data, setData] = useState(snapshot),
    [chapter, scope] = useState(""),
    [selected, select] = useState(""),
    [state, setState] = useState(localHost ? "loading" : "snapshot"),
    [refresh, reload] = useState(0);
  useEffect(() => {
    if (!localHost) return;
    const controller = new AbortController();
    setState("loading");
    fetch("./api/classrules", {
      signal: AbortSignal.any([controller.signal, AbortSignal.timeout(11000)]),
    })
      .then(async (res) => {
        if (
          !res.ok ||
          !res.headers.get("content-type")?.includes("application/json")
        )
          throw Error();
        const payload = await res.json();
        if (!payload.rules?.length || !payload.chapters) throw Error();
        setData(payload);
        setState("ok");
      })
      .catch(() => {
        if (!controller.signal.aborted) setState("local");
      });
    return () => controller.abort();
  }, [refresh, localHost]);
  const rules = useMemo(() => prepare(data), [data]);
  const results = useMemo(() => {
    const hits = search(rules, query, chapter);
    if (!ai?.sources?.length) return hits;
    const merged = new Map(hits.map((item) => [item.rule.id, item]));
    for (const source of ai.sources) {
      const rule = rules.find((item) => item.id === source.id);
      if (rule && !merged.has(source.id)) merged.set(source.id, { rule });
    }
    const priority = (id) =>
      ai.sources.findIndex((s) => s.id === id) + 1 || Infinity;
    return [...merged.values()].sort(
      (a, b) => priority(a.rule.id) - priority(b.rule.id),
    );
  }, [rules, query, chapter, ai?.sources]);
  const choose = (id) => {
    select(id);
    if (window.innerWidth <= 760)
      requestAnimationFrame(() =>
        document.querySelector(".answer")?.scrollIntoView({ block: "start" }),
      );
  };
  const setQuery = (q) => {
    cancel();
    ask(q);
    select("");
    scope("");
  };
  const entry = results.find((x) => x.rule.id === selected) || results[0];
  const rule = entry?.rule;
  const extra = (related[rule?.id] || [])
    .map((id) => rules.find((r) => r.id === id))
    .filter(Boolean);
  const ambiguous = entry?.ambiguous && !selected;
  const browse = !query.trim() && !chapter;
  const summary =
    rule?.summary ||
    entry?.best?.line ||
    rule?.lines[0] ||
    "A szabálypont megváltozott. Ellenőrizd az aktuális szöveget a fórumon.";
  const included = extra.filter(
    (r) => r.summary && ["15.7", "15.8"].includes(rule.id) && r.id === "15.9",
  );
  const text = [
    rule?.id + " · " + rule?.title,
    summary,
    rule && link(rule.id),
    ...included.map((r) => r.summary + " " + link(r.id)),
  ].join("\n");
  return (
    <div className="rules">
      <div className="rulebar">
        <h1>Szabályzat</h1>
        <Reference>ClassRPG fórum</Reference>
      </div>
      <div className="version">
        <Clock3 />{" "}
        {state === "ok"
          ? "Fórumváltozat"
          : state === "loading"
            ? "Frissítés…"
            : "Mentett változat"}{" "}
        · {data.date} · {rules.length} pont
        {localHost && (
          <button
            className="icon"
            aria-label="Fórum ellenőrzése"
            title="Fórum ellenőrzése"
            disabled={state === "loading"}
            onClick={() => {
              cancel();
              reload((n) => n + 1);
            }}
          >
            <RefreshCw />
          </button>
        )}
      </div>
      <form
        className="search smartSearch"
        onSubmit={(e) => {
          e.preventDefault();
          if (entry && !ambiguous) choose(entry.rule.id);
        }}
      >
        <Search />
        <textarea
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              if (e.ctrlKey || e.metaKey) answer();
              else e.currentTarget.form.requestSubmit();
            }
          }}
          autoFocus
          id="rule-question"
          aria-label="Szabályzat keresése"
          placeholder="Kérdezz, vagy írj be egy szabálypontot…"
          value={query}
          maxLength={700}
          onChange={(e) => setQuery(e.target.value)}
        />
        {query ? (
          <button
            type="button"
            className="icon"
            title="Kérdés törlése"
            onClick={() => {
              setQuery("");
              document.querySelector("#rule-question").focus();
            }}
          >
            <X />
          </button>
        ) : (
          <kbd>Alt S</kbd>
        )}
        <div className="askButtons">
          <button type="submit" className="fast">
            Keresés
          </button>
          <button
            type="button"
            className="primary"
            onClick={() =>
              query.trim()
                ? answer()
                : document.querySelector("#rule-question").focus()
            }
            disabled={ai?.loading}
            title={aiLabel + " · Ctrl + Enter"}
          >
            <BrainCircuit />
            AI-válasz
          </button>
        </div>
      </form>
      <div className="aiHint">
        {aiLabel} · Ctrl + Enter{" "}
        <span>
          {localHost
            ? "A kérdésed ezen a gépen marad."
            : "Első használatkor kb. 165 MB letöltés. A kérdésed a böngészőben marad."}
        </span>
      </div>
      {ai && (
        <div className="assist" role="status">
          <div className="aiHead">
            {ai.loading ? (
              <LoaderCircle className="spinner" />
            ) : (
              <BrainCircuit />
            )}
            {ai.loading
              ? ai.progress != null && ai.progress < 100
                ? "Modell betöltése · " + ai.progress + "%"
                : "Szabálypontok összevetése…"
              : aiLabel}
            <button
              className="icon"
              title={ai.loading ? "Megszakítás" : "Bezárás"}
              onClick={cancel}
            >
              <X />
            </button>
          </div>
          {ai.loading ? (
            <p>
              A modell első betöltése hosszabb lehet. Közben használhatod a
              lenti találatokat.
            </p>
          ) : ai.notice ? (
            <p>{ai.notice}</p>
          ) : (
            <>
              <p className="lead">{ai.answer}</p>
              <div className="actions">
                {ai.sources.map((r) => (
                  <Reference key={r.id} id={r.id}>
                    {r.id} · {r.title}
                  </Reference>
                ))}
                <button
                  onClick={() =>
                    copy(
                      [ai.answer, ...ai.sources.map((r) => link(r.id))].join(
                        "\n",
                      ),
                    )
                  }
                >
                  <Copy />
                  Másolás
                </button>
              </div>
              <p className="aiHint">
                {ai.local ? "Mentett kivonatok" : "Fórumszöveg"} · {ai.date} ·
                Az AI tévedhet, ellenőrizd a hivatkozott pontokat.
              </p>
            </>
          )}
        </div>
      )}
      {state === "local" && (
        <p className="notice">
          A fórum élő ellenőrzése nem érhető el. A mentett összefoglalókban
          keresel. Döntés előtt nézd meg a forrást is.
        </p>
      )}
      {browse && (
        <div className="examples">
          <h2>Gyakori kérdések</h2>
          {samples.map((q) => (
            <button key={q} onClick={() => setQuery(q)}>
              {q}
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
      <div className="rulebar">
        <h2>
          {browse
            ? "Fejezetek"
            : ambiguous
              ? "Melyik rablásra gondolsz?"
              : results.length + " találat"}
        </h2>
        {!browse && (
          <button onClick={() => setQuery("")}>
            <BookOpenText />
            Fejezetek
          </button>
        )}
      </div>
      {browse ? (
        <div className="chapters">
          {Object.entries(data.chapters).map(([id, name]) => (
            <button
              key={id}
              onClick={() => {
                scope(id);
                select("");
              }}
            >
              <small>{id.padStart(2, "0")}</small>
              {name}
              <ChevronRight />
            </button>
          ))}
        </div>
      ) : !entry ? (
        <p>
          Nincs megfelelő találat. Próbálj rövidebb kulcsszót vagy
          szabálypontot, például „15.6”.
        </p>
      ) : (
        <div className="guide">
          <div className="choices" key={query + chapter}>
            {results.map(({ rule: r }) => (
              <button
                key={r.id}
                className={!ambiguous && r === rule ? "picked" : ""}
                onClick={() => choose(r.id)}
              >
                <small>{r.id}</small>
                {r.title}
              </button>
            ))}
          </div>
          {ambiguous ? (
            <p>
              A szükséges létszám rablástípusonként eltér. Válassz egy
              szabálypontot.
            </p>
          ) : (
            <div className="answer" key={rule.id}>
              <small>{data.chapters[rule.chapter]}</small>
              <h2>
                {rule.id} · {rule.title}
              </h2>
              {entry.weak && !selected && (
                <p className="warn">
                  Lehetséges találat. Ellenőrizd, hogy erre a helyzetre
                  vonatkozik-e.
                </p>
              )}
              <p className="lead">{summary}</p>
              {included.map((r) => (
                <p key={r.id}>
                  {r.summary} <Reference id={r.id}>{r.id}</Reference>
                </p>
              ))}
              {entry.best && rule.summary && entry.best.line !== summary && (
                <blockquote>{entry.best.line}</blockquote>
              )}
              <div className="actions">
                <button onClick={() => copy(text)}>
                  <Copy />
                  Válasz másolása
                </button>
                <button onClick={() => copy(link(rule.id))}>
                  <Link2 />
                  Hivatkozás
                </button>
                <Reference id={rule.id}>Fórum · {rule.id}</Reference>
              </div>
              {rule.lines.length > 0 && (
                <details>
                  <summary>Teljes szabálypont</summary>
                  <ul>
                    {rule.lines.map((l, i) => (
                      <li key={i}>{l}</li>
                    ))}
                  </ul>
                </details>
              )}
              {extra.length > 0 && (
                <div className="related">
                  <h3>Kapcsolódó pontok</h3>
                  {extra.map((r) => (
                    <button key={r.id} onClick={() => setQuery(r.id)}>
                      {r.id} · {r.title}
                      <ChevronRight />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
