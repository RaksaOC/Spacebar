/* Undo for changes made without typing, and the version history */

import type { Note } from "@/models/note.ts";
export interface DOMState {
  u: (string | undefined)[];
  r: any[];
  on: boolean;
  now: string;
  t: number | NodeJS.Timeout;
  busy: boolean;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, HPFX = App.HPFX, LS = App.LS, MAC = App.MAC, ago = App.ago, bare = App.bare, captureAiRange = App.captureAiRange,
      clean = App.clean, closePops = App.closePops, el = App.el, esc = App.esc, fullDate = App.fullDate, ic = App.ic, isLesson = App.isLesson,
      onEdit = App.onEdit, openNote = App.openNote, persist = App.persist, placeCaret = App.placeCaret, plural = App.plural, save = App.save,
      serialize = App.serialize, stay = App.stay, textOf = App.textOf, toast = App.toast, togglePane = App.togglePane, words = App.words;
  /* for the other files */
  App.change = change; App.done = done; App.inlineOf = inlineOf; App.showHistory = showHistory; App.snapshot = snapshot; App.wholeNote = wholeNote;

  /* changes made without typing (tables, pictures, columns, AI answers): the browser can't undo those, so we keep what was there.
     change(fn) is one step; Ctrl/Cmd+Z brings it back, with Shift it's done again. What is typed after such a change is kept here too, a step for each pause */
  var DOM: DOMState = App.DOM = { u: [], r: [], on: false, now: null!, t: 0, busy: false };
  App.typedStep = function () {
    if (DOM.on) return; DOM.r = []; if (!DOM.u.length) return; if (!DOM.busy && DOM.now !== null) { DOM.busy = true; DOM.u.push(DOM.now); if (DOM.u.length > 60) DOM.u.shift(); }
    clearTimeout(DOM.t); DOM.t = setTimeout(endBurst, 700);
  };
  function endBurst() { clearTimeout(DOM.t); if (!DOM.busy) return; DOM.busy = false; if (App.cur) DOM.now = serialize(); }
  function change(fn: () => void) { if (!App.cur || App.cur.trashed) return; endBurst(); var was = serialize(); DOM.on = true; try { fn(); } finally { DOM.on = false; } done(was); }
  function done(was?: string) { if (serialize() === was) return; DOM.on = true; try { onEdit(); } finally { DOM.on = false; } DOM.u.push(was); if (DOM.u.length > 60) DOM.u.shift(); DOM.r = []; DOM.now = serialize(); }
  /* puts another version of the note on screen, touching only the blocks that differ */
  function morph(html: string) {
    var d = document.createElement("div"); d.innerHTML = clean(html, true) || "<p><br></p>"; var key = function (x: HTMLElement) { return x.outerHTML; }, A = ([] as HTMLElement[]).slice.call((App.ed as HTMLElement).children), B = ([] as HTMLElement[]).slice.call(d.children), a = A.map(function (x) { var c = document.createElement("div"); c.appendChild(x.cloneNode(true)); bare(c); return clean(c.innerHTML, true); }), b = B.map(key), i = 0, j = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    var ref = A[a.length - j] || null; A.slice(i, a.length - j).forEach(function (x) { x.remove(); }); B.slice(i, b.length - j).forEach(function (x) { App.ed.insertBefore(x, ref); }); ([] as ChildNode[]).slice.call(App.ed.childNodes).forEach(function (n) { if (n.nodeType === 3 && !n.nodeValue!.trim()) n.remove(); });
    HubMath.drawAll(App.ed as HTMLElement, true); if (App.IMG) { App.IMG.pick(null); App.IMG.refresh(); } if (App.TBL) App.TBL.refresh(); var at = (App.ed as HTMLElement).children[Math.min(i, (App.ed as HTMLElement).children.length - 1)]; if (at && !at.matches(".emb,.pics,table,hr")) placeCaret(at as HTMLElement, false); else (App.ed as HTMLElement).focus({ preventScroll: true });
  }
  function wholeNote(html: string) { change(function () { morph(html); }); if (App.SHARED && App.SHARED[App.cur.id]) App.shareSoon(); }
  document.addEventListener("keydown", function (e) {
    var k = (e.key || "").toLowerCase(), redo = (k === "z" && e.shiftKey) || (k === "y" && !MAC); if (!(e.metaKey || e.ctrlKey) || e.altKey || (k !== "z" && !redo) || !App.cur || (e.target !== document.body && !App.ed.contains(e.target as Node)) || ((e.target as HTMLElement).closest && (e.target as HTMLElement).closest(".cv,.emb.full"))) return;
    endBurst(); var from = redo ? DOM.r : DOM.u; if (!from.length) return; e.preventDefault(); e.stopPropagation(); var now = serialize(), h = from.pop(); (redo ? DOM.u : DOM.r).push(now);
    DOM.on = true; try { closePops(); if (App.TBL) App.TBL.clear(); stay(function () { morph(h); }); onEdit(); DOM.now = serialize(); } finally { DOM.on = false; }
  }, true);
  /* the AI often wraps a phrase in <p> or a one-item list: going back into a line, keep just the words */
  function inlineOf(html: string) {
    var d = document.createElement("div"); d.innerHTML = html;
    var node = d;
    for (;;) {
      var els = ([] as ChildNode[]).filter.call(node.childNodes, function (c) { return c.nodeType === 1 || (c.nodeType === 3 && c.nodeValue!.trim()); });
      if (els.length !== 1 || els[0].nodeType !== 1 || !/^(P|UL|OL|LI|H1|H2|H3|BLOCKQUOTE|DIV)$/.test((els[0] as HTMLElement).tagName)) break;
      node = els[0] as HTMLDivElement;
    }
    if (([] as HTMLElement[]).some.call(node.children, function (c) { return /^(P|UL|OL|LI|H1|H2|H3|BLOCKQUOTE|DIV|TABLE|PRE|HR)$/.test(c.tagName); })) return html;
    return node.innerHTML;
  }
  $("#ai-btn").addEventListener("click", function () { captureAiRange(); togglePane("ai"); });

