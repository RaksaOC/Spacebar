
import type { MathNode } from "@/view-models/maths.ts";

export interface StepsMade {
  x: string;
  y: any;
  eq: any;
  u: string | undefined;
  k: string;
  l: string;
  s: { r: string; m: string; w: string; d: string }[];
  a: string;
  ok: boolean;
  names?: Record<string, string>;
  v?: unknown;
}

export interface WaysWord {
  h?: string;
  l: string;
  s: { r: string; m: string; w: string; d: string }[];
  a: string;
  ok?: boolean;
  x?: string;
  y?: MathNode;
  eq?: MathNode;
  u?: string;
  k?: string;
  names?: Record<string, string>;
  v?: unknown;
  only?: boolean;
  newton?: boolean;
}

export interface MineWord {
  h?: string;
  l: string;
  s: { r: string; m: string; w: string; d: string }[];
  a: string;
  ok?: boolean;
  x?: string;
  y?: MathNode;
  eq?: MathNode;
  u?: string;
  k?: string;
  names?: Record<string, string>;
  v?: unknown;
  only?: boolean;
  newton?: boolean ;
  own?: boolean;
}

export interface PanelOptions {
  tex?: string | undefined;
  put: (html: string, btn: HTMLElement, title: string) => void;
  close: () => void;
  fit?: () => void;
  alone?: boolean;
}

export interface ShowWord {
  h?: string;
  l: string;
  s: { r: string; m: string; w: string; d: string }[];
  a: string;
  ok?: boolean;
  x?: string;
  y?: MathNode;
  eq?: MathNode;
  u?: string;
  k?: string;
  names?: Record<string, string>;
  v?: unknown;
  only?: boolean;
  newton?: boolean ;
  own?: any;
}

export interface BoxesWord {
  h?: string;
  l: string;
  s: { r: string; m: string; w: string; d: string }[];
  a: string;
  ok?: boolean;
  x?: string;
  y?: MathNode;
  eq?: MathNode;
  u?: string;
  k?: string;
  only?: boolean;
  names?: { };
  newton?: boolean;
}

export interface OwnWorkRow {
  i: { focus: any; value: any ; setAttribute?: (a0?: any, a1?: any) => void } ;
  l?: HTMLLabelElement;
  k?: HTMLElement;
  m?: HTMLElement;
}

export interface PState {
  steps: string;
  book: string;
  all: string;
  ans: string;
  plus: string;
  x: string;
  next: string;
  num: string;
  abc: string;
  yes: string;
  pen: string;
  ask: string;
}
export interface CurState {
  h?: string;
  l?: string;
  s: { r: string; m: string; w: string; d: string }[];
  a: string;
  ok?: boolean;
  x?: string;
  y?: MathNode;
  eq?: MathNode;
  u?: string;
  k?: string;
  only?: boolean;
  names?: {  };
  newton?: boolean;
  num?: any;
}

