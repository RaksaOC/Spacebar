/* What the admin panel shows when there is nothing to show: a picture (shared/ui/state-art.ts), a line, and the way out.
   AdminState.view(art, title, { text, small, alert, go: [label, fn] }). art: the picture's name. */
(function () {
  "use strict";
  var mk = function <K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, x?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (x) e.textContent = x as string; return e; };
  function view(art: string, title: string, o: { small?: number; alert?: number; text?: string | number | null; go?: any }) {
    o = o || {}; var v = mk("div", "sv" + (o.small ? " small" : "")), a = document.createElement("hub-art"); a.setAttribute("name", art); if (o.alert) v.setAttribute("role", "alert");
    v.append(a, mk("b", "", title)); if (o.text) v.append(mk("p", "", o.text));
    if (o.go) { var b = mk("button", "btn", o.go[0]); b.type = "button"; b.onclick = o.go[1]; v.append(b); }
    return v;
  }
  /* skeletons: bars in the shape of what is on its way */
  function bar(w: string | number, h: number, c?: string) { var s = mk("span", "skel" + (c ? " " + c : "")); s.style.width = typeof w === "number" ? w + "px" : w; s.style.height = (h || 12) + "px"; return s; }
  var W = ["72%", "48%", "60%", "38%", "54%", "66%", "44%"];
  function many(n: number, f: (i: number) => void) { return Array.from({ length: n }, function (_, i) { return f(i); }); }
  var skel = {
    nums: function (names: (string | number | null | undefined)[]) { var g = mk("div", "nums"); names.forEach(function (n) { var d = mk("div"); d.append(mk("span", "", n), bar("52%", 27, "v"), bar("70%", 10)); g.append(d); }); return g; },
    box: function (title: string | number | null | undefined, kids: HTMLDivElement[]) { var b = mk("section", "box"), h = mk("div", "box-h"); if (title) { h.append(mk("h3", "", title)); b.append(h); } kids.forEach(function (k) { b.append(k); }); return b; },
    chart: function (title: string | number | null | undefined) { var c = mk("div", "sk-ch"); many(18, function (i) { c.append(bar("auto", 34 + (i * 53 + i * i * 17) % 150)); }); return skel.box(title, [c]); },
    bars: function (title: string | number | null | undefined) { var l = mk("div", "sk-l"); many(5, function (i) { var d = mk("div"); d.append(bar(W[i + 2], 11), bar(80 - i * 15 + "%", 8)); l.append(d); }); return skel.box(title, [l]); },
    table: function (title: string | number | null | undefined, cols: (string | number | null | undefined)[][], o?: { rows?: number; face?: boolean | number }) {
      o = o || {}; var t = mk("table", "tb"), h = mk("tr"), b = mk("tbody"), H = mk("thead"), w = mk("div", "tw"); H.append(h); t.append(H, b); w.append(t);
      cols.forEach(function (c) { h.append(mk("th", c[1] ? "n" : "", c[0])); });
      many(o.rows || 8, function (r) { var tr = mk("tr"); cols.forEach(function (c, i) { var td = mk("td"); if (!i && o.face) { var p = mk("span", "per"), s = mk("span"); s.append(bar(110 + (r * 37) % 70, 11), bar(150 + (r * 23) % 60, 9)); p.append(bar(28, 28, "o"), s); td.append(p); } else if (c[0] || !i) td.append(bar(c[1] ? "46px" : W[(r + i) % 7], 11, c[1] ? "r" : "")); tr.append(td); }); b.append(tr); });
      return skel.box(title, [w]);
    },
    row: function (..._kids: (string | Node)[]) { var r = mk("div", "row"); r.append.apply(r, arguments as unknown as ((string | Node)[])); return r; },
    tools: function () { var t = mk("div", "tools"); t.append(bar(380, 40, "srch-s"), bar(64, 11)); return t; },
    head: function () { var h = mk("div", "head"), p = mk("span", "per"), s = mk("span"); s.append(bar(170, 17), bar(210, 12)); p.append(bar(52, 52, "o"), s); h.append(p); return h; }
  };
  window.AdminState = { view: view, skel: skel, bar: bar };
})();
