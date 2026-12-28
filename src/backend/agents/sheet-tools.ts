/* The agents' tools for a spreadsheet (src/backend/sheets/sheets.ts, src/frontend/features/sheet). Cells are meant by name, B4, as people see them. What is
   typed is read the same way as on the page (sheet-core.ts), and formulas come back worked out. */
import { type Args, bool, FULL, ID, int, need, no, type Place, place, R, S, str, T, title, toChange, type Tool, W, wrote } from "@/backend/agents/kit";
import { getBook, saveBook, withBook } from "@/backend/sheets/sheets";
import type { StampedRecords as Recs } from "@/models/record";

type F = Record<string, unknown>;
const SLOW = "This spreadsheet is too heavy to work out here. Ask for a smaller range.", KIND: Record<string, string> = { money: "$#,##0.00", percent: "0%", number: "#,##0.00", whole: "#,##0", date: "dd/mm/yyyy", text: "@", automatic: "" }, HEX = /^#[0-9a-f]{6}$/i;
const book = (p: Place): Recs => { if (p.note.kind !== "sheet") no("This isn't a spreadsheet. Use read_note for it, or make one with create_note and kind spreadsheet."); return getBook(p.user, p.id).recs; };

/* what runs beside the page's own code: see withBook */
const FIND = `var sheetOf = function (n) { var L = B.sheets(); if (!n) return L[0]; var s = B.sheetNamed(n); return s || null; };`;
const READ = `${FIND} var sh = sheetOf(give.sheet); if (!sh) return { bad: "There is no sheet called " + JSON.stringify(give.sheet) + "." };
  var info = B.sheets().map(function (s) { var u = B.used(s); return { n: recs[s].f.n, r: u.r + 1, c: u.c + 1, hide: !!recs[s].f.hide }; }), u = B.used(sh), R = give.range ? B.find(give.range, sh) : { sh: sh, r1: 0, c1: 0, r2: u.r, c2: u.c }; if (!R) return { bad: "There are no cells like " + give.range + "." };
  var out = [], left = 60000, r, c, more = 0; for (r = R.r1; r <= Math.min(R.r2, B.used(R.sh).r); r++) { var l = []; for (c = R.c1; c <= Math.min(R.c2, B.used(R.sh).c); c++) { var v = B.raw(R.sh, r, c), t = B.shown(R.sh, r, c); if (t === "" && (v === "" || v === undefined)) continue; var n = B.note(R.sh, r, c); l.push(X.colName(c) + (r + 1) + ": " + (B.isFx(v) ? B.text(v, R.sh) + " \\u2192 " : "") + t.replace(/\\s*\\n\\s*/g, " / ") + (n ? " [note: " + n + "]" : "")); } if (!l.length) continue; l = l.join(" | "); if (left < l.length) { more = r + 1; break; } left -= l.length; out.push(l); }
  return { info: info, at: recs[R.sh].f.n, rows: out, more: more };`;
