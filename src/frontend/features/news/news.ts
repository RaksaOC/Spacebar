(function () {
  "use strict";
  var NEWS = [
    { id: "2026-12-27c", items: [["Many cursors", "Ctrl D", "#54a9ff"], ["Move a line", "Alt \u2191", "#63d39b"], ["All commands", "F1", "#ffc24a"], ["Brackets close", "( )", "#ff8ac2"]] },
    { id: "2026-12-27b", items: [["Numbers in Steps", "12.5", "#63d39b"], ["Check my work", "\u2713", "#ff8ac2"], ["50 formulas", "\u0394v", "#ffc24a"]] },
    { id: "2026-12-27", items: [["Steps", "/steps", "#54a9ff"]] },
    { id: "2026-12-26", big: true, items: [
      ["Flashcards", "/flash", "#ffc24a", "cards"], ["Comments", "Aa", "#63d39b", "comments"], ["Due dates", "/due", "#ff8a65", "due"], ["Notion and Obsidian", "zip", "#b9a0ff", "import"], ["Linked notes", "[[", "#ffe08a", "links"], ["Web pages as notes", "www", "#54a9ff", "web"], ["PowerPoint", ".pptx", "#ff8ac2", "slides"],
      ["Keycap styles", "12", "#54a9ff"], ["Key sounds", "18", "#ff8a65"], ["Folding sections", "/fold", "#a5e3c4"], ["Your own templates", "+", "#ffc24a"], ["Shared slides", "link", "#ff8ac2"], ["Canvas groups", "Ctrl G", "#b9a0ff"]
    ] }
  ];
  var LS = window.localStorage, KEY = "hub-news", LAST = NEWS[0].id, touched = false, box: HTMLElement = null!, back: HTMLElement = null!;
  var P: any = { x: "M6 6l12 12M18 6L6 18", next: "M5 12h14M13 6l6 6-6 6", done: "M5 12.5l4.5 4.5L19 7", more: "M6 15l6-6 6 6" };
  if (!document.querySelector('link[href="/features/news/news.css"]')) { var css = document.createElement("link"); css.rel = "stylesheet"; css.href = "/features/news/news.css"; document.head.appendChild(css); }
  function el<K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, x?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x as string; return e; }
  function btn(c: string, k: string, label: string, fn: () => void) { var b = el("button", c); b.type = "button"; icon(b, k, label); b.addEventListener("click", fn); return b; }
  function icon(b: HTMLButtonElement, k: string, label: string) { b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>'; b.setAttribute("aria-label", label); b.setAttribute("data-tip", label); }
  function key(it: (string | number | null | undefined)[]) { var k = el("span", "keycap nw-k", it[1]); k.style.setProperty("--cap", it[2]!); return k; }
  function rows(L: any) { var u = el("ul", "nw-l"); L.forEach(function (it: (string | number | null | undefined)[]) { var li = el("li"); li.append(key(it), el("span", "", it[0])); u.appendChild(li); }); return u; }
  function seen() { try { LS.setItem(KEY, JSON.stringify(LAST)); } catch (e) {} }
  function since(id: string) { return NEWS.filter(function (v) { return !id || v.id > id; }); }
  function close() { if (!box) return; var b = box as HTMLDialogElement; box = null!; if (b.open) b.close(); b.remove(); if (back && back.isConnected) back.focus({ preventScroll: true }); back = null!; }
  function big(L: any[]) {
    var pics = L.filter(function (i) { return i[3]; }), rest = L.filter(function (i) { return !i[3]; }), more: any[][] = [], n: number, at = 0; while (rest.length) more.push(rest.splice(0, 6)); n = pics.length + more.length; close(); back = document.activeElement as HTMLElement;
    var d = box = el("dialog", "nw"), sky = el("div", "nw-sky"), bar = el("div", "nw-bar"), foot = el("div", "nw-f"), name = el("div"), go = btn("keycap m nw-go", "next", "Next", function () { if (at < n - 1) show(at + 1); else close(); }); d.setAttribute("aria-label", "What\u2019s new");
    for (var i = 0; i < n; i++) (function (i) { var b = el("button"); b.type = "button"; b.setAttribute("aria-label", i + 1 + " of " + n); b.addEventListener("click", function () { show(i); }); bar.appendChild(b); })(i);
    function show(i: number) {
      at = i; var it = pics[i], body; if (it) { body = el("img"); body.alt = ""; body.width = 1100; body.height = 620; body.src = "/features/news/pics/" + it[3] + ".webp"; } else body = rows(more[i - pics.length]);
      sky.replaceChildren(body); name.replaceChildren(el("h2", "", it ? it[0] : "Also new")); if (it) name.appendChild(key(it)); ([] as HTMLElement[]).forEach.call(bar.children, function (b, k) { b.classList.toggle("on", k <= i); if (k === i) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
      icon(go, i < n - 1 ? "next" : "done", i < n - 1 ? "Next" : "Done"); if (pics[i + 1]) new Image().src = "/features/news/pics/" + pics[i + 1][3] + ".webp";
    }
    foot.append(name, go); d.append(sky, bar, btn("nw-x", "x", "Close", close), foot); d.addEventListener("close", function () { if (box === d) close(); }); d.addEventListener("click", function (e) { if (e.target === d) close(); });
    d.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "ArrowRight" && at < n - 1) show(at + 1); if (e.key === "ArrowLeft" && at) show(at - 1); }); document.body.appendChild(d); show(0); d.tabIndex = -1; d.showModal(); d.focus({ preventScroll: true });
  }
  function small(L: string | any[]) {
    close(); var c = box = el("aside", "nw-c"), h = el("div", "nw-h"), im = el("img"); c.setAttribute("aria-label", "What\u2019s new"); im.src = "/logo.svg"; im.alt = ""; h.append(im, el("h2", "", "What\u2019s new"));
    if (L.length > 4) h.appendChild(btn("nw-x", "more", "Show all", function (this: any) { c.classList.add("all"); this.remove(); })); h.appendChild(btn("nw-x", "x", "Close", close)); c.append(h, rows(L)); document.body.appendChild(c);
  }
  /* a dot on the account button and on "What\u2019s new" in its menu (sync.ts), until it was opened */
  function dot() { var was = null; try { was = JSON.parse(LS.getItem(KEY)!); } catch (e) {} if (window.StudyHubSync && StudyHubSync.news) StudyHubSync.news(typeof was === "string" && was < LAST); }
  function open(id: string) { var V = since(id), L: string | any[] = []; if (!V.length) V = [NEWS[0]]; V.forEach(function (v) { L = L.concat(v.items as unknown as string); }); seen(); dot(); if (V.some(function (v) { return v.big; })) big(L); else small(L); }
  function play() { seen(); dot(); big(([] as string[][]).concat.apply([] as string[][], NEWS.map(function (v) { return v.items; }))); }
  function start() {
    if (LS.getItem("hub-welcome")) return LAST; var first = Infinity;
    for (var i = 0; i < LS.length; i++) { var k = LS.key(i); if (/^hub-(note|deck)-/.test(k!)) try { first = Math.min(first, +JSON.parse(LS.getItem(k!)!).created || 0); } catch (e) {} }
    return first === Infinity ? LAST : new Date(first).toISOString().slice(0, 10);
  }
  function busy() { return touched || document.hidden || ([] as HTMLElement[]).some.call(document.querySelectorAll("dialog[open],.menu,.toast,.wl"), function (e) { return e.getClientRects().length; }) || sessionStorage.getItem("hub-tour"); }
  function look(tries: number) {
    var first = window.StudyHubSync && StudyHubSync.first(), was = null; try { was = JSON.parse(LS.getItem(KEY)!); } catch (e) { was = LS.getItem(KEY); } if (typeof was !== "string") was = null;
    if (first) { if (tries) setTimeout(look, 1000, tries - 1); return; } was = was || start(); if (was >= LAST) return;
    if (busy()) { if (tries && !touched) setTimeout(look, 1000, tries - 1); return; } open(was);
  }
  window.HubNews = { open: play }; dot();
  if (window.top !== window.self || !document.querySelector("#sky,#ed") || /[?&](clip|cards|new|file)=/.test(location.search)) return;
  ["keydown", "pointerdown"].forEach(function (k) { addEventListener(k, function () { touched = true; }, { capture: true, once: true }); }); setTimeout(look, 1800, 10);
})();
