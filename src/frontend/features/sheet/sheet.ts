/* A spreadsheet: the page. The grid is drawn on one canvas under an empty element that scrolls, so a big sheet is as quick as a small one; what is typed goes
   in a text box over the cell. What a cell comes to is sheet-core.ts, saving is sheet-store.ts, and the rest of the page is in parts that take hold here:
   sheet-tools.ts (toolbar, menus, small windows), sheet-panels.ts (what opens at the side), sheet-chart.ts, sheet-files.ts (Excel, CSV, PDF), sheet-start.ts.
   SheetPage.mount(host, { book, title, onTitle, onHtml, ai, notes, calc, photo, talk, who, toast }) -> { destroy, focus, name(title), who(people), put(text), html } */

import type { Folder } from "@/models/note.ts";
import type { StampedRecord } from "@/models/record.ts";
import type { Lesson } from "@/models/lesson.ts";
import type { CellArea, FormulaNode, SheetLayout, SheetSpot } from "@/view-models/sheet.ts";
import type { MathNode } from "@/view-models/maths.ts";

export interface SOptions {
  book: any;
  title: string;
  onTitle?: ((v: any) => void);
  onHtml?: ((h: any) => void);
  at: (p: any) => void;
  named?: ((t: any) => void);
  go?: ((k: string) => void);
  notes?: (() => { id: string; n: string }[]);
  ai?: ((b: { html: any; ask: any; past: any }, onText: ((a0: any) => void) | undefined, signal: any) => Promise<string>);
  photo?: ((f: Blob | MediaSource) => Promise<string>);
  study?: ((h: () => string) => void);
  calc?: (() => void);
  talk: () => void;
  gone?: (() => void);
}

export interface FontOfSt {
  dv: any;
  fs: any;
  a: any;
  c: string;
  l: any;
  ind: any;
  w: number;
  va: string;
  u: any;
  k: any ;
  ff?: string;
  i?: any;
  b?: any;
}

export interface Clip {
  sh: string;
  R: CellArea[];
  one: CellArea;
  cut: any;
  text: string;
  live: boolean;
  cells: any[];
  mg?: number[][];
}
export interface SState {
  o: SOptions;
  B: any;
  X: SheetCoreApi;
  esc: (s: string) => string;
  MAC: boolean;
  lum: (h: string) => number;
  apart: (a: string, b: string) => number;
  parts: Record<string, any>;
  Z: number;
  HW: number;
  HH: number;
  RH: number;
  CW: number;
  root: HTMLDivElement;
  K: any;
  on: (ev: string, fn: any) => void;
  tell: (ev: string, x?: any) => void;
  ui: { sh?: any; at?: Record<string, any[]>; z?: any };
  keep: () => void;
  $: <E extends Element = HTMLElement>(s: string) => E;
  sc: any;
  ta: ChildNode;
  fb: ChildNode;
  snack: (text: string, name: string | undefined, fn: (() => void) | undefined) => void;
  sheets: () => any;
  sh: string;
  f: () => any;
  L: () => any;
  dirty: (hard?: boolean) => void;
  fontOf: (st: { dv: any; fs: any; a: any; c: string; l: any; ind: any; w: number; va: string; u: any; k: any; }, z: number) => string;
  G: () => GeoState;
  merges: () => MGState;
  mergeAt: (r: number, c: number) => any;
  box: (r1: number, c1: number, r2: number, c2: number) => { x: number; y: number; w: number; h: number; };
  hit: (px: number, py: number) => { r: number; c: number; x: number; y: number; inR: boolean; inC: boolean; };
  show: (r: number, c: number, mid?: boolean) => void;
  open: (sh: string) => void;
  sel: { a: any; h: number[]; R: { r1: number; c1: any; r2: number; c2: number }[] };
  colors: () => void;
  C: Record<string, string>;
  dark: boolean;
  font: string;
  draw: () => void;
  ink: (c: string, fill: string) => string;
  view: CellArea;
  optOf: (dv: FormulaNode, v: any) => any;
  around: (r: number, c: number) => CellArea;
  cur: () => CellArea;
  pick: (r: number, c: number, quiet?: boolean) => void;
  pickR: (R: { r1: any; c1: any; r2: any; c2: any; }, add?: boolean, keepA?: boolean) => void;
  stretch: (r: number, c: number) => void;
  real: (R: CellArea, looks?: boolean) => CellArea;
  isAll: (k: string, R: CellArea) => boolean;
  each: (fn: (a0: number, a1: number) => void, looks: boolean) => void;
  num: (sh: string) => any;
  picked: () => void;
  at: () => any[];
  find1: (q: any) => void;
  a1: (R: CellArea, full?: any) => any;
  token: (R: CellArea, sh: string) => any;
  goto: (sh: string, R: CellArea) => void;
  region: (r: number, c: number) => CellArea;
  table: () => CellArea;
  act: (fn: () => void, quiet?: any) => void;
  gone: (id: string, k: string, n: string) => any;
  undo: () => boolean | undefined;
  redo: () => boolean | undefined;
  can: () => number[];
  words: () => void;
  changed: (ch: string[][], a1?: boolean) => void;
  write: (list: {}[][], sh?: string) => void;
  room: (r: number, c: number, sh?: string) => void;
  trim: any;
  style: (p: {}) => void;
  look: () => any;
  clear: (what: string) => void;
  allowed: (dv: { t: string; r: any; op: any; }, v: string, r: number | number | {}, c: number | number | {}) => boolean;
  options: (dv: FormulaNode) => string | { v: any; }[];
  type: (sh: string, r: number | {}, c: number | {}, text: string) => boolean;
  own: (sh: string, r: {} | number, c: {} | number) => any;
  editing: () => any;
  start: (text: string, how: string) => boolean;
  end: (keep?: boolean | undefined) => boolean;
  canPoint: () => boolean;
  point: (R: CellArea, sh: string) => void;
  insert: (text: string, back?: any) => void;
  step: (r: number, c: number, dr: number, dc: number) => number[] | null;
  go: (dr: number, dc: number, far?: boolean, more?: boolean) => void;
  tabFrom: number | undefined;
  showFx: boolean;
  plain: number;
  focus: () => void;
  hint: CellArea;
  move: { k: string; at: number };
  spot: (u: { r: number; c: number; x: number; }, on?: boolean, ask?: boolean) => boolean;
  press: (r: number, c: number, k?: boolean) => boolean;
  follow: (l: string | URL | undefined) => void;
  zoom: (z: number, p?: number[] | undefined) => void;
  span: (k: string) => any[];
  resize: (k: string, i: any, v: number) => void;
  fitAll: () => void;
  fit: (k: string, i: any) => void;
  addLines: (k: string, after: any, n: number) => void;
  dropLines: (k: string) => void;
  hideLines: (k: string, on: any) => void;
  hasHidden: (k: string) => boolean;
  turn: (d: number) => void;
  merge: (on: any, how: string) => void;
  fill: (from: { r2: number; r1: number; c1: any; c2: any; }, to: CellArea, flip?: boolean) => void;
  fillDown: () => void;
  fillFrom: (dr: number, dc: number) => void;
  fillAll: (text: string) => void;
  moveCells: (R: CellArea, r: number, c: number, from?: string, copy?: any) => void;
  css: (st: { b: any; i: any; u: any; k: any; c: any; f: any; fs: any; a: string; w: number; }) => string;
  copyOut: () => { text: string; html: string; };
  clip: Clip;
  copy: (cut: any) => void;
  pasteFrom: (how: string) => void;
  paste: (html: string, text: string, how: string) => void;
  tsv: (t: string, sep?: string | undefined) => any[][];
  fromHtml: any;
  putTable: (T: { rows: any[][]; mg: any[][]; }, how: string, at?: any[] | undefined, sh?: string | undefined) => void;
  pasteClip: (how: string) => void;
  people: any;
  spark?: (a0?: any, a1?: any, a2?: number, a3?: number, a4?: number, a5?: number) => any;
  found?: any[];
  foundAt?: any;
  tell2?: (a0?: KeyboardEvent) => any;
  drop?: () => any;
  side?: (a0?: string) => any;
  chart?: () => any;
  pickChart?: (a0?: string) => any;
  sideOn?: () => any;
  dropChart?: (a0?: any) => any;
  sum?: () => any;
  link?: () => any;
  print?: () => any;
  filter?: () => any;
  filterAt?: (a0?: number, a1?: SheetSpot) => void;
  menu?: (a0?: number, a1?: number, a2?: string) => void;
}
export interface GeoState {
  X: Float64Array<any>;
  Y: Float64Array<any>;
  nr: number;
  nc: number;
  fr: number;
  fc: number;
  W: number;
  H: number;
  FW?: number;
  FH?: number;
}
export interface MGState {
  f: any;
  sh: string;
  at: Map<any, any>;
  all: any[];
  l?: any;
}
export interface EMPTYState {
  v: string;
  s: any;
  n: string;
  h: any;
  w: any;
  hide: number;
  x: number;
  c: string;
  fr: number;
  fc: number;
  grid: number;
  flt: any;
  cf: any[];
  mg: any[];
  min: any;
  max: any;
}
export interface DState {
  mv: (q: number[], a1?: PointerEvent) => void;
  up: ((ev: MouseEvent) => void) | undefined;
  e: PointerEvent;
  x?: boolean;
  y?: boolean;
  last?: number[];
}
export interface LastState {
  t: number;
  k?: string;
  i?: number | undefined;
  r?: number | undefined;
  c?: number | undefined;
}
export interface SState2 {
  b: number;
  i: number;
  u: number;
  k: number;
  c: string;
  f: string;
  a: string;
  fs: number;
  w: number;
  l: string;
  nf: string;
}
export interface OState {
  t: string;
  s: {  } | SState2;
  fx: string;
  at: number[];
  v: number;
}

