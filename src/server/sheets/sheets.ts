/* Spreadsheets: what is on a page of the kind "sheet" (public/features/sheet). The page itself is a note; its cells are here, and what they say is
   in the note's html as tables, so the list, search and agents see them.
   A book is a set of records (sheet-core.js says which), one row in the database each: a change saves only the rows of the sheet it touches, and a page
   gets only what is newer than it has. Every field has a stamp of its own and the later one counts, so two people never write over each other's cells.
   What formulas come to is worked out by the same files as on the page, apart from the server and never for longer than a moment. */
import { readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { noteRoom, publish } from "@/server/core/bus";
import { getDb } from "@/server/core/db";
import { safeUrl } from "@/server/notes/note-html";
import { getNote, putNote } from "@/server/notes/notes";

export type Rec = { k: string; f: Record<string, unknown>; s: Record<string, number> };
export type Recs = Record<string, Rec>;
export const MAX_BOOK = 8_000_000, MAX_BODY = 3_000_000;
const MAX_RECS = 60_000, REC = /^(?:[a-z0-9]{8}|[a-z0-9]{8}[rc][a-z0-9]{1,12})$/;

/* ---------- what a field may hold ---------- */
type Check = (v: unknown) => unknown; // undefined: not allowed
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const text = (max: number): Check => (v) => (typeof v === "string" ? v.replace(/\r/g, "").slice(0, max) : undefined);
const num = (min: number, max: number): Check => (v) => (typeof v === "number" && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : undefined);
const whole = (min: number, max: number): Check => (v) => { const n = num(min, max)(v); return n === undefined ? undefined : Math.round(n as number); };
const color: Check = (v) => (v === "" || /^#[0-9a-f]{6}$/i.test(String(v)) ? String(v).toLowerCase() : undefined), flag = whole(0, 1), one = (...of: string[]): Check => (v) => (of.includes(v as string) ? v : undefined);
const TOKEN = /^`(?:[a-z0-9]{8}!)?\$?[a-z0-9]*,\$?[a-z0-9]*(?::\$?[a-z0-9]*,\$?[a-z0-9]*)?`$/, token: Check = (v) => (typeof v === "string" && v.length < 90 && (v === "" || TOKEN.test(v)) ? v : undefined);
const list = (of: Check, max: number): Check => (v) => (Array.isArray(v) ? v.slice(0, max).map(of).filter((x) => x !== undefined) : undefined);
const shape = (of: Record<string, Check>): Check => (v) => { if (!isObj(v)) return undefined; const o: Obj = {}; for (const [k, c] of Object.entries(of)) if (Object.hasOwn(v, k)) { const x = c(v[k]); if (x !== undefined) o[k] = x; } return o; };
const map = (key: RegExp, of: Check, max: number): Check => (v) => { if (!isObj(v)) return undefined; const o: Obj = {}; for (const [k, x] of Object.entries(v).slice(0, max)) if (key.test(k)) { const y = of(x); if (y !== undefined) o[k] = y; } return o; };
const none = (c: Check): Check => (v) => (v === null || v === "" ? null : c(v)), place = num(-1e15, 1e15), time = num(0, 9e12);
const link: Check = (v) => (typeof v === "string" && v.length <= 2000 && (v === "" || /^#(note|sheet|cell)=[\w`,:$!-]+$/.test(v) || safeUrl(v)) ? v : undefined);
const cell: Check = (v) => (typeof v === "boolean" ? v : typeof v === "number" ? (Number.isFinite(v) ? v : undefined) : typeof v === "string" ? v.replace(/\r/g, "").slice(0, 30_000) : undefined);
const edge = list((v) => (typeof v === "string" ? v.slice(0, 9) : typeof v === "number" ? Math.min(9, Math.max(0, v)) : undefined), 2);
const RULE = { op: text(8), a: text(300), b: text(300) };
const look = shape({ b: flag, i: flag, u: flag, k: flag, c: color, f: color, fs: num(5, 96), ff: text(30), a: one("", "l", "c", "r"), va: one("", "t", "m", "b"), w: whole(0, 2), nf: text(120), ind: whole(0, 12), rot: whole(-90, 90), l: link, bt: edge, br: edge, bb: edge, bl: edge, dv: none(shape({ ...RULE, t: one("list", "check", "num", "date", "text", "fx"), o: list(shape({ v: text(200), c: color }), 300), r: token, no: flag, say: text(200) })) });
const FIELDS: Record<string, Record<string, Check>> = {
  sheet: { n: text(60), pos: place, c: color, rows: whole(1, 20_000), cols: whole(1, 300), fr: whole(0, 60), fc: whole(0, 26), grid: flag, hide: flag, x: time, mg: list(token, 2000), flt: none(shape({ r: token, by: map(/^[a-z0-9]{1,12}$/, shape({ ...RULE, no: list(text(300), 3000) }), 300) })), cf: list(shape({ ...RULE, r: list(token, 20), s: look, cs: list(color, 3) }), 60) },
  row: { pos: place, h: none(num(4, 800)), hide: flag, x: time, s: none(look) },
  col: { pos: place, w: none(num(8, 1200)), hide: flag, x: time, s: none(look) },
  chart: { sh: text(8), t: text(120), kind: one("col", "bar", "scol", "sbar", "line", "area", "pie", "donut", "dot", "combo"), r: list(token, 12), px: num(0, 1e6), py: num(0, 1e6), w: num(120, 2400), h: num(90, 1800), x: time, pos: place, head: whole(0, 2), first: whole(0, 2), by: one("", "r", "c"), xt: text(80), yt: text(80), leg: one("", "t", "b", "r", "n"), lab: flag, zero: flag, smooth: flag, cs: list(color, 12), min: none(num(-1e300, 1e300)), max: none(num(-1e300, 1e300)) },
  name: { n: text(60), r: token, x: time },
};
const ofRow = (n: string): Check | undefined => { const m = /^([vsn])([a-z0-9]{1,12})$/.exec(n); return m ? (m[1] === "v" ? cell : m[1] === "s" ? none(look) : text(2000)) : undefined; };
const kindOf = (id: string, k: string): boolean => (k === "row" ? id[8] === "r" : k === "col" ? id[8] === "c" : id.length === 8);

/** Puts one change into a record. Returns whether it is different now. */
function mergeOne(r: Rec, raw: Rec, now: number): boolean {
  const may = FIELDS[r.k]; let hit = false;
  for (const name of Object.keys(raw.f)) {
    const check = Object.hasOwn(may, name) ? may[name] : r.k === "row" ? ofRow(name) : undefined, v = check?.(raw.f[name]), t = Math.min(Number(raw.s[name]) || 0, now + 5000), was = r.s[name] ?? 0;
    if (v === undefined || t <= 0 || t < was || (t === was && JSON.stringify(v) <= JSON.stringify(r.f[name]))) continue; // the same moment: everyone picks the same one
    if (JSON.stringify(v) !== JSON.stringify(r.f[name])) hit = true; r.f[name] = v; r.s[name] = t;
  }
  return hit;
}
type Row = { id: string; k: string; f: string; s: string };
const recOf = (r: Row): Rec => ({ k: r.k, f: JSON.parse(r.f) as Obj, s: JSON.parse(r.s) as Record<string, number> });

export const revAt = (user: string, note: string): number => (getDb().prepare("SELECT rev FROM sheet_books WHERE user_id = ? AND note_id = ?").get(user, note) as { rev: number } | undefined)?.rev ?? 0;
/** A book, or only what is newer than rev. */
export function getBook(user: string, note: string, rev = 0): { recs: Recs; rev: number } {
  const at = revAt(user, note); if (rev === at) return { recs: {}, rev }; // a page that has more than there is here gets all of it
  return { recs: Object.fromEntries((getDb().prepare("SELECT id, k, f, s FROM sheet_recs WHERE user_id = ? AND note_id = ? AND rev > ?").all(user, note, rev > at ? 0 : rev) as Row[]).map((r) => [r.id, recOf(r)])), rev: at };
}
/** Saves changes. own: by the owner's page, which keeps the note itself in step; for everyone else it is done here, a little later. */
export function saveBook(user: string, note: string, from: unknown, o: { by?: string; own?: boolean } = {}): { rev: number; hits: number } | null {
  const db = getDb(), now = Date.now(); let rev = 0, hits = 0; if (!isObj(from)) return { rev, hits };
  db.exec("BEGIN IMMEDIATE");
  try {
    const h = db.prepare("SELECT rev, size, n FROM sheet_books WHERE user_id = ? AND note_id = ?").get(user, note) as { rev: number; size: number; n: number } | undefined; rev = h?.rev ?? 0; let size = h?.size ?? 0, n = h?.n ?? 0;
    const get = db.prepare("SELECT id, k, f, s FROM sheet_recs WHERE user_id = ? AND note_id = ? AND id = ?"), put = db.prepare("INSERT INTO sheet_recs (user_id, note_id, id, k, f, s, rev) VALUES (?, ?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, note_id, id) DO UPDATE SET f = excluded.f, s = excluded.s, rev = excluded.rev");
    for (const [id, raw] of Object.entries(from as Recs)) {
      if (!REC.test(id) || !isObj(raw) || !isObj(raw.f) || !isObj(raw.s)) continue; const was = get.get(user, note, id) as Row | undefined, k = was?.k ?? String(raw.k); if (!Object.hasOwn(FIELDS, k) || !kindOf(id, k)) continue;
      const r: Rec = was ? recOf(was) : { k, f: {}, s: {} }; if (!mergeOne(r, raw, now)) continue;
      const f = JSON.stringify(r.f), s = JSON.stringify(r.s); size += f.length + s.length - (was ? was.f.length + was.s.length : 0); if (!was) n++; hits++; put.run(user, note, id, k, f, s, rev + 1);
    }
    if (size > MAX_BOOK || n > MAX_RECS) { db.exec("ROLLBACK"); return null; }
    if (hits) { rev++; db.prepare("INSERT INTO sheet_books (user_id, note_id, rev, size, n, updated) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(user_id, note_id) DO UPDATE SET rev = excluded.rev, size = excluded.size, n = excluded.n, updated = excluded.updated").run(user, note, rev, size, n, now); }
    db.exec("COMMIT");
  } catch (e) { db.exec("ROLLBACK"); throw e; }
  if (hits) { const m = { t: "sheet", id: note, rev, by: o.by ?? "" }; publish(`u:${user}`, m); publish(noteRoom(user, note), m); if (!o.own) wordsSoon(user, note); }
  return { rev, hits };
}
export function dropBook(user: string, note: string): void { const db = getDb(); db.prepare("DELETE FROM sheet_recs WHERE user_id = ? AND note_id = ?").run(user, note); db.prepare("DELETE FROM sheet_books WHERE user_id = ? AND note_id = ?").run(user, note); }

/* ---------- working it out: in a room of its own, which is left when it takes too long ---------- */
let code: vm.Script[] | null = null;
/** Runs js with X (sheet-core.js with its functions), recs and what is in give; what it leaves in out comes back. Everything goes in and out as JSON. */
export function withBook<V>(recs: Recs, js: string, give: Obj = {}, ms = 700): V | null {
  code ??= ["sheet-core.js", "sheet-fns.js"].map((f) => new vm.Script(readFileSync(path.join(/* turbopackIgnore: true */ process.cwd(), "public", "features/sheet", f), "utf8"), { filename: f }));
  const box = vm.createContext({ self: {}, inp: JSON.stringify({ recs, give }), out: "" }); vm.runInContext("self = globalThis", box);
  try {
    for (const c of code) c.runInContext(box, { timeout: 2000 });
    vm.runInContext(`(function () { var X = self.SheetCore, j = JSON.parse(inp), recs = j.recs, give = j.give, changed = {}, B = new X.Book(recs, { save: function (id, k, f) { var r = recs[id] || (recs[id] = { k: k, f: {}, s: {} }), c = changed[id] || (changed[id] = { k: k, f: {}, s: {} }), now = Date.now(); Object.keys(f).forEach(function (n) { r.f[n] = c.f[n] = f[n]; r.s[n] = c.s[n] = Math.max(now, (r.s[n] || 0) + 1); }); } }); B.begin(${ms - 100}); out = JSON.stringify((function () { ${js} })()); })()`, box, { timeout: ms });
    return JSON.parse(box.out as string) as V;
  } catch (e) { if ((e as { code?: string }).code === "ERR_SCRIPT_EXECUTION_TIMEOUT" || (e as Error)?.name === "RangeError") return null; throw e; }
}
/** What a new one starts with: the same as SheetCore.fresh on the page. */
export const freshBook = (): Recs => withBook<Recs>({}, "return X.fresh();") ?? {};
/** The sheets as a note reads: the same as on the page. */
export const asHtml = (recs: Recs): string | null => withBook<string>(recs, "return B.html();");
const soon = new Map<string, NodeJS.Timeout>();
/** The note's own words, once the writing has stopped for a moment. */
function wordsSoon(user: string, note: string): void { const k = `${user} ${note}`; clearTimeout(soon.get(k)); const t = setTimeout(() => { soon.delete(k); try { words(user, note); } catch (e) { console.error("sheet words", e); } }, 4000); t.unref?.(); soon.set(k, t); }
export function words(user: string, note: string): void { const n = getNote(user, note); if (!n || n.note.kind !== "sheet") return; const html = asHtml(getBook(user, note).recs); if (html !== null && html !== n.note.html) putNote(user, { ...n.note, html, updated: Date.now() }); }
/** A copy with new stamps, for a page of someone's own. */
export function copyOf(recs: Recs): Recs { const now = Date.now(); return Object.fromEntries(Object.entries(recs).map(([id, r]) => [id, { k: r.k, f: r.f, s: Object.fromEntries(Object.keys(r.f).map((n) => [n, now])) }])); }
