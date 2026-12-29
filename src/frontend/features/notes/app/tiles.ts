import type { Pane, Tile, TileBox } from "@/view-models/notes-page.ts";

type Rect = { x: number; y: number; w: number; h: number };
type Side = "left" | "right" | "top" | "bottom";
type Zone = { at: string; side: Side | "mid" | "sort"; r: Rect };
type Gut = { box: TileBox; i: number; j: number; r: Rect; row: boolean; now: number[]; min: number[]; rest: number[]; dir: number };
interface Sorter { rows: number; begin: () => void; move: (e: PointerEvent) => void; rest: () => void; drop: () => void; end: () => void }

NotesApp.part(function (App) {
  "use strict";
  var $ = App.$, $$ = App.$$, U = App.U, app = App.app, clamp = App.clamp, el = App.el, esc = App.esc, panes = App.panes, saveLayout = App.saveLayout, syncTabs = App.syncTabs;
  App.tileUp = tileUp; App.tileDrag = tileDrag; App.tileHint = tileHint; App.tileHas = has; App.tileOn = able; App.snapMenu = snapMenu; App.untile = untile;
  App.tileShow = tileShow; App.tileMin = tileMin; App.tileMax = tileMax;

  var GAP = 5, guts: HTMLElement[] = [], seen: Gut[] = [], ended = 0, hint: Zone | null = null;

  function able() { return !App.PANE && innerWidth > 900; }
  function leaves(t: Tile | null | undefined): string[] { return !t ? [] : typeof t === "string" ? [t] : ([] as string[]).concat.apply([], t.a.map(leaves)); }
  var BAR = 42, max = "", maxed = 0, bar: HTMLElement | null = null;
  function has(id: string) { return able() && (leaves(U.tiles).indexOf(id) >= 0 || max === id || mini(id)); }
  function mini(id: string) { return id === "ai" ? !!U.aiMin : panes().some(function (p: Pane) { return p.k === id && !!p.m; }); }
  function low() { return (open("split") ? panes().filter(function (p: Pane) { return p.m; }).map(function (p: Pane) { return p.k!; }) : []).concat(U.aiMin && open("ai") && !app.classList.contains("ai-board") ? ["ai"] : []); }
  function open(id: string) { var x = $("#" + id); return !!x && !x.hidden && getComputedStyle(x).display !== "none"; }
  function sound(t: any): boolean { return typeof t === "string" || !!t && (t.d === "row" || t.d === "col") && Array.isArray(t.a) && t.a.length > 0 && Array.isArray(t.s) && t.s.length === t.a.length && t.s.every(function (n: any) { return typeof n === "number" && n > 0; }) && t.a.every(sound); }

  function drop(t: Tile, id: string): Tile | null {
    if (typeof t === "string") return t === id ? null : t;
    var a: Tile[] = [], s: number[] = [];
    t.a.forEach(function (k, i) {
      var n = drop(k, id); if (!n) return;
      if (typeof n !== "string" && n.d === (t as TileBox).d) { var sum = n.s.reduce(add, 0); n.a.forEach(function (m, j) { a.push(m); s.push((t as TileBox).s[i] * (n as TileBox).s[j] / sum); }); }
      else { a.push(n); s.push(t.s[i]); }
    });
    return !a.length ? null : a.length === 1 ? a[0] : { d: t.d, a: a, s: s };
  }
  function add(a: number, b: number) { return a + b; }
  function swap(t: Tile, x: string, y: string): Tile { return typeof t === "string" ? (t === x ? y : t === y ? x : t) : { d: t.d, a: t.a.map(function (k) { return swap(k, x, y); }), s: t.s.slice() }; }
  function put(t: Tile, at: string, side: Side, id: string): Tile {
    var d: "row" | "col" = side === "left" || side === "right" ? "row" : "col", first = side === "left" || side === "top";
    if (t === at) return { d: d, a: first ? [id, t] : [t, id], s: [1, 1] };
    if (typeof t === "string") return t;
    var a: Tile[] = [], s: number[] = [];
    t.a.forEach(function (k, i) {
      if (k === at && (t as TileBox).d === d) { var w = (t as TileBox).s[i] / 2; if (first) a.push(id, k); else a.push(k, id); s.push(w, w); }
      else { a.push(put(k, at, side, id)); s.push((t as TileBox).s[i]); }
    });
    return { d: t.d, a: a, s: s };
  }
  function edge(t: Tile, side: Side, id: string, part: number): Tile {
    var d: "row" | "col" = side === "left" || side === "right" ? "row" : "col", first = side === "left" || side === "top";
    if (typeof t !== "string" && t.d === d) { var w = t.s.reduce(add, 0) * part / (1 - part); return { d: d, a: first ? [id as Tile].concat(t.a) : t.a.concat(id), s: first ? [w].concat(t.s) : t.s.concat(w) }; }
    return { d: d, a: first ? [id, t] : [t, id], s: first ? [part, 1 - part] : [1 - part, part] };
  }

  function stage(): Rect {
    var a = app.getBoundingClientRect(), s = $("#side"), x = a.left;
    if (s && getComputedStyle(s).position !== "fixed") { var r = s.getBoundingClientRect(); if (r.width) x = Math.max(x, r.right); }
    return { x: x, y: a.top, w: a.right - x, h: a.bottom - a.top - (low().length ? BAR : 0) };
  }
  function docked() { return open("ai") && !U.aiMin && (U.aiView || "dock") === "dock" && !app.classList.contains("ai-board"); }
  function loose(t: Tile | null | undefined) { var L = leaves(t); return open("split") ? panes().filter(function (p: Pane) { return L.indexOf(p.k!) < 0 && !p.m; }).length : 0; }
  function full(): Tile {
    var S = stage(), t: Tile = U.tiles && sound(U.tiles) ? U.tiles : "note", list = !!loose(t);
    if (leaves(t).indexOf("note") < 0) t = edge(t, "left", "note", .5);
    if (list && leaves(t).indexOf("list") < 0) t = edge(t, "right", "list", clamp(Math.min(U.splitW || Math.min(innerWidth * .42, 620), S.w - 380) / S.w, .15, .7));
    if (open("outline") && leaves(t).indexOf("outline") < 0) t = edge(t, "right", "outline", clamp(260 / S.w, .1, .4));
    if (docked() && !list && leaves(t).indexOf("ai") < 0) t = edge(t, "right", "ai", clamp((U.aiW || 380) / S.w, .15, .6));
    return t;
  }
  function shown(t: Tile) {
    var P = open("split") ? panes().filter(function (p: Pane) { return !p.m; }).map(function (p: Pane) { return p.k!; }) : [], n = loose(t);
    return leaves(t).filter(function (l) { return l === "note" ? true : l === "list" ? n > 0 : l === "outline" ? open("outline") : l === "ai" ? docked() : P.indexOf(l) >= 0; });
  }
  function need(t: Tile, on: string[], wide: boolean): number {
    if (typeof t === "string") return on.indexOf(t) < 0 ? 0 : wide ? (t === "note" ? 400 : t === "list" || t === "ai" ? 290 : t === "outline" ? 220 : 260) : t === "note" ? 360 : 150;
    var L = t.a.map(function (k) { return need(k, on, wide); }); return !wide && t.d === "col" ? L.reduce(add, 0) : Math.max.apply(null, L);
  }
  function fit(s: number[], m: number[], len: number) {
    var all = m.reduce(add, 0); if (all >= len) return m.map(function (x) { return x * len / all; });
    var held: boolean[] = s.map(function () { return false; }), w: number[] = [], again = true;
    while (again) {
      again = false; var room = len, sum = 0; s.forEach(function (x, i) { if (held[i]) room -= m[i]; else sum += x; });
      w = s.map(function (x, i) { return held[i] ? m[i] : room * x / sum; }); w.forEach(function (x, i) { if (!held[i] && x < m[i] - .01) held[i] = again = true; });
    }
    return w;
  }
  function measure(t: Tile) {
    var on = shown(t), at: Record<string, Rect> = {}, G: Gut[] = [];
    var go = function (n: Tile, r: Rect) {
      if (typeof n === "string") { at[n] = r; return; }
      var K = n.a.map(function (_, i) { return i; }).filter(function (i) { return leaves(n.a[i]).some(function (l) { return on.indexOf(l) >= 0; }); });
      var least = function (wide: boolean) { return K.map(function (i) { return need(n.a[i], on, wide); }); }, row = n.d === "row" && least(true).reduce(add, 0) <= r.w, len = row ? r.w : r.h, min = least(row);
      var home = K.findIndex(function (i) { return leaves(n.a[i]).indexOf("note") >= 0; }), wide = least(true), O = K.filter(function (_, q) { return q !== home; }), widest = Math.max.apply(null, wide.filter(function (_, q) { return q !== home; }));
      if (n.d === "row" && !row && K.length > 2 && home >= 0 && wide[home] + widest <= r.w) {
        var me = K[home], left = home > (K.length - 1) / 2, all = O.reduce(function (m, i) { return m + n.s[i]; }, 0), two = fit([n.s[me], all], [wide[home], widest], r.w), x = left ? r.x : r.x + two[0], y = r.y, H = fit(O.map(function (i) { return n.s[i]; }), O.map(function (i) { return need(n.a[i], on, false); }), r.h), cut = n.s.slice();
        go(n.a[me], { x: left ? r.x + two[1] : r.x, y: r.y, w: two[0], h: r.h }); O.forEach(function (i, q) { go(n.a[i], { x: x, y: y, w: two[1], h: H[q] }); y += H[q]; cut[i] = n.s[i] * two[1] / all; }); cut[me] = two[0];
        G.push({ box: n, i: me, j: O[0], row: true, now: cut, min: [wide[home], widest], rest: O, dir: left ? -1 : 1, r: { x: r.x + (left ? two[1] : two[0]) - 5, y: r.y, w: 10, h: r.h } }); return;
      }
      var sum = K.reduce(function (m, i) { return m + n.s[i]; }, 0), p = 0, W = fit(K.map(function (i) { return n.s[i]; }), min, len), now = n.s.map(function (x) { return x * len / sum; }); K.forEach(function (i, q) { now[i] = W[q]; });
      K.forEach(function (i, q) {
        var w = W[q]; go(n.a[i], row ? { x: r.x + p, y: r.y, w: w, h: r.h } : { x: r.x, y: r.y + p, w: r.w, h: w }); p += w;
        if (q < K.length - 1) G.push({ box: n, i: i, j: K[q + 1], row: row, now: now, min: [min[q], min[q + 1]], rest: [K[q + 1]], dir: 1, r: row ? { x: r.x + p - 5, y: r.y, w: 10, h: r.h } : { x: r.x, y: r.y + p - 5, w: r.w, h: 10 } });
      });
    };
    go(t, stage()); return { at: at, guts: G };
  }

  function flag(x: Element, c: string, on: boolean) { if (x.classList.contains(c) !== on) x.classList.toggle(c, on); }
  function set(x: HTMLElement, r: Rect) { x.style.setProperty("--tx", r.x + "px"); x.style.setProperty("--ty", r.y + "px"); x.style.setProperty("--tw", Math.max(0, r.w) + "px"); x.style.setProperty("--th", Math.max(0, r.h) + "px"); }
  function tileUp() {
    if (U.tiles && !sound(U.tiles)) U.tiles = null;
    if (U.tiles) {
      var P = panes().map(function (p: Pane) { return p.k!; }), t: Tile | null = U.tiles;
      leaves(t).forEach(function (l) { if (["note", "list", "ai", "outline"].indexOf(l) < 0 && P.indexOf(l) < 0 && t) t = drop(t, l); });
      U.tiles = t; var L = leaves(t);
      if (!t || L.indexOf("ai") < 0 && L.every(function (l) { return l === "note" || l === "list"; }) && (typeof t === "string" || t.d === "row" && t.a[0] === "note")) U.tiles = null;
    }
    var many = panes().length; if (max && (many > maxed || (max === "ai" ? !open("ai") || U.aiMin : max !== "note" && (mini(max) || !open("split") || !panes().some(function (p: Pane) { return p.k === max; }))))) max = ""; maxed = Math.min(maxed, many);
    var L0 = able() ? low() : [], on = able() && (!!U.tiles || !!max || !!L0.length), split = $("#split"), main = $("#main"), ai = $("#ai"), ol = $("#outline");
    flag(app, "tiled", on); flag(app, "tl-one", on && !!max); dock(L0); buttons();
    [main, ai].concat($$("#split .sp-card")).forEach(function (x) { if (!x) return; var id = x === main ? "note" : x === ai ? "ai" : x.getAttribute("data-k")!; flag(x, "tl-min", on && L0.indexOf(id) >= 0); flag(x, "tl-max", on && max === id); });
    if (split) flag(split, "tl-up", on && !!max && max !== "note" && max !== "ai");
    if (!on) { [main, split, ai, ol].concat($$("#split .sp-card.tile")).forEach(function (x) { if (x) flag(x, "tile", false); }); if (split) flag(split, "tl-off", false); guts.forEach(function (g) { g.remove(); }); guts = []; return; }
    var f = full(); if (U.tiles) U.tiles = f; var M = measure(f); if (max) { M.at[max] = stage(); M.guts = []; } var A = app.getBoundingClientRect(), local = function (r: Rect) { return { x: r.x - A.left, y: r.y - A.top, w: r.w, h: r.h }; };
    var place = function (x: HTMLElement | null, r: Rect | undefined) { if (!x) return; flag(x, "tile", !!r); if (r) set(x, local(r)); };
    place(main, M.at.note); place(ol, M.at.outline);
    if (split) { flag(split, "tl-off", !M.at.list); place(split, M.at.list || { x: A.left, y: A.top, w: 0, h: 0 }); }
    var tab = app.classList.contains("ai-tab"), lr = M.at.list; place(ai, M.at.ai || (tab && lr ? { x: lr.x, y: lr.y, w: lr.w - 1, h: lr.h - 47 } : undefined));
    $$("#split .sp-card").forEach(function (c) {
      var r = M.at[c.getAttribute("data-k")!]; flag(c, "tile", !!r); if (!r) return;
      var w = { x: r.x + GAP, y: r.y + GAP, w: r.w - GAP * 2, h: r.h - GAP * 2 }; set(c, w); if (c.classList.contains("sp-full")) return;
      var b = c.getBoundingClientRect(), dx = w.x - b.left, dy = w.y - b.top; if (Math.abs(dx) > .5 || Math.abs(dy) > .5) set(c, { x: w.x + dx, y: w.y + dy, w: w.w, h: w.h });
    });
    seen = M.guts; while (guts.length > seen.length) guts.pop()!.remove();
    seen.forEach(function (g, i) { var x = guts[i]; if (!x) { x = guts[i] = el("div", "tl-gut"); x.setAttribute("aria-hidden", "true"); app.appendChild(x); } flag(x, "col", !g.row); x.dataset.i = String(i); set(x, local(g.r)); });
  }
  var due = 0;
  function soon() { if (!due) due = requestAnimationFrame(function () { due = 0; if (U.tiles || max || low().length) tileUp(); }); }

  app.addEventListener("pointerdown", function (e: PointerEvent) {
    var h = (e.target as HTMLElement).closest<HTMLElement>(".tl-gut"); if (!h || e.button) return; e.preventDefault();
    var g = seen[+h.dataset.i!], row = g.row, n = g.box, p0 = row ? e.clientX : e.clientY, v = veil(row ? "col-resize" : "row-resize", e.pointerId); h.classList.add("on");
    n.s = g.now.slice(); var a0 = n.s[g.i], b0 = g.rest.reduce(function (m, k) { return m + g.now[k]; }, 0);
    var mv = function (ev: PointerEvent) { var d = clamp(((row ? ev.clientX : ev.clientY) - p0) * g.dir, Math.min(0, g.min[0] - a0), Math.max(0, b0 - g.min[1])); n.s[g.i] = a0 + d; g.rest.forEach(function (k) { n.s[k] = g.now[k] * (b0 - d) / b0; }); soon(); };
    var up = function () { v.remove(); h!.classList.remove("on"); tileUp(); saveLayout(); };
    v.addEventListener("pointermove", mv); v.addEventListener("pointerup", up); v.addEventListener("pointercancel", up);
  });
  app.addEventListener("dblclick", function (e: MouseEvent) { var h = (e.target as HTMLElement).closest<HTMLElement>(".tl-gut"); if (!h) return; var g = seen[+h.dataset.i!], m = (g.box.s[g.i] + g.box.s[g.j]) / 2; g.box.s[g.i] = g.box.s[g.j] = m; tileUp(); saveLayout(); });

  function veil(cursor: string, id: number) { var v = el("div", "tl-veil"); v.style.cursor = cursor; document.body.appendChild(v); try { v.setPointerCapture(id); } catch (x) {} return v; }
  function part(r: Rect, side: Side | "mid" | "sort", f: number): Rect {
    return side === "left" ? { x: r.x, y: r.y, w: r.w * f, h: r.h } : side === "right" ? { x: r.x + r.w * (1 - f), y: r.y, w: r.w * f, h: r.h } : side === "top" ? { x: r.x, y: r.y, w: r.w, h: r.h * f } : side === "bottom" ? { x: r.x, y: r.y + r.h * (1 - f), w: r.w, h: r.h * f } : r;
  }
  function nearest(r: Rect, x: number, y: number) { var L: [Side, number][] = [["left", (x - r.x) / r.w], ["right", (r.x + r.w - x) / r.w], ["top", (y - r.y) / r.h], ["bottom", (r.y + r.h - y) / r.h]]; return L.sort(function (a, b) { return a[1] - b[1]; })[0]; }
  function rim(x: number, y: number): Zone | null {
    var S = stage(), px: [Side, number][] = [["left", x - S.x], ["right", S.x + S.w - x], ["top", y - S.y], ["bottom", S.y + S.h - y]], m = px.sort(function (a, b) { return a[1] - b[1]; })[0];
    return m[1] < 18 ? { at: "", side: m[0], r: part(S, m[0], 1 / 3) } : null;
  }
  function zone(id: string, x: number, y: number, rows: number): Zone | null {
    var t = full(), M = measure(t).at, mine = !!U.tiles && leaves(U.tiles).indexOf(id) >= 0, panel = id !== "ai", inList = panel && !mine, e = rim(x, y); if (e) return e;
    var at = Object.keys(M).filter(function (k) { var r = M[k]; return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; })[0]; if (!at || at === id) return null;
    var r = M[at], n = nearest(r, x, y);
    if (at === "list") {
      if (inList) return rows < 2 ? null : (n[0] === "left" || n[0] === "right") && n[1] < .2 ? { at: at, side: n[0], r: part(r, n[0], .5) } : { at: at, side: "sort", r: r };
      return n[1] < .2 ? { at: at, side: n[0], r: part(r, n[0], .5) } : { at: at, side: "mid", r: r };
    }
    var mid = mine || panel && ["note", "ai", "outline"].indexOf(at) < 0;
    return mid && n[1] > .28 ? { at: at, side: "mid", r: r } : { at: at, side: n[0], r: part(r, n[0], .5) };
  }
  function land(id: string, z: Zone) {
    var t = full(), it = panes().filter(function (p: Pane) { return p.k === id; })[0]; if (it) { delete it.c; delete it.p; }
    if (id === "ai") { U.aiView = "dock"; U.sideTab = z.side === "mid" && z.at === "list" ? "ai" : "split"; }
    if (z.side === "mid") { if (z.at === "list") t = drop(t, id) || "note"; else t = swap(t, id, z.at); }
    else if (z.at) t = put(drop(t, id) || "note", z.at, z.side as Side, id); else t = edge(drop(t, id) || "note", z.side as Side, id, 1 / 3);
    if (id === "ai") U.aiMin = false; U.tiles = t; done(id);
  }
  function done(id: string) { if (id === "ai") App.applyAiView(); syncTabs(); tileUp(); saveLayout(); }
  function untile(id: string) { if (U.tiles) U.tiles = drop(U.tiles, id); done(id); }
  function snapMenu(id: string, b: HTMLElement) {
    var go = function (side: Side) { return function () { land(id, { at: "", side: side, r: stage() }); }; };
    App.menuAt(b, [["snapL", "Left", go("left")], ["snapR", "Right", go("right")], ["snapT", "Top", go("top")], ["snapB", "Bottom", go("bottom")]], { right: true });
  }

  var ghost: HTMLElement | null = null;
  function paint(z: Zone | null) {
    if (!z || z.side === "sort") { if (ghost) ghost.classList.remove("on"); return; }
    if (!ghost) { ghost = el("div", "tl-ghost"); document.body.appendChild(ghost); }
    set(ghost, { x: z.r.x + GAP, y: z.r.y + GAP, w: z.r.w - GAP * 2, h: z.r.h - GAP * 2 }); ghost.offsetWidth; ghost.classList.add("on");
  }
  function clear() { if (ghost) ghost.remove(); ghost = null; }
  function tileHint(x: number | null, y?: number) {
    if (x != null) { hint = able() ? rim(x, y!) : null; return paint(hint); }
    var z = hint; hint = null; clear(); if (z) land("ai", z);
  }
  function tileDrag(e: PointerEvent, id: string, name: string, sort?: Sorter | null) {
    var x0 = e.clientX, y0 = e.clientY, go = false, v: HTMLElement | null = null, chip: HTMLElement | null = null, z: Zone | null = null, pid = e.pointerId;
    var mv = function (ev: PointerEvent) {
      if (ev.pointerId !== pid) return;
      if (!go) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return; if (!able() && (!sort || sort.rows < 2)) return end();
        go = true; if (max) { max = ""; syncTabs(); tileUp(); } v = veil("grabbing", pid); document.body.classList.add("sorting"); if (sort && sort.rows > 1) sort.begin();
        chip = el("div", "tl-chip"); chip.innerHTML = esc(name); document.body.appendChild(chip);
      }
      ev.preventDefault(); z = able() ? zone(id, ev.clientX, ev.clientY, sort ? sort.rows : 0) : { at: "list", side: "sort", r: stage() };
      var sorting = !!z && z.side === "sort"; if (sort && sort.rows > 1) { if (sorting) sort.move(ev); else sort.rest(); }
      chip!.hidden = sorting; chip!.style.transform = "translate(" + (ev.clientX + 14) + "px," + (ev.clientY + 14) + "px)"; paint(z);
    };
    var end = function () {
      removeEventListener("pointermove", mv); removeEventListener("pointerup", up); removeEventListener("pointercancel", end); removeEventListener("keydown", key, true);
      if (!go) return; ended = Date.now(); if (v) v.remove(); if (chip) chip.remove(); clear(); document.body.classList.remove("sorting"); if (sort && sort.rows > 1) sort.end();
    };
    var up = function (ev: PointerEvent) { if (ev.pointerId !== pid) return; var did = go, to = z; end(); if (!did || !to) return; if (to.side === "sort") sort!.drop(); else land(id, to); };
    var key = function (ev: KeyboardEvent) { if (ev.key === "Escape" && go) { ev.preventDefault(); ev.stopPropagation(); end(); } };
    addEventListener("pointermove", mv); addEventListener("pointerup", up); addEventListener("pointercancel", end); addEventListener("keydown", key, true);
  }
  addEventListener("click", function (e) { if (Date.now() - ended < 250) { ended = 0; e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener("pointerdown", function (e) {
    if (e.button || e.pointerType === "touch" || !able()) return; var x = e.target as HTMLElement; if (!x.closest) return;
    var tab = x.closest('#split [data-sp="tab-ai"]'), head = x.closest("#ai .pane-h"); if (!tab && (!head || x.closest("button") || U.aiView === "float" || app.classList.contains("ai-board"))) return;
    if (head) e.preventDefault(); tileDrag(e, "ai", "AI");
  });

  function tileShow(id: string) {
    var had = max; if (max && max !== id) max = ""; var was = mini(id); if (id === "ai") U.aiMin = false; else panes().forEach(function (p: Pane) { if (p.k === id) delete p.m; });
    if (was || had !== max) { if (id === "ai" && was && (U.aiView || "dock") === "dock") U.sideTab = "ai"; syncTabs(); tileUp(); if (was) saveLayout(); }
  }
  function tileMin(id: string) { if (max === id) max = ""; if (id === "ai") U.aiMin = true; else panes().forEach(function (p: Pane) { if (p.k === id) { p.m = 1; delete p.p; } }); if (id !== "ai") App.setSplit(true); syncTabs(); tileUp(); saveLayout(); }
  function tileMax(id: string) { max = max === id ? "" : id; maxed = panes().length; var it = panes().filter(function (p: Pane) { return p.k === id; })[0]; if (it && it.c) { delete it.c; App.setSplit(true); } syncTabs(); tileUp(); }
  function idOf(x: Element) { var c = x.closest(".sp-card"); return c ? c.getAttribute("data-k")! : x.closest("#main") ? "note" : "ai"; }
  function buttons() {
    $$('[data-win="max"]').forEach(function (b) { var on = max === idOf(b), t = on ? "Restore" : "Maximize"; if (b.getAttribute("aria-label") === t) return; b.setAttribute("aria-label", t); b.setAttribute("data-tip", t); b.innerHTML = App.ic(on ? "winBack" : "winMax"); });
  }
  function dock(L: string[]) {
    if (!L.length) { if (bar) bar.remove(); bar = null; return; }
    if (!bar) { bar = el("div", "tl-bar"); bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", "Minimized"); app.appendChild(bar); }
    var S = stage(), A = app.getBoundingClientRect(); set(bar, { x: S.x - A.left, y: S.y + S.h - A.top, w: S.w, h: BAR });
    var html = L.map(function (id) {
      var c = id === "ai" ? null : $('#split .sp-card[data-k="' + id + '"] .sp-ch'), i = c && c.querySelector<HTMLElement>(":scope>svg,:scope>.fi"), name = c ? c.querySelector("b")!.textContent : "AI";
      return '<div class="sp-tb" role="tab" tabindex="0" aria-selected="false" data-id="' + esc(id) + '">' + (i ? i.outerHTML : App.ic("spark")) + "<span>" + esc(name || "") + '</span><button type="button" data-out aria-label="Close" data-tip="Close">' + App.ic("x") + "</button></div>";
    }).join(""); if (bar.dataset.h !== html) { bar.dataset.h = html; bar.innerHTML = html; }
  }
  app.addEventListener("click", function (e: MouseEvent) {
    var x = e.target as HTMLElement, w = x.closest("[data-win]"), t = x.closest<HTMLElement>(".tl-bar .sp-tb");
    if (w) { e.stopPropagation(); return w.getAttribute("data-win") === "min" ? tileMin(idOf(w)) : tileMax(idOf(w)); }
    if (!t) return; var id = t.dataset.id!; if (!x.closest("[data-out]")) return tileShow(id);
    if (id === "ai") return App.togglePane("ai", false); var P = panes(), i = P.findIndex(function (p: Pane) { return p.k === id; }); if (i >= 0) P.splice(i, 1); saveLayout(); App.setSplit(P.length > 0);
  }, true);
  app.addEventListener("keydown", function (e: KeyboardEvent) { var t = (e.target as HTMLElement).closest<HTMLElement>(".tl-bar .sp-tb"); if (t && t === e.target && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); tileShow(t.dataset.id!); } });
  app.addEventListener("dblclick", function (e: MouseEvent) { var x = e.target as HTMLElement, h = x.closest(".sp-card:not(.sp-full) .sp-ch,#ai .pane-h"); if (h && able() && !x.closest("button") && !app.classList.contains("ai-board")) tileMax(idOf(h)); });

  new MutationObserver(soon).observe(app, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(soon).observe($("#outline"), { attributes: true, attributeFilter: ["hidden"] });
  var ro = new ResizeObserver(soon); ro.observe(app); ro.observe($("#side")); addEventListener("resize", function () { syncTabs(); tileUp(); });
  tileUp();
});
