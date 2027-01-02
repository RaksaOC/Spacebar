/* What the search on Home looks through: every project, with its notes, folders and files. projects.ts shows what was found.
   The words come from what this browser has (shared/core/workspace-read.ts), and how they are compared is the same as in Studio (workspace-search.ts). The parts that
   know tasks, spreadsheets and lessons are brought in when the search is opened and there is one to read; none of them opens it or asks the account for it.
   HomeFind.make({ all, folders, groups, files, need }) -> { find, from, stop, clear, changed, ready, place, ok, lost } */
import type { Folder, Note } from "@/models/note.ts";
import type { FileMeta, LocalFile } from "@/models/file.ts";
import type { ProjectCard } from "@/view-models/orbit.ts";
import type { WorkspaceDoc, WorkspaceFrom, WorkspaceKind } from "@/view-models/workspace-search.ts";

export interface HomeFindOptions { all: () => ProjectCard[]; folders: () => Folder[]; groups: () => { id: string; n: string }[]; files: () => FileMeta[]; need: (list: string[]) => Promise<unknown> }

(function () {
  "use strict";
  var LS = window.localStorage, PFX = "hub-note-", DPFX = "hub-deck-", TASKS = ["/features/tasks/task-store.js"], SHEET = ["/features/sheet/sheet-store.js"], LESSON = ["/features/lessons/lesson-format.js", "/features/lessons/lesson-store.js"];
  function make(o: HomeFindOptions) {
    /* names: of the files, by their id. Made once, as a note asks for each of its own. olds: those another tab has changed since */
    var olds = "", docs: WorkspaceDoc[] | null = null, spot: (folder: string) => { project: string; where: string } = null!, may: Record<string, 1> = {}, names: Map<string, string> | null = null, from: WorkspaceFrom = {
      deck: function (id) { return JSON.parse(LS.getItem(DPFX + id)!); }, tasks: function (id) { return o.need(TASKS).then(function () { return TaskStore.local(id); }); }, sheet: function (id) { return o.need(SHEET).then(function () { return SheetStore.core(); }).then(function () { return SheetStore.local(id); }); },
      sheets: function (ids, fn, ms) { return o.need(SHEET).then(function () { return SheetStore.core(); }).then(function () { return SheetStore.still(ids, fn, ms); }); },
      lesson: function (id) { return o.need(LESSON).then(function () { return LessonStore.local(id); }).then(function (L) { return L && LessonFormat.render(L).main; }); }, file: function (id) { if (!names) { names = new Map(); o.files().forEach(function (f) { if (!f.trashed) names!.set(f.id, f.name); }); } return !HubFiles.old(id) && names.get(id) || ""; }
    };
    function list() {
      if (docs) return docs; docs = []; may = {}; var F = o.folders(), by: Record<string, Folder> = {}, put = function (d: WorkspaceDoc) { may[d.kind + ":" + d.id] = 1; docs!.push(d); }; F.forEach(function (f) { by[f.id] = f; });
      var path = function (id: string | null | undefined) { var out: string[] = [], f = by[id as string], n = 0; while (f && !f.p && n++ < 50) { out.unshift(f.n); f = by[f.parent as string]; } return out; }, top = function (id: string | null | undefined) { var f = by[id as string], n = 0; while (f && f.parent && by[f.parent] && n++ < 50) f = by[f.parent]; return f && f.p ? f.id : ""; };
      var P = o.all(), name: Record<string, string> = {}, bare = function (kind: WorkspaceKind, id: string, title: string, project: string, where: string, updated: number) { put({ kind: kind, id: id, title: title, project: project, where: where, names: kind === "project" ? "" : where, tags: "", updated: updated, v: title }); }; P.forEach(function (p) { name[p.id] = p.n; bare("project", p.id, p.n, p.id, "", p.t); });
      spot = function (folder) { var p = top(folder); return { project: p, where: [name[p]].concat(path(folder)).join(" / ") }; };
      P.forEach(function (p) { p.notes.forEach(function (n: Note) { var at = [p.n].concat(path(n.folder)).join(" / "); put(WorkspaceRead.doc(n, from, { project: p.id, where: at, names: at })); }); });
      o.groups().forEach(function (g) { bare("group", g.id, g.n, "", "", 0); }); F.forEach(function (f) { var p = top(f.id); if (!f.p) bare("folder", f.id, f.n, p, [name[p]].concat(path(f.parent)).join(" / "), 0); });
      o.files().forEach(function (f) { var at = spot(f.folder); if (!f.att && !f.trashed) bare("file", f.id, f.name, at.project, at.where, +f.updated! || 0); }); return docs;
    }
    /* whose it is: a task, a page and a highlight belong to their note */
    function own(id: string, kind: WorkspaceKind) { return /^(file|folder|project|group)$/.test(kind) ? kind : ""; }
    function has(id: string, kind: WorkspaceKind) { list(); return own(id, kind) ? !!may[kind + ":" + id] : ["note", "lesson", "tasks", "sheet", "slides", "canvas"].some(function (k) { return may[k + ":" + id]; }) && !!LS.getItem(PFX + id); }
    var ix = WorkspaceSearch.make({ list: list, ok: function (id, kind) { return has(id, kind) && !(kind === "file" && HubFiles.old(id)); }, file: from.file });
    return {
      find: function (v: string, fn: Parameters<typeof ix.find>[1]) { var o = HubFiles.olds(); if (o !== olds) { olds = o; if (o) ix.refresh(); } ix.find(v, fn); }, stop: ix.stop,
      /** Where the words come from, for the AI (ask-all.ts): it gets no others. */
      from: from,
      /** Someone else is signed in now, or nobody: nothing that was read stays. */
      clear: function () { docs = names = null; may = {}; ix.clear(); },
      /** Something was edited, moved or deleted, here or elsewhere. */
      changed: function () { docs = names = null; ix.refresh(); },
      /** The search was opened: what reads the kinds there are is brought in before anything is typed. */
      ready: function () { var K: Record<string, 1> = {}; list().forEach(function (d) { K[d.kind] = 1; }); [[K.tasks, TASKS], [K.sheet, SHEET], [K.lesson, LESSON]].forEach(function (x) { if (x[0]) o.need(x[1] as string[]).then(function () { return x[1] === SHEET ? SheetStore.core() : null; }).catch(function () { /* then the previews do */ }); }); },
      /** Where a file of this browser is now, for what was found in it (pdf-find.ts). Its record was just read, so this goes by that and not by the list, which can be older. */
      place: function (f: LocalFile) { list(); return spot(f.folder || ""); },
      /** Is it still there, and still mine to see? Asked at the moment it is opened. */
      ok: function (id: string, kind: WorkspaceKind) { if (own(id, kind)) { docs = null; return has(id, kind); } try { var n = JSON.parse(LS.getItem(PFX + id)!); return !!n && !n.trashed; } catch (e) { return false; } },
      /** How many notes are only in the account, because this browser has no room for them. */
      lost: function () { var n = 0; for (var i = 0; i < LS.length; i++) { var k = LS.key(i)!; if (k.indexOf(PFX) === 0 && !LS.getItem(k)) n++; } return n; }
    };
  }
  window.HomeFind = { make: make };
})();