const EDIT = `${FIND} var bad = "", done = 0, put = function (sh, r, c, t) {
    var L = B.lay(sh); if (r >= L.rows.length) B.insert(sh, "r", L.rows.length, r + 1 - L.rows.length); if (c >= L.cols.length) B.insert(sh, "c", L.cols.length, c + 1 - L.cols.length); L = B.lay(sh); if (r >= L.rows.length || c >= L.cols.length) { bad = "That is outside the sheet: at most 20,000 rows and 300 columns."; return; }
    var f = {}; if (t === null || t === "") f.v = ""; else if (typeof t !== "string") f.v = t; else { var i = X.input(t); if (i.fx) { f.v = B.stored(i.v, sh); var p = X.parse(f.v); if (p.bad) { bad = "The formula " + t.slice(0, 80) + " can't be read: it " + p.bad + "."; return; } } else f.v = i.v; if (i.nf && !B.look(sh, r, c).nf) f.s = Object.assign({}, B.stylesOwn(sh, r, c), { nf: i.nf }); } B.cell(sh, r, c, f); done++; };
  B.stylesOwn = function (sh, r, c) { var L = B.lay(sh), x = L.rr[r]; return (x && x.f["s" + L.cols[c]]) || {}; };
  var where = function (a, sh, grow) { var m = /^(?:.*!)?\\$?([A-Z]{1,3})\\$?(\\d+)(?::\\$?([A-Z]{1,3})\\$?(\\d+))?$/i.exec(a.trim()), R = B.find(a, sh); if (!R && m && grow) { var L = B.lay(sh), r = +(m[4] || m[2]), c = X.colIndex((m[3] || m[1]).toUpperCase()) + 1; if (r > 20000 || c > 300) return null; if (r > L.rows.length) B.insert(sh, "r", L.rows.length, r - L.rows.length); if (c > L.cols.length) B.insert(sh, "c", L.cols.length, c - L.cols.length); R = B.find(a, sh); } return R; };
  for (var q = 0; q < give.L.length && !bad; q++) { var e = give.L[q], n = "Change " + (q + 1) + ": ";
    if (e.add_sheet) { B.addSheet(e.add_sheet.slice(0, 60)); done++; continue; } var sh = sheetOf(e.sheet || give.sheet); if (!sh) { bad = n + "there is no sheet called " + JSON.stringify(e.sheet || give.sheet) + "."; break; }
    if (e.rename_sheet) { if (B.sheetNamed(e.rename_sheet) && B.sheetNamed(e.rename_sheet) !== sh) { bad = n + "there is a sheet with that name."; break; } B.put(sh, "sheet", { n: e.rename_sheet.slice(0, 60) }); done++; continue; }
    if (e.delete_sheet) { if (B.sheets().length < 2) { bad = n + "a spreadsheet needs one sheet."; break; } B.put(sh, "sheet", { x: Date.now() }); done++; continue; }
    if (e.insert_rows || e.insert_columns || e.delete_rows || e.delete_columns) { var k = e.insert_rows || e.delete_rows ? "r" : "c", s = String(e.insert_rows || e.insert_columns || e.delete_rows || e.delete_columns), m = (k === "r" ? /^(\\d+)(?::(\\d+))?$/ : /^([A-Z]+)(?::([A-Z]+))?$/i).exec(s); if (!m) { bad = n + (k === "r" ? "rows are given as 4 or 4:6." : "columns are given as C or C:E."); break; } var a = k === "r" ? m[1] - 1 : X.colIndex(m[1].toUpperCase()), b = m[2] ? (k === "r" ? m[2] - 1 : X.colIndex(m[2].toUpperCase())) : a; if (a < 0 || b < a || b - a > 999) { bad = n + "at most 1,000 at a time."; break; } if (e.insert_rows || e.insert_columns) B.insert(sh, k, a, b - a + 1); else if (!B.remove(sh, k, a, b)) { bad = n + "some of the sheet has to stay."; break; } done++; continue; }
    if (!e.at) { bad = n + "say which cells with at."; break; } var R = where(e.at, sh, true); if (!R) { bad = n + "there are no cells like " + e.at + "."; break; }
    if (e.value !== undefined) { for (var r = R.r1; r <= R.r2 && done < 20000; r++) for (var c = R.c1; c <= R.c2 && done < 20000; c++) { var v = e.value; if ((r > R.r1 || c > R.c1) && typeof v === "string" && v.charAt(0) === "=") v = B.text(B.shift(B.stored(v, R.sh), R.sh, r - R.r1, c - R.c1), R.sh); put(R.sh, r, c, v); } }
    if (e.values) e.values.forEach(function (l, i) { l.forEach(function (v, j) { if (!bad) put(R.sh, R.r1 + i, R.c1 + j, v); }); });
    if (e.note !== undefined) { B.cell(R.sh, R.r1, R.c1, { n: e.note.slice(0, 2000) }); done++; }
    if (e.look) { var W = e.values ? { r2: R.r1 + e.values.length - 1, c2: R.c1 + Math.max.apply(null, e.values.map(function (l) { return l.length; })) - 1 } : R; for (var r = R.r1; r <= Math.min(W.r2, R.r1 + 2000); r++) for (var c = R.c1; c <= W.c2; c++) B.cell(R.sh, r, c, { s: Object.assign({}, B.stylesOwn(R.sh, r, c), e.look) }); done++; }
    if (e.chart) { var id = X.id(8), Z = B.lay(R.sh), w = 0; for (var c = 0; c <= B.used(R.sh).c; c++) w += (Z.cr[c] && Z.cr[c].f.w) || 104; B.put(id, "chart", { sh: R.sh, x: 0, pos: Date.now(), kind: e.chart, t: e.title || "", r: [B.token(R, R.sh)], px: w + 24, py: 24 + 300 * Object.keys(recs).filter(function (k) { return recs[k].k === "chart" && !recs[k].f.x && recs[k].f.sh === R.sh; }).length, w: 480, h: 280 }); done++; }
  }
  if (bad) return { bad: bad }; var errs = []; B.begin(500); B.sheets().forEach(function (s) { var u = B.used(s); for (var r = 0; r <= u.r && errs.length < 12; r++) for (var c = 0; c <= u.c && errs.length < 12; c++) if (B.isFx(B.raw(s, r, c)) && X.isErr(B.value(s, r, c))) errs.push(recs[s].f.n + "!" + X.colName(c) + (r + 1) + " " + B.value(s, r, c).err); }); return { changed: changed, done: done, errs: errs };`;

