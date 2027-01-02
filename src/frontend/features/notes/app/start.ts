/* Opens the page: reads what is stored and shows the right note */
import type { CanvasDoc } from "@/models/canvas.ts";
import type { FileMeta } from "@/models/file.ts";
import type { AiBox } from "@/view-models/notes-page.ts";
NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, MAC = App.MAC, PANE_NEW = App.PANE_NEW, SPELL = App.SPELL, TPL = App.TPL, U = App.U, agentFiles = App.agentFiles,
      ago = App.ago, aiEl = App.aiEl, app = App.app, applyEdPrefs = App.applyEdPrefs, applyWidths = App.applyWidths, beside = App.beside, busy = App.busy,
      clean = App.clean, closePops = App.closePops, download = App.download, dropNote = App.dropNote, esc = App.esc, filtered = App.filtered,
      hydrate = App.hydrate, ic = App.ic, inFolder = App.inFolder, isBlank = App.isBlank, isDeck = App.isDeck, keepLesson = App.keepLesson,
      loadAll = App.loadAll, loadFiles = App.loadFiles, loadFolders = App.loadFolders, makeNote = App.makeNote,
      newNote = App.newNote, noteText = App.noteText, openAi = App.openAi, openFile = App.openFile, openNote = App.openNote, openProject = App.openProject,
      paintFoot = App.paintFoot, paintScope = App.paintScope, paintTools = App.paintTools, paneGone = App.paneGone, paneLook = App.paneLook,
      panes = App.panes, persist = App.persist, popAt = App.popAt, projOf = App.projOf, renderSide = App.renderSide, root = App.root, save = App.save,
      saveLayout = App.saveLayout, saveU = App.saveU, setSplit = App.setSplit, sharedPics = App.sharedPics, showBlank = App.showBlank, slug = App.slug,
      small = App.small, spellOn = App.spellOn, titleEl = App.titleEl, toProject = App.toProject, toast = App.toast, togglePane = App.togglePane,
      uid = App.uid, unhydrate = App.unhydrate;
  /* for the other files */
  App.mapNote = mapNote;

  LessonStudio.attach({ bar: $(".top-r"), id: uid, ic: ic, esc: esc, ago: ago, slug: slug, toast: toast, busy: busy, download: download, file: lessonFile, keep: keepLesson, make: makeNote,
    map: mapNote, pop: popAt, small: small, row: $("#ls-bar"), full: lessonFull, picked: function () { if (!aiEl.hidden) paintScope(); }, askAi: function () { openAi(); paintScope(); var a = $("#ai-ask"); if (a) a.focus(); },
    copy: function (html: any, text: string) { var c = navigator.clipboard, done = function () { toast("Copied the lesson. Paste it anywhere."); }, no = function () { toast("Your browser wouldn\u2019t copy. Try again."); }; if (!c) return no(); if (!window.ClipboardItem) return c.writeText(text as string).then(done, no); c.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) })]).then(done, function () { c.writeText(text as string).then(done, no); }); } });
  /* a concept map as a canvas of its own */
  function mapNote(m: { title: string; html: string; dark: boolean }) { var t = MindMap.parse(clean(m.html, true), m.title); if (!t) return; var b = uid(), q: Record<string, CanvasDoc> = {}; q[b] = MindMap.board(t, m.dark); var n = newNote("canvas", { title: "Concept map: " + m.title, html: '<div class="emb" data-kind="board" data-board="' + b + '"></div>' }); if (n) { n.boards = q; persist(n); openNote(n.id); } }
  /* a file for a lesson: kept with the person's files, beside the lesson, and on the server before the lesson links to it */
  function lessonFile(id: string, f: File) {
    if (HubGuest.on()) return Promise.reject(new Error("Sign in to add files to a lesson.")); if (f.size > HubFiles.one) return Promise.reject(new Error("Files can be up to " + Math.round(HubFiles.one / 1048576) + " MB."));
    var n = App.N[id]; return App.saveBlob(f, { folder: (n && n.folder) || "" } as FileMeta).then(function (m) { renderSide(); HubFiles.sync(); return m.id; });
  }
  /* full screen: the lesson with its bar, without the list */
  function lessonFull() { var r = document.documentElement, on = !!document.fullscreenElement; if (!r.requestFullscreen) return 0; return ["expand", on ? "Leave full screen" : "Full screen", function () { if (on) document.exitFullscreen(); else r.requestFullscreen().then(function () { app.classList.add("no-side"); }, function () { toast("This browser did not allow full screen."); }); }]; }
  document.addEventListener("fullscreenchange", function () { if (!document.fullscreenElement) app.classList.toggle("no-side", !U.side && !small()); });
  /* clicking into the lesson closes what is open over it, like clicking anywhere else */
  addEventListener("blur", function () { var a = document.activeElement; if (a && a.classList && a.classList.contains("lesson-f") && App.pops.length) closePops(); });
  if (MAC) $$("[title],[data-tip]").forEach(function (e) { ["title", "data-tip"].forEach(function (k) { var v = e.getAttribute(k); if (v) e.setAttribute(k, v.replace(/Ctrl\+/g, "⌘").replace(/Alt\+/g, "⌥")); }); });
  setTimeout(function () {
    var ab = $(".acct-btn"); if (ab) { ab.setAttribute("data-tip", "Account"); ab.setAttribute("data-hint", "Signed in, your notes follow you to every device"); }
  }, 0);
  if (window.HubTabs) HubTabs.go = function (id) { if (small()) app.classList.remove("side-open"); openProject((id === "home" ? "" : id)); };
  loadAll(); loadFolders(); applyWidths();
  HubGuest.start(function () {
    var u = { notes: 0, files: Object.keys(App.FILES).filter(function (k) { return !App.FILES[k].trashed; }).length, chars: 0 };
    Object.keys(App.N).forEach(function (k) { var n = App.N[k] as AiBox, me = App.cur && App.cur.id === k && !isDeck(); if (n.trashed || (me ? !App.ed.textContent.trim() && !titleEl.value.trim() && isBlank(n) : isBlank(n))) return; u.notes++; u.chars += me ? App.ed.textContent.length : noteText(n).length; }); return u;
  }, function (x) { return x === titleEl || (x && App.ed.contains(x as Node)); });
  /* the page goes on when the files are known, and without them when that takes longer than a moment (HubFiles.watch) */
  var went = false; function goOn() { if (went) return; went = true; if (small() ? U.split : U.away) { if (small()) App.splitAway(); else App.splitBack(); } else if (U.split) setSplit(true); renderSide(); if (!App.PANE) setTimeout(HubFiles.sync, 1500); }
  App.filesFirst = function () {
    if (!went) goOn(); else { renderSide(); if (U.split) setSplit(true); /* the files in it */ }
    /* the file that was asked for. When it isn't there, or is in the trash, its address ends on the empty page (and stays there when the account's state comes: note.ts), and a project at its first note */
    var fs = String(U.sel || ""), f = App.FILES[fs.slice(5)];
    if (!App.cur && fs.indexOf("file:") === 0) { if (words && fs === "file:" + wantFile) { words = false; App.openPassage(wantFile!, wantWords, true); } else if (f && !f.trashed) openFile(f.id); else if (fs === "file:" + wantFile) { showBlank(); U.sel = fs; } else if (!App.PANE) App.pickNext(); }
    if (!HubGuest.on()) agentFiles(); sharedPics();
    $$('.emb[data-kind="file"]', App.ed as ParentNode).forEach(function (x) { unhydrate(x); hydrate(x); }); /* the files were still loading when the note opened */
  };
  loadFiles().then(goOn);
  if (U.folder.indexOf("s:") === 0 || U.folder === "") U.folder = "all"; /* subjects are no longer shown: folders do the grouping */
  Object.keys(App.N).forEach(function (id) { if (isBlank(App.N[id]) && Date.now() - App.N[id].updated > 60e3 && !beside(id)) dropNote(id); });
  app.classList.toggle("no-side", !U.side && !small());
  if (U.outline) togglePane("outline", true);
  if (U.ai && !small()) togglePane("ai", true); else U.ai = false;
  /* the place in the note: a task, a section of a lesson, or what the search found */
  function asked() { var h = location.hash, t = params.get("task"), at = WorkspaceSearch.spot(h); if (at || t) return at || { task: t! }; try { return h.length > 1 && !/^#(at|title|pdf)=/.test(h) ? { section: decodeURIComponent(h.slice(1)) } : null; } catch (e) { return null; } }
  /* the name typed for a new note comes after the #, so that it stays in this browser. An older link has it before */
  function titleAsked() { var m = /^#title=(.*)$/.exec(location.hash); try { return m ? decodeURIComponent(m[1]) : params.get("title") || ""; } catch (e) { return ""; } }
  var params = new URLSearchParams(location.search), wantNote = params.get("note"), wantP = params.get("project"), wantNew = params.get("new") === "todo" ? "tasks" : params.get("new") === "spreadsheet" ? "sheet" : params.get("new"), wantFile = params.get("file"), wantAt = asked(), wantTitle = titleAsked(),
    words = !!wantFile && /^#pdf=/.test(location.hash) /* words in that PDF, which Home found (passages.ts) */, wantWords = WorkspaceSearch.passage(location.hash);
  if (App.PANE) { if (App.N[App.PANE as string]) openNote(App.PANE, PANE_NEW, PANE_NEW ? { edit: true } : undefined); else paneGone(); }
  else if (wantNote && App.N[wantNote]) { App.openAt(wantNote, wantAt); history.replaceState(null, "", location.pathname); }
  else if (wantNote && StudyHubSync.first()) { App.wantLater = wantNote; App.spotAsked = wantAt; showBlank(); } /* the address keeps its name until it has come */
  else if (wantNote) App.noteGone();
  else if (params.get("clip")) { var clipUrl = params.get("clip")!.slice(0, 2000); history.replaceState(null, "", location.pathname); openProject(root()); setTimeout(function () { App.askClip($("#tree-head"), clipUrl); }, 600); }
  else if (params.get("steps")) { history.replaceState(null, "", location.pathname); if (!App.takeSteps()) openProject(root()); }
  else if (params.get("cards")) { history.replaceState(null, "", location.pathname); openProject(root()); App.studyCards(Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed && !n.kind; })); }
  else if (wantNew && TPL.some(function (t) { return t.id === wantNew; })) { history.replaceState(null, "", location.pathname); toProject(projOf(wantP!)); var ttl = wantTitle.slice(0, 200); if (!ttl && wantNew !== "lesson") { openProject(root()); App.nameNew(wantNew, { folder: root() || "home" }); } else if (!newNote(wantNew, ttl ? { title: ttl, name: ttl, folder: root() || "home" } : { folder: root() || "home" })) openProject(root()); }
  else if (wantFile) { history.replaceState(null, "", location.pathname); showBlank(); U.sel = "file:" + wantFile; } /* it opens when the files are read */
  else if (wantP && (wantP === "home" || projOf(wantP) === wantP)) { history.replaceState(null, "", location.pathname); openProject(wantP === "home" ? "" : wantP); if (wantAt && wantAt.folder && projOf(wantAt.folder) === root()) App.openFolder(wantAt.folder); }
  else if (U.sel && App.N[U.sel] && inFolder(App.N[U.sel], U.folder)) openNote(U.sel);
  else { var first = filtered()[0]; if (first) openNote(first.id); else showBlank(); }
  if (!App.PANE) setTimeout(function () { TaskStore.flush(); SheetStore.flush(); }, 2500);
  paintTools();
  if (window.ResizeObserver) new ResizeObserver(function () { var p = $("#paper"); if (p) p.classList.toggle("narrow", p.clientWidth < 600); }).observe($("#paper"));
  /* the panels of the split view have the same look as the page */
  new MutationObserver(function () { $$("#split .spt-note iframe").forEach(paneLook); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-look", "data-caps"] });
  /* what Settings shows and changes, under Notes */
  function pref(k: string, v?: unknown) {
    var get = function () { return k === "spell" || k === "gram" || k === "deep" ? spellOn(k) : k === "pairs" ? U[k] !== false : !!(U as Record<string, any>)[k]; }; if (v == null) return get();
    (U as Record<string, unknown>)[k] = v; saveU(); if (k === "wide" || k === "hLine") { applyEdPrefs(); paintFoot(); } else if (k !== "pairs" && k !== "selcopy" && SPELL && SPELL.can) SPELL.set(v); return get();
  }
  if (App.tour) { var ts = document.createElement("script"); ts.src = "/features/tour/tour.js"; ts.onload = function () { HubTour.start(); }; document.head.appendChild(ts); }
  window.StudyHubNotes = (({ tour: App.tour, pref: pref, open: openNote, all: function () { return App.N; }, flush: function () { HubDeck.flush(); App.sheetFlush(); save(); }, paneTo: function (w, id) { var P = panes(); $$("#split .spt-note").forEach(function (c) { if ((($("iframe", c)) as HTMLIFrameElement).contentWindow !== w) return; var it = P.filter(function (x) { return x.k === c.getAttribute("data-k"); })[0]; if (it) { it.id = id; c.setAttribute("data-sig", "note:" + id); saveLayout(); loadAll(); renderSide(); } }); } }) as StudyHubNotesApi);
});
NotesApp.run();
