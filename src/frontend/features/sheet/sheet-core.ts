/* What a spreadsheet is and works out, without a page: the page (sheet.ts) and the server (src/backend/sheets) both use this.
   A sheet is a set of records, as tasks are (every field has a stamp, the later one counts), so people can write in it at once:
     sheet  id of 8 letters   n name, pos, c colour, rows, cols (how many it began with), fr fc frozen rows and columns, grid, hide, flt the filter, cf colour rules, mg merged cells
     row    <sheet>r<row>     v<col> what was typed, s<col> its look, n<col> its note, and pos, h height, hide, s look of the whole row, x deleted
     col    <sheet>c<col>     pos, w width, hide, s, x        chart, name (a named range)
   Rows and columns have names of their own ("1", "2" at first), and a formula remembers those, not A1: `col,row` or `sheet!col,row:col,row`, $ where it is fixed.
   So nothing has to be rewritten when a row is put in, by two people at once or offline. text() and stored() go between that and what people read.
   A value is a number (a day is one too, as in Excel), text, true, false, null for nothing, or an Err. */
import type { CellRange, CellLambda, CellSpark } from "@/view-models/sheet.ts";

import type { Folder } from "@/models/note.ts";
import type { StampedRecord, FieldValue } from "@/models/record.ts";
import type { CellValue, CellGrid, SheetError, SheetRecords, SheetHost, SheetLayout, FormulaNode } from "@/view-models/sheet.ts";

export interface NumberOptions {
  pct: number;
  k: number;
  frac: any;
  exp: (string | number)[];
  dec: number | undefined;
  t: any;
  dot: number | undefined;
  group: any;
}

export interface ManyEntry {
  many: boolean;
  t: string;
  two: any;
  x: { many: boolean; t: string; two: any; x: any; l: any; r: any; n: any; a: any[] };
  l: { many: boolean; t: string; two: any; x: any; l: any; r: any; n: any; a: any[] };
  r: { many: boolean; t: string; two: any; x: any; l: any; r: any; n: any; a: any[] };
  n: string;
  a: { many: boolean; t: string; two: any; x: any; l: any; r: any; n: any; a: any[] }[];
}

export interface PaintedRow {
  sh: string;
  r2: number;
  r1: any;
  c1: any;
  c2: any;
  a: { sh: any; r2: number; r1: any; c1: any; c2: any; a: any[][] }[][];
}

export interface FreshOptions {
  k: string;
  f: { n: string; pos: number; rows: number; cols: number; x: number };
  s: Record<string, number>;
}

export interface COLORSState {
  red: string;
  blue: string;
  green: string;
  black: string;
  white: string;
  yellow: string;
  cyan: string;
  magenta: string;
}
export interface OState {
  t: { k: string; s?: string; all?: boolean ; min?: boolean }[];
  pct: number;
  kind: string;
  color: string;
  cond: (string | number)[];
  ap: boolean;
  exp: (string | number)[];
  frac: boolean;
  k: number;
  group: boolean;
  dot: number;
  dec: number;
}
export interface AState {
  t: string;
  o: string;
  l: FormulaNode;
  r: any;
}
export interface KEEPState {
  SUM: number;
  MIN: number;
  MAX: number;
  AVERAGE: number;
  MEDIAN: number;
  ROUND: number;
  ROUNDUP: number;
  ROUNDDOWN: number;
  ABS: number;
  LARGE: number;
  SMALL: number;
  INDEX: number;
  IF: number;
  IFERROR: number;
  IFNA: number;
  SUMIF: number;
  SUMIFS: number;
  AVERAGEIF: number;
  AVERAGEIFS: number;
  MAXIFS: number;
  MINIFS: number;
  XLOOKUP: number;
  SUBTOTAL: number;
  FILTER: number;
  SORT: number;
  UNIQUE: number;
  LET: number;
  MODE: number;
  QUARTILE: number;
  PERCENTILE: number;
  TRIMMEAN: number;
  STDEV: number;
  TAKE: number;
  DROP: number;
}

