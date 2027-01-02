/* A note: create, open, save, trash. And its slides, when it is a presentation */

import type { Note } from "@/models/note.ts";
import type { CanvasItem, CanvasDoc } from "@/models/canvas.ts";
import type { SlidePage, SlideBack } from "@/models/slides.ts";
import type { Task } from "@/models/task.ts";
import type { AiBox } from "@/view-models/notes-page.ts";
import type { Anchor, MenuItem } from "@/view-models/menu.ts";

export interface OptDeck {
  v: number;
  tpl: string;
  dark: boolean;
  t: number;
  pages: (SlidePage & { back: SlideBack | null | undefined; doc: CanvasDoc })[];
  pics: Record<string, string>;
}

export interface NewNoteOpt {
  deck?: OptDeck;
  html?: string;
  title?: string;
  /** The name typed for it in the list: the page doesn't show it. */
  name?: string;
  folder?: string | null;
  quiet?: boolean;
  board?: any;
  side?: boolean ;
  subject?: any;
}

export interface DeckOfData {
  set: (p: number, m: any) => void;
  done: (m?: string, action?: string, fn?: () => void) => void;
  fail: (m: string, action?: string, fn?: () => void) => void;
}

export interface KeepDeckData {
  v: number;
  tpl: string;
  dark: boolean;
  t: number;
  pages: (SlidePage & { back: SlideBack | null | undefined; doc: CanvasDoc })[];
  pics: Record<string, any>;
}

export interface CvInstState {
  doc: () => CanvasDoc;
  view: () => { x: number; y: number; z: number; };
  load: (d: CanvasDoc) => void;
  warm: (d: CanvasDoc) => Promise<any>;
  paint: (d: { items: CanvasItem[]; }, w: number) => HTMLCanvasElement;
  put: (list: { id: any; }[], first: any) => void;
  redraw: () => void;
  fit: (list?: any) => void;
  focus: () => void;
  exportPng: (kind: string | null, picked: boolean) => void | Promise<void>;
  size: (it: CanvasItem) => { w: number; h: number; pad: number; lines: string[]; };
  preview: (on: any) => void;
  ratio: () => number;
  respell: () => void;
  busy: () => boolean;
  setTitle: (t: number) => void;
  destroy: () => void;
}
export interface TkInstState {
  root: HTMLDivElement;
  show: (id: string) => void;
  name: (t: Task) => void;
  focus: () => void;
  open: () => string;
  menu: (at: HTMLElement) => any[] | null;
  draw: () => void;
  destroy: () => void;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, DPFX = App.DPFX, LS = App.LS, SPELL = App.SPELL, U = App.U, addRecent = App.addRecent, app = App.app, boardId = App.boardId,
      clean = App.clean, closeViewer = App.closeViewer, debounce = App.debounce, dropNote = App.dropNote, el = App.el, esc = App.esc, fileGet = App.fileGet,
      filtered = App.filtered, folderById = App.folderById, folderPath = App.folderPath, forever = App.forever, here = App.here,
      hydrateEmbeds = App.hydrateEmbeds, ic = App.ic, isBlank = App.isBlank, jget = App.jget, jset = App.jset, openFile = App.openFile, paper = App.paper,
      persist = App.persist, projName = App.projName, projOf = App.projOf, qEl = App.qEl, renderSide = App.renderSide, root = App.root, saveU = App.saveU,
      scroller = App.scroller, small = App.small, spot = App.spot, teardownEmbeds = App.teardownEmbeds, titleEl = App.titleEl, toProject = App.toProject,
      toast = App.toast, uid = App.uid, watchEmbeds = App.watchEmbeds;
  /* for the other files */
  App.bare = bare; App.beside = beside; App.closeDeck = closeDeck; App.duplicate = duplicate; App.isCanvas = isCanvas; App.isDeck = isDeck;
  App.isLesson = isLesson; App.keepDeck = keepDeck; App.keepLesson = keepLesson; App.lastIn = lastIn; App.leaveCurrent = leaveCurrent;
  App.makeNote = makeNote; App.newNote = newNote; App.onEdit = onEdit; App.openCanvas = openCanvas; App.openDeck = openDeck; App.openNote = openNote;
  App.openProject = openProject; App.paintStatus = paintStatus; App.pickNext = pickNext; App.purgeNote = purgeNote; App.save = save;
  App.serialize = serialize; App.showBlank = showBlank; App.trashNote = trashNote;

