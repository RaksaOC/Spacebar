(function () {
  "use strict";
  var M = StepsMaths, LIB = StepsLibrary, P = {
    steps: "M4 19h5v-5h5V9h5V4", book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5zM20 18v3H6.5A2.5 2.5 0 0 1 4 18.5", all: "M4 6h16M4 11h9M4 16h7M17 11v9M12.5 15.5h9", ans: "M5 9h9M5 14h9M18 7v11M15 15l3 3 3-3", plus: "M12 5v14M5 12h14", x: "M6 6l12 12M18 6L6 18", next: "M12 5v13M6 12l6 6 6-6", yes: "M5 12.5l4.5 4.5L19 7"
  }, KEYS = [["Δ", "Δ", "Change of"], ["μ", "μ", "mu"], ["π", "π", "pi"], ["√", "√(", "Square root"], ["x²", "^", "Power"], ["xₙ", "_", "Small letter below"], ["a/b", "/", "Fraction"], ["ln", "ln(", "Natural log"]];
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; }
  function ic(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>'; }
  function tip(b, l) { b.type = "button"; b.setAttribute("aria-label", l); b.setAttribute("data-tip", l); return b; }
  function ib(k, l, fn) { var b = tip(el("button", "hst-i", ic(k)), l); b.addEventListener("click", function () { fn(b); }); return b; }
  function K(t) { return HubMath.html("\\displaystyle " + t, false); }
  function words(s, f) { return s.split(/\\\((.+?)\\\)/).map(function (x, i) { return i % 2 ? f(x) : x.replace(/&/g, "&amp;").replace(/</g, "&lt;"); }).join(""); }
  function read(t) { t = String(t || "").trim(); if (/\\[a-zA-Z]/.test(t)) t = M.fromTex(t); var dx = /^\(*\s*d\s*\)?\s*\/\s*\(?\s*d\s*x\s*\)*/.exec(t); if (dx) t = t.slice(dx[0].length); if (/(^|[^a-z_])d[a-zΔ](?![a-z])/i.test(t)) throw Error("?"); var e = M.parse(t.replace(/^\s*[fgh]\s*\(\s*x\s*\)\s*=/, "y =")); if (dx) { if (e.l) throw Error("?"); e.dx = true; } return e; }
  function made(f) { return { k: "book", l: "Where it comes from", s: f.s.map(function (s) { return { r: s[0], m: s[1], w: s[2], d: "" }; }), a: f.f, ok: false }; }
  function slope(e) { var r = M.derive(e); return { h: "\\tfrac{d}{dx}", l: "Derivative", s: r.s.map(function (s) { return { r: s.r, m: s.m, w: s.w, d: "", dp: s.d }; }), a: r.s[r.s.length - 1].m, ok: r.ok }; }
  function ways(e) {
    var W = [], V = Object.keys(M.vars(e)), same = JSON.stringify(e), add = function (f) { try { var w = f(); if (w && w.s.length) W.push(w); } catch (x) { return; } };
    if (!e.l) { if (V.indexOf("x") >= 0) add(function () { return slope(e); }); return W; }
    LIB.forEach(function (f) { if (f.q && JSON.stringify(M.parse(f.q)) === same) W.push(made(f)); });
    if (e.l.t === "v" && !M.has(e.r, e.l.n)) { V = V.filter(function (v) { return v !== e.l.n; }); if (V.indexOf("x") >= 0 && /^[yfgh]$/.test(e.l.n)) add(function () { return slope(e.r); }); }
    V.sort(function (a, b) { return (b === "x") - (a === "x"); }).forEach(function (v) { add(function () { var r = StepsSolve(e, v), n = M.tex({ t: "v", n: v }); return r && r.ok ? { h: n + " = {?}", l: "Solve for " + v.replace("_", " "), s: r.s, a: r.a, ok: true } : null; }); });
    return W;
  }
  function find(v) { v = v.toLowerCase(); return v.length > 2 && !/[=^()+*\/\\]/.test(v) ? LIB.filter(function (f) { return (f.n + " " + f.g + " " + f.k).toLowerCase().indexOf(v) >= 0; }) : []; }

  function panel(o) {
    var box = el("div", "hst"), top = el("div", "hst-t"), keys = el("div", "hst-k"), body = el("div", "hst-b"), inp = null, view = el("span", "hst-v"), cur = null, asked = null, name = "Steps";
    var all = ib("all", "Put the steps in the note", function (b) { o.put(html(false), b, name); }), ans = ib("ans", "Put only the answer in the note", function (b) { o.put(html(true), b, name); }), shut = ib("x", "Close", function () { o.close(); });
    function words2(s) { return words(s, function (x) { return HubMath.span(x); }); }
    function html(only) { return (inp && asked ? "<p>" + HubMath.span(asked, true) + "</p>" : "") + (only ? "<p>" + HubMath.span(cur.a, true) + "</p>" : "<ol>" + cur.s.map(function (s) { return "<li>" + words2(s.r) + HubMath.span(s.m, true) + "</li>"; }).join("") + "</ol>"); }
    function show(W, n) {
      body.replaceChildren(); cur = W[n || 0] || null; all.hidden = ans.hidden = !cur; if (!cur) return;
      if (W.length > 1) { var bar = el("div", "hst-w"); W.forEach(function (w) { var b = tip(el("button", "keycap" + (w === cur ? " on" : ""), w.k ? ic(w.k) : HubMath.html(w.h, false)), w.l); b.setAttribute("aria-pressed", String(w === cur)); b.addEventListener("click", function () { show(W, W.indexOf(w)); }); bar.appendChild(b); }); body.appendChild(bar); }
      var list = el("div", "hst-l"), at = -1, R = cur.s.map(function (s, i) {
        var r = el("div", "hst-s" + (s.dp ? " d" + Math.min(s.dp, 3) : "")), h = el("button", "hst-h", '<span class="t">' + words(s.r, K) + '</span><span class="m">' + K(s.m) + "</span>"); h.type = "button"; h.setAttribute("aria-expanded", "false"); h.addEventListener("click", function () { go(at === i ? -1 : i); });
        r.append(h, ib("plus", "Put this step in the note", function (b) { o.put("<p>" + words2(s.r) + "</p><p>" + HubMath.span(s.m, true) + "</p>", b, name); })); list.appendChild(r); return r;
      });
      function go(i) {
        if (R[at]) { R[at].classList.remove("on"); R[at].firstChild.setAttribute("aria-expanded", "false"); R[at].querySelectorAll(".do,.w").forEach(function (x) { x.remove(); }); } at = i; var r = R[i], s = cur.s[i]; if (!r) return;
        r.classList.add("on"); r.firstChild.setAttribute("aria-expanded", "true"); if (s.d) r.querySelector(".t").after(el("span", "do", K(s.d))); if (s.w) r.appendChild(el("p", "w", words(s.w, K))); var a = r.getBoundingClientRect(), b = list.getBoundingClientRect(); if (a.top < b.top) list.scrollTop -= b.top - a.top; else if (a.bottom > b.bottom) list.scrollTop += Math.min(a.bottom - b.bottom, a.top - b.top); if (o.fit) o.fit();
      }
      var foot = el("div", "hst-a", (cur.ok ? '<i class="ok" role="img" aria-label="Checked" data-tip="Checked">' + ic("yes") + "</i>" : "") + '<span class="m">' + K(cur.a) + "</span>"), nx = tip(el("button", "keycap m", ic("next")), "Next step"); nx.addEventListener("click", function () { go(at + 1 < R.length ? at + 1 : 0); }); foot.appendChild(nx); body.append(list, foot);
    }
    function library(L) {
      all.hidden = ans.hidden = true; var d = el("div", "hst-f"), g = ""; L.forEach(function (f, i) { if (L.length > 3 && f.g !== g) d.appendChild(el("h4", "", g = f.g)); var b = el("button", i ? "" : "on", "<span>" + f.n + "</span><span>" + HubMath.html(f.f, false) + "</span>"); b.type = "button"; b.addEventListener("click", function () { inp.value = name = f.n; asked = f.f; view.innerHTML = ""; show([made(f)].concat(f.q ? ways(M.parse(f.q)).filter(function (w) { return !w.k; }) : [])); inp.focus(); }); d.appendChild(b); }); body.replaceChildren(d);
    }
    function typed() {
      var v = inp.value.trim(), L = find(v), e = null; name = "Steps"; asked = null; view.innerHTML = ""; if (L.length) return library(L); if (!v) { if (o.alone) library(LIB); else show([]); return; }
      try { e = read(v); } catch (x) { return show([]); } asked = (e.dx ? "\\frac{d}{dx}\\left(" : "") + M.tex(e) + (e.dx ? "\\right)" : ""); view.innerHTML = K(asked); show(ways(e));
    }
    if (o.tex == null) {
      inp = el("input"); inp.type = "text"; inp.placeholder = "Equation or formula name"; inp.setAttribute("aria-label", "Equation or formula name"); inp.autocomplete = "off"; inp.spellcheck = false; inp.maxLength = 400; top.append(inp, view); inp.addEventListener("input", typed);
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); var b = body.querySelector(".hst-f button") || body.querySelector(".hst-a .keycap"); if (b) b.click(); } if (e.key === "Escape") { e.preventDefault(); o.close(); } });
      KEYS.forEach(function (k) { var b = tip(el("button", "keycap", k[0]), k[2]); b.addEventListener("mousedown", function (e) { e.preventDefault(); }); b.addEventListener("click", function () { inp.setRangeText(k[1], inp.selectionStart, inp.selectionEnd, "end"); inp.focus(); typed(); }); keys.appendChild(b); });
    } else top.appendChild(el("span", "hst-q"));
    top.append(all, ans, shut); if (o.alone) shut.hidden = true; all.hidden = ans.hidden = true; box.append(top); if (inp) box.append(keys); box.append(body);
    HubMath.load().then(function () { if (inp) { typed(); if (o.fit) o.fit(); return; } var e = null; try { e = read(o.tex); } catch (x) { e = null; } top.firstChild.innerHTML = K(e && !e.dx ? M.tex(e) : o.tex); var W = e ? ways(e) : []; if (W.length) show(W); else body.appendChild(el("p", "hst-n", "No steps for this one yet")); if (o.fit) o.fit(); }, function () { body.appendChild(el("p", "hst-n", "No connection")); });
    return { el: box, focus: function () { if (inp) inp.focus({ preventScroll: true }); } };
  }
  window.HubSteps = { panel: panel, icon: ic, can: function (tex) { try { return ways(read(tex)).length > 0; } catch (e) { return false; } } };
})();
