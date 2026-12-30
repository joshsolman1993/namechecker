import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ScanLine,
  BookOpenText,
  History,
  ListChecks,
  ChartNoAxesColumn,
  Settings2,
  Dices,
  Keyboard,
  ChevronRight,
  Menu,
  X,
  Search,
  Users,
  UserRound,
  ArrowUpRight,
  ArrowRight,
  Copy,
  FileDown,
  RefreshCw,
  Plus,
  Trash2,
  Gamepad2,
  Mic2,
  Trophy,
  Clapperboard,
  PanelLeft,
  ShieldCheck,
  Info,
  CornerDownLeft,
  Clock3,
} from "lucide-react";
import "@fontsource-variable/manrope";
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-ext-400.css";
import "./style.css";
import Radar from "./Radar";
import Rules from "./Rules.jsx";
import { people, clean, fold, generate, regions } from "./names";
import { inspect, states, flag, outcome, report, csv } from "./model";
import { lookup, article, source, wikiLink } from "./wiki";
const nav = [
  ["Névellenőrzés", ScanLine],
  ["Előzmények", History],
  ["Saját listák", ListChecks],
  ["Névgenerátor", Dices],
  ["Statisztika", ChartNoAxesColumn],
  ["Beállítások", Settings2],
  ["Szabályzat", BookOpenText],
];
const samples = [
  ["Michael Townley", "Videójáték", Gamepad2],
  ["Cristiano Ronaldo", "Sport", Trophy],
  ["Marshall Mathers", "Zene", Mic2],
  ["John Wick", "Film", Clapperboard],
];
const shortcuts = [
  ["Alt + S", "Szabályzat keresése"],
  ["Ctrl + K", "Gyorskeresés"],
  ["Ctrl + Enter", "Lista ellenőrzése"],
  ["↑ / ↓", "Lépkedés a találatok között"],
  ["Alt + C", "Kijelölt eredmény másolása"],
  ["?", "Billentyűparancsok"],
  ["Esc", "Bezárás"],
];
const defaults = {
  allow: [],
  block: [],
  online: true,
  remember: true,
  history: [],
};
function load() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem("radar-v1")) };
  } catch {
    return defaults;
  }
}
function Person({ hit, online }) {
  const [page, set] = useState(null);
  useEffect(() => {
    let alive = true;
    set(null);
    if (online && hit.title)
      article(hit, () => alive)
        .then((p) => alive && set(p))
        .catch(() => alive && set({ failed: true }));
    return () => {
      alive = false;
    };
  }, [hit, online]);
  return (
    <article>
      {page?.image && (
        <a href={wikiLink(hit)} target="_blank" rel="noreferrer">
          <img src={page.image} alt={hit.name} referrerPolicy="no-referrer" />
        </a>
      )}
      <small className="accent">
        {hit.reason}
        {hit.reason !== "Pontos egyezés" && " · " + hit.variant}
      </small>
      <h3>{hit.name}</h3>
      <p>{hit.desc}</p>
      {page?.text && (
        <p>
          {page.text}{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA
          </a>
        </p>
      )}
      <div className="actions">
        <a href={source(hit)} target="_blank" rel="noreferrer">
          {hit.id ? "Wikidata" : "Keresés a Wikidatán"} <ArrowUpRight />
        </a>
        {hit.title && (
          <a href={wikiLink(hit)} target="_blank" rel="noreferrer">
            Wikipédia <ArrowUpRight />
          </a>
        )}
      </div>
      {page?.redirect && (
        <small>A Wikipédia egy kapcsolódó szócikkre irányít.</small>
      )}
      {page?.failed && <small>Az előnézet nem érhető el.</small>}
    </article>
  );
}
function App() {
  const [question, ask] = useState("");
  const [term, filterHistory] = useState("");
  const [store, set] = useState(load),
    [page, go] = useState(location.hash === "#szabalyzat" ? 6 : 0),
    [bulk, batch] = useState(false),
    [query, type] = useState(""),
    [list, paste] = useState(""),
    [rows, show] = useState([]),
    [index, select] = useState(0),
    [filter, sort] = useState("Mind"),
    [notice, tell] = useState(""),
    [menu, toggle] = useState(false),
    [region, choose] = useState(0),
    [names, roll] = useState(() => generate()),
    [custom, edit] = useState(""),
    [kind, switchKind] = useState("block"),
    [collapsed, collapse] = useState(false);
  const input = useRef(),
    generation = useRef(0),
    timer = useRef(),
    dialog = useRef(),
    detail = useRef();
  const update = (patch) => set((s) => ({ ...s, ...patch }));
  useEffect(() => {
    const change = () => go(location.hash === "#szabalyzat" ? 6 : 0);
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  useEffect(() => {
    if (page === 6 || location.hash === "#szabalyzat")
      window.history.replaceState(
        null,
        "",
        location.pathname + location.search + (page === 6 ? "#szabalyzat" : ""),
      );
  }, [page]);
  function toast(msg) {
    clearTimeout(timer.current);
    tell(msg);
    timer.current = setTimeout(() => tell(""), 3200);
  }
  useEffect(() => {
    try {
      localStorage.setItem("radar-v1", JSON.stringify(store));
    } catch {
      toast("A böngésző nem tudta menteni a változásokat.");
    }
  }, [store]);
  const mode = (b) => {
    batch(b);
    go(0);
    toggle(false);
    requestAnimationFrame(() => input.current?.focus());
  };
  function navigate(n) {
    go(n);
    toggle(false);
    window.scrollTo(0, 0);
  }
  const pending = rows.filter((r) => r.state === "pending").length;
  const bulkResult = rows[0]?.bulk;
  const searching = rows.length > 0 && bulk === bulkResult;
  const visible = rows
    .map((r, i) => ({ r, i }))
    .filter(
      ({ r }) =>
        filter === "Mind" ||
        (filter === "Találat" && r.hits.length) ||
        (filter === "Jelzés" && (r.issues.length || flag(r, store))) ||
        (filter === "Hiba" && r.state === "error") ||
        (filter === "Nincs találat" && !r.hits.length && r.state === "done"),
    );
  const current = visible.find((v) => v.i === index) || visible[0];
  const selected = current?.r;
  useEffect(() => {
    if (detail.current) detail.current.scrollTop = 0;
  }, [current?.i, selected?.run]);
  async function onlineCheck(r, version) {
    const alive = () => generation.current === version;
    const result = await lookup(r.name, r.hits, alive).catch(() => ({
      state: "error",
      hits: r.hits,
    }));
    if (!alive()) return;
    show((old) => old.map((x) => (x.key === r.key ? { ...x, ...result } : x)));
    set((s) => ({
      ...s,
      history: s.history.map((x) =>
        x.run === r.run && x.key === r.key
          ? {
              ...x,
              state: result.state,
              label: outcome({ ...r, ...result }),
              matched: !!result.hits.length,
            }
          : x,
      ),
    }));
  }
  function scan(value = bulk ? list : query, isBatch = bulk) {
    const data = value
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
    if (!data.length) return input.current?.focus();
    if (data.length > 50 || data.some((x) => x.length > 100 || !clean(x)))
      return toast("Legfeljebb 50 sor, nevenként 1–100 karakter adható meg.");
    const run = Date.now(),
      version = ++generation.current;
    const group = data.map((input) => ({
      ...inspect(input, store.online),
      run,
      key: clean(input).toLowerCase(),
      bulk: isBatch,
    }));
    if (isBatch) paste(value);
    else type(value);
    go(0);
    batch(isBatch);
    sort("Mind");
    select(0);
    show(group);
    toggle(false);
    if (store.remember)
      set((s) => ({
        ...s,
        history: [
          ...group.map((r) => ({
            name: r.input,
            key: r.key,
            run,
            label: outcome(r),
            matched: !!r.hits.length,
            state: r.state,
            warning: r.issues.length > 0,
          })),
          ...s.history,
        ].slice(0, 500),
      }));
    if (store.online)
      (async () => {
        for (const r of new Map(group.map((x) => [x.key, x])).values()) {
          if (version !== generation.current) return;
          await onlineCheck(r, version);
        }
      })();
    if (isBatch)
      requestAnimationFrame(() =>
        document.querySelector(".results")?.scrollIntoView({ block: "start" }),
      );
    else window.scrollTo(0, 0);
  }
  function retry(r) {
    if (!store.online)
      return toast("Kapcsold be az online keresést a beállításokban.");
    show((old) =>
      old.map((x) => (x.key === r.key ? { ...x, state: "pending" } : x)),
    );
    onlineCheck({ ...r, hits: inspect(r.input).hits }, generation.current);
  }
  function add(name, k) {
    if (!clean(name)) return;
    const without = (arr) => arr.filter((n) => fold(n) !== fold(name));
    const lists = { block: without(store.block), allow: without(store.allow) };
    lists[k].unshift(clean(name));
    update(lists);
    edit("");
    toast(k === "block" ? "Tiltólistára került" : "Kivételek közé került");
  }
  async function copy(str) {
    try {
      await navigator.clipboard.writeText(str);
      toast(
        str.length > 2000
          ? "Másolva. Hosszú jelentés, több üzenetben küldhető."
          : "Vágólapra másolva",
      );
    } catch {
      window.prompt("Másold ki a szöveget", str);
    }
  }
  function download() {
    const url = URL.createObjectURL(
      new Blob([csv(rows, store)], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "radar-" + Date.now() + ".csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  useEffect(() => {
    const keys = (e) => {
      if (e.key === "Escape") {
        toggle(false);
        return;
      }
      if (dialog.current?.open) return;
      if (e.altKey && e.key.toLowerCase() === "s") {
        e.preventDefault();
        navigate(6);
        requestAnimationFrame(() =>
          document.getElementById("rule-question")?.select(),
        );
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        mode(false);
        requestAnimationFrame(() => input.current?.select());
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !page && bulk) {
        e.preventDefault();
        scan();
        return;
      }
      if (e.target.matches("input,textarea,select")) return;
      if (e.key === "?") dialog.current.showModal();
      if (!page && searching && selected) {
        if (e.altKey && e.key.toLowerCase() === "c") {
          e.preventDefault();
          copy(report([selected], store));
        }
        if (bulk && ["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          const n =
            visible[
              visible.indexOf(current) + (e.key === "ArrowDown" ? 1 : -1)
            ];
          if (n) {
            select(n.i);
            document
              .getElementById("r" + n.i)
              ?.scrollIntoView({ block: "nearest" });
          }
        }
      }
    };
    window.addEventListener("keydown", keys);
    return () => window.removeEventListener("keydown", keys);
  });

  const help = (
    <button
      className="icon"
      title="Billentyűparancsok"
      onClick={() => dialog.current.showModal()}
    >
      <Keyboard />
    </button>
  );
  const history = store.history;
  const historyRows = (arr) =>
    arr.map((h, i) => (
      <button className="line" key={i} onClick={() => scan(h.name, false)}>
        <Clock3 />
        <b>{h.name}</b>
        <span>{h.state === "pending" ? "Helyi ellenőrzés" : h.label}</span>
        <small>
          {new Date(h.run).toLocaleString("hu-HU", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </small>
        <ArrowUpRight />
      </button>
    ));
  const [title] = nav[page];
  const clear = () => {
    if (confirm("Törlöd az összes helyi előzményt és statisztikát?"))
      update({ history: [] });
  };
  return (
    <div className={"app " + (menu ? "open " : "") + (collapsed ? "mini" : "")}>
      {menu && (
        <button
          className="overlay"
          aria-label="Menü bezárása"
          onClick={() => toggle(false)}
        />
      )}
      <aside>
        <button className="brand" onClick={() => navigate(0)}>
          <img src="./radar.svg" alt="" />
          <strong>RADAR</strong>
        </button>
        <nav>
          {[0, 6, 1, 2, 3, 4].map((i) => {
            const [label, I] = nav[i];
            return (
              <React.Fragment key={label}>
                {i === 0 && <small>Áttekintés</small>}
                {i === 3 && <small>Eszközök</small>}
                <button
                  title={label}
                  className={page === i ? "active" : ""}
                  onClick={() => navigate(i)}
                >
                  <I />
                  <span>{label}</span>
                </button>
              </React.Fragment>
            );
          })}
        </nav>
        <div className="bottom">
          <button
            title="Beállítások"
            className={page === 5 ? "active" : ""}
            onClick={() => navigate(5)}
          >
            <Settings2 />
            <span>Beállítások</span>
          </button>
          <div className="local">
            <ShieldCheck />
            <span>
              Helyi tárolás<small>Saját böngésző</small>
            </span>
          </div>
        </div>
      </aside>
      <main>
        <header>
          <button
            className="icon desktop"
            title="Oldalsáv"
            onClick={() => collapse(!collapsed)}
          >
            <PanelLeft />
          </button>
          <button
            className="icon mobile"
            title="Menü"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <i />
          <span className="crumb">RADAR</span>
          <ChevronRight className="crumb" />
          <b>{title}</b>
          <div className="push" />
          <button
            className="status"
            title="Keresési beállítások"
            onClick={() => navigate(5)}
          >
            <em />
            {store.online ? "Hibrid keresés" : "Helyi keresés"}
          </button>
          <i />
          {help}
        </header>
        <section key={page}>
          {page === 6 ? (
            <Rules query={question} ask={ask} copy={copy} />
          ) : page === 0 ? (
            <>
              <div className="hero">
                <Radar />
                <h1>Névellenőrzés</h1>
                <p>Ellenőrizd a karakterneveket a regisztráció előtt.</p>
                <div className="tabs">
                  <button
                    className={!bulk ? "chosen" : ""}
                    onClick={() => mode(false)}
                  >
                    <UserRound />
                    Gyorskeresés
                  </button>
                  <button
                    className={bulk ? "chosen" : ""}
                    onClick={() => mode(true)}
                  >
                    <Users />
                    Tömeges<span className="wide"> ellenőrzés</span>
                  </button>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    scan();
                  }}
                  className={bulk ? "bulk search" : "search"}
                >
                  {bulk ? (
                    <textarea
                      ref={input}
                      placeholder={"Soronként egy karakternevet adj meg…"}
                      aria-label="Karakternevek"
                      value={list}
                      onChange={(e) => paste(e.target.value)}
                    />
                  ) : (
                    <>
                      <Search />
                      <input
                        aria-label="Karakternév"
                        ref={input}
                        maxLength={100}
                        placeholder="Írj be egy karakternevet…"
                        value={query}
                        onChange={(e) => type(e.target.value)}
                        onPaste={(e) => {
                          const t = e.clipboardData.getData("text").trim();
                          if (t.includes("\n")) {
                            e.preventDefault();
                            paste(t);
                            mode(true);
                          }
                        }}
                      />
                      {query ? (
                        <button
                          aria-label="Keresés törlése"
                          type="button"
                          className="icon"
                          onClick={() => {
                            type("");
                            show([]);
                            generation.current++;
                            input.current.focus();
                          }}
                        >
                          <X />
                        </button>
                      ) : (
                        <kbd>Ctrl K</kbd>
                      )}
                    </>
                  )}
                  {bulk && (
                    <small>
                      {list.split("\n").filter((l) => l.trim()).length} / 50 név
                    </small>
                  )}
                  <button className="primary">
                    Ellenőrzés <CornerDownLeft />
                  </button>
                </form>
                <div className="hint">
                  <Info />
                  {store.online
                    ? "A keresett név eljut a Wikimediához. Az előzmények a böngésződben maradnak."
                    : "Csak a helyi adatbázisban keresel."}
                </div>
              </div>
              {searching ? (
                <div className="results">
                  {bulk && pending > 0 && (
                    <progress
                      value={rows.length - pending}
                      max={rows.length}
                      aria-label="Feldolgozás"
                    />
                  )}
                  <div className="row">
                    <h2>{bulk ? "Eredmények" : "Keresési eredmény"}</h2>
                    {bulk && (
                      <small aria-live="polite">
                        {rows.length - pending} / {rows.length} kész
                      </small>
                    )}
                    <div className="push" />
                    {bulk && (
                      <button onClick={() => copy(report(rows, store))}>
                        <Copy />
                        Mind
                      </button>
                    )}
                    <button onClick={download}>
                      <FileDown />
                      CSV
                    </button>
                  </div>
                  {bulk && (
                    <div className="filters">
                      {[
                        "Mind",
                        "Találat",
                        "Jelzés",
                        "Hiba",
                        "Nincs találat",
                      ].map((f) => (
                        <button
                          key={f}
                          className={filter === f ? "chosen" : ""}
                          onClick={() => sort(f)}
                        >
                          {f}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className={bulk ? "split" : ""}>
                    {bulk && (
                      <div className="list">
                        {visible.map(({ r, i }) => (
                          <button
                            id={"r" + i}
                            key={i}
                            className={i === current?.i ? "picked" : ""}
                            onClick={() => {
                              select(i);
                              if (innerWidth < 760)
                                detail.current?.scrollIntoView({
                                  block: "start",
                                });
                            }}
                          >
                            <b>{r.input}</b>
                            <small>
                              {r.state === "error" ? "Hiányos" : outcome(r)}
                              {r.state === "pending" &&
                                outcome(r) !== states.pending &&
                                " …"}
                            </small>
                          </button>
                        ))}
                      </div>
                    )}
                    {selected ? (
                      <div className="detail" ref={detail}>
                        <div className="row">
                          <h3>{selected.input}</h3>
                          <div className="push" />
                          <button
                            title="Másolás Discordra"
                            onClick={() => copy(report([selected], store))}
                          >
                            <Copy />
                            Másolás
                          </button>
                        </div>
                        <div className="actions">
                          <small
                            className={
                              selected.state === "done" ? "accent" : "warn"
                            }
                          >
                            {states[selected.state]}
                          </small>
                          {selected.state === "error" && (
                            <button onClick={() => retry(selected)}>
                              <RefreshCw />
                              Újra
                            </button>
                          )}
                          {[...selected.issues, flag(selected, store)]
                            .filter(Boolean)
                            .map((s) => (
                              <small className="tag" key={s}>
                                {s}
                              </small>
                            ))}
                        </div>
                        {selected.hits.map((h, i) => (
                          <Person
                            key={h.id || h.name + i}
                            hit={h}
                            online={store.online}
                          />
                        ))}
                        {!selected.hits.length && (
                          <p>
                            {selected.state === "done"
                              ? "Nincs találat az ellenőrzött forrásokban."
                              : "A helyi adatbázisban nincs egyezés."}
                          </p>
                        )}
                        {selected.hits.length > 0 && (
                          <p className="advice">
                            Az egyezés tájékoztató jellegű. Gyakori névnél
                            ellenőrizd a forrásokat is.
                          </p>
                        )}
                        <div className="actions bottomline">
                          <button onClick={() => add(selected.name, "block")}>
                            <Plus />
                            Tiltólista
                          </button>
                          <button onClick={() => add(selected.name, "allow")}>
                            <Plus />
                            Kivételek
                          </button>
                          <button onClick={() => navigate(3)}>
                            <Dices />
                            Másik név
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p>Nincs ilyen sor.</p>
                    )}
                  </div>
                </div>
              ) : history.length ? (
                <>
                  <div className="row">
                    <h2>Legutóbbi ellenőrzések</h2>
                    <div className="push" />
                    <button onClick={() => navigate(1)}>
                      Összes <ArrowRight />
                    </button>
                  </div>
                  <div className="table">
                    {historyRows(history.slice(0, 5))}
                  </div>
                </>
              ) : (
                <>
                  <div className="row">
                    <h2>Próbakeresések</h2>
                  </div>
                  <div className="table">
                    {samples.map(([n, c, I], i) => (
                      <button
                        key={n}
                        className="line sample"
                        onClick={() => scan(n, false)}
                      >
                        <span className={"tile t" + i}>
                          <I />
                        </span>
                        <b>{n}</b>
                        <span>{c}</span>
                        <ArrowUpRight />
                      </button>
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <>
              <h1>{title}</h1>
              {page === 1 && (
                <>
                  <div className="row">
                    <p>
                      Az utolsó 500 helyi keresés. Kattints egy névre az
                      újraellenőrzéshez.
                    </p>
                    <div className="push" />
                    <button onClick={clear}>
                      <Trash2 />
                      Törlés
                    </button>
                  </div>
                  {history.length ? (
                    <>
                      <div className="search historySearch">
                        <Search />
                        <input
                          placeholder="Keresés az előzményekben"
                          value={term}
                          aria-label="Keresés az előzményekben"
                          onChange={(e) => filterHistory(e.target.value)}
                        />
                      </div>
                      <div className="table">
                        {historyRows(
                          history.filter((h) =>
                            fold(h.name).includes(fold(term)),
                          ),
                        )}
                        {!history.some((h) =>
                          fold(h.name).includes(fold(term)),
                        ) && <p>Nincs ilyen előzmény.</p>}
                      </div>
                    </>
                  ) : (
                    <p>Még nincs mentett keresés.</p>
                  )}
                </>
              )}
              {page === 2 && (
                <>
                  <p>
                    A saját jelzések csak ebben a böngészőben láthatók. Egy név
                    egyszerre egy listán szerepelhet.
                  </p>
                  <div className="tabs">
                    {["block", "allow"].map((k) => (
                      <button
                        key={k}
                        className={kind === k ? "chosen" : ""}
                        onClick={() => switchKind(k)}
                      >
                        {k === "block" ? "Tiltólista" : "Kivételek"} (
                        {store[k].length})
                      </button>
                    ))}
                  </div>
                  <form
                    className="search"
                    onSubmit={(e) => {
                      e.preventDefault();
                      add(custom, kind);
                    }}
                  >
                    <input
                      placeholder="Karakternév"
                      aria-label="Listára kerülő név"
                      required
                      maxLength={100}
                      value={custom}
                      onChange={(e) => edit(e.target.value)}
                    />
                    <button className="primary">
                      <Plus />
                      Hozzáadás
                    </button>
                  </form>
                  {store[kind].length ? (
                    store[kind].map((n) => (
                      <div className="row" key={n}>
                        <b>{n}</b>
                        <div className="push" />
                        <button
                          title="Eltávolítás"
                          onClick={() =>
                            update({
                              [kind]: store[kind].filter((x) => x !== n),
                            })
                          }
                        >
                          <Trash2 />
                        </button>
                      </div>
                    ))
                  ) : (
                    <p>A lista még üres.</p>
                  )}
                </>
              )}
              {page === 3 && (
                <>
                  <p>Válassz egy javaslatot a teljes névellenőrzéshez.</p>
                  <div className="row">
                    <select
                      aria-label="Név eredete"
                      value={region}
                      onChange={(e) => {
                        choose(+e.target.value);
                        roll(generate(+e.target.value));
                      }}
                    >
                      {regions.map((r, i) => (
                        <option key={r} value={i}>
                          {r}
                        </option>
                      ))}
                    </select>
                    <button
                      className="primary"
                      onClick={() => roll(generate(region))}
                    >
                      <RefreshCw />
                      Új nevek
                    </button>
                  </div>
                  <div className="table">
                    {names.map((n) => (
                      <button
                        className="line"
                        key={n}
                        onClick={() => scan(n, false)}
                      >
                        <Search />
                        <b>{n}</b>
                        <ArrowUpRight />
                      </button>
                    ))}
                  </div>
                </>
              )}
              {page === 4 && (
                <>
                  <p>Az ebben a böngészőben megőrzött keresések alapján.</p>
                  {Object.entries({
                    "Ellenőrzött név": history.length,
                    "Egyezést talált": history.filter((x) => x.matched).length,
                    "Névformai vagy magyar jelzés": history.filter(
                      (x) => x.warning,
                    ).length,
                    "Sikeres online ellenőrzés": history.filter(
                      (x) => x.state === "done",
                    ).length,
                    "Egyedi név": new Set(history.map((x) => x.key)).size,
                  }).map(([label, n]) => (
                    <div className="stat" key={label}>
                      <div className="row">
                        <b>{label}</b>
                        <strong>{n}</strong>
                      </div>
                      <div
                        style={{
                          width: (100 * n) / (history.length || 1) + "%",
                        }}
                      />
                    </div>
                  ))}
                </>
              )}
              {page === 5 && (
                <>
                  <p>
                    Helyi adatbázis · {people.length} személy és karakter. A
                    lefedettség részleges, az egyezések tájékoztató jellegűek.
                  </p>
                  {["online", "remember"].map((k) => (
                    <label className="setting" key={k}>
                      <span>
                        {k === "online"
                          ? "Online keresés"
                          : "Előzmények mentése"}
                        <small>
                          {k === "online"
                            ? "Wikidata és Wikipédia használata. A név eljut a Wikimediához."
                            : "Az utolsó 500 keresés és statisztikáik tárolása ezen az eszközön."}
                        </small>
                      </span>
                      <input
                        type="checkbox"
                        checked={store[k]}
                        onChange={() => {
                          if (k === "online") {
                            generation.current++;
                            show([]);
                          }
                          update({ [k]: !store[k] });
                        }}
                      />
                    </label>
                  ))}
                  <div className="row">
                    <button onClick={clear}>
                      <Trash2 />
                      Előzmények törlése
                    </button>
                    <button onClick={() => dialog.current.showModal()}>
                      <Keyboard />
                      Parancsok
                    </button>
                  </div>
                  <p>
                    A Wikipédia előnézetei a hivatkozott szócikkekből
                    származnak.{" "}
                    <a
                      href="https://creativecommons.org/licenses/by-sa/4.0/"
                      target="_blank"
                      rel="noreferrer"
                    >
                      CC BY-SA
                    </a>{" "}
                    · A képek saját licencét a forrásoldalon találod.
                  </p>
                </>
              )}
            </>
          )}
        </section>
      </main>
      <dialog ref={dialog}>
        <div className="row">
          <h2>Billentyűparancsok</h2>
          <button aria-label="Bezárás" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        {shortcuts.map(([key, label]) => (
          <div className="row" key={key}>
            {label}
            <kbd>{key}</kbd>
          </div>
        ))}
      </dialog>
      {notice && (
        <div className="toast" role="status">
          {notice}
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
