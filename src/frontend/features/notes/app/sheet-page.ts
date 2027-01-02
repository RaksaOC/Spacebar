/* A spreadsheet: a note whose page is features/sheet. The cells are in SheetStore; the note keeps the first of them, for the list and for search.
   Here it gets what the app has already: AI, reading a photo, flashcards, the calculator, comments, links to notes, and who else is in it. */

import type { Folder } from "@/models/note.ts";
import type { AiMessage, AiBox } from "@/view-models/notes-page.ts";

export interface TodoState {
  openFile: (a0: File) => void;
  fromHtml: (a0: any, a1: boolean) => unknown;
  putTable: (a0: any) => void;
  fitAll: () => void;
}

export interface InstState {
  S: any;
  focus: () => void;
  name: (t: string) => void;
  who: (L: Folder[]) => void;
  put: (t: string) => void;
  html: () => any;
  files: (f: Blob) => void;
  flush: () => void;
  destroy: () => void;
}

NotesApp.part(function (App) {
  "use strict";
  var $ = App.$, inst: InstState = null!, turn = 0, here: Folder[] = [], todo: ((S: TodoState) => void) | null = null;
  App.closeSheet = function () { turn++; here = []; if (inst) { inst.destroy(); inst = null!; } };
  App.sheetFlush = function () { if (inst) inst.flush(); };
  App.sheetName = function (t) { if (inst) inst.name(t); };
  App.sheetWho = function (L) { here = L; if (inst) inst.who(L); };
  App.sheetPut = function (t) { if (inst) inst.put(t); };
  App.sheetStudy = function (ask?) { if (!inst) return false; return ask ? inst.S.hasCards() : inst.S.study(); };
  App.sheetAt = function () { if (inst) at(inst.S.at()); };
  /** Goes to a cell or a sheet by its id: null when the page isn't ready, false when it has gone or is hidden. */
  App.sheetTo = function (to) {
    if (!inst) return null; var S = inst.S, K = S.K, R = S.B.recs[to.sheet!]; if (!R || R.f.x || R.f.hide) return false; if (to.row === undefined) { S.open(to.sheet); return true; } var L = K.lay(to.sheet), r = L.ri[to.row], c = L.ci[to.col!];
    if (r === undefined || c === undefined || (L.rr[r] && L.rr[r].f.hide) || (L.cr[c] && L.cr[c].f.hide) || K.hidden(to.sheet, r)) return false; S.goto(to.sheet, { r1: r, c1: c, r2: r, c2: c }); return true;
  };
  App.sheetTalk = { now: function () { return inst ? inst.S.a1(inst.S.cur(), true) : ""; }, go: function (q) { if (inst) inst.S.find1(q); } };
  function at(p: number[] | null) { if (window.HubLive && HubLive.here()) HubLive.at(p); }
  /* an answer that comes in bit by bit */
  function stream(action: string, url: string, body: { action?: string; html?: any; ask?: any; past?: any; title?: string; data?: any; mime?: any }, onText?: ((a0: any) => void) | undefined, signal?: AbortSignal | undefined) { var m = { last: { action: action, opt: {} } } as AiMessage, out = ""; Object.defineProperty(m, "out", { get: function () { return out; }, set: function (v) { out = v; if (onText) onText(v); } }); return App.aiFetch(m, signal ? { signal: signal } : null, url, body).then(function () { return out; }); }
  App.openSheet = function (fresh?) {
    var n = App.cur, id = n.id, box = App.stage("sx-mode"), my = ++turn, wait = HubStates.skeleton("page"); wait.classList.add("pad", "late"); box.appendChild(wait);
    SheetStore.page().then(function () { if (my === turn) return SheetStore.open({ id: id }, fresh ? SheetStore.fresh() : undefined); }).then(function (B) {
      if (!B) return; if (my !== turn) return B.close(); wait.remove();
      inst = SheetPage.mount(box, { book: B, title: n.title, onTitle: rename, onHtml: function (h) { keep(id, h); }, at: at, named: function (t) { if (App.cur && App.cur.id === id && !App.cur.title.trim()) { rename(t); inst.name(t); } },
        go: function (k) { if (App.N[k] && !App.N[k].trashed) App.openNote(k); else App.toast("That note is gone."); }, notes: function () { return Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (x) { return !x.trashed && x.id !== id; }).sort(function (a, b) { return b.updated - a.updated; }).map(function (x) { return { id: x.id, n: x.title.trim() || "Untitled" }; }); },
        ai: function (b, onText, signal) { return stream("sheet", "/api/notes-ai", { action: "sheet", html: b.html, ask: b.ask, past: b.past, title: App.cur ? App.cur.title : "" }, onText, signal); },
        photo: function (f: Blob) { return NoteMedia.photo(f).then(function (p: any) { return stream("photo", "/api/photo-text", { data: p.data, mime: p.mime }); }); },
        study: function (h) { App.studyCards([{ id: id, html: h } as AiBox]); }, calc: App.openCalc, talk: function () { if ($("#talk-btn").hidden) App.shareNote(); else HubTalk.toggle(); } });
      inst.S.on("sel", function () { if (HubTalk.on()) HubTalk.picked(); }); App.sheetAt(); inst.who(here); if (!App.small()) inst.focus(); if (todo) { var f = todo; todo = null; f(inst.S); }
    }).catch(function (e) { console.error(e); if (my === turn) box.replaceChildren(HubStates.empty({ art: "away", title: "This spreadsheet isn\u2019t here yet", text: "Check your connection.", go: ["Try again", function () { if (App.cur === n) { App.closeDeck(); App.openSheet(); } }] })); });
  };
  /** A spreadsheet of its own from a file, or from a table in a note. */
  App.asSheet = function (name, folder, fill) { todo = fill; if (!App.newNote("sheet", { title: name, folder: folder })) todo = null; };
  App.fileAsSheet = function (id) { var m = App.FILES[id]; App.asSheet(m.name.replace(/\.[^.]+$/, ""), m.folder, function (S) { App.fileGet(id).then(function (r: any) { if (!r || !r.blob) return App.toast("This file isn\u2019t here yet."); S.openFile(new File([r.blob], m.name)); }); }); };
  App.tableAsSheet = function (h) { App.asSheet(App.cur && App.cur.title.trim() ? App.cur.title.trim() + " (table)" : "", App.cur ? App.cur.folder : "", function (S) { var T = S.fromHtml(h, true); if (T) { S.putTable(T); S.fitAll(); } }); };
  function rename(v: string) { var t = $("#title"); (t as HTMLInputElement).value = v; t.dispatchEvent(new Event("input")); }
  function keep(id: string, h: string) { var n = App.N[id]; if (!n || n.html === h) return; n.html = h; n.updated = Date.now(); App.persist(n); if (App.cur && App.cur.id === id) { App.cur = n; (App.ed as HTMLElement).innerHTML = App.clean(h, true) || "<p><br></p>"; } App.sideSoon(); }
});
