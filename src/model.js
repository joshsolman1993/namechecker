import { local, validate, clean, fold } from "./names.js";
import { source } from "./wiki.js";
export function inspect(input, online = true) {
  const name = clean(input);
  return {
    input,
    name,
    hits: local(name),
    issues: validate(input),
    state: online ? "pending" : "offline",
  };
}
export function flag(row, lists) {
  const key = fold(row.name);
  return lists.block.some((n) => fold(n) === key)
    ? "Saját tiltólista"
    : lists.allow.some((n) => fold(n) === key)
      ? "Saját kivétel"
      : "";
}
export const states = {
  pending: "Online keresés…",
  error: "Hiányos online ellenőrzés",
  offline: "Csak helyi keresés",
  done: "Online ellenőrizve",
};
export const outcome = (r) =>
  r.hits[0]?.reason ||
  r.issues[0] ||
  (r.state === "done" ? "Nincs találat" : states[r.state]);
export function fields(r, lists) {
  return [
    r.input,
    states[r.state],
    flag(r, lists),
    r.issues.join(" / "),
    r.hits
      .map((h) => h.name + " (" + h.reason + " · " + h.variant + ")")
      .join(" / ") ||
      (r.state === "done" ? "Nincs találat" : "Nincs helyi találat"),
    r.hits.map(source).join(" "),
  ];
}
export function report(rows, lists) {
  return (
    "**RADAR · Névellenőrzés**\n" +
    rows
      .map((r) => fields(r, lists).filter(Boolean).join(" — "))
      .join("\n")
      .replace(/@/g, "@​")
  );
}
export function csv(rows, lists) {
  const lines = [
    ["Név", "Ellenőrzés", "Saját lista", "Névforma", "Találatok", "Források"],
    ...rows.map((r) => fields(r, lists)),
  ];
  return (
    "\uFEFF" +
    lines
      .map((line) =>
        line
          .map(
            (v) =>
              '"' +
              (/^[\s]*[=+@-]/.test(v) ? "'" : "") +
              v.replaceAll('"', '""') +
              '"',
          )
          .join(";"),
      )
      .join("\r\n")
  );
}
