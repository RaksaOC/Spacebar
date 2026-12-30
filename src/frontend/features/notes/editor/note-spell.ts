/* Spelling and grammar while you write. The engine is viewers/spell.js, a worker that only starts when one of the two is on.
   NoteSpell.mount({ ed, on, menu, replace, toast }) underlines mistakes in the note without touching its HTML (CSS highlights)
   and gives { refresh, hit, box }: hit(x, y) is the mistake under the pointer as menu items, box is the same for a text box on a canvas.
   Text boxes (names, tasks, spreadsheet cells) can't have such underlines: a clear copy of the text lies over them and carries those. */

interface NoteSpellMountOptions {
  ed: HTMLElement;
  toast: (msg: string, action?: string, fn?: () => void) => void;
  on: () => { sp: boolean; gr: boolean; deep?: boolean };
  native: () => boolean;
  id: () => string;
  replace: (r: any, x: string) => void;
  menu: (rect: { focus: () => void }, items: string[]) => void;
  ai?: () => void;
}

(function () {
  "use strict";
  var WORDS = "hub-spell-words", SKIP = "hub-spell-skip", ONCE = "hub-spell-once", NEAR = 24, BLOCK = /^(P|H[1-6]|LI|TD|TH|BLOCKQUOTE|DIV|UL|OL|TABLE|TBODY|THEAD|TR|FIGURE|FIGCAPTION|SECTION|SUMMARY|DETAILS)$/, HOLE = "\ufffc";
  var can = !!(window.CSS && CSS.highlights && window.Highlight && window.Worker && window.DecompressionStream);
  var get = function (k: string) { try { var v = JSON.parse(localStorage.getItem(k)!); return Array.isArray(v) ? v : []; } catch (e) { return []; } }, put = function (k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

  /* ---------- the engine ---------- */
  var W: Worker = null!, up = false, broke = false, asks: Record<number, (res: unknown[]) => void> = {}, n = 0, known = new Map(), flying = new Map<string, (() => void)[]>(), age = 0, wake: ((ok: boolean) => void)[] = [];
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
  function stop(bad?: boolean) { if (W) W.terminate(); W = null!; up = false; broke = !!bad; asks = {}; flying.clear(); wake.splice(0).forEach(function (f) { f(false); }); }
  function words() { var l = get(WORDS); age++; if (W) W.postMessage({ words: l.concat(l.map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); })) }); }
  /* what is wrong in each text; answers are remembered, so only what changed is read again. A text that is already
     being read isn't sent twice, and an answer from before the dictionary changed doesn't count */
  function check(texts: any[], done: (res: any[][]) => void) {
    var need = texts.filter(function (t, i) { return !known.has(t) && texts.indexOf(t) === i; }); if (!need.length) return done(texts.map(function (t) { return known.get(t); })); if (!W) return;
    var left = need.length, one = function () { if (!--left) check(texts, done); }, ask = need.filter(function (t) { var f = flying.get(t); if (f) f.push(one); else flying.set(t, [one]); return !f; }); if (!ask.length) return;
    var id = ++n, born = age; asks[id] = function (res) { if (known.size > 4000) known.clear(); var then: (() => void)[] = []; ask.forEach(function (t, i) { if (born === age) known.set(t, res[i]); then = then.concat(flying.get(t) || []); flying.delete(t); }); then.forEach(function (f) { f(); }); }; W.postMessage({ id: id, texts: ask });
  }
  var skipKey = function (m: { g?: unknown; w?: string ; k?: string; r?: any[] }, w: string) { return m.k + "|" + w.toLowerCase() + (m.k === "Deep" ? ">" + (m.r || [])[0] : ""); };

  /* ---------- the deeper check (viewers/tiny.js) ----------
     A small model rereads finished sentences, one at a time. It takes about 250 MB while it runs, so it is let go when nothing was asked for a while */
  type Mark = { s: number; e: number; g?: boolean; k: string; m: string; r: string[] };
  var D: Worker | null = null, dUp = false, dBroke = false, deepKnown = new Map<string, Mark[]>(), todo: { t: string; done: () => void }[] = [], busy: { t: string; done: () => void } | null = null, idle: any = 0, dTold: ((ok: boolean) => void) | null = null;
  function deepStop(bad?: boolean) { clearTimeout(idle); if (D) D.terminate(); D = null; dUp = false; dBroke = !!bad; busy = null; if (bad) todo = []; var f = dTold; dTold = null; if (f && bad) f(false); }
  function deepStart() {
    if (D || dBroke) return; try { D = new Worker("/viewers/tiny.js", { type: "module" }); } catch (e) { return deepStop(true); }
    D.onerror = function () { deepStop(true); };
    D.onmessage = function (e) {
      var d = e.data; if (d.fail) return deepStop(true); if (d.ready) { dUp = true; var f = dTold; dTold = null; if (f) f(true); return deepNext(); }
      var b = busy; busy = null; if (b) { if (deepKnown.size > 3000) deepKnown.clear(); deepKnown.set(b.t, d.res); b.done(); } deepNext();
    };
  }
  function deepNext() {
    clearTimeout(idle); if (busy) return; while (todo.length && deepKnown.has(todo[0].t)) todo.shift()!.done();
    if (!todo.length) { if (D && dUp) idle = setTimeout(function () { deepStop(); }, 180000); return; }
    if (!D) return deepStart(); if (dUp) { busy = todo.shift()!; D.postMessage({ id: 0, text: busy.t }); }
  }
  function english(x: string) { return (x.match(/\b(?:the|and|is|are|was|were|to|of|that|this|these|it|its|they|their|he|she|his|her|we|our|you|your|i|have|has|had|my|for|because|with|not|can|will|would|should|from|be|by|at|people|more|when|which|who|what|there|some|do|does|make|very|if|but|as|or|than|also)\b/gi) || []).length / x.split(/\s+/).length >= 0.15; }
  /* the finished English sentences of a paragraph: not a heading, a link, code, or the line still being written */
  function sentences(t: string) {
    var out: { t: string; s: number }[] = [], re = /[^\n]*?[.!?]+["')\u201d\u2019]*(?=\s|$)/g, m: RegExpExecArray | null, from = -1;
    while ((m = re.exec(t))) {
      if (!m[0]) { re.lastIndex++; continue; } if (from < 0 || t.slice(from, m.index).indexOf("\n") >= 0) from = m.index; var end = m.index + m[0].length;
      if (/(?:\b(?:e\.g|i\.e|etc|vs|Dr|Mrs?|Ms|Prof|St|Fig|No|approx)|\b[A-Z])\.$/.test(m[0]) && /^[^\S\n]+\S/.test(t.slice(end))) continue;
      var raw = t.slice(from, end), s = from + raw.search(/\S/), x = raw.trim(); from = end;
      if (x.split(/\s+/).length > 3 && !/[\ufffc@\\_{}=<>|]|https?:|www\./.test(x) && english(x)) out.push({ t: x, s: s });
    }
    return out;
  }
  /* the model's marks beside the rules' own. On the same words the mark stays the rules' (so it can go in the dictionary) with the model's word first; where they only overlap, the model has read the whole sentence */
  function joined(t: string, own: Mark[]) {
    var mine = new Set(get(WORDS).map(function (w) { return String(w).toLowerCase(); })), deep: Mark[] = [];
    sentences(t).forEach(function (q) { (deepKnown.get(q.t) || []).forEach(function (m) { var w = q.t.slice(m.s, m.e), r = m.r[0].toLowerCase().split(/\s+/); if (!w.toLowerCase().split(/\s+/).some(function (x) { return mine.has(x) && r.indexOf(x) < 0; })) deep.push(Object.assign({}, m, { s: m.s + q.s, e: m.e + q.s })); }); });
    if (!deep.length) return own;
    return own.filter(function (o) { return !deep.some(function (d) { return d.s < o.e && d.e > o.s && !(d.s === o.s && d.e === o.e); }); }).map(function (o) { var d = deep.filter(function (d) { return d.s === o.s && d.e === o.e; })[0]; return d ? Object.assign({}, o, { r: d.r.concat(o.r.filter(function (x) { return x !== d.r[0]; })).slice(0, 3) }) : o; })
      .concat(deep.filter(function (d) { return !own.some(function (o) { return d.s === o.s && d.e === o.e; }); }));
  }

  function around(t: string, s: number, e: number, p?: string, q?: string) { return [((p || "\u0002") + "\n" + t.slice(0, s)).slice(-NEAR), (t.slice(e) + "\n" + (q || "\u0003")).slice(0, NEAR)]; }

  /* the sentence a mark stands in: all that a report about it needs */
  function lineOf(t: string, s: number, e: number) {
    var a = Math.max(t.lastIndexOf("\n", s - 1), 0), z = t.indexOf("\n", e), l = t.slice(0, s), m = l.match(/[.!?]\s+(?=[^.!?]*$)/); if (m) a = Math.max(a, m.index! + m[0].length); var q = /[.!?](?=\s|$)/.exec(t.slice(e)); if (q && (z < 0 || e + q.index + 1 < z)) z = e + q.index + 1;
    if (z < 0) z = t.length; if (z - a > 380) { a = Math.max(a, s - 150); z = Math.min(z, e + 150); } return t.slice(a, z).replace(/\ufffc/g, "\u2026").trim();
  }
  /* "this mark is wrong": what would be sent is shown first and can be changed. Nothing goes before Send is pressed */
  function report(m: { k?: string; r?: any[] }, w: string, line: string, toast: NoteSpellMountOptions["toast"], sent: () => void) {
    var d = document.createElement("dialog"); d.className = "dlg spell-d"; d.setAttribute("aria-label", "Report a wrong mark");
    d.innerHTML = '<form><div class="dlg-h"><h3>Report a wrong mark</h3></div><div class="dlg-b"><p></p><textarea class="ta-plain" rows="3" maxlength="400" aria-label="What will be sent"></textarea><small>This text and the marked word are sent, without your name. Take out anything private.</small></div><div class="cite-f"><button type="button" class="btn">Cancel</button><span class="sp"></span><button type="submit" class="btn primary">Send</button></div></form>';
    var x = d.querySelector<HTMLTextAreaElement>("textarea")!, go = d.querySelector<HTMLButtonElement>("[type=submit]")!, fix = String((m.r || [])[0] || ""); d.querySelector("p")!.textContent = "\u201c" + w.trim() + "\u201d was marked" + (fix ? ", with \u201c" + fix + "\u201d instead." : "."); x.value = line; x.spellcheck = false;
    d.querySelector(".btn")!.addEventListener("click", function () { d.close(); }); d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); d.addEventListener("close", function () { d.remove(); }); d.addEventListener("keydown", function (e) { e.stopPropagation(); });
    d.querySelector("form")!.addEventListener("submit", function (e) {
      e.preventDefault(); var t = x.value.trim(); if (!t) return x.focus(); go.disabled = true;
      fetch("/api/spell-report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ rule: m.k || "", word: w.trim(), fix: fix, text: t }) }).then(function (r) { if (!r.ok) throw r.status; d.close(); sent(); toast("Thanks. The mark is gone from this note."); }).catch(function (s) { go.disabled = false; toast(s === 429 ? "That\u2019s a lot of reports. Try again later." : "It couldn\u2019t be sent. Try again later."); });
    });
    document.body.appendChild(d); d.showModal(); x.focus();
  }

  function mount(o: NoteSpellMountOptions) {
    var ed = o.ed, hits: { b: any; m: any ; w?: string; r?: any; c?: string[] }[] = [], t: number | NodeJS.Timeout = 0, run = 0, typing = false, typed = 0, rest: number | NodeJS.Timeout = 0, waiting = false, on = function () { return can ? o.on() : { sp: false, gr: false }; }, any = function () { var x = on(); return x.sp || x.gr; }, deep = function () { var x = on(); return !!(x.gr && x.deep); };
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
      clearTimeout(t); t = 0; boxes(); if (!deep()) { todo = []; if (D) deepStop(); } if (!any()) { clear(); known.clear(); if (W) stop(); return; } if (!ed.isContentEditable || !ed.isConnected) return clear();
      var l = blocks(); if (!l.length) return clear(); if (!W) { if (broke) return; start(); } if (!up) { if (!waiting) { waiting = true; wake.push(function (ok) { waiting = false; if (ok) refresh(); }); } return; }
      /* where you write first, then what is on screen, a few at a time. What was found before stays until its paragraph is read again, unless that word has changed */
      var me = ++run, far = deep(), i = 0, new1: typeof hits = [], H = innerHeight, at = getSelection()!.anchorNode, read = new Set(), shown = 0, was = hits.filter(function (h) { return h.r && h.r.startContainer.isConnected && h.r.toString().replace(/[\u00a0\u200b]/g, " ") === h.w; }), order = l.map(function (b) { var r = b.el.getBoundingClientRect(); return [b.n.indexOf(at) >= 0 ? -1 : r.bottom < 0 ? -r.bottom : r.top > H ? r.top - H : 0, b]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; });
      (function step() {
        if (me !== run) return; var part = order.slice(i, i += 8); if (!part.length) return far ? deeper(me, order) : undefined; var last = i >= order.length;
        check(part.map(function (b) { return b.t; }), function (res) { if (me !== run) return; part.forEach(function (b, k) { read.add(b.el); (far ? joined(b.t, res[k]) : res[k]).forEach(function (m) { new1.push({ b: b, m: m }); }); });
          if (last || Date.now() - shown > 150) { shown = Date.now(); hits = last ? new1 : new1.concat(was.filter(function (h) { return !read.has(h.b.el); })); paint(); } step(); });
      })();
    }
    /* what is on screen or near it, from where you write outwards: a long note isn't read to its end by itself */
    function deeper(me: number, order: any[]) {
      todo = []; order.forEach(function (b) { var r = b.el.getBoundingClientRect(); if (r.bottom < -innerHeight || r.top > 2 * innerHeight) return; sentences(b.t).forEach(function (q) {
        if (!deepKnown.has(q.t)) todo.push({ t: q.t, done: function () { if (me !== run || !deep() || !b.el.isConnected || !deepKnown.get(q.t)!.length || !known.has(b.t)) return; hits = hits.filter(function (h) { return h.b !== b; }).concat(joined(b.t, known.get(b.t)).map(function (m) { return { b: b, m: m }; })); paint(); } });
      }); });
      deepNext();
    }
    function paint() {
      var set = on(), skip = ignored(), sel = getSelection(), c = sel!.rangeCount && sel!.isCollapsed && ed.contains(sel!.anchorNode) ? sel : null, sp: any[] = [], gr: any[] = [];
      hits = hits.filter(function (h) { var w = h.b.t.slice(h.m.s, h.m.e); h.c = around(h.b.t, h.m.s, h.m.e, h.b.p, h.b.q); if (!wanted(h.m, w, set, skip, h.c)) return false; h.w = w; h.r = h.r || range(h.b, h.m.s, h.m.e); return !!h.r; }); skip.keep();
      hits.forEach(function (h) { /* not the word you're still typing, until you stop for a moment */ if (typing && c && h.r.endContainer === c.anchorNode && h.r.endOffset === c.anchorOffset) { var left = 1500 - (Date.now() - typed); if (left > 0) { clearTimeout(rest); rest = setTimeout(function () { if (any() && hits.length) paint(); }, left + 20); return; } } (h.m.g ? gr : sp).push(h.r); });
      CSS.highlights.set("nt-sp", new Highlight(...sp)); CSS.highlights.set("nt-gr", new Highlight(...gr));
    }
    function soon(ms?: number) { clearTimeout(t); t = setTimeout(refresh, ms || 450); }
    /* what to do about one mistake: rep(text) puts another in its place */
    function items(m: { w: string ; m?: string; r?: any[]; g?: unknown; k?: string; line?: string }, w: string, c: string[], rep: (x: string) => void, then: () => void, whole?: boolean) {
      var l = m.m ? [m.m.replace(/`/g, "\u201c").replace(/\u201c([^\u201c]*)\u201c/g, "\u201c$1\u201d")] : ["Spelling"];
      m.r!.forEach(function (x) { l.push(["", x || "Remove \u201c" + w.trim() + "\u201d", function () { rep(x); }] as unknown as string); }); if (!m.r!.length) l.push("No suggestions");
      var id = o.id(), k = skipKey(m, w), odd = !!m.g || m.k === "BoundaryError", hush = function (list: string, x: unknown, max: number) { return function () { var s = get(list), j = JSON.stringify(x); s.push(x); put(list, s.slice(-max)); then(); o.toast("Ignored", "Undo", function () { put(list, get(list).filter(function (y) { return JSON.stringify(y) !== j; })); then(); }); }; };
      l.push(null!, ["x", "Ignore once", hush(ONCE, [id, k, c[0], c[1]], 1000)] as unknown as string, ["eyeOff", "Ignore all", hush(SKIP, odd ? k : "@" + id + "|" + k, 1000)] as unknown as string);
      if (!odd) l.push((["plus", "Add to dictionary", function () { var d = get(WORDS); if (d.indexOf(w) < 0) d.push(w); put(WORDS, d.slice(-2000)); known.clear(); words(); then(); }]) as unknown as string);
      l.push((["send", "This mark is wrong", function () { report(m, w, m.line || w, o.toast, function () { var s = get(ONCE); s.push([id, k, c[0], c[1]]); put(ONCE, s.slice(-1000)); then(); }); }]) as unknown as string);
      if (whole && o.ai) l.push(null!, (["spark", "Fix the whole note with AI", o.ai]) as unknown as string);
      return l;
    }
    function find(x: number, y: number) { return hits.filter(function (h) { return h.r.startContainer.isConnected && h.r.toString().trim() && ([] as DOMRect[]).some.call(h.r.getClientRects(), function (q) { return x >= q.left - 1 && x <= q.right + 1 && y >= q.top - 2 && y <= q.bottom + 3; }); })[0]; }
    function itemsOf(h: { b: unknown; m: any ; w?: string; r?: unknown; c?: string[] }) { return items(Object.assign({}, h.m, { line: lineOf((h.b as { t: string }).t, h.m.s, h.m.e) }), h.w!, h.c!, function (x) { o.replace(h.r, x); }, refresh, true); }
    function clicked(e: PointerEvent) {
      if (e.button || e.detail > 1 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !getSelection()!.isCollapsed || !ed.isContentEditable || (e.target as HTMLElement).closest(".emb,.math,a")) return; typing = false; if (!any()) return;
      var h = find(e.clientX, e.clientY); paint(); if (h) { var q = h.r.getClientRects(); o.menu(q[q.length - 1], itemsOf(h)); }
    }
    /* the engine needs about 2 s to get going, in its own thread: it starts as soon as the page is on screen, so it is ready before the first words are */
    function early() { if (W || broke) return; var go = function () { if (any() && !W && !broke) start(); }; if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 600 }); else setTimeout(go, 200); }
    function typedIn() { typing = true; typed = Date.now(); }
    /* ---------- text boxes ---------- */
    type Hit = { w: string; s: number; e: number; g?: boolean; k?: string; c?: string[]; r?: string[] };
    function over(x: HTMLInputElement) {
      var lay: HTMLDivElement = null!, ms: Hit[] = [], text: string = null!, T: any = 0, R: any = 0, last = 0, own = x.getAttribute("spellcheck"), one = x.tagName === "INPUT";
      function wipe() { ms = []; if (lay) lay.hidden = true; }
      function place() {
        if (!lay || lay.hidden) return; var c = getComputedStyle(x), s = lay.style;
        (["fontFamily", "fontSize", "fontWeight", "fontStyle", "letterSpacing", "wordSpacing", "lineHeight", "textAlign", "textTransform", "textIndent", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "direction", "tabSize", "fontVariantLigatures"] as const).forEach(function (k) { s[k] = c[k]; });
        s.left = x.offsetLeft + x.clientLeft + "px"; s.top = x.offsetTop + x.clientTop + "px"; s.width = x.clientWidth + "px"; s.height = x.clientHeight + "px"; s.whiteSpace = one ? "pre" : "pre-wrap";
        if (one) s.lineHeight = x.clientHeight - parseFloat(c.paddingTop) - parseFloat(c.paddingBottom) + "px"; lay.scrollTop = x.scrollTop; lay.scrollLeft = x.scrollLeft;
      }
      function draw() {
        clearTimeout(R); if (!x.isConnected) return; if (!ms.length || x.value !== text) return wipe();
        if (!lay) { lay = document.createElement("div"); lay.className = "nt-over"; lay.setAttribute("aria-hidden", "true"); } if (lay.nextSibling !== x) x.before(lay); /* before it: a spreadsheet counts on its box being the last */ lay.hidden = false; lay.textContent = "";
        var left = 1500 - (Date.now() - last), at = 0, here = document.activeElement === x && left > 0 ? x.selectionStart : -1;
        ms.forEach(function (m, i) { if (m.e === here) { R = setTimeout(draw, left + 20); return; } /* still typing this word */ lay.append(text.slice(at, m.s)); var u = document.createElement("u"); if (m.g) u.className = "g"; u.dataset.i = i + ""; u.textContent = text.slice(m.s, m.e); lay.append(u); at = m.e; });
        lay.append(text.slice(at) + "\u200b"); place();
      }
      function read(ms0?: number) {
        clearTimeout(T); clearTimeout(R); var v = x.value; if (v !== text) { ms = ms.filter(function (m) { return v.slice(m.s, m.e) === m.w; }); text = v; draw(); }
        if (!any() || x.readOnly || x.disabled || !/[A-Za-z]{2}/.test(v) || (/^\s*[=+]/.test(v) && x.closest(".sx-in"))) { ms = []; return wipe(); }
        T = setTimeout(function () { box.check(v, function (l: any) { if (x.value !== v || text !== v) return; ms = l; draw(); }); }, ms0 == null ? 260 : ms0);
      }
      function typed1() { last = Date.now(); read(); }
      function look() { setTimeout(function () { if (x.isConnected && x.value !== text) read(); else place(); }, 0); } // some boxes are filled by their page, without an event
      function click(e: MouseEvent) {
        if (e.button || e.detail > 1 || !lay || lay.hidden || x.selectionStart !== x.selectionEnd) return; last = 0; draw();
        var u = [].filter.call(lay.querySelectorAll("u"), function (q: HTMLElement) { return ([] as DOMRect[]).some.call(q.getClientRects(), function (r) { return e.clientX >= r.left - 1 && e.clientX <= r.right + 1 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 3; }); })[0] as HTMLElement | undefined, m = u && ms[+u.dataset.i!]; if (!m) return;
        box.menu(u!.getBoundingClientRect(), m, function (rep: string) { x.focus({ preventScroll: true }); x.setSelectionRange(m!.s, m!.e); if (!document.execCommand(rep ? "insertText" : "delete", false, rep || undefined)) { x.setRangeText(rep, m!.s, m!.e, "end"); x.dispatchEvent(new Event("input", { bubbles: true })); } }, function () { read(0); });
      }
      var size = new ResizeObserver(place), L: [string, any][] = [["input", typed1], ["scroll", place], ["click", click], ["keydown", look], ["pointerup", look]];
      L.forEach(function (l) { x.addEventListener(l[0], l[1]); }); size.observe(x); x.spellcheck = false;
      return { el: x, read: read, off: function () { clearTimeout(T); clearTimeout(R); size.disconnect(); L.forEach(function (l) { x.removeEventListener(l[0], l[1]); }); if (lay) lay.remove(); lay = null!; ms = []; if (own == null) x.removeAttribute("spellcheck"); else x.setAttribute("spellcheck", own); } };
    }
    var BOXES = ".tk-title,.tk-tt,.tk-de,.tk-new textarea,.tk-subs input,.tk-suba input,.tk-say textarea,.sx-title,.sx-in textarea,.cv-title input,[data-fname]:not([data-fname=newfile]),.nm-in", now: ReturnType<typeof over> | null = null;
    function boxes(ms?: number) { if (now && (!any() || !now.el.isConnected)) { now.off(); now = null; } if (now) now.read(ms); }
    if (can) {
      document.addEventListener("focusin", function (e) { var x = e.target as HTMLInputElement; if (now && now.el !== x) { now.off(); now = null; } if (!now && any() && x.matches && x.matches(BOXES)) { now = over(x); now.read(0); } }, true);
      document.addEventListener("focusout", function (e) { if (now && now.el === e.target) { var was = now; setTimeout(function () { if (now === was && document.activeElement !== was.el && document.hasFocus()) { was.off(); now = null; } }, 200); } }, true);
    }
    document.addEventListener("selectionchange", function () { if (typing && Date.now() - typed > 80 && any()) { typing = false; if (hits.length) paint(); } });
    var watch = can ? new MutationObserver(function () { if (any()) soon(); }) : null;
    /* notes/app puts in a fresh editor for every note it opens */
    function at(e: HTMLElement) {
      ed = e; run++; clear(); ed.spellcheck = !can || !!o.native(); ed.addEventListener("click", clicked); ed.addEventListener("input", typedIn); if (!can) return;
      watch!.disconnect(); watch!.observe(ed, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["contenteditable"] }); if (any()) { early(); soon(up ? 60 : 300); }
    }
    at(ed); var rolled: any = 0; if (can) addEventListener("scroll", function () { if (deep()) { clearTimeout(rolled); rolled = setTimeout(function () { if (deep() && !typing) refresh(); }, 700); } }, { capture: true, passive: true });
    addEventListener("storage", function (e) { if (e.key === WORDS || e.key === SKIP || e.key === ONCE) { known.clear(); words(); soon(); } });
    /* the browser's own checker rests while ours is there */
    function set(told: any) {
      if (told && deep() && !dUp) { dBroke = false; dTold = function (ok) { o.toast(ok ? "The deeper check is ready." : "The deeper check couldn\u2019t load. Try again later."); }; deepStart(); }
      ed.spellcheck = !can || !!o.native(); if (!any()) return refresh(); if (W && up) return refresh();
      if (told) { broke = false; if (!navigator.onLine) o.toast("The first time, this needs the internet."); wake.push(function (ok: any) { if (!ok) o.toast("The checker couldn\u2019t load. Try again later."); }); refresh(); } else soon(1500);
    }
    var box: any; return { can: can, at: at, set: set, refresh: refresh, hit: function (x: number, y: number) { var h = any() && find(x, y); return h ? itemsOf(h) : null; },
      box: box = { check: function (text: string, done: (a0: string[]) => any) { if (!any()) return done([]); if (!W) start(); var go = function () { check([text], function (r) { var s = on(), skip = ignored(); done(r[0].map(function (m) { return Object.assign({ w: text.slice(m.s, m.e), c: around(text, m.s, m.e), line: lineOf(text, m.s, m.e) }, m); }).filter(function (m) { return wanted(m, m.w, s, skip, m.c); })); skip.keep(); }); }; if (up) go(); else wake.push(function (ok: any) { if (ok) go(); }); },
        menu: function (rect: any, m: { w: string; c?: string[] }, rep: (x: string) => void, again: () => void) { o.menu(rect, items(m, m.w || "", m.c || ["", ""], rep, again)); } } };
  }
  window.NoteSpell = { mount: mount };
})();
