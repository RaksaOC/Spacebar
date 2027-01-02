/* Search in the open project: its notes, lessons, tasks, slides, canvases and spreadsheets, the names of its folders and files, and what is inside PDFs when that is turned on, with an answer from them on Enter (from all but the PDFs).
   The bar is notes/find.ts. Where the words come from and how they are compared is the same as on Home (shared/core/workspace-read.ts, workspace-search.ts), and
   only what this browser has is looked through. PDFs come next to it from the same place as on Home (pdf-search/pdf-find.ts). What was found opens at its place (spots.ts, passages.ts)
   The words of a spreadsheet and of slides for the filter above the list, the list of the split view and Tidy come from here too (App.seenWords) */
import type { Note } from "@/models/note.ts";
import type { AiBox } from "@/view-models/notes-page.ts";
import type { FindRow } from "@/view-models/menu.ts";
import type { LocalFile } from "@/models/file.ts";
import type { WorkspaceDoc, WorkspaceFrom, WorkspaceHit, WorkspaceKind, WorkspaceMore, WorkspaceText } from "@/view-models/workspace-search.ts";
NotesApp.part(function (App) {
  "use strict";
  var ic = App.ic, here = App.here, root = App.root, projOf = App.projOf, pathText = App.pathText, side = function () { if (App.small()) App.app.classList.remove("side-open"); }, STEP = 12, max = STEP, open: Record<string, number> = {} /* how many more of one thing were asked for */, told = false, known = true /* the files that are in App.FILES are those of who is signed in */, olds = "" /* of which another tab has changed these since */;
  App.findHere = findHere; App.findChanged = changed; App.filesCame = function () { known = true; setTimeout(changed, 0); };

  /* ---------- what there is in the open project ---------- */
  var from: WorkspaceFrom = {
    deck: function (id) { return App.jget(App.DPFX + id, null); }, tasks: function (id) { return TaskStore.local(id); }, sheet: function (id) { return SheetStore.core().then(function () { return SheetStore.local(id); }); },
    sheets: function (ids, fn, ms) { return SheetStore.core().then(function () { return SheetStore.still(ids, fn, ms); }); },
    lesson: function (id) { return LessonStore.local(id).then(function (L) { return L && LessonFormat.render(L).main; }); }, file: function (id) { var f = known && !HubFiles.old(id) && App.FILES[id]; return f && !f.trashed ? f.name : ""; }
  };
  function notes() { return Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return may(n.id, "note"); }).sort(function (a, b) { return b.updated - a.updated; }); }
  /* asked before its words are read, before it is shown and before it opens. Another tab may have signed out: then the note isn't in this browser any more */
  function may(id: string, kind: WorkspaceKind) {
    if (kind === "folder") { var d = App.folderById(id); return !!d && !d.p && projOf(id) === root(); } var x = kind === "file" ? known && App.FILES[id] : App.N[id]; if (!x || x.trashed || x.att || !here(x)) return false;
    try { return kind === "file" || localStorage.getItem(App.PFX + id) !== null; } catch (e) { return true; }
  }
  function list() {
    var p = root(), all = App.projName(p), bare = function (kind: WorkspaceKind, id: string, title: string, where: string, updated: number): WorkspaceDoc { return { kind: kind, id: id, title: title, project: p, where: where, names: where, scope: all, tags: "", updated: updated, v: title }; };
    return notes().map(function (n) { var at = pathText(n.folder), d = WorkspaceRead.doc(n, from, { project: p, where: at, names: at }); d.scope = all; return d; })
      .concat(App.FOLDERS.filter(function (f) { return may(f.id, "folder"); }).map(function (f) { return bare("folder", f.id, f.n, pathText(f.parent as string), 0); }), Object.keys(App.FILES).filter(function (k) { return !HubFiles.old(k) && may(k, "file"); }).map(function (k) { var f = App.FILES[k]; return bare("file", k, f.name, pathText(f.folder), +f.updated || 0); }));
  }
  /* in which folder a PDF is now. Its record was just read, so this goes by that and not by App.FILES, which can be older */
  function place(f: LocalFile) { var d = f.folder || ""; return known && projOf(d) === root() ? { project: root(), where: pathText(d) } : null; }
  function folders() { return root() + "|" + App.FOLDERS.filter(function (f) { return may(f.id, "folder"); }).map(function (f) { return f.id; }).join(); }
  var ix = WorkspaceSearch.make({ list: list, ok: may, file: from.file }), both = PdfFind.make({ words: ix, project: root, scope: folders, place: place }), had: Record<string, 1> | null = null /* more pages of PDFs were asked for: what was found before that */, found: WorkspaceHit[] = [];
  App.passageFile = both.check;
  /* notes that are only in the account, because this browser has no room for them */
  function lost() { var n = 0; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i)!; if (k.indexOf(App.PFX) === 0 && !localStorage.getItem(k)) n++; } } catch (e) { /* storage is blocked */ } return n; }

  /* ---------- as rows ---------- */
  function recent(n: Note): FindRow { var p = App.folderPath(n.folder); return { key: n.id, icon: App.iconOf(n), name: n.title.trim() || "Untitled", side: p.length ? p[p.length - 1].n : "", go: function () { App.openAt(n.id, null); side(); } }; }
  function keyOf(h: WorkspaceHit | WorkspaceMore) { return "more" in h || h.passage || h.n ? h.key : h.key + ":" + h.kind; }
  /* more of one thing, in its place, or only the first ones again */
  function part(m: WorkspaceMore) { var had = open[m.more] || 0; open[m.more] = m.n ? had + m.n : 0; max = Math.max(STEP, max + (m.n || -had)); HubFind.again(keyOf(m.next || m)); }
  /* more pages of PDFs, or another try: that row stays the chosen one until something new comes */
  function deeper() { had = {}; found.forEach(function (h) { had![keyOf(h)] = 1; }); both.more(); }
  function row(h: WorkspaceHit | WorkspaceMore, q: Parameters<typeof WorkspaceSearch.marks>[1]): FindRow {
    if ("more" in h) return { key: h.key, icon: ic(h.n ? "down" : "up"), name: h.name, side: h.title, keep: true, go: function () { part(h); } };
    var f = h.kind === "pdf" ? { name: h.title, type: "application/pdf" } : h.kind === "file" && App.FILES[h.id], name = h.title.trim() || "Untitled", x = h.passage ? WorkspaceSearch.near(h.text, h.passage.marks, 24) : h.text ? WorkspaceSearch.excerpt(h.text, q, 110, 24) : null;
    return { key: keyOf(h), icon: f ? App.fileIcon(App.fileKind(f.name, f.type), "fi") : h.kind === "folder" ? ic("folder") : App.iconOf(App.N[h.id]), name: name, marks: WorkspaceSearch.marks(name, q), side: WorkspaceSearch.what(h), where: h.where, text: x ? x.t : "", texts: x ? x.m : [], go: function () { go(h); } };
  }
  function go(h: WorkspaceHit) {
    if (h.passage) { App.openPassage(h.id, h.passage); return side(); } if (!may(h.id, h.kind)) return App.toast("That isn\u2019t here any more."); if (h.kind === "folder") return App.openFolder(h.id);
    if (h.kind === "file") App.openFile(h.id); else App.openAt(h.id, h.at); side();
  }
  function findHere() {
    App.save(); HubDeck.flush(); App.sheetFlush(); ix.refresh(); max = STEP; open = {}; had = null;
    HubFind.open({
      name: App.projName(root()), from: from, place: root, only: function (id) { return may(id, "note"); }, go: function (s) { if (s.at) App.openAt(s.id, { section: s.at }); else App.openAt(s.id, null); side(); }, stop: function () { both.stop(); found = []; had = null; },
      find: function (v, show, fresh) {
        if (fresh) { max = STEP; open = {}; had = null; } if (!v) { both.stop(); found = []; return show(notes().filter(function (n) { return !App.isBlank(n); }).slice(0, 6).map(recent), { count: "", note: "" }); }
        var o = HubFiles.olds(); if (o !== olds) { olds = o; if (o) ix.refresh(); } both.find(v, function (r) {
          /* what comes next starts with the first one that was found: a row that only shows more of one thing is never chosen for anyone, and doesn't need a step of its own */
          found = r.hits; var kept = HubFind.kept(), p = r.pdf, swap: [string, string] | undefined, come = had && found.find(function (h) { return !had![keyOf(h)]; }); if (come && kept === "pdf") { kept = keyOf(come); swap = ["pdf", kept]; }
          var H = WorkspaceSearch.some(r.hits, open, function (h) { return keyOf(h) === kept; }), at = kept ? H.findIndex(function (h) { return keyOf(h) === kept; }) : -1; if (at >= max) max = at + 1; /* the one that is chosen stays where it can be seen */ var hit = function (h: WorkspaceHit | WorkspaceMore) { return !("more" in h); }, first = H.slice(max).filter(hit)[0], L = (first ? H.slice(0, max) : H).map(function (h) { return row(h, r.q); }), rest = H.slice(max, max + STEP * 2).filter(hit).length;
          if (first) L.push({ key: "more", icon: ic("down"), name: rest ? rest + " more" : "More", side: "", keep: true, go: function () { max += STEP * 2; HubFind.again(keyOf(first)); } });
          /* PDFs that weren't looked through yet, or another try: there at once, as what they bring is mostly better than the end of a long list */ if (p && (p.next || (had && !r.done))) L.push({ key: "pdf", icon: ic(p.next === "again" ? "redo" : "down"), name: !p.next ? "Searching PDFs\u2026" : p.next === "again" ? "Try PDFs again" : "Search more PDFs", side: "", keep: true, go: deeper }); if (come || r.done) had = null;
          L.push({ key: "new", icon: ic("plus"), name: "New note \u201c" + v + "\u201d", side: "", go: function () { App.newNote("blank", { name: v }); } }); if (r.done) r.cover.preview += lost(); show(L, WorkspaceSearch.say(r, !told), !r.done, { read: r.read, swap: swap });
        });
      }
    });
  }

  /* ---------- the words of spreadsheets and slides, for the filter above the list (sidebar.ts), the list of the split view (split.ts) and Tidy ----------
     Those look in what a note keeps of itself. Of a spreadsheet and of slides that can have in it what is hidden there, so they are read like for the search, and only for as long as someone looks for
     something: one after the other, those in the open project first. Until one is read, and when it can't be, its name is all there is of it. */
  interface Kept { t: string; v: number; old: boolean }
  var kept: Record<string, Kept> = {}, size = 0, MOST = 4e6 /* letters of all of them, and 1e5 of one: what is over that is found by its name */, users: { use: () => void; list: Note[] }[] = [], on: { id: string; old: boolean } | null = null /* the one that is being read */, turn = 0, timer: NodeJS.Timeout | number = 0, late: NodeJS.Timeout | number = 0, drew = 0, pause = 60 /* so long until the list is drawn again while there is more to read: twice as long each time, as that can take longer than the reading */, since = 0;
  function fresh(n: Note) { var k = kept[n.id]; return !!k && !k.old && k.v === n.updated; }
  /** What can be seen in a note, as words. */
  App.seenWords = function (n) { return n.kind !== "sheet" && n.kind !== "deck" ? App.noteText(n as unknown as AiBox) : fresh(n) ? kept[n.id].t : ""; };
  function nextOne() {
    for (var i = 0; i < users.length; i++) for (var L = users[i].list, j = 0; j < L.length; j++) { var n = App.N[L[j].id]; if (!n || fresh(n) || (size > MOST && !kept[n.id])) continue; try { if (localStorage.getItem(App.PFX + n.id) === null) continue; /* another tab has signed out */ } catch (e) { /* storage is blocked */ } return n; }
    return null;
  }
  function busy() { return !!on || !!nextOne(); }
  /** Are some of them still to be read? */
  App.seenBusy = busy;
  function tell() { if (busy()) pause *= 2; else { pause = 60; since = 0; clearTimeout(late); late = 0; } users.slice().forEach(function (u) { u.use(); }); drew = performance.now(); }
  function took(n: Note, v: number, x: WorkspaceText) { size -= kept[n.id] ? kept[n.id].t.length : 0; var t = ([] as string[]).concat.apply([], x.entries.map(function (e) { return e.parts.map(function (p) { return p.t; }).filter(Boolean); })).join(" ").slice(0, 1e5); kept[n.id] = { t: t, v: v, old: false }; size += t.length; }
  function work() {
    timer = 0; if (on || !users.length) return; var t0 = performance.now(), me = turn, n: Note | null = null;
    while (performance.now() - t0 < 8 && (n = nextOne())) {
      var x = WorkspaceRead.read(n, from), v = n.updated; if (!("then" in x)) { took(n, v, x); continue; } var mine = on = { id: n.id, old: false };
      x.then(function (y) { if (me !== turn) return; on = null; if (!mine.old) took(n!, v, y); if (performance.now() - drew > pause && nextOne()) tell(); work(); }); return;
    }
    if (n) timer = setTimeout(work, 0); if (!n || performance.now() - drew > pause) tell();
  }
  function soon() { if (!timer && !on) timer = setTimeout(work, 0); }
  /** use() is called when more of the words of these notes are there, until the list is null. True: what changed in some of them is read again, so what is shown of them can stay for that moment. It gets a tenth of a second. */
  App.seenFor = function (use, list) {
    users = users.filter(function (u) { return u.use !== use; }); if (list) users.push({ use: use, list: list.filter(function (n) { return n.kind === "sheet" || n.kind === "deck"; }) });
    if (!users.length) { forget(); return false; } if (!nextOne()) return false; soon();
    if (!since && users.some(function (u) { return u.list.some(function (n) { return !!kept[n.id] && !!App.N[n.id] && !fresh(App.N[n.id]); }); })) { since = performance.now(); late = setTimeout(tell, 100); }
    return !!since && performance.now() - since < 100;
  };
  function forget() { kept = {}; size = since = 0; pause = 60; on = null; turn++; clearTimeout(timer); clearTimeout(late); timer = late = 0; }
  /* this one may have been changed, or any of them: it is read again before its words are used */
  function stale(id?: string) { if (!users.length) return; (id ? [id] : Object.keys(kept)).forEach(function (k) { if (kept[k]) kept[k].old = true; }); if (on && (!id || on.id === id)) on.old = true; users.slice().forEach(function (u) { App.seenFor(u.use, u.list); }); }

  /* something changed while the bar is open: here, in another tab, or in the account. The bar loads after this, and until then there is nothing to look at again */
  function again(key?: string) { if (window.HubFind) HubFind.again(key); }
  function changed() { ix.refresh(); again(); }
  function all() { stale(); changed(); }
  /* A revision can change without the note's updated time changing. Drop its
     text immediately, including an in-flight read and any current selection. */
  addEventListener("hub-sheet-revision", function (e) {
    const id = (e as CustomEvent<string>).detail;
    if (kept[id]) { size -= kept[id].t.length; delete kept[id]; }
    if (on?.id === id) on.old = true;
    users.slice().forEach(u => u.use());
    ix.refresh(); again("");
  });
  addEventListener("hub-sync", all); addEventListener("focus", all); document.addEventListener("visibilitychange", function () { if (!document.hidden) all(); });
  addEventListener("hub-wrote", function (e) { var id = (e as CustomEvent).detail; if (id) setTimeout(stale, 500, id); }); /* a spreadsheet that is open on this page: once it has been written in for a moment */
  addEventListener("storage", function (e) { var m = /^(?:hub-note-|hub-deck-|sheet:last:)(.+)$/.exec(e.key || ""); if (m || !e.key) setTimeout(stale, 0, m ? m[1] : ""); if (!e.key || e.key.indexOf(App.PFX) === 0 || e.key.indexOf(App.DPFX) === 0 || e.key.indexOf("sheet:last:") === 0 /* what a spreadsheet leaves behind when someone goes away from it */ || e.key === App.FK) setTimeout(changed, 0); });
  /* someone else is signed in now, or nobody: nothing that was read stays, and the files are theirs only once they were looked up again */
  function who() { forget(); users.slice().forEach(function (u) { u.use(); }); both.clear(); max = STEP; open = {}; had = null; found = []; known = false; again(""); App.loadFiles(); } new MutationObserver(who).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] }); addEventListener("storage", function (e) { if (e.key === "sync:user") who(); });
});
