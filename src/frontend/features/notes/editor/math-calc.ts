import type { MathNode, MathValues } from "@/view-models/maths.ts";

export interface MathAnswer { show: string; full: string }

(function () {
  "use strict";
  var M = StepsMaths, GAP = /\\placeholder(\[[^\]]*\])?\{[^{}]*\}/;
  function group(s: string, i: number): [string, number] {
    while (s[i] === " ") i++; if (s[i] === "\\") { var w = /^\\[a-zA-Z]+/.exec(s.slice(i)); if (!w) throw Error("?"); return [w[0], i + w[0].length]; }
    if (s[i] !== "{") { if (!s[i]) throw Error("?"); return [s[i], i + 1]; } var d = 0, j = i; do { if (s[j] === "{") d++; else if (s[j] === "}") d--; j++; } while (d && j < s.length); if (d) throw Error("?"); return [s.slice(i + 1, j - 1), j];
  }
  function parts(s: string) {
    var out: string[] = [], d = 0, at = 0; for (var i = 0; i < s.length; i++) { var c = s[i]; if (c === "\\" && /^\\(approx|Rightarrow|implies)(?![a-zA-Z])/.test(s.slice(i)) && !d) { out.push(s.slice(at, i)); i += /^\\[a-zA-Z]+/.exec(s.slice(i))![0].length - 1; at = i + 1; } else if (c === "{" || c === "(") d++; else if (c === "}" || c === ")") d--; else if (c === "=" && !d) { out.push(s.slice(at, i)); at = i + 1; } }
    out.push(s.slice(at)); return out.map(function (x) { return x.trim(); });
  }
  function plain(v: number) { if (!isFinite(v)) throw Error("?"); var s = String(v).split("e"); return "(" + s[0] + (s[1] ? "*10^{" + +s[1] + "}" : "") + ")"; }
  function tree(s: string): MathNode { return M.parse(M.fromTex(ready(s))); }
  function fn(body: string, x: string) { var e = tree(body), V = Object.keys(M.vars(e)); if (e.l || V.some(function (v) { return v !== x; })) throw Error("?"); return function (v: number) { var S: MathValues = {}; S[x] = v; return M.ev(e, S); }; }
  function num(s: string): number { if (/^\s*[-+]?\s*\\infty\s*$/.test(s)) return /-/.test(s) ? -Infinity : Infinity; var v = fn(s, "")(0); if (!isFinite(v)) throw Error("?"); return v; }
  function area(f: (v: number) => number, a: number, b: number): number {
    if (a === b) return 0; if (a > b) return -area(f, b, a); if (!isFinite(a) || !isFinite(b)) { var g = f, inf = function (t: number) { return g(t / (1 - t * t)) * (1 + t * t) / Math.pow(1 - t * t, 2); }, to = function (v: number) { return v === Infinity ? 1 : v === -Infinity ? -1 : v ? (Math.sqrt(1 + 4 * v * v) - 1) / (2 * v) : 0; }; return area(inf, to(a), to(b)); }
    var run = function (h: number) { var s = 0, m = (a + b) / 2, r = (b - a) / 2; for (var k = -Math.round(3.6 / h); k <= Math.round(3.6 / h); k++) { var t = k * h, u = Math.PI / 2 * Math.sinh(t), x = m + r * Math.tanh(u), w = Math.PI / 2 * Math.cosh(t) / Math.pow(Math.cosh(u), 2); if (x <= a || x >= b) continue; var y = f(x); if (!isFinite(y)) throw Error("?"); s += w * y; } return s * h * r; };
    var p = run(1 / 32), q = run(1 / 64); if (!isFinite(q) || Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(q))) throw Error("?"); return Math.abs(q - Math.round(q)) < 1e-9 ? Math.round(q) : +q.toPrecision(10);
  }
  function limits(s: string, i: number) { var lo = "", hi = ""; for (var k = 0; k < 2; k++) { while (s[i] === " ") i++; if (s.slice(i, i + 7) === "\\limits") i += 7; if (s[i] === "_" || s[i] === "^") { var low = s[i] === "_", g = group(s, i + 1); if (low) lo = g[0]; else hi = g[0]; i = g[1]; } } if (!lo || !hi) throw Error("?"); return { lo: lo, hi: hi, i: i }; }
  function choose(n: number, r: number) { if (n % 1 || r % 1 || r < 0 || n < 0 || n > 1000) throw Error("?"); if (r > n) return 0; r = Math.min(r, n - r); var v = 1; for (var k = 1; k <= r; k++) v = v * (n - r + k) / k; return Math.round(v); }
  function fact(n: number) { if (n % 1 || n < 0 || n > 170) throw Error("?"); var r = 1; while (n > 1) r *= n--; return r; }
  function ready(s: string): string {
    s = s.replace(/\\(left|right|mleft|mright|displaystyle|bigl?|bigr?)(?![a-zA-Z])/g, "").replace(/\\d?frac|\\tfrac/g, "\\frac").replace(/\\frac\s*(\d)\s*(\d)/g, "\\frac{$1}{$2}").replace(/\\differentialD(?![a-zA-Z])|\\mathrm\s*\{d\}/g, "d").replace(/(\d)\s*\{,\}\s*(?=\d{3})/g, "$1").replace(/\\(lvert|rvert|vert)(?![a-zA-Z])/g, "|")
      .replace(/(\d+(?:\.\d+)?)\s*(?:\^\s*(?:\{\s*\\circ\s*\}|\\circ(?![a-zA-Z]))|\\degree(?![a-zA-Z])|°)/g, "($1*\\pi/180)").replace(/\\%/g, "/100");
    var i = s.search(/\\int(?![a-zA-Z])/), m, L;
    if (i >= 0) { L = limits(s, i + 4); var rest = s.slice(L.i), ends = /(?:^|[^a-zA-Z\\])d\s*([a-zA-Z])(?![a-zA-Z])/.exec(rest) || /d\s*([a-zA-Z])\s*$/.exec(rest); if (!ends) throw Error("?"); var cut = ends.index + ends[0].search(/d\s*[a-zA-Z]$/), body = rest.slice(0, cut).trim() || "1"; return ready(s.slice(0, i) + plain(area(fn(body, ends[1]), num(L.lo), num(L.hi))) + rest.slice(ends.index + ends[0].length)); }
    m = /\\(sum|prod)(?![a-zA-Z])/.exec(s);
    if (m) { L = limits(s, m.index + m[0].length); var from = /^\s*([a-zA-Z])\s*=\s*(.+)$/.exec(L.lo); if (!from) throw Error("?"); var a = num(from[2]), b = num(L.hi), g = fn(s.slice(L.i), from[1]), all = m[1] === "sum" ? 0 : 1; if (a % 1 || b % 1 || b - a > 1e5) throw Error("?"); for (var k = a; k <= b; k++) all = m[1] === "sum" ? all + g(k) : all * g(k); return s.slice(0, m.index) + plain(all); }
    while ((m = /\\d?binom/.exec(s))) { var A = group(s, m.index + m[0].length), B = group(s, A[1]); s = s.slice(0, m.index) + plain(choose(num(A[0]), num(B[0]))) + s.slice(B[1]); }
    s = s.replace(/\|([^|]+)\|/g, "\\sqrt{($1)^{2}}");
    while ((m = /!/.exec(s))) { var h = s.slice(0, m.index).trimEnd(), n = /(\d+)$/.exec(h), st = n ? h.length - n[0].length : -1; if (!n && h.slice(-1) === ")") { var d = 0; for (st = h.length - 1; st >= 0; st--) { if (h[st] === ")") d++; if (h[st] === "(" && !--d) break; } } if (st < 0) throw Error("?"); s = h.slice(0, st) + plain(fact(num(h.slice(st)))) + s.slice(m.index + 1); }
    return s.replace(/\\log\s*_\s*(\{[^{}]*\}|\d)\s*(\([^()]*\)|\{[^{}]*\}|\d+(?:\.\d+)?)/g, function (_, p, q) { return "(\\ln(" + p.replace(/[{}]/g, "") + "))^{-1}*\\ln(" + q.replace(/^[({]|[)}]$/g, "") + ")"; });
  }
  function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : Math.abs(a); }
  function ratio(e: MathNode): [number, number] | null {
    var r: [number, number]; if (e.t === "n") { var k = 1; while ((e.v * k) % 1 && k < 1e6) k *= 10; if (Math.abs(e.v * k - Math.round(e.v * k)) > 1e-9) return null; r = [Math.round(e.v * k), k]; }
    else { if (!e.a || !e.b) return null; var a = ratio(e.a), b = ratio(e.b); if (!a || !b) return null; if (e.t === "+") r = [a[0] * b[1] + b[0] * a[1], a[1] * b[1]]; else if (e.t === "-") r = [a[0] * b[1] - b[0] * a[1], a[1] * b[1]]; else if (e.t === "*") r = [a[0] * b[0], a[1] * b[1]]; else if (e.t === "/") r = [a[0] * b[1], a[1] * b[0]]; else if (e.t === "^" && b[1] === 1 && Math.abs(b[0]) <= 60) r = b[0] >= 0 ? [Math.pow(a[0], b[0]), Math.pow(a[1], b[0])] : [Math.pow(a[1], -b[0]), Math.pow(a[0], -b[0])]; else return null; }
    if (!r[1] || !Number.isSafeInteger(r[0]) || !Number.isSafeInteger(r[1])) return null; var g = gcd(r[0], r[1]) || 1, s = r[1] < 0 ? -1 : 1; return [s * r[0] / g, s * r[1] / g];
  }
  function write(v: number) { if (Math.abs(v) >= 1e15 || v && Math.abs(v) < 1e-6) { var p = v.toExponential(6).split("e"); return +p[0] + "\\times 10^{" + +p[1] + "}"; } return String(+v.toPrecision(12)); }
  function value(e: MathNode, src: string) {
    var v: number = M.ev(e, {}); if (typeof v !== "number" || !isFinite(v)) return ""; var wave = /\\(sin|cos|tan|sec|csc|cot)/.test(src); if (wave && Math.abs(v) > 1e14) return ""; if (wave && Math.abs(v) < 1e-14) v = 0; var near = Math.round(v); if (near && v !== near && Math.abs(v - near) < 1e-12 * Math.max(1, Math.abs(v))) v = near;
    var q = ratio(e), exact = q && q[0] / q[1]; if (q && q[1] === 1) return "= " + write(q[0]); if (Number.isInteger(v)) return "= " + write(v);
    if (q) { var d = q[1]; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; var fr = q[1] <= 1e4 && /\\frac|\//.test(src) ? "= " + (q[0] < 0 ? "-" : "") + "\\frac{" + Math.abs(q[0]) + "}{" + q[1] + "}" : ""; if (fr && fr.slice(2) === src.replace(/\s/g, "").replace(/\\frac(\d)(\d)$/, "\\frac{$1}{$2}")) fr = ""; if (d === 1 && String(exact).length < 13) return fr + (fr ? " " : "") + "= " + write(exact as number); return fr + (fr ? " " : "") + "\\approx " + +(exact as number).toPrecision(8); }
    var short = +v.toPrecision(12); return String(short).replace(/^-|e.*$/g, "").length < 9 ? "= " + write(short) : "\\approx " + write(+v.toPrecision(8));
  }
  function alike(a: MathNode, b: MathNode) { var V = Object.keys(M.vars(a)), hits = 0; for (var i = 1; i < 14; i++) { var S: MathValues = {}; V.forEach(function (x, j) { S[x] = .37 * i + .61 * j + .2; }); var p = M.ev(a, S), q = M.ev(b, S); if (!isFinite(p) || !isFinite(q)) continue; if (Math.abs(p - q) > 1e-7 * Math.max(1, Math.abs(p))) return false; hits++; } return hits > 3; }
  function answer(tex: string): MathAnswer | null {
    try {
      var t = String(tex || "").trim(); if (!t || t.length > 600 || GAP.test(t) || /\\begin|\\\\|[<>]|\\(leq?|geq?|neq?|pm|mp)(?![a-zA-Z])/.test(t)) return null; var P = parts(t), open = P.length > 1 && !P[P.length - 1]; if (open) P.pop(); if (P.some(function (p) { return !p; })) return null;
      var head = P[0], dx = /^\\frac\s*\{\s*(?:d|\\differentialD|\\mathrm\{d\})\s*\}\s*\{\s*(?:d|\\differentialD|\\mathrm\{d\})\s*([a-zA-Z])\s*\}\s*(.+)$/.exec(head), all = function (show: string, base: string): MathAnswer | null { var full = base + " " + show; return !show || !open && full.replace(/\s/g, "") === t.replace(/\s/g, "") ? null : { show: show, full: full }; };
      if (dx) { if (dx[1] !== "x") return null; var D = M.derive(tree(dx[2])), end = D.ok && D.s.length ? String(D.s[D.s.length - 1].m) : ""; return all(end && "= " + end.split("=").pop()!.trim(), head); }
      var one = tree(head); if (one.l) return null; var V = Object.keys(M.vars(one));
      if (!V.length) { if (one.t === "n" && !/[\\!%]/.test(head) || P.length > 1 && P.slice(1).some(function (p) { return Object.keys(M.vars(tree(p))).length > 0; })) { if (P.length === 1) return null; } else return all(value(one, head), head); }
      if (P.length === 1) { var S = M.simp(one), st = M.tex(S); return st.length < head.replace(/\s/g, "").length && JSON.stringify(S) !== JSON.stringify(one) && alike(one, S) ? all("= " + st, head) : null; }
      var two = tree(P[1]); if (one.t === "v" && V.length === 1 && !Object.keys(M.vars(two)).length) return two.t === "n" ? null : all(value(two, P[1]), head + " = " + P[1]);
      var eq = { l: one, r: two } as MathNode, W = Object.keys(M.vars(eq)); if (W.length !== 1) return null; var r = StepsSolve(eq, W[0]); if (!r || !r.ok) r = StepsNumbers.newton(eq, W[0], {}, {}); if (!r || !r.a) return null; return all("\\Rightarrow " + r.a, head + " = " + P[1]);
    } catch (e) { return null; }
  }
  window.MathCalc = { answer: answer };
})();