(function (root, make) { var X = make(); if (typeof module === "object" && module.exports) module.exports = X; else root.SheetCore = X; })(typeof self !== "undefined" ? self : globalThis, function () {
  "use strict";
  var X = {} as SheetCoreApi, MAX_ROWS = 20000, MAX_COLS = 300;
  class Err implements SheetError { declare err: string; constructor(e: string) { this.err = e; } toString() { return this.err; } }
  var E: any = X.E = { DIV: new Err("#DIV/0!"), NA: new Err("#N/A"), NAME: new Err("#NAME?"), NULL: new Err("#NULL!"), NUM: new Err("#NUM!"), REF: new Err("#REF!"), VALUE: new Err("#VALUE!"), SPILL: new Err("#SPILL!"), LOOP: new Err("#LOOP!"), SLOW: new Err("#TIMEOUT!"), CALC: new Err("#CALC!") };
  X.WHY = { "#DIV/0!": "This divides by zero.", "#N/A": "What it looks for isn\u2019t there.", "#NAME?": "There is no function or name like this.", "#NUM!": "A number here can\u2019t be used.", "#REF!": "It points at cells that are gone.", "#VALUE!": "Something here isn\u2019t a number.", "#SPILL!": "The answer needs more cells, and they aren\u2019t empty.", "#LOOP!": "It needs its own answer to work out.", "#TIMEOUT!": "This takes too long to work out.", "#CALC!": "There is nothing to show.", "#NULL!": "These cells don\u2019t meet." };
  function isErr(v: { sh?: any; r2?: number; r1?: any; c1?: any; c2?: number; a?: any[][]; err?: string } | unknown | null) { return v instanceof Err; }
  class Rng implements CellRange { declare sh: string; declare r1: number; declare c1: number; declare r2: number; declare c2: number; constructor(sh: string, r1: number, c1: number, r2: number, c2: number) { this.sh = sh; this.r1 = r1; this.c1 = c1; this.r2 = r2; this.c2 = c2; } }
  class Arr implements CellGrid { declare a: CellValue[][]; constructor(a: CellValue[][]) { this.a = a; } }
  class Defer { declare sh: string; declare r: number; declare c: number; constructor(sh: string, r: number, c: number) { this.sh = sh; this.r = r; this.c = c; } }
  X.Err = Err; X.Rng = Rng; X.Arr = Arr; X.isErr = isErr; X.MAX_ROWS = MAX_ROWS; X.MAX_COLS = MAX_COLS;

  /* ================================================================ names of columns, days */
  X.colName = function (i) { var s = ""; for (i++; i > 0; i = Math.floor((i - 1) / 26)) s = String.fromCharCode(65 + (i - 1) % 26) + s; return s; };
  X.colIndex = function (s) { var n = 0; s = s.toUpperCase(); for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n - 1; };
  var DAY = 864e5, ZERO = Date.UTC(1899, 11, 30);
  X.serial = function (y, m, d) { var t: any = new Date(0); t.setUTCFullYear(y, m - 1, d); t.setUTCHours(0, 0, 0, 0); return Math.round((t - ZERO) / DAY); };
  X.dateOf = function (n) { var d = new Date(ZERO + Math.floor(n + 1e-9) * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() }; };
  X.now = function () { var d = new Date(); return X.serial(d.getFullYear(), d.getMonth() + 1, d.getDate()) + (d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds()) / 86400; };
  var MON = X.MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], WD = X.WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function month(s: string) { s = s.toLowerCase(); for (var i = 0; i < 12; i++) if (MON[i].toLowerCase() === s || MON[i].slice(0, 3).toLowerCase() === s || (i === 8 && s === "sept")) return i + 1; return 0; }
  function real(y: number, m: number, d: number) { if (y < 100) y += y < 50 ? 2000 : 1900; if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1900 || y > 9999) return null; var n = X.serial(y, m, d), b = X.dateOf(n); return b.m === m && b.d === d ? n : null; }
  function day(s: string) {
    var m, n, y = new Date().getFullYear();
    if ((m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})$/.exec(s))) { n = real(+m[1], +m[2], +m[3]); return n === null ? null : { v: n, nf: "yyyy-mm-dd" }; }
    if ((m = /^(\d{1,2})([-\/.])(\d{1,2})\2(\d{4}|\d{2})$/.exec(s))) { n = real(+m[4], +m[3], +m[1]); if (n === null) n = real(+m[4], +m[1], +m[3]); return n === null ? null : { v: n, nf: "dd/mm/yyyy" }; }
    if ((m = /^(\d{1,2})[ -]([a-z]{3,9})\.?(?:[ ,-]+(\d{4}|\d{2}))?$/i.exec(s)) && month(m[2])) { n = real(m[3] ? +m[3] : y, month(m[2]), +m[1]); return n === null ? null : { v: n, nf: m[3] ? "d mmm yyyy" : "d mmm" }; }
    if ((m = /^([a-z]{3,9})\.? (\d{1,2})(?:,? (\d{4}))?$/i.exec(s)) && month(m[1])) { n = real(m[3] ? +m[3] : y, month(m[1]), +m[2]); return n === null ? null : { v: n, nf: m[3] ? "d mmm yyyy" : "d mmm" }; }
    if ((m = /^([a-z]{3,9})\.? (\d{4})$/i.exec(s)) && month(m[1])) return { v: X.serial(+m[2], month(m[1]), 1), nf: "mmm yyyy" };
    return null;
  }
  function time(s: string) {
    var m: any = /^(\d{1,4}):([0-5]\d)(?::([0-5]\d))?\s*(am|pm)?$/i.exec(s); if (!m) return null; var h = +m[1]; if (m[4]) { if (h < 1 || h > 12) return null; h = h % 12 + (/p/i.test(m[4]) ? 12 : 0); }
    return { v: (h * 3600 + m[2] * 60 + (+m[3] || 0)) / 86400, nf: h > 23 ? "[h]:mm" + (m[3] ? ":ss" : "") : (m[4] ? "h:mm" : "hh:mm") + (m[3] ? ":ss" : "") + (m[4] ? " AM/PM" : "") };
  }
  X.when = function (s) { var d = day(s) || time(s), i; if (d || (i = s.search(/[ T]\d{1,2}:/)) < 0) return d; var a = day(s.slice(0, i)), b = time(s.slice(i + 1)); return a && b && b.v < 1 ? { v: a.v + b.v, nf: a.nf + " " + b.nf } : null; };
  /* the money signs that can stand before or after a number */
  var MONEY = "$\u20ac\u00a3\u00a5\u17db\u20b9\u20a9\u20ab\u0e3f\u20b1\u20bd\u20ba", NUM = /^[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)?(?:\.\d*)?(?:e[-+]?\d+)?$/i;
  /** What someone typed: { v, nf } where nf is the number format that goes with it. A formula comes back as it is. */
  X.input = function (s) {
    s = String(s); var t = s.trim(), m, neg = false, cur = "", pct = false, u; if (!t) return { v: s ? s : "" }; if (t[0] === "=" && t.length > 1) return { v: t, fx: true }; if (s[0] === "'") return { v: s };
    if (/^(true|false)$/i.test(t)) return { v: /^t/i.test(t) }; u = t;
    if ((m = /^\((.+)\)$/.exec(u))) { neg = true; u = m[1]; } if (u[0] === "-" && MONEY.indexOf(u[1]) >= 0) { neg = !neg; u = u.slice(1); }
    if (MONEY.indexOf(u[0]) >= 0) { cur = u[0]; u = u.slice(1).trim(); } else if (u.length > 1 && MONEY.indexOf(u[u.length - 1]) >= 0) { cur = "-" + u[u.length - 1]; u = u.slice(0, -1).trim(); } if (/%$/.test(u)) { pct = true; u = u.slice(0, -1).trim(); }
    if (/\d/.test(u) && NUM.test(u)) {
      var d = u.replace(/[^\d.]/g, ""); if (!cur && !pct && !neg && (/^0\d/.test(d) || /^\+/.test(u) && d.length > 8 || (d.replace(/^0+|\./g, "").length > 15 && !/e/i.test(u)))) return { v: s }; /* phone numbers, codes and long numbers stay as they were typed */
      var n = parseFloat(u.replace(/,/g, "")); if (!isFinite(n)) return { v: s }; var dec = (/\.(\d+)/.exec(u) || ["", ""])[1].length, z = dec ? "." + "0".repeat(cur ? 2 : Math.min(dec, 8)) : "", nf = pct ? "0" + (dec ? "." + "0".repeat(Math.min(dec, 8)) : "") + "%" : cur ? (cur[0] === "-" ? "#,##0" + z + cur[1] : cur + "#,##0" + z) : /,/.test(u) ? "#,##0" + z : undefined;
      return { v: (neg ? -n : n) / (pct ? 100 : 1), nf: nf };
    }
    if (neg || cur || pct || t.length > 40) return { v: s }; var w = X.when(t); return w || { v: s };
  };

  /* ================================================================ how a value reads: Excel's number formats */
  X.round = function (x, d?) { d = d || 0; if (!isFinite(x) || Math.abs(x) >= 1e15 && d >= 0) return x; var s = x < 0 ? -1 : 1, p = String(Math.abs(x)).split("e"), r = Math.round(+(p[0] + "e" + (+(p[1] || 0) + d))), q = String(r).split("e"); return s * +(q[0] + "e" + (+(q[1] || 0) - d)); };
  function general(v: number) { if (v === 0) return "0"; var a = Math.abs(v); if (a >= 1e15 || a < 1e-9) return v.toExponential(5).replace(/\.?0+e/, "e").replace("e", "E").replace(/E([-+])(\d)$/, "E$10$2"); if (Number.isInteger(v)) return String(v); return String(+v.toPrecision(a >= 1 ? 12 : 10)).replace(/e.*/, "") === String(+v.toPrecision(a >= 1 ? 12 : 10)) ? String(+v.toPrecision(a >= 1 ? 12 : 10)) : v.toFixed(12).replace(/0+$/, ""); }
  var NFC: Record<string, OState[]> = {}, COLORS: Record<string, string> = { red: "#e03131", blue: "#1c7ed6", green: "#2f9e44", black: "#000000", white: "#ffffff", yellow: "#f2a600", cyan: "#0c8599", magenta: "#c2255c" };
  function section(s: string) {
    var o: OState = { t: [], pct: 0, kind: "text" } as unknown as OState, i = 0, m, lit = function (x: string) { var l = o.t[o.t.length - 1]; if (l && l.k === "l") l.s += x; else o.t.push({ k: "l", s: x }); };
    while (i < s.length) {
      var c = s[i], r = s.slice(i);
      if ((m = /^"([^"]*)"?/.exec(r))) { lit(m[1]); i += m[0].length; } else if (c === "\\") { lit(s[i + 1] || ""); i += 2; } else if (c === "_") { lit("\u2009"); i += 2; } else if (c === "*") i += 2;
      else if ((m = /^\[(h+|m+|s+)\]/i.exec(r))) { o.kind = "date"; o.t.push({ k: "d", s: m[1].toLowerCase(), all: true }); i += m[0].length; }
      else if ((m = /^\[([^\]]*)\]/.exec(r))) { var b = m[1], q; if ((q = /^\$([^-]*)/.exec(b))) lit(q[1]); else if (COLORS[b.toLowerCase()]) o.color = (COLORS as Record<string, string>)[b.toLowerCase()]; else if ((q = /^(<=|>=|<>|<|>|=)(-?[\d.]+)$/.exec(b))) o.cond = [q[1], +q[2]]; i += m[0].length; }
      else if ((m = /^general/i.exec(r))) { o.kind = "gen"; o.t.push({ k: "g" }); i += 7; } else if ((m = /^(am\/pm|a\/p)/i.exec(r))) { o.kind = "date"; o.ap = true; o.t.push({ k: "d", s: m[1].toLowerCase() }); i += m[0].length; }
      else if (o.kind !== "num" && (m = /^(y+|m+|d+|h+|s+(?:\.0+)?|e+)/i.exec(r)) && !/^e[-+]/i.test(r)) { o.kind = "date"; o.t.push({ k: "d", s: m[1].toLowerCase() }); i += m[0].length; }
      else if (/[0#?]/.test(c)) { if (o.kind !== "date") o.kind = "num"; o.t.push({ k: "n", s: c }); i++; } else if (c === "." && o.kind !== "date") { o.t.push(o.t.some(function (x) { return x.k === "."; }) ? { k: "l", s: "." } : { k: "." }); if (o.kind === "text") o.kind = "num"; i++; }
      else if (c === "," && o.kind === "num") { o.t.push({ k: "," }); i++; } else if (c === "%") { o.pct++; o.kind = "num"; o.t.push({ k: "l", s: "%" }); i++; } else if ((m = /^e([-+])(0+)/i.exec(r)) && o.kind === "num") { o.exp = [m[1], m[2].length]; o.t.push({ k: "e" }); i += m[0].length; }
      else if (c === "@") { o.t.push({ k: "@" }); i++; } else if (c === "/" && o.kind === "num") { o.frac = true; o.t.push({ k: "/" }); i++; } else { lit(c); i++; }
    }
    if (o.kind === "date") o.t.forEach(function (x, k) { /* m is minutes beside hours or seconds */
      if (x.k !== "d" || !/^m{1,2}$/.test(x.s!) || x.all) return; var p = o.t.slice(0, k).filter(function (y) { return y.k === "d"; }).pop(), n = o.t.slice(k + 1).filter(function (y) { return y.k === "d"; })[0]; if ((p && p.s![0] === "h") || (n && n.s![0] === "s")) x.min = true;
    });
    if (o.kind === "num") { /* a comma between digits groups them, after the last one it counts in thousands */
      var dot = o.t.findIndex(function (x) { return x.k === "."; }), last = -1; o.t.forEach(function (x, k) { if (x.k === "n") last = k; }); o.k = 0; o.t = o.t.filter(function (x, k) { if (x.k !== ",") return true; if (k > last) o.k++; else if (dot < 0 || k < dot) o.group = true; return false; });
      dot = o.t.findIndex(function (x) { return x.k === "."; }); o.dot = dot < 0 ? o.t.length : dot; o.dec = o.t.filter(function (x, k) { return x.k === "n" && k > o.dot; }).length;
    }
    return o;
  }
  function sections(nf: string) { if (NFC[nf]) return NFC[nf as string]; var a = [], s = "", q = false; for (var i = 0; i < nf.length; i++) { var c = nf[i]; if (c === '"') q = !q; if (c === "\\" && !q) { s += c + (nf[++i] || ""); continue; } if (c === ";" && !q) { a.push(s); s = ""; } else s += c; } a.push(s); return (NFC[nf as string] = a.map(section)); }
  function pad(n: string | number, w: any) { n = String(n); while (n.length < w) n = "0" + n; return n; }
  function days(v: number, o: OState) {
    var sub = 0; o.t.forEach(function (x: any) { var m = x.k === "d" && /^s+\.(0+)/.exec(x.s); if (m) sub = m[1].length; }); var p = Math.pow(10, sub), sec = Math.round(v * 86400 * p) / p, D = X.dateOf(Math.floor(sec / 86400)), r = sec - Math.floor(sec / 86400) * 86400, h = Math.floor(r / 3600), mi = Math.floor(r / 60) % 60, s = r % 60;
    return o.t.map(function (x: any) {
      if (x.k === "l") return x.s; if (x.k !== "d") return x.k === "n" ? x.s : ""; var f = x.s, n = f.length; if (x.all) return pad(Math.floor(sec / (f[0] === "h" ? 3600 : f[0] === "m" ? 60 : 1)), n);
      if (f === "am/pm") return h < 12 ? "AM" : "PM"; if (f === "a/p") return h < 12 ? "A" : "P";
      if (f[0] === "y" || f[0] === "e") return n > 2 || f[0] === "e" ? pad(D.y, 4) : pad(D.y % 100, 2); if (f[0] === "d") return n === 1 ? D.d : n === 2 ? pad(D.d, 2) : n === 3 ? WD[D.w].slice(0, 3) : WD[D.w]; if (f[0] === "h") return pad(o.ap ? h % 12 || 12 : h, Math.min(n, 2));
      if (f[0] === "m") return x.min ? pad(mi, n) : n === 1 ? D.m : n === 2 ? pad(D.m, 2) : n === 3 ? MON[D.m - 1].slice(0, 3) : n === 5 ? MON[D.m - 1][0] : MON[D.m - 1]; if (f[0] === "s") return sub ? pad(s.toFixed(sub), sub + 3) : pad(Math.floor(s), Math.min(n, 2)); return "";
    }).join("");
  }
  function frac(v: number, o: NumberOptions) {
    var sl = o.t.findIndex(function (x: StampedRecord) { return x.k === "/"; }), after = (o.t.slice(sl + 1)).filter(function (x: StampedRecord) { return x.k === "n"; }).length, before = o.t.slice(0, sl), whole = before.some(function (x: StampedRecord, i: number | undefined) { return x.k === "l" && /\s/.test(x.s as unknown as string) && (before.slice(0, i)).some(function (y: StampedRecord) { return y.k === "n"; }); }), w = whole ? Math.floor(v + 1e-12) : 0, f = v - w, best = [0, 1], max = Math.pow(10, Math.min(after, 3)) - 1;
    for (var d = 1, e = Infinity; d <= max; d++) { var n = Math.round(f * d), x = Math.abs(f - n / d); if (x < e - 1e-12) { e = x; best = [n, d]; if (x < 1e-12) break; } } if (best[0] === best[1] && whole) { w++; best = [0, 1]; } return whole ? (w || !best[0] ? w : "") + (best[0] ? (w ? " " : "") + best[0] + "/" + best[1] : "") : best[0] + "/" + best[1];
  }
  function number(v: number, o: NumberOptions) {
    v = Math.abs(v) * Math.pow(100, o.pct) / Math.pow(1000, o.k); if (o.frac) return frac(v, o); var ex = "";
    if (o.exp) { var e = v ? Math.floor(Math.log10(v)) : 0, m = X.round(v / Math.pow(10, e), o.dec); if (m >= 10) { m /= 10; e++; } v = m; ex = "E" + (e < 0 ? "-" : o.exp[0] === "+" ? "+" : "") + pad(Math.abs(e), o.exp[1]); }
    var r = X.round(v, o.dec), t = r >= 1e21 ? String(r) : r.toFixed(Math.min(o.dec!, 30)), a = t.split("."), I = a[0] === "0" ? "" : a[0], F = a[1] || "", L = o.t.slice(0, o.dot), R = o.t.slice(o.dot! + 1), out = "", n = 0, left = L.filter(function (x: StampedRecord) { return x.k === "n"; }).length, g = function (c: string) { out = (o.group && n && n % 3 === 0 ? "," : "") + out; out = c + out; n++; };
    for (var i = L.length - 1; i >= 0; i--) { var x = L[i]; if (x.k === "l") out = x.s + out; else if (x.k === "e") out = ex + out; else if (x.k === "n") { left--; if (I) { g(I[I.length - 1]); I = I.slice(0, -1); } else if (x.s === "0") g("0"); else if (x.s === "?") out = "\u2007" + out; if (!left) while (I) { g(I[I.length - 1]); I = I.slice(0, -1); } } }
    if (o.dot! < o.t.length) { var k = 0, tail = "", keep = 0; R.forEach(function (x: StampedRecord) { if (x.k === "n") { k++; if ((x.s as any) === "0" || +F.slice(k - 1) > 0) keep = k; } }); k = 0; R.forEach(function (x: StampedRecord) { if (x.k === "l") tail += x.s; else if (x.k === "e") tail += ex; else if (x.k === "n") { if (k < keep) tail += F[k]; k++; } }); out += (keep || o.dec === 0 ? "." : "") + tail; }
    return out;
  }
  /** A value as it reads. With into, a colour the format asks for is put in into.c. */
  X.show = function (v: any, nf?: string, into?: Folder | undefined) {
    if (v === null || v === undefined) return ""; if (isErr(v)) return v.err; if (v === true) return "TRUE"; if (v === false) return "FALSE"; if (v.spark) return ""; if (v.lam) return "\u03bb"; if (v instanceof Arr) return X.show(v.a[0] ? v.a[0][0] : null, nf, into);
    if (typeof v === "string") { if (!nf || nf.indexOf("@") < 0) return v; var T = sections(nf), ts = T[3] || T.filter(function (s: FormulaNode) { return s.t.some(function (x: StampedRecord) { return x.k === "@"; }); })[0]; if (!ts) return v; if (into && ts.color) into.c = ts.color; return ts.t.map(function (x: StampedRecord) { return x.k === "l" ? x.s : x.k === "@" ? v : ""; } as any).join(""); }
    if (!nf || nf === "General" || nf === "@") return general(v); var S = sections(nf), o, sign = false;
    if (S.some(function (s: { cond: any }) { return s.cond; })) { o = S.filter(function (s: { cond: any }) { var c = s.cond; return c && (c[0] === "<" ? v < c[1] : c[0] === ">" ? v > c[1] : c[0] === "<=" ? v <= c[1] : c[0] === ">=" ? v >= c[1] : c[0] === "=" ? v === c[1] : v !== c[1]); })[0] || S.filter(function (s: { cond: any }) { return !s.cond; })[0] || S[S.length - 1]; sign = (v as number) < 0; }
    else if ((v as number) < 0 && S.length > 1) o = S[1]; else if (v === 0 && S.length > 2) o = S[2]; else { o = S[0]; sign = (v as number) < 0; }
    if (into && o.color) into.c = o.color; if (o.kind === "date") return (v as number) < 0 || (v as number) > 2958466 ? "#####" : days(v, o); if (o.kind === "gen") return (sign ? "-" : "") + o.t.map(function (x: StampedRecord) { return x.k === "l" ? x.s : x.k === "g" ? general(Math.abs(v as number)) : ""; } as any).join("");
    if (o.kind === "text") return o.t.map(function (x: StampedRecord) { return x.k === "l" ? x.s : x.k === "@" ? general(v) : ""; } as any).join(""); var out = number(v, o); return sign && /[1-9]/.test(out) ? "-" + out : out;
  };
  /** "date", "time", "percent", "money", "number" or "" */
  X.nfKind = function (nf: string) { if (!nf || nf === "General") return ""; if (nf === "@") return "text"; var o = sections(nf)[0]; if (o.kind === "date") return o.t.some(function (x: { k: string; s: any; min: any; all: any }) { return x.k === "d" && /^[yd]/.test(x.s) || (x.k === "d" && x.s[0] === "m" && !x.min && !x.all); } as any) ? "date" : "time"; if (o.pct) return "percent"; if (o.t.some(function (x: StampedRecord) { return x.k === "l" && /[^\s\d.,()\-+\u2009]/.test(x.s as unknown as string); } as any)) return "money"; return "number"; };
  /** One more or one fewer place after the point. */
  X.places = function (nf: string, by: number, v: number) {
    if (!nf || nf === "General") { var g = general(typeof v === "number" ? v : 0), d = (g.split(".")[1] || "").length; return by < 0 && !d ? "0" : "0" + (d + by > 0 ? "." + "0".repeat(d + by) : ""); }
    if (X.nfKind(nf) === "date" || X.nfKind(nf) === "time" || nf === "@") return nf;
    return nf.split(";").map(function (s) { return by > 0 ? /\.0*/.test(s) ? s.replace(/\.(0*)/, ".$10") : s.replace(/([0#])(?=[^0#]*$)/, "$1.0") : s.replace(/\.(0*)0/, function (m, z) { return z ? "." + z : ""; }); }).join(";");
  };

  /* ================================================================ reading a formula */
  var REF = /^(?:(?:'((?:[^']|'')+)'|([A-Za-z_\u00c0-\uffff][\w.\u00c0-\uffff]*))!)?(?:(\$?)([A-Za-z]{1,3})(\$?)([1-9]\d{0,6})(?::(\$?)([A-Za-z]{1,3})(?:(\$?)([1-9]\d{0,6}))?)?|(\$?)([A-Za-z]{1,3}):(\$?)([A-Za-z]{1,3})|(\$?)([1-9]\d{0,6}):(\$?)([1-9]\d{0,6}))(?![\w(.!\u00c0-\uffff])/;
  var TICK = /^`(?:([a-z0-9]{8})!)?(\$?)([a-z0-9]*),(\$?)([a-z0-9]*)(?::(\$?)([a-z0-9]*),(\$?)([a-z0-9]*))?`/, ERRS = /^#(?:DIV\/0!|N\/A|NAME\?|NULL!|NUM!|REF!|VALUE!|SPILL!|CALC!)/i;
  /** The pieces of a formula, blanks too: [{ t, s, at }]. t: num str ref tick id op err ws bad */
  X.pieces = function (s: any) {
    var out: { t: string; s: string; at: number; m: RegExpExecArray }[] = [], i = 0, m, r, add = function (t: string, x: string, more?: RegExpExecArray) { var p = { t: t, s: x, at: i } as { t: string; s: string; at: number; m: any }; if (more) p.m = more; out.push(p); i += x.length; };
    if (s[0] === "=") add("op", "=");
    while (i < s.length) {
      r = s.slice(i, i + 400);
      if ((m = /^\s+/.exec(r))) add("ws", m[0]); else if (r[0] === '"') { m = /^"(?:[^"]|"")*"?/.exec(s.slice(i)); add("str", m![0]); } else if ((m = TICK.exec(r))) add("tick", m[0], m); else if ((m = REF.exec(r))) add("ref", m[0], m); else if ((m = ERRS.exec(r))) add("err", m[0]);
      else if ((m = /^(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/i.exec(r))) add("num", m[0]); else if ((m = /^[A-Za-z_\u00c0-\uffff][\w.\u00c0-\uffff]*/.exec(r))) add("id", m[0]); else if ((m = /^(?:<>|<=|>=|[-+*\/^&=<>%(),;:{}!])/.exec(r))) add("op", m[0]); else add("bad", r[0]);
    }
    return out;
  };
  var PC = new Map(); class Bad { declare bad: string; constructor(m: string) { this.bad = m; } }
  /** A formula as a tree. A mistake in it comes back as { bad }. */
  X.parse = function (s) { var g = PC.get(s); if (g) return g; try { g = tree(s); } catch (e) { if (!(e instanceof Bad)) throw e; g = { t: "e", v: E.NAME, bad: e.bad }; } if (PC.size > 20000) PC.clear(); PC.set(s, g); return g; };
  function tree(s: string | number | Record<string, string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined> | ({  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean | null | undefined)[] | boolean | null | undefined) {
    var T = X.pieces(s as string | string[]).filter(function (p) { return p.t !== "ws"; }), i = 1, deep = 0, is = function (x: string) { return T[i] && T[i].t === "op" && T[i].s === x; }, eat = function (x: string) { if (!is(x)) throw new Bad("needs " + x); i++; };
    var LV = [["=", "<>", "<", ">", "<=", ">="], ["&"], ["+", "-"], ["*", "/"], ["^"]];
    function bin(l: number) { if (l === LV.length) return pre(); if (++deep > 900) throw new Bad("too long"); var a: AState = bin(l + 1); while (T[i] && T[i].t === "op" && LV[l].indexOf(T[i].s) >= 0) { var o = T[i++].s; a = { t: "o", o: o, l: a, r: bin(l + 1) }; } deep--; return a; }
    function pre() { if (is("-") || is("+")) { var o = T[i++].s, x: any = pre(); return o === "-" ? { t: "u", x: x } : x; } var a: { t: string; x: { t: string; x: any } } = one(); while (is("%")) { i++; a = { t: "%", x: a }; } return a; }
    function args() { var A: any[] = []; eat("("); if (is(")")) { i++; return A; } for (;;) { if (is(",") || is(";")) { A.push(null); i++; if (is(")")) { A.push(null); i++; return A; } continue; } A.push(bin(0)); if (is(")")) { i++; return A; } if (!is(",") && !is(";")) throw new Bad("needs )"); i++; if (is(")")) { A.push(null); i++; return A; } } }
    function one() {
      var p = T[i++], a; if (!p) throw new Bad("isn\u2019t finished");
      if (p.t === "num") return { t: "n", v: parseFloat(p.s) }; if (p.t === "str") return { t: "s", v: p.s.replace(/^"|"$/g, "").replace(/""/g, '"') }; if (p.t === "err") return { t: "e", v: Object.keys(E).map(function (k) { return E[k]; }).filter(function (e) { return e.err === p.s.toUpperCase(); })[0] || E.REF }; if (p.t === "ref") return { t: "e", v: E.REF };
      if (p.t === "tick") { var m = p.m; a = { t: "r", sh: m[1] || "", c: m[3], r: m[5] } as { t: string; sh: string; c: string; r: string; c2?: string; r2?: string; two?: boolean }; if (m[6] !== undefined) { a.c2 = m[7]; a.r2 = m[9]; a.two = true; } return a; }
      if (p.t === "id") { var n = p.s.toUpperCase(); if (is("(")) { n = n.replace(/^_XLFN\.|^_XLWS\./g, "").replace(/^_XLWS\./, ""); a = { t: "f", n: n, a: args() }; while (is("(")) a = { t: "call", f: a, a: args() }; return a; } if (n === "TRUE" || n === "FALSE") return { t: "b", v: n === "TRUE" }; return { t: "id", n: n }; }
      if (p.s === "(") { a = bin(0); eat(")"); while (is("(")) a = { t: "call", f: a, a: args() }; return a; }
      if (p.s === "{") { var R: any[][] = [[]]; for (;;) { R[R.length - 1].push(bin(0)); if (is("}")) { i++; break; } if (is(",")) i++; else if (is(";")) { i++; R.push([]); } else throw new Bad("needs }"); } return { t: "a", a: R }; }
      throw new Bad(p.t === "bad" ? "can\u2019t have " + p.s : "isn\u2019t finished");
    }
    if (!T[1]) throw new Bad("isn\u2019t finished"); var a = bin(0); if (T[i]) throw new Bad("has something left over at the end"); return a;
  }

  /* ================================================================ the book */
  /* host.save(id, kind, fields) puts a change in recs; without one the book only reads */
  class Book { declare recs: SheetRecords; declare host: SheetHost | null; declare L: Record<string, SheetLayout>; declare list: string[] | null; declare names: Record<string, string> | null; declare ops: number; declare end: number; declare ready: boolean; declare depth: number;
    constructor(recs: SheetRecords, host?: SheetHost | null) { this.recs = recs; this.host = host || null; this.L = {}; this.list = null; this.names = null; this.ops = 0; this.end = 0; this.ready = false; this.depth = 0; } }
  interface Book extends BookApi {}
  X.Book = Book; var P: Book = Book.prototype;
  P.sheets = function () { if (this.list) return this.list; var R = this.recs; return (this.list = Object.keys(R).filter(function (k) { return R[k].k === "sheet" && !R[k].f.x; }).sort(function (a, b) { return (R[a].f.pos || 0) - (R[b].f.pos || 0) || (a < b ? -1 : 1); })); };
  P.sheetNamed = function (n: string) { var R = this.recs, l = n.toLowerCase(); return this.sheets().filter(function (k) { return String(R[k].f.n).toLowerCase() === l; })[0]; };
  function base(id: any) { return /^\d+$/.test(id) ? +id : 0; }
  P.posOf = function (sh: string, k: string, id: string | FormulaNode | undefined) { var r = this.recs[sh + k + id]; return r && r.f.pos !== undefined ? r.f.pos : base(id); };
  /** The rows and columns of a sheet as they lie: ids, where each one is, and the records of the rows. */
  P.lay = function (sh: any) {
    if (this.L[sh]) return this.L[sh]; var R = this.recs, S = R[sh], me = this, o: SheetLayout = { rows: [], cols: [], ri: {}, ci: {}, rr: [], cr: [], ck: [], sk: [], last: -1, fc: new Map(), sp: new Map(), own: new Map(), sh: sh }; if (!S) return o;
    ["r", "c"].forEach(function (k) {
      var n = Math.min(k === "r" ? MAX_ROWS : MAX_COLS, S.f[k === "r" ? "rows" : "cols"] || 0), out = [], i, moved = false, extra = k === "r" ? me.rowRecs(sh) : me.colRecs(sh);
      for (i = 1; i <= n; i++) { var r = R[sh + k + i]; if (!r) { out.push([i, String(i)]); continue; } if (r.f.x) continue; if (r.f.pos !== undefined) moved = true; out.push([r.f.pos === undefined ? i : r.f.pos, String(i), r]); }
      extra.forEach(function (id: string) { var r = R[sh + k + id], b = base(id); if (!r.f.x && (!b || b > n)) { if (b) return; out.push([r.f.pos || 0, id, r]); moved = true; } });
      if (moved) out.sort(function (a: any, b: any) { return a[0] - (b[0] as number) || (a[1] < b[1] ? -1 : 1); });
      out.forEach(function (a: any, i: number) { if (k === "r") { o.rows.push(a[1] as string); o.ri[a[1] as string] = i; o.rr.push((a[2] || null)); if (a[2]) o.last = i; } else { o.cols.push(a[1] as string); o.ci[a[1] as string] = i; o.cr.push((a[2] || null)); o.ck.push("v" + a[1]); o.sk.push("s" + a[1]); } });
    });
    return (this.L[sh] = o);
  };
  P.index = function () { if (((this) as any).byS) return ((this) as any).byS; var B: Record<string, { row: any[]; col: any[] }> = ((this) as any).byS = {}, R = this.recs; Object.keys(R).forEach(function (k) { var t = R[k].k; if (t !== "row" && t !== "col") return; var s = k.slice(0, 8), o = B[s] || (B[s] = { row: [], col: [] }); o[t].push(k.slice(9)); }); return B; };
  P.rowRecs = function (sh: string | number) { var o = this.index()[sh]; return o ? o.row : []; }; P.colRecs = function (sh: string | number) { var o = this.index()[sh]; return o ? o.col : []; };
  /** Something changed: a record, with the fields that did, or everything. */
  P.touch = function (id: string, f: Record<string, any>) {
    if (!id) { this.L = {}; this.list = this.names = ((this) as any).byS = null; return this.stale(true); } var r = this.recs[id], k = r && r.k, sh = id.slice(0, 8), fx = false, n;
    if (k === "sheet") { this.list = null; if ("rows" in f || "cols" in f || "x" in f || "n" in f) this.L = {}; fx = true; } else if (k === "name") { this.names = null; fx = true; }
    else if (k === "row" || k === "col") {
      var L = this.L[sh], at = L && (k === "row" ? L.ri : L.ci)[id.slice(9)]; if (!L || at === undefined || !(k === "row" ? L.rr : L.cr)[at] || "pos" in f || "x" in f) { if (((this) as any).byS && !(L && at !== undefined && (k === "row" ? L.rr : L.cr)[at])) { var o = ((this) as any).byS[sh] || (((this) as any).byS[sh] = { row: [], col: [] }); if (o[k].indexOf(id.slice(9)) < 0) o[k].push(id.slice(9)); } if (L && at !== undefined && !("pos" in f) && !("x" in f)) { (k === "row" ? L.rr : L.cr)[at] = r; if (k === "row" && at > L.last) L.last = at; } else delete this.L[sh]; fx = true; }
      for (n in f) if (n[0] === "v" && n !== "v") { fx = true; break; }
    }
    this.stale(fx);
  };
  P.stale = function (fx: boolean) { var L = this.L; if (!fx) return; Object.keys(L).forEach(function (k) { if (L[k].fc.size) L[k].fc = new Map(); if (L[k].sp.size) L[k].sp = new Map(); L[k].own = new Map(); L[k].hid = null; }); this.ready = false; ((this) as any).cfc = null; };
  P.raw = function (sh: string, r: number, c: number) { var L = this.lay(sh), x = L.rr[r], v = x && x.f[L.ck[c]]; return v === undefined || v === null ? "" : v; };
  P.isFx = function (v) { return typeof v === "string" && v.charCodeAt(0) === 61 && v.length > 1; };
  P.note = function (sh: string, r: number, c: number) { var L = this.lay(sh), x = L.rr[r]; return (x && x.f["n" + L.cols[c]]) || ""; };
  /** How a cell looks: its column's look, its row's and its own on top. */
  P.look = function (sh: string, r: number, c: number) { var L = this.lay(sh), x = L.rr[r], a = L.cr[c] && L.cr[c].f.s, b = x && x.f.s, d = x && x.f[L.sk[c]]; return d ? a || b ? Object.assign({}, a || null, b || null, d) : d : b ? a ? Object.assign({}, a, b) : b : a || NONE; };
  var NONE = Object.freeze({});

  /* ---------- between A1 and the names of rows and columns ---------- */
  function quote(n: string) { return /^[A-Za-z_][\w.]*$/.test(n) && !/^[A-Za-z]{1,3}\d+$/.test(n) ? n : "'" + n.replace(/'/g, "''") + "'"; } X.quote = quote;
  /** What was typed, as it is kept. sh: the sheet it is on. */
  P.stored = function (s: string, sh: any) {
    var me = this; return X.pieces(s).map(function (p) {
      if (p.t !== "ref") return p.s; var m = p.m, to = sh, pre = ""; if (m[1] !== undefined || m[2] !== undefined) { to = me.sheetNamed((m[1] || m[2]).replace(/''/g, "'")); if (!to) return p.s; if (to !== sh) pre = to + "!"; } var L = me.lay(to), C = function (n: string) { var i = X.colIndex(n); return L.cols[i]; }, W = function (n: any) { return L.rows[n - 1]; }, t;
      if (m[4]) { var c = C(m[4]), r = W(m[6]), a; if (c === undefined || r === undefined) return p.s; a = m[3] + c + "," + m[5] + r; if (m[8] === undefined) t = a; else { var c2 = C(m[8]) === undefined ? "" : C(m[8]), r2 = m[10] && W(m[10]) !== undefined ? W(m[10]) : ""; t = a + ":" + (m[7] || "") + c2 + "," + (r2 ? m[9] || "" : "") + r2; } }
      else if (m[12]) { var x = C(m[12]), y = C(m[14]); if (x === undefined) return p.s; t = m[11] + x + ",:" + m[13] + (y === undefined ? "" : y) + ","; } else { var u = W(m[16]), v = W(m[18]); if (u === undefined) return p.s; t = "," + m[15] + u + ":," + m[17] + (v === undefined ? "" : v); }
      return "`" + pre + t + "`";
    }).join("");
  };
  /* a row or column that was deleted: a range then begins or ends at the one next to it */
  P.where = function (L: SheetLayout, k: string, id: string, end: boolean) { var m = k === "r" ? L.ri : L.ci; if (m[id] !== undefined) return m[id]; if (end === undefined || !this.recs[L.sh + k + id]) return -1; var p = this.posOf(L.sh, k, id), A = k === "r" ? L.rows : L.cols, lo = 0, hi = A.length; while (lo < hi) { var mid = (lo + hi) >> 1; if (this.posOf(L.sh, k, A[mid]) < p) lo = mid + 1; else hi = mid; } return end ? lo - 1 : lo; };
  /** Where a reference points: a Rng, or an Err. */
  P.rect = function (n: { sh: string; c: string; r: string; c2: string; r2: string; two: boolean } | FormulaNode, sh: string) {
    var to = n.sh || sh; if (!this.recs[to] || this.recs[to].f.x) return E.REF; var L = this.lay(to), r1, c1, r2, c2; if (!n.two) { r1 = L.ri[n.r as string]; c1 = L.ci[n.c!]; return r1 === undefined || c1 === undefined ? E.REF : new Rng(to, r1, c1, r1, c1); }
    r1 = n.r === "" ? 0 : this.where(L, "r", n.r, false); r2 = n.r2 === "" ? L.rows.length - 1 : this.where(L, "r", n.r2, true); c1 = n.c === "" ? 0 : this.where(L, "c", n.c, false); c2 = n.c2 === "" ? L.cols.length - 1 : this.where(L, "c", n.c2, true);
    /* written the other way round, or sorted and moved since */
    if (n.r !== "" && n.r2 !== "" && r1 > r2 && L.ri[n.r as string] !== undefined && L.ri[n.r2!] !== undefined) { var t = r1; r1 = r2; r2 = t; } if (n.c !== "" && n.c2 !== "" && c1 > c2 && L.ci[n.c!] !== undefined && L.ci[n.c2!] !== undefined) { var u = c1; c1 = c2; c2 = u; }
    return r1 < 0 || c1 < 0 || r2 < r1 || c2 < c1 ? E.REF : new Rng(to, r1, c1, r2, c2);
  };
  function node(m: RegExpExecArray) { return { sh: m[1] || "", c: m[3], r: m[5], c2: m[7], r2: m[9], two: m[6] !== undefined }; }
  function a1(R: SheetLayout, m?: RegExpExecArray, all?: any) { /* m: the $ signs and which sides are open */
    var c = X.colName(R.c1!), d = X.colName(R.c2!), r = R.r1 + 1, q = R.r2 + 1, $ = function (i: number) { return (m && m[i]) || ""; }; if (m && m[6] === undefined) return $(2) + c + $(4) + r;
    if (m && m[5] === "" && m[9] === "") return $(2) + c + ":" + $(6) + d; if (m && m[3] === "" && m[7] === "") return $(4) + r + ":" + $(8) + q; if (m && m[9] === "" && m[7] !== "") return $(2) + c + $(4) + r + ":" + $(6) + d; if (!m && !all && R.r1 === R.r2 && R.c1 === R.c2) return c + r; return $(2) + c + $(4) + r + ":" + $(6) + d + $(8) + q;
  }
  /** A formula as people read it. */
  P.text = function (s, sh: any) { if (!this.isFx(s)) return s; var me = this; return X.pieces(s as string | string[]).map(function (p) { if (p.t !== "tick") return p.s; var R = me.rect(node(p.m), sh); return isErr(R) ? "#REF!" : (p.m[1] ? quote(me.recs[R.sh].f.n!) + "!" : "") + a1(R, p.m); }).join(""); };
  /** A range as A1, with the sheet's name when it is another one than sh. */
  P.a1 = function (R: SheetLayout, sh: string) { return (R.sh !== sh && this.recs[R.sh] ? quote(this.recs[R.sh].f.n!) + "!" : "") + a1(R); };
  /** A range by the names of its rows and columns, and back. fix: with $ */
  P.token = function (R: CellRange, sh: string, fix: any) { var L = this.lay(R.sh), $ = fix ? "$" : "", one = R.r1 === R.r2 && R.c1 === R.c2; return "`" + (R.sh !== sh ? R.sh + "!" : "") + $ + L.cols[R.c1] + "," + $ + L.rows[R.r1] + (one ? "" : ":" + $ + L.cols[R.c2] + "," + $ + L.rows[R.r2]) + "`"; };
  P.range = function (tok, sh: string) { var m = TICK.exec(((tok || "") as string)); if (!m) return null; var R = this.rect(node(m), sh); return isErr(R) ? null : R; };
  /** "B2:D9" or "Sheet 2!A1" as a Rng, or null. */
  P.find = function (s: string, sh: string) { s = String(s).trim(); var n = this.named()[s.toUpperCase()]; if (n) return this.range(n, sh); var t = this.stored("=" + s, sh).slice(1); return /^`[^`]*`$/.test(t) ? this.range(t, sh) : null; };
  P.named = function () { if (this.names) return this.names; var o: Record<string, string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined> = this.names = {}, R = this.recs; Object.keys(R).forEach(function (k) { if (R[k].k === "name" && !R[k].f.x && R[k].f.n) o[String(R[k].f.n).toUpperCase()] = R[k].f.r; }); return o; };
  /** A formula for another cell, dr down and dc to the right. only: just what points into that row (sorting) */
  P.shift = function (s: string, sh: string, dr: number, dc: number, only?: number, to?: string) {
    if (!this.isFx(s)) return s; var me = this; return X.pieces(s).map(function (p) {
      if (p.t !== "tick") return p.s; var m = p.m, n = node(m), S = n.sh || sh; if (!me.recs[S] || me.recs[S].f.x) return "#REF!"; var L = me.lay(S), bad = false, one = only !== undefined;
      var R = function ($: string, id: string) { if (id === "" || $ || !dr) return id; var i = L.ri[id]; if (i === undefined) return id; if (one && (S !== sh || i !== only)) return id; var x = L.rows[i + dr]; if (x === undefined) bad = true; return x; }, C = function ($: string, id: string) { if (id === "" || $ || !dc) return id; var i = L.ci[id]; if (i === undefined) return id; var x = L.cols[i + dc]; if (x === undefined) bad = true; return x; };
      var a = m[2] + C(m[2], n.c) + "," + m[4] + R(m[4], n.r), b = n.two ? ":" + m[6] + C(m[6], n.c2) + "," + m[8] + R(m[8], n.r2) : ""; return bad ? "#REF!" : "`" + (n.sh ? n.sh + "!" : to && to !== sh ? sh + "!" : "") + a + b + "`";
    }).join("");
  };
  /** Cells of from were moved to (sh, r, c): a formula that points at them follows. on: the sheet the formula is on, now and before */
  P.follow = function (s: string, on: string, was: string, from: CellRange, sh: string, r: number, c: number) {
    var me = this; return X.pieces(s).map(function (p) {
      if (p.t !== "tick") return p.s; var n = node(p.m), S = n.sh || was, R = me.rect(n, was), m = p.m; if (isErr(R)) return p.s; var out = S;
      if (R.sh === from.sh && R.r1 >= from.r1 && R.r2 <= from.r2 && R.c1 >= from.c1 && R.c2 <= from.c2 && n.r !== "" && n.c !== "") { var L = me.lay(sh), dr = r - from.r1, dc = c - from.c1, a = L.rows[R.r1 + dr], b = L.cols[R.c1 + dc], d = L.rows[R.r2 + dr], e = L.cols[R.c2 + dc]; if (!a || !b || !d || !e) return "#REF!"; return "`" + (sh !== on ? sh + "!" : "") + m[2] + b + "," + m[4] + a + (n.two ? ":" + m[6] + e + "," + m[8] + d : "") + "`"; }
      return "`" + (out !== on ? out + "!" : "") + p.s.slice(1).replace(/^[a-z0-9]{8}!/, "");
    }).join("");
  };

  /* ================================================================ working it out */
  /** Before a look at many cells: how long all of it may take. */
  P.begin = function (ms: number) { this.end = Date.now() + (ms || 3000); this.ops = 0; };
  P.tick = function () { if ((++this.ops & 8191) === 0 && this.end && Date.now() > this.end) throw E.SLOW; };
  function key(r: number, c: number) { return r * 512 + c; }
  /** The value of a cell. */
  P.value = function (sh: string, r: number, c: number) {
    var L = this.lay(sh), x = L.rr[r], v: string | number | boolean | SheetError | CellGrid | CellLambda | CellSpark | null | undefined | string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined = x ? x.f[L.ck[c]] : undefined; if (v === undefined || v === "" || v === null) { if (!this.ready) this.spill(); return L.sp.size ? (v = L.sp.get(key(r, c))) === undefined ? null : v : null; }
    if (typeof v !== "string") return v; var a = v.charCodeAt(0); if (a === 39) return v.slice(1); if (a !== 61 || v.length < 2) return v; var k = key(r, c), had = L.fc.get(k); if (had !== undefined) return had; if (!this.ready) { this.spill(); if ((had = L.fc.get(k)) !== undefined) return had; }
    return this.depth ? this.calc(L, r, c, v) : this.deep(sh, r, c, v);
  };
  /* a long chain of cells is worked out from its far end, not by going ever deeper */
  P.deep = function (sh: string | number, r: number | string, c: number | string) {
    var stack = [[sh, r, c]], top: any, L, out, n = 0;
    while (stack.length) {
      top = stack[stack.length - 1]; L = this.lay(top[0]); if ((out = L.fc.get(key(top[1], top[2]))) !== undefined) { stack.pop(); continue; }
      try { out = this.calc(L, top[1], top[2], L.rr[top[1]]!.f[L.ck[top[2]]]); stack.pop(); } catch (d) {
        if (!(d instanceof Defer)) throw d; this.depth = 0; n++;
        if (n > 60000 || (stack.length > 60 && stack.some(function (s) { return s[0] === d.sh && s[1] === d.r && s[2] === d.c; }))) { this.lay(d.sh).fc.set(key(d.r, d.c), E.LOOP); continue; } stack.push([d.sh, d.r, d.c]);
      }
    }
    return out;
  };
  var BUSY = { busy: 1 };
  P.calc = function (L: SheetLayout, r: number, c: number, v: string) {
    var k = key(r, c), out; if (this.depth > 60) throw new Defer(L.sh, r, c); L.fc.set(k, E.LOOP); this.depth++;
    try { out = this.top(X.parse(v), { sh: L.sh, r: r, c: c, v: null }); if (out instanceof Rng) out = out.r1 === out.r2 && out.c1 === out.c2 ? this.value(out.sh, out.r1, out.c1) : this.arr(out); if (out === undefined || out === null) out = 0; }
    catch (e) { if (e instanceof Defer) { L.fc.delete(k); this.depth--; throw e; } if (e instanceof RangeError) out = E.SLOW; else if (isErr(e)) out = e; else { this.depth--; L.fc.delete(k); throw e; } }
    this.depth--; if (out instanceof Arr) { L.own.set(k, out); out = out.a.length && out.a[0].length ? out.a[0][0] : E.CALC; if (out === null || out === undefined) out = 0; } if (typeof out === "number" && !isFinite(out)) out = E.NUM; L.fc.set(k, out); return out;
  };
  P.top = function (n: FormulaNode | FormulaNode[] | undefined, ctx: { sh: string; r: number; c: number; v: any }) { return this.ev(n as FormulaNode, ctx); };
  /* formulas whose answer is more than one cell: it goes in the empty cells beside and below */
  P.spill = function () {
    this.ready = true; var me = this, A: any[][] = [], was = "", pass: number, d = this.depth; this.depth = 0;
    this.sheets().forEach(function (sh) { var L = me.lay(sh); for (var r = 0; r <= L.last; r++) { var x = L.rr[r]; if (!x) continue; for (var c = 0; c < L.ck.length; c++) { var v = x.f[L.ck[c]]; if (typeof v === "string" && v.charCodeAt(0) === 61 && v.length > 1 && many(X.parse(v), me)) A.push([sh, r, c]); } } });
    if (A.length) for (pass = 0; pass < 5; pass++) {
      var sig = "", next: Record<string, Map<any, any>> = {};
      A.forEach(function (a) {
        var L = me.lay(a[0]), k = key(a[1], a[2]); if (L.fc.get(k) === undefined) me.deep(a[0], a[1], a[2]); var o: any = L.own.get(k); if (!o) return; var h = o.a.length, w = h ? o.a[0].length : 0, N: any = next[a[0]] || (next[a[0]] = new Map()), bad = a[1] + h > L.rows.length || a[2] + w > L.cols.length, i, j; if (h * w < 2) return;
        for (i = 0; i < h && !bad; i++) for (j = 0; j < w && !bad; j++) if (i || j) { var y = L.rr[a[1] + i], q = y && y.f[L.ck[(a[2]) + j]]; if ((q !== undefined && q !== "" && q !== null) || N.has(key((a[1]) + i, (a[2]) + j))) bad = true; }
        if (bad) { L.fc.set(k, E.SPILL); L.own.delete(k); sig += "!" + k; return; } for (i = 0; i < h; i++) for (j = 0; j < w; j++) if (i || j) { var z = o.a[i][j]; N.set(key((a[1]) + i, (a[2]) + j), z === undefined ? null : z); (N.src = N.src || new Map()).set(key((a[1]) + i, (a[2]) + j), [a[1], a[2]]); sig += k + "|" + (isErr(z) ? z.err : z) + ";"; }
      });
      if (sig === was) break; was = sig; Object.keys(me.L).forEach(function (s) { me.L[s].sp = next[s] || new Map(); if (pass < 4) { me.L[s].fc = new Map(); if (pass < 3) me.L[s].own = new Map(); } });
    }
    this.depth = d;
  };
  /* can the answer be more than one cell? */
  function many(n: ManyEntry, B: Book): any {
    if (n.many !== undefined) return n.many; var y = false, i, F;
    if (n.t === "r") y = !!n.two; else if (n.t === "a" || n.t === "call") y = true; else if (n.t === "u" || n.t === "%") y = many(n.x, B); else if (n.t === "o") y = many(n.l, B) || many(n.r, B); else if (n.t === "id") return !!B.named()[n.n];
    else if (n.t === "f") { F = X.F[n.n]; if (F) { if (F.many) y = typeof F.many === "function" ? F.many(n.a, function (x: { many: boolean; t: string; two: any; x: any; l: any; r: any; n: any; a: any[] }) { return !!x && many(x, B); }) : true; else if (F.k === "s") for (i = 0; i < n.a.length; i++) if (n.a[i] && many(n.a[i], B)) y = true; } }
    return (n.many = y);
  }
  P.arr = function (v: PaintedRow) {
    if (v instanceof Arr) return v; if (!(v instanceof Rng)) return new Arr([[v]]); var o = [], h = v.r2 - v.r1 + 1, w = v.c2 - v.c1 + 1; if (h * w > 1e6) throw E.SLOW;
    for (var r = v.r1; r <= v.r2; r++) { var l = []; for (var c = v.c1; c <= v.c2; c++) { this.tick(); l.push(this.value(v.sh, r, c)); } o.push(l); } return new Arr(o);
  };
  /* one value from whatever it is */
  P.one = function (v: any) { if (v instanceof Rng) return this.value(v.sh, v.r1, v.c1); if ((v) instanceof Arr) return v.a.length && v.a[0].length ? v.a[0][0] : null; return v; };
  /** Every value, cell by cell: fn(value, from a cell). Empty rows at the end of a range are skipped. */
  P.each = function (v, fn: (x: { sh: any; r2: number; r1: any; c1: any; c2: number; a: any[][]; }, ref: boolean, r?: any, a3?: any) => void) {
    var r, c; if (v instanceof Rng) { var L = this.lay(v.sh); if (!this.ready) this.spill(); var e = L.sp.size ? v.r2 : Math.min(v.r2, L.last); for (r = v.r1; r <= e; r++) { if (!L.rr[r] && !L.sp.size) continue; for (c = v.c1; c <= v.c2; c++) { this.tick(); fn(this.value(v.sh, r, c), true, r, c); } } }
    else if (v instanceof Arr) v.a.forEach(function (l) { l.forEach(function (x) { fn(x, true); }); }); else (fn)(v, false);
  };
  P.size = function (v) { return v instanceof Rng ? [v.r2 - v.r1 + 1, v.c2 - v.c1 + 1] : v instanceof Arr ? [v.a.length, v.a.length ? v.a[0].length : 0] : [1, 1]; };
  /* the same for every value of the arrays among A, side by side; one row or column is used again and again */
  P.map = function (A, fn) {
    var me = this, h = 1, w = 1, any = false, B: any = A.map(function (v) { if (v instanceof Rng) { if (v.r1 === v.r2 && v.c1 === v.c2) return me.value(v.sh, v.r1, v.c1); v = me.arr(v); } if (v instanceof Arr) { any = true; h = Math.max(h, v.a.length); w = Math.max(w, v.a.length ? v.a[0].length : 0); } return v; });
    if (!any) return fn.apply(null, B); var out = []; for (var i = 0; i < h; i++) { var l = []; for (var j = 0; j < w; j++) { this.tick(); try { l.push(fn.apply(null, B.map(function (v: any) { if (!(v instanceof Arr)) return v; var H = v.a.length, y = v.a[H === 1 ? 0 : i], x = y && y[y.length === 1 ? 0 : j]; if (x === undefined) throw E.NA; return x; }) as [x: string | number, a: any, b: any])); } catch (e) { if (!isErr(e) || e === E.SLOW) throw e; l.push(e); } } out.push(l); } return new Arr(out);
  };
  var num = X.num = function (v) { if (typeof v === "number") return v; if (v === null || v === undefined) return 0; if (v === true) return 1; if ((v) === false) return 0; if (isErr(v)) throw v; if (typeof v === "string") { var i = X.input(v); if (typeof i.v === "number") return i.v; if (/^0\d*(\.\d+)?$/.test(v.trim())) return +v; } throw E.VALUE; };
  var str = X.str = function (v) { if (v === null || v === undefined) return ""; if (isErr(v)) throw v; if (typeof v === "string") return v; return X.show(v); };
  X.bool = function (v: any) { if (typeof v === "boolean") return v; if (v === null || v === undefined) return false; if (isErr(v)) throw v; if (typeof v === "number") return v !== 0; if (/^true$/i.test(v)) return true; if (/^false$/i.test(v as string)) return false; throw E.VALUE; };
  /** -1, 0 or 1: numbers come before text, text before true and false. Capitals don't matter. */
  X.cmp = function (a: any, b: any) {
    if (isErr(a)) throw a; if (isErr(b)) throw b; if (a === null || a === undefined) a = typeof b === "string" ? "" : typeof b === "boolean" ? false : 0; if (b === null || b === undefined) b = typeof a === "string" ? "" : typeof a === "boolean" ? false : 0; var k = function (v: string | number | boolean) { return typeof v === "number" ? 0 : typeof v === "string" ? 1 : 2; }, x = k(a), y = k(b); if (x !== y) return x < y ? -1 : 1;
    if (x === 1) { a = a.toLowerCase(); b = b.toLowerCase(); if (a === b) return 0; return a.localeCompare(b) < 0 ? -1 : 1; } if (x === 0 && a !== b && Math.abs((a as number) - (b as number)) < 1e-15 * Math.max(Math.abs(a as number), Math.abs(b as number))) return 0; return a < b ? -1 : a > b ? 1 : 0;
  };
  function op(o: string | undefined, a: string | number | boolean, b: string | number | boolean) {
    switch (o) {
      case "+": var s = num(a) + num(b); return Math.abs(s) < 1e-15 * Math.abs(num(a)) ? 0 : s; case "-": var d = num(a) - num(b); return Math.abs(d) < 2e-16 * Math.abs(num(a)) ? 0 : d; case "*": return num(a) * num(b); case "/": var q = num(b); num(a); if (q === 0) throw E.DIV; return num(a) / q;
      case "^": var p = Math.pow(num(a), num(b)); if (isNaN(p) || !isFinite(p)) throw num(a) === 0 ? E.DIV : E.NUM; return p; case "&": return str(a) + str(b); case "=": return X.cmp(a, b) === 0; case "<>": return X.cmp(a, b) !== 0; case "<": return X.cmp(a, b) < 0; case ">": return X.cmp(a, b) > 0; case "<=": return X.cmp(a, b) <= 0; default: return X.cmp(a, b) >= 0;
    }
  }
  P.ev = function (n: any, ctx) {
    var me = this, v; if (!n) return null; this.tick();
    switch (n.t) {
      case "n": case "s": case "b": return n.v; case "e": throw n.v; case "r": v = this.rect(n, ctx.sh); if (isErr(v)) throw v; return v;
      case "o": return this.map([this.ev(n.l, ctx as { sh: string; r: number; c: number; v: any; }), this.ev(n.r, ctx as { sh: string; r: number; c: number; v: any; })], function (a: string, b: string) { return op(n.o, a, b); } as any); case "u": return this.map([this.ev(n.x, ctx as { sh: string; r: number; c: number; v: any; })], function (a) { return -num(a); }); case "%": return this.map([this.ev(n.x, ctx as { sh: string; r: number; c: number; v: any; })], function (a) { return num(a) / 100; });
      case "a": return new Arr(n.a.map(function (l: any) { return l.map(function (x: FormulaNode | FormulaNode[] | undefined) { try { return me.one(me.ev(x as FormulaNode, ctx as { sh: string; r: number; c: number; v: any; })); } catch (e) { if (isErr(e)) return e; throw e; } }); }));
      case "id": for (v = ctx.v; v; v = v.up) if (v.n === n.n) return v.v; v = this.named()[n.n]; if (!v) throw E.NAME; v = this.range(v, ctx.sh); if (!v) throw E.REF; return v;
      case "call": return this.run(this.ev(n.f, ctx as { sh: string; r: number; c: number; v: any; }), n.a.map(function (x: any) { return me.ev(x, ctx as { sh: string; r: number; c: number; v: any; }); }));
      case "f":
        for (v = ctx.v; v; v = v.up) if (v.n === n.n && v.v && v.v.lam) return this.run(v.v, n.a.map(function (x: any) { return me.ev(x, ctx as { sh: string; r: number; c: number; v: any; }); }));
        var F = X.F[n.n]; if (!F) throw E.NAME; if (n.a.length < F.min || n.a.length > F.max) throw E.NA; if (F.k === "l") return F.f.call(this, n.a, ctx); var A = n.a.map(function (x: any) { if (x === null) return undefined; try { return me.ev(x, ctx as { sh: string; r: number; c: number; v: any; }); } catch (e) { if (isErr(e) && e !== E.SLOW && F.k === "r") return e; throw e; } });
        if (F.k === "s") return this.map(A, function () { return F.f.apply(me, arguments as unknown as any[]); }); return F.f.call(this, A, ctx);
    }
  };
  P.run = function (f, A: any[]) { if (!f || !f.lam) throw E.VALUE; if (A.length > f.p.length) throw E.VALUE; var v = f.v; f.p.forEach(function (n, i) { v = { n: n, v: i < A.length ? A[i] : null, up: v }; }); if ((((this) as any).nest = (((this) as any).nest || 0) + 1) > 200) { ((this) as any).nest = 0; throw E.NUM; } try { return this.ev(f.lam as FormulaNode, { sh: f.c.sh, r: f.c.r, c: f.c.c, v: v }); } finally { if (((this) as any).nest) ((this) as any).nest--; } };

  /* ---------- the number format a formula gets by itself ---------- */
  var KEEP: any = { SUM: 0, MIN: 0, MAX: 0, AVERAGE: 0, MEDIAN: 0, ROUND: 0, ROUNDUP: 0, ROUNDDOWN: 0, ABS: 0, LARGE: 0, SMALL: 0, INDEX: 0, IF: 1, IFERROR: 0, IFNA: 0, SUMIF: -1, SUMIFS: 0, AVERAGEIF: -1, AVERAGEIFS: 0, MAXIFS: 0, MINIFS: 0, XLOOKUP: 2, SUBTOTAL: 1, FILTER: 0, SORT: 0, UNIQUE: 0, LET: -1, MODE: 0, QUARTILE: 0, PERCENTILE: 0, TRIMMEAN: 0, STDEV: 0, TAKE: 0, DROP: 0 };
  P.hint = function (n: any, ctx, d: number | undefined) {
    d = d || 0; if (!n || d > 6) return ""; var me = this, a, b;
    if (n.t === "r") { var R = this.rect(n, ctx.sh); if (isErr(R)) return ""; var q = Math.min(R.c1 + (ctx.j || 0), R.c2); return this.nfAt(R.sh, R.r1, q, d + 1) || (R.r2 > R.r1 ? this.nfAt(R.sh, R.r1 + 1, q, d + 1) : ""); }
    if (n.t === "u" || n.t === "%") return n.t === "u" ? this.hint(n.x, ctx, d + 1) : ""; if (n.t === "o") { if ("+-*/".indexOf(n.o) < 0) return ""; a = this.hint(n.l, ctx, d + 1); b = this.hint(n.r, ctx, d + 1); var ka = X.nfKind(a), kb = X.nfKind(b), dt = function (k: string) { return k === "date" || k === "time"; }; if (n.o === "+") return dt(ka) ? a : dt(kb) ? b : a || b; if (n.o === "-") return dt(ka) && dt(kb) ? ka === "time" ? a : "" : a || b; if (dt(ka) || dt(kb)) return ""; if (n.o === "/") return ka === "money" && kb !== "money" ? a : ""; return ka === "money" ? a : kb === "money" ? b : ka === "percent" && kb === "percent" ? a : ""; }
    if (n.t !== "f") return ""; var F = X.F[n.n]; if (F && F.nf) return F.nf; if (n.n in KEEP) { var i = KEEP[n.n]; return this.hint(n.a[i < 0 ? n.a.length - 1 : i], ctx, d + 1); } return "";
  };
  P.nfAt = function (sh: string, r: number, c: number, d?: number) { var s: any = this.look(sh, r, c); if (s.nf) return s.nf; var v = this.raw(sh, r, c), L = this.lay(sh), at, o; if (v === "" && L.sp.size && (at = L.sp.src && L.sp.src.get(key(r, c)))) { o = (this.look(sh, at[0], at[1]) as any).nf; v = this.raw(sh, at[0], at[1]); return this.isFx(v) ? (c === at[1] && o) || this.hint(X.parse(v), { sh: sh, r: at[0], c: at[1], j: c - at[1] }, d!) : ""; } if (!this.isFx(v)) return ""; var H = L.nfs || (L.nfs = new Map()), g = H.get(v + "@" + c); if (g !== undefined && !d) return g; g = this.hint(X.parse(v), { sh: sh, r: r, c: c }, d!); if (H.size > 5000) H.clear(); H.set(v + "@" + c, g); return g; };
  /** A cell as it reads. */
  P.shown = function (sh: string, r: number, c: number, into?: Folder | undefined) { return X.show(this.value(sh, r, c), this.nfAt(sh, r, c), into); };
  /** What stands in the line above the sheet, to be changed. */
  P.edit = function (sh: string, r: number, c: number) {
    var v: any = this.raw(sh, r, c); if (typeof v === "string") return this.text(v, sh); if (typeof v === "boolean") return v ? "TRUE" : "FALSE"; var nf = (this.look(sh, r, c) as any).nf, k = X.nfKind(nf); if (k === "percent") return general(+(v * 100).toPrecision(14)) + "%"; if (k === "date") return X.show(v, (v as number) % 1 ? "dd/mm/yyyy hh:mm" : /^yyyy-/.test(nf) ? "yyyy-mm-dd" : "dd/mm/yyyy"); if (k === "time") return X.show(v, (v as number) >= 1 ? "[h]:mm:ss" : Math.round((v as number) * 86400) % 60 ? "hh:mm:ss" : "hh:mm"); return general(v);
  };

  /* ================================================================ changing it */
  X.id = function (n: number) { var s = ""; while (s.length < (n || 8)) s += Math.random().toString(36).slice(2); s = s.slice(0, n || 8); return /^[a-z]/.test(s) ? s : "k" + s.slice(1); };
  P.put = function (id: string, k: string, f: any) { var r = this.recs[id], o: Record<string, any> = {}, any = false; Object.keys(f).forEach(function (n) { var a = r ? r.f[n] : undefined; if (f[n] === a || (a === undefined && f[n] === "") || JSON.stringify(f[n]) === JSON.stringify(a)) return; o[n] = f[n]; any = true; }); if (!any) return false; this.host!.save(id, k, o); this.touch(id, o); return true; };
  /** Fields of cells: f { v, s, n } */
  P.cell = function (sh: string, r: number, c: number, f: any) { var L = this.lay(sh), col = L.cols[c], o: Record<string, any> = {}; Object.keys(f).forEach(function (k) { o[k + col] = f[k]; }); return this.put(sh + "r" + L.rows[r], "row", o); };
  P.addSheet = function (n: string, o: any) { var id = X.id(8), L = this.sheets(), R = this.recs, i = 1; while (R[id]) id = X.id(8); if (!n) { i = L.length + 1; while (this.sheetNamed("Sheet " + i)) i++; n = "Sheet " + i; } else { var b = n; while (this.sheetNamed(n)) n = b.slice(0, 50) + " " + (++i); } this.put(id, "sheet", Object.assign({ n: n, pos: L.length ? (R[L[L.length - 1]].f.pos || 0) + 1 : 1, rows: 500, cols: 26, x: 0 }, o || {})); return id; };
  /** Puts n rows (k "r") or columns ("c") in before the one at i. Returns the first one's place. */
  P.insert = function (sh: string, k: string, i: number, n: number) {
    var L = this.lay(sh), A = k === "r" ? L.rows : L.cols, kind = k === "r" ? "row" : "col", me = this, j; n = Math.min(n, (k === "r" ? MAX_ROWS : MAX_COLS) - A.length); if (n < 1) return -1;
    if (i >= A.length) { var S: any = this.recs[sh].f, f = k === "r" ? "rows" : "cols", o: Record<string, any> = {}; o[f] = S[f] + n; var tail = A.length ? this.posOf(sh, k, A[A.length - 1]) : 0; if (tail <= (S[f] as number)) { this.put(sh, "sheet", o); return A.length; } }
    var P0 = i ? this.posOf(sh, k, A[i - 1]) : this.posOf(sh, k, A[0]) - 1, P1 = i < A.length ? this.posOf(sh, k, A[i]) : P0 + n + 1; /* many put in at one place use up the room between two numbers: the ones around make some */
    if ((P1 - P0) / (n + 1) < 1e-7) { var a = i, b = i; while (a > 0 && b < A.length && (this.posOf(sh, k, A[Math.min(b, A.length - 1)]) - this.posOf(sh, k, A[a - 1])) / (b - a + n + 2) < 1e-4) { a--; b++; } var lo = a ? this.posOf(sh, k, A[a - 1]) : this.posOf(sh, k, A[0]) - 1, hi = b < A.length ? this.posOf(sh, k, A[b]) : this.posOf(sh, k, A[A.length - 1]) + 1, step = (hi - lo) / (b - a + n + 1), mv = A.slice(a, b); mv.forEach(function (id, q) { var x = a + q < i ? q + 1 : q + 1 + n; me.put(sh + k + id, kind, { pos: lo + step * x }); }); P0 = lo + step * (i - a); P1 = P0 + step * (n + 1); }
    for (j = 0; j < n; j++) { var id = X.id(6); while (this.recs[sh + k + id]) id = X.id(6); this.put(sh + k + id, kind, { pos: P0 + (P1 - P0) * (j + 1) / (n + 1), x: 0 }); } return i;
  };
  P.remove = function (sh: string, k: string, a: number | undefined, b: number) { var L = this.lay(sh), ids = (k === "r" ? L.rows : L.cols).slice(a, b + 1), me = this, now = Date.now(); if (ids.length >= (k === "r" ? L.rows : L.cols).length) return false; ids.forEach(function (id) { me.put(sh + k + id, k === "r" ? "row" : "col", { x: now }); }); return true; };
  /** Moves rows or columns a to b in front of the one at to. */
  P.shiftTo = function (sh: string, k: string, a: number | undefined, b: number, to: number) { var L = this.lay(sh), A = k === "r" ? L.rows : L.cols, ids = A.slice(a, b + 1), me = this; if (to >= a! && to <= b + 1) return false; var lo = to ? this.posOf(sh, k, A[to - 1]) : this.posOf(sh, k, A[0]) - ids.length - 1, hi = to < A.length ? this.posOf(sh, k, A[to]) : lo + ids.length + 1; ids.forEach(function (id, i) { me.put(sh + k + id, k === "r" ? "row" : "col", { pos: lo + (hi - lo) * (i + 1) / (ids.length + 1) }); }); return true; };
  /** The last row and column with something in them, or -1. looks: a look counts too */
  P.used = function (sh: string, looks?: any) { var L = this.lay(sh), R = -1, C = -1; if (!this.ready) this.spill(); for (var r = 0; r <= L.last; r++) { var x = L.rr[r]; if (!x) continue; for (var c = L.ck.length - 1; c >= 0; c--) { var v = x.f[L.ck[c]]; if ((v !== undefined && v !== "" && v !== null) || (looks && x.f[L.sk[c]])) { R = r; if (c > C) C = c; break; } } } L.sp.forEach(function (v, k) { if (v === null) return; var r = Math.floor(k / 512), c = k % 512; if (r > R) R = r; if (c > C) C = c; }); return { r: R, c: C }; };

  /* ================================================================ filter: which rows it hides */
  P.filtered = function (sh: string) {
    var L = this.lay(sh), S = this.recs[sh], F: any = S && S.f.flt, me = this; if (L.hid && L.hidf === F) return L.hid; var H = new Set(), U: Set<number> = L.unsure = new Set(); L.hidf = F; L.hid = H; if (!F || !F.r) return H; var R = this.range(F.r, sh); if (!R) return H;
    Object.keys(F.by || {}).forEach(function (col) { var c = L.ci[col], f = F.by[col]; if (c === undefined || c < R.c1 || c > R.c2) return; var no = f.no && new Set(f.no), t = f.op && me.rule(f); for (var r = R.r1 + 1; r <= R.r2; r++) { if (H.has(r)) continue; if (me.value(sh, r, c) === E.SLOW) U.add(r); if (no && no.has(me.shown(sh, r, c))) H.add(r); else if (t && !t(me.value(sh, r, c), sh, r, c)) H.add(r); } });
    return H;
  };
  P.hidden = function (sh: string, r: number) { var x = this.lay(sh).rr[r]; return !!(x && x.f.hide) || this.filtered(sh).has(r); };
  /** Can this row be seen, for sure? Not when there was no time to work out whether the filter hides it. */
  P.seen = function (sh: string, r: number) { return !this.hidden(sh, r) && !this.lay(sh).unsure!.has(r); };
  /* what a rule asks of a value: { op, a, b }. The words are the same for filters, colour rules and what may be typed */
  P.rule = function (f: { a: any; b: any; op: string }) {
    var me = this, V = function (x: any) { var i = X.input(String(x === undefined ? "" : x)); return i.fx ? null : typeof i.v === "string" ? i.v.toLowerCase() : i.v; }, a: any = V(f.a), b: any = V(f.b), T = function (v: any) { return isErr(v) ? v.err.toLowerCase() : str(v).toLowerCase(); }, n = function (v: any) { return typeof v === "number"; }, same = function (v: { err: string } | number) { return n(a) && n(v) ? v === a : T(v) === T(a); }, today = Math.floor(X.now());
    return { gt: function (v: { err: string } | string | number | boolean | null) { return n(v) && v > a; }, ge: function (v: { err: string } | string | number | boolean | null) { return n(v) && v >= (a as number); }, lt: function (v: { err: string } | string | number | boolean | null) { return n(v) && v < (a as number); }, le: function (v: { err: string } | string | number | boolean | null) { return n(v) && v <= (a as number); }, eq: same, ne: function (v: number) { return !same(v); }, bt: function (v: { err: string } | string | number | boolean | null) { return n(v) && v >= Math.min(a as number, b) && v <= Math.max(a as number, b as number); }, nb: function (v: { err: string } | string | number | boolean | null) { return n(v) && (v < Math.min(a as number, b as number) || v > Math.max(a as number, b as number)); },
      has: function (v: { err: string } | string | number | boolean | null) { return T(v).indexOf(T(a)) >= 0; }, no: function (v: { err: string } | string | number | boolean | null) { return T(v).indexOf(T(a)) < 0; }, st: function (v: { err: string } | string | number | boolean | null) { return T(v).indexOf(T(a)) === 0; }, en: function (v: { err: string } | string | number | boolean | null) { var t = T(v); return t.slice(-T(a).length) === T(a); }, em: function (v: string) { return v === null || v === ""; }, nem: function (v: string) { return v !== null && v !== ""; }, err: isErr, tod: function (v: { err: string } | string | number | boolean | null) { return n(v) && Math.floor(v) === today; }, past: function (v: { err: string } | string | number | boolean | null) { return n(v) && v < today; }, next: function (v: { err: string } | string | number | boolean | null) { return n(v) && v >= today && v < today + 7; },
      fx: function (v: any, sh: string, r: number, c: number, R: { r1: number; c1: number }) { if (!f.a) return false; var s = String(f.a); if (R) s = me.shift(s, sh, r - R.r1, c - R.c1); try { return X.bool(me.one(me.ev(X.parse(s), { sh: sh, r: r, c: c, v: null }))); } catch (e) { if (e instanceof Defer) { me.depth = 0; me.value(e.sh, e.r, e.c); return false; } return false; } } }[f.op] || function () { return true; };
  };
  function mix(a: string, b: string, t: number) { var p = function (h: string, i: number) { return parseInt(h.slice(1 + i * 2, 3 + i * 2), 16); }; return "#" + [0, 1, 2].map(function (i) { return pad(Math.round(p(a, i) + (p(b, i) - p(a, i)) * t).toString(16), 2); }).join(""); }
  /** What the colour rules make of a cell: { s: a look on top of its own, bar: [0 to 1, colour] } or null */
  P.painted = function (sh: string, r: number, c: number) {
    var C: any = this.recs[sh].f.cf, me = this, out: { s: Record<string, string | undefined>; bar?: any[] } = null!; if (!C || !C.length) return null; var K = ((this) as any).cfc || (((this) as any).cfc = {});
    C.forEach(function (f: { r: any; op: string; a: number; cs: any; s: Record<string, any> }, i: any) {
      var k = sh + i, o = K[k], v; if (!o || o.f !== f) {
        o = K[k] = { f: f, R: (f.r || []).map(function (t: {  } | string | number | ({  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean | null | undefined)[] | boolean) { return me.range(t, sh); }).filter(Boolean) }; if (["dup", "uni", "top", "bot", "avg", "blw", "scale", "bar"].indexOf(f.op) >= 0) {
          var n: number[] = [], cnt: Record<string, any> = {}; o.R.forEach(function (R: PaintedRow) { me.each(R, function (v) { if (typeof v === "number") n.push(v); if (v !== null && (v as any) !== "" && !isErr(v)) { var q = str(v).toLowerCase(); cnt[q] = (cnt[q] || 0) + 1; } }); }); n.sort(function (a, b) { return a - b; }); o.lo = n[0]; o.hi = n[n.length - 1]; o.mid = n[n.length >> 1]; o.cnt = cnt; var q: any = Math.max(1, Math.min(n.length, +f.a || 10)); o.top = n[n.length - q]; o.bot = n[q - 1]; o.av = n.reduce(function (a, b) { return a + b; }, 0) / (n.length || 1);
        } else o.t = me.rule(f as any);
      }
      var R = o.R.filter(function (R: { r1: number; r2: number; c1: number; c2: number }) { return r >= R.r1 && r <= R.r2 && c >= R.c1 && c <= R.c2; })[0]; if (!R) return; v = me.value(sh, r, c); var num = typeof v === "number", hit;
      if (f.op === "scale") { if (num && o.hi !== undefined) { var t = o.hi === o.lo ? 0.5 : (v - o.lo) / (o.hi - o.lo), q = f.cs || ["#ffffff", "#63d39b"]; out = out || { s: {} }; if (!out.s.f) out.s.f = q.length > 2 ? t < 0.5 ? mix(q[0], q[1], t * 2) : mix(q[1], q[2], t * 2 - 1) : mix(q[0], q[1], t); } return; }
      if (f.op === "bar") { if (num) { out = out || { s: {} }; var z = Math.min(0, o.lo); out.bar = [Math.max(0, (v - z) / ((o.hi - z) || 1)), (f.cs || ["#54a9ff"])[0]]; } return; }
      hit = f.op === "dup" ? v !== null && v !== "" && !isErr(v) && o.cnt[str(v).toLowerCase()] > 1 : f.op === "uni" ? v !== null && v !== "" && !isErr(v) && o.cnt[str(v).toLowerCase()] === 1 : f.op === "top" ? num && v >= o.top : f.op === "bot" ? num && v <= o.bot : f.op === "avg" ? num && v > o.av : f.op === "blw" ? num && v < o.av : f.op === "fx" ? o.t(v, sh, r, c, R) : o.t(v, sh, r, c);
      if (hit) { out = out || { s: {} }; Object.keys(f.s || {}).forEach(function (k) { if (!(k in out.s)) out.s[k] = f.s[k]; }); }
    });
    return out;
  };

  /* ================================================================ for the list of notes, search and agents */
  var esc = function (s: string | undefined) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };
  /** The words of a book as a note reads: a table for each sheet, cut short. Only what can be seen: no hidden sheet, row or column, and nothing a filter leaves out. */
  P.html = function () {
    var me = this, out = "", S = this.sheets().filter(function (sh) { return !me.recs[sh].f.hide; }); this.begin(1500);
    S.slice(0, 12).forEach(function (sh) {
      var u = me.used(sh), L = me.lay(sh), C: number[] = [], rows = 0, body = ""; if (u.r < 0) return; for (var c = 0; c <= u.c && C.length < 12; c++) if (!(L.cr[c] && L.cr[c]!.f.hide)) C.push(c);
      for (var r = 0; r <= u.r && rows < 60 && out.length + body.length < 24000; r++) { if (!me.seen(sh, r)) continue; var t = "", any = false; C.forEach(function (c) { var s = me.shown(sh, r, c).slice(0, 200); if (s) any = true; t += "<td>" + (esc(s) || "<br>") + "</td>"; }); if (any) { rows++; body += "<tr>" + t + "</tr>"; } }
      if (body) out += (S.length > 1 ? "<h3>" + esc(me.recs[sh].f.n) + "</h3>" : "") + "<table><tbody>" + body + "</tbody></table>";
    });
    return out;
  };
  /** The same for its note to keep. When there is something in the book and none of it can be read there (only colours, a chart, all of it hidden) that is an empty table: the app drops a note with nothing in it. */
  P.kept = function () { return this.html() || (Object.keys(this.recs).length > 1 ? "<table><tbody><tr><td><br></td></tr></tbody></table>" : ""); };
  /** The records of a new book. */
  X.fresh = function () { var now = Date.now(), f = { n: "Sheet 1", pos: 1, rows: 500, cols: 26, x: 0 }, s: Record<string, number> = {}, o: Record<string, FreshOptions> = {}; Object.keys(f).forEach(function (k) { s[k] = now; }); o[X.id(8)] = { k: "sheet", f: f, s: s }; return o; };
  return X;
});
