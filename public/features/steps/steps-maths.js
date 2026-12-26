var StepsMaths = (function () {
  "use strict";
  var ARC = { asin: "arcsin", acos: "arccos", atan: "arctan" }, ONE = { sec: "cos", csc: "sin", cot: "tan" }, FN = ["sin", "cos", "tan", "ln", "sqrt", "exp", "asin", "acos", "atan", "log", "sinh", "cosh", "tanh", "sec", "csc", "cot"], NOT = /^(abs|sgn|sign|floor|ceil|round|max|min|mod|erf|det|lim|sum|int|lg|lb|sech|csch|coth|cosec|arc|asinh|acosh|atanh|arsinh|arcosh|artanh|cis|rand|root|cbrt|log_|ln_|sin_|cos_|tan_)/, GK = {}, GREEK = "varepsilon epsilon upsilon varphi lambda alpha gamma delta theta kappa sigma omega Omega beta zeta iota Phi Psi phi psi chi rho tau eta mu nu xi pi".split(" ");
  GREEK.forEach(function (g) { GK[g] = "\\" + g; });
  var WORDS = FN.concat(GREEK).sort(function (a, b) { return b.length - a.length; }), n = function (v) { return { t: "n", v: v }; }, V = function (x) { return { t: "v", n: x }; }, o = function (t, a, b) { return { t: t, a: a, b: b }; }, f = function (k, a) { return { t: "f", n: k, a: a }; };
  function strange(k) { var left = 0, l = k; while (l) { var h = WORDS.filter(function (x) { return l.indexOf(x) === 0; })[0]; if (!h) left++; l = l.slice((h || l[0]).length); } return left > 4 || left > 3 && /[aeiou]/.test(k) && k === k.toLowerCase(); }
  function call(k, a) { return ONE[k] ? o("/", n(1), f(ONE[k], a)) : f(k, a); }
  function parse(s) {
    var T = [], m, re = /\s*(\d+\.?\d*|\.\d+|Δ[a-z](?:_[a-z0-9]+)?|[a-z]+(?:_[a-z0-9]+)?|[-+*\/^()=])/gi, last = 0; s = s.replace(/[−–]/g, "-").replace(/(?:\bdelta\s+|Δ\s*)([a-z])/gi, "Δ$1").replace(/[·×]/g, "*").replace(/μ/g, "mu").replace(/π/g, "pi").replace(/√/g, "sqrt").replace(/arc(sin|cos|tan)(?![a-z])/gi, "a$1").replace(/\blog_\{?10\}?(?!\d)/g, " log ").replace(/²/g, "^2").replace(/³/g, "^3");
    while ((m = re.exec(s))) { if (s.slice(last, m.index).trim()) throw Error("?"); last = re.lastIndex; var k = m[1], word = (/^[a-z]+/i.exec(k) || [""])[0]; if (NOT.test(k) && FN.indexOf(k) < 0 || word === k && !GK[k] && strange(k)) throw Error("?"); if (/^[a-z]+_/i.test(k)) { var cut = k.indexOf("_"), head = k.slice(0, cut), tail = k.slice(cut), w = GK[head] ? head : head.slice(-1); head = head.slice(0, head.length - w.length); while (head) { var hw = WORDS.filter(function (x) { return head.indexOf(x) === 0; })[0] || head[0]; T.push(hw); head = head.slice(hw.length); } T.push(w + tail); } else if (/^[a-z]/i.test(k) && FN.indexOf(k) < 0 && !GK[k]) { while (k) { var h = WORDS.filter(function (x) { return k.indexOf(x) === 0; })[0] || k[0]; T.push(h); k = k.slice(h.length); } } else T.push(k); } if (s.slice(last).trim()) throw Error("?");
    var i = 0, pk = function () { return T[i]; };
    function sum() { var a = prod(); while (pk() === "+" || pk() === "-") { var k = T[i++]; a = o(k, a, prod()); } return a; }
    function prod() { var a = un(); for (;;) { var k = pk(); if (k === "*" || k === "/") { i++; a = o(k, a, un()); } else if (k && !/^[-+=)^]$/.test(k)) a = o("*", a, pow()); else return a; } }
    function un() { if (pk() === "-") { i++; return o("*", n(-1), un()); } return pow(); }
    function pow() { var a = atom(); if (pk() === "^") { i++; return o("^", a, un2()); } return a; }
    function un2() { if (pk() === "-") { i++; return o("*", n(-1), un2()); } return pow(); }
    function atom() { var k = T[i++]; if (k == null) throw Error("?"); if (k === "(") { var a = sum(); if (T[i++] !== ")") throw Error("?"); return a; } if (/^[\d.]/.test(k)) return n(+k); if (FN.indexOf(k) >= 0) { if (pk() === "^") { i++; var up = un2(), low = simp(up), inv = low.t === "n" && low.v === -1; if (inv && !ARC["a" + k] || !inv && low.t === "n" && low.v < 0) throw Error("?"); T.splice(i, 0, inv ? "a" + k : k); var it = atom(); return inv ? it : o("^", it, up); } if (pk() === "(") { var b = atom(); return call(k, b); } var ar = pow(); while (pk() && (/^[\d.Δ]/.test(pk()) || /^[a-z]/i.test(pk()) && FN.indexOf(pk()) < 0)) ar = o("*", ar, pow()); return call(k, ar); } if (/^[a-zΔ]/i.test(k)) return V(k); throw Error("?"); }
    var a = sum(), r = null; if (pk() === "=") { i++; r = sum(); } if (i < T.length) throw Error("?"); return euler(r ? { l: a, r: r } : a);
  }
  function each(e, g) { if (e.l) { each(e.l, g); each(e.r, g); return; } g(e); if (e.a) each(e.a, g); if (e.b) each(e.b, g); }
  function euler(e) { var yes = false, other = false; each(e, function (x) { if (x.t === "^" && x.a.t === "v" && x.a.n === "e" && x.b.t !== "n") yes = true; if (x.t === "v" && !/^(e|x|y|pi)$/.test(x.n)) other = true; }); if (yes || !other) each(e, function (x) { if (x.t === "v" && x.n === "e") x.n = "ℯ"; }); return e; }
  function ev(e, S) { switch (e.t) { case "n": return e.v; case "v": return e.n === "pi" ? Math.PI : e.n === "ℯ" ? Math.E : S[e.n]; case "+": return ev(e.a, S) + ev(e.b, S); case "-": return ev(e.a, S) - ev(e.b, S); case "*": return ev(e.a, S) * ev(e.b, S); case "/": return ev(e.a, S) / ev(e.b, S); case "^": return Math.pow(ev(e.a, S), ev(e.b, S)); } var x = ev(e.a, S); return e.n === "ln" ? Math.log(x) : e.n === "log" ? Math.log10(x) : Math[e.n](x); }
  function vars(e, O) { O = O || {}; if (e.l) { vars(e.l, O); vars(e.r, O); } else if (e.t === "v") { if (e.n !== "pi" && e.n !== "ℯ") O[e.n] = 1; } else { if (e.a) vars(e.a, O); if (e.b) vars(e.b, O); } return O; }
  var has = function (e, x) { return !!vars(e)[x]; }, key = function (e) { return JSON.stringify(e); };
  function simp(e) {
    if (e.t === "n" || e.t === "v") return e; if (e.t === "f") { var g = simp(e.a); if (e.n === "ln" && g.t === "v" && g.n === "ℯ") return n(1); return f(e.n, g); }
    if (e.t === "+" || e.t === "-") { var L = []; (function go(q, s) { if (q.t === "+" || q.t === "-") { go(q.a, s); go(q.b, q.t === "-" ? -s : s); return; } var p = split(q), c = p.c * s, r = join(1, p.m), k = key(r), h = L.filter(function (z) { return z.k === k; })[0]; if (h) h.c += c; else L.push({ k: k, c: c, m: p.m }); })(o(e.t, simp(e.a), simp(e.b)), 1);
      L = L.filter(function (z) { return z.c; }); if (!L.length) return n(0); L.sort(function (a, b) { return (a.c < 0) - (b.c < 0); }); return L.reduce(function (a, z) { if (!a) return join(z.c, z.m); return z.c < 0 ? o("-", a, join(-z.c, z.m)) : o("+", a, join(z.c, z.m)); }, null); }
    if (e.t === "^") { var a = simp(e.a), b = simp(e.b); if (b.t === "n") { if (b.v === 0) return n(1); if (b.v === 1) return a; if (a.t === "n") return n(Math.pow(a.v, b.v)); if (a.t === "^" && a.b.t === "n") return simp(o("^", a.a, n(a.b.v * b.v))); if (a.t === "f" && a.n === "sqrt" && b.v === 2) return a.a; } return o("^", a, b); }
    var p = split(o(e.t, simp(e.a), simp(e.b))); return join(p.c, p.m);
  }
  function split(e) { var c = 1, m = []; (function go(q, s) { if (q.t === "n" && q.v) { c *= s > 0 ? q.v : 1 / q.v; return; } if (q.t === "n") { c = 0; return; } if (q.t === "*" || q.t === "/") { go(q.a, s); go(q.b, q.t === "/" ? -s : s); return; } var b = q, x = s; if (q.t === "^" && q.b.t === "n") { b = q.a; x = s * q.b.v; } var k = key(b), h = m.filter(function (z) { return z.k === k; })[0]; if (h) h.x += x; else m.push({ k: k, b: b, x: x }); })(e, 1); m = m.filter(function (z) { return z.x; }); return { c: c, m: c ? m : [] }; }
  function join(c, m) {
    if (!c) return n(0); var rk = function (z) { return z.b.t === "v" ? (z.b.n === "x" ? 1 : 0) : z.b.t === "^" ? 2 : z.b.t === "f" ? 4 : 3; }, S = m.slice().sort(function (a, b) { return rk(a) - rk(b); }), P = function (L, k) { return L.reduce(function (a, z) { var x = Math.abs(z.x), q = x === 1 ? z.b : o("^", z.b, n(x)); return a ? o("*", a, q) : q; }, k === 1 ? null : n(k)); };
    var d = 1, u = c; if (c % 1) for (var i = 2; i <= 12; i++) if (Math.abs(c * i - Math.round(c * i)) < 1e-9) { d = i; u = Math.round(c * i); break; }
    var N = P(S.filter(function (z) { return z.x > 0; }), u) || n(1), D = P(S.filter(function (z) { return z.x < 0; }), d); return D ? o("/", N, D) : N;
  }
  var par = function (s) { return "\\left(" + s + "\\right)"; };
  function tex(e) {
    if (e.l) return tex(e.l) + " = " + tex(e.r);
    switch (e.t) {
      case "n": return String(+e.v.toFixed(4)); case "v": var u = e.n.split("_"); if (u[1] === "dot") return "\\dot{" + u[0] + "}"; return (u[0] === "ℯ" ? "e" : u[0][0] === "Δ" ? "\\Delta " + u[0].slice(1) : GK[u[0]] || u[0]) + (u[1] ? "_{" + u[1] + "}" : "");
      case "+": return tex(e.a) + " + " + tex(e.b); case "-": return tex(e.a) + " - " + (/[-+]/.test(e.b.t) ? par(tex(e.b)) : tex(e.b));
      case "/": var ng = e.a.t === "n" && e.a.v < 0 ? n(-e.a.v) : e.a.t === "*" && lead(e.a) < 0 ? neg(e.a) : null; return (ng ? "-" : "") + "\\frac{" + tex(ng || e.a) + "}{" + tex(e.b) + "}";
      case "*": if (e.a.t === "n" && e.a.v === -1) return "-" + side(e.b); return (e.a.t === "*" || e.a.t === "n" ? tex(e.a) : side(e.a)) + (e.b.t === "n" || open(e.a) && !/^(\\left|\\(sin|cos|tan|ln|log|arc|sqrt|frac))/.test(side(e.b)) ? " \\cdot " : e.a.t === "n" || e.a.t === "v" ? " " : "\\,") + side(e.b);
      case "^": if (e.b.t === "/" && e.b.a.t === "n" && e.b.a.v === 1 && e.b.b.t === "n") return "\\sqrt[" + e.b.b.v + "]{" + tex(e.a) + "}"; var b = e.a; if (e.b.t === "/") return (b.t === "v" || b.t === "n" ? tex(b) : par(tex(b))) + "^{" + side(e.b.a) + "/" + (/[*\/]/.test(e.b.b.t) ? par(tex(e.b.b)) : side(e.b.b)) + "}"; if (b.t === "f" && /^(sin|cos|tan)h?$/.test(b.n)) return "\\" + b.n + "^{" + tex(e.b) + "}" + arg(b.a); return (b.t === "v" || b.t === "n" ? tex(b) : par(tex(b))) + "^{" + tex(e.b) + "}";
    }
    if (e.n === "sqrt") return "\\sqrt{" + tex(e.a) + "}"; if (e.n === "exp") return "e^{" + tex(e.a) + "}"; return "\\" + (ARC[e.n] || e.n) + arg(e.a);
  }
  function lead(e) { while (e.t === "*") e = e.a; return e.t === "n" ? e.v : 1; } function neg(e) { if (e.t === "n") return n(-e.v); if (e.a.t === "n" && e.a.v === -1) return e.b; return o("*", neg(e.a), e.b); }
  function open(e) { if (e.t === "*") e = e.b; return e.t === "f" && !/^(sqrt|exp)$/.test(e.n) && e.a.t === "v"; }
  function arg(a) { return a.t === "v" ? " " + tex(a) : par(tex(a)); } function side(e) { return e.t === "+" || e.t === "-" || e.t === "n" && e.v < 0 || e.t === "*" && lead(e) < 0 ? par(tex(e)) : tex(e); }
  function derive(src) {
    var S = [], q = function (e) { var s = tex(e); return e.t === "v" ? s + "'" : par(s) + "'"; }, add = function (d, r, l, x, w) { S.push({ d: d, r: r, m: l + " = " + x, w: w }); };
    function D(e, d) {
      if (!has(e, "x")) return n(0); if (e.t === "v") return n(1); var a = e.a, b = e.b, r, u;
      if (e.t === "+" || e.t === "-") { if (d === 0) add(d, "Sum rule", q(e), q(a) + " " + e.t + " " + q(b), "Each part of a sum changes on its own."); return simp(o(e.t, D(a, d + 1), D(b, d + 1))); }
      if (e.t === "*") {
        if (!has(a, "x") || !has(b, "x")) { var c = has(a, "x") ? b : a, g = c === a ? b : a; if (g.t === "v") return c; u = D(g, d); r = simp(o("*", c, u)); if (g.t !== "^") add(d, "Constant stays", q(e), tex(r), "A number in front only stretches the curve, so it stays in front."); else S[S.length - 1] && (S[S.length - 1].m = q(e) + " = " + tex(r)); return r; }
        add(d, "Product rule", q(e), q(a) + "\\," + side(b) + " + " + side(a) + "\\," + q(b), "Both parts change. Change one at a time, keep the other still, and add."); return simp(o("+", o("*", D(a, d + 1), b), o("*", a, D(b, d + 1))));
      }
      if (e.t === "/") {
        if (!has(b, "x")) { r = simp(o("/", D(a, d), b)); return r; }
        if (!has(a, "x") && b.t === "v") { r = simp(o("/", o("*", n(-1), a), o("^", b, n(2)))); add(d, "One over", q(e), tex(r), "When the bottom grows, the fraction shrinks. That is the minus."); return r; }
        if (!has(a, "x")) { add(d, "One over", q(e), "-" + "\\frac{" + (a.t === "n" && a.v === 1 ? "" : side(a) + "\\cdot ") + q(b) + "}{" + (b.t === "v" ? tex(b) : par(tex(b))) + "^2}", "When the bottom grows, the fraction shrinks. That is the minus."); return simp(o("/", o("*", o("*", n(-1), a), D(b, d + 1)), o("^", b, n(2)))); }
        add(d, "Quotient rule", q(e), "\\frac{" + q(a) + "\\," + side(b) + " - " + side(a) + "\\," + q(b) + "}{" + (b.t === "v" ? tex(b) : par(tex(b))) + "^2}", "The product rule for a top and one over a bottom."); return simp(o("/", o("-", o("*", D(a, d + 1), b), o("*", a, D(b, d + 1))), o("^", b, n(2))));
      }
      if (e.t === "^") {
        if (!has(b, "x")) { r = simp(o("*", b, o("^", a, simp(o("-", b, n(1)))))); if (a.t === "v") { add(d, "Power rule", q(e), tex(r), "Bring the power down in front, then take one off it."); return r; } add(d, "Chain rule", q(e), tex(r) + " \\cdot " + q(a), "Outside first, then times how fast the inside changes."); return simp(o("*", r, D(a, d + 1))); }
        if (has(a, "x")) throw Error("no"); var E = a.t === "v" && a.n === "ℯ"; r = E ? e : o("*", f("ln", a), e); if (b.t === "v") { add(d, "Exponential", q(e), tex(r), "It grows as fast as it is big."); return r; } add(d, "Chain rule", q(e), tex(r) + " \\cdot " + q(b), "Outside first, then times how fast the inside changes."); return simp(o("*", D(b, d + 1), r));
      }
      var I = { sin: [f("cos", a), "The slope of sin is cos: steepest at zero, flat at the top."], cos: [o("*", n(-1), f("sin", a)), "cos starts at its top and goes down. That is the minus."], tan: [o("/", n(1), o("^", f("cos", a), n(2))), "tan is sin over cos, so this is the quotient rule."], ln: [o("/", n(1), a), "ln rises slower and slower: at x its slope is one over x."], sqrt: [o("/", n(1), o("*", n(2), f("sqrt", a))), "A root is the power one half, so this is the power rule."], exp: [f("exp", a), "It grows as fast as it is big."], asin: [o("/", n(1), f("sqrt", o("-", n(1), o("^", a, n(2))))), "It undoes sin, so its slope is one over the slope of sin."], acos: [o("/", n(-1), f("sqrt", o("-", n(1), o("^", a, n(2))))), "Like arcsin, but it goes down."], atan: [o("/", n(1), o("+", n(1), o("^", a, n(2)))), "It undoes tan, and gets flatter far out."], log: [o("/", n(1), o("*", a, f("ln", n(10)))), "log is ln divided by ln 10, which is only a number."], sinh: [f("cosh", a), "sinh and cosh are each other\u2019s slope."], cosh: [f("sinh", a), "sinh and cosh are each other\u2019s slope, without a minus."], tanh: [o("/", n(1), o("^", f("cosh", a), n(2))), "tanh is sinh over cosh, so this is the quotient rule."] }[e.n];
      if (a.t === "v") { add(d, "Slope of " + (ARC[e.n] || e.n), q(e), tex(I[0]), I[1]); return I[0]; } add(d, "Chain rule", q(e), side(simp(I[0])) + " \\cdot " + q(a), "Outside first, then times how fast the inside changes. " + I[1]); return simp(o("*", I[0], D(a, d + 1)));
    }
    var e = typeof src === "string" ? parse(src) : src; if (e.l) throw Error("?"); e = clean(e); var r = simp(D(e, 0)), ok = 0, bad = 0, K = Object.keys(vars(e)); for (var i = 0; i < 80; i++) { var P = {}, h = 1e-5; K.concat("x").forEach(function (k) { P[k] = i % 2 ? .05 + Math.random() * .85 : .4 + Math.random() * 2; }); var A = Object.assign({}, P), B = Object.assign({}, P); A.x += h; B.x -= h; var w = (ev(e, A) - ev(e, B)) / 2 / h, z = ev(r, P), h2 = 4e-5; A.x = P.x + h2; B.x = P.x - h2; var w2 = (ev(e, A) - ev(e, B)) / 2 / h2; if (!(Math.abs(w - w2) <= 1e-6 * (1 + Math.abs(w)))) continue; if (isFinite(w) && isFinite(z)) Math.abs(w - z) < 1e-4 * (1 + Math.abs(w)) ? ok++ : bad++; }
    if (S.length > 1 || !S.length) S.push({ d: 0, r: "Put together", m: "f'(x) = " + tex(r), w: "" }); return { e: e, r: r, s: S, bad: bad, ok: ok > 9 && !bad };
  }
  function clean(e) { if (e.a) e.a = clean(e.a); if (e.b) e.b = clean(e.b); return e.t === "*" && e.a.t === "n" && e.b.t === "n" ? n(e.a.v * e.b.v) : e; }
  function follows(p, q) {
    var A = vars(p), B = vars(q), both = Object.keys(A).filter(function (k) { return B[k]; }), all = Object.keys(Object.assign({}, A, B)); if (Object.keys(B).some(function (k) { return !A[k]; })) return { v: 0 };
    for (var u of both) { var ok = 0, bad = null, g = 0; for (var i = 0; i < 80 && g < 12; i++) { var S = {}; all.forEach(function (k) { S[k] = Math.round((1 + Math.random() * 4) * 10) / 10; }); var F = function (x) { S[u] = x; return ev(p.l, S) - ev(p.r, S); }, rt = null; for (var sg = 1; sg > -2 && !rt; sg -= 2) { var lo = null, pv = null; for (var x = .02; x < 40; x *= 1.12) { var y = F(sg * x); if (isFinite(y) && pv != null && y * pv < 0) { rt = [sg * lo, sg * x]; break; } pv = isFinite(y) ? y : null; lo = x; } } if (!rt) continue; var a = rt[0], b = rt[1], fa = F(a); for (var j = 0; j < 60; j++) { var m = (a + b) / 2, fm = F(m); if (fm * fa > 0) { a = m; fa = fm; } else b = m; } if (Math.abs(F(a)) > 1e-6) continue; var l = ev(q.l, S), r = ev(q.r, S); if (!isFinite(l) || !isFinite(r)) continue; g++; if (Math.abs(l - r) < 1e-6 * (1 + Math.abs(l))) ok++; else if (!bad) bad = { S: Object.assign({}, S), l: l, r: r }; } if (g >= 6) return bad ? { v: -1, bad: bad } : { v: 1 }; }
    return { v: 0 };
  }
  function fromTex(t) {
    var s = String(t).replace(/\\(left|right|big|Big|bigg|Bigg|displaystyle|textstyle|limits|nolimits)(?![a-zA-Z])/g, "").replace(/\\[,;:! ]|~|\\q?quad(?![a-zA-Z])/g, " ").replace(/\\(exponentialE|mathrm\s*\{e\})/g, "e").replace(/\\(differentialD|mathrm\s*\{d\})/g, "d").replace(/\\operatorname\s*\{([a-z]+)\}/g, "\\$1").replace(/\\arc(sin|cos|tan)(?![a-zA-Z])/g, "\\a$1").replace(/\\log\s*_\s*(\{\s*10\s*\}|\{\s*1\s*0\s*\})/g, "\\log ").replace(/\\(sin|cos|tan)\s*\^\s*\{\s*-\s*1\s*\}/g, "\\a$1 ").replace(/\\(cdot|times|ast)(?![a-zA-Z])/g, "*").replace(/\\div(?![a-zA-Z])/g, "/").replace(/\\lbrack|\\\[|\[/g, "(").replace(/\\rbrack|\\\]|\]/g, ")").replace(/\\[dt]frac/g, "\\frac").replace(/\\Delta\s*/g, "Δ"), i = 0;
    function arg() { while (s[i] === " ") i++; if (s[i] === "{") { i++; var x = run("}"); i++; return x; } if (s[i] === "\\") { var m = /^\\[a-zA-Z]+/.exec(s.slice(i)); if (!m) throw Error("?"); if (/^\\(frac|sqrt)$/.test(m[0])) return one(); i += m[0].length; return word(m[0].slice(1)); } if (i >= s.length) throw Error("?"); return s[i++]; }
    function word(w) { if (FN.indexOf(w) >= 0 || GK[w]) return " " + w + " "; throw Error("?"); }
    function one() {
      var c = s[i]; if (c === "{") { return "(" + arg() + ")"; } if (c === "^") { i++; return "^(" + arg() + ")"; } if (c === "_") { i++; var u = arg().replace(/\\?(text|mathrm)/g, "").replace(/[\s{},()]/g, ""); if (!/^[a-z0-9]+$/i.test(u)) throw Error("?"); return "_" + u + " "; }
      if (c !== "\\") { i++; return c; } var m = /^\\([a-zA-Z]+)/.exec(s.slice(i)); if (!m) throw Error("?"); i += m[0].length; var w = m[1];
      if (w === "frac") { var p = arg(), q = arg(); return "((" + p + ")/(" + q + "))"; } if (w === "dot") { var dn = arg().trim(); if (!/^[a-z]$/i.test(dn)) throw Error("?"); return " " + dn + "_dot "; } if (w === "mathrm") { var z = arg(); if (z.trim().length > 1) throw Error("?"); return z; }
      if (w === "sqrt") { while (s[i] === " ") i++; if (s[i] === "(") { i++; var k = ""; while (s[i] && s[i] !== ")") k += s[i++]; i++; return "((" + arg() + ")^(1/(" + k + ")))"; } return " sqrt(" + arg() + ")"; }
      if (FN.indexOf(w) >= 0) { while (s[i] === " ") i++; if (s[i] === "_") throw Error("?"); if (s[i] === "^") { i++; var e = arg(); if (/^\s*-/.test(e)) throw Error("?"); while (s[i] === " ") i++; var g = s[i] === "(" ? paren() : s[i] === "{" ? arg() : one() + (s[i] === "_" ? one() : ""); return "(" + w + "(" + g + "))^(" + e + ")"; } return " " + w + (s[i] === "{" ? "(" + arg() + ")" : " "); }
      return word(w).trimEnd() + (s[i] === "_" || s[i] === " " && s[i + 1] === "_" ? "" : " ");
    }
    function paren() { var d = 0, x = ""; do { if (s[i] === "(") d++; if (s[i] === ")") d--; x += s[i] === "\\" || s[i] === "^" || s[i] === "_" || s[i] === "{" ? one() : s[i++]; } while (d && i < s.length); return x; }
    function run(end) { var x = ""; while (i < s.length && s[i] !== end) x += one(); if (end && s[i] !== end) throw Error("?"); return x; }
    return run("").replace(/\s+_/g, "_").replace(/\s+/g, " ").trim();
  }
  return { fromTex: fromTex, n: n, V: V, o: o, f: f, simp: simp, vars: vars, has: has, parse: parse, tex: tex, derive: derive, follows: follows, ev: ev };
})(); if (typeof module !== "undefined") module.exports = StepsMaths;
