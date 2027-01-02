/* Where notes are kept (localStorage), and what the page remembers about itself: App.U */
import type { Note } from "@/models/note.ts";
import type { CanvasItem } from "@/models/canvas.ts";
import type { LessonChapter } from "@/models/lesson.ts";
import type { AiBox, PaneTab } from "@/view-models/notes-page.ts";

export interface StoreUser {
  folder: string;
  tag: string;
  sort: string;
  sel: any;
  side: boolean;
  wide: boolean;
  font: string;
  size: number;
  outline: boolean;
  ai: boolean;
  focus: boolean;
  split?: boolean;
  panes?: unknown[];
  hLine?: boolean;
  pairs?: boolean;
  selcopy?: boolean;
  open?: any;
  cwd?: string;
  proj?: string;
  last?: any;
  sideW?: number;
  aiW?: number;
  zoom?: number;
  recent?: string[];
  recentOpen?: boolean;
  aiView?: string;
  aiFloat?: unknown;
  ls?: number;
  lh?: number;
  spell?: string;
  gram?: boolean;
  deep?: boolean;
  sideTab?: string;
  pinH?: number;
  splitW?: number;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, DPFX = App.DPFX, HPFX = App.HPFX, LS = App.LS, PFX = App.PFX, UIK = App.UIK, app = App.app, jget = App.jget, jset = App.jset,
      textOf = App.textOf, toast = App.toast, uid = App.uid;
  /* for the other files */
  App.boardId = boardId; App.dropNote = dropNote; App.isBlank = isBlank; App.loadAll = loadAll; App.noteText = noteText; App.persist = persist; App.unsaved = unsaved; App.full = full;
  App.saveLayout = saveLayout; App.saveU = saveU; App.small = small; App.spellItems = spellItems; App.tidyNote = tidyNote; App.validNote = validNote;
  App.words = words;

  App.N = {};
  /* a canvas is a note whose one block is a board: search, links and agents see it as they see any note */
  function boardId(n: AiBox | null) { var m = /class="emb" data-kind="board" data-board="([\w-]+)"/.exec(n!.html as unknown as string); return m ? m[1] : ""; }
  function validNote(n: Note | null) { return n && typeof n === "object" && typeof n.id === "string"; }
  function tidyNote(n: Note | null) {
    n!.title = String(n!.title || ""); n!.html = String(n!.html || ""); n!.tags = Array.isArray(n!.tags) ? n!.tags : [];
    n!.created = +n!.created || Date.now(); n!.updated = +n!.updated || n!.created; n!.trashed = +n!.trashed || 0; n!.subject = n!.subject || ""; n!.folder = n!.folder || ""; return n;
  }
  /* the title of an older note stood in a box of its own above the page: now it is the page's first line, to centre, change or take away like any other, and the note's name is separate */
  App.ownTop = ownTop;
  function ownTop<T extends { title: string; html: string; free?: number; kind?: string }>(n: T): T {
    if (n.kind || n.free) return n; var t = n.title.trim(), m = /^\s*<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(n.html);
    if (t && !(m && textOf(m[1]).trim().toLowerCase() === t.toLowerCase())) n.html = "<h1>" + App.esc(t) + "</h1>" + n.html; n.free = 1; return n;
  }
  function loadAll() {
    App.N = {};
    for (var i = 0; i < LS.length; i++) {
      var k = LS.key(i);
      if (!k || k.indexOf(PFX) !== 0) continue;
      var n: any = jget(k, null);
      if (!validNote(n)) continue;
      tidyNote(n);
      if (n.kind === "canvas" && !boardId(n)) { var bk = uid(); n.boards = {}; n.boards[bk] = n.canvas || null; n.html = '<div class="emb" data-kind="board" data-board="' + bk + '"></div>'; delete n.canvas; }
      if (n.boards && typeof n.boards !== "object") n.boards = {};
      App.N[n.id] = n as Note;
    }
    /* trash keeps notes for 30 days */
    Object.keys(App.N).forEach(function (id) { if (App.N[id].trashed && Date.now() - App.N[id].trashed > 30 * 864e5) { dropNote(id); } });
  }
  function persist(n: LessonChapter | Note | CanvasItem | AiBox) {
    if (!jset(PFX + n.id, n)) { lost[n.id] = true; full(); return false; }
    delete lost[n.id]; return true;
  }
  var lost: Record<string, boolean> = {};
  function full() { toast("Spacebar is out of room. Delete some images or old notes, or download a backup."); }
  /* tries again what didn't fit, and says whether something still doesn't */
  function unsaved() { Object.keys(lost).forEach(function (id) { if (!App.N[id] || jset(PFX + id, App.N[id])) delete lost[id]; }); return !!Object.keys(lost).length || StudyHubSync.unsent(); }
  function dropNote(id: string) { LS.removeItem(PFX + id); LS.removeItem(HPFX + id); LS.removeItem(DPFX + id); LS.removeItem("hub-cards-" + id); if (App.N[id] && App.N[id].kind === "lesson") LessonStore.drop(id); if (App.N[id] && App.N[id].kind === "tasks") TaskStore.drop(id); if (App.N[id] && App.N[id].kind === "sheet") SheetStore.drop(id); delete App.N[id]; delete txtCache[id]; unsaved(); }
  var txtCache: Record<string, { u: any; h: number; t: string }> = {};
  function noteText(n: AiBox) { var c = txtCache[n.id]; if (c && c.u === n.updated && c.h === n.html.length) return c.t; var t = n.kind === "canvas" && n.boards && n.boards[boardId(n)] ? NoteCanvas.textOf(n.boards[boardId(n)]) : textOf(n.html as any); txtCache[n.id] = { u: n.updated, h: n.html.length, t: t }; return t; }
  function isBlank(n: AiBox) { if (n && n.kind === "canvas") { var b = (n.boards || {})[boardId(n)]; return !n.title!.trim() && !(b && b.items && b.items.length); } return n && n.kind !== "lesson" && !n.title!.trim() && !noteText(n) && !/<(img|table|hr)\b|class="emb"/i.test(n.html as unknown as string); }
  function words(t: string) { return (t.match(/\S+/g) || []).length; }