  var TPL = App.TPL = [
    { id: "blank", g: "Start", n: "Note", d: "An empty page", icon: "notes", html: "" } as { id: string; g: string; n: string; d: string; icon: string; html: string; own?: number ; title?: string },
    { id: "canvas", g: "Start", n: "Canvas", d: "One big space to draw in", icon: "canvas", title: "", html: '<div class="emb" data-kind="board" data-board="NEW"></div>' } as { id: string; g: string; n: string; d: string; icon: string; title: string; html: string; own?: number },
    { id: "lesson", g: "Start", n: "Lesson", d: "Chapters, demos and quizzes", icon: "book", html: "" },
    { id: "deck", g: "Start", n: "Presentation", d: "Slides, from a blank page", icon: "present", html: "" },
    { id: "tasks", g: "Start", n: "Tasks", d: "A board of who does what, by when", icon: "check", html: "" },
    { id: "sheet", g: "Start", n: "Spreadsheet", d: "Numbers, formulas and charts", icon: "table", html: "" },
    { id: "lecture", g: "Class", n: "Lecture notes", d: "Ideas, terms, summary", icon: "book", title: "Lecture notes",
      html: '<h2>Key ideas</h2><ul><li><br></li></ul><h2>Terms</h2><ul><li><strong>Term</strong>: what it means</li></ul><h2>Examples</h2><p><br></p><div class="callout" data-kind="q"><p>Questions to ask in class</p></div><h2>Summary</h2><p><br></p>' },
    { id: "cornell", g: "Class", n: "Cornell notes", d: "Cues, notes, summary", icon: "table", title: "Cornell notes",
      html: "<table><thead><tr><th>Cues and questions</th><th>Notes</th></tr></thead><tbody><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td></tr></tbody></table><h3>Summary</h3><p><br></p>" },
    { id: "lab", g: "Class", n: "Lab or practical", d: "Aim, steps, results", icon: "wand", title: "Lab",
      html: "<h2>Aim</h2><p><br></p><h2>Steps</h2><ol><li><br></li></ol><h2>Results</h2><p><br></p><h2>What I learnt</h2><p><br></p>" },
    { id: "paper", g: "Class", n: "Research paper", d: "Question, method, findings, critique", icon: "fdoc", title: "Paper notes",
      html: "<p><strong>Citation</strong>: Author (year). Title. Journal.</p><h2>Research question</h2><p><br></p><h2>Method</h2><ul><li><br></li></ul><h2>Key findings</h2><ul><li><br></li></ul><h2>Strengths and limits</h2><table><thead><tr><th>Strengths</th><th>Limits</th></tr></thead><tbody><tr><td><br></td><td><br></td></tr></tbody></table><h2>How I can use it</h2><p><br></p><div class=\"callout\" data-kind=\"key\"><p>One sentence summary</p></div>" },
    { id: "feynman", g: "Study methods", n: "Feynman technique", d: "Explain it simply, find gaps", icon: "spark", title: "Feynman technique",
      html: "<div class=\"callout\" data-kind=\"tip\"><p>Explain the idea as if teaching a 12-year-old. Where you get stuck is what to study next.</p></div><h2>The concept</h2><p><br></p><h2>Explain it simply</h2><p><br></p><h2>Gaps and where I got stuck</h2><ul><li><br></li></ul><h2>Back to the source</h2><p><br></p><h2>Simpler again, with an analogy</h2><p><br></p>" },
    { id: "sq3r", g: "Study methods", n: "SQ3R reading", d: "Survey, question, read, recite, review", icon: "book", title: "Reading notes",
      html: "<h2>Survey</h2><p>Skim the headings, pictures and summary first. What is this chapter about?</p><h2>Questions</h2><ol><li>Turn each heading into a question<br></li></ol><h2>Read</h2><p>Answer the questions as you read.</p><ul><li><br></li></ul><h2>Recite</h2><p>Close the book and answer from memory.</p><p><br></p><h2>Review</h2><ul class=\"checklist\"><li data-checked=\"false\">Same day</li><li data-checked=\"false\">After 3 days</li><li data-checked=\"false\">After a week</li></ul>" },
    { id: "recall", g: "Study methods", n: "Active recall Q&A", d: "Questions to test yourself", icon: "quiz", title: "Self-test",
      html: "<div class=\"callout\" data-kind=\"tip\"><p>Cover the right column and answer out loud. Mark the ones you missed and come back to them first.</p></div><table><thead><tr><th>Question</th><th>Answer</th><th>Got it?</th></tr></thead><tbody><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr><tr><td><br></td><td><br></td><td><br></td></tr></tbody></table><p><br></p>" },
    { id: "revision", g: "Study methods", n: "Exam revision", d: "Formulas and weak spots", icon: "quiz", title: "Exam revision",
      html: '<h2>What\'s on the exam</h2><ul><li><br></li></ul><h2>Formulas and facts</h2><ul><li><br></li></ul><h2>Weak spots</h2><div class="callout" data-kind="warn"><p>What I keep getting wrong</p></div><h2>Checklist</h2><ul class="checklist"><li data-checked="false">Read the chapter notes</li><li data-checked="false">Do the chapter quiz</li><li data-checked="false">Do a practice exam</li></ul>' },
    { id: "week", g: "Plan", n: "Weekly plan", d: "Goals and days of the week", icon: "date", title: "This week",
      html: "<h2>Top 3 goals</h2><ol><li><br></li><li><br></li><li><br></li></ol><table><thead><tr><th>Day</th><th>Classes and deadlines</th><th>Study</th></tr></thead><tbody><tr><td><strong>Mon</strong></td><td><br></td><td><br></td></tr><tr><td><strong>Tue</strong></td><td><br></td><td><br></td></tr><tr><td><strong>Wed</strong></td><td><br></td><td><br></td></tr><tr><td><strong>Thu</strong></td><td><br></td><td><br></td></tr><tr><td><strong>Fri</strong></td><td><br></td><td><br></td></tr><tr><td><strong>Sat</strong></td><td><br></td><td><br></td></tr><tr><td><strong>Sun</strong></td><td><br></td><td><br></td></tr></tbody></table><h2>End of week</h2><p>What went well, what to change next week</p>" },
    { id: "matrix", g: "Plan", n: "Priority matrix", d: "Urgent vs important", icon: "cards", title: "Priorities",
      html: "<table><thead><tr><th><br></th><th>Urgent</th><th>Not urgent</th></tr></thead><tbody><tr><td><strong>Important</strong></td><td><strong>Do now</strong><br></td><td><strong>Schedule</strong><br></td></tr><tr><td><strong>Not important</strong></td><td><strong>Delegate or do quickly</strong><br></td><td><strong>Drop</strong><br></td></tr></tbody></table><p><br></p>" },
    { id: "group", g: "Plan", n: "Group work", d: "Roles and next steps", icon: "cards", title: "Group work",
      html: '<h2>Members</h2><ul><li><br></li></ul><h2>Decisions</h2><ul><li><br></li></ul><h2>Next steps</h2><ul class="checklist"><li data-checked="false"><br></li></ul>' },
    { id: "reflect", g: "Plan", n: "Reflection", d: "Gibbs cycle: what happened, what next", icon: "edit", title: "Reflection",
      html: "<h2>What happened</h2><p><br></p><h2>What I thought and felt</h2><p><br></p><h2>What was good and bad</h2><table><thead><tr><th>Good</th><th>Bad</th></tr></thead><tbody><tr><td><br></td><td><br></td></tr></tbody></table><h2>Why it went that way</h2><p><br></p><h2>What I could have done differently</h2><p><br></p><h2>Action plan</h2><ul class=\"checklist\"><li data-checked=\"false\"><br></li></ul>" }
  ];
  var OWN = "hub-templates";
  App.keepTemplate = keepTemplate; App.dropTemplates = dropTemplates; App.readTemplates = readTemplates;
  function readTemplates() {
    var L: any = jget(OWN, []); for (var i = TPL.length - 1; i >= 0; i--) if (TPL[i].own) TPL.splice(i, 1);
    if (Array.isArray(L)) L.forEach(function (t) { if (t && /^own-\w+$/.test(t.id)) TPL.push({ id: t.id, own: 1, g: "Yours", n: String(t.n), d: "", icon: "template", title: String(t.n), html: App.clean(String(t.html), true) }); });
  }
  function keepTemplate() {
    if (!App.cur || App.cur.kind) return; save(); var L = jget(OWN, []), c = el("div"); if (!Array.isArray(L)) L = []; if (L.length >= 30) return toast("You have 30 templates. Remove one first."); c.innerHTML = serialize();
    $$("[data-board]", c).forEach(function (x) { x.setAttribute("data-board", "NEW"); }); $$("[data-checked]", c).forEach(function (x) { x.setAttribute("data-checked", "false"); x.removeAttribute("data-due"); }); $$('.emb[data-kind="file"]', c).forEach(function (x) { x.remove(); });
    var t: any = { id: "own-" + uid(), n: App.cur.title.trim() || "Untitled", html: c.innerHTML || "<p><br></p>" }; if (t.html.length > 4e5) return toast("That note is too big for a template.");
    if (!jset(OWN, L.concat(t))) return toast("Spacebar is out of room."); readTemplates(); toast("Saved as template");
  }
  function dropTemplates(at: { focus: () => void }) { App.menuAt(at, TPL.filter(function (t) { return t.own; }).map(function (t) { return ["trash", t.n, function () { var was = jget(OWN, []); jset(OWN, was.filter(function (x: Note) { return x.id !== t.id; })); readTemplates(); toast("Template removed", "Undo", function () { jset(OWN, was); readTemplates(); }); }]; })); }
  addEventListener("storage", function (e) { if (e.key === OWN || e.key === null) readTemplates(); }); addEventListener("hub-first", readTemplates); readTemplates();
  function newNote(tplId: string | null | undefined, opt?: NewNoteOpt | undefined) {
    opt = opt || {};
    var t = TPL.filter(function (x) { return x.id === tplId; })[0] || TPL[0], now = Date.now();
    var sj = opt.subject != null ? opt.subject : "";
    var fid = spot((opt.folder != null ? opt.folder : U.cwd));
    if (!HubGuest.room("notes")) return null;
    if (t.id === "lesson") { LessonStudio.start({ folder: fid, title: opt.title, side: opt.side }); return null; }
    var html = (opt.html != null ? opt.html : t.html).replace(/data-board="NEW"/g, function () { return 'data-board="' + uid() + '"'; });
    var n = { id: uid(), title: opt.title != null ? opt.title : (t.title || ""), html: html, subject: sj, folder: fid, tags: [], pinned: false, created: now, updated: now, trashed: 0 } as Note;
    if (opt.name != null) { n.title = opt.name; if (t.id === "blank" || t.own || (t.g !== "Start")) { if (t.title && opt.html == null && !/^\s*<h1\b/i.test(html)) n.html = "<h1>" + App.esc(t.title) + "</h1>" + html; n.free = 1; } }
    if (t.id === "canvas") n.kind = "canvas"; if (t.id === "tasks" || t.id === "sheet") n.kind = t.id;
    if (opt.board && n.kind === "canvas") { var bd = uid(); n.boards = {}; n.boards[bd] = opt.board; n.html = '<div class="emb" data-kind="board" data-board="' + bd + '"></div>'; }
    if (t.id === "deck") { var lk = jget("hub-present", {} as { tpl?: string; dark?: string }) || {}; n.kind = "deck"; if (!jset(DPFX + n.id, opt.deck || HubDeck.fresh(lk.tpl, lk.dark))) { toast("Spacebar is out of room. Use fewer or smaller pictures."); return null; } }
    if (opt.quiet) { App.N[n.id] = n; persist(n); renderSide(); return n; }
    if (fid) U.open[fid] = true;
    U.folder = "all"; qEl.value = "";
    App.N[n.id] = n; persist(n); if (opt.side) { App.addPane(n.id, opt.side, true); renderSide(); return n; }
    openNote(n.id, true);
    if (small()) app.classList.remove("side-open");
    return n;
  }
  var copyId = "";
  /* the note of a lesson that is already in the store */
  function makeNote(id: string, x: { title: string; html: string }, o: { folder: string ; side?: boolean; edit?: boolean }) { var now = Date.now(); App.N[id] = { id: id, kind: "lesson", title: x.title, html: x.html, subject: "", folder: spot((o.folder != null ? o.folder : U.cwd)), tags: [], pinned: false, created: now, updated: now, trashed: 0 }; persist(App.N[id]); U.folder = "all"; qEl.value = ""; if (o.side) { App.addPane(id, o.side, o.edit); renderSide(); return App.N[id]; } openNote(id, true, { edit: o.edit }); if (small()) app.classList.remove("side-open"); return App.N[id]; }
  /* is this note (also) in a panel of the split view? An empty one there is about to be written in */
  function beside(id: string) { return !!App.PANE || App.panes().some(function (p) { return p.t === "note" && p.id === id; }); }
  function leaveCurrent() {
    if (!App.cur) return;
    closeDeck(); save(); App.titleKept();
    if (isBlank(App.cur) && App.N[App.cur.id] && !beside(App.cur.id)) dropNote(App.cur.id);
  }
  /* each project comes back at what was open in it */
  function lastIn(sel: any) { if (!U.last || typeof U.last !== "object") U.last = {}; var was = U.last; U.last = {}; Object.keys(was).forEach(function (k) { if (k === "home" || folderById(k)) U.last[k] = was[k]; }); U.last[root() || "home"] = sel; }
  function openProject(id: string | undefined) {
    toProject(id!); U.folder = "all"; saveU(); var s = String((U.last || {})[id || "home"] || ""), n = App.N[s];
    if (n && !n.trashed && here(n)) return openNote(s);
    if (s.indexOf("file:") === 0) { U.sel = s; if (App.filesReady) { var m = App.FILES[s.slice(5)] as Note; if (m && !m.trashed && here(m)) return openFile(m.id); } else if (!filtered().length) { showBlank(); U.sel = s; return; } }
    pickNext();
  }
  function openNote(id: any, fresh?: string | boolean, opt?: { task?: string; edit?: boolean; at?: string; slide?: number }) {
    App.sugClose(); App.closeSteps(); App.manyEnd(); App.lastSpot = null; if (!App.cur || App.cur.id !== id) { App.DOM.u = []; App.DOM.r = []; App.DOM.now = null; App.DOM.busy = false; } if (App.IMG) App.IMG.pick(null); if (App.TBL) App.TBL.clear();
    if (App.tileShow && (!App.cur || App.cur.id !== id)) App.tileShow("note"); if (App.cur && App.cur.id !== id) leaveCurrent();
    var n = App.N[id as string]; if (!n) return showBlank();
    if (App.PANE && id !== App.PANE) { App.PANE = id; try { (parent as any).StudyHubNotes.paneTo(window, id); } catch (x) {} }
    App.cur = n; U.sel = id; if (!n.trashed) { toProject(projOf(n.folder)); lastIn(id); } saveU(); App.dirty = false; App.firstEdit = true;
    $("#blank").hidden = true; app.classList.remove("no-note");
    teardownEmbeds(); closeViewer(); App.boardsDirty = false;
    U.cwd = spot(n.folder); folderPath(n.folder).forEach(function (f) { U.open[f.id] = true; }); addRecent("note:" + id);
    App.closeFind(); App.closePops();
    titleEl.value = n.title; App.ownTop(n);
    var fr = App.ed.cloneNode(false); (App.ed as HTMLElement).replaceWith(fr); App.ed = fr as HTMLElement; if (SPELL) SPELL.at(App.ed); /* a fresh editor: the undo history starts with this note */
    (App.ed as HTMLElement).innerHTML = clean(n.html, true) || "<p><br></p>";
    HubMath.close(); HubMath.drawAll(App.ed as HTMLElement, !n.trashed); if (!isCanvas(n)) hydrateEmbeds(); watchEmbeds(); code.clear(); if (App.IMG) { App.IMG.refresh(); App.TBL!.refresh(); }
    $$("[data-font]", App.ed as ParentNode).forEach(function (x) { App.loadFont(App.fontOf(x.getAttribute("data-font")!)); });
    (App.ed as HTMLElement).contentEditable = n.trashed ? "false" : "true";
    titleEl.readOnly = !!n.trashed;
    App.applyEdPrefs();
    App.paintMeta(); App.paintCrumb(); App.paintEmpty(); App.paintFoot(); App.renderOutline(); renderSide(); paintStatus();
    App.titleKept(n); App.paintBacks(); App.paintDue(); App.paintCards(); App.paintCites();
    scroller.scrollTop = 0;
    if (isDeck()) openDeck(fresh, opt && opt.slide); else if (isCanvas()) openCanvas(); else if (isLesson()) openLesson(opt); else if (isTasks()) openTasks(fresh, opt && opt.task); else if (App.isSheet()) App.openSheet(fresh as boolean, opt); else if (fresh) App.placeCaret(App.ed as HTMLElement, true);
    App.liveRoom(); if (App.AI.note !== id) { if (App.AI.ctrl) App.AI.ctrl.abort(); App.AI.ctrl = null!; App.AI.busy = false; App.AI.msgs = []; App.AI.histId = null; App.AI.note = id; App.renderChat(); }
    if (U.ai) App.paintScope(); if (window.HubPhone && HubPhone.on() && !HubPresent.on()) HubPhone.state();
  }
  /* ================================================================ a presentation: a note whose page is the slide editor (deck.ts). The slides are kept beside it, and their words in its html */
  function isDeck(n?: Note) { n = n || App.cur; return !!n && (n.kind) === "deck" && !n.trashed; }
  /* a canvas and a lesson take the whole page too, in the same place */
  function isCanvas(n?: Note) { n = n || App.cur; return !!n && n.kind === "canvas" && !n.trashed; }
  function isLesson(n?: Note) { n = n || App.cur; return !!n && n.kind === "lesson" && !n.trashed; }
  var cvInst: any = null;
  function closeDeck() {
    if (!app.classList.contains("deck-mode")) return; App.boardAi(false); if (cvInst) { cvInst.destroy(); cvInst = null; } if (tkInst) { tkInst.destroy(); tkInst = null!; } tkAsk++; App.closeSheet(); LessonStudio.close();
    if (app.classList.contains("cv-mode") || app.classList.contains("ls-mode") || app.classList.contains("tk-mode") || app.classList.contains("sx-mode")) app.classList.remove("cv-mode", "ls-mode", "tk-mode", "sx-mode"); else HubDeck.leave();
    app.classList.remove("deck-mode"); $$("#deck>:not(.ls-room)").forEach(function (x) { x.remove(); }); $("#deck").hidden = true;
  }
  App.stage = stage; App.isSheet = function (n?: Note) { n = n || App.cur; return !!n && n.kind === "sheet" && !n.trashed; }; /* the page for it: sheet-page.ts */
  function stage(mode: string) { var box = $("#deck"); closeAsides(); app.classList.add("deck-mode", mode); box.hidden = false; return box; }
  function openCanvas() {
    var n: AiBox = App.cur as AiBox, b = boardId(n), host = el("div", "cv-host"); stage("cv-mode").appendChild(host); n.boards = n.boards || {};
    cvInst = NoteCanvas.mount(host, (n.boards[b] || null), { title: n.title, toast: toast, onDeck: deckOf, ai: App.askDiagram, askAi: App.boxAsk, onPick: App.boxPick, spell: (SPELL && SPELL.box)!,
      onTitle: function (v: any) { titleEl.value = v; titleEl.dispatchEvent(new Event("input")); }, onChange: function (d: any) { if (App.cur !== App.N[n.id]) return; App.cur.boards = App.cur.boards || {}; App.cur.boards[b] = d; App.boardsDirty = true; onEdit(); } });
    cvInst.focus();
  }
  /* a canvas as slides: a presentation of its own beside it, the canvas stays */
  function deckOf(doc: CanvasDoc, name: string) {
    var n = App.cur, J: DeckOfData; if (!n || !HubGuest.room("notes")) return; if (!doc || !(doc.items || []).some(function (it) { return !it.hidden; })) return toast("Draw something on the canvas first."); J = App.busy("Making the slides"); save();
    HubDeck.fromBoard(doc, { title: String(name || "").trim(), tpl: (jget("hub-present", {} as { tpl?: any }) || {}).tpl }).then(function (d) {
      if (!d) return J.fail("Draw something on the canvas first."); if (App.cur !== n && (!App.cur || App.cur.id !== n.id)) return J.done(); var m = newNote("deck", { deck: d, html: clean(HubDeck.kept(d as any), true), title: String(name || n.title || "").trim(), folder: n.folder }); if (!m) return (J.done)();
      J.done("Made " + d.pages.length + (d.pages.length === 1 ? " slide" : " slides"), "Back to the canvas", function () { if (App.N[n.id]) openNote(n.id); });
    }).catch(function (e) { console.error(e); (J.fail)("The slides couldn\u2019t be made."); });
  }
  App.deckOf = deckOf; App.deckHere = function () { if (cvInst) deckOf(cvInst.doc(), App.cur.title); };
  /* tasks: the board is in TaskStore, the page for it comes when one is opened (features/tasks) */
  function isTasks(n?: Note) { n = n || App.cur; return !!n && n.kind === "tasks" && !n.trashed; }
  App.isTasks = isTasks; App.keepTasks = keepTasks; App.tasksGo = function (id: string | null) { if (tkInst) tkInst.show(id!); }; App.tasksOn = function () { return tkInst && tkInst.open(); }; App.tasksMenu = function (at: HTMLElement) { return tkInst && tkInst.menu(at); }; App.canvasNow = function () { return cvInst; }; App.tasksName = function (t: string) { if (tkInst) tkInst.name(t as any); };
  var tkInst: TkInstState = null!, tkAsk = 0, tkGot: Promise<unknown> = null!;
  function tasksPage() { return tkGot = tkGot || new Promise<void>(function (ok, no) { var l = document.createElement("link"), s = document.createElement("script"), n = 2, one = function () { if (!--n) ok(); }, bad = function (e: any) { tkGot = null!; l.remove(); s.remove(); no(e); }; l.rel = "stylesheet"; l.href = "/features/tasks/tasks.css"; l.onload = one; s.src = "/features/tasks/tasks.js"; s.onload = one; l.onerror = s.onerror = bad; document.head.append(l, s); }); }
  function openTasks(fresh?: string | boolean | undefined, task?: string | undefined) {
    var n = App.cur, box = stage("tk-mode"), my = ++tkAsk, wait = HubStates.skeleton("page"); wait.classList.add("pad", "late"); box.appendChild(wait);
    Promise.all([TaskStore.open({ id: n.id }, fresh ? TaskStore.fresh() : undefined), tasksPage()]).then(function (r) {
      if (my !== tkAsk) return r[0].close(); wait.remove(); var id = n.id;
      tkInst = TaskPage.mount(box, { board: r[0], title: n.title, task: task, onTitle: function (v) { titleEl.value = v; titleEl.dispatchEvent(new Event("input")); }, onHtml: function (h: string) { keepTasks(id, h); }, invite: function () { var sp = App.spaceOf(App.cur); if (sp) App.shareProject(root()); else App.shareNote(); }, signIn: function () { StudyHubSync.signIn(); }, link: function (t) { return location.origin + "/notes?note=" + id + "&task=" + t; } });
      if (fresh && !small()) tkInst.focus();
    }).catch(function () { if (my === tkAsk) box.replaceChildren(HubStates.empty({ art: "away", title: "These tasks aren\u2019t here yet", text: "Check your connection.", go: ["Try again", function () { if (App.cur === n) { closeDeck(); openTasks(); } }] })); });
  }
  /* the note keeps the names of the tasks, for the list and for search */
  function keepTasks(id: string, h: string) { var n = App.N[id]; if (!n || n.html === h) return; n.html = h; n.updated = Date.now(); persist(n); if (App.cur && App.cur.id === id) { App.cur = n; (App.ed as HTMLElement).innerHTML = clean(h, true) || "<p><br></p>"; } sideSoon(); }
  function openLesson(o: { task?: string; edit?: boolean; at?: string } | undefined) { LessonStudio.open(App.cur, stage("ls-mode"), o); }
  /* the lesson changed: its note keeps the title and the words, for the list and for search */
  function keepLesson(id: string, x: Note) { var n = App.N[id]; if (!n || (n.title === x.title && n.html === x.html)) return; n.title = x.title; n.html = x.html; n.updated = Date.now(); persist(n); if (App.cur && App.cur.id === id) { titleEl.value = n.title; (App.ed as HTMLElement).innerHTML = clean(n.html, true) || "<p><br></p>"; App.paintCrumb(); } sideSoon(); }
  function openDeck(fresh?: string | boolean | undefined, at?: any) {
    var n: CanvasItem = App.cur as CanvasItem, d: OptDeck | null = jget(DPFX + n.id, null), box = $("#deck"); closeAsides(); app.classList.add("deck-mode"); box.hidden = false; $$("#deck>:not(.ls-room)").forEach(function (x) { x.remove(); });
    if (!d) { if (n.html) { box.appendChild(HubStates.empty({ art: "away", title: "These slides aren\u2019t here yet", text: "They come from your account by themselves.", go: ["Try again", function () { StudyHubSync.pull().then(function () { if ((App.cur) === n) openDeck(); }); }] })); return; } d = HubDeck.fresh(); jset(DPFX + n.id, d); }
    App.pagesOf(n, at || 0, { host: box, name: n.title, fresh: fresh, rename: function (v: any) { titleEl.value = v; titleEl.dispatchEvent(new Event("input")); } });
  }
  function closeAsides() { App.closeFind(); App.hideBubble(); }
  function keepDeck(n: CanvasItem, d: KeepDeckData) {
    n = App.N[n.id] as CanvasItem; if (!n) return; App.keepPages(n, d as any); n.html = clean(HubDeck.kept(d as any), true); n.updated = Date.now(); persist(n);
    if (App.cur && App.cur.id === n.id) { (App.ed as HTMLElement).innerHTML = n.html || "<p><br></p>"; paintStatus(); } sideSoon();
  }
  var sideSoon = debounce(function () { renderSide(); }, 500);
  /* the account's notes hadn't been here yet when the page opened: now they have, or they couldn't be read */
  App.wantLater = "";
  addEventListener("hub-first", function () {
    if (App.cur || $("#blank").hidden) return renderSide();
    /* a file was asked for: it opens once the files are read (start.ts), and when it isn't among them the page stays empty */
    if (String(U.sel || "").indexOf("file:") === 0) {
      // The list can be ready while the selected passage is still being
      // validated. Closing the blank view here would cancel that navigation.
      var file = App.FILES[String(U.sel).slice(5)];
      return App.filesReady && (!file || file.trashed) ? showBlank() : renderSide();
    }
    if (StudyHubSync.first()) return showBlank();
    var id = App.wantLater, n = App.N[id] || (id ? null : filtered()[0]); App.wantLater = "";
    if (n) { if (!id) return openNote(n.id); history.replaceState(null, "", location.pathname); return App.openAt(n.id, App.spotAsked); }
    if (id) noteGone(); else showBlank();
  });
  /* someone followed a link to a note this account doesn't have */
  App.noteGone = noteGone;
  function noteGone() {
    history.replaceState(null, "", location.pathname); showBlank();
    $("#blank").replaceChildren(HubStates.empty({ art: "gone", title: "This note isn\u2019t here", text: "It was deleted, or it is in another account.", go: ["All notes", function () { var f = filtered()[0]; if (f) openNote(f.id); else showBlank(); }] }));
  }
  function showBlank() {
    if (App.cur) leaveCurrent();
    teardownEmbeds(); closeViewer();
    App.cur = null; U.sel = null; saveU(); App.liveRoom();
    var b = $("#blank"); b.hidden = false; app.classList.add("no-note");
    var any = Object.keys(App.N).some(function (k) { return !App.N[k].trashed && here(App.N[k]); }), first = StudyHubSync.first();
    b.toggleAttribute("aria-busy", first === "wait" && (!any || !!App.wantLater));
    if (first && (!any || App.wantLater)) {
      if (first === "wait") HubStates.wait(b, "page").classList.add("pad"); else b.replaceChildren(HubStates.problem(null, StudyHubSync.again));
      renderSide(); App.paintCrumb(); return;
    }
    var tile = function (t: (typeof TPL)[number], big?: boolean) { return '<button type="button" class="tpl' + (big ? " big" : "") + '" data-tpl="' + esc(t.id) + '"' + (t.d ? ' data-tip="' + esc(t.d) + '"' : "") + ">" + ic(t.icon) + "<b>" + esc(t.n) + "</b></button>"; };
    /* the kinds of page on top, then what the person made, then the rest by what it is for */
    b.innerHTML = '<div class="blank-in"><h2>Choose a template</h2><div class="tpl-main">' + TPL.filter(function (t) { return t.g === "Start"; }).map(function (t) { return tile(t, true); }).join("") + "</div>" +
      ["Yours", "Class", "Study methods", "Plan"].map(function (g) { var L = TPL.filter(function (t) { return t.g === g; }); return L.length ? '<section class="tpl-g"><h3>' + g + '</h3><div class="tpl-grid">' + L.map(function (t) { return tile(t); }).join("") + "</div></section>" : ""; }).join("") + "</div>";
    b.scrollTop = 0;
    renderSide(); App.paintCrumb();
  }
  $("#blank").addEventListener("click", function (e) { var t = (e.target as HTMLElement).closest("[data-tpl]"); if (t) App.nameNew(t.getAttribute("data-tpl")); });