/** What a change looks like, before it goes to the code above. */
function entry(v: unknown): F {
  const a: Args = v && typeof v === "object" && !Array.isArray(v) ? (v as Args) : no("Each change must be an object."), o: F = {}, val = (x: unknown): unknown => (x === null || typeof x === "boolean" || (typeof x === "number" && Number.isFinite(x)) || (typeof x === "string" && x.length <= 30_000) ? x : no("A value must be text, a number, true or false."));
  for (const k of ["sheet", "at", "note", "title", "add_sheet", "rename_sheet", "insert_rows", "insert_columns", "delete_rows", "delete_columns"]) { const s = str(a, k, k === "note" ? 2000 : 120); if (s !== undefined) o[k] = k === "title" || k.endsWith("_sheet") ? title(s) : s; }
  if (bool(a, "delete_sheet")) o.delete_sheet = true; if (a.value !== undefined) o.value = val(a.value);
  if (a.values !== undefined) o.values = Array.isArray(a.values) && a.values.length && a.values.length <= 5000 && a.values.every((l) => Array.isArray(l) && l.length <= 300) ? (a.values as unknown[][]).map((l) => l.map(val)) : no("values must be a list of rows, each a list of cells (at most 5,000 rows).");
  if (a.chart !== undefined) o.chart = ["col", "bar", "scol", "sbar", "line", "area", "pie", "donut", "dot", "combo"].includes(String(a.chart)) ? a.chart : no("chart must be one of: col, bar, scol, sbar, line, area, pie, donut, dot, combo.");
  const s: F = {}, c = (k: string, to: string): void => { const x = str(a, k, 10); if (x !== undefined) s[to] = x === "" || HEX.test(x) ? x.toLowerCase() : no(`${k} must be a colour such as #ffe066, or "" for none.`); }, on = (k: string, to: string): void => { const x = bool(a, k); if (x !== undefined) s[to] = Number(x); };
  c("fill", "f"); c("color", "c"); on("bold", "b"); on("italic", "i"); on("wrap", "w"); const al = str(a, "align", 10), nf = str(a, "format", 120); if (al !== undefined) s.a = ({ left: "l", center: "c", right: "r" } as Record<string, string>)[al] ?? no("align must be left, center or right."); if (nf !== undefined) s.nf = Object.hasOwn(KIND, nf) ? KIND[nf] : nf; if (Object.keys(s).length) o.look = s;
  return o;
}
const CHANGE = S({ sheet: T("string", "Name of the sheet. Without it the first one"), at: T("string", "Cells, such as B4 or A1:D1"), value: { description: "What goes in every cell of at: text, a number, true, false, a date such as 24/12/2026, or a formula starting with =. In a range, a formula's cells move along as when it is dragged. \"\" empties" }, values: T("array", "A block of cells, row by row, from the top left cell of at", { items: { type: "array", items: {} } }), note: T("string", "A note on the cell. \"\" takes it away"),
  bold: T("boolean", "Bold"), italic: T("boolean", "Italic"), wrap: T("boolean", "Long text goes on several lines"), align: T("string", "How it lines up", { enum: ["left", "center", "right"] }), fill: T("string", "Colour behind, #rrggbb"), color: T("string", "Colour of the text, #rrggbb"), format: T("string", "How numbers look: money, percent, number, whole, date, text, automatic, or a format such as 0.00"),
  chart: T("string", "Makes a chart of the cells in at, headings included", { enum: ["col", "bar", "scol", "sbar", "line", "area", "pie", "donut", "dot", "combo"] }), title: T("string", "Title of the chart"), insert_rows: T("string", "Empty rows before this one: 4, or 4:6 for three"), insert_columns: T("string", "The same with columns: C or C:E"), delete_rows: T("string", "Rows to take out: 4 or 4:6"), delete_columns: T("string", "Columns to take out: C or C:E"),
  add_sheet: T("string", "Makes a sheet with this name"), rename_sheet: T("string", "The new name of the sheet"), delete_sheet: T("boolean", "Takes the sheet away") });