  /* ================================================================ ui state */
  var U: any = App.U = Object.assign({ folder: "all", tag: "", sort: "edited", sel: null, side: true, wide: false, font: "sans", size: 16.5, outline: false, ai: false, focus: false } as StoreUser, jget(UIK, {}));
  if (typeof U.size !== "number" || U.size < 6 || U.size > 144) U.size = 16.5;
  /* the split view belongs to the tab that last changed it: other tabs saving their own settings leave it alone */
  App.layoutMine = false; var LAYOUT = ["split", "panes", "splitW", "tiles", "away"];
  function saveLayout() { App.layoutMine = true; saveU(); }
  /* this page inside a panel of the split view shows one note, and leaves how the app is set up to the page around it */
  App.PANE = window.top !== window.self ? new URLSearchParams(location.search).get("pane") || "" : ""; var PANE_NEW = App.PANE_NEW = App.PANE && /[?&]fresh=1/.test(location.search); if (App.PANE) { app.classList.add("pane"); U.side = U.split = U.ai = false; U.panes = []; U.sel = null; }
  function saveU() { if (App.PANE || App.touring) return; var o: any = uiObj(); if (!App.layoutMine) { var old: any = jget(UIK, {}); LAYOUT.forEach(function (k) { o[k] = old[k]; }); } jset(UIK, o); }
  function uiObj() { return ({ folder: U.folder, sort: U.sort, sel: U.sel, side: U.side, wide: U.wide, hLine: U.hLine || undefined, pairs: U.pairs === false ? false : undefined, selcopy: U.selcopy || undefined, font: U.font, size: U.size, ai: U.ai, open: U.open, cwd: U.cwd, proj: U.proj, last: U.last, sideW: U.sideW, aiW: U.aiW,
    zoom: U.zoom, recent: U.recent, recentOpen: U.recentOpen, aiView: U.aiView, aiFloat: U.aiFloat, ls: U.ls, lh: U.lh, spell: U.spell, gram: U.gram, deep: U.deep === false ? false : undefined,
    split: U.split, sideTab: U.sideTab, pinH: U.pinH, splitW: U.splitW, tiles: U.tiles || undefined, aiMin: U.aiMin || undefined, away: U.away || undefined, panes: Array.isArray(U.panes) ? U.panes.map(function (p: any) { return { k: p.k, t: p.t, id: p.id, url: p.url, tabs: p.t === "web" && Array.isArray(p.tabs) && p.tabs.length > 1 ? p.tabs.map(function (x: PaneTab) { return { url: x.url, z: x.z }; }) : undefined, at: p.t === "web" && p.tabs && p.tabs.length > 1 ? p.at : undefined, c: p.c || undefined, p: p.p || undefined, m: p.m || undefined, z: p.z || undefined, h: p.h || undefined, text: p.t === "text" ? String(p.text || "").slice(0, 200000) : undefined, name: p.name || undefined, y: p.y || undefined }; }) : undefined }); }
  U.outline = false; if (U.folder !== "trash") U.folder = "all";
  App.cur = null; App.dirty = false; App.firstEdit = true;
  function small() { return matchMedia("(max-width:900px)").matches; }
  /* spelling and grammar (note-spell.ts). On from the start, except on a phone, where the keyboard has its own and the engine is 8 MB */
  var spellOn = App.spellOn = function (k) { return App.PANE ? false : k === "deep" ? U.deep !== false && !matchMedia("(pointer:coarse)").matches && !(navigator.connection && navigator.connection.saveData) : U[k] == null ? !matchMedia("(pointer:coarse)").matches && !(navigator.connection && navigator.connection.saveData) : !!(U as Record<string, any>)[k]; };
  var SPELL = App.SPELL = ((window.NoteSpell ? NoteSpell.mount({ ed: App.ed as HTMLElement, toast: toast, id: function () { return App.cur ? App.cur.id : ""; }, on: function () { return { sp: spellOn("spell"), gr: spellOn("gram"), deep: spellOn("deep") }; }, native: function () { return U.spell == null && !spellOn("spell"); }, replace: function (r, x) { App.stay(function () { App.replaceAt(r, x); }); }, menu: function (rect, items) { App.hideBubble(); var p = App.menuAt(rect, items), h = p && $(".mh", p); if (h && items[0] !== "Spelling") h.classList.add("say"); }, ai: function () { App.aiRun("fix", { part: false } as any); } }) : null) as any);
  function spellItems() {
    if (!SPELL || !SPELL.can) return []; var one = function (k: string, icon: string, name: string) { return [icon, name, function () { (U as Record<string, any>)[k] = !spellOn(k); saveU(); SPELL.set((U as Record<string, any>)[k]); return (U as Record<string, any>)[k]; }, "", spellOn(k)]; };
    return [one("spell", "spell", "Spelling"), one("gram", "edit", "Grammar")];
  }
});