(function () {
  "use strict";
  var X = window.SheetCore, UIK = "sync:sheet-ui", PARTS = window.SheetParts = window.SheetParts || [], TOUCH = matchMedia("(pointer:coarse)"), MAC = /Mac|iP(hone|ad)/.test(navigator.platform);
  var REFC = ["#257de0", "#f47230", "#00a37f", "#8a5cf6", "#e0447c", "#b98200", "#0c8599", "#c2255c"];
  var esc = function (s: string) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); };
  function lum(h: string) { var v = [1, 3, 5].map(function (i) { var x = parseInt(h.slice(i, i + 2), 16) / 255; return x <= 0.04045 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722; }
  function apart(a: string, b: string) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  window.SheetPage = { mount: function (host: HTMLElement, o) {
    var B = o.book, dead = false, S: SState = { o: o, B: B, X: X, esc: esc, MAC: MAC, lum: lum, apart: apart, parts: {}, Z: 1, HW: 44, HH: 24, RH: 24, CW: 104 } as SState, root = S.root = document.createElement("div"), ui = {} as { sh?: string; at?: Record<string, any[]>; z?: any }, all: Record<string, { sh?: any; at?: Record<string, any[]>; z?: any }> = {}, UN: { ch: any[][]; at: { sh: string; sel: any } }[] = [], RE: { ch: any[][]; at: { sh: string; sel: any } }[] = [], batch: any[][] = null!, hearing: Record<string, any[]> = {};
    var K = S.K = new X.Book(B.recs, { save: function (id: any, k: any, f: {  }) { var r = B.recs[id]; if (batch) { var old: Record<string, any> = {}; Object.keys(f).forEach(function (n) { old[n] = r ? r.f[n] : undefined; }); batch.push([id, k, old, Object.assign({}, f), !r]); } B.set(id, k, f); } });
    S.on = function (ev, fn: any) { (hearing[ev] = hearing[ev] || []).push(fn); }; S.tell = function (ev, x?: any) { (hearing[ev] || []).forEach(function (fn) { fn(x); }); };
    try { all = JSON.parse(localStorage.getItem(UIK) || "{}") || {}; ui = all[B.id] || {}; } catch (e) {} S.ui = ui;
    var keepT: NodeJS.Timeout | number = 0; S.keep = function () { clearTimeout(keepT); keepT = setTimeout(function () { try { all = JSON.parse(localStorage.getItem(UIK) || "{}") || {}; } catch (e) { all = {}; } delete all[B.id]; all[B.id] = ui; var k = Object.keys(all); while (k.length > 60) delete all[k.shift()!]; try { localStorage.setItem(UIK, JSON.stringify(all)); } catch (e) {} }, 400); };
    root.className = "sx"; root.innerHTML = '<div class="sx-head"><input class="sx-title" type="text" maxlength="300" placeholder="Untitled" aria-label="Title" spellcheck="false"><div class="sx-menus"></div><span class="sx-who"></span><div class="sx-right"></div></div><div class="sx-bar" role="toolbar" aria-label="Tools"></div>' +
      '<div class="sx-fx"><input class="sx-name" type="text" aria-label="Cell or range" spellcheck="false" autocomplete="off"><button type="button" class="sx-fxb" data-tip="Functions" aria-label="Functions"><i>fx</i></button><div class="sx-in sx-fbar"><pre aria-hidden="true"></pre><textarea class="ta-plain" rows="1" aria-label="What is in the cell" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div><button type="button" class="sx-ok" data-tip="Done" aria-label="Done" hidden></button></div>' +
      '<div class="sx-mid"><div class="sx-main"><canvas aria-hidden="true"></canvas><div class="sx-scroll" tabindex="-1"><i></i></div><div class="sx-charts"><div></div></div><div class="sx-in sx-ed off"><pre aria-hidden="true"></pre><textarea class="ta-plain" rows="1" aria-label="Cell" spellcheck="false" autocomplete="off" autocapitalize="off"></textarea></div><div class="sx-start" hidden></div><div class="sx-card" hidden></div><i class="sx-grip a" hidden></i><i class="sx-grip b" hidden></i></div><aside class="sx-side" hidden tabindex="-1"></aside></div>' +
      '<div class="sx-foot"><div class="sx-tabs" role="tablist"></div><button type="button" class="sx-sum" hidden></button><div class="sx-zoom"></div></div><div class="sx-snack" role="status" hidden></div><div class="sx-sr" aria-live="polite"></div>';
    host.appendChild(root); var $ = S.$ = function <E extends Element = HTMLElement>(s: string): E { return root.querySelector(s); }, cv = $("canvas"), ctx = (cv as HTMLCanvasElement).getContext("2d"), box = $(".sx-main"), sc = S.sc = $(".sx-scroll"), sizer = sc.firstChild, title = $(".sx-title"), ED = $(".sx-ed"), ta = S.ta = ED.lastChild!, FB = $(".sx-fbar"), fb = S.fb = FB.lastChild!, nameBox = $(".sx-name"), snackT: NodeJS.Timeout | number = 0;
    (title as HTMLInputElement).value = o.title || "";
    var snack = S.snack = function (text, name?, fn?) { var s = $(".sx-snack"); clearTimeout(snackT); s.innerHTML = "<span>" + esc(text) + "</span>" + (fn ? '<button type="button">' + esc(name!) + "</button>" : ""); s.hidden = false; if (fn) (s.lastChild as HTMLElement).onclick = function () { s.hidden = true; fn(); }; snackT = setTimeout(function () { s.hidden = true; }, 6000); };

    /* ================================================================ which sheet, and where its rows and columns are */
    S.sheets = function () { return K.sheets().filter(function (k: any) { return !B.recs[k].f.hide; }); }; S.sh = ""; S.f = function () { return B.recs[S.sh].f; }; S.L = function () { return K.lay(S.sh); };
    var geo: GeoState = null!, autoH = new Map(), fonts: Record<number, number> = {}, widths = new Map();
    S.dirty = function (hard?: any) { geo = null!; if (hard) autoH.clear(); S.draw(); };
    function fontOf(st: FontOfSt, z: number | undefined) { var px = Math.round((st.fs || 10) * 4 / 3 * z! * 100) / 100, fam: Lesson = ((st.ff && window.NoteFonts ? NoteFonts.of(st.ff) : null) as unknown as Lesson); if (fam && !fonts[fam.v]) { fonts[fam.v] = 1; NoteFonts.load(fam).then(function () { widths.clear(); S.dirty(true); }, function () {}); } return (st.i ? "italic " : "") + (st.b ? "700 " : "400 ") + px + "px " + (fam ? (fam as any).stack : S.font); } S.fontOf = fontOf;
    function wide(t: string, font: string) { var k = font + t, w = widths.get(k); if (w === undefined) { ctx!.font = font; w = ctx!.measureText(t).width; if (widths.size > 20000) widths.clear(); widths.set(k, w); } return w; }
    function lines(t: string, font: string, w: number) { /* wrapped to a width; a word that is too long is cut */
      var out: string[] = []; t.split("\n").forEach(function (p) { if (wide(p, font) <= w) return out.push(p); var cur = ""; p.split(/(\s+)/).forEach(function (x) { if (wide((cur + x).trimEnd(), font) <= w) { cur += x; return; } if (cur.trim()) out.push(cur.trimEnd()); cur = /^\s+$/.test(x) ? "" : x; while (cur && wide(cur, font) > w) { var n = cur.length; while (n > 1 && wide(cur.slice(0, n), font) > w) n--; out.push(cur.slice(0, n)); cur = cur.slice(n); } }); out.push(cur); }); return out;
    }
    function tall(r: number, x: StampedRecord, L: SheetLayout, W: (c: string) => number) { /* a row is as high as what is in it needs, until someone sets it */
      var h = S.RH, f: any = x.f; for (var n in f) { if (n[0] !== "v" || f[n] === "" || f[n] === null) continue; var c = L.ci[n.slice(1)]; if (c === undefined) continue; var st = K.look(S.sh, r, c); if (st.w !== 1 && !(st.fs > 12) && !(typeof f[n] === "string" && f[n].indexOf("\n") >= 0)) continue; var lh = (st.fs || 10) * 4 / 3 * 1.32, m = merges().at.get(r * 512 + c); if (m && m.r2 > m.r1) continue; var n1 = st.w === 1 || String(f[n]).indexOf("\n") >= 0 ? lines(K.shown(S.sh, r, c), fontOf(st, 1), st.w === 1 ? (m ? m.w || W(c as any) : W(c as any)) - 10 : 1e9).length : 1; h = Math.max(h, Math.ceil(n1 * lh + 6)); } return Math.min(h, 600);
    }
    function G() {
      if (geo) return geo; var L = S.L(), f = S.f(), i, nr = L.rows.length, nc = L.cols.length, Xs: any = new Float64Array(nc + 1), Ys = new Float64Array(nr + 1), H = K.filtered(S.sh); S.HW = Math.max(40, 16 + String(nr).length * 8);
      for (i = 0; i < nc; i++) { var c = L.cr[i]; Xs[i + 1] = Xs[i] + (c && c.f.hide ? 0 : (c && c.f.w) || S.CW); } var W = function (c: string) { return Xs[c + 1] - (Xs)[c]; }; K.begin(2500);
      for (i = 0; i < nr; i++) { var x = L.rr[i], h = S.RH; if (x) { if (x.f.hide) h = 0; else if (x.f.h) h = x.f.h; else { var id = L.rows[i], a = autoH.get(id); if (a === undefined) autoH.set(id, a = tall(i, x, L, W)); h = a; } } if (H.has(i)) h = 0; Ys[i + 1] = Ys[i] + h; }
      geo = { X: Xs, Y: Ys, nr: nr, nc: nc, fr: Math.min(f.fr || 0, nr - 1), fc: Math.min(f.fc || 0, nc - 1), W: Xs[nc], H: Ys[nr] }; geo.FW = Xs[geo.fc]; geo.FH = Ys[geo.fr]; if (geo.FW! * S.Z > box.clientWidth * 0.7) { geo.fc = 0; geo.FW = 0; } if (geo.FH * S.Z > box.clientHeight * 0.7) { geo.fr = 0; geo.FH = 0; } size(); return geo;
    } S.G = G;
    function size() { var z = S.Z; sizer.style.width = Math.ceil(S.HW + geo.W * z + 80) + "px"; sizer.style.height = Math.ceil(S.HH + geo.H * z + 60) + "px"; }
    function find(A: Float64Array<any>, v: number) { var lo = 0, hi = A.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (A[m + 1] <= v) lo = m + 1; else hi = m; } return Math.min(lo, A.length - 2); }
    var MG: MGState = { f: null, sh: "", at: new Map(), all: [] };
    function merges() { var f = S.f().mg || null; if (MG.f === f && MG.sh === S.sh && MG.l === S.L()) return MG; MG = { f: f, sh: S.sh, l: S.L(), at: new Map(), all: [] }; (f || []).forEach(function (t: any) { var R = K.range(t, S.sh); if (!R || (R.r1 === R.r2 && R.c1 === R.c2) || (R.r2 - R.r1 + 1) * (R.c2 - R.c1 + 1) > 20000) return; R.t = t; MG.all.push(R); for (var r = R.r1; r <= R.r2; r++) for (var c = R.c1; c <= R.c2; c++) MG.at.set(r * 512 + c, R); }); return MG; } S.merges = merges;
    S.mergeAt = function (r, c) { return merges().at.get(r * 512 + c) || null; };
    /** Where a range is on the screen, in the grid's own pixels: x, y, w, h (before anything is cut off). */
    S.box = function (r1, c1, r2, c2) { var g = G(), z = S.Z, sx = sc.scrollLeft, sy = sc.scrollTop, x = S.HW + g.X[c1] * z - (c1 < g.fc ? 0 : sx), y = S.HH + g.Y[r1] * z - (r1 < g.fr ? 0 : sy), x2 = S.HW + g.X[c2 + 1] * z - (c2 < g.fc ? 0 : sx), y2 = S.HH + g.Y[r2 + 1] * z - (r2 < g.fr ? 0 : sy); if (c1 < g.fc && c2 >= g.fc) x2 = Math.max(x2, S.HW + g.FW! * z); if (r1 < g.fr && r2 >= g.fr) y2 = Math.max(y2, S.HH + g.FH! * z); return { x: x, y: y, w: Math.max(0, x2 - x), h: Math.max(0, y2 - y) }; };
    S.hit = function (px, py) { var g = G(), z = S.Z, x = (px - S.HW) / z, y = (py - S.HH) / z; if (x > g.FW! || !g.fc) x += sc.scrollLeft / z; if (y > g.FH! || !g.fr) y += sc.scrollTop / z; return { r: find(g.Y, Math.max(0, y)), c: find(g.X, Math.max(0, x)), x: x, y: y, inR: y < g.H, inC: x < g.W }; };
    S.show = function (r, c, mid?: any) { var g = G(), z = S.Z, w = box.clientWidth - S.HW - g.FW! * z - 14, h = box.clientHeight - S.HH - g.FH! * z - 14; if (w < 20 || h < 20) return; if (c >= g.fc) { var x1 = (g.X[c] - g.FW!) * z, x2 = (g.X[c + 1] - g.FW!) * z; if (x1 < sc.scrollLeft || x2 - x1 > w) sc.scrollLeft = x1; else if (x2 > sc.scrollLeft + w) sc.scrollLeft = x2 - w; } if (r >= g.fr) { var y1 = (g.Y[r] - g.FH!) * z, y2 = (g.Y[r + 1] - g.FH!) * z; if (mid && (y1 < sc.scrollTop || y2 > sc.scrollTop + h)) sc.scrollTop = y1 - h / 3; else if (y1 < sc.scrollTop) sc.scrollTop = y1; else if (y2 > sc.scrollTop + h) sc.scrollTop = y2 - h; } };
    S.open = function (sh) { if (!B.recs[sh] || B.recs[sh].f.x) sh = S.sheets()[0]; if (!sh) { K.host.save(sh = X.id(8), "sheet", { n: "Sheet 1", pos: 1, rows: 500, cols: 26, x: 0 }); K.touch(); } if (S.sh && ui.at) ui.at[S.sh] = [S.sel.a[0], S.sel.a[1], Math.round(sc.scrollLeft), Math.round(sc.scrollTop)]; S.sh = ui.sh = sh; ui.at = ui.at || {}; var w = ui.at[sh] || [0, 0, 0, 0], l; geo = null!; autoH.clear(); l = G(); S.sel = one(Math.min(w[0], l.nr - 1), Math.min(w[1], l.nc - 1)); sc.scrollLeft = w[2]; sc.scrollTop = w[3]; S.keep(); S.tell("sheet"); S.picked(); S.draw(); };

    /* ================================================================ drawing */
    var C: Record<string, string> = {}, probe = document.createElement("i"), raf = 0; probe.className = "sx-probe"; root.appendChild(probe);
    function hex(v: string) { probe.style.color = v; var m = getComputedStyle(probe).color, a = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); a!.fillStyle = m; a!.fillRect(0, 0, 1, 1); var d = a!.getImageData(0, 0, 1, 1).data; return "#" + [d[0], d[1], d[2]].map(function (n) { return n.toString(16).padStart(2, "0"); }).join(""); }
    S.colors = function () { ["bg", "ink", "muted", "grid", "head", "headon", "acc", "onacc", "edge"].forEach(function (k) { C[k] = hex("var(--x-" + k + ")"); }); S.C = C; S.dark = lum(C.bg) < 0.2; S.font = getComputedStyle(root).getPropertyValue("--f-body").trim() || "Inter,system-ui,sans-serif"; widths.clear(); S.tell("colors"); S.draw(); };
    S.draw = function () { if (!raf && !dead) raf = requestAnimationFrame(function () { raf = 0; if (!dead) paint(); }); };
    /* a colour someone chose for words, or the one that can be read on the cell */
    function ink(c: string, fill: string) { if (c && c !== "#000000" && !(fill ? apart(c, fill) < 1.5 : apart(c, C.bg) < 1.5)) { for (var i = 0; !fill && S.dark && i < 8 && apart(c, C.bg) < 4.5; i++) c = "#" + [1, 3, 5].map(function (k) { var v = parseInt(c.slice(k, k + 2), 16); return Math.round(v + (255 - v) * 0.18).toString(16).padStart(2, "0"); }).join(""); return c; } return fill ? (lum(fill) > 0.32 ? "#16181d" : "#ffffff") : C.ink; } S.ink = ink;
    function rr(x: number, y: number, w: number, h: number, r: number) { ctx!.beginPath(); ctx!.roundRect(x, y, w, h, r); }
    function paint() {
      if (!S.sh || !B.recs[S.sh]) return; var d = Math.min(3, devicePixelRatio || 1), w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; if ((cv as HTMLInputElement).width !== Math.round(w * d) || (cv as HTMLInputElement).height !== Math.round(h * d)) { (cv as HTMLInputElement).width = Math.round(w * d); (cv as HTMLInputElement).height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px"; geo = null!; }
      var g = G(), z = S.Z, sx = sc.scrollLeft, sy = sc.scrollTop, HW = S.HW, HH = S.HH, fx = HW + g.FW! * z, fy = HH + g.FH! * z; ctx!.setTransform(d, 0, 0, d, 0, 0); ctx!.fillStyle = C.bg; ctx!.fillRect(0, 0, w, h); K.begin(2500);
      var ca = find(g.X, g.FW! + sx / z), cb = Math.min(g.nc - 1, find(g.X, g.FW! + (sx + w - fx) / z)), ra = find(g.Y, g.FH! + sy / z), rb = Math.min(g.nr - 1, find(g.Y, g.FH! + (sy + h - fy) / z)); S.view = { r1: ra, r2: rb, c1: ca, c2: cb };
      var P = [[ra, rb, ca, cb, fx, fy, w - fx, h - fy, HW - sx, HH - sy]]; if (g.fr) P.push([0, g.fr - 1, ca, cb, fx, HH, w - fx, fy - HH, HW - sx, HH]); if (g.fc) P.push([ra, rb, 0, g.fc - 1, HW, fy, fx - HW, h - fy, HW, HH - sy]); if (g.fr && g.fc) P.push([0, g.fr - 1, 0, g.fc - 1, HW, HH, fx - HW, fy - HH, HW, HH]);
      P.forEach(function (p) { ctx!.save(); ctx!.beginPath(); ctx!.rect(p[4], p[5], p[6], p[7]); ctx!.clip(); pane(p[0], p[1], p[2], p[3], p[8], p[9], g, z); marks(p[8], p[9], g, z); ctx!.restore(); });
      heads(g, z, w, h, sx, sy, ca, cb, ra, rb, fx, fy); if (K.end && Date.now() > K.end) setTimeout(S.draw, 50); place(); S.tell("paint");
    }
    function pane(ra: number, rb: number, ca: number, cb: number, ox: number, oy: number, g: GeoState, z: number) {
      var L = S.L(), M = merges(), grid = S.f().grid !== 0, r, c, x0 = ox + g.X[ca] * z, x1 = ox + g.X[cb + 1] * z, y0 = oy + g.Y[ra] * z, y1 = oy + g.Y[rb + 1] * z, line = function (v: number) { return Math.round(v) - 0.5; }, late = [], edges = [];
      if (grid) { ctx!.strokeStyle = C.grid; ctx!.lineWidth = 1; ctx!.beginPath(); for (c = ca; c <= cb; c++) if (g.X[c + 1] > g.X[c]) { var x = line(ox + g.X[c + 1] * z); ctx!.moveTo(x, y0); ctx!.lineTo(x, y1); } for (r = ra; r <= rb; r++) if (g.Y[r + 1] > g.Y[r]) { var y = line(oy + g.Y[r + 1] * z); ctx!.moveTo(x0, y); ctx!.lineTo(x1, y); } ctx!.stroke(); }
      var seen: Record<string, number> = {}, F = S.f().flt, FR = F && F.r ? K.range(F.r, S.sh) : null, all = S.showFx;
      for (r = ra; r <= rb; r++) {
        if (g.Y[r + 1] === g.Y[r]) continue; var c0 = ca; /* words that start further left can reach into view */ if (L.rr[r]) for (var q = ca - 1, n = 0; q >= 0 && n < 14; q--, n++) { var v0 = K.value(S.sh, r, q); if (v0 !== null && v0 !== "") { c0 = q; break; } }
        for (c = c0; c <= cb; c++) {
          if (g.X[c + 1] === g.X[c] && !M.at.size) continue; var m = M.at.get(r * 512 + c), mr = r, mc = c, W, H, X0 = Math.round(ox + g.X[c] * z), Y0 = Math.round(oy + g.Y[r] * z);
          if (m) { if (seen[m.t]) continue; seen[m.t] = 1; mr = m.r1; mc = m.c1; X0 = Math.round(ox + g.X[mc] * z); Y0 = Math.round(oy + g.Y[mr] * z); W = Math.round(ox + g.X[m.c2 + 1] * z) - X0; H = Math.round(oy + g.Y[m.r2 + 1] * z) - Y0; m.w = g.X[m.c2 + 1] - g.X[mc]; } else { W = Math.round(ox + g.X[c + 1] * z) - X0; H = Math.round(oy + g.Y[r + 1] * z) - Y0; } if (W < 1 || H < 1) continue;
          var own = K.look(S.sh, mr, mc), v = K.value(S.sh, mr, mc), cf = K.painted(S.sh, mr, mc), st = cf && cf.s ? Object.assign({}, own, cf.s) : own, fill = st.f || "";
          if (m) { ctx!.fillStyle = fill || C.bg; ctx!.fillRect(X0, Y0, W - (grid && !fill ? 1 : 0), H - (grid && !fill ? 1 : 0)); } else if (fill) { ctx!.fillStyle = fill; ctx!.fillRect(X0 - 1, Y0 - 1, W + 1, H + 1); }
          if (cf && cf.bar) { ctx!.fillStyle = cf.bar[1]; ctx!.globalAlpha = S.dark ? 0.45 : 0.4; ctx!.fillRect(X0 + 2, Y0 + 3, Math.max(0, (W - 5) * cf.bar[0]), H - 7); ctx!.globalAlpha = 1; }
          if (st.bt || st.br || st.bb || st.bl) edges.push([st, X0, Y0, W, H]); var fb = FR && mr === FR.r1 && mc >= FR.c1 && mc <= FR.c2;
          if (v !== null || st.dv || fb || K.note(S.sh, mr, mc)) late.push([mr, mc, X0, Y0, W, H, v, st, fill, fb, m]);
        }
      }
      late.forEach(function (a) { cell(a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], a[10], g, z, grid, all); });
      edges.forEach(function (e) { var s = e[0], x = e[1], y = e[2], w = e[3], h = e[4]; ([["bt", x - 1, y, x + w, y], ["bb", x - 1, y + h, x + w, y + h], ["bl", x, y - 1, x, y + h], ["br", x + w, y - 1, x + w, y + h]] as [string, number, number, any, any][]).forEach(function (b) { var t = s[b[0]]; if (!t || !t[0]) return; var k = t[0], lw = k === 2 ? 2 : k === 3 ? 3 : 1; ctx!.strokeStyle = t[1] && t[1] !== "#000000" ? t[1] : C.edge; ctx!.lineWidth = lw; ctx!.setLineDash(k === 4 ? [1.5, 2] : k === 5 ? [5, 3] : []); var o = b[1] === b[3] ? [-0.5, 0] : [0, -0.5]; ctx!.beginPath(); (k === 6 ? [-1, 1] : [0]).forEach(function (j) { var dx = o[0] ? o[0] + j : 0, dy = o[1] ? o[1] + j : 0; ctx!.moveTo(b[1] + dx, b[2] + dy); ctx!.lineTo(b[3] + dx, b[4] + dy); }); ctx!.stroke(); ctx!.setLineDash([]); }); });
    }
    function chev(x: number, y: number, s: number, c: string) { ctx!.strokeStyle = c; ctx!.lineWidth = 1.6; ctx!.lineCap = "round"; ctx!.lineJoin = "round"; ctx!.beginPath(); ctx!.moveTo(x - s, y - s / 2); ctx!.lineTo(x, y + s / 2); ctx!.lineTo(x + s, y - s / 2); ctx!.stroke(); ctx!.lineCap = "butt"; }
    S.optOf = function (dv, v: any) { var t = String(v).toLowerCase(); return ((dv.o || []) as any).filter(function (x: FormulaNode) { return x.v.toLowerCase() === t; })[0]; };
    function cell(r: number, c: number, x: number, y: number, w: number, h: number, v: any, st: { dv: any; fs: any; a: any; c: string; l: any; ind: any; w: number; va: string; u: any; k: any }, fill: string, fbtn: any, m: any, g: GeoState, z: number, grid: boolean, all: boolean) {
      var into: Folder = (({}) as Folder), raw = K.raw(S.sh, r, c), fxs = K.isFx(raw), t, dv = st.dv, pad = 5 * z, font = fontOf(st, z), px = (st.fs || 10) * 4 / 3 * z, col: string, al = st.a, right = fbtn ? 20 * z : 0; if (E && E.r === r && E.c === c && E.sh === S.sh && !E.bar) return;
      if (dv && dv.t === "check" && (v === true || (v) === false || v === null || (v) === "")) { var s = Math.min(16 * z, h - 4), bx = al === "l" ? x + pad : al === "r" ? x + w - pad - s : x + (w - s) / 2, by = y + (h - s) / 2; rr(bx, by, s, s, 4 * z); if (v === true) { ctx!.fillStyle = C.acc; ctx!.fill(); ctx!.strokeStyle = C.onacc; ctx!.lineWidth = 2 * z; ctx!.lineCap = ctx!.lineJoin = "round"; ctx!.beginPath(); ctx!.moveTo(bx + s * 0.26, by + s * 0.53); ctx!.lineTo(bx + s * 0.44, by + s * 0.7); ctx!.lineTo(bx + s * 0.76, by + s * 0.33); ctx!.stroke(); ctx!.lineCap = "butt"; } else { ctx!.strokeStyle = fill ? ink("", fill) : C.muted; ctx!.globalAlpha = 0.75; ctx!.lineWidth = 1.5; ctx!.stroke(); ctx!.globalAlpha = 1; } return more(); }
      if (v && v.spark) { ctx!.save(); ctx!.beginPath(); ctx!.rect(x, y, w, h); ctx!.clip(); S.spark && S.spark(ctx, v, x + 4 * z, y + 4 * z, w - 8 * z, h - 8 * z); ctx!.restore(); return more(); }
      t = all && fxs ? K.text(raw, S.sh) : X.show(v, all && fxs ? "" : K.nfAt(S.sh, r, c), into); if (all && fxs) al = "l"; col = into.c && !st.c ? into.c : ink(st.c, fill); if (st.l && !st.c) col = S.dark && !fill ? "#8ab8ff" : "#1a66d6"; if (X.isErr(v)) col = fill ? ink("", fill) : S.dark ? "#ff8a80" : "#c92a2a"; var isNum = typeof v === "number" && !(all && fxs); if (!al) al = isNum ? "r" : typeof v === "boolean" || X.isErr(v) ? "c" : "l";
      if (dv && dv.t === "list" && t) { var op = S.optOf(dv, t), oc = op && op.c, ph = Math.min(h - 4, px + 7 * z), py = y + (h - ph) / 2, pw = Math.min(w - 6 * z, wide(t, font) + 24 * z); rr(x + 3 * z, py, Math.max(10, pw), ph, ph / 2); if (oc) { ctx!.fillStyle = oc; ctx!.fill(); col = ink("", oc); } else { ctx!.fillStyle = fill ? ink("", fill) : C.ink; ctx!.globalAlpha = 0.09; ctx!.fill(); ctx!.globalAlpha = 1; } chev(x + 3 * z + Math.max(10, pw) - 9 * z, y + h / 2, 3 * z, col); text(t, x + 10 * z, x + 3 * z + pw - 15 * z, "l"); return more(); }
      if (dv && dv.t === "list") { ctx!.globalAlpha = 0.45; chev(x + w - 10 * z, y + h / 2, 3 * z, C.muted); ctx!.globalAlpha = 1; }
      if (!t) return more(); var ind = (st.ind || 0) * 12 * z, a = x + pad + (al === "l" ? ind : 0), b = x + w - pad - right - (al === "r" ? ind : 0);
      if (st.w === 1 || t.indexOf("\n") >= 0) { var ls = lines(t, font, st.w === 1 ? b - a : 1e9), lh = px * 1.32, th = ls.length * lh, top = st.va === "t" ? y + 3 * z : st.va === "m" ? y + (h - th) / 2 : y + h - th - 3 * z; if (th > h - 4) top = y + 3 * z; ctx!.save(); ctx!.beginPath(); ctx!.rect(x, y, w - 1, h - 1); ctx!.clip(); ls.forEach(function (l, i) { var ly = top + i * lh; if (ly < y + h) text(l, a, b, al, ly + lh / 2, true); }); ctx!.restore(); return more(); }
      if (isNum || X.isErr(v)) { if (wide(t, font) > b - a + 2) { if (isNum && !K.nfAt(S.sh, r, c)) { var p = 10, u = t; while (p > 0 && wide(u = String(+v.toPrecision(p)), font) > b - a + 2) p--; t = p && !/e/.test(u) ? u : ""; } else t = ""; if (!t) { var n = Math.max(1, Math.floor((b - a) / wide("#", font))); t = "#".repeat(Math.min(n, 60)); } } text(t, a, b, al); return more(); }
      /* words run over the empty cells beside them */
      var tw = wide(t, font), lo = a, hi = b; if (!m && st.w !== 2 && tw > b - a && !fbtn) { var need = tw - (b - a), i, X1 = x + w, Xl = x; if (al !== "r") for (i = c + 1; i < g.nc && X1 - b < (al === "c" ? need / 2 : need) + pad && free(r, i); i++) X1 += (g.X[i + 1] - g.X[i]) * z; if (al !== "l") for (i = c - 1; i >= 0 && a - Xl < (al === "c" ? need / 2 : need) + pad && free(r, i); i--) Xl -= (g.X[i + 1] - g.X[i]) * z; if (grid && !fill && (X1 > x + w || Xl < x)) { ctx!.fillStyle = C.bg; var tx = al === "r" ? b - tw : al === "c" ? (a + b - tw) / 2 : a; for (i = Math.max(0, c - 14); i < g.nc && i < c + 40; i++) { var gx = Math.round(x + (g.X[i + 1] - g.X[c]) * z) - 1; if (gx > X1) break; if (gx >= tx && gx <= tx + tw && gx < X1 - 2 && gx > Xl) ctx!.fillRect(gx, y, 1, h - 1); } } hi = X1 - 3; lo = Xl + 3; ctx!.save(); ctx!.beginPath(); ctx!.rect(lo, y, hi - lo, h); ctx!.clip(); text(t, a, b, al, 0, true); ctx!.restore(); return more(); }
      text(t, a, b, al); return more();
      function text(s: string, a: number, b: number, al: string, my?: number, open?: boolean) { ctx!.font = font; ctx!.fillStyle = col; ctx!.textBaseline = "middle"; var tw = wide(s, font), cut = !open && tw > b - a + 1, tx = cut ? (al === "r" ? b - tw : a) : al === "r" ? b - tw : al === "c" ? (a + b - tw) / 2 : a, ty = my || (st.va === "t" ? y + px * 0.66 + 3 * z : st.va === "m" ? y + h / 2 : Math.max(y + h / 2, y + h - px * 0.66 - 3.5 * z)); if (!my && !st.va && h <= 32 * z) ty = y + h / 2; ty += 0.5; if (cut) { ctx!.save(); ctx!.beginPath(); ctx!.rect(a - 2, y, b - a + 4, h); ctx!.clip(); } ctx!.fillText(s, tx, ty); if (st.u || st.k || (st.l && !st.u)) { ctx!.strokeStyle = col; ctx!.lineWidth = Math.max(1, px / 14); if (st.u || st.l) { ctx!.beginPath(); ctx!.moveTo(tx, Math.round(ty + px * 0.46) + 0.5); ctx!.lineTo(tx + tw, Math.round(ty + px * 0.46) + 0.5); ctx!.stroke(); } if (st.k) { ctx!.beginPath(); ctx!.moveTo(tx, ty); ctx!.lineTo(tx + tw, ty); ctx!.stroke(); } } if (cut) ctx!.restore(); }
      function more() { if (fbtn) { var on = S.f().flt.by && S.f().flt.by[S.L().cols[c]], q = 16 * z, bx = x + w - q - 3, by = y + (h - q) / 2; rr(bx, by, q, q, 4 * z); ctx!.fillStyle = on ? C.acc : C.bg; ctx!.fill(); if (!on) { ctx!.strokeStyle = C.grid; ctx!.lineWidth = 1; ctx!.stroke(); } chev(bx + q / 2, by + q / 2, 3 * z, on ? C.onacc : C.muted); } if (K.note(S.sh, r, c)) { ctx!.fillStyle = "#ffb020"; ctx!.beginPath(); ctx!.moveTo(x + w - 8 * z, y); ctx!.lineTo(x + w - 1, y); ctx!.lineTo(x + w - 1, y + 7 * z); ctx!.fill(); } if (dv && dv.t !== "check" && v !== null && !S.allowed(dv, v, r, c)) { ctx!.fillStyle = "#e03131"; ctx!.beginPath(); ctx!.moveTo(x, y); ctx!.lineTo(x + 7 * z, y); ctx!.lineTo(x, y + 7 * z); ctx!.fill(); } }
    }
    function free(r: number, c: number) { if (merges().at.has(r * 512 + c)) return false; if (E && E.r === r && E.c === c && E.sh === S.sh) return false; var v = K.value(S.sh, r, c); if (v !== null && v !== "") return false; var s = K.look(S.sh, r, c); return !(s.dv || s.f); }
    function rect(R: CellArea, ox: number, oy: number, g: GeoState, z: number) { return [Math.round(ox + g.X[R.c1] * z), Math.round(oy + g.Y[R.r1] * z), Math.round((g.X[Math.min(R.c2, g.nc - 1) + 1] - g.X[R.c1]) * z), Math.round((g.Y[Math.min(R.r2, g.nr - 1) + 1] - g.Y[R.r1]) * z)]; }
    /* what is picked, what is being copied, where others are, and the cells a formula points at */
    function marks(ox: number, oy: number, g: GeoState, z: number) {
      var i, q, act = S.around(S.sel.a[0], S.sel.a[1]); S.sel.R.forEach(function (R) { q = rect(R, ox, oy, g, z); if (R.r1 === act.r1 && R.r2 === act.r2 && R.c1 === act.c1 && R.c2 === act.c2) return; ctx!.fillStyle = C.acc; ctx!.globalAlpha = 0.11; ctx!.fillRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.globalAlpha = 1; ctx!.strokeStyle = C.acc; ctx!.lineWidth = 1; ctx!.strokeRect(q[0] - 0.5, q[1] - 0.5, q[2], q[3]); });
      people.forEach(function (p) { if (!p.at || p.at.length < 3 || S.num(S.sh) !== p.at[0]) return; var R = { r1: p.at[1], c1: p.at[2], r2: p.at[1], c2: p.at[2] }; if (R.r1 >= g.nr || R.c1 >= g.nc) return; R = S.around(R.r1, R.c1); q = rect(R, ox, oy, g, z); ctx!.strokeStyle = p.color; ctx!.lineWidth = 2; ctx!.strokeRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.font = "600 11px " + S.font; var n = String(p.name).slice(0, 24), w = ctx!.measureText(n).width + 10; ctx!.fillStyle = p.color; var up = q[1] - 16 > S.HH; ctx!.fillRect(q[0] - 1, up ? q[1] - 16 : q[1] + q[3], w, 16); ctx!.fillStyle = "#fff"; ctx!.textBaseline = "middle"; ctx!.fillText(n, q[0] + 4, (up ? q[1] - 8 : q[1] + q[3] + 8)); });
      if (S.clip && S.clip.sh === S.sh && S.clip.live) S.clip.R.forEach(function (R) { q = rect(R, ox, oy, g, z); ctx!.strokeStyle = C.acc; ctx!.lineWidth = 1.5; ctx!.setLineDash([5, 3]); ctx!.strokeRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.setLineDash([]); });
      if (S.found) S.found.forEach(function (f: any[], j: any) { if (f[0] !== S.sh) return; q = rect({ r1: f[1], c1: f[2] as number, r2: f[1] as number, c2: f[2] as number }, ox, oy, g, z); ctx!.fillStyle = "#ffc24a"; ctx!.globalAlpha = j === S.foundAt ? 0.5 : 0.25; ctx!.fillRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.globalAlpha = 1; });
      if (E && E.refs) E.refs.forEach(function (f: any) { if (f.R.sh !== S.sh) return; q = rect(f.R, ox, oy, g, z); ctx!.fillStyle = f.c; ctx!.globalAlpha = 0.1; ctx!.fillRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.globalAlpha = 1; ctx!.strokeStyle = f.c; ctx!.lineWidth = 2; ctx!.strokeRect(q[0], q[1], q[2] - 1, q[3] - 1); });
      if (S.hint) { q = rect(S.hint, ox, oy, g, z); ctx!.strokeStyle = C.muted; ctx!.lineWidth = 1.5; ctx!.setLineDash([4, 3]); ctx!.strokeRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.setLineDash([]); }
      if (E && E.sh === S.sh && !E.bar) return; q = rect(act, ox, oy, g, z); ctx!.strokeStyle = C.bg; ctx!.lineWidth = 4; ctx!.strokeRect(q[0], q[1], q[2] - 1, q[3] - 1); ctx!.strokeStyle = C.acc; ctx!.lineWidth = 2; ctx!.strokeRect(q[0], q[1], q[2] - 1, q[3] - 1);
      if (B.edit && !E && !TOUCH.matches && S.sel.R.length === 1) { q = rect(S.cur(), ox, oy, g, z); var x = q[0] + q[2] - 1, y = q[1] + q[3] - 1; ctx!.fillStyle = C.bg; ctx!.fillRect(x - 5, y - 5, 10, 10); ctx!.fillStyle = C.acc; ctx!.fillRect(x - 3.5, y - 3.5, 7, 7); }
    }
    function heads(g: GeoState, z: number, w: number, h: number, sx: number, sy: number, ca: number, cb: number, ra: number, rb: number, fx: number, fy: number) {
      var HW = S.HW, HH = S.HH, L = S.L(), on = function (k: number, i: number) { return S.sel.R.some(function (R) { return k ? i >= R.c1 && i <= R.c2 : i >= R.r1 && i <= R.r2; }); }, full = function (k: number, i: number) { return S.sel.R.some(function (R) { return k ? R.r1 === 0 && R.r2 === g.nr - 1 && i >= R.c1 && i <= R.c2 : R.c1 === 0 && R.c2 === g.nc - 1 && i >= R.r1 && i <= R.r2; }); };
      ctx!.fillStyle = C.head; ctx!.fillRect(0, 0, w, HH); ctx!.fillRect(0, 0, HW, h); ctx!.textBaseline = "middle"; ctx!.textAlign = "center";
      var col = function (c: number, ox: number) { var x = Math.round(ox + g.X[c] * z), x2 = Math.round(ox + g.X[c + 1] * z); if (x2 <= x) return; var f = full(1, c), n = on(1, c); if (f || n) { ctx!.fillStyle = f ? C.acc : C.headon; ctx!.fillRect(x, 0, x2 - x, HH); } ctx!.fillStyle = f ? C.onacc : n ? C.ink : C.muted; ctx!.font = (n ? "600 " : "500 ") + "12px " + S.font; if (x2 - x > 9) ctx!.fillText(X.colName(c), (x + x2) / 2, HH / 2 + 0.5); ctx!.fillStyle = C.grid; ctx!.fillRect(x2 - 1, 0, 1, HH); if (c + 1 < g.nc && g.X[c + 2] === g.X[c + 1]) tri(x2, 0); }, row = function (r: number, oy: number) { var y = Math.round(oy + g.Y[r] * z), y2 = Math.round(oy + g.Y[r + 1] * z); if (y2 <= y) return; var f = full(0, r), n = on(0, r); if (f || n) { ctx!.fillStyle = f ? C.acc : C.headon; ctx!.fillRect(0, y, HW, y2 - y); } ctx!.fillStyle = f ? C.onacc : n ? C.ink : C.muted; ctx!.font = (n ? "600 " : "500 ") + "12px " + S.font; if (y2 - y > 9) ctx!.fillText(r + 1, HW / 2, (y + y2) / 2 + 0.5); ctx!.fillStyle = C.grid; ctx!.fillRect(0, y2 - 1, HW, 1); if (r + 1 < g.nr && g.Y[r + 2] === g.Y[r + 1] && !K.filtered(S.sh).has(r + 1)) tri(0, y2); };
      function tri(x: number, y: number) { ctx!.fillStyle = C.acc; if (x) ctx!.fillRect(x - 3, 3, 4, HH - 6); else ctx!.fillRect(3, y - 3, HW - 6, 4); } /* something is hidden here */
      var i; ctx!.save(); ctx!.beginPath(); ctx!.rect(fx, 0, w, HH); ctx!.clip(); for (i = ca; i <= cb; i++) col(i, HW - sx); ctx!.restore(); for (i = 0; i < g.fc; i++) col(i, HW); ctx!.save(); ctx!.beginPath(); ctx!.rect(0, fy, HW, h); ctx!.clip(); for (i = ra; i <= rb; i++) row(i, HH - sy); ctx!.restore(); for (i = 0; i < g.fr; i++) row(i, HH);
      ctx!.fillStyle = C.head; ctx!.fillRect(0, 0, HW, HH); ctx!.fillStyle = C.grid; ctx!.fillRect(0, HH - 1, w, 1); ctx!.fillRect(HW - 1, 0, 1, h); ctx!.fillStyle = C.muted; ctx!.globalAlpha = 0.45; ctx!.beginPath(); ctx!.moveTo(HW - 5, HH - 15); ctx!.lineTo(HW - 5, HH - 5); ctx!.lineTo(HW - 15, HH - 5); ctx!.fill(); ctx!.globalAlpha = 1; ctx!.textAlign = "left";
      if (g.fc) { ctx!.fillStyle = C.muted; ctx!.globalAlpha = 0.5; ctx!.fillRect(fx - 1, 0, 2, h); ctx!.globalAlpha = 1; } if (g.fr) { ctx!.fillStyle = C.muted; ctx!.globalAlpha = 0.5; ctx!.fillRect(0, fy - 1, w, 2); ctx!.globalAlpha = 1; }
      if (S.move) { ctx!.fillStyle = C.acc; if (S.move.k === "c") ctx!.fillRect(HW - (S.move.at < g.fc ? 0 : sx) + g.X[S.move.at] * z - 2, 0, 3, h); else ctx!.fillRect(0, HH - (S.move.at < g.fr ? 0 : sy) + g.Y[S.move.at] * z - 2, w, 3); }
    }

    /* ================================================================ what is picked */
    function one(r: number, c: number) { return { a: [r, c], h: [r, c], R: [S.around ? S.around(r, c) : { r1: r, c1: c, r2: r, c2: c }] }; }
    S.around = function (r, c) { var m = S.mergeAt(r, c); return m ? { r1: m.r1, c1: m.c1, r2: m.r2, c2: m.c2 } : { r1: r, c1: c, r2: r, c2: c }; };
    S.sel = { a: [0, 0], h: [0, 0], R: [{ r1: 0, c1: 0, r2: 0, c2: 0 }] }; S.cur = function () { return S.sel.R[S.sel.R.length - 1]; };
    /* a range grows until it cuts through no merged cell */
    function grow(R: CellArea) { var M = merges().all, on = true; while (on && M.length) { on = false; M.forEach(function (m) { if (m.r1 > R.r2 || m.r2 < R.r1 || m.c1 > R.c2 || m.c2 < R.c1) return; if (m.r1 < R.r1 || m.r2 > R.r2 || m.c1 < R.c1 || m.c2 > R.c2) { R = { r1: Math.min(R.r1, m.r1), c1: Math.min(R.c1, m.c1), r2: Math.max(R.r2, m.r2), c2: Math.max(R.c2, m.c2) }; on = true; } }); } return R; }
    S.pick = function (r, c, quiet?: any) { var g = G(); r = Math.max(0, Math.min(g.nr - 1, r)); c = Math.max(0, Math.min(g.nc - 1, c)); var m = S.mergeAt(r, c); if (m) { r = m.r1; c = m.c1; } S.sel = one(r, c); if (!quiet) S.show(r, c); S.picked(); };
    S.pickR = function (R, add?: any, keepA?: any) { if (add) S.sel.R.push(R); else S.sel.R = [R]; if (!keepA) S.sel.a = [R.r1, R.c1]; S.sel.h = [R.r2, R.c2]; S.picked(); };
    S.stretch = function (r, c) { var a = S.sel.a; S.sel.h = [r, c]; S.sel.R[S.sel.R.length - 1] = grow({ r1: Math.min(a[0], r), c1: Math.min(a[1], c), r2: Math.max(a[0], r), c2: Math.max(a[1], c) }); S.picked(); };
    /* the part of a range where something can be: whole rows and columns go on for ever */
    S.real = function (R, looks?: any) { var u = K.used(S.sh, looks); return { r1: R.r1, c1: R.c1, r2: Math.min(R.r2, Math.max(R.r1, u.r)), c2: Math.min(R.c2, Math.max(R.c1, u.c)) }; };
    S.isAll = function (k, R) { var g = G(); return k === "c" ? R.r1 === 0 && R.r2 === g.nr - 1 : R.c1 === 0 && R.c2 === g.nc - 1; };
    S.each = function (fn, looks: any) { var done: any = S.sel.R.length > 1 ? {} : null; S.sel.R.forEach(function (R) { var q = S.real(R, looks); for (var r = q.r1; r <= q.r2; r++) for (var c = q.c1; c <= q.c2; c++) { if (done) { var k = r * 512 + c; if (done[k]) continue; (done as Record<string, any>)[k] = 1; } fn(r, c); } }); };
    S.num = function (sh: any) { return K.sheets().indexOf(sh) + 1; };
    var pt: NodeJS.Timeout | number = 0; S.picked = function () { clearTimeout(pt); if (!E) { var a = S.sel.a; (fb as HTMLInputElement).value = K.edit(S.sh, a[0], a[1]); tint(FB); bar(); } name(); pt = setTimeout(function () { S.tell("sel"); if (o.at) o.at(S.at()); }, 60); S.draw(); };
    function name() { if (document.activeElement === nameBox) return; var R = S.cur(), a = S.sel.a, m = S.mergeAt(a[0], a[1]); (nameBox as HTMLInputElement).value = (R.r1 === R.r2 && R.c1 === R.c2) || (m && m.r1 === R.r1 && m.r2 === R.r2 && m.c1 === R.c1 && m.c2 === R.c2) ? X.colName(a[1]) + (a[0] + 1) : S.a1(R); }
    S.at = function () { return [S.num(S.sh), S.sel.a[0], S.sel.a[1]]; }; S.find1 = function (q: any) { var R = K.find(q, S.sh); if (R) S.goto(R.sh, R); };
    S.a1 = function (R, full?: any) { if (full) return K.a1(Object.assign({ sh: S.sh }, R), ""); return S.isAll("c", R) && !S.isAll("r", R) ? X.colName(R.c1) + ":" + X.colName(R.c2) : S.isAll("r", R) && !S.isAll("c", R) ? (R.r1 + 1) + ":" + (R.r2 + 1) : K.a1(Object.assign({ sh: S.sh }, R), S.sh); };
    S.token = function (R, sh) { var L = K.lay(S.sh), p = sh && sh !== S.sh ? S.sh + "!" : ""; if (S.isAll("c", R) && !S.isAll("r", R)) return "`" + p + L.cols[R.c1] + ",:" + L.cols[R.c2] + ",`"; if (S.isAll("r", R) && !S.isAll("c", R)) return "`" + p + "," + L.rows[R.r1] + ":," + L.rows[R.r2] + "`"; return K.token(Object.assign({ sh: S.sh }, R), sh || S.sh); };
    S.goto = function (sh, R) { if (sh !== S.sh) S.open(sh); S.sel = { a: [R.r1, R.c1], h: [R.r2, R.c2], R: [{ r1: R.r1, c1: R.c1, r2: R.r2, c2: R.c2 }] }; S.show(R.r1, R.c1, true); S.picked(); };
    /* the block of cells around one */
    S.region = function (r: any, c: any) { var g = G(), R = { r1: r, c1: c, r2: r, c2: c }, on = true, has = function (r1: number, c1: number, r2: number, c2: number) { for (var i = r1; i <= r2; i++) for (var j = c1; j <= c2; j++) { if (i < 0 || j < 0 || i >= g.nr || j >= g.nc) continue; var v = K.value(S.sh, i, j); if (v !== null && v !== "") return true; } return false; }; while (on) { on = false; if (R.r1 > 0 && has(R.r1 - 1, R.c1, R.r1 - 1, R.c2)) { R.r1--; on = true; } if (R.r2 < g.nr - 1 && has(R.r2 + 1, R.c1, R.r2 + 1, R.c2)) { R.r2++; on = true; } if (R.c1 > 0 && has(R.r1, R.c1 - 1, R.r2, R.c1 - 1)) { R.c1--; on = true; } if (R.c2 < g.nc - 1 && has(R.r1, R.c2 + 1, R.r2, R.c2 + 1)) { R.c2++; on = true; } } return R; };
    /* what a tool works on: what is picked, or the block around it */
    S.table = function () { var R = S.cur(); return R.r1 === R.r2 && R.c1 === R.c2 || S.mergeAt(R.r1, R.c1) && S.sel.R.length === 1 && S.mergeAt(R.r1, R.c1).r2 === R.r2 && S.mergeAt(R.r1, R.c1).c2 === R.c2 ? S.region(R.r1, R.c1) : S.real(R); };

    /* ================================================================ changing it, and back */
    /** Everything fn changes is one step back. */
    S.act = function (fn, quiet?: any) { if (!B.edit) return; var mine = !batch, was = { sh: S.sh, sel: JSON.parse(JSON.stringify(S.sel)) }; if (mine) batch = []; try { fn(); } finally { if (mine) { var b = batch; batch = null!; if (b.length) { UN.push({ ch: b, at: was }); if (UN.length > 200) UN.shift(); RE = []; S.changed(b); } else if (!quiet) S.draw(); } } };
    var EMPTY: any = { v: "", s: null, n: "", h: null, w: null, hide: 0, x: 0, c: "", fr: 0, fc: 0, grid: 1, flt: null, cf: [], mg: [], min: null, max: null };
    function gone(id: string, k: string, n: string) { if (k === "row" && n !== "s" && /^[vsn][a-z0-9]+$/.test(n) && n !== "hide") return n[0] === "s" ? null : ""; if (n === "pos") { var m = /^\d+$/.exec(id.slice(9)); return m && (k === "row" || k === "col") ? +m[0] : 0; } return n in EMPTY ? EMPTY[n] : ""; } S.gone = gone;
    function back(step: { ch: any[][]; at: { sh: string; sel: any } }, dir: number) { var L = dir ? step.ch : step.ch.slice().reverse(); L.forEach(function (c) { var f: any = {} as { x: number }; if (!dir && c[4] && (c[1] === "chart" || c[1] === "sheet" || c[1] === "name" || ((c[1] === "row" || c[1] === "col") && !/^\d+$/.test(c[0].slice(9))))) f.x = Date.now(); else Object.keys(c[2]).forEach(function (n) { var v = dir ? c[3][n] : c[2][n]; f[n] = v === undefined ? gone(c[0], c[1], n) : v; }); if (dir && c[4] && !("x" in f)) f.x = 0; B.set(c[0], c[1], f); K.touch(c[0], f); }); if (step.at.sh !== S.sh && B.recs[step.at.sh] && !B.recs[step.at.sh].f.x) S.open(step.at.sh); K.touch(); S.dirty(true); var g = G(); if (step.at.sel.a[0] < g.nr && step.at.sel.a[1] < g.nc) { S.sel = JSON.parse(JSON.stringify(step.at.sel)); S.sel.R.forEach(function (R) { R.r2 = Math.min(R.r2, g.nr - 1); R.c2 = Math.min(R.c2, g.nc - 1); }); S.show(S.sel.a[0], S.sel.a[1]); } S.changed(step.ch, true); S.picked(); }
    S.undo = function () { if (E) return document.execCommand("undo"); var s = UN.pop(); if (!s) return; RE.push(s); back(s, 0); }; S.redo = function () { if (E) return document.execCommand("redo"); var s = RE.pop(); if (!s) return; UN.push(s); back(s, 1); }; S.can = function () { return [UN.length, RE.length]; };
    var ht: number | NodeJS.Timeout = 0, said = !!K.html(); S.words = function () { clearTimeout(ht); ht = 0; if (!o.onHtml || dead) return; var h = K.html() || (Object.keys(B.recs).length > 1 ? "<table><tbody><tr><td><br></td></tr></tbody></table>" : ""); said = !!h; o.onHtml(h); }; /* colours or a chart alone are something too: the app drops empty notes */
    S.changed = function (ch) { ch.forEach(function (c) { if (c[1] === "row") autoH.delete(c[0].slice(9)); }); if (ch.some(function (c) { return c[1] !== "row" || Object.keys(c[3]).some(function (n) { return n === "h" || n === "hide" || n === "pos" || n === "x" || n === "s"; }); })) autoH.clear(); S.dirty(); if (S.sel && geo === null) { var g = G(), a = S.sel.a; if (a[0] >= g.nr || a[1] >= g.nc) S.pick(Math.min(a[0], g.nr - 1), Math.min(a[1], g.nc - 1)); } S.tell("change", ch); if (!E) S.picked(); if (o.onHtml && !ht) ht = setTimeout(S.words, said ? 2500 : 60); };
    B.on = function (what: string, hit: any) { if (dead) return; if (what === "recs") { var ids = Object.keys(hit); if (ids.length > 300) K.touch(); else ids.forEach(function (id) { K.touch(id, hit[id]); }); if (S.sh && (!B.recs[S.sh] || B.recs[S.sh].f.x)) { S.sh = ""; if (E) close(); S.open(S.sheets()[0]); S.tell("sheet"); } S.changed(ids.map(function (id) { return [id, B.recs[id].k, {}, hit[id]]; })); } if (what === "gone" && o.gone) o.gone(); if (what === "edit") { root.classList.toggle("sx-ro", !B.edit); S.tell("edit"); S.draw(); } if (what === "state") S.tell("state", B.state); };
    /** Puts many cells in at once: [r, c, { v, s, n }] of a sheet. */
    S.write = function (list, sh?: any) { sh = sh || S.sh; var L = K.lay(sh), by: Record<string, Record<string, any>> = {}; list.forEach(function (x) { var r = L.rows[x[0] as string], c = L.cols[x[1] as string]; if (r === undefined || c === undefined) return; var f = by[r] || (by[r] = {}); Object.keys(x[2]).forEach(function (k) { f[k + c] = (x[2] as any)[k]; }); }); Object.keys(by).forEach(function (r) { K.put(sh + "r" + r, "row", by[r]); }); };
    /** Rows and columns enough for a cell there. */
    S.room = function (r, c, sh?: any) { sh = sh || S.sh; var L = K.lay(sh); if (r >= L.rows.length) K.insert(sh, "r", L.rows.length, Math.min(X.MAX_ROWS, Math.max(r + 1, L.rows.length + (r - L.rows.length > 50 ? 0 : 100))) - L.rows.length); if (c >= L.cols.length) K.insert(sh, "c", L.cols.length, c + 1 - L.cols.length); geo = null!; };
    function trim(s: Record<string, any>) { var o: Record<string, any> = {}, any = false; Object.keys(s).forEach(function (k) { var v = s[k]; if (v === null || v === undefined || v === "" || v === 0 && k !== "w" || (k === "w" && !v)) return; o[k] = v; any = true; }); return any ? o : null; } S.trim = trim;
    /** Changes how what is picked looks. A key with null goes back to nothing. */
    S.style = function (p) { S.act(function () { S.sel.R.forEach(function (R) { var g = G(), L = S.L(), r, c, k = S.isAll("c", R) ? "c" : S.isAll("r", R) ? "r" : "", list = []; if (k) for (r = k === "c" ? R.c1 : R.r1; r <= (k === "c" ? R.c2 : R.r2); r++) { var id = S.sh + k + (k === "c" ? L.cols[r] : L.rows[r]), rec = B.recs[id]; K.put(id, k === "c" ? "col" : "row", { s: trim(Object.assign({}, rec && rec.f.s, p)) }); } var q = k ? { r1: 0, r2: Math.min(L.last, g.nr - 1), c1: 0, c2: g.nc - 1 } : R; if (k === "c") { q.c1 = R.c1; q.c2 = R.c2; } if (k === "r") { q.r1 = R.r1; q.r2 = Math.min(R.r2, L.last); }
      for (r = q.r1; r <= q.r2; r++) { var x = L.rr[r]; if (k && !x) continue; for (c = q.c1; c <= q.c2; c++) { var own = x && x.f["s" + L.cols[c]]; if (k && !own) { if (k !== "c" || !(x && x.f.s)) continue; } var base = L.cr[c] && L.cr[c].f.s, n = Object.assign({}, own); Object.keys(p).forEach(function (a) { var under = (x && x.f.s && x.f.s[a]) || (base && base[a]); if (k) { delete n[a]; if (under && k === "c" && x.f.s && x.f.s[a] !== undefined) n[a] = (p as any)[a]; } else if ((p as any)[a] === null && !under) delete n[a]; else n[a] = (p as any)[a] === null ? (typeof under === "string" ? "" : 0) : (p as any)[a]; }); list.push([r, c, { s: Object.keys(n).length ? n : null }]); } } S.write(list); }); }); };
    S.look = function () { return K.look(S.sh, S.sel.a[0], S.sel.a[1]); };
    S.clear = function (what) { S.act(function () { var list: any[][] = []; S.each(function (r: any, c: any) { var f: any = {} as MathNode, d = K.look(S.sh, r, c).dv; if (what !== "s") f.v = d && d.t === "check" ? false : ""; if (what === "s" || what === "all") f.s = null; if (what === "n" || what === "all") f.n = ""; if (what === "n") delete f.v; list.push([r, c, f]); }, what !== "v"); S.write(list); if (what === "s" || what === "all") S.sel.R.forEach(function (R) { var L = S.L(), i; if (S.isAll("c", R)) for (i = R.c1; i <= R.c2; i++) if (L.cr[i] && L.cr[i].f.s) K.put(S.sh + "c" + L.cols[i], "col", { s: null }); if (S.isAll("r", R)) for (i = R.r1; i <= R.r2; i++) if (L.rr[i] && L.rr[i].f.s) K.put(S.sh + "r" + L.rows[i], "row", { s: null }); }); }); };

    /* what may be typed in a cell */
    S.allowed = function (dv, v, r: any, c: any) { if (v === null || v === "" || !dv) return true; if (dv.t === "check") return typeof v === "boolean"; if (dv.t === "list") { if (dv.r) { var R = K.range(dv.r, S.sh), hit = false; if (R) K.each(R, function (x: string | number) { if (x !== null && X.show(x).toLowerCase() === X.show(v).toLowerCase()) hit = true; }); return hit; } return !!S.optOf(dv, X.show(v)); } if ((dv.t === "num" || dv.t === "date") && typeof v !== "number") return false; if (!dv.op) return true; try { return !!K.rule(dv)(v, S.sh, r, c, null); } catch (e) { return true; } };
    S.options = function (dv) { if (!dv.r) return dv.o || []; var out: { v: any }[] = [], R = K.range(dv.r, S.sh), seen: Record<string, number> = {}; if (R) K.each(R, function (x: string | number) { var t = X.show(x); if (t && !seen[t]) { seen[t] = 1; out.push({ v: t }); } }); return out.slice(0, 500); };
    /** Puts what someone typed in a cell. false when the cell doesn't take it. */
    S.type = function (sh, r, c, text) {
      var i = X.input(text), was = K.look(sh, r, c), f: { v: any; s: Record<string, any> } = {} as { v: any; s: {  } }, v = i.fx ? K.stored(fix(i.v), sh) : i.v; if (was.nf === "@" && !i.fx) v = text; if (i.fx) { var t = X.parse(v); if (t.bad && !/^needs \)/.test(t.bad)) { snack("This formula " + (t.bad === "isn\u2019t finished" || /^can|^needs|^has|^is/.test(t.bad) ? t.bad : "has a mistake") + "."); return false; } }
      if (was.nf && X.nfKind(was.nf) === "percent" && typeof v === "number" && !/%/.test(text)) v = +(v / 100).toPrecision(15); if (was.dv && !i.fx && !S.allowed(was.dv, v, r, c)) { var dn = was.dv.t === "list" && (S.options(was.dv) as any).filter(function (x: FormulaNode) { return x.v.toLowerCase() === String(text).trim().toLowerCase(); })[0]; if (dn) v = dn.v; else if (was.dv.no) { snack(was.dv.say || (was.dv.t === "list" ? "Choose one from the list." : was.dv.t === "date" ? "This cell takes a date." : was.dv.t === "num" ? "This cell takes a number that fits." : "This doesn\u2019t fit here.")); return false; } }
      f.v = v; if (i.nf && !was.nf) f.s = Object.assign({}, own(sh, r, c), { nf: i.nf }); if (typeof v === "string" && /^(https?:\/\/|www\.)\S+\.\S+$/i.test(v) && !was.l) f.s = Object.assign({}, own(sh, r, c), { l: /^http/i.test(v) ? v : "https://" + v }); else if (was.l && v === "") { f.s = Object.assign({}, own(sh, r, c)); delete f.s.l; f.s = trim(f.s)!; }
      S.act(function () { S.write([[r, c, f]], sh); }); return true;
    };
    function own(sh: string, r: any, c: any) { var L = K.lay(sh), x = L.rr[r]; return (x && x.f["s" + L.cols[c]]) || null; } S.own = own;
    /* brackets someone forgot to close */
    function fix(s: any) { var n = 0; X.pieces(s).forEach(function (p) { if (p.t === "op") n += p.s === "(" ? 1 : p.s === ")" ? -1 : 0; if (p.t === "str" && (p.s.length < 2 || p.s[p.s.length - 1] !== '"')) s += '"'; }); return s.replace(/[\s,]+$/, "") + (n > 0 ? ")".repeat(n) : ""); }

    /* ================================================================ writing in a cell */
    var E: any = null!; S.editing = function () { return E; };
    function tint(W: HTMLElement) { /* the colours behind the words of a formula */
      var t = (W.lastChild! as HTMLInputElement).value, pre = W.firstChild as HTMLElement; if (t[0] !== "=") { pre.textContent = t + "\n"; W.classList.remove("fx"); return []; } W.classList.add("fx"); var refs: { R: any; c: string; s: number; e: number }[] = [], seen: Record<string, string> = {}, sh = E ? E.sh : S.sh, out = "", err = 0; X.pieces(t).forEach(function (p) { var h = esc(p.s); if (p.t === "ref" || (p.t === "id" && K.named()[p.s.toUpperCase()])) { var k = p.s.replace(/\$/g, "").toUpperCase(), R = K.find(p.s, sh), c = seen[k] || (seen[k] = REFC[Object.keys(seen).length % REFC.length]); if (R) refs.push({ R: R, c: c, s: p.at, e: p.at + p.s.length }); out += '<b style="color:' + c + '">' + h + "</b>"; } else if (p.t === "str") out += "<u>" + h + "</u>"; else if (p.t === "num") out += "<em>" + h + "</em>"; else out += h; }); pre.innerHTML = out + "\n"; return refs;
    }
    S.start = function (text, how) { /* how: "type" replaces, "edit" goes on from what is there; bar: in the line above */
      if (!B.edit || E) return !!E; var a = S.sel.a, st = K.look(S.sh, a[0], a[1]); if (st.dv && st.dv.t === "check" && how === "type" && text !== "=") return false; var m = S.mergeAt(a[0], a[1]); if (m) a = [m.r1, m.c1];
      E = { sh: S.sh, r: a[0], c: a[1], was: K.edit(S.sh, a[0], a[1]), mode: how === "type" ? "enter" : "edit", bar: how === "bar", refs: [], pt: null! }; S.show(a[0], a[1]); if (how !== "bar") { (ta as HTMLInputElement).value = text === null ? E.was : text; ED.classList.remove("off"); (ta as HTMLElement).focus({ preventScroll: true }); (ta as HTMLInputElement).setSelectionRange((ta as HTMLInputElement).value.length, (ta as HTMLInputElement).value.length); (fb as HTMLInputElement).value = (ta as HTMLInputElement).value; } else (ta as HTMLInputElement).value = (fb as HTMLInputElement).value; clip0(); wrote(E.bar ? fb : ta); root.classList.add("writing"); $(".sx-ok").hidden = false; S.tell("edit0"); return true;
    };
    function clip0() { if (S.clip) S.clip.live = false; }
    function wrote(from: ChildNode) { var to = from === ta ? fb : ta; if ((to as HTMLInputElement).value !== (from as HTMLInputElement).value) (to as HTMLInputElement).value = (from as HTMLInputElement).value; E.refs = tint(FB); tint(ED); bar(); place(); S.tell("typed", from); S.draw(); }
    function close() { E = null!; ED.classList.add("off"); (ta as HTMLInputElement).value = ""; ED.firstChild!.textContent = ""; root.classList.remove("writing"); $(".sx-ok").hidden = true; S.tell("done"); S.draw(); }
    /** Ends it: keep is false when it is thrown away. Returns whether that worked. */
    S.end = function (keep) { if (!E) return true; var e = E, t = ((e.bar ? fb : ta) as HTMLInputElement).value; if (keep !== false && t !== e.was) { E = null!; if (!S.type(e.sh, e.r, e.c, t)) { E = e; if (S.sh !== e.sh) S.open(e.sh); ((e.bar ? fb : ta) as HTMLElement).focus(); S.draw(); return false; } } close(); if (S.sh !== e.sh) S.open(e.sh); S.picked(); if (!TOUCH.matches) (ta as HTMLElement).focus({ preventScroll: true }); return true; };
    function bar() { FB.style.setProperty("--n", Math.min(6, Math.max(1, Math.ceil(((fb as HTMLElement).scrollHeight - 10) / 20)))); (fb as HTMLElement).style.height = "auto"; var h = Math.min(130, Math.max(28, (fb as HTMLElement).scrollHeight)); (fb as HTMLElement).style.height = h + "px"; (FB.firstChild! as HTMLElement).style.transform = "translateY(" + -(fb as HTMLElement).scrollTop + "px)"; }
    function place() { /* the text box over the cell */
      if (E && !E.bar && E.sh === S.sh) { var R = S.around(E.r, E.c), b = S.box(R.r1, R.c1, R.r2, R.c2), st = K.look(E.sh, E.r, E.c), z = S.Z, fx = (ta as HTMLInputElement).value[0] === "="; ED.style.left = b.x - 1 + "px"; ED.style.top = b.y - 1 + "px"; ED.style.font = fontOf(st, z); ED.style.lineHeight = "1.32"; ED.style.textAlign = fx ? "left" : ({ c: "center", r: "right" } as Record<string, string>)[st.a] || "left"; ED.style.background = st.f && !fx ? st.f : ""; ED.style.color = fx ? "" : ink(st.c, st.f); ED.style.minHeight = b.h + 1 + "px"; ED.style.minWidth = b.w + 1 + "px"; ED.style.maxWidth = Math.max(b.w + 1, box.clientWidth - b.x - 12) + "px"; ED.style.setProperty("--py", Math.max(1, (Math.min(b.h, 32 * z) - (st.fs || 10) * 4 / 3 * 1.32 * z) / 2) + "px"); ED.style.width = st.w === 1 ? b.w + 1 + "px" : "max-content"; ED.style.visibility = b.x < S.HW - 2 || b.y < S.HH - 2 ? "hidden" : ""; }
      else { var c = S.box(S.sel.a[0], S.sel.a[1], S.sel.a[0], S.sel.a[1]); ED.classList.add("off"); ED.style.cssText = "left:" + Math.max(0, Math.min(box.clientWidth - 40, c.x)) + "px;top:" + Math.max(0, Math.min(box.clientHeight - 30, c.y)) + "px"; }
      var q = TOUCH.matches && !E && B.edit, gA = $(".sx-grip.a"), gB = $(".sx-grip.b"); gA.hidden = gB.hidden = !q; if (q) { var k = S.cur(), v = S.box(k.r1, k.c1, k.r2, k.c2); gA.style.transform = "translate(" + v.x + "px," + v.y + "px)"; gB.style.transform = "translate(" + (v.x + v.w) + "px," + (v.y + v.h) + "px)"; gA.style.visibility = v.x < S.HW || v.y < S.HH ? "hidden" : ""; gB.style.visibility = v.x + v.w < S.HW || v.y + v.h < S.HH ? "hidden" : ""; }
    }
    [ta, fb].forEach(function (t) {
      t.addEventListener("input", function (e) { if (dead) return; if (t === ta && !E) { if ((e as KeyboardEvent).isComposing || (t as HTMLInputElement).value) { var v = (t as HTMLInputElement).value; (t as HTMLInputElement).value = ""; if (!B.edit) return; if (!S.start(v, "type")) (t as HTMLInputElement).value = ""; } return; } if (t === fb && !E) { var x = (fb as HTMLInputElement).value; if (!B.edit) { (fb as HTMLInputElement).value = K.edit(S.sh, S.sel.a[0], S.sel.a[1]); return; } var at = (fb as HTMLInputElement).selectionStart; (fb as HTMLInputElement).value = x; S.start(null!, "bar"); (fb as HTMLInputElement).setSelectionRange(at, at); } if (!E) return; E.pt = null!; E.bar = t === fb; if ((e as InputEvent).inputType && /^insert(Text|Comp)/.test((e as InputEvent).inputType)) guess(t); wrote(t); });
      t.addEventListener("scroll", function () { (t.previousSibling! as HTMLElement).style.transform = "translateY(" + -(t as HTMLElement).scrollTop + "px)"; }); t.addEventListener("click", function () { if (E) { E.pt = null!; E.mode = "edit"; S.tell("typed", t); } });
    });
    fb.addEventListener("focus", function () { if (!E && B.edit) S.start(null!, "bar"); else if (E) { E.bar = true; ED.classList.add("off"); } });
    /* a word already in the column is offered as you type it */
    function guess(t: ChildNode) { var v = (t as HTMLInputElement).value; if (!E || v.length < 2 || v[0] === "=" || (t as HTMLInputElement).selectionStart !== v.length || TOUCH.matches || /^[\d.,+\-$%\/:]/.test(v)) return; var l = v.toLowerCase(), i, r, hit = "", many = false; for (i = 1; i < 300 && !many; i++) [E.r - i, E.r + i].forEach(function (q) { if (q < 0 || q >= G().nr) return; r = K.raw(E.sh, q, E.c); if (typeof r !== "string" || r[0] === "=" || r.length <= v.length || r.length > 80 || r.toLowerCase().indexOf(l) !== 0) return; if (hit && hit !== r) many = true; hit = hit || r; }); if (hit && !many) { (t as HTMLInputElement).value = v + hit.slice(v.length); (t as HTMLInputElement).setSelectionRange(v.length, (t as HTMLInputElement).value.length); } }
    /* may a cell be pointed at here? After a sign, a bracket or a comma */
    S.canPoint = function () { if (!E) return false; var t = E.bar ? fb : ta, v = (t as HTMLInputElement).value; if (v[0] !== "=") return false; if (E.pt) return true; var b = v.slice(0, (t as HTMLInputElement).selectionStart!); if ((b.match(/"/g) || []).length % 2) return false; return /[=(,;:+\-*\/^&<>{]\s*$/.test(b); };
    S.point = function (R, sh) { var t = E.bar ? fb : ta, v = (t as HTMLInputElement).value, at = E.pt || { s: (t as HTMLInputElement).selectionStart, e: (t as HTMLInputElement).selectionEnd }, full = function (k: string) { return S.isAll(k, R); }, n = full("c") && !full("r") ? X.colName(R.c1) + ":" + X.colName(R.c2) : full("r") && !full("c") ? (R.r1 + 1) + ":" + (R.r2 + 1) : K.a1(Object.assign({ sh: sh }, R), sh); if (sh !== E.sh) n = X.quote(B.recs[sh].f.n) + "!" + n; (t as HTMLInputElement).value = v.slice(0, at.s) + n + v.slice(at.e); E.pt = { s: at.s, e: at.s + n.length, R: R, sh: sh }; (t as HTMLInputElement).setSelectionRange(E.pt.e, E.pt.e); (t as HTMLElement).focus({ preventScroll: true }); wrote(t); };
    S.insert = function (text, back?: any) { if (!E && !S.start("=", "type")) return; var t = E.bar ? fb : ta, v = (t as HTMLInputElement).value, a = (t as HTMLInputElement).selectionStart, b = (t as HTMLInputElement).selectionEnd; if (v[0] !== "=" && /\($/.test(text) && !v) { v = "="; a = b = 1; } (t as HTMLInputElement).value = v.slice(0, a!) + text + v.slice(b!); (t as HTMLElement).focus({ preventScroll: true }); (t as HTMLInputElement).setSelectionRange(a! + text.length - (back || 0), a! + text.length - (back || 0)); E.pt = null!; wrote(t); };
    /* F4: $ on and off for the cell at the caret */
    function dollar() { var t = E.bar ? fb : ta, at = (t as HTMLInputElement).selectionStart, p = X.pieces((t as HTMLInputElement).value).filter(function (p) { return p.t === "ref" && p.at <= at! && p.at + p.s.length >= at!; })[0]; if (!p) return; var n = p.s.replace(/(!|^|:)(\$?)([A-Za-z]{1,3})(\$?)(\d+)/g, function (_, a, b, c, d, e) { var k = (b ? 2 : 0) + (d ? 1 : 0), q = ({ 0: "11", 3: "01", 1: "10", 2: "00" } as Record<string, string>)[k]; return a + (q[0] === "1" ? "$" : "") + c + (q[1] === "1" ? "$" : "") + e; }); (t as HTMLInputElement).value = (t as HTMLInputElement).value.slice(0, p.at) + n + (t as HTMLInputElement).value.slice(p.at + p.s.length); (t as HTMLInputElement).setSelectionRange(p.at + n.length, p.at + n.length); wrote(t); }

    /* ================================================================ keys */
    function step(r: number, c: number, dr: number, dc: number) { var g = G(), m = S.mergeAt(r, c); if (m) { if (dr > 0) r = m.r2; if (dc > 0) c = m.c2; } do { r += dr; c += dc; } while (r >= 0 && c >= 0 && r < g.nr && c < g.nc && (dr ? g.Y[r + 1] === g.Y[r] : g.X[c + 1] === g.X[c])); return r < 0 || c < 0 || r >= g.nr || c >= g.nc ? null : [r, c]; } S.step = step;
    /* to the edge of what is filled, as Ctrl and an arrow do */
    function edge(r: number, c: number, dr: number, dc: number) { var full = function (p: number[] | null) { var v = p && K.value(S.sh, p[0], p[1]); return p && v !== null && v !== ""; }, p = [r, c], n = step(r, c, dr, dc), run = full(p) && full(n); if (!n) return p; if (run) { while (n && full(n)) { p = n; n = step(p[0], p[1], dr, dc); } return p; } while (n) { p = n; if (full(p)) return p; n = step(p[0], p[1], dr, dc); } return p; }
    S.go = function (dr, dc, far?: any, more?: any) { var from = more ? S.sel.h : S.sel.a, to; if (more) { var R = S.cur(), a = S.sel.a; from = [dr ? (R.r1 < a[0] ? R.r1 : R.r2) : S.sel.h[0], dc ? (R.c1 < a[1] ? R.c1 : R.c2) : S.sel.h[1]]; } if (!more && dr > 0 && !far && from[0] === G().nr - 1 && B.edit) S.act(function () { S.room(G().nr, 0); }); to = far ? edge(from[0], from[1], dr, dc) : step(from[0], from[1], dr, dc); if (!to) return; if (more) { S.stretch(to[0], to[1]); S.show(to[0], to[1]); } else S.pick(to[0], to[1]); };
    /* Enter and Tab go round inside what is picked */
    function round(dr: number, dc: number) { var R = S.cur(); if (S.sel.R.length === 1 && (R.r1 !== R.r2 || R.c1 !== R.c2) && !(S.mergeAt(R.r1, R.c1) && S.mergeAt(R.r1, R.c1).r2 === R.r2 && S.mergeAt(R.r1, R.c1).c2 === R.c2)) { var a = S.sel.a.slice(), n = 0; do { if (dr) { a[0] += dr; if (a[0] > R.r2) { a[0] = R.r1; a[1] = a[1] === R.c2 ? R.c1 : a[1] + 1; } if (a[0] < R.r1) { a[0] = R.r2; a[1] = a[1] === R.c1 ? R.c2 : a[1] - 1; } } else { a[1] += dc; if (a[1] > R.c2) { a[1] = R.c1; a[0] = a[0] === R.r2 ? R.r1 : a[0] + 1; } if (a[1] < R.c1) { a[1] = R.c2; a[0] = a[0] === R.r1 ? R.r2 : a[0] - 1; } } } while (n++ < 500 && (G().Y[a[0] + 1] === G().Y[a[0]] || (S.mergeAt(a[0], a[1]) && (S.mergeAt(a[0], a[1]).r1 !== a[0] || S.mergeAt(a[0], a[1]).c1 !== a[1])))); S.sel.a = a; S.show(a[0], a[1]); return S.picked(); }
      if (dc) { if (S.tabFrom === undefined) S.tabFrom = S.sel.a[1]; var t = S.tabFrom; S.go(0, dc); S.tabFrom = t; } else { var c = S.tabFrom; if (c !== undefined && dr > 0) { var p = step(S.sel.a[0], c, 1, 0); if (p) S.pick(p[0], p[1]); } else S.go(dr, 0); S.tabFrom = undefined; } }
    var ARR: any = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    function key(e: KeyboardEvent) {
      if (e.isComposing || e.keyCode === 229) return; var m = e.ctrlKey || e.metaKey, k = e.key, l = k.toLowerCase(), t = e.target as HTMLInputElement, stop = function () { e.preventDefault(); e.stopPropagation(); }, go = ARR[k]; if (S.tell2 && S.tell2(e)) return stop();
      if (E) {
        if (k === "Escape") { stop(); if (E.bar) (fb as HTMLInputElement).value = E.was; return S.end(false); }
        if (k === "Enter") { stop(); if (e.altKey || (m && !e.shiftKey && E.mode === "x")) { var a = t.selectionStart; t.value = t.value.slice(0, a!) + "\n" + t.value.slice(t.selectionEnd!); t.setSelectionRange(a! + 1, a! + 1); return wrote(t); } if (m) { var v = t.value, R = S.sel.R; if (S.end()) if (R.length > 1 || R[0].r1 !== R[0].r2 || R[0].c1 !== R[0].c2) S.fillAll(v); return; } if ((S.end)()) round(e.shiftKey ? -1 : 1, 0); return; }
        if (k === "Tab") { stop(); if ((S.end)()) round(0, e.shiftKey ? -1 : 1); return; } if (k === "F4") { stop(); return dollar(); } if (k === "F2") { stop(); E.mode = E.mode === "edit" ? "enter" : "edit"; E.pt = null!; return; }
        if (go && !e.altKey) { if ((E.mode === "enter" || E.pt) && S.canPoint()) { stop(); var P = E.pt, from = P ? [P.h ? P.h[0] : P.R.r1, P.h ? P.h[1] : P.R.c1] : [E.r, E.c], to = m ? edge(from[0], from[1], go[0], go[1]) : step(from[0], from[1], go[0], go[1]) || from, an = P && e.shiftKey ? P.a || [P.R.r1, P.R.c1] : to; S.point({ r1: Math.min(an[0], to[0]), c1: Math.min(an[1], to[1]), r2: Math.max(an[0], to[0]), c2: Math.max(an[1], to[1]) }, S.sh); E.pt.h = to; E.pt.a = an; S.show(to[0], to[1]); return; } if (E.mode === "enter" && !E.bar && !e.shiftKey && !m) { stop(); if ((S.end)()) S.go(go[0], go[1]); return; } }
        e.stopPropagation(); return;
      }
      if (t === fb) return; if (k === "Shift" || k === "Control" || k === "Meta" || k === "Alt") return;
      if (go) { stop(); S.tabFrom = undefined; if (e.altKey && k === "ArrowDown") return S.drop && S.drop(); return S.go(go[0], go[1], m, e.shiftKey); }
      if (k === "Enter") { stop(); if (S.press(S.sel.a[0], S.sel.a[1], true)) return; if (B.edit && !e.shiftKey && !TOUCH.matches && S.sel.R.length === 1 && S.cur().r1 === S.cur().r2 && S.cur().c1 === S.cur().c2) return S.start(null!, "edit"); return round(e.shiftKey ? -1 : 1, 0); }
      if (k === "Tab") { if (!B.edit && e.shiftKey) return; stop(); return round(0, e.shiftKey ? -1 : 1); } if (k === "F2") { stop(); return S.start(null!, "edit"); }
      if (k === "Escape") { if (S.clip && S.clip.live) { stop(); S.clip.live = false; return S.draw(); } if (S.found) { stop(); return S.side && S.side(""); } if (S.chart && S.chart()) { stop(); return S.pickChart!(""); } if (S.sideOn && S.sideOn()) { stop(); return S.side!(""); } return; }
      if (k === "Delete" || k === "Backspace") { stop(); if (S.chart && S.chart()) return S.dropChart!(S.chart()); return S.clear("v"); } if (k === "PageDown" || k === "PageUp") { stop(); if (m) return S.turn(k === "PageDown" ? 1 : -1); var n = Math.max(1, S.view.r2 - S.view.r1 - 1) * (k === "PageDown" ? 1 : -1), g = G(), q = Math.max(0, Math.min(g.nr - 1, S.sel.a[0] + n)); sc.scrollTop += (g.Y[q] - g.Y[S.sel.a[0]]) * S.Z; return e.shiftKey ? S.stretch(Math.max(0, Math.min(g.nr - 1, S.sel.h[0] + n)), S.sel.h[1]) : S.pick(q, S.sel.a[1]); }
      if (k === "Home") { stop(); var u = m ? [0, 0] : [e.shiftKey ? S.sel.h[0] : S.sel.a[0], 0]; if (e.shiftKey) S.stretch(u[0], u[1]); else S.pick(u[0], u[1]); return S.show(u[0], u[1]); } if (k === "End") { stop(); var us = K.used(S.sh), w = m ? [Math.max(0, us.r), Math.max(0, us.c)] : [S.sel.a[0], Math.max(0, us.c)]; if (e.shiftKey) S.stretch(w[0], w[1]); else S.pick(w[0], w[1]); return S.show(w[0], w[1]); }
      if (e.altKey && !m) { if (k === "=" || e.code === "Equal") { stop(); return S.sum && S.sum(); } if (e.shiftKey && e.code === "Digit5") { stop(); return S.style({ k: S.look().k ? null : 1 }); } return; }
      if (k === " " && (m || e.shiftKey)) { stop(); var c = S.cur(), gg = G(); return S.pickR(e.shiftKey && m ? { r1: 0, c1: 0, r2: gg.nr - 1, c2: gg.nc - 1 } : m ? { r1: 0, r2: gg.nr - 1, c1: c.c1, c2: c.c2 } : { r1: c.r1, r2: c.r2, c1: 0, c2: gg.nc - 1 }, false, true); }
      if (k === " " && S.press(S.sel.a[0], S.sel.a[1], true)) return stop();
      if (m) {
        var L = { b: function () { S.style({ b: S.look().b ? null : 1 }); }, i: function () { S.style({ i: S.look().i ? null : 1 }); }, u: function () { S.style({ u: S.look().u ? null : 1 }); }, z: function () { if (e.shiftKey) S.redo(); else S.undo(); }, y: S.redo, a: function () { var g = G(), T = S.region(S.sel.a[0], S.sel.a[1]), R = S.cur(); if ((T.r1 === T.r2 && T.c1 === T.c2) || (R.r1 === T.r1 && R.r2 === T.r2 && R.c1 === T.c1 && R.c2 === T.c2)) T = { r1: 0, c1: 0, r2: g.nr - 1, c2: g.nc - 1 }; S.pickR(T, false, true); }, d: function () { S.fillFrom(1, 0); }, r: function () { S.fillFrom(0, 1); }, f: function () { S.side!("find"); }, h: function () { S.side!("find"); }, k: function () { S.link && S.link(); }, ";": function () { S.type(S.sh, S.sel.a[0], S.sel.a[1], X.show(e.shiftKey ? X.now() % 1 : Math.floor(X.now()), e.shiftKey ? "hh:mm" : "dd/mm/yyyy")); }, "\\": function () { S.clear("s"); }, "`": function () { S.showFx = !S.showFx; S.draw(); }, p: function () { S.print && S.print(); }, "1": function () { if (e.shiftKey) S.style({ nf: "#,##0.00" }); }, "!": function () { S.style({ nf: "#,##0.00" }); }, "$": function () { S.style({ nf: "$#,##0.00" }); }, "%": function () { S.style({ nf: "0%" }); }, "#": function () { S.style({ nf: "dd/mm/yyyy" }); }, "@": function () { S.style({ nf: "hh:mm" }); }, "=": function () { S.zoom(S.Z + 0.1); }, "-": function () { (S.zoom)(S.Z - 0.1); }, "0": function () { (S.zoom)(1); }, l: function () { if (e.shiftKey) S.filter && S.filter(); } }[l];
        if (l === "c" || l === "x" || l === "v") { if (l === "v" && e.shiftKey) S.plain = Date.now(); e.stopPropagation(); return; } if (L && !(l === "l" && !e.shiftKey)) { stop(); if (!B.edit && !/^[af`=\-0]$/.test(l)) return; L(); } return;
      }
      if (k.length === 1) { e.stopPropagation(); if (!B.edit) e.preventDefault(); else if (TOUCH.matches && t !== ta) { stop(); S.start(k, "type"); } }
    }
    ta.addEventListener("keydown", key as (EventListenerOrEventListenerObject | null)); fb.addEventListener("keydown", key as (EventListenerOrEventListenerObject | null)); sc.addEventListener("keydown", key);
    S.focus = function () { if (!TOUCH.matches || E) ((E && E.bar ? fb : ta) as HTMLElement).focus({ preventScroll: true }); };
    nameBox.addEventListener("focus", function () { (nameBox as HTMLInputElement).select(); }); nameBox.addEventListener("blur", name);
    nameBox.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") { nameBox.blur(); return S.focus(); } if (e.key !== "Enter") return; e.preventDefault(); var v = (nameBox as HTMLInputElement).value.trim(), R = v && K.find(v, S.sh); if (R) { nameBox.blur(); S.goto(R.sh, R); return S.focus(); } if (v && B.edit && /^[A-Za-z_\u00c0-\uffff][\w.\u00c0-\uffff]{0,59}$/.test(v) && !/^[A-Za-z]{1,3}\d+$/.test(v)) { S.act(function () { K.put(X.id(8), "name", { n: v, r: K.token(Object.assign({ sh: S.sh }, S.cur()), "", true), x: 0 }); }); snack("Named " + v); nameBox.blur(); return S.focus(); } snack("There is no cell or name like that."); });

    /* ================================================================ the mouse and fingers */
    var D: DState = null!, scrollT: NodeJS.Timeout | number = 0, last: LastState = { t: 0 };
    function at(e: PointerEvent) { var b = box.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    /* what is under the pointer: corner, col, row, a line between two of them, the handle, a cell */
    function under(p: number[]) {
      var g = G(), z = S.Z, x = p[0], y = p[1], h = S.hit(x, y); if (x < S.HW && y < S.HH) return { k: "corner" };
      if (y < S.HH) { var cx = S.box(0, h.c, 0, h.c), c = h.c; if (!h.inC) return { k: "none" }; if (x > cx.x + cx.w - 5) return { k: "colw", c: c }; if (x < cx.x + 5 && c > 0) { c--; while (c > 0 && g.X[c + 1] === g.X[c] && x < cx.x) c--; return { k: "colw", c: c }; } return { k: "col", c: h.c }; }
      if (x < S.HW) { var ry = S.box(h.r, 0, h.r, 0), r = h.r; if (!h.inR) return { k: "none" }; if (y > ry.y + ry.h - 4) return { k: "rowh", r: r }; if (y < ry.y + 4 && r > 0) { r--; return { k: "rowh", r: r }; } return { k: "row", r: h.r }; }
      if (B.edit && !TOUCH.matches && S.sel.R.length === 1 && !E) { var R = S.cur(), b = S.box(R.r1, R.c1, R.r2, R.c2); if (Math.abs(x - b.x - b.w) < 6 && Math.abs(y - b.y - b.h) < 6) return { k: "fill" }; if (((Math.abs(x - b.x) < 3 || Math.abs(x - b.x - b.w) < 3) && y > b.y - 3 && y < b.y + b.h + 3) || ((Math.abs(y - b.y) < 3 || Math.abs(y - b.y - b.h) < 3) && x > b.x - 3 && x < b.x + b.w + 3)) return { k: "grab", r: h.r, c: h.c }; } return { k: h.inR && h.inC ? "cell" : "none", r: h.r, c: h.c, x: x, y: y };
    }
    function drag(e: PointerEvent, mv: (q: any[]) => void, up?: (ev: MouseEvent) => void) { sc.setPointerCapture(e.pointerId); D = { mv: mv, up: up, e: e }; }
    /* near an edge the sheet goes on by itself */
    function auto() { clearInterval(scrollT); scrollT = setInterval(function () { if (!D || !D.last) return clearInterval(scrollT); var p = D.last, w = box.clientWidth, h = box.clientHeight, g = G(), fx = S.HW + g.FW! * S.Z, fy = S.HH + g.FH! * S.Z, dx = p[0] > w - 24 ? 18 : p[0] < fx + 8 && sc.scrollLeft > 0 && D.x ? -18 : 0, dy = p[1] > h - 24 ? 14 : p[1] < fy + 6 && sc.scrollTop > 0 && D.y ? -14 : 0; if (dx || dy) { sc.scrollLeft += dx; sc.scrollTop += dy; D.mv(p); } }, 40); D.x = D.y = true; }
    sc.addEventListener("pointerdown", function (e: PointerEvent) {
      if (e.button === 2) return; var p = at(e), u = under(p), sh = e.shiftKey, m = e.ctrlKey || e.metaKey; S.tabFrom = undefined; if (p[0] > sc.clientWidth || p[1] > sc.clientHeight) return; S.tell("down"); if (S.pickChart) S.pickChart(""); if (e.pointerType === "touch") return; e.preventDefault();
      if (e.button) return; if (E && (u.k === "cell" || u.k === "col" || u.k === "row" || u.k === "grab") && (S.canPoint()) && !(E.sh === S.sh && u.r === E.r && u.c === E.c)) { var g = G(), A = E.pt && sh ? E.pt.a || [E.pt.R.r1, E.pt.R.c1] : null, set = function (a: number[], b: number[]) { var R = u.k === "col" ? { r1: 0, r2: g.nr - 1, c1: Math.min(a[1], b[1]), c2: Math.max(a[1], b[1]) } : u.k === "row" ? { r1: Math.min(a[0], b[0]), r2: Math.max(a[0], b[0]), c1: 0, c2: g.nc - 1 } : grow({ r1: Math.min(a[0], b[0]), c1: Math.min(a[1], b[1]), r2: Math.max(a[0], b[0]), c2: Math.max(a[1], b[1]) }); S.point(R, S.sh); E.pt.a = a; E.pt.h = b; }, h0 = S.hit(p[0], p[1]), a0 = A || [h0.r, h0.c]; set(a0, [h0.r, h0.c]); drag(e, function (q) { var h = S.hit(q[0], q[1]); set(a0, [h.r, h.c]); }); return auto(); }
      if (E && !(S.end)()) return; S.focus(); var G0 = G(), z = S.Z;
      if (u.k === "corner") return S.pickR({ r1: 0, c1: 0, r2: G0.nr - 1, c2: G0.nc - 1 }, false, true); if (u.k === "none") return;
      if (u.k === "colw" || u.k === "rowh") { if (!B.edit) return; var cw = u.k === "colw", i = cw ? u.c : u.r, was = cw ? G0.X[i! + 1] - G0.X[i!] : G0.Y[i! + 1] - G0.Y[i!], v = was, now = Date.now(); if (now - last.t < 400 && last.k === u.k && last.i === i) { last.t = 0; return S.fit(cw ? "c" : "r", i); } last = { t: now, k: u.k, i: i }; drag(e, function (q) { v = Math.max(cw ? 16 : 12, Math.round(was + (cw ? q[0] - p[0] : q[1] - p[1]) / z)); var A = cw ? geo.X : geo.Y, d = v - (A[i! + 1] - A[i!]); for (var j = i! + 1; j < A.length; j++) A[j] += d; S.draw(); }, function () { geo = null!; if (v !== was) S.resize(cw ? "c" : "r", i, v); S.draw(); }); return; }
      if (u.k === "fill") { if (Date.now() - last.t < 400 && last.k === "fill") { last.t = 0; return S.fillDown(); } last = { t: Date.now(), k: "fill" }; var F = S.cur(), to: CellArea = null!; drag(e, function (q) { var h = S.hit(q[0], q[1]), dr = h.r > F.r2 ? h.r - F.r2 : h.r < F.r1 ? h.r - F.r1 : 0, dc = h.c > F.c2 ? h.c - F.c2 : h.c < F.c1 ? h.c - F.c1 : 0; to = (!dr && !dc ? null : Math.abs(dr) * 24 >= Math.abs(dc) * 80 ? { r1: Math.min(F.r1, F.r1 + dr), r2: Math.max(F.r2, F.r2 + dr), c1: F.c1, c2: F.c2 } : { r1: F.r1, r2: F.r2, c1: Math.min(F.c1, F.c1 + dc), c2: Math.max(F.c2, F.c2 + dc) })!; S.hint = to; S.draw(); }, function (ev) { S.hint = null!; if (to) S.fill(F, to, ev.ctrlKey || ev.metaKey); S.draw(); }); return auto(); }
      if (u.k === "grab") { var Q = S.cur(), off = [u.r! - Q.r1, u.c! - Q.c1], T: CellArea = null!; off[0] = Math.max(0, Math.min(Q.r2 - Q.r1, off[0])); off[1] = Math.max(0, Math.min(Q.c2 - Q.c1, off[1])); drag(e, function (q) { if (!T && Math.hypot(q[0] - p[0], q[1] - p[1]) < 5) return; var h = S.hit(q[0], q[1]), r = Math.max(0, Math.min(G0.nr - 1 - (Q.r2 - Q.r1), h.r - off[0])), c = Math.max(0, Math.min(G0.nc - 1 - (Q.c2 - Q.c1), h.c - off[1])); T = { r1: r, c1: c, r2: r + Q.r2 - Q.r1, c2: c + Q.c2 - Q.c1 }; S.hint = T; sc.style.cursor = "grabbing"; S.draw(); }, function () { S.hint = null!; if (T && (T.r1 !== Q.r1 || T.c1 !== Q.c1)) S.moveCells(Q, T.r1, T.c1); else if (!T) { var h = S.hit(p[0], p[1]); S.pick(h.r, h.c); } S.draw(); }); return auto(); }
      if (u.k === "col" || u.k === "row") {
        var k = u.k === "col" ? "c" : "r", n = k === "c" ? u.c : u.r, line = function (a: number | undefined, b: number | undefined) { return k === "c" ? { r1: 0, r2: G0.nr - 1, c1: Math.min(a!, b!), c2: Math.max(a!, b!) } : { r1: Math.min(a!, b!), r2: Math.max(a!, b!), c1: 0, c2: G0.nc - 1 }; }, C0 = S.cur(), inside = !sh && !m && B.edit && S.sel.R.length === 1 && S.isAll(k, C0) && !S.isAll(k === "c" ? "r" : "c", C0) && n! >= (k === "c" ? C0.c1 : C0.r1) && n! <= (k === "c" ? C0.c2 : C0.r2);
        if (inside) { var target = -1; drag(e, function (q) { if (target < 0 && Math.abs(k === "c" ? q[0] - p[0] : q[1] - p[1]) < 6) return; var h = S.hit(q[0], q[1]), i = k === "c" ? h.c : h.r, b = k === "c" ? S.box(0, i, 0, i) : S.box(i, 0, i, 0); target = i + ((k === "c" ? q[0] > b.x + b.w / 2 : q[1] > b.y + b.h / 2) ? 1 : 0); S.move = { k: k, at: target }; sc.style.cursor = "grabbing"; S.draw(); }, function () { S.move = null!; var a = k === "c" ? C0.c1 : C0.r1, b = k === "c" ? C0.c2 : C0.r2; if (target < 0) { S.pickR(line(n!, n)); S.sel.a = k === "c" ? [S.view.r1, n] : [n, S.view.c1]; S.picked(); return; } var len = b - a; S.act(function () { if (K.shiftTo(S.sh, k, a, b, target)) { geo = null!; var s = target > b ? target - len - 1 : target; S.pickR(line(s, s + len)); } }); S.draw(); }); return auto(); }
        var a1 = sh ? (k === "c" ? S.sel.a[1] : S.sel.a[0]) : n; S.pickR(line(a1, n!), m && !sh, sh); if (!sh) { S.sel.a = ((k === "c" ? [G0.fr ? 0 : S.view.r1, n] : [n, G0.fc ? 0 : S.view.c1]) as number[]); S.picked(); } drag(e, function (q) { var h = S.hit(q[0], q[1]); S.sel.R[S.sel.R.length - 1] = line(a1, k === "c" ? h.c : h.r); S.sel.h = [h.r, h.c]; S.picked(); }); return auto();
      }
      var link = K.look(S.sh, u.r, u.c).l, dbl = Date.now() - last.t < 350 && last.r === u.r && last.c === u.c; last = { t: Date.now(), r: u.r, c: u.c }; if (dbl) { last.t = 0; S.pick(u.r!, u.c!, true); if (!S.spot(u as { r: any; c: number; x: number; })) S.start(null!, "edit"); return; }
      if (sh) S.stretch(u.r!, u.c!); else if (m && link) { S.pick(u.r!, u.c!, true); return S.follow(link); } else if (m) { var ar = S.around(u.r!, u.c!); S.sel.a = [ar.r1, ar.c1]; S.pickR(ar, true, true); } else { var on = S.sel.a[0] === u.r && S.sel.a[1] === u.c; S.pick(u.r!, u.c!, true); if (S.spot(u as { r: any; c: number; x: number; }, on)) return; }
      var pick0 = [u.r, u.c]; drag(e, function (q) { var h = S.hit(q[0], q[1]); if (h.r === pick0[0] && h.c === pick0[1]) return; pick0 = [h.r, h.c]; S.stretch(h.r, h.c); }, function () { S.tell("dropped"); }); auto();
    });
    sc.addEventListener("pointermove", function (e: PointerEvent) { var p = at(e); if (D) { D.last = p; D.mv(p, e); return; } if (e.pointerType === "touch") return; var u = under(p), l = u.k === "cell" && K.look(S.sh, u.r, u.c); sc.style.cursor = u.k === "colw" ? "col-resize" : u.k === "rowh" ? "row-resize" : u.k === "fill" ? "crosshair" : u.k === "grab" ? "grab" : u.k === "col" || u.k === "row" ? "default" : u.k === "cell" ? (S.spot(u as { r: any; c: number; x: number; }, false, true) ? "pointer" : E && S.canPoint() ? "crosshair" : "cell") : "default"; S.tell("over", u.k === "cell" ? { r: u.r, c: u.c, l: l && l.l } : null); });
    function up(e: MouseEvent) { clearInterval(scrollT); if (!D) return; var d = D; D = null!; sc.style.cursor = ""; if (d.up) d.up(e); } sc.addEventListener("pointerup", up); sc.addEventListener("pointercancel", up); sc.addEventListener("pointerleave", function () { S.tell("over", null); });
    /* a finger: a tap picks, a second one writes, a long press opens the menu; the two round grips stretch what is picked */
    sc.addEventListener("click", function (e: PointerEvent) { if (e.pointerType !== "touch" && !(TOUCH.matches && e.pointerType !== "mouse")) return; var p = at(e), u = under(p), g = G(); if (E && S.canPoint() && u.k === "cell") return S.point(S.around(u.r!, u.c!), S.sh); if (E && !(S.end)()) return; if (u.k === "corner") return S.pickR({ r1: 0, c1: 0, r2: g.nr - 1, c2: g.nc - 1 }, false, true); if (u.k === "col" || u.k === "colw") return S.pickR({ r1: 0, r2: g.nr - 1, c1: u.c, c2: u.c }); if (u.k === "row" || u.k === "rowh") return S.pickR({ r1: u.r, r2: u.r, c1: 0, c2: g.nc - 1 }); if (u.k !== "cell") return; var on = S.sel.a[0] === u.r && S.sel.a[1] === u.c && S.cur().r1 === S.cur().r2 && S.cur().c1 === S.cur().c2; if (S.spot(u as { r: any; c: number; x: number; }, on)) return S.pick(u.r!, u.c!, true); if (on) return S.start(null!, "edit"); S.pick(u.r!, u.c!, true); });
    [".sx-grip.a", ".sx-grip.b"].forEach(function (q, i) { var x = $(q); x.addEventListener("pointerdown", function (e) { e.preventDefault(); x.setPointerCapture(e.pointerId); var R = S.cur(), a = i ? [R.r1, R.c1] : [R.r2, R.c2], mv = function (ev: PointerEvent) { var p = at(ev), h = S.hit(p[0], p[1]); S.sel.a = a; S.stretch(h.r, h.c); S.show(h.r, h.c); }, end = function () { x.removeEventListener("pointermove", mv); S.sel.a = [S.cur().r1, S.cur().c1]; S.picked(); }; x.addEventListener("pointermove", mv); x.addEventListener("pointerup", end, { once: true }); x.addEventListener("pointercancel", end, { once: true }); }); });
    /* the small things in a cell that can be pressed */
    S.spot = function (u, on?: any, ask?: any) { var z = S.Z, st = K.look(S.sh, u.r, u.c), dv = st.dv, R = S.around(u.r, u.c), b = S.box(R.r1, R.c1, R.r2, R.c2), F = S.f().flt, fr = F && F.r && K.range(F.r, S.sh); if (fr && u.r === fr.r1 && u.c >= fr.c1 && u.c <= fr.c2 && u.x > b.x + b.w - 22 * z) { if (!ask && S.filterAt) S.filterAt(u.c, b); return true; } if (dv && B.edit) { if (dv.t === "check" && typeof K.value(S.sh, R.r1, R.c1) !== "string") { if (Math.abs(u.x - (st.a === "l" ? b.x + 13 * z : st.a === "r" ? b.x + b.w - 13 * z : b.x + b.w / 2)) < 12 * z) { if (!ask) S.press(R.r1, R.c1); return true; } } if (dv.t === "list") { var t = K.shown(S.sh, R.r1, R.c1); if (t || u.x > b.x + b.w - 22 * z) { if (!ask) setTimeout(function () { S.drop!(); }, 0); return true; } } } return false; };
    /* ticks a box, or opens a list */
    S.press = function (r: any, c: any, k?: any) { var dv = K.look(S.sh, r, c).dv, v = K.raw(S.sh, r, c); if (!dv || !B.edit) return false; if (dv.t === "check" && !K.isFx(v) && (typeof v === "boolean" || v === "")) { var to = v !== true, list: any[][] = []; if (k) S.each(function (a: any, b: any) { var d = K.look(S.sh, a, b).dv; if (d && d.t === "check" && !K.isFx(K.raw(S.sh, a, b))) list.push([a, b, { v: to }]); }, true); else list.push([r, c, { v: to }]); S.act(function () { S.write(list); }); return true; } if (dv.t === "list" && k && S.drop) { S.drop(); return true; } return false; };
    S.follow = function (l) { var m = /^#(sheet|cell)=(.*)$/.exec(l as string); if (m) { var R = m[1] === "cell" ? K.range(m[2], S.sh) : null; if (R) return S.goto(R.sh, R); if (B.recs[m[2]] && !B.recs[m[2]].f.x) return S.open(m[2]); return snack("That sheet is gone."); } m = /^#note=(.+)$/.exec(l as string); if (m) return o.go ? o.go(m[1]) : null; window.open(l, "_blank", "noopener,noreferrer"); };
    sc.addEventListener("scroll", function () { S.draw(); if (ui.at) { ui.at[S.sh] = [S.sel.a[0], S.sel.a[1], Math.round(sc.scrollLeft), Math.round(sc.scrollTop)]; S.keep(); } S.tell("scroll"); }, { passive: true });
    sc.addEventListener("wheel", function (e: WheelEvent) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); S.zoom(S.Z * Math.exp(-e.deltaY * 0.004), at(e as unknown as PointerEvent)); }, { passive: false });
    sc.addEventListener("contextmenu", function (e: MouseEvent) { e.preventDefault(); e.stopPropagation(); var p = at(e as PointerEvent), u = under(p), g = G(); if (E && !(S.end)()) return; var inside = S.sel.R.some(function (R) { return (u.k === "col" || u.k === "colw" ? S.isAll("c", R) : u.k === "row" || u.k === "rowh" ? S.isAll("r", R) : u.r! >= R.r1 && u.r! <= R.r2) && (u.k === "row" || u.k === "rowh" || (u.c! >= R.c1 && u.c! <= R.c2)); }); if (!inside) { if (u.k === "col" || u.k === "colw") S.pickR({ r1: 0, r2: g.nr - 1, c1: u.c, c2: u.c }); else if (u.k === "row" || u.k === "rowh") S.pickR({ r1: u.r, r2: u.r, c1: 0, c2: g.nc - 1 }); else if (u.k !== "corner" && u.k !== "none") S.pick(u.r!, u.c!, true); } if (S.menu) S.menu(e.clientX, e.clientY, /^col/.test(u.k) ? "c" : /^row/.test(u.k) ? "r" : ""); });
    S.zoom = function (z, p) { z = Math.max(0.4, Math.min(3, Math.round(z * 100) / 100)); if (z === S.Z) return; p = p || [S.HW, S.HH]; var k = z / S.Z, x = (sc.scrollLeft + p[0] - S.HW) * k - (p[0] - S.HW), y = (sc.scrollTop + p[1] - S.HH) * k - (p[1] - S.HH); S.Z = ui.z = z; geo = null!; G(); sc.scrollLeft = x; sc.scrollTop = y; S.keep(); S.tell("zoom"); S.draw(); };

    /* ================================================================ rows and columns */
    S.span = function (k) { var R = S.cur(); return k === "c" ? [R.c1, R.c2] : [R.r1, R.r2]; };
    S.resize = function (k, i: number, v: any) { var sp = S.span(k), L = S.L(), inside = S.isAll(k, S.cur()) && i >= sp[0] && i <= sp[1], a = inside ? sp[0] : i, b = inside ? sp[1] : i; S.act(function () { for (var j = a; j <= b; j++) { var f: any = {} as { hide: number }; f[k === "c" ? "w" : "h"] = v; f.hide = 0; K.put(S.sh + k + (k === "c" ? L.cols[j] : L.rows[j]), k === "c" ? "col" : "row", f); } autoH.clear(); }); };
    S.fitAll = function () { var u = K.used(S.sh); S.act(function () { for (var c = 0; c <= u.c; c++) S.fit("c", c); }); };
    S.fit = function (k, i: number) { var sp = S.span(k), L = S.L(), inside = S.isAll(k, S.cur()) && i >= sp[0] && i <= sp[1], a = inside ? sp[0] : i, b = inside ? sp[1] : i; S.act(function () { for (var j = a; j <= b; j++) { if (k === "r") { K.put(S.sh + "r" + L.rows[j], "row", { h: null }); continue; } var w = 0; for (var r = 0; r <= L.last; r++) { if (G().Y[r + 1] === G().Y[r] || S.mergeAt(r, j)) continue; var v = K.value(S.sh, r, j); if (v === null || v === "") continue; var st = K.look(S.sh, r, j), t = X.show(v, K.nfAt(S.sh, r, j)); t.split("\n").forEach(function (l: string) { w = Math.max(w, wide(l, fontOf(st, 1)) + 12 + (st.dv && st.dv.t === "list" ? 22 : 0)); }); } var F = S.f().flt, fr = F && F.r && K.range(F.r, S.sh); if (fr && j >= fr.c1 && j <= fr.c2) w += 16; K.put(S.sh + "c" + L.cols[j], "col", { w: w ? Math.min(420, Math.max(36, Math.ceil(w))) : null }); } }); };
    S.addLines = function (k, after: any, n) { var sp = S.span(k); n = n || sp[1] - sp[0] + 1; S.act(function () { var i = after ? sp[1] + 1 : sp[0], from = after ? sp[1] : sp[0], L = S.L(), keep = [], j: number; /* a new row looks like the one it comes beside */ if (k === "r") { var x = L.rr[from]; L.cols.forEach(function (c: any, q: any) { var s = x && x.f["s" + c]; if (s) keep.push([q, s]); }); } else for (j = 0; j <= L.last; j++) { var y = L.rr[j], s2 = y && y.f["s" + L.cols[from]]; if (s2) keep.push([j, s2]); } var at0 = K.insert(S.sh, k, i, n); if (at0 < 0) return snack("This sheet can\u2019t get any bigger."); var list: any[][] = []; for (j = 0; j < n; j++) keep.forEach(function (q) { list.push(k === "r" ? [at0 + j, q[0], { s: q[1] }] : [q[0], at0 + j, { s: q[1] }]); }); S.write(list); geo = null!; var g = G(); S.pickR(k === "r" ? { r1: at0, r2: at0 + n - 1, c1: 0, c2: g.nc - 1 } : { r1: 0, r2: g.nr - 1, c1: at0, c2: at0 + n - 1 }); }); };
    S.dropLines = function (k) { S.act(function () { S.sel.R.map(function (R) { return k === "c" ? [R.c1, R.c2] : [R.r1, R.r2]; }).sort(function (a, b) { return b[0] - a[0]; }).forEach(function (s) { if (!K.remove(S.sh, k, s[0], s[1])) snack("The last " + (k === "c" ? "columns" : "rows") + " stay."); }); geo = null!; }); var a = S.sel.a; S.pick(a[0], a[1], true); };
    S.hideLines = function (k, on: any) { var L = S.L(), sp = S.span(k), a = sp[0], b = sp[1]; if (!on) { a = Math.max(0, a - 1); b = Math.min((k === "c" ? L.cols : L.rows).length - 1, b + 1); while (a > 0 && hid(a)) a--; while (b < (k === "c" ? L.cols : L.rows).length - 1 && hid(b)) b++; } function hid(i: any) { var x = (k === "c" ? L.cr : L.rr)[i]; return x && x.f.hide; } S.act(function () { for (var i = a; i <= b; i++) if (on || hid(i)) K.put(S.sh + k + (k === "c" ? L.cols[i] : L.rows[i]), k === "c" ? "col" : "row", { hide: on ? 1 : 0 }); }); if (on) { geo = null!; var n = step(k === "c" ? S.sel.a[0] : b, k === "c" ? b : S.sel.a[1], k === "r" ? 1 : 0, k === "c" ? 1 : 0) || [0, 0]; S.pick(n[0], n[1], true); } };
    S.hasHidden = function (k) { var L = S.L(), sp = S.span(k), A = k === "c" ? L.cr : L.rr; for (var i = Math.max(0, sp[0] - 1); i <= Math.min(A.length - 1, sp[1] + 1); i++) if (A[i] && A[i].f.hide) return true; return false; };
    S.turn = function (d: any) { var L = S.sheets(), i = L.indexOf(S.sh) + d; if (L[i]) S.open(L[i]); };
    S.merge = function (on: any, how) { S.act(function () { var R = S.real(S.cur()), M = (S.f().mg || []).filter(function (t: any) { var m = K.range(t, S.sh); return m && (m.r1 > S.cur().r2 || m.r2 < S.cur().r1 || m.c1 > S.cur().c2 || m.c2 < S.cur().c1); }); R = S.cur(); if (on) { var list = [], got = null, r, c, add = function (q: CellArea) { if (q.r1 !== q.r2 || q.c1 !== q.c2) M.push(K.token(Object.assign({ sh: S.sh }, q), S.sh)); }; if (S.isAll("c", R) || S.isAll("r", R)) R = S.real(R); if (how === "h") for (r = R.r1; r <= R.r2; r++) add({ r1: r, r2: r, c1: R.c1, c2: R.c2 }); else add(R); for (r = R.r1; r <= R.r2; r++) { if (how === "h") got = null; for (c = R.c1; c <= R.c2; c++) { var v = K.raw(S.sh, r, c); if (v === "") continue; if (!got) { got = [r, c, v]; if (c !== R.c1 || (how !== "h" && r !== R.r1)) { list.push([how === "h" ? r : R.r1, R.c1, { v: K.isFx(v) ? K.shift(v, S.sh, (how === "h" ? r : R.r1) - r, R.c1 - c) : v }]); list.push([r, c, { v: "" }]); } } else list.push([r, c, { v: "" }]); } } S.write(list); } K.put(S.sh, "sheet", { mg: M }); }); S.pickR(on ? Object.assign({}, S.cur()) : S.cur(), false, true); };

    /* ================================================================ filling, moving, copying */
    var NAMES = [X.MON, X.MON.map(function (m) { return m.slice(0, 3); }), X.WD, X.WD.map(function (d) { return d.slice(0, 3); })];
    /* what comes after some values: numbers and days go on in steps, "Week 1" becomes "Week 2", Monday Tuesday */
    function series(V: any[], S1: { nf: any }[], flip: any) { var n = V.length, num = V.every(function (v) { return typeof v === "number"; }), kind = X.nfKind(S1[0] && S1[0].nf); if (num && (n > 1 || kind === "date" || flip)) { if (n === 1) return function (i: any) { return V[0] + i; }; if (flip) return null; var d = V[1] - (V[0] as number), even = V.every(function (v, i) { return !i || Math.abs((v as number) - (V[i - 1] as number) - d) < 1e-9; }), mon: any = kind === "date" && V.map(X.dateOf); if (mon && mon.every(function (m: any, i: number) { return !i || (m.d === mon[0].d && (m.y - mon[i - 1].y) * 12 + m.m - mon[i - 1].m === (mon[1].y - mon[0].y) * 12 + mon[1].m - mon[0].m); }) && d > 27) { var st = (mon[1].y - mon[0].y) * 12 + mon[1].m - mon[0].m; return function (i: number) { return X.serial(mon[0].y, mon[0].m + st * i, mon[0].d); }; } if (even) return function (i: number) { return +(V[0] + d * i).toPrecision(14); }; var mx = (n - 1) / 2, my = (V.reduce(function (a: any, b: any) { return a + b; }, 0) as number) / n, sl = V.reduce(function (a, v, i) { return a + (i - mx) * ((v as number) - my); }, 0) / V.reduce(function (a, _, i) { return a + (i - mx) * (i - mx); }, 0); return function (i: number) { return +(my + sl * (i - mx)).toPrecision(12); }; }
      if (num || flip || !V.every(function (v) { return typeof v === "string" && v && v[0] !== "="; })) return null; for (var q = 0; q < NAMES.length; q++) { var N = NAMES[q], ix = V.map(function (v) { return N.findIndex(function (x) { return x.toLowerCase() === v.toLowerCase(); }); }); if (ix.every(function (i) { return i >= 0; })) { var s = n > 1 ? (ix[1] - ix[0] + N.length) % N.length : 1; return function (i: number) { return N[((ix[0] + s * i) % N.length + N.length) % N.length]; }; } } var P = V.map(function (v) { return /^(.*?)(\d+)(\D*)$/.exec(v); }); if (P.every(function (p) { return p && p[1] === P[0]![1] && p[3] === P[0]![3] && p[2].length < 10; })) { var a = +P[0]![2], w = n > 1 ? +P[1]![2] - a : 1; return function (i: number) { var x = a + w * i; return P[0]![1] + (P[0]![2][0] === "0" ? String(Math.abs(x)).padStart(P[0]![2].length, "0") : Math.abs(x)) + P[0]![3]; }; } return null; }
    /** Goes on with what is in from until to is full. */
    S.fill = function (from, to, flip?: any) { from = S.isAll("c", from) || S.isAll("r", from) ? S.real(from, true) : from; S.act(function () { var down = to.r2 > from.r2 || to.r1 < from.r1, list = [], i, j, A = down ? [from.c1, from.c2] : [from.r1, from.r2], a = down ? from.r1 : from.c1, b = down ? from.r2 : from.c2, n = b - a + 1, t1 = down ? to.r1 : to.c1, t2 = down ? to.r2 : to.c2; for (i = A[0]; i <= A[1]; i++) { var V = [], ST = [], RAW = []; for (j = a; j <= b; j++) { var r = down ? j : i, c = down ? i : j; RAW.push(K.raw(S.sh, r, c)); V.push(RAW[RAW.length - 1]); ST.push(own(S.sh, r, c)); } var f = series(V, ST, flip); for (j = t1; j <= t2; j++) { if (j >= a && j <= b) continue; if (down && K.hidden(S.sh, j)) continue; var k = ((j - a) % n + n) % n, x = RAW[k]; if (f) x = f(j - a); else if (K.isFx(x)) x = K.shift(x, S.sh, down ? j - (a + k) : 0, down ? 0 : j - (a + k)); list.push([down ? j : i, down ? i : j, { v: x, s: ST[k] }]); } } S.write(list); }); S.pickR(to, false, true); };
    S.fillDown = function () { var R = S.cur(), g = G(), c, r, end = -1; [R.c1 - 1, R.c2 + 1].forEach(function (c) { if (c < 0 || c >= g.nc || end >= 0) return; for (r = R.r2; r < g.nr - 1; r++) { var v = K.value(S.sh, r + 1, c); if (v === null || v === "") break; } if (r > R.r2) end = r; }); if (end > R.r2) S.fill(R, { r1: R.r1, r2: end, c1: R.c1, c2: R.c2 }); };
    /* Ctrl+D and Ctrl+R */
    S.fillFrom = function (dr, dc) { var R = S.real(S.cur(), true); if (dr && R.r1 === R.r2 && R.r1) R = { r1: R.r1 - 1, r2: R.r2, c1: R.c1, c2: R.c2 }; if (dc && R.c1 === R.c2 && R.c1) R = { r1: R.r1, r2: R.r2, c1: R.c1 - 1, c2: R.c2 }; S.act(function () { var list = []; for (var r = R.r1 + dr; r <= R.r2; r++) for (var c = R.c1 + dc; c <= R.c2; c++) { var a = dr ? R.r1 : r, b = dc ? R.c1 : c; list.push([r, c, { v: K.shift(K.raw(S.sh, a, b), S.sh, r - a, c - b), s: own(S.sh, a, b) }]); } S.write(list); }); };
    S.fillAll = function (text: any) { var a = S.sel.a, v = K.raw(S.sh, a[0], a[1]); S.act(function () { var list: any[][] = []; S.sel.R.forEach(function (R) { var q = S.isAll("c", R) || S.isAll("r", R) ? S.real(R) : R; for (var r = q.r1; r <= q.r2; r++) for (var c = q.c1; c <= q.c2; c++) list.push([r, c, { v: K.shift(v, S.sh, r - a[0], c - a[1]) }]); }); S.write(list); }); };
    /** Moves cells; formulas that point at them follow, on every sheet. */
    S.moveCells = function (R, r, c, from?: any, copy?: any) { var src = from || S.sh, same = src === S.sh; S.act(function () { var F = Object.assign({ sh: src }, R), h = R.r2 - R.r1, w = R.c2 - R.c1, got = [], i, j; S.room(r + h, c + w); for (i = 0; i <= h; i++) for (j = 0; j <= w; j++) got.push([i, j, K.raw(src, R.r1 + i, R.c1 + j), own(src, R.r1 + i, R.c1 + j), K.note(src, R.r1 + i, R.c1 + j)]); var fol: any[][] = []; K.sheets().forEach(function (sh: any) { var L = K.lay(sh); for (var a = 0; a <= L.last; a++) { var x = L.rr[a]; if (!x) continue; for (var b = 0; b < L.ck.length; b++) { var v = x.f[L.ck[b]]; if (!K.isFx(v) || (sh === src && a >= R.r1 && a <= R.r2 && b >= R.c1 && b <= R.c2)) continue; var n = K.follow(v, sh, sh, F, S.sh, r, c); if (n !== v) fol.push([sh, a, b, n]); } } });
      var inner = got.map(function (g) { return K.isFx(g[2]) ? K.follow(g[2], S.sh, src, F, S.sh, r, c) : g[2]; }); S.write(got.map(function (g) { return [R.r1 + g[0], R.c1 + g[1], { v: "", s: null, n: "" }]; }), src); S.write(got.map(function (g, q) { return [r + g[0], c + g[1], { v: inner[q], s: g[3], n: g[4] }]; })); fol.forEach(function (f) { if (f[0] === S.sh && f[1] >= r && f[1] <= r + h && f[2] >= c && f[2] <= c + w) return; S.write([[f[1], f[2], { v: f[3] }]], f[0]); });
      var M = B.recs[src].f.mg || [], mv: CellArea[] = [], rest: any[] = []; M.forEach(function (t: any) { var m = K.range(t, src); if (m && m.r1 >= R.r1 && m.r2 <= R.r2 && m.c1 >= R.c1 && m.c2 <= R.c2) mv.push(m); else rest.push(t); }); if (mv.length) { if (!same) K.put(src, "sheet", { mg: rest }); K.put(S.sh, "sheet", { mg: (same ? rest : S.f().mg || []).concat(mv.map(function (m) { return K.token({ sh: S.sh, r1: m.r1 - R.r1 + r, r2: m.r2 - R.r1 + r, c1: m.c1 - R.c1 + c, c2: m.c2 - R.c1 + c }, S.sh); })) }); } }); S.pickR({ r1: r, c1: c, r2: r + R.r2 - R.r1, c2: c + R.c2 - R.c1 }); };
    function css(st: any) { var o = ""; if (st.b) o += "font-weight:700;"; if (st.i) o += "font-style:italic;"; if (st.u || st.k) o += "text-decoration:" + (st.u ? "underline " : "") + (st.k ? "line-through" : "") + ";"; if (st.c) o += "color:" + st.c + ";"; if (st.f) o += "background-color:" + st.f + ";"; if (st.fs) o += "font-size:" + st.fs + "pt;"; if (st.a) o += "text-align:" + ({ l: "left", c: "center", r: "right" } as Record<string, string>)[st.a] + ";"; if (st.w === 1) o += "white-space:pre-wrap;"; [["bt", "top"], ["br", "right"], ["bb", "bottom"], ["bl", "left"]].forEach(function (b) { if (st[b[0]] && (st as Record<string, any>)[b[0]][0]) o += "border-" + b[1] + ":" + ((st as Record<string, any>)[b[0]][0] === 2 ? 2 : 1) + "px solid " + ((st as Record<string, any>)[b[0]][1] || "#000000") + ";"; }); return o; } S.css = css;
    /** What is picked, for the clipboard: { html, text }. */
    S.copyOut = function () { var R = S.real(S.cur(), true), T = [], H = "", r, c, M: Record<string, number> = {}; for (r = R.r1; r <= R.r2; r++) { if (K.hidden(S.sh, r)) continue; var l = [], h = ""; for (c = R.c1; c <= R.c2; c++) { var cr = S.L().cr[c]; if (cr && cr.f.hide) continue; var t = K.shown(S.sh, r, c), st = K.look(S.sh, r, c), v = K.raw(S.sh, r, c), m = S.mergeAt(r, c), at0 = ""; l.push(/[\t\n"]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t); if (m) { if (M[m.t]) continue; M[m.t] = 1; at0 = (m.c2 > m.c1 ? ' colspan="' + (m.c2 - m.c1 + 1) + '"' : "") + (m.r2 > m.r1 ? ' rowspan="' + (m.r2 - m.r1 + 1) + '"' : ""); } var x = K.isFx(v) ? ' data-fx="' + esc(K.text(v, S.sh)) + '" data-at="' + r + "," + c + '"' : "", val = K.value(S.sh, r, c), s = css(st); if (typeof val === "number") x += ' data-v="' + val + '"'; if (st.nf) x += ' data-nf="' + esc(st.nf) + '"'; h += "<td" + at0 + x + (s ? ' style="' + esc(s) + '"' : "") + ">" + (st.l ? '<a href="' + esc(st.l) + '">' + esc(t) + "</a>" : esc(t).replace(/\n/g, "<br>")) + "</td>"; } T.push(l.join("\t")); H += "<tr>" + h + "</tr>"; } return { text: T.join("\n"), html: '<table data-sheet="' + B.id + '"><tbody>' + H + "</tbody></table>" }; };
    function onCopy(e: ClipboardEvent, cut: boolean) { if (E || dead) return; var t = e.target; if (t !== ta && !sc.contains(t) && t !== document.body && !box.contains(t as Node)) return; e.preventDefault(); var d = S.copyOut(); e.clipboardData!.setData("text/plain", d.text); e.clipboardData!.setData("text/html", d.html); var R = S.real(S.cur(), true); S.clip = { sh: S.sh, R: S.sel.R.slice(), one: R, cut: cut && B.edit, text: d.text, live: true, cells: null! }; var C0: any[][] = S.clip.cells = []; for (var r = R.r1; r <= R.r2; r++) { if (K.hidden(S.sh, r) && !cut) continue; var row = []; for (var c = R.c1; c <= R.c2; c++) row.push([K.raw(S.sh, r, c), own(S.sh, r, c), K.note(S.sh, r, c), r, c, K.value(S.sh, r, c), K.look(S.sh, r, c)]); C0.push(row); } S.clip.mg = merges().all.filter(function (m) { return m.r1 >= R.r1 && m.r2 <= R.r2 && m.c1 >= R.c1 && m.c2 <= R.c2; }).map(function (m) { return [m.r1 - R.r1, m.c1 - R.c1, m.r2 - R.r1, m.c2 - R.c1]; }); S.draw(); }
    root.addEventListener("copy", function (e) { onCopy(e, false); }); root.addEventListener("cut", function (e) { onCopy(e, true); });
    root.addEventListener("paste", function (e) { if (E || !B.edit || dead) return; var t = e.target; if (t !== ta && !box.contains(t as Node)) return; e.preventDefault(); var d = e.clipboardData, f = ([] as File[]).slice.call(d!.files || []), h = d!.getData("text/html"), x = d!.getData("text/plain"), only = Date.now() - (S.plain || 0) < 800; if (f.length && !x && !h) return S.tell("files", f); S.paste(h, x, only ? "v" : ""); });
    S.copy = function (cut: any) { S.focus(); (ta as HTMLElement).focus({ preventScroll: true }); document.execCommand(cut ? "cut" : "copy"); };
    /** how: "" all, "v" values, "s" the look, "f" formulas, "t" turned round */
    S.pasteFrom = function (how) { var mem = function () { if (S.clip) S.pasteClip(how); else snack("Press " + (MAC ? "\u2318V" : "Ctrl+V") + " to paste."); }; if (S.clip && S.clip.live) return mem(); if (!navigator.clipboard || !navigator.clipboard.read) return mem(); navigator.clipboard.read().then(function (its) { var it = its[0], get = function (t: string) { return it && it.types.indexOf(t) >= 0 ? it.getType(t).then(function (b) { return b.text(); }) : Promise.resolve(""); }; return Promise.all([get("text/html"), get("text/plain")]); }).then(function (r) { S.paste(r[0], r[1], how); }, mem); };
    S.paste = function (html, text, how) { if (S.clip && text && S.clip.text.replace(/\r/g, "") === text.replace(/\r/g, "") && S.clip.cells) return S.pasteClip(how); var T = html && /<t(able|r|d)\b/i.test(html) && how !== "v" ? S.fromHtml(html) : null; if (!T && html && /<t(able|r)\b/i.test(html)) T = S.fromHtml(html, true); if (!T) T = { rows: S.tsv(text || "").map(function (l) { return l.map(function (x) { return { t: x }; }); }), mg: [] }; if (T.rows.length) S.putTable(T, how); };
    S.tsv = function (t, sep) { sep = sep || "\t"; var out: any[][] = [[]], i = 0, cur = "", q = false; t = t.replace(/\r\n?/g, "\n").replace(/\n$/, ""); if (!t) return []; for (; i < t.length; i++) { var c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; } else if (c === '"' && !cur) q = true; else if (c === sep) { out[out.length - 1].push(cur); cur = ""; } else if (c === "\n") { out[out.length - 1].push(cur); cur = ""; out.push([]); } else cur += c; } if (q && sep === "\t") return t.split("\n").map(function (l) { return l.split("\t"); }); out[out.length - 1].push(cur); return out; };
    var pr = document.createElement("i"); function col2(v: string) { if (!v || /^(inherit|initial|transparent|windowtext|currentcolor|auto|none)$/i.test(v)) return ""; pr.style.color = ""; pr.style.color = v; var m = /rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)/.exec(pr.style.color) || null; if (!m) { if (!pr.style.color) return ""; return hex(v); } if (m[4] === "0") return ""; return "#" + [1, 2, 3].map(function (i) { return (+m![i]).toString(16).padStart(2, "0"); }).join(""); }
    /** A table from another page or program, as cells: { rows: [[{ t, v, fx, at, s }]], mg } */
    S.fromHtml = function (html: any, bare?: any) {
      var d = new DOMParser().parseFromString(html, "text/html"), tb = d.querySelector<HTMLTextAreaElement>("table"), out: any[][] = [], mg: number[][] = [], rules: Record<string, any> = []; if (!tb) return null; ([] as HTMLElement[]).forEach.call(d.querySelectorAll("style"), function (s) { s.textContent.replace(/<!--|-->/g, "").replace(/\.([\w-]+)\s*\{([^}]*)\}/g, function (_: any, n: any, b: any) { rules[n] = b; } as any); });
      ([] as HTMLElement[]).forEach.call(tb.rows, function (tr, r) { var c = 0; out[r] = out[r] || []; ([] as HTMLElement[]).forEach.call((tr as HTMLTableRowElement).cells, function (td) { while (out[r][c]) c++; var st = document.createElement("i"), s: any = {} as SState2, x: any, g; st.style.cssText = (String(td.className || "").split(/\s+/).map(function (n) { return rules[n] || ""; }).join(";")) + ";" + (tr.getAttribute("style") || "") + ";" + (td.getAttribute("style") || ""); ([] as HTMLElement[]).forEach.call(td.querySelectorAll("br"), function (b) { b.replaceWith("\n"); }); var a = td.querySelector("a[href]"), t = td.textContent.replace(/\u00a0/g, " "); if (!/data-sheet|pre-wrap/.test(html)) t = t.replace(/[ \t]*\n[ \t]+/g, " "); t = t.trim();
        if (!bare) { x = st.style; if (+x.fontWeight >= 600 || x.fontWeight === "bold" || td.tagName === "TH" || (td.querySelector("b,strong") && td.querySelector("b,strong").textContent.trim() === t && t)) s.b = 1; if (x.fontStyle === "italic") s.i = 1; if (/underline/.test(x.textDecoration) && !a) s.u = 1; if (/line-through/.test(x.textDecoration)) s.k = 1; if ((g = col2((x.color || td.getAttribute("color"))!)) && g !== "#000000") s.c = g; if ((g = col2((x.backgroundColor || (x.background && x.background.split(" ")[0]) || td.getAttribute("bgcolor"))!)) && g !== "#ffffff") s.f = g; if (/^(center|right|left)$/.test(x.textAlign || (td as HTMLTableCellElement).align)) s.a = (x.textAlign || (td as HTMLTableCellElement).align)[0]; if ((g = /([\d.]+)pt/.exec(x.fontSize)) && +g[1] !== 10 && +g[1] !== 11) s.fs = Math.round(+g[1]); if (x.whiteSpace === "pre-wrap" || x.whiteSpace === "normal" && /mso|google/.test(html)) s.w = 1; [["bt", "Top"], ["br", "Right"], ["bb", "Bottom"], ["bl", "Left"]].forEach(function (b) { var w = x["border" + b[1] + "Style"], cc = col2((x as Record<string, any>)["border" + b[1] + "Color"]); if (w && w !== "none" && w !== "hidden" && cc && !/^#(ccc|d0d0d0|cccccc|d4d4d4)/.test(cc)) s[b[0]] = [parseFloat((x as Record<string, any>)["border" + b[1] + "Width"]) >= 2 ? 2 : 1, cc]; }); if (a && /^https?:/i.test(a.getAttribute("href")!)) s.l = a.getAttribute("href")!; if ((g = td.getAttribute("data-nf"))) s.nf = g; }
        var o: OState = { t: t, s: Object.keys(s).length ? s : null } as OState; if ((g = td.getAttribute("data-fx"))) { o.fx = g; o.at = (td.getAttribute("data-at") || "0,0").split(",").map(Number); } if ((g = td.getAttribute("data-v"))) o.v = +g; if ((g = td.getAttribute("data-sheets-value"))) { try { var j = JSON.parse(g); if (typeof j["3"] === "number" && !/^0\d/.test(t)) o.v = j["3"]; } catch (e) {} } if ((g = td.getAttribute("data-sheets-numberformat"))) { try { var nf = JSON.parse(g)["2"]; if (nf && !bare) ((o.s = o.s || {}) as any).nf = nf; } catch (e) {} }
        var cs = Math.min(100, (td as HTMLTableCellElement).colSpan || 1), rs = Math.min(500, (td as HTMLTableCellElement).rowSpan || 1); if (cs > 1 || rs > 1) mg.push([r, c, r + rs - 1, c + cs - 1]); for (var i = 0; i < rs; i++) for (var k = 0; k < cs; k++) { out[r + i] = out[r + i] || []; out[r + i][c + k] = i || k ? { t: "", s: o.s } : o; } c += cs; }); });
      return { rows: out.filter(Boolean), mg: mg };
    };
    /** Puts a table in at the cell that is picked. at: [r, c]; sh: another sheet */
    S.putTable = function (T, how, at, sh) {
      sh = sh || S.sh; var R = at ? { r1: at[0], c1: at[1], r2: at[0], c2: at[1] } : S.cur(), h = T.rows.length, w = Math.max.apply(null, T.rows.map(function (l) { return l.length; }).concat(1)), list: any[][] = [];
      S.act(function () { S.room(R.r1 + h - 1, R.c1 + w - 1, sh); var rh = h, rw = w; if (h === 1 && w === 1 && !at) { rh = S.isAll("c", R) ? 1 : R.r2 - R.r1 + 1; rw = S.isAll("r", R) ? 1 : R.c2 - R.c1 + 1; }
        for (var i = 0; i < rh; i++) for (var j = 0; j < rw; j++) { var x = T.rows[i % h][j % w] || { t: "" }, r = R.r1 + i, c = R.c1 + j, f: { v: string | number | boolean; s: any } = {} as { v: any; s: any }, s = x.s ? Object.assign({}, x.s) : null; if (how !== "s") { if (x.fx && how !== "v") f.v = K.shift(K.stored(x.fx, sh), sh, r - x.at[0], c - x.at[1]); else if (x.v !== undefined) { f.v = x.v; if (!(s && s.nf)) { var g = X.input(x.t); if (g.nf && typeof g.v === "number") (s = s || {}).nf = g.nf; } } else { var n = X.input(x.t); f.v = n.fx ? K.stored(n.v, sh) : n.v; if (n.nf && how !== "v") (s = s || {}).nf = (s && s.nf) || n.nf; } } if (how !== "v" && how !== "f" && s) f.s = Object.assign({}, own(sh, r, c), s); else if (how === "v" && s && s.nf && !K.look(sh, r, c).nf) f.s = Object.assign({}, own(sh, r, c), { nf: s.nf }); list.push([r, c, f]); }
        S.write(list, sh); if (T.mg.length && how !== "v") K.put(sh, "sheet", { mg: (B.recs[sh].f.mg || []).concat(T.mg.map(function (m) { return K.token({ sh: sh, r1: R.r1 + m[0], c1: R.c1 + m[1], r2: Math.min(R.r1 + m[2], R.r1 + h - 1), c2: R.c1 + m[3] }, sh); })) }); });
      if (!at) S.pickR({ r1: R.r1, c1: R.c1, r2: Math.max(R.r2 < G().nr - 1 ? R.r2 : 0, R.r1 + h - 1), c2: Math.max(R.c2 < G().nc - 1 ? R.c2 : 0, R.c1 + w - 1) });
    };
    /* what was copied here goes in with its formulas and its look */
    S.pasteClip = function (how) {
      var Q = S.clip, R = S.cur(), a = Q.cells, h = a.length, w = h ? a[0].length : 0; if (!h || !B.edit) return; if (Q.cut) { S.clip = null!; if (!B.recs[Q.sh] || B.recs[Q.sh].f.x) return; return S.moveCells(Q.one, R.r1, R.c1, Q.sh); }
      if (how === "t") { a = a[0].map(function (_: any, j: any) { return a.map(function (l) { return l[j]; }); }); var t = h; h = w; w = t; } var rh = Math.max(1, S.isAll("c", R) ? 1 : Math.floor((R.r2 - R.r1 + 1) / h)), rw = Math.max(1, S.isAll("r", R) ? 1 : Math.floor((R.c2 - R.c1 + 1) / w)), to = { r1: R.r1, c1: R.c1, r2: R.r1 + rh * h - 1, c2: R.c1 + rw * w - 1 };
      S.act(function () { S.room(to.r2, to.c2); var list = [], i: number, j: number; for (i = 0; i < rh * h; i++) for (j = 0; j < rw * w; j++) { var x = a[i % h][j % w], r = R.r1 + i, c = R.c1 + j, f: MathNode = {} as MathNode, v = x[0]; if (how === "v") { v = x[5]; f.v = v === null || X.isErr(v) || (v && typeof v === "object") ? (v === null ? "" : X.show(v)) : typeof v === "string" && /^[=']/.test(v) ? "'" + v : v; if (x[6].nf || K.isFx(x[0])) { var nf = x[6].nf || K.nfAt(Q.sh, x[3], x[4]); if (nf && !K.look(S.sh, r, c).nf) f.s = Object.assign({}, own(S.sh, r, c), { nf: nf }); } } else { if (how !== "s") f.v = K.isFx(v) ? K.shift(v, Q.sh, r - x[3], c - x[4], undefined, S.sh) : v; if (how !== "f") f.s = Q.sh === S.sh ? x[1] : x[1] || (Object.keys(x[6]).length ? x[6] : null); if (!how && x[2]) f.n = x[2]; } list.push([r, c, f]); } S.write(list);
        if (Q.mg!.length && !how) { var M = (S.f().mg || []).slice(); for (i = 0; i < rh; i++) for (j = 0; j < rw; j++) Q.mg!.forEach(function (m) { M.push(K.token({ sh: S.sh, r1: R.r1 + i * h + m[0], c1: R.c1 + j * w + m[1], r2: R.r1 + i * h + m[2], c2: R.c1 + j * w + m[3] }, S.sh)); }); K.put(S.sh, "sheet", { mg: M.filter(function (x: any, i: any) { return M.indexOf(x) === i; }) }); } }); S.pickR(to);
    };

    /* ================================================================ on and off the page */
    var people: { at: any[]; color: any; name: any }[] = []; title.addEventListener("input", function () { if (o.onTitle) o.onTitle((title as HTMLInputElement).value); }); title.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter" || e.key === "Escape") { e.preventDefault(); title.blur(); S.focus(); } }); (title as HTMLInputElement).readOnly = !B.own || !B.edit;
    var ro = window.ResizeObserver ? new ResizeObserver(function () { geo = null!; S.draw(); S.tell("room"); }) : null; if (ro) ro.observe(box); var mo = new MutationObserver(function () { setTimeout(S.colors, 30); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-look", "class", "style"] }); var mq = matchMedia("(prefers-color-scheme: dark)"); mq.addEventListener("change", S.colors); if (document.fonts) document.fonts.ready.then(function () { widths.clear(); S.dirty(true); });
    /* a day passes, and NOW() goes on */
    var clock = setInterval(function () { if (document.hidden || E) return; K.stale(true); S.draw(); }, 60000); function away() { if (document.hidden && ht) S.words(); } document.addEventListener("visibilitychange", away);
    root.classList.toggle("sx-ro", !B.edit); S.Z = ui.z || 1; S.colors(); PARTS.forEach(function (p: (a0: SState) => void) { p(S); }); S.open(ui.sh && B.recs[ui.sh] && !B.recs[ui.sh].f.hide ? ui.sh : S.sheets()[0]);
    return {
      S: S, focus: S.focus, name: function (t: any) { if (document.activeElement !== title) (title as HTMLInputElement).value = t || ""; }, who: function (L: any) { people = L; S.people = L; S.tell("who", L); S.draw(); },
      put: function (t: any) { if (E) return S.insert(String(t)); S.act(function () { S.type(S.sh, S.sel.a[0], S.sel.a[1], String(t)); }); S.go(1, 0); }, html: function () { K.begin(1500); return K.html(); }, files: function (f: any) { S.tell("files", f); },
      flush: function () { if (E) (S.end)(); if (ht) S.words(); B.leave(); },
      destroy: function () { if (E) (S.end)(); if (ht) S.words(); dead = true; clearInterval(clock); clearInterval(scrollT); if (ro) ro.disconnect(); mo.disconnect(); mq.removeEventListener("change", S.colors); document.removeEventListener("visibilitychange", away); S.tell("destroy"); B.close(); root.remove(); }
    };
  } };
})();