export const SHEET_TOOLS: Tool[] = [
  {
    name: "read_sheet", title: "Read a spreadsheet", annotations: R, description: "A spreadsheet: its sheets, and the filled cells of one of them as \"B4: value\", a formula with what it comes to.",
    inputSchema: S({ id: ID, sheet: T("string", "Name of the sheet. Without it the first one"), range: T("string", "Only these cells, such as A1:F200") }, ["id"]),
    run: (a, me) => {
      const p = place(me, need(a, "id")), r = withBook<{ bad?: string; info: { n: string; r: number; c: number; hide: boolean }[]; at: string; rows: string[]; more: number }>(book(p), READ, { sheet: str(a, "sheet", 80) ?? "", range: str(a, "range", 80) ?? "" }, 2500) ?? no(SLOW); if (r.bad) no(r.bad);
      return [`title: ${p.note.title.trim() || "Untitled"}`, `this person can: ${p.edit ? "edit" : "read"}`, `sheets: ${r.info.map((s) => `${s.n} (${s.r} rows, ${s.c} columns${s.hide ? ", hidden" : ""})`).join("; ")}`, `\n${r.at}:`, r.rows.join("\n") || "(empty)", r.more ? `… there is more, from row ${r.more}. Read it with range.` : ""].filter(Boolean).join("\n");
    },
  },
  {
    name: "edit_sheet", title: "Change a spreadsheet", annotations: W, description: "Changes a spreadsheet: values and formulas, how cells look, charts, rows, columns and sheets. All changes are made in order, or none. Read it first with read_sheet. Write formulas as in Excel or Google Sheets.",
    inputSchema: S({ id: ID, sheet: T("string", "The sheet for every change that doesn't name one"), changes: T("array", "The changes", { items: CHANGE }) }, ["id", "changes"]),
    run: (a, me) => {
      const p = toChange(me, need(a, "id")), recs = book(p), L = Array.isArray(a.changes) && a.changes.length && a.changes.length <= 500 ? a.changes.map(entry) : no("changes must be a list of 1 to 500."); int(a, "version");
      const r = withBook<{ bad?: string; changed: Recs; done: number; errs: string[] }>(recs, EDIT, { L, sheet: str(a, "sheet", 80) ?? "" }, 3000) ?? no(SLOW); if (r.bad) no(`${r.bad} Nothing was changed.`);
      if (!saveBook(p.user, p.id, r.changed)) no(FULL); wrote(me, p, "changed a spreadsheet"); return `Done.${r.errs.length ? ` These formulas come to an error: ${r.errs.join(", ")}.` : ""}`;
    },
  },
];
