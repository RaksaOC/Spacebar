/* Search the open project: one bar in the middle, like the one on the projects page. Typing finds folders, notes and files by their words;
   Enter opens the row chosen with the arrows, and with none chosen asks the AI, whose answer comes in a box under the bar (ask-all.ts). It doesn't ask while rows are
   still coming, or when the chosen one has gone; the Ask button always does.
   HubFind.open({ name, rows(v) -> [{ icon, name, side, go }], only(id), from, place(), go(src) }), called by notes/app; from and place are for the AI (ask-all.ts). With plain: true it only lists, and Enter opens the first row (palette.ts).
   Rows that come bit by bit: find(v, show, fresh) in place of rows(v), and show(rows, say, more to come?) as often as there is more (app/find-here.ts). Such a row also says where it is, with some of its
   words, and what to mark in them. HubFind.again() looks again with the same row chosen, again(key) with that one, or with "" none, and shows at once what there is. HubFind.kept() is the key of the chosen one.
   show(rows, say, more, { read, swap }): read says that only what takes longest is still to come; swap: [a, b] chooses b when a is the chosen one, as for a row that brought what it was there for */
import type { FindRow } from "@/view-models/menu.ts";

(function () {
  "use strict";
  var D: HTMLDialogElement = null!;
  var css = document.createElement("style");
  css.textContent = "dialog.fd{width:min(640px,calc(100vw - 24px));max-width:none;max-height:none;margin:min(16vh,150px) auto auto;padding:0;border:0;background:none;color:var(--ink);overflow:visible;font:15px/1.5 var(--f-body,system-ui)}dialog.fd::backdrop{background:rgba(0,0,0,.45)}" +
    ".fd-in{border:1px solid var(--nb);border-radius:16px;background:var(--pop-bg,var(--bg));box-shadow:0 20px 60px rgba(0,0,0,.4);overflow:hidden}.fd form{display:flex;align-items:center;gap:12px;height:60px;padding:0 10px 0 18px}.fd form>svg{width:21px;height:21px;flex:none;color:var(--muted)}" +
    ".fd input{flex:1;min-width:0;height:100%;padding:0;border:0!important;outline:none!important;box-shadow:none!important;background:none!important;color:inherit;font:500 18px/1.3 var(--f-body,system-ui)}.fd input::placeholder{color:var(--muted)}" +
    ".fd form button{height:38px;padding:0 14px;border:0;border-radius:10px;background:var(--surface-2);color:inherit;font:700 13.5px var(--f-body,system-ui);cursor:pointer}.fd form button:hover{background:color-mix(in srgb,var(--ink) 15%,var(--bg))}" +
    ".fd-l{max-height:min(400px,50vh);overflow-y:auto;overscroll-behavior:contain;padding:6px;border-top:1px solid var(--nb)}.fd-l[hidden]{display:none}.fd-r{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:9px;cursor:pointer}.fd-r[aria-selected=true],.fd-r:hover{background:var(--surface-2)}.fd-r svg{width:19px;height:19px;flex:none}.fd-r b{min-width:0;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fd-r small{margin-left:auto;flex:none;max-width:40%;font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".fd-t{display:grid;flex:1;min-width:0}.fd-x{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;line-height:1.5;color:var(--muted);overflow-wrap:anywhere}.fd-x i{margin-right:7px;font-style:normal;font-weight:600}.fd mark{border-radius:3px;background:rgba(255,196,50,.38);color:var(--ink)}.fd-t+small{align-self:flex-start;margin-top:2px}" +
    ".fd-say{margin:0;padding:0 18px;font-size:12.5px;line-height:1.5;color:var(--muted)}.fd-say:has(.fd-n){padding-block:8px 11px;border-top:1px solid var(--nb)}.fd-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}" +
    ".fd .aa{margin-top:10px;box-shadow:0 20px 60px rgba(0,0,0,.4)}.fd .aa-log{max-height:min(520px,calc(100dvh - min(16vh,150px) - 110px))}" +
    "@media(max-width:600px){dialog.fd{margin-top:calc(env(safe-area-inset-top,0px) + 12px)}.fd .aa-log{max-height:calc(100dvh - 120px)}.fd input{font-size:16px}}";
  document.head.appendChild(css);
  function need(has: string, src: string) { return (window as unknown as Record<string, unknown>)[has] ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  var again: ((key?: string) => void) | null = null, chosen: (() => string) | null = null, composing = function (e: Event) { return ((e as InputEvent).isComposing || (e as KeyboardEvent).keyCode === 229) && !/Android/.test(navigator.userAgent); }; /* a letter that isn't finished (Safari only says 229 for the Enter that ends it); on Android every word is one until the space */
  function open(o: any) {
    if (D) return; var d = D = document.createElement("dialog"), pick = -1, L: FindRow[] = [], kept = "", drawn: string[] = [], busy = false, asking = false, ans: ReturnType<typeof AskAll.mount> = null!, went = false, /* what Enter said when it had nothing to open. It stays until they go on, whatever is drawn meanwhile */ gone = "", last = { count: "", note: "" }; d.className = "fd"; d.setAttribute("aria-label", "Search " + o.name);
    d.innerHTML = '<div class="fd-in"><form role="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg><input type="text" maxlength="200" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="fd-l"><button type="button" title="Ask the AI (Enter)">Ask</button></form><div class="fd-l" id="fd-l" role="listbox" aria-label="Found"></div><p class="fd-say" role="status"></p></div><div hidden></div>';
    var q = d.querySelector<HTMLInputElement>("input"), list = d.querySelector<HTMLElement>(".fd-l"), say = d.querySelector(".fd-say"), box = d.lastChild as HTMLElement; q.placeholder = (o.plain ? o.name : "Search or ask " + o.name) as string; if (o.plain) { d.setAttribute("aria-label", o.name); d.querySelector("form button").remove(); } q.setAttribute("aria-label", q.placeholder);
    var word = function () { return q.value.replace(/\s+/g, " ").trim(); };
    function mark() { q.removeAttribute("aria-activedescendant"); ([] as HTMLElement[]).forEach.call(list.children, function (r, i) { if (r.getAttribute("aria-selected") !== String(i === pick)) r.setAttribute("aria-selected", i === pick); if (i === pick) { r.scrollIntoView({ block: "nearest" }); q.setAttribute("aria-activedescendant", r.id); } }); }
    function draw() {
      list.hidden = !L.length || (!word() && !box.hidden); q.setAttribute("aria-expanded", String(!list.hidden)); // Continuations normally leave most rows in place. Their click handlers
      // read L[i], so an unchanged row at the same position can be reused.
      while (list.children.length > L.length) list.lastElementChild!.remove();
      drawn.length = L.length;
      L.forEach(function (x, i) {
        var signature = JSON.stringify(x);
        if (drawn[i] === signature) return;
        drawn[i] = signature;
        var r = document.createElement("div"), b = document.createElement("b"); r.className = "fd-r"; r.id = "fd-" + i; if (x.key) r.dataset.key = x.key; r.setAttribute("role", "option"); r.innerHTML = x.icon; if (x.marks) WorkspaceSearch.paint(b, x.name, x.marks); else b.textContent = x.name; if (x.where || x.text) r.appendChild(more(b, x)); else r.appendChild(b); if (x.side) { var s = document.createElement("small"); s.textContent = x.side; r.appendChild(s); } r.addEventListener("pointerdown", function (e) { e.preventDefault(); }); r.addEventListener("click", function () { var y = L[i]; if (y.keep) { kept = y.key || ""; return y.go(); } went = true; d.close(); y.go(); });
        if (list.children[i]) list.children[i].replaceWith(r);
        else list.appendChild(r);
      });
      mark();
    }
    /* the line under a name: where it is, and the words it was found in */
    function more(b: HTMLElement, x: FindRow) { var t = document.createElement("div"), s = document.createElement("span"), w = document.createElement("span"); t.className = "fd-t"; s.className = "fd-x"; if (x.where) { var i = document.createElement("i"); i.textContent = x.where; s.appendChild(i); } if (x.text) { WorkspaceSearch.paint(w, x.text, x.texts || []); s.appendChild(w); } t.append(b, s); return t; }
    function tell(s: { count: string; note: string }) { if (say.getAttribute("data-say") === s.count + s.note) return; say.setAttribute("data-say", s.count + s.note); say.replaceChildren(); [[s.count, "fd-sr"], [s.note, "fd-n"]].forEach(function (x) { if (!x[0]) return; var e = document.createElement("span"); e.className = x[1]; e.textContent = x[0] + " "; say.appendChild(e); }); }
    /* quiet: the same words, because something may have changed. What is there stays until the first of it was read, so that nothing blinks */
    function look(fresh: boolean, quiet?: boolean) {
      var v = word(); o.find(v, function (rows: FindRow[], s: { count: string; note: string }, more?: boolean, x?: { read?: boolean; swap?: [string, string] }) { if (D !== d || v !== word()) return; var wait = quiet && more && !(x && x.read); quiet = false; busy = !!more; if (wait) return; L = rows; pick = -1; if (x && x.swap && kept === x.swap[0]) kept = x.swap[1]; if (kept) L.forEach(function (x, i) { if (x.key === kept) pick = i; }); if (pick >= 0) gone = ""; draw(); last = s; tell(gone ? { count: "", note: gone } : s); }, fresh);
    }
    function find() { kept = gone = ""; if (o.find) { list.scrollTop = 0; return look(true); } L = o.rows(word()); pick = o.plain && L.length ? 0 : -1; draw(); }
    chosen = function () { return kept; }; if (o.find) again = function (key) { if (key !== undefined) kept = key; look(false, key === undefined); };
    function ask(v: string) {
      if (!v) return q.focus(); if (asking) return; asking = true; need("AskAll", "/features/ask/ask-all.js").then(function () { asking = false; if (D !== d) return; ans = ans || AskAll.mount(box, { only: o.only, from: o.from, place: o.place, none: "Nothing about that in this project.", go: function (s) { d.close(); o.go(s); }, closed: function () { find(); q.focus(); } }); q.value = ""; ans.ask(v); find(); if (matchMedia("(pointer:coarse)").matches) q.blur(); else q.focus(); }, function () { asking = false; q.setCustomValidity("No connection."); q.reportValidity(); setTimeout(function () { q.setCustomValidity(""); }, 2500); });
    }
    q.addEventListener("input", function (e) { if (!o.find || !composing(e)) find(); }); if (o.find) q.addEventListener("compositionend", find);
    q.addEventListener("keydown", function (e) { if (composing(e)) { if (e.key === "Enter") e.preventDefault(); return; } var n = L.length; if ((e.key === "ArrowDown" || e.key === "ArrowUp") && n && !list.hidden) { e.preventDefault(); pick = pick < 0 ? (e.key === "ArrowDown" ? 0 : n - 1) : (pick + (e.key === "ArrowDown" ? 1 : -1) + n) % n; kept = L[pick].key || ""; mark(); if (gone) { gone = ""; tell(last); } } if (e.key === "Escape" && q.value) { e.preventDefault(); q.value = ""; find(); } });
    d.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); if (!list.hidden && list.children[pick]) return (list.children[pick] as HTMLElement).click(); if (o.plain || !word()) return q.focus(); if (kept) { gone = kept === "pdf" ? "Nothing more was found in PDFs." : "That isn\u2019t here any more."; return tell({ count: "", note: gone }); } if (busy) return tell({ count: "", note: "Searching\u2026" }); ask(word()); });
    if (!o.plain) d.querySelector("form button").addEventListener("click", function () { ask(word()); });
    d.addEventListener("keydown", function (e) { e.stopPropagation(); }); d.addEventListener("click", function (e) { if (e.target === d) d.close(); }); d.addEventListener("close", function () { if (ans) ans.destroy(); D = null!; again = chosen = null; if (o.stop) o.stop(); d.remove(); if (o.closed && !went) o.closed(); });
    document.body.appendChild(d); d.showModal(); find(); q.focus();
  }
  window.HubFind = { open: open, again: function (key) { if (D && again) again(key); }, kept: function () { return D && chosen ? chosen() : ""; } };
})();