(function () {
  "use strict";
  var M = StepsMaths, LIB = StepsLibrary, P: any = {
    steps: "M4 19h5v-5h5V9h5V4", book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM20 18v3H6.5A2.5 2.5 0 0 1 4 18.5", all: "M4 6h16M4 11h9M4 16h7M17 11v9M12.5 15.5h9", ans: "M5 9h9M5 14h9M18 7v11M15 15l3 3 3-3", plus: "M12 5v14M5 12h14", x: "M6 6l12 12M18 6L6 18", next: "M12 5v13M6 12l6 6 6-6", num: "M6 3h12v18H6zM9.500 7.500h5M9.500 12h.01M14.500 12h.01M9.500 16.500h.01M14.500 16.500h.01", abc: "M4 18l4-12 4 12M5.300 14h5.400M20 10v8M20 14a3 3 0 1 1-6 0a3 3 0 0 1 6 0", yes: "M5 12.5l4.5 4.5L19 7", pen: "M4 20l1-4L16 5l3 3L8 19zM13.5 7.5l3 3M13 20h7", ask: "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 17.5h.01"
  }, KEYS = [["Δ", "Δ", "Change of"], ["μ", "μ", "mu"], ["π", "π", "pi"], ["√", "√(", "Square root"], ["x²", "^", "Power"], ["xₙ", "_", "Small letter below"], ["a/b", "/", "Fraction"], ["ln", "ln(", "Natural log"]];
  function el<K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, h?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h as string; return e; }
  function ic(k: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>'; }
  function tip(b: HTMLButtonElement, l: string) { b.type = "button"; b.setAttribute("aria-label", l); b.setAttribute("data-tip", l); return b; }
  function ib(k: string, l: string, fn: (b: HTMLElement) => void) { var b = tip(el("button", "hst-i", ic(k)), l); b.addEventListener("click", function () { fn(b); }); return b; }
  function K(t: string) { return HubMath.html("\\displaystyle " + t, false); }
  function words(s: string, f: (x: string) => string) { return s.split(/\\\((.+?)\\\)/).map(function (x, i) { return i % 2 ? f(x) : x.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }).join(""); }
  function read(t: string) { t = String(t || "").trim(); if (/\\[a-zA-Z]/.test(t)) t = M.fromTex(t); var dx = /^\(*\s*d\s*\)?\s*\/\s*\(?\s*d\s*x\s*\)*/.exec(t); if (dx) t = t.slice(dx[0].length); if (/(^|[^a-z_])d[a-zΔ](?![a-z])/i.test(t)) throw Error("?"); var e = M.parse(t.replace(/^\s*[fgh]\s*\(\s*x\s*\)\s*=/, "y =")); if (dx) { if (e.l) throw Error("?"); e.dx = true; } return e; }
  /* a formula in the library, typed with other letters: v_e for c_e, m_0 for m_i */
  var TOK = /\\Delta\s*[a-zA-Z](?:_(?:\{[^{}]*\}|[A-Za-z0-9]))?|\\(?:text|mathbf|dot|ddot)\{[^}]*\}|\\(?:omega|mu|theta|eta|gamma|lambda|varepsilon|sigma|alpha|beta)(?![a-zA-Z])(?:_(?:\{[^{}]*\}|[A-Za-z0-9]))?|\\[a-zA-Z]+|[A-Za-z](?:_(?:\{[^{}]*\}|[A-Za-z0-9]))?|[^]/g, bare = function (t: string) { return t.replace(/\\Delta\s*/, "\u0394").replace(/[\\{}]/g, ""); };
  function maths(f: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }) { return [f.f].concat(f.s.map(function (z) { return z[1]; }), f.s.map(function (z) { return (z[0] + z[2]).split(/\\\((.+?)\\\)/).filter(function (x, i) { return i % 2; }).join(" "); })).join(" "); }
  function like(f: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }, e: MathNode) {
    var to: Record<string, string> = {}, from: Record<string, string> = {}, odd = false, A = LIB.alias; function go(a: MathNode, b: MathNode | undefined): any { if (a.l) return !!b!.l && go(a.l, b!.l) && go(a.r!, b!.r); if (a.t !== b!.t) return false; if (a.t === "n") return a.v === b!.v; if (a.t === "v") { if (to[a.n]) return to[a.n] === b!.n; if (from[b!.n] || a.n !== b!.n && (A[a.n] || []).indexOf(b!.n) < 0) return false; to[a.n] = b!.n; from[b!.n] = a.n; if (a.n !== b!.n) odd = true; return true; } if (a.t === "f" && a.n !== b!.n) return false; return go(a.a, b!.a) && (!a.b || go(a.b, b!.b)); }
    if (!go(M.parse(f.q), e) || !odd) return null; var T: Record<string, number> = {}; maths(f).match(TOK)!.forEach(function (t) { T[bare(t)] = 1; }); return Object.keys(to).some(function (k) { var b = to[k]; return b !== k && T[b] && (!to[b] || to[b] === b); }) ? null : to;
  }
  function as(t: string, to: Record<string, string>) { return !to ? t : t.replace(TOK, function (x) { var b = to[bare(x)]; if (!b || b === bare(x)) return x; b = M.tex({ t: "v", n: b }); return /\\[a-zA-Z]+$/.test(b) ? b + " " : b; }); }
  function unitsOf(f: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }, to: Record<string, string>) { return !to || !f.u ? f.u : f.u.split(" ").map(function (p) { var i = p.indexOf(":"), k = p.slice(0, i); return (to[k] || k) + p.slice(i); }).join(" "); }
  function meaning(f: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }, to?: Record<string, string>) { var R: Record<string, string> = {}; if (!f || !f.q) return R; Object.keys(M.vars(M.parse(f.q))).forEach(function (k) { R[to && to[k] || k] = (LIB.own[f.id] || {})[k] || LIB.names[k] || ""; }); return R; }
  function made(f: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }, to?: Record<string, string>) { var q = f.q && M.parse(f.q), w = made1(f); if (!to) { w.names = meaning(f); w.v = LIB.valid[f.id]; return w; } w.s.forEach(function (z) { z.r = part(z.r); z.w = part(z.w); z.m = as(z.m, to); }); function part(t: string) { return t.replace(/\\\((.+?)\\\)/g, function (x, m) { return "\\(" + as(m, to!) + "\\)"; }); } w.a = as(w.a, to); w.u = unitsOf(f, to); w.x = to[w.x] || w.x; w.eq = null; w.names = meaning(f, to); w.v = LIB.valid[f.id]; return w; }
  function made1(f: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }) { var q = f.q && M.parse(f.q); return { x: q && q.l.t === "v" ? q.l.n : "", y: q && q.r, eq: q, u: f.u, k: "book", l: "Where it comes from", s: f.s.map(function (s) { return { r: s[0], m: s[1], w: s[2], d: "" }; }), a: f.f, ok: false } as StepsMade; }
  function slope(e: MathNode | undefined) { var r = M.derive(e); return { h: "\\tfrac{d}{dx}", l: "Derivative", s: r.s.map(function (s: { r: string; m: string; w: string; d: string }) { return { r: s.r, m: s.m, w: s.w, d: "", dp: s.d }; }), a: r.s[r.s.length - 1].m, ok: r.ok }; }
  function ways(e: MathNode) {
    var W: WaysWord[] = [], V = Object.keys(M.vars(e)), same = JSON.stringify(e), u: string | undefined = "", N: Record<string, string> | undefined = {}, hit = false, many = V.length > 1, add = function (f: any) { try { var w = f(); if (w && w.s.length) { if (!w.h && !w.k) { w.k = "num"; w.l = "Work it out"; } W.push(w); } } catch (x) { return; } };
    if (!e.l) { if (V.indexOf("x") >= 0) add(function () { return slope(e); }); if (!V.length) add(function () { return StepsNumbers.work(null!, "", e, {}); }); return mine(W, e); }
    LIB.forEach(function (f: any) { if (f.q && JSON.stringify(M.parse(f.q)) === same) { W.push(made(f)); u = f.u; N = meaning(f); hit = true; } }); if (!hit) LIB.some(function (f: any) { var to = f.q && like(f, e); if (!to) return false; var w = made(f, to); w.eq = e; w.y = e.r; W.push(w); u = w.u; N = w.names; return true; });
    if (e.l.t === "v" && !M.has(e.r!, e.l.n)) { V = V.filter(function (v) { return v !== e.l!.n; }); if (!V.length) add(function () { return StepsNumbers.work(e, e.l!.n, e.r, {}); }); else W.push({ h: M.tex(e.l) + " = {?}", l: "Work out " + e.l.n.replace("_", " "), s: [], a: "", x: e.l.n, y: e.r, eq: e, u: u, only: true, names: N }); if (V.indexOf("x") >= 0 && /^[yfgh]$/.test(e.l.n)) add(function () { return slope(e.r); }); }
    V.sort(function (a, b) { return ((b === "x") as unknown as number) - ((a === "x") as unknown as number); }).forEach(function (v) { add(function () { var r = StepsSolve(e, v), n = M.tex({ t: "v", n: v }); if (!r || !r.ok) { if (many) { W.push({ h: n + " = {?}", l: "Solve for " + v.replace("_", " "), s: [], a: "", x: v, eq: e, u: u, only: true, newton: true, names: N }); return null; } r = StepsNumbers.newton(e, v, {}, {}); if (!r) return null; } return { h: n + " = {?}", l: "Solve for " + v.replace("_", " "), s: r.s, a: r.a, ok: true, x: v, y: r.y, eq: e, u: u, names: N, newton: many && !r.y }; }); });
    return mine(W, e);
  }
  function mine(W: MineWord[], e: MathNode) { if (W.length) W.push({ k: "pen", l: "Check my work", s: [], a: "", eq: e, own: true }); return W; }
  function find(v: string) { v = v.toLowerCase(); return v.length > 2 && !/[=^()+*\/\\]/.test(v) ? LIB.filter(function (f: any) { return (f.n + " " + f.g + " " + f.k).toLowerCase().indexOf(v) >= 0; }) : []; }

  function panel(o: PanelOptions) {
    var box = el("div", "hst"), top = el("div", "hst-t"), keys = el("div", "hst-k"), body = el("div", "hst-b"), inp: HTMLInputElement = null!, view = el("span", "hst-v"), cur: CurState = null!, vals: Record<string, string> = {}, tried: Record<string, string[]> = {}, asked: string = null!, name = "Steps";
    var all = ib("all", "Put the steps in the note", function (b: HTMLElement) { o.put(html(false), b, name); }), ans = ib("ans", "Put only the answer in the note", function (b: HTMLElement) { o.put(html(true), b, name); }), shut = ib("x", "Close", function () { o.close(); });
    function words2(s: string) { return words(s, function (x) { return HubMath.span(x); }); }
    function html(only: boolean) { return (inp && asked && !cur.num ? "<p>" + HubMath.span(asked, true) + "</p>" : "") + (only ? "<p>" + HubMath.span(cur.a, true) + "</p>" : "<ol>" + cur.s.map(function (s) { return "<li>" + words2(s.r) + HubMath.span(s.m, true) + "</li>"; }).join("") + "</ol>"); }
    function show(W: ShowWord[], n?: number, num?: boolean | undefined) {
      body.replaceChildren(); var way = W[n || 0] || null; cur = way; all.hidden = ans.hidden = !way; if (!way) return;
      if (W.length > 1) { var bar = el("div", "hst-w"); W.forEach(function (w) { var b = tip(el("button", "keycap" + (w === way ? " on" : ""), w.k ? ic(w.k) : HubMath.html(w.h!, false)), w.l); if (w.v) b.setAttribute("data-tip", w.l + " \u00b7 " + w.v); b.setAttribute("aria-pressed", String(w === way)); b.addEventListener("click", function () { show(W, W.indexOf(w), num && !!(w.y || w.newton)); if (w.own) { var i = body.querySelectorAll(".hst-m input"); if (i.length) i[i.length - 1].focus({ preventScroll: true }); } }); bar.appendChild(b); }); body.appendChild(bar); }
      if (way.own) return ownWork(way); var hold = el("div", "hst-b"), K0 = way.newton ? Object.keys(M.vars(way.eq!)).filter(function (k) { return k !== way.x; }) : way.y ? Object.keys(M.vars(way.y)) : []; num = way.only || num; if (num) (boxes as any)(way, K0, hold); body.appendChild(hold); if (!num) return draw(way); worked();
      function worked() { var c: any = null, e = ""; try { var U1 = StepsNumbers.units(way.u, way.eq!); c = way.newton ? StepsNumbers.newton(way.eq!, way.x!, vals, U1) : StepsNumbers.work(way.eq!, way.x!, way.y, vals, U1); } catch (x: any) { if (!((x as Error) as any).say) throw x; e = ((x as Error) as any).say; } cur = c; all.hidden = ans.hidden = !c; if (c) return draw(c); hold.replaceChildren(); var f = el("div", "hst-a", '<span class="m">' + (e || K(M.tex({ t: "v", n: way.x }) + " = \\,?")) + "</span>"); if (e) f.classList.add("no"); swap(f); hold.appendChild(f); if (o.fit) o.fit(); }
      function boxes(w: BoxesWord, L: string[]) { var d = el("div", "hst-n2"), U = StepsNumbers.units(w.u, w.eq!); L.forEach(function (k) { if (vals[k] == null) vals[k] = StepsNumbers.known(k, U); var l = el("label", "", "<span>" + K(M.tex({ t: "v", n: k })) + "</span>"), i = el("input"), mean = ((w.names || {}))[k]; if (mean) l.setAttribute("data-tip", mean); var n = el("i"); n.textContent = (U[k] || "").replace(/\^2/g, "\u00b2").replace(/\^3/g, "\u00b3").replace(/\^4/g, "\u2074").replace(/\*/g, "\u00b7"); i.type = "text"; i.inputMode = "text"; i.autocomplete = "off"; i.spellcheck = false; i.maxLength = 40; i.value = vals[k]; i.setAttribute("aria-label", k.replace("_", " ")); var own = function () { n.hidden = /[a-z\u00b0%]/i.test(i.value.replace(/\d\s*e\s*[-+]?\d/i, "")); }; own(); i.addEventListener("input", function () { vals[k] = i.value; own(); worked(); }); i.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var A = ([] as HTMLElement[]).slice.call(d.querySelectorAll("input")), b = A[A.indexOf(i) + 1] || hold.querySelector('[aria-label="Next step"]'); if (b) b.focus(); } if (e.key === "Escape") { e.preventDefault(); o.close(); } }); l.append(i, n); d.appendChild(l); }); body.appendChild(d); }
      function swap(f: HTMLDivElement) { if (way.only || !(way.y || way.newton) || !K0.length) return; var b = tip(el("button", "keycap m two", ic(num ? "abc" : "num")), num ? "Back to the letters" : "Put in numbers"); b.addEventListener("click", function () { show(W, W.indexOf(way), !num); var i = body.querySelector(".hst-n2 input"); if (i) { i = ([] as HTMLElement[]).filter.call(body.querySelectorAll(".hst-n2 input"), function (x) { return !(x as HTMLInputElement).value; })[0] || i; i.focus({ preventScroll: true }); } if (o.fit) o.fit(); }); f.appendChild(b); }
      function draw(cur: CurState) {
      var list = el("div", "hst-l"), at = -1, R = cur.s.map(function (s: any, i: number) {
        var r = el("div", "hst-s" + (s.dp ? " d" + Math.min(s.dp, 3) : "")), h = el("button", "hst-h", '<span class="t">' + words(s.r, K) + '</span><span class="m">' + K(s.m) + "</span>"); h.type = "button"; h.setAttribute("aria-expanded", "false"); h.addEventListener("click", function () { go(at === i ? -1 : i); });
        r.append(h, ib("plus", "Put this step in the note", function (b: HTMLElement) { o.put("<p>" + words2(s.r) + "</p><p>" + HubMath.span(s.m, true) + "</p>", b, name); })); list.appendChild(r); return r;
      });
      function go(i: number) {
        if (R[at]) { R[at].classList.remove("on"); (R[at].firstChild as HTMLElement).setAttribute("aria-expanded", "false"); R[at].querySelectorAll(".do,.w").forEach(function (x: any) { x.remove(); }); } at = i; var r = R[i], s = cur.s[i]; if (!r) return;
        r.classList.add("on"); (r.firstChild as HTMLElement).setAttribute("aria-expanded", "true"); if (s.d) r.querySelector(".t").after(el("span", "do", K(s.d))); if (s.w) r.appendChild(el("p", "w", words(s.w, K))); var a = r.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top) list.scrollTop -= b.top - a.top; else if (a.bottom > b.bottom) list.scrollTop += Math.min(a.bottom - b.bottom, a.top - b.top); if (o.fit) o.fit();
      }
      var foot = el("div", "hst-a", (cur.ok ? '<i class="ok" role="img" aria-label="Checked" data-tip="Checked">' + ic("yes") + "</i>" : "") + '<span class="m">' + K(cur.a) + "</span>"), nx = tip(el("button", "keycap m", ic("next")), "Next step"); nx.addEventListener("click", function () { go(at + 1 < R.length ? at + 1 : 0); }); swap(foot); foot.appendChild(nx); hold.replaceChildren(list, foot); if (o.fit) o.fit(); }
    }
    function ownWork(way: BoxesWord) {
      var id = M.tex(way.eq), T = tried[id] = tried[id] || [""], box2 = el("div", "hst-m"), foot = el("div", "hst-a"), R: OwnWorkRow[] = []; body.append(box2, foot); T.forEach(function (t, i) { row(i, t); }); look();
      function row(i: number, t: string) {
        var l = el("label"), mk = el("i"), n = el("input"), m = el("span", "m"); n.type = "text"; n.autocomplete = "off"; n.spellcheck = false; n.maxLength = 300; n.value = t; l.append(mk, n, m); R.splice(i, 0, { l: l, k: mk, i: n, m: m }); box2.insertBefore(l, box2.children[i] || null);
        n.addEventListener("input", look); n.addEventListener("keydown", function (e) { var at = R.map(function (z) { return z.i; }).indexOf(n); if (e.key === "Enter") { e.preventDefault(); more(at); } else if (e.key === "Backspace" && !n.value && R.length > 1) { e.preventDefault(); l.remove(); R.splice(at, 1); look(); R[Math.max(0, at - 1)].i.focus(); } else if (/^Arrow(Up|Down)$/.test(e.key)) { var z = R[at + (e.key === "ArrowUp" ? -1 : 1)]; if (z) { e.preventDefault(); z.i.focus(); } } else if (e.key === "Escape") { e.preventDefault(); o.close(); } });
      }
      function more(at: number) { var z = R[at + 1]; if (!z || z.i.value) { row(at + 1, ""); look(); z = R[at + 1]; } z.i.focus({ preventScroll: true }); box2.scrollTop = Math.max(0, z.l!.offsetTop - box2.clientHeight + 60); if (o.fit) o.fit(); }
      function look() {
        T = tried[id] = R.map(function (z) { return z.i.value; }); var G = StepsCheck.run(way.eq!, T), good = G.filter(function (g: MathNode) { return g.v === 1; } as any), bad = G.filter(function (g: MathNode) { return g.v === -1; } as any)[0], last = good[good.length - 1];
        G.forEach(function (g: { v: number; m: string }, i: number) { var z = R[i], c = g.v === 1 ? "ok" : g.v === -1 ? "no" : g.v === 0 ? "un" : ""; z.l!.className = c; z.k!.innerHTML = c ? ic(({ ok: "yes", no: "x", un: "ask" } as Record<string, string>)[c]) : ""; var say = ({ ok: "Right", no: "Not right", un: "Can\u2019t tell" } as Record<string, string>)[c] || ""; if (say) { z.k!.setAttribute("role", "img"); z.k!.setAttribute("aria-label", say); z.k!.setAttribute("data-tip", say); } else ["role", "aria-label", "data-tip"].forEach(function (a) { z.k!.removeAttribute(a); }); z.m!.innerHTML = g.m ? K(g.m) : ""; z.i.setAttribute!("aria-label", "Line " + (i + 1)); } as any);
        cur = (last ? { s: good.map(function (g: { m: any }) { return { r: "", m: g.m, w: "", d: "" }; }), a: last.m, ok: true } : null)!; all.hidden = ans.hidden = !cur; foot.className = "hst-a" + (bad ? " no" : ""); foot.innerHTML = (!bad && last && last.done && !last.left ? '<i class="ok" role="img" aria-label="Checked" data-tip="Checked">' + ic("yes") + "</i>" : "") + '<span class="m">' + K(bad ? why(bad.bad) : last ? last.left ? last.m + "\\quad\\text{and}\\quad " + last.left.slice(0, 3).map(function () { return "?"; }).join(",\\ ") : last.m : id) + "</span>";
        var b = tip(el("button", "keycap m", ic("plus")), "Next line"); b.addEventListener("click", function () { more(R.length - 1); }); foot.appendChild(b); if (o.fit) o.fit();
      }
      function why(b: { S: any; l: number; r: number }) { if (!b) return "\\ne"; var N = StepsNumbers.near, k = Object.keys(b.S), t = k.slice(0, 4).map(function (x) { return M.tex({ t: "v", n: x }) + " = " + N(b.S[x]); }).join(",\\ ") + (k.length > 4 ? ",\\ \\dots" : ""); return (t ? t + "\\ :\\quad " : "") + N(b.l) + " \\ne " + N(b.r); }
    }
    function library(L: { id: string; u?: string; q: string; g: string; n: string; k: string; f: string; s: string[][] }[]) {
      all.hidden = ans.hidden = true; var d = el("div", "hst-f"), g = ""; L.forEach(function (f, i) { if (L.length > 3 && f.g !== g) d.appendChild(el("h4", "", g = f.g)); var b = el("button", i ? "" : "on", "<span>" + f.n + "</span><span>" + HubMath.html(f.f, false) + "</span>"); b.type = "button"; b.addEventListener("click", function () { inp.value = name = f.n; asked = f.f; view.innerHTML = ""; show([made(f)].concat(((f.q ? ways(M.parse(f.q)).filter(function (w) { return w.k !== "book"; }) : []) as any))); inp.focus(); }); d.appendChild(b); }); body.replaceChildren(d);
    }
    function typed() {
      var v = inp.value.trim(), L = find(v), e = null; name = "Steps"; asked = null!; view.innerHTML = ""; if (L.length) return library(L); if (!v) { if (o.alone) library(LIB); else show([]); return; }
      try { e = read(v); } catch (x) { return show([]); } asked = (e.dx ? "\\frac{d}{dx}\\left(" : "") + M.tex(e) + (e.dx ? "\\right)" : ""); view.innerHTML = K(asked); show(ways(e));
    }
    if (o.tex == null) {
      inp = el("input"); inp.type = "text"; inp.placeholder = "Equation or formula name"; inp.setAttribute("aria-label", "Equation or formula name"); inp.autocomplete = "off"; inp.spellcheck = false; inp.maxLength = 400; top.append(inp, view); inp.addEventListener("input", typed);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var b = body.querySelector(".hst-f button") || body.querySelector(".hst-a .keycap"); if (b) b.click(); } if (e.key === "Escape") { e.preventDefault(); o.close(); } });
      KEYS.forEach(function (k) { var b = tip(el("button", "keycap", k[0]), k[2]); b.addEventListener("mousedown", function (e) { e.preventDefault(); }); b.addEventListener("click", function () { inp.setRangeText(k[1], inp.selectionStart!, inp.selectionEnd!, "end"); inp.focus(); typed(); }); keys.appendChild(b); });
    } else top.appendChild(el("span", "hst-q"));
    top.append(all, ans, shut); if (o.alone) shut.hidden = true; all.hidden = ans.hidden = true; box.append(top); if (inp) box.append(keys); box.append(body);
    HubMath.load().then(function () { if (inp) { typed(); if (o.fit) o.fit(); return; } var e = null; try { e = read(o.tex!); } catch (x) { e = null; } (top.firstChild! as HTMLElement).innerHTML = K(e && !e.dx ? M.tex(e) : o.tex); var W = e ? ways(e) : []; if (W.length) show(W); else body.appendChild(el("p", "hst-n", "No steps for this one yet")); if (o.fit) o.fit(); }, function () { body.appendChild(el("p", "hst-n", "No connection")); });
    return { el: box, focus: function () { if (inp) inp.focus({ preventScroll: true }); } };
  }
  window.HubSteps = { panel: panel, icon: ic, can: function (tex: string) { try { return ways(read(tex)).length > 0; } catch (e) { return false; } } };
})();
