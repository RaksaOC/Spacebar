/* The list on the left works like the one in VS Code. One click picks and opens, Cmd/Ctrl+click adds, Shift+click takes everything in between.
   Keys, while the list has the focus: arrows (Shift: more at once), Home and End, Left and Right to close and open folders, Enter or F2 to rename,
   Space or Cmd+Down to open, Delete or Cmd+Backspace to the trash, Cmd+A, Cmd+C, Cmd+X, Cmd+V and Cmd+Z, Esc, and typing a name to go to it.
   Copy and cut use the clipboard of all of Spacebar (shared/core/clipboard.ts), so a paste works in any project, also after a reload or in another tab.
   sidebar.ts draws the list and draws it again after every change: what is picked is kept here by "kind:id" and put back on the new rows. */

import type { Note } from "@/models/note.ts";
import type { FileMeta } from "@/models/file.ts";
import type { CanvasDoc } from "@/models/canvas.ts";
import type { ClipItem } from "@/models/clip.ts";

interface Row { k: string; id: string }

NotesApp.part(function (App) {
  "use strict";
  var $$ = App.$$, U = App.U, toast = App.toast, plural = App.plural, persist = App.persist, small = App.small, tree = App.$("#tree"),
      renderSide = App.renderSide, folderById = App.folderById, folderPath = App.folderPath, MAC = App.MAC;
  App.moveNodes = moveNodes; App.pickedWith = pickedWith; App.undoable = undoable; App.copyNote = copyNote; App.clipKeys = clipKeys; App.canPaste = canPaste; App.pasteInto = pasteInto;

  var picked: string[] = [], anchor = "", at = "", inside = false, cutting: { id: string; list: Row[] } = { id: "", list: [] }, undos: (() => void)[] = [];
  function keyOf(r: Element) { return r.getAttribute("data-k") + ":" + r.getAttribute("data-id"); }
  function rowOf(key: string) { return rows().filter(function (r) { return keyOf(r) === key; })[0]; }
  function rows() { return $$(".tr-row", tree); }
  function node(key: string): Row { var i = key.indexOf(":"); return { k: key.slice(0, i), id: key.slice(i + 1) }; }
  function thing(r: Row): any { return r.k === "folder" ? folderById(r.id) : r.k === "note" ? App.N[r.id] : App.FILES[r.id]; }
  function parentOf(r: Row): string { var x = thing(r); return x ? (r.k === "folder" ? x.parent : x.folder) || "" : ""; }
  function nameOf(r: Row): string { var x = thing(r); return x ? r.k === "folder" ? x.n : r.k === "file" ? x.name : x.title.trim() || "Untitled" : ""; }
  function trash() { return U.folder === "trash"; }

  /* ---------------------------------------------------------------- what is picked */
  function paint() {
    var R = rows(), have = R.map(keyOf); picked = picked.filter(function (k) { return have.indexOf(k) >= 0 || !!thing(node(k)); });
    var many = picked.filter(function (k) { return have.indexOf(k) >= 0; }).length > 1; tree.classList.toggle("many", many); tree.setAttribute("aria-multiselectable", "true");
    var h = HubClip.head(), cuts = h && h.cut && h.id === cutting.id ? cutting.list.map(function (c) { return c.k + ":" + c.id; }) : [];
    var tab = have.indexOf(at) >= 0 ? at : ""; R.forEach(function (r, i) {
      var k = have[i], on = picked.indexOf(k) >= 0; r.classList.toggle("picked", on && many); r.classList.toggle("cut", cuts.indexOf(k) >= 0);
      r.setAttribute("aria-selected", on ? "true" : "false"); if (!tab && r.classList.contains("on")) tab = k;
    }); if (!tab) tab = have[0]; R.forEach(function (r, i) { r.tabIndex = have[i] === tab ? 0 : -1; });
    /* the list was drawn again under the keyboard: the row that had the focus gets it back */
    if (inside && document.activeElement === document.body && !tree.querySelector("input")) { var f = rowOf(at); if (f) f.focus({ preventScroll: true }); }
  }
  new MutationObserver(paint).observe(tree, { childList: true });
  function pick(keys: string[], focus?: string) { picked = keys; if (focus) { at = focus; var r = rowOf(focus); if (r) { r.focus({ preventScroll: true }); r.scrollIntoView({ block: "nearest" }); } } paint(); }
  function between(a: string, b: string) { var L = rows().map(keyOf), i = L.indexOf(a), j = L.indexOf(b); if (i < 0) i = j; return L.slice(Math.min(i, j), Math.max(i, j) + 1); }
  /* what an action on this row is about: everything picked if it is one of them, else only itself. What sits in a picked folder goes along with it */
  function pickedWith(k: string, id: string): Row[] {
    var key = k + ":" + id, L = (picked.length > 1 && picked.indexOf(key) >= 0 ? picked : [key]).map(node).filter(function (r) { var x = thing(r); return !!x && !x.trashed; }), F = L.filter(function (r) { return r.k === "folder"; }).map(function (r) { return r.id; });
    return L.filter(function (r) { var up = parentOf(r); return !up || !(F.indexOf(up) >= 0 || folderPath(up).some(function (f) { return F.indexOf(f.id) >= 0; })); });
  }
  document.addEventListener("focusin", function (e) { inside = tree.contains(e.target as Node); var r = inside && (e.target as HTMLElement).closest(".tr-row"); if (r) at = keyOf(r); });
  document.addEventListener("pointerdown", function (e) { if (!tree.contains(e.target as Node) && !(e.target as HTMLElement).closest(".pop,.toast")) { inside = false; if (picked.length > 1) pick([]); } }, true);

  tree.addEventListener("click", function (e: MouseEvent) {
    var t = e.target as HTMLElement, r = t.closest(".tr-row") as HTMLElement; if (t.closest("input,[data-act],[data-th]")) return; if (!r) { if (picked.length) pick([]); return; }
    var k = keyOf(r); if (trash()) return;
    if (e.shiftKey || e.metaKey || e.ctrlKey) {
      e.preventDefault(); e.stopImmediatePropagation();
      if (!anchor || !rowOf(anchor)) { var on = rows().filter(function (x) { return x.classList.contains("on"); })[0]; anchor = on ? keyOf(on) : k; }
      if (e.shiftKey) return pick(between(anchor, k), k);
      var L = picked.length ? picked.slice() : rowOf(anchor) ? [anchor] : [], i = L.indexOf(k); if (i >= 0) L.splice(i, 1); else L.push(k); anchor = k; return pick(L, k);
    }
    anchor = k; inside = true; pick([k], k);
  }, true);
  /* Shift+click picks rows, not the words in them; and a double click with a key held isn't a rename */
  tree.addEventListener("mousedown", function (e: MouseEvent) { if ((e.shiftKey || e.metaKey || e.ctrlKey) && (e.target as HTMLElement).closest(".tr-row") && !(e.target as HTMLElement).closest("input")) e.preventDefault(); });
  tree.addEventListener("dblclick", function (e: MouseEvent) { if (e.shiftKey || e.metaKey || e.ctrlKey) e.stopImmediatePropagation(); }, true);

  /* ---------------------------------------------------------------- doing things to them, each with one Undo */
  function places() {
    var n: Record<string, [string, number]> = {}, f: Record<string, [string, number]> = {};
    Object.keys(App.N).forEach(function (id) { n[id] = [App.N[id].folder, App.N[id].trashed]; }); Object.keys(App.FILES).forEach(function (id) { f[id] = [App.FILES[id].folder, App.FILES[id].trashed as number]; });
    return { n: n, f: f, F: JSON.stringify(App.FOLDERS) };
  }
  function putBack(was: ReturnType<typeof places>) {
    var now = App.cur && App.cur.id;
    Object.keys(was.n).forEach(function (id) { var x = App.N[id], w = was.n[id]; if (x && (x.folder !== w[0] || x.trashed !== w[1])) { x.folder = w[0]; x.trashed = w[1]; persist(x); } });
    Object.keys(was.f).forEach(function (id) { var x = App.FILES[id], w = was.f[id]; if (x && (x.folder !== w[0] || x.trashed !== w[1])) { x.folder = w[0]; (x as any).trashed = w[1]; App.fileMeta(x); } });
    if (JSON.stringify(App.FOLDERS) !== was.F) { App.FOLDERS = JSON.parse(was.F); App.saveFolders(); } App.saveU(); renderSide(); App.paintFoot(); if (now && App.cur) App.paintCrumb();
  }
  /* fn moves things about or throws them away; Undo (in the message, or Cmd+Z in the list) puts everything back where it was */
  function undoable(say: string, fn: () => void) {
    App.save(); var was = places(), done = false, back = function () { if (done) return; done = true; undos = undos.filter(function (u) { return u !== back; }); putBack(was); }; fn(); App.saveU(); renderSide(); App.paintFoot(); undos.push(back); if (undos.length > 20) undos.shift(); toast(say, "Undo", back);
  }
  function moveNodes(list: Row[], to: string) {
    to = App.spot(to); var from = list[0] ? App.projOf(list[0].k === "folder" ? list[0].id : parentOf(list[0])) : "", bad = list.some(function (r) { return r.k === "folder" && (r.id === to || App.isInside(to, r.id)); }), L = list.filter(function (r) { return parentOf(r) !== to && !(r.k === "folder" && (r.id === to || App.isInside(to, r.id))); });
    if (!L.length) { if (bad) toast("A folder can't go inside itself."); return; } var t = folderById(to);
    undoable("Moved " + (L.length > 1 ? plural(L.length, "thing") : "\u201c" + nameOf(L[0]).slice(0, 40) + "\u201d") + " to " + (from !== App.projOf(to) ? App.projName(App.projOf(to)) : t && !t.p ? t.n : "the top level"), function () {
      var F = false; L.forEach(function (r) { var x = thing(r); if (r.k === "folder") { x.parent = to; F = true; } else { x.folder = to; if (r.k === "note") persist(x); else App.fileMeta(x); } }); if (F) App.saveFolders(); if (to) U.open[to] = true;
    });
  }
  function trashAll(list: Row[]) {
    if (!list.length) return; if (list.length === 1) { var o = list[0]; if (o.k === "note") return App.trashNote(o.id); if (o.k === "file") return App.trashFile(o.id); return App.deleteFolder(o.id); }
    var L = rows().map(keyOf), last = Math.max.apply(null, list.map(function (r) { return L.indexOf(r.k + ":" + r.id); })), next = L[last + 1] || L.filter(function (k) { return !list.some(function (r) { return r.k + ":" + r.id === k; }); }).pop() || "", fo = list.some(function (r) { return r.k === "folder"; });
    undoable(plural(list.length, "thing") + (fo ? " deleted. What was in the folders moved up a level." : " moved to the trash"), function () {
      var now = Date.now(), gone = false; list.forEach(function (r) {
        var x = thing(r); if (r.k !== "folder") { x.trashed = now; if (r.k === "note") persist(x); else App.fileMeta(x); if (r.k === "note" ? App.cur && App.cur.id === r.id : U.sel === "file:" + r.id) gone = true; return; }
        var up = x.parent; App.FOLDERS.forEach(function (f) { if (f.parent === r.id) f.parent = up; });
        Object.keys(App.N).forEach(function (id) { if (App.N[id].folder === r.id) { App.N[id].folder = up; persist(App.N[id]); } }); Object.keys(App.FILES).forEach(function (id) { if (App.FILES[id].folder === r.id) { App.FILES[id].folder = up; App.fileMeta(App.FILES[id]); } });
        App.FOLDERS = App.FOLDERS.filter(function (f) { return f.id !== r.id; }); if (U.cwd === r.id) U.cwd = up;
      }); if (fo) App.saveFolders(); if (gone) { App.closeViewer(); App.cur = null; App.pickNext(); }
    }); picked = []; at = next; paint();
  }

  /* ---------------------------------------------------------------- copy, cut and paste */
  function freeName(want: string, folder: string, k: string) {
    var have = (k === "folder" ? App.FOLDERS.filter(function (f) { return f.parent === folder; }).map(function (f) { return f.n; }) : k === "note" ? Object.keys(App.N).map(function (i) { return App.N[i]; }).filter(function (n) { return !n.trashed && n.folder === folder; }).map(function (n) { return n.title; }) : Object.keys(App.FILES).map(function (i) { return App.FILES[i]; }).filter(function (f) { return !f.trashed && !f.att && f.folder === folder; }).map(function (f) { return f.name; })).map(function (s) { return s.toLowerCase(); });
    if (have.indexOf(want.toLowerCase()) < 0) return want; var dot = k === "file" ? want.lastIndexOf(".") : -1, a = dot > 0 ? want.slice(0, dot) : want, z = dot > 0 ? want.slice(dot) : ""; a = a.replace(/ copy( \d+)?$/, "");
    for (var i = 1; ; i++) { var t = a + " copy" + (i > 1 ? " " + i : "") + z; if (have.indexOf(t.toLowerCase()) < 0) return t; }
  }
  /* a note with everything that is kept beside it: slides, a lesson, a board, a spreadsheet */
  function copyNote(id: string, folder: string, name: string): Promise<Note | null> {
    var n = App.N[id], now = Date.now(); if (!n || n.trashed) return Promise.resolve(null); var c = JSON.parse(JSON.stringify(n)) as Note; c.id = App.uid(); c.title = name; c.folder = folder; c.created = c.updated = now; c.pinned = false;
    if (n.kind === "deck") { HubDeck.flush(); var d = App.LS.getItem(App.DPFX + id); if (d) try { App.LS.setItem(App.DPFX + c.id, d); } catch (e) { return Promise.reject(e); } }
    var side: Promise<unknown> = n.kind === "tasks" ? TaskStore.copy(id, c.id) : n.kind === "sheet" ? SheetStore.copy(id, c.id) : n.kind === "lesson" ? LessonStore.copy(id, c.id).then(function (r: any) { var L = JSON.parse(JSON.stringify(r.lesson)); L.title = name; return LessonStore.put(c.id, L); }) : Promise.resolve();
    return side.then(function () { App.N[c.id] = c; if (!persist(c)) { delete App.N[c.id]; return null; } return c; });
  }
  function under(id: string): number { return Object.keys(App.N).filter(function (k) { return !App.N[k].trashed && (App.N[k].folder === id || App.isInside(App.N[k].folder, id)); }).length; }
  /* made: what is at the top of the copy; every: all that was made, for Undo */
  function copyInto(r: Row, to: string, made: Row[], every: Row[]): Promise<unknown> {
    var is = function (k: string, id: string) { made.push({ k: k, id: id }); every.push({ k: k, id: id }); };
    if (r.k === "note") return copyNote(r.id, to, freeName(App.N[r.id].title.trim() || "Untitled", to, "note")).then(function (n) { if (n) is("note", n.id); });
    if (r.k === "file") { var f = App.FILES[r.id]; return App.fileGet(r.id).then(function (x: any) { if (!x || !x.blob) throw new Error("away"); var nm = freeName(f.name, to, "file"); return App.saveBlob(new File([x.blob], nm, { type: f.type }), { folder: to } as Partial<FileMeta>); }).then(function (m: FileMeta) { is("file", m.id); }); }
    var o = folderById(r.id)!, F = { id: App.uid(), n: freeName(o.n, to, "folder"), c: o.c, parent: to }, kids: Row[] = App.FOLDERS.filter(function (x) { return x.parent === r.id; }).map(function (x) { return { k: "folder", id: x.id }; });
    Object.keys(App.N).forEach(function (id) { if (!App.N[id].trashed && App.N[id].folder === r.id) kids.push({ k: "note", id: id }); }); Object.keys(App.FILES).forEach(function (id) { var x = App.FILES[id]; if (!x.trashed && !x.att && x.folder === r.id) kids.push({ k: "file", id: id }); });
    App.FOLDERS.push(F); is("folder", F.id); return kids.reduce(function (p, x) { return p.then(function () { return copyInto(x, F.id, [], every); }); }, Promise.resolve() as Promise<unknown>);
  }
  function copyAll(L: Row[], to: string) {
    if (L.some(function (r) { return r.k === "folder" && (r.id === to || App.isInside(to, r.id)); })) return toast("A folder can't go inside itself.");
    var ns = L.reduce(function (a, r) { return a + (r.k === "note" ? 1 : r.k === "folder" ? under(r.id) : 0); }, 0); if (ns && !HubGuest.room("notes", ns)) return;
    App.save(); var made: Row[] = [], every: Row[] = [], bad = 0; L.reduce(function (p, r) { return p.then(function () { return copyInto(r, to, made, every).catch(function () { bad++; }); }); }, Promise.resolve() as Promise<unknown>).then(function () {
      App.saveFolders(); if (to) U.open[to] = true; App.saveU(); renderSide(); App.paintFoot(); var keys = made.map(function (r) { return r.k + ":" + r.id; }); anchor = keys[0] || ""; if (keys.length) { inside = true; pick(keys, keys[0]); undos.push(function back() { undos = undos.filter(function (u) { return u !== back; }); unmake(every); }); }
      if (bad) toast(plural(bad, "thing") + " couldn\u2019t be copied: not on this device yet.");
    });
  }
  /* Undo of a copy: what it made goes to the trash, its folders go altogether */
  function unmake(every: Row[]) {
    var now = Date.now(), open = false; every.forEach(function (r) { var x = thing(r); if (!x || r.k === "folder") return; x.trashed = now; if (r.k === "note") persist(x); else App.fileMeta(x); if (r.k === "note" ? App.cur && App.cur.id === r.id : U.sel === "file:" + r.id) open = true; });
    App.FOLDERS = App.FOLDERS.filter(function (f) { return !every.some(function (r) { return r.k === "folder" && r.id === f.id; }); }); App.saveFolders(); if (open) { App.closeViewer(); App.cur = null; App.pickNext(); } renderSide(); App.paintFoot();
  }
  /* the one that was cut looks faint, in every tab */
  function hear() { HubClip.get().then(function (c) { cutting = c && c.kind === "list" && c.cut ? { id: c.id, list: c.data } : { id: "", list: [] }; paint(); }); }
  addEventListener("storage", function (e) { if (e.key === "sync:clip") hear(); });
  function take(L: Row[], cut: boolean, e?: ClipboardEvent) { if (!L.length) return; App.save(); var h = HubClip.put("list", L, { text: L.map(nameOf).join("\n"), n: L.length, cut: cut, e: e }); cutting = { id: cut ? h.id : "", list: L }; paint(); }
  /* parts of a canvas, or a slide, make a canvas of their own in the list */
  function canPaste() { var h = HubClip.head(); return !!h && /^(list|canvas|slides)$/.test(h.kind); }
  function pasteInto(to: string) {
    HubClip.get().then(function (c) {
      if (!c || !canPaste()) return; if (c.kind !== "list") return asCanvas(c, to); to = App.spot(to || "home"); var L = (c.data as Row[]).filter(function (r) { var x = thing(r); return x && !x.trashed; });
      if (!L.length) { HubClip.clear(); return toast("What you copied is gone."); } if (!c.cut) { L.forEach(function (r) { if (r.k === "folder" && (r.id === to || App.isInside(to, r.id))) to = parentOf(r); }); return copyAll(L, to); } /* onto itself: beside it */ HubClip.clear(); cutting = { id: "", list: [] }; moveNodes(L, to); paint();
    });
  }
  function asCanvas(c: ClipItem, to: string) { var d: CanvasDoc = c.kind === "slides" ? c.data.page.doc : c.data; App.newNote("canvas", { title: "", folder: to || "home", board: { v: 1, grid: "none", bg: d.bg, bgi: d.bgi, items: d.items.filter(function (x) { return !x.pn && !x.hidden; }) } }); }
  /* Cut, Copy and Paste at the top of a row's menu. Paste goes into the folder, or beside the page or file */
  function clipKeys(k: string, id: string) {
    var to = k === "folder" ? id : parentOf({ k: k, id: id }), L = function () { return pickedWith(k, id); };
    return { caps: [["cut", "Cut", function () { take(L(), true); }], ["copy", "Copy", function () { take(L(), false); }]].concat(canPaste() ? [["paste", "Paste", function () { pasteInto(to); }]] : []) };
  }
  function here(): string { var r = node(at); var x = at && thing(r), to = x ? r.k === "folder" ? r.id : parentOf(r) : ""; return x && App.projOf(to) === App.projOf(App.root()) ? to : App.root(); } /* pasting goes into the folder with the focus, or beside the note */
  function chosen() { var r = node(at); return at && thing(r) ? pickedWith(r.k, r.id) : []; }
  function active(e: Event) { return inside && !trash() && !(e.target as HTMLElement).closest("input,textarea,[contenteditable=true]") && !document.querySelector("dialog[open]"); }
  ["copy", "cut"].forEach(function (t) { document.addEventListener(t, function (e) {
    if (!active(e)) return; var L = chosen(); if (!L.length) return; e.stopImmediatePropagation(); take(L, t === "cut", e as ClipboardEvent);
  }, true); });
  document.addEventListener("paste", function (e) {
    if (!active(e)) return; e.preventDefault(); e.stopImmediatePropagation(); var fs = e.clipboardData && e.clipboardData.files; if (HubClip.of(e)) return pasteInto(here()); if (fs && fs.length) App.addFiles(fs, here());
  }, true);
  /* nothing took it, as right after going to another project: it goes at the top of the open one. Pictures from the list go on a canvas that is open */
  document.addEventListener("paste", function (e) {
    var h = HubClip.of(e), t = e.target as HTMLElement; if (e.defaultPrevented || !h || h.kind !== "list" || App.PANE || trash() || (t.closest && t.closest("input,textarea,[contenteditable=true]")) || document.querySelector("dialog[open]")) return; e.preventDefault();
    var cv = App.canvasNow(); if (!cv) return pasteInto(App.root()); HubClip.get().then(function (c) {
      var F: FileMeta[] = c ? (c.data as Row[]).map(function (r) { return r.k === "file" && !c!.cut ? App.FILES[r.id] : null; }).filter(function (f) { return f && App.fileKind(f.name, f.type) === "image"; }) as FileMeta[] : [];
      if (!c || F.length !== c.data.length) return pasteInto(App.root()); Promise.all(F.map(function (f) { return App.fileGet(f.id); })).then(function (R: any[]) { cv.images(R.map(function (r, i) { return r && r.blob ? new File([r.blob], F[i].name, { type: r.blob.type || F[i].type }) : null; }).filter(Boolean)); });
    });
  });

  /* ---------------------------------------------------------------- the keys */
  var typed = "", typedAt = 0;
  tree.addEventListener("keydown", function (e: KeyboardEvent) {
    var r = (e.target as HTMLElement).closest(".tr-row") as HTMLElement; if (!r || (e.target as HTMLElement).closest("input,button")) return;
    var mod = e.metaKey || e.ctrlKey, R = rows(), L = R.map(keyOf), k = keyOf(r), i = L.indexOf(k), n = node(k), did = true, go = function (j: number) { j = Math.max(0, Math.min(L.length - 1, j)); if (e.shiftKey) { if (!anchor || !rowOf(anchor)) anchor = k; pick(between(anchor, L[j]), L[j]); } else { anchor = L[j]; pick([L[j]], L[j]); } };
    var open = function (x: boolean) { U.open[n.id] = x; App.saveU(); renderSide(); };
    if (e.isComposing || e.altKey) return;
    if (e.key === "ArrowDown" && mod) r.click(); else if (e.key === "ArrowDown") go(i + 1); else if (e.key === "ArrowUp" && !mod) go(i - 1); else if (e.key === "Home") go(0); else if (e.key === "End") go(L.length - 1);
    else if (e.key === "ArrowRight" && !mod) { if (n.k === "folder" && !U.open[n.id]) open(true); else if (n.k === "folder" && L[i + 1] && parentOf(node(L[i + 1])) === n.id) go(i + 1); }
    else if (e.key === "ArrowLeft" && !mod) { if (n.k === "folder" && U.open[n.id]) open(false); else { var up = L.indexOf("folder:" + parentOf(n)); if (up >= 0) go(up); } }
    else if (trash()) { if (e.key === "Enter" || e.key === " ") r.click(); else did = false; }
    else if ((e.key === "Enter" && !mod) || e.key === "F2") { if (n.k === "folder") App.renameFolder(n.id); else App.renameHere(n.k, n.id); }
    else if (e.key === " " && Date.now() - typedAt > 700) r.click();
    else if (e.key === "Delete" || (e.key === "Backspace" && (mod || !MAC))) trashAll(chosen());
    else if (mod && e.key.toLowerCase() === "a") { anchor = L[0]; picked = L.slice(); paint(); }
    else if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { var u = undos[undos.length - 1]; if (u) { u(); var t = document.querySelector(".toast"); if (t) t.remove(); } }
    else if (e.key === "Escape" && (picked.length > 1 || cutting.id)) { if (cutting.id && (HubClip.head() || {} as { id?: string }).id === cutting.id) HubClip.clear(); cutting = { id: "", list: [] }; pick([k], k); }
    else if (!mod && e.key.length === 1) { /* the letters of a name go to it; the same one again, to the next */
      var now = Date.now(), one = e.key.toLowerCase(); typed = now - typedAt > 700 ? one : typed === one ? one : typed + one; typedAt = now; var from = typed.length === 1 ? i + 1 : i;
      for (var j = 0; j < L.length; j++) { var q = (from + j) % L.length; if (nameOf(node(L[q])).toLowerCase().indexOf(typed) === 0) { anchor = L[q]; pick([L[q]], L[q]); break; } }
    } else did = false;
    if (did) { e.preventDefault(); e.stopImmediatePropagation(); if (small() && e.key === "Enter") return; }
  }, true);
  /* several picked: their own menu */
  tree.addEventListener("contextmenu", function (e: MouseEvent) {
    var r = (e.target as HTMLElement).closest(".tr-row") as HTMLElement; if (!r || trash()) return; var k = keyOf(r); at = k; if (picked.length < 2 || picked.indexOf(k) < 0) { anchor = k; if (picked.length) pick([k]); return; }
    e.preventDefault(); e.stopImmediatePropagation(); var L = pickedWith(node(k).k, node(k).id), ns = L.filter(function (x) { return x.k === "note"; }).map(function (x) { return App.N[x.id]; }), fs = L.filter(function (x) { return x.k === "folder"; }).map(function (x) { return folderById(x.id)!; }), pin = ns.some(function (n) { return !n.pinned; }) || fs.some(function (f) { return !f.pin; }), root = App.root();
    var into: any[] = App.FOLDERS.filter(function (f) { return !f.p && App.projOf(f.id) === root && !L.some(function (x) { return x.k === "folder" && (x.id === f.id || App.isInside(f.id, x.id)); }); }).map(function (f) { return ["folder", App.pathText(f.id), function () { moveNodes(L, f.id); }]; }); into.unshift(["upload", "Top level", function () { moveNodes(L, root || "home"); }]);
    App.menuAt(r, ([plural(L.length, "thing"), clipKeys(node(k).k, node(k).id),
      ["folder", "Move to\u2026", function () { App.menuAt(rowOf(k) || tree, ["Move to"].concat(into as any) as any, { right: true, focus: true }); }],
      ["copy", "Duplicate", function () { copyAll(L, parentOf(L[0])); }],
      ns.length + fs.length ? ["pin", pin ? "Pin to top" : "Unpin", function () { ns.forEach(function (n) { n.pinned = pin; persist(n); }); if (fs.length) { fs.forEach(function (f) { if (pin) f.pin = 1; else delete f.pin; }); App.saveFolders(); } renderSide(); }] : 0,
      null, ["trash", "Delete", function () { trashAll(L); }]] as any[]).filter(function (x) { return x !== 0; }) as any, { right: true });
  }, true);
  paint(); hear();
});
