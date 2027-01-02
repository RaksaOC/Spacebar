/* Opens a note at a place in it: where the search found something, here or from Home (notes?note=ID#at=..., made and read in shared/core/workspace-search.ts).
   The place is looked for again in what is open now. When it has moved or is hidden, the note opens all the same, with a word about it. Nothing in the note is changed for this */
import type { WorkspaceSpot } from "@/view-models/workspace-search.ts";
NotesApp.part(function (App) {
  "use strict";
  var $$ = App.$$, scroller = App.scroller, turn = 0, off: ReturnType<typeof setTimeout> | number = 0;
  App.openAt = openAt; App.openFolder = openFolder; App.spotAsked = null;

  function openAt(id: string, at: WorkspaceSpot | null) {
    var on = !!App.cur && App.cur.id === id, n = App.N[id], my = ++turn, tries = 0; if (!n) return App.noteGone();
    if (!at) { if (!on) App.openNote(id); return; }
    if (at.section) { App.openNote(id, false, { at: at.section }); if (n.kind === "lesson" && !n.trashed) LessonStore.local(id).then(function (L) { if (my === turn && L && LessonFormat.render(L).main.indexOf(' id="' + App.esc(at!.section!) + '"') < 0) moved(); }).catch(function () { /* the lesson says what is wrong */ }); return; }
    if (at.slide) { HubDeck.flush(); var i = page(id, at.slide); if (on && HubDeck.on()) { if (i >= 0) { HubDeck.drop(); App.openDeck(false, i); } } else App.openNote(id, false, { slide: Math.max(0, i) }); if (i === -1) moved(); return; }
    if (at.task && !(on && App.tasksOn() !== null)) App.openNote(id, false, { task: at.task }); else if (at.task) App.tasksGo(at.task); else if (!on) App.openNote(id);
    (function look() { if (my !== turn || !App.cur || App.cur.id !== id) return; var r = reach(at!); if (r === null) { if (tries++ < 80) setTimeout(look, 100); } else if (!r) moved(); })();
  }
  function moved() { App.toast("That part has moved or was changed."); }
  /* which page that is now: -1 when it isn't shown any more, -2 when the slides aren't here at all */
  function page(id: string, slide: string) { var d = App.jget(App.DPFX + id, null as { pages?: { id: string; hide?: boolean }[] } | null), at = -1; if (!d || !Array.isArray(d.pages)) return -2; d.pages.forEach(function (p, i) { if (p && String(p.id) === slide && !p.hide) at = i; }); return at; }
  /* goes there: true when it is there, false when it has gone, null when the page isn't ready */
  function reach(at: WorkspaceSpot): boolean | null {
    if (at.task) { var t = App.tasksOn(); return t == null ? null : t === at.task; } if (at.sheet) return App.sheetTo(at);
    if (at.board !== undefined) {
      var it = function (d: any) { return !at.item || !d ? null : (d.items || []).filter(function (x: any) { return x && String(x.id) === at.item && !x.hidden; })[0]; };
      if (App.cur.kind === "canvas") { var cv = App.canvasNow(); if (!cv) return null; if (!at.item) return true; var x = it(cv.doc()); if (x) cv.fit([x]); return !!x; }
      var e = $$('.emb[data-kind="board"]', App.ed as ParentNode).filter(function (b) { return b.getAttribute("data-board") === at.board; })[0], B = ((App.cur as { boards?: Record<string, any> }).boards || {})[at.board]; if (!e) return false; to(e.getBoundingClientRect()); return !at.item || !!it(B);
    }
    if (at.block === undefined) return true; var b = WorkspaceRead.find(App.ed as HTMLElement, at); if (!b) return false; var r = document.createRange(), a = b.nodes[0], shut = (a.nodeType === 1 ? a as HTMLElement : a.parentElement!).closest("[data-shut]");
    r.setStartBefore(a); r.setEndAfter(b.nodes[b.nodes.length - 1]); to((shut ? shut.firstElementChild || shut : r).getBoundingClientRect()); show(r); var p = (a.nodeType === 1 ? a as HTMLElement : a.parentElement!).closest<HTMLElement>("p,h1,h2,h3,h4,li,td,th,pre,blockquote"); if (p && !shut && !App.small() && !App.cur.trashed) App.placeCaret(p, true); return true;
  }
  function to(r: DOMRect) { var s = scroller.getBoundingClientRect(); if (r.top < s.top + 60 || r.bottom > s.bottom - 40) scroller.scrollTop += r.top - s.top - s.height / 3; }
  /* the words are lit up for a moment, without touching the note */
  function show(r: Range) { if (!window.CSS || !CSS.highlights || !window.Highlight) return; clearTimeout(off); CSS.highlights.set("nt-at", new Highlight(r)); off = setTimeout(function () { CSS.highlights.delete("nt-at"); }, 3200); }

  /* a folder, in the list on the left */
  function openFolder(id: string) {
    var f = App.folderById(id), U = App.U; if (!f) return; App.app.classList.remove("no-side"); if (App.small()) App.app.classList.add("side-open"); U.folder = "all"; App.qEl.value = ""; App.folderPath(id).forEach(function (x) { U.open[x.id] = true; }); U.cwd = id; App.saveU(); App.renderSide();
    var e = $$('.tr-row[data-k="folder"]', App.treeEl).filter(function (x) { return x.getAttribute("data-id") === id; })[0]; if (e) { e.scrollIntoView({ block: "nearest" }); e.focus(); }
  }
});