  /* ================================================================ version history */
  function versions(id: string) { var h; try { h = JSON.parse(StudyHubSync.whole(LS.getItem(HPFX + id)!)!); } catch (e) {} return Array.isArray(h) ? h : []; }
  var asked: Record<string, number> = {};
  function snapshot(n: Note, force: boolean, label?: boolean) {
    /* its versions are in the account only, and writing here would replace them: they come first */
    if (StudyHubSync.missed(HPFX + n.id)) { if (Date.now() - (asked[n.id] || 0) < 60e3) return; asked[n.id] = Date.now(); var was = Object.assign({}, n); StudyHubSync.bring(HPFX + n.id).then(function (ok) { if (ok) snapshot(was, force, label); }); return; }
    var h = versions(n.id), s;
    var last = h[0], now = Date.now();
    if (!n.html && !n.title) return;
    if (last && last.html === n.html && last.title === n.title) return;
    if (!force && last && now - last.t < 10 * 60e3) return;
    h.unshift({ t: now, title: n.title, html: n.html, ai: label ? 1 : 0, free: n.free });
    h = h.slice(0, 20);
    while ((s = StudyHubSync.slim(JSON.stringify(h)))!.length > 1.5e6 && h.length > 1) h.pop();
    try { LS.setItem(HPFX + n.id, s!); } catch (e) {}
  }
  function showHistory(): void {
    if (!App.cur) return; var id = App.cur.id; if (StudyHubSync.missed(HPFX + id)) { StudyHubSync.bring(HPFX + id).then(function (ok) { if (!ok) toast("Older versions couldn\u2019t be read. Check your connection."); else if (App.cur && App.cur.id === id) showHistory(); }); return; } if (isLesson()) return LessonStudio.history(App.cur); save();
    /* newest first; the note as it is now comes on top */
    var h = versions(App.cur.id), me = App.cur; if (!h.length || h[0].html !== App.cur.html || h[0].title !== App.cur.title) h = [{ t: Math.max(App.cur.updated, h.length ? h[0].t + 1000 : 0), title: App.cur.title, html: App.cur.html, free: App.cur.free }].concat(h); h[0] = Object.assign({ now: 1 }, h[0]); h = h.filter(function (v, i) { return !i || textOf(v.html) || /<(img|table|div)/.test(v.html); });
    var d = el("dialog", "dlg hist-dlg"), n = h.length, any = textOf(h[0].html) || h.length > 1;
    d.innerHTML = '<div class="dlg-h"><h3>Version history</h3><button class="ib" type="button" data-x aria-label="Close">' + ic("x") + '</button></div><div class="dlg-b">' + (any ? '<div class="hist"><ul>' + h.map(function (v, i) { return '<li><button type="button" data-v="' + i + '"><b>' + (v.now ? "Now" : esc(ago(v.t))) + "</b><small>" + esc(fullDate(v.t)) + " \u00b7 " + plural(words(textOf(v.html)), "word") + (v.ai ? " \u00b7 before AI" : "") + "</small></button></li>"; }).join("") + '</ul><div class="hist-r"><div class="pv" id="hv"></div><div class="hist-t"></div><div class="hist-f"><button type="button" class="btn primary" data-restore>Restore this version</button></div></div></div>' : "<p>Nothing to look back on yet. Versions are kept as you write.</p>") + "</div>";
    document.body.appendChild(d); d.showModal(); var pick = 0, tm: { stop: () => void; to: (i: number) => void } = null!, rb = $("[data-restore]", d);
    if (any) tm = NoteTime.attach($("#hv", d), $(".hist-t", d), { versions: h.slice().reverse(), clean: function (x) { return clean(x, true); }, onAt: function (i, exact) { pick = n - 1 - i; $$("[data-v]", d).forEach(function (b) { var on = +b.getAttribute("data-v")! === pick; if (on && !b.classList.contains("on")) { var ul = b.closest("ul"), y = (b.parentNode as HTMLElement).offsetTop - ul!.offsetTop; if (y < ul!.scrollTop || y + b.offsetHeight > ul!.scrollTop + ul!.clientHeight) ul!.scrollTop = y - ul!.clientHeight / 2; } b.classList.toggle("on", on); }); (rb as HTMLInputElement).disabled = !!h[pick].now; rb.textContent = h[pick].now ? "This is the note now" : exact ? "Restore this version" : "Restore the version from " + new Date(h[pick].t).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); } });
    d.addEventListener("click", function (e) {
      if (e.target === d || (e.target as HTMLElement).closest("[data-x]")) return d.close();
      var v = (e.target as HTMLElement).closest("[data-v]"); if (v) tm.to(n - 1 - +v.getAttribute("data-v")!);
      if ((e.target as HTMLElement).closest("[data-restore]") && !h[pick].now && App.cur === me) { snapshot(App.cur, true); var ver = h[pick]; if (App.cur.free) App.cur.html = App.ownTop({ title: ver.title, html: ver.html, free: ver.free }).html; else { App.cur.html = ver.html; App.cur.title = ver.title; } App.cur.updated = Date.now(); persist(App.cur); d.close(); openNote(App.cur.id); toast("Version restored. The one you had is in the history."); }
    });
    d.addEventListener("close", function () { if (tm) tm.stop(); d.remove(); });
  }
});
