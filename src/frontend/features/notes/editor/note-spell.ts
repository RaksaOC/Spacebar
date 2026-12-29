/* Spelling and grammar while you write. The engine is viewers/spell.js, a worker that only starts when one of the two is on.
   NoteSpell.mount({ ed, on, menu, replace, toast }) underlines mistakes in the note without touching its HTML (CSS highlights)
   and gives { refresh, hit, box }: hit(x, y) is the mistake under the pointer as menu items, box is the same for a text box on a canvas. */

interface NoteSpellMountOptions {
  ed: HTMLElement;
  toast: (msg: string, action?: string, fn?: () => void) => void;
  on: () => { sp: boolean; gr: boolean };
  native: () => boolean;
  id: () => string;
  replace: (r: any, x: string) => void;
  menu: (rect: { focus: () => void }, items: string[]) => void;
}

(function () {
  "use strict";
  var WORDS = "hub-spell-words", SKIP = "hub-spell-skip", ONCE = "hub-spell-once", NEAR = 24, BLOCK = /^(P|H[1-6]|LI|TD|TH|BLOCKQUOTE|DIV|UL|OL|TABLE|TBODY|THEAD|TR|FIGURE|FIGCAPTION|SECTION|SUMMARY|DETAILS)$/, HOLE = "\ufffc";
  var can = !!(window.CSS && CSS.highlights && window.Highlight && window.Worker && window.DecompressionStream);
  var get = function (k: string) { try { var v = JSON.parse(localStorage.getItem(k)!); return Array.isArray(v) ? v : []; } catch (e) { return []; } }, put = function (k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- the engine ---------- */
  var W: Worker = null!, up = false, broke = false, asks: Record<number, (res: unknown[]) => void> = {}, n = 0, known = new Map(), wake: ((ok: boolean) => void)[] = [];
  function start() {
    if (W || !can) return; broke = false;
    try { W = new Worker("/viewers/spell.js", { type: "module" }); } catch (e) { broke = true; return; }
    W.onmessage = function (e) {
      var d = e.data; if (d.ready) { up = true; wake.splice(0).forEach(function (f) { f(true); }); return; }
      if (d.fail) return stop(true);
      var a = asks[d.id]; delete asks[d.id]; if (a) a(d.res);
    };
    W.onerror = function () { stop(true); }; words();
  }
  function stop(bad?: boolean) { if (W) W.terminate(); W = null!; up = false; broke = !!bad; asks = {}; wake.splice(0).forEach(function (f) { f(false); }); }
  function words() { var l = get(WORDS); if (W) W.postMessage({ words: l.concat(l.map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); })) }); }
  /* what is wrong in each text; answers are remembered, so only what changed is read again */
  function check(texts: any[], done: (res: any[][]) => void) {
    var ask = texts.filter(function (t, i) { return !known.has(t) && texts.indexOf(t) === i; }), out = function () { done(texts.map(function (t) { return known.get(t) || []; })); }; if (!ask.length) return out(); if (!W) return;
    var id = ++n; asks[id] = function (res) { if (known.size > 4000) known.clear(); ask.forEach(function (t, i) { known.set(t, res[i]); }); if (texts.every(function (t) { return known.has(t); })) out(); else check(texts, done); }; W.postMessage({ id: id, texts: ask });
  }
  var skipKey = function (m: { g?: unknown; w?: string ; k?: string }, w: string) { return m.k + "|" + w.toLowerCase(); };

  function around(t: string, s: number, e: number, p?: string, q?: string) { return [((p || "\u0002") + "\n" + t.slice(0, s)).slice(-NEAR), (t.slice(e) + "\n" + (q || "\u0003")).slice(0, NEAR)]; }

  function mount(o: NoteSpellMountOptions) {
    var ed = o.ed, hits: { b: any; m: any ; w?: string; r?: any; c?: string[] }[] = [], t: number | NodeJS.Timeout = 0, run = 0, typing = false, typed = 0, waiting = false, on = function () { return can ? o.on() : { sp: false, gr: false }; }, any = function () { var x = on(); return x.sp || x.gr; };
    function ignored() {
      var all = new Set(get(SKIP)), id = o.id(), list: string[][] = get(ONCE), moved = false, mine = list.filter(function (x) { return x[0] === id; });
      return { has: function (m: { g?: unknown; k?: string }, w: string, c: string[]) {
        var k = skipKey(m, w); if (all.has(k) || all.has("@" + id + "|" + k)) return true;
        var x = mine.filter(function (y) { return y[1] === k && (y[2] === c[0] || y[3] === c[1]); })[0]; if (!x) return false;
        if (x[2] !== c[0] || x[3] !== c[1]) { x[2] = c[0]; x[3] = c[1]; moved = true; } return true;
      }, keep: function () { if (moved) put(ONCE, list); } };
    }
    function wanted(m: { g?: unknown; k?: string }, w: string, set: { sp: boolean; gr: boolean }, skip: ReturnType<typeof ignored>, c: string[]) { return (m.g ? set.gr : set.sp) && !skip.has(m, w, c); }
    /* the text of every paragraph, bullet and cell, with where each piece of it stands. Code, equations and embeds leave a hole */
    function blocks() {
      var out: any[] = [], at = new Map();
      (function walk(n, b) {
        for (var c = n.firstChild as HTMLElement; c; c = c.nextSibling as HTMLElement) {
          if (c.nodeType === 3) { if (c.nodeValue) { var B = at.get(b); if (!B) { B = { t: "", n: [], s: [], el: b }; at.set(b, B); out.push(B); } B.n.push(c); B.s.push(B.t.length); B.t += c.nodeValue.replace(/[\u00a0\u200b]/g, " "); } continue; }
          if (c.nodeType !== 1 || c.tagName === "PRE" || c.matches(".emb,.ai-sug,.ai-old,.pics,svg,ul:has(a[href^=\"#ref=\"])")) continue;
          if (c.matches("code,.math,img,a[href^=\"#cite=\"]") || c.tagName === "BR") { var B2 = at.get(b); if (B2) B2.t += c.tagName === "BR" ? "\n" : HOLE; continue; }
          walk(c, BLOCK.test(c.tagName) ? c : b);
        }
      })(ed, ed);
      out.forEach(function (b, i) { b.p = i ? out[i - 1].t.slice(-NEAR) : ""; b.q = i < out.length - 1 ? out[i + 1].t.slice(0, NEAR) : ""; });
      return out.filter(function (b) { return /[A-Za-z]{2}/.test(b.t); });
    }
    function range(b: { n: HTMLElement[]; s: number[] }, s: number, e: number) {
      var spot = function (p: number, end?: boolean) { var i = b.n.length - 1; while (i > 0 && (end ? b.s[i] >= p : b.s[i] > p)) i--; return [b.n[i], Math.max(0, Math.min(b.n[i].nodeValue!.length, p - b.s[i]))]; }, a: any = spot(s), z: any = spot(e, true), r = document.createRange();
      try { r.setStart(a[0], a[1]); r.setEnd(z[0], z[1]); } catch (x) { return null; } return r.collapsed ? null : r;
    }
    function clear() { hits = []; if (can) { CSS.highlights.delete("nt-sp"); CSS.highlights.delete("nt-gr"); } }
    function refresh() {
      clearTimeout(t); t = 0; if (!any()) { clear(); known.clear(); if (W) stop(); return; } if (!ed.isContentEditable || !ed.isConnected) return clear();
      var l = blocks(); if (!l.length) return clear(); if (!W) { if (broke) return; start(); } if (!up) { if (!waiting) { waiting = true; wake.push(function (ok) { waiting = false; if (ok) refresh(); }); } return; }
      /* what is on screen first, a few at a time */
      var me = ++run, i = 0, new1: { b: unknown; m: string }[] = [], H = innerHeight, order = l.map(function (b) { var r = b.el.getBoundingClientRect(); return [r.bottom < 0 ? -r.bottom : r.top > H ? r.top - H : 0, b]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      (function step() {
        if (me !== run) return; var part = order.slice(i, i += 40); if (!part.length) return; var last = i >= order.length;
        check(part.map(function (b) { return b.t; }), function (res) { if (me !== run) return; part.forEach(function (b, k) { res[k].forEach(function (m) { new1.push({ b: b, m: m }); }); }); if (last) { hits = new1; paint(); } else { if (!hits.length || i === 40) { var was = hits; hits = new1.slice(); paint(); if (was.length > hits.length) hits = was; } step(); } });
      })();
    }
    function paint() {
      var set = on(), skip = ignored(), sel = getSelection(), c = sel!.rangeCount && sel!.isCollapsed && ed.contains(sel!.anchorNode) ? sel : null, sp: any[] = [], gr: any[] = [];
      hits = hits.filter(function (h) { var w = h.b.t.slice(h.m.s, h.m.e); h.c = around(h.b.t, h.m.s, h.m.e, h.b.p, h.b.q); if (!wanted(h.m, w, set, skip, h.c)) return false; h.w = w; h.r = h.r || range(h.b, h.m.s, h.m.e); return !!h.r; }); skip.keep();
      hits.forEach(function (h) { /* not the word you're still typing */ if (typing && c && h.r.endContainer === c.anchorNode && h.r.endOffset === c.anchorOffset) return; (h.m.g ? gr : sp).push(h.r); });
      CSS.highlights.set("nt-sp", new Highlight(...sp)); CSS.highlights.set("nt-gr", new Highlight(...gr));
    }
    function soon(ms?: number) { clearTimeout(t); t = setTimeout(refresh, ms || 450); }
    /* what to do about one mistake: rep(text) puts another in its place */
    function items(m: { w: string ; m?: string; r?: any[]; g?: unknown; k?: string }, w: string, c: string[], rep: (x: string) => void, then: () => void) {
      var l = m.m ? [m.m.replace(/`/g, "\u201c").replace(/\u201c([^\u201c]*)\u201c/g, "\u201c$1\u201d")] : ["Spelling"];
      m.r!.forEach(function (x) { l.push(["", x || "Remove \u201c" + w.trim() + "\u201d", function () { rep(x); }] as unknown as string); }); if (!m.r!.length) l.push("No suggestions");
      var id = o.id(), k = skipKey(m, w), odd = !!m.g || m.k === "BoundaryError", hush = function (list: string, x: unknown, max: number) { return function () { var s = get(list), j = JSON.stringify(x); s.push(x); put(list, s.slice(-max)); then(); o.toast("Ignored", "Undo", function () { put(list, get(list).filter(function (y) { return JSON.stringify(y) !== j; })); then(); }); }; };
      l.push(null!, ["x", "Ignore once", hush(ONCE, [id, k, c[0], c[1]], 1000)] as unknown as string, ["eyeOff", "Ignore all", hush(SKIP, odd ? k : "@" + id + "|" + k, 1000)] as unknown as string);
      if (!odd) l.push((["plus", "Add to dictionary", function () { var d = get(WORDS); if (d.indexOf(w) < 0) d.push(w); put(WORDS, d.slice(-2000)); known.clear(); words(); then(); }]) as unknown as string);
      return l;
    }
    function find(x: number, y: number) { return hits.filter(function (h) { return h.r.startContainer.isConnected && h.r.toString().trim() && ([] as DOMRect[]).some.call(h.r.getClientRects(), function (q) { return x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 2 && y <= q.bottom + 3; }); })[0]; }
    function itemsOf(h: { b: unknown; m: any ; w?: string; r?: unknown; c?: string[] }) { return items(h.m, h.w!, h.c!, function (x) { o.replace(h.r, x); }, refresh); }
    function clicked(e: PointerEvent) {
      if (e.button || e.detail > 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !getSelection()!.isCollapsed || !ed.isContentEditable || (e.target as HTMLElement).closest(".emb,.math,a")) return; typing = false; if (!any()) return;
      var h = find(e.clientX, e.clientY); paint(); if (h) { var q = h.r.getClientRects(); o.menu(q[q.length - 1], itemsOf(h)); }
    }
    function typedIn() { typing = true; typed = Date.now(); }
    document.addEventListener("selectionchange", function () { if (typing && Date.now() - typed > 80 && any()) { typing = false; if (hits.length) paint(); } });
    var watch = can ? new MutationObserver(function () { if (any()) soon(); }) : null;
    /* notes/app puts in a fresh editor for every note it opens */
    function at(e: HTMLElement) {
      ed = e; run++; clear(); ed.spellcheck = !can || !!o.native(); ed.addEventListener("click", clicked); ed.addEventListener("input", typedIn); if (!can) return;
      watch!.disconnect(); watch!.observe(ed, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["contenteditable"] }); if (any()) soon(up ? 60 : 1200);
    }
    at(ed);
    addEventListener("storage", function (e) { if (e.key === WORDS || e.key === SKIP || e.key === ONCE) { known.clear(); words(); soon(); } });
    /* the browser's own checker rests while ours is there */
    function set(told: any) {
      ed.spellcheck = !can || !!o.native(); if (!any()) return refresh(); if (W && up) return refresh();
      if (told) { broke = false; if (!navigator.onLine) o.toast("The first time, this needs the internet."); wake.push(function (ok: any) { if (!ok) o.toast("The checker couldn\u2019t load. Try again later."); }); refresh(); } else soon(1500);
    }
    return { can: can, at: at, set: set, refresh: refresh, hit: function (x: number, y: number) { var h = any() && find(x, y); return h ? itemsOf(h) : null; },
      box: { check: function (text: string, done: (a0: string[]) => any) { if (!any()) return done([]); if (!W) start(); var go = function () { check([text], function (r) { var s = on(), skip = ignored(); done(r[0].map(function (m) { return Object.assign({ w: text.slice(m.s, m.e), c: around(text, m.s, m.e) }, m); }).filter(function (m) { return wanted(m, m.w, s, skip, m.c); })); skip.keep(); }); }; if (up) go(); else wake.push(function (ok: any) { if (ok) go(); }); },
        menu: function (rect: any, m: { w: string; c?: string[] }, rep: (x: string) => void, again: () => void) { o.menu(rect, items(m, m.w || "", m.c || ["", ""], rep, again)); } } };
  }
  window.NoteSpell = { mount: mount };
})();
