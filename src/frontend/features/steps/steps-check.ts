var StepsCheck = (function (M, N, Solve) {
  "use strict";
  var keys = function (e: MathNode) { return Object.keys(M.vars(e)); }, decimals = function (t: string) { return Math.max.apply(0, [0].concat((String(t).match(/\.\d+/g) || []).map(function (d) { return d.length - 1; }))); };
  function read(t: string, last: MathNode) {
    t = String(t).trim(); if (!t) return null; if (/^=/.test(t) && last) t = (last.l ? "(" + plain(last.l) + ")" : "") + t; var P = t.replace(/\\[,;:! ]/g, " ").split(/\s*(?:\bor\b|;|,(?=\s*[a-z]))\s*/i).filter(Boolean), pm = /^(.*=\s*)(?:±|\+\/?-)(.*)$/.exec(t); if (pm) P = [pm[1] + pm[2], pm[1] + "-(" + pm[2] + ")"];
    var L: any = P.map(function (p) { return M.parse((/[\\{]/.test(p) ? M.fromTex(p) : p).replace(/≈/g, "=").replace(/^\s*=/, "")); }); if (L.length > 1 && !L.every(function (e: any) { return e.l; })) throw Error("?"); L.text = t; return L;
  }
  function plain(e: MathNode): any { switch (e.t) { case "n": return String(e.v); case "v": return e.n === "ℯ" ? "e" : e.n; case "f": return e.n + "(" + plain(e.a) + ")"; } return "(" + plain(e.a) + ")" + e.t + "(" + plain(e.b) + ")"; }
  function equal(p: MathNode | { t: string; a: MathNode; b: MathNode; }, q: MathNode | { t: string; a: MathNode; b: MathNode; }, tol: number) { var K = Object.keys(Object.assign({}, M.vars(p), M.vars(q))), g = 0, bad = null; for (var i = 0; i < 200 && g < 14; i++) { var Z: Record<string, number> = {}; K.forEach(function (k) { Z[k] = i % 2 ? Math.round((1 + Math.random() * 4) * 10) / 10 : Math.round((.05 + Math.random() * .9) * 100) / 100; }); var a = M.ev(p, Z), b = M.ev(q, Z); if (!isFinite(a) || !isFinite(b)) continue; g++; if (Math.abs(a - b) > tol * (1e-9 + Math.abs(a) + Math.abs(b)) && !bad) bad = { S: Z, l: a, r: b }; if (!K.length) return bad ? { v: -1, bad: bad } : { v: 1 }; } return g < 6 ? { v: 0 } : bad ? { v: -1, bad: bad } : { v: 1 }; }
  /* a line with only one letter: does it have the same answers? */
  function answers(p: MathNode, Q: MathNode[], x: string, text: string) {
    var A = N.roots(p, x), B: MathNode[] = [], dec = decimals(text), given = Q.every(function (q) { return q.l!.t === "v" && q.l!.n === x && !keys(q.r!).length; }); if (!A.length) return { v: 0 }; if (given) B = Q.map(function (q) { return M.ev(q.r, {}); }); else Q.forEach(function (q) { B = B.concat(N.roots(q, x)); }); if (!B.length) return { v: 0 };
    var near = function (a: any, b: any) { return Math.abs(a - b) <= Math.max(given && dec ? .6 * Math.pow(10, -dec) : 0, given && !dec && Math.abs(b as number) >= 100 ? .6 : 0, (dec > 2 && !given ? 2e-3 : 1e-6) * (1 + Math.abs(a as number))); }, odd = B.filter(function (b) { return !A.some(function (a: MathNode) { return near(a, b); }); }); if (odd.length) { var Z: Record<string, unknown> = {}; Z[x] = odd[0]; var l = M.ev(p.l, Z), r = M.ev(p.r, Z); if (Math.abs(l - r) <= 1e-9 * (1 + Math.abs(l))) return { v: 1 }; return { v: -1, bad: { S: Z, l: l, r: r, p: true } }; }
    var left = A.filter(function (a: MathNode) { return !B.some(function (b) { return near(a, b); }); }); return { v: 1, left: left.length && A.length < 5 ? left : null };
  }
  function step(p: MathNode, Q: MathNode[], text: string) {
    var q = Q[0], a = keys(p), b = keys({ l: q.l || q, r: q.r || q } as MathNode); if (p.l && q.l) { if (a.length === 1 && b.length === 1 && a[0] === b[0]) return answers(p, Q, a[0], text); if (!b.length) { var z = equal(q.l, q.r!, 1e-6); return { v: z.v === 1 ? 0 : -1, bad: z.bad }; }
      for (var i = 0; i < Q.length; i++) { var g = M.follows(p, Q[i]); if (g.v !== 1) { var h = held(p, Q[i]); if (h.v === 1) continue; if (h.v === -1) g = h; var x = Q[i].l!.t === "v" && !M.has(Q[i].r, Q[i].l!.n) ? Q[i].l!.n : null; if (x && fits(p, x, Q[i].r)) continue; if (!g.v && Q[i].l && a.length === b.length && equal(o("-", p.l, p.r!), o("-", Q[i].l!, Q[i].r!), 1e-7).v === 1) continue; return g; } } return { v: 1 }; }
    if (p.l || q.l) return { v: 0 }; var e = equal(p, q, decimals(text) ? 2 * Math.pow(10, -Math.max(2, decimals(text))) : 1e-7); return e;
  }
  /* values that make p true, taken from p solved for one of its letters; q has to be true for them too */
  function held(p: MathNode, q: MathNode) {
    var K = keys(p), W: unknown[][] = []; if (keys(q).some(function (k) { return K.indexOf(k) < 0; })) return { v: 0 }; [[p.l, p.r], [p.r, p.l]].forEach(function (z) { if (z[0]!.t === "v" && !M.has(z[1], z[0]!.n)) W.push([z[0]!.n, z[1]]); }); if (!W.length) K.some(function (k) { try { var g = Solve(copy(p), k); if (g && g.ok && g.y) W.push([k, g.y]); } catch (e) { return false; } return W.length; }); if (!W.length) return { v: 0 };
    var x = W[0][0], y = W[0][1], res = [0, 1, 2].map(function (kind) { var g = 0, bad = null, n = 0; for (var i = 0; i < 400 && g < 12; i++) { var Z: Record<string, number> = {}; K.forEach(function (k) { Z[k] = kind === 0 ? Math.round((1 + Math.random() * 4) * 10) / 10 : kind === 1 ? Math.round((.05 + Math.random() * .9) * 100) / 100 : Math.random() < .5 ? .05 + Math.random() * .9 : 1 + Math.random() * 4; }); Z[x as string] = M.ev(y, Z); var a = M.ev(p.l, Z), b = M.ev(p.r, Z), l = M.ev(q.l, Z), r = M.ev(q.r, Z); if (![a, b, l, r].every(isFinite) || Math.abs(a - b) > 1e-8 * (1 + Math.abs(a))) continue; g++; if (Math.abs(l - r) > 1e-6 * (Math.abs(l) + Math.abs(r)) + 1e-10) { n++; if (!bad) bad = { S: Z, l: l, r: r }; } } return { g: g * 4 >= i ? g : 0, n: n, bad: bad }; });
    var full = res.filter(function (z) { return z.g > 5; }); if (!full.length) return { v: 0 }; if (full.some(function (z) { return !z.n; })) return { v: 1 }; return full.every(function (z) { return z.n > z.g / 2; }) ? { v: -1, bad: full[0].bad } : { v: 0 };
  }
  function copy(e: MathNode) { return JSON.parse(JSON.stringify(e)); }
  function o(t: string, a: MathNode, b: MathNode) { return { t: t, a: a, b: b }; }
  function fits(p: MathNode, x: string, y: MathNode | undefined) { var K = keys(p).filter(function (k) { return k !== x; }), g = 0; for (var i = 0; i < 200 && g < 10; i++) { var Z: Record<string, number> = {}; K.forEach(function (k) { Z[k] = i % 3 ? 1 + Math.random() * 4 : .05 + Math.random() * .9; }); Z[x] = M.ev(y, Z); var l = M.ev(p.l, Z), r = M.ev(p.r, Z); if (!isFinite(l) || !isFinite(r)) continue; if (Math.abs(l - r) > 1e-6 * (1 + Math.abs(l) + Math.abs(r))) return false; g++; } return g > 5 && g * 12 >= i; }
  /* first: the equation it starts from. Each line is held against the last right one, and nothing is said after the first wrong one */
  function run(first: MathNode, lines: string[]) {
    var last = first, stop = false, d: MathNode = null!; if (!first.l && M.has(first, "x")) try { d = M.derive(first).r; } catch (e) { d = null!; }
    return lines.map(function (t) {
      var Q: any; try { Q = read(t, last); } catch (e) { return { v: null, m: "" }; } if (!Q) return { v: null, m: "" }; var m = Q.map(M.tex).join(" \\quad\\text{or}\\quad "); if (stop) return { v: null, m: m }; var g; try { g = step(last, Q, Q.text); if (g.v !== 1 && d) { var h = equal(d, Q[0].l ? Q[0].r : Q[0], 1e-7); if (h.v === 1) { g = h; d = null!; } } } catch (e) { g = { v: 0 }; }
      if (g.v === -1) stop = true; if (g.v === 1 && !(g.left && Q[0].l && Q[0].l.t === "v")) last = Q.length > 1 ? last : Q[0]; return { v: g.v, m: m, bad: g.bad, left: g.left, done: g.v === 1 && Q.every(function (q: MathNode) { return q.l && q.l.t === "v" && !M.has(q.r, q.l.n); }) };
    });
  }
  return { run: run, read: read };
})(typeof StepsMaths !== "undefined" ? StepsMaths : require("./steps-maths.js"), typeof StepsNumbers !== "undefined" ? StepsNumbers : require("./steps-numbers.js"), typeof StepsSolve !== "undefined" ? StepsSolve : require("./steps-solve.js")); if (typeof module !== "undefined") module.exports = StepsCheck;