  function serialize() { return bare(App.ed.cloneNode(true) as HTMLElement); }
  /* a copy of the note (or part of it) as it is saved: none of the editor's own bits */
  function bare(c: HTMLElement) {
    $$("li[aria-expanded]", c).forEach(function (x) { x.removeAttribute("aria-expanded"); }); $$("[data-when]", c).forEach(function (x) { x.removeAttribute("data-when"); x.classList.remove("late"); if (!x.className) x.removeAttribute("class"); });
    $$(".ai-sug", c).forEach(function (x) { x.remove(); }); $$(".ai-old,.ai-dim", c).forEach(function (x) { x.classList.remove("ai-old", "ai-dim"); if (!x.className) x.removeAttribute("class"); });
    $$(".sel", c).forEach(function (x) { x.classList.remove("sel"); if (!x.className) x.removeAttribute("class"); });
    $$(".cur", c).forEach(function (x) { x.classList.remove("cur"); if (!x.className) x.removeAttribute("class"); });
    $$(".emb", c).forEach(function (x) { x.innerHTML = ""; x.removeAttribute("contenteditable"); x.classList.remove("full", "on", "picked", "emb-img"); if (!x.className) x.className = "emb"; });
    $$("[data-ph]", c).forEach(function (x) { x.removeAttribute("data-ph"); x.classList.remove("ph"); if (!x.className) x.removeAttribute("class"); });
    $$("colgroup", c).forEach(function (x) { x.remove(); }); $$(".nt-sel,.ni-out", c).forEach(function (x) { x.classList.remove("nt-sel", "ni-out"); if (!x.className) x.removeAttribute("class"); });
    $$(".pics", c).forEach(function (x) { x.removeAttribute("contenteditable"); x.removeAttribute("style"); ([] as HTMLElement[]).forEach.call(x.children, function (y) { y.style.removeProperty("--ar"); if (!y.getAttribute("style")) y.removeAttribute("style"); }); });
    $$("a[contenteditable],ul[contenteditable]", c).forEach(function (x) { x.removeAttribute("contenteditable"); });
    $$(".cols[style]", c).forEach(function (x) { x.removeAttribute("style"); });
    HubMath.undraw(c); $$("pre[style]", c).forEach(function (x) { x.removeAttribute("style"); }); /* the space a code block keeps for its output */
    var h = c.innerHTML.replace(/\u200b/g, "");
    if (/^(<p>(<br>)?<\/p>|<br>)?$/.test(h.trim())) h = "";
    return h;
  }
  function save() {
    if (!App.cur || !App.dirty) return;
    var html = serialize(), title = titleEl.value.replace(/\s+/g, " ").trim();
    if (html !== App.cur.html || title !== App.cur.title || App.boardsDirty) {
      App.boardsDirty = false;
      if (App.firstEdit) { App.snapshot(App.cur, true); App.firstEdit = false; }
      App.cur.html = html; App.cur.title = title; App.cur.updated = Date.now();
      persist(App.cur); if (window.HubLive) HubLive.wrote(); App.snapshot(App.cur, false); if (App.SHARED && App.SHARED[App.cur.id]) App.shareSoon();
    }
    App.dirty = false; paintStatus();
    renderSide(); App.paintMeta();
  }
  var saveSoon = debounce(save, 600);
  /* tables and pictures have their own tools (note-table.ts, note-image.ts); they change the note through change(), so each step can be undone */
  App.IMG = null; App.TBL = null; App.COL = null; App.EQ = null; var LISTS = App.LISTS = NoteLists.attach(function () { return App.ed; });
  setTimeout(function () {
    var base = { ed: function () { return App.ed; }, paper: $("#paper"), scroller: scroller, esc: esc, toast: toast, change: App.change, before: serialize, done: App.done, bare: bare, lists: LISTS, locked: function () { return !App.cur || !!App.cur.trashed; } };
    App.IMG = NoteImage.attach(Object.assign({}, base, { align: App.imgAlign, setAlign: App.setImgAlign, wrap: App.setImgWrap, width: App.imgWidth, blob: function (id: string | null) { return fileGet(id).then(function (r: Response) { return r && r.blob; }); }, cropped: App.imgCropped, open: openFile, onPick: function (im: any) { App.selImg = im; setTimeout(App.paintImgTools, 0); } }));
    App.TBL = NoteTable.attach(Object.assign({}, base, { cell: function () { var r = App.rangeIn(); return r ? App.cellOf(r.startContainer) : null; }, caret: App.placeCaret, asSheet: App.PANE ? null : function (h: number) { App.tableAsSheet(h); }, bar: App.tableBar, closeBar: App.barOff, hush: App.hideBubble, pop: function (a: { focus?: (() => void); getBoundingClientRect?: (() => any) } | HTMLElement | DOMRect, n: HTMLDivElement, k: any) { App.popAt(a, n, { keep: k }); }, menu: function (a: Anchor | EventTarget | null, i: MenuItem[], k: any) { App.menuAt(a, i, { keep: k }); } }) as any);
    App.COL = NoteCols.attach(Object.assign({}, base, { block: function (c: ParentNode | null) { var r = App.rangeIn(), n = r && App.nodeEl(r.startContainer); while (n && n.parentNode !== c) n = n === App.ed ? null : n.parentNode; return n; } })); NoteCols.watch(paper);
    App.EQ = NoteEq.attach(Object.assign({}, base, { edit: function (m: HTMLElement | null) { App.editMath(m!); }, steps: function (m: HTMLElement) { App.openSteps(App.topBlock(m) as HTMLElement, m.getAttribute("data-tex")); }, caret: App.placeCaret }));
    App.IMG!.refresh(); App.TBL.refresh();
  }, 0);
  /* code blocks: a bar with Run on each one, output underneath (coderun.ts) */
  var code = App.code = HubCode.attach({ ed: function () { return App.ed; }, paper: $("#paper"), toast: toast, onLang: function () { onEdit(); }, onDelete: function (pre) { App.dropCode(pre); } });
  function onEdit() { if (!App.cur || App.cur.trashed) return; App.typedStep(); App.liftLists(); App.liftImages(); App.citeLater(); App.dirty = true; paintStatus(); saveSoon(); App.paintEmpty(); App.paintFootSoon(); App.outlineSoon(); }
  /* written only when it changes: on every key, the browser worked out the looks of the whole sidebar again (the :has() rules), and typing lagged */
  var said = "";
  function paintStatus() { var s = $("#status"), now = !App.cur ? "none" : App.dirty ? "dirty" : "saved"; if (now === said) return; said = now; s.classList.toggle("dirty", App.dirty); s.querySelector("span").textContent = !App.cur ? "" : App.dirty ? "Saving…" : "Saved"; s.hidden = !App.cur; }
  function trashNote(id: string) {
    var n: AiBox = App.N[id] as AiBox; if (!n) return;
    if (App.cur && App.cur.id === id) save();
    if (isBlank(n)) { dropNote(id); if (App.cur && App.cur.id === id) { App.cur = null; pickNext(); } renderSide(); return; }
    n.trashed = Date.now(); persist(n);
    if (App.cur && App.cur.id === id) { App.cur = null; pickNext(); }
    renderSide();
    toast("Moved to trash", "Undo", function () { n.trashed = 0; persist(n); renderSide(); openNote(id); });
  }
  function purgeNote(id: string, btn: any) {
    var n = App.N[id]; if (!n) return; delete App.N[id]; if (App.cur && App.cur.id === id) { App.cur = null; pickNext(); } renderSide();
    forever("Deleted for good", function () { App.N[id] = n; renderSide(); }, function () { App.N[id] = n; dropNote(id); renderSide(); });
  }
  function pickNext() { var f = filtered()[0]; if (f) openNote(f.id); else showBlank(); }
  App.sideSoon = sideSoon;
  function duplicate() {
    if (!App.cur || !HubGuest.room("notes")) return; save();
    if (App.cur.kind === "lesson") { var was = App.cur; return LessonStore.copy(App.cur.id, copyId = uid()).then(function (r) { var L = JSON.parse(JSON.stringify(r.lesson)); L.title += " (copy)"; return LessonStore.put(copyId, L); }).then(function () { makeNote(copyId, { title: (was.title || "Untitled") + " (copy)", html: was.html }, { folder: was.folder }); toast("Duplicated"); }, function () { toast("This lesson isn\u2019t on this device yet."); }); }
    var n = JSON.parse(JSON.stringify(App.cur)); n.id = uid(); n.title = (App.cur.title || "Untitled") + " (copy)"; n.created = n.updated = Date.now(); n.pinned = false; HubDeck.flush();
    var dk = LS.getItem(DPFX + App.cur.id); if (dk) LS.setItem(DPFX + n.id, dk);
    App.N[n.id] = n; if (n.kind === "tasks") { var src = App.cur.id; return TaskStore.copy(src, n.id).then(function () { persist(n); openNote(n.id); toast("Duplicated"); }, function () { delete App.N[n.id]; toast("These tasks aren\u2019t on this device yet."); }); }
    if (n.kind === "sheet") { var from = App.cur.id; return SheetStore.copy(from, n.id).then(function () { persist(n); openNote(n.id); toast("Duplicated"); }, function () { delete App.N[n.id]; toast("This spreadsheet isn\u2019t on this device yet."); }); }
    persist(n); openNote(n.id); toast("Duplicated");
  }
});
