/* The list on the left: projects, folders in folders, notes and files, the recent ones, tidying and dragging */
import type { Note, Folder } from "@/models/note.ts";
import type { FileMeta } from "@/models/file.ts";
import type { AiBox } from "@/view-models/notes-page.ts";
import type { Anchor } from "@/view-models/menu.ts";
NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, FK = App.FK, HOMEK = App.HOMEK, U = App.U, app = App.app, debounce = App.debounce, dropNote = App.dropNote, el = App.el,
      esc = App.esc, forever = App.forever, ic = App.ic, isBlank = App.isBlank, jget = App.jget, jset = App.jset, noteText = App.noteText,
      persist = App.persist, plural = App.plural, saveU = App.saveU, small = App.small, titleEl = App.titleEl, toast = App.toast, uid = App.uid;
  /* for the other files */
  App.addRecent = addRecent; App.fileMenu = fileMenu; App.filtered = filtered; App.folderById = folderById; App.folderPath = folderPath; App.here = here;
  App.inFolder = inFolder; App.loadFolders = loadFolders; App.moveNode = moveNode; App.moveToFolder = moveToFolder;
  App.iconOf = iconOf; App.saveFolders = saveFolders; App.nextColor = function () { return F_COLORS[App.FOLDERS.length % F_COLORS.length]; }; App.placeOf = function (n) { return awayPath(n.folder); }; App.nameBox = nameBox; App.newFolder = newFolder; App.noteSort = noteSort; App.pathText = pathText; App.projName = projName; App.projOf = projOf;
  App.renameHere = renameHere; App.renderRecent = renderRecent; App.renderSide = renderSide; App.renameFolder = renameFolder; App.deleteFolder = deleteFolder; App.isInside = isInside; App.root = root; App.spot = spot; App.toProject = toProject;

  var treeEl = App.treeEl = $("#tree"), qEl = App.qEl = $("#q");
  function inFolder(n: Note, f: any) {
    if (f === "trash") return !!n.trashed;
    if (n.trashed) return false;
    return true;
  }
  /* folders sync with everything else; a note or file sits in at most one, folders can sit inside folders */
  App.FOLDERS = [];
  function loadFolders() {
    var a: any = jget(FK, []);
    App.FOLDERS = Array.isArray(a) ? a.filter(function (f) { return f && f.id && typeof f.n === "string"; }) : [];
    App.FOLDERS.forEach(function (f) { f.parent = f.parent || ""; if (f.parent && !App.FOLDERS.some(function (x) { return x.id === f.parent; })) f.parent = ""; if (f.parent) delete f.p; });
  }
  function saveFolders() { jset(FK, App.FOLDERS); }
  function folderById(id: string | null | undefined) { for (var i = 0; i < App.FOLDERS.length; i++) if (App.FOLDERS[i].id === id) return App.FOLDERS[i]; return null; }
  function folderPath(id: string) { var out = [], f = folderById(id), guard = 0; while (f && !f.p && guard++ < 50) { out.unshift(f); f = folderById(f.parent); } return out; }
  /* projects (projects.html makes and sorts them): a folder at the top marked p, and everything of one project is inside it. What is in none
     belongs to the first project, "home", which has no folder of its own. The sidebar shows one project at a time, U.proj */
  function root() { var f = folderById(U.proj); return f && f.p ? f.id : ""; }
  function projOf(fid: string | null) { var f = folderById(fid), guard = 0; while (f && f.parent && guard++ < 50) f = folderById(f.parent); return f && f.p ? f.id : ""; }
  function here(x: any) { return projOf(x.folder) === root(); }
  function spot(id: string) { return id === "home" ? "" : liveFolder(id) || root(); } /* where something goes: the folder asked for, or the top of the open project */
  function projName(id: string) { var f = folderById(id), h: any = jget(HOMEK, null); return f ? f.n : (h && h.n) || "My notes"; }
  function toProject(id: string) { id = id || ""; if (id === root()) { U.proj = id; return; } U.proj = id; U.cwd = id; qEl.value = ""; }
  function isInside(fid: string, maybeParent: string | null | undefined) { var f = folderById(fid), guard = 0; while (f && guard++ < 50) { if (f.id === maybeParent) return true; f = folderById(f.parent); } return false; }
  var F_COLORS = ["#4c6ef5", "#12b886", "#fab005", "#f76707", "#e64980", "#7950f2", "#15aabf", "#82c91e"];
  var fEdit: { id: string | null | undefined; parent: string | null | undefined; tpl?: string; icon?: string; ph?: string; opt?: any; shut?: boolean } = null!; /* { id: "new", "newfile", "newnote" or a folder id, parent } while a name is being typed */
  if (!U.open || typeof U.open !== "object") U.open = {};
  function liveFolder(id: string) { return id && folderById(id) ? id : ""; }
  function moveNode(k: string, id: string, to: string | null) {
    to = spot(to!); var from = k === "folder" ? id : ((k === "note" ? App.N : App.FILES)[id] || {}).folder, away = projOf(from) !== projOf(to);
    if (k === "note") { var n = App.N[id]; if (!n || n.folder === to) return; n.folder = to; persist(n); }
    else if (k === "file") { var fm = App.FILES[id]; if (!fm || fm.folder === to) return; fm.folder = to; App.fileMeta(fm); }
    else if (k === "folder") {
      var f = folderById(id); if (!f || f.parent === to || id === to || isInside(to, id)) { if (f && (id === to || isInside(to, id))) toast("A folder can't go inside itself."); return; }
      f.parent = to; saveFolders();
    }
    if (to) U.open[to] = true;
    saveU(); renderSide(); App.paintFoot();
    var t = folderById(to); toast(away ? "Moved to " + projName(projOf(to)) : t && !t.p ? "Moved to " + t.n : "Moved to the top level");
  }
  function moveToFolder(id: string, fid: string | null) { moveNode("note", id, fid); }
  function noteSort(x: Note, y: Note) {
    if (!!x.pinned !== !!y.pinned) return x.pinned ? -1 : 1;
    if (U.sort === "title") return (x.title || "\uffff").localeCompare(y.title || "\uffff");
    if (U.sort === "created") return y.created - x.created;
    return y.updated - x.updated;
  }
  function filtered(away?: boolean) {
    var q = qEl.value.trim().toLowerCase(), qs = q ? q.split(/\s+/) : [];
    return Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) {
      if (!inFolder(n, U.folder === "trash" ? "trash" : "all") || (U.folder !== "trash" && here(n) === !!away)) return false;
      if (qs.length) { var hay = (n.title + " " + noteText(n)).toLowerCase(); for (var i = 0; i < qs.length; i++) if (hay.indexOf(qs[i]) < 0) return false; }
      return true;
    }).sort(noteSort);
  }
  function kids(pid: string) {
    var fo = App.FOLDERS.filter(function (f) { return f.parent === pid && !f.p; }).sort(function (a, b) { return (b.pin || 0) - (a.pin || 0) || a.n.localeCompare(b.n); });
    var no = Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed && liveFolder(n.folder) === pid; }).sort(noteSort);
    var fi = Object.keys(App.FILES).map(function (k) { return App.FILES[k]; }).filter(function (f) { return !f.att && !f.trashed && liveFolder(f.folder) === pid; }).sort(function (a, b) { return a.name.localeCompare(b.name); });
    return { fo: fo, no: no, fi: fi };
  }
  function countIn(fid: string) { var k = kids(fid); return k.fo.length + k.no.length + k.fi.length; }
  function pathText(fid: string) { return folderPath(fid).map(function (f) { return f.n; }).join(" / "); }
  function snippet(n: AiBox, q: string) {
    var t = noteText(n);
    if (!q) return esc(t.slice(0, 160));
    var lo = t.toLowerCase(), w = q.toLowerCase().split(/\s+/)[0], at = lo.indexOf(w);
    var start = Math.max(0, at - 50), part = (start ? "…" : "") + t.slice(start, start + 170);
    return esc(part).replace(new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig"), "<mark>$1</mark>");
  }
  function iconOf(n: any) { return noteIcon((n.kind) === "deck" || n.kind === "lesson" || n.kind === "tasks" || n.kind === "sheet" ? n.kind : /class="emb" data-kind="board"/.test(n.html)); }
  function noteIcon(board: string | boolean) {
    if (board === "tasks") return '<svg class="ni ni-tk" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" class="ni-pg"/><path d="M6.500 8.300l1.600 1.600 2.900-3.200M6.500 15.300l1.600 1.600 2.900-3.200M14 8.500h3.500M14 15.500h3.500" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (board === "sheet") return '<svg class="ni ni-sx" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" class="ni-pg"/><path d="M6 9.200h12M6 14.800h12M10.200 6v12" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></svg>';
    if (board === "deck") return '<svg class="ni ni-dk" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="3.5" width="20" height="13.5" rx="3" class="ni-pg"/><path d="M6.500 8h7M6.500 11.500h4.500" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/><path d="M12 17v2M8 21.200l4-2.600 4 2.600" fill="none" class="ni-ring" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    if (board === "lesson") return '<svg class="ni ni-ls" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.500 5.500A3 3 0 0 1 7.500 2.500H20v15H7.500a3 3 0 0 0-3 2.600z" class="ni-pg"/><path d="M4.500 20A2.500 2.500 0 0 0 7 21.500h13v-4H7A2.500 2.500 0 0 0 4.500 20z" fill="#fff" stroke="none" class="ni-pp"/><path d="M9.500 7h6.500M9.500 10.500h4.500" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/></svg>';
    return board
      ? '<svg class="ni ni-cv" viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="19" height="19" rx="5" class="ni-pg"/><circle cx="9" cy="9.5" r="3" fill="#fff"/><path d="M13 17.5l3.2-6 3.3 6z" fill="#fff" fill-opacity=".85"/><path d="M5.5 17.5c1.6-2.6 3.4-2.6 5 0" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>'
      : '<svg class="ni" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="2.5" width="15.5" height="19" rx="3.4" class="ni-pg"/><path d="M9.5 8h7M9.5 11.5h7M9.5 15h4.2" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/><path d="M3.2 7h3.6M3.2 12h3.6M3.2 17h3.6" class="ni-ring" stroke-width="1.9" stroke-linecap="round"/></svg>';
  }
  function awayPath(fid: string) { return projName(projOf(fid)) + (pathText(fid) ? " / " + pathText(fid) : ""); }
  function noteRow(n: AiBox, d: number, q: string, withPath?: boolean) {
    var title = n.title!.trim(), acts = n.trashed
      ? '<button type="button" data-act="restore" data-tip="Restore">' + ic("restore") + '</button><button type="button" data-act="purge" data-tip="Delete forever">' + ic("x") + "</button>"
      : '<button type="button" data-act="nmenu" aria-label="More" aria-haspopup="menu">' + ic("more") + "</button>";
    var path = !withPath ? "" : here(n) ? pathText(n.folder!) : awayPath(n.folder!);
    /* acts-2: two buttons need more room. A class and not :has(), which has the whole page looked through whenever anything on it comes or goes */
    return '<div class="tr-row tr-note' + (n.trashed ? " acts-2" : "") + (App.cur && App.cur.id === n.id ? " on" : "") + '" role="treeitem" tabindex="-1" data-k="note" data-id="' + n.id + '" style="--d:' + d + '"' + (n.trashed ? "" : ' draggable="true"') + (title ? ' data-tip="' + esc(title) + '"' : "") + ">" +
      (n.pinned && !n.trashed ? ic("pin", ' class="pin"') : "") +
      '<div class="t' + (title ? "" : " untitled") + '">' + iconOf(n) + '<span class="nm">' + (title ? esc(title) : "Untitled") + "</span></div>" +
      (q && snippet(n, q) ? '<div class="s">' + snippet(n, q) + "</div>" : "") + /* only while searching: the words that match */
      (path ? '<div class="m"><span>' + ic("folder", ' width="11" height="11"') + " " + esc(path) + "</span></div>" : "") +
      '<div class="acts">' + acts + "</div></div>";
  }
  function fileRow(f: Note, d: number, withPath?: boolean) {
    var K = App.fileKind((f as any).name, (f as any).type);
    return '<div class="tr-row tr-file' + (U.sel === "file:" + f.id ? " on" : "") + '" role="treeitem" tabindex="-1" data-k="file" data-id="' + f.id + '" style="--d:' + d + '"' + (f.trashed ? "" : ' draggable="true"') + ' data-tip="' + esc((f as any).name) + '" data-hint="' + esc(App.KIND_NAME[K] + " · " + App.bytes((f as any).size) + (!withPath ? "" : !here(f) ? " · " + awayPath(f.folder) : pathText(f.folder) ? " · " + pathText(f.folder) : "")) + '">' +
      App.fileIcon(K, "fi") + '<span class="nm">' + esc((f as any).name) + "</span>" +
      '<span class="tr-tools">' + (f.trashed ? '<button type="button" data-act="frestore" aria-label="Restore">' + ic("restore") + '</button><button type="button" data-act="fpurge" aria-label="Delete forever">' + ic("x") + "</button>" : '<button type="button" data-act="fmenu" aria-label="More">' + ic("more") + "</button>") + "</span></div>";
  }
  function editRow(id: string, parent: string, d: number, val?: string) {
    var nf = id === "newfile"; if (id === "newnote") return '<div class="tr-ed" style="--d:' + d + '">' + fEdit.icon + '<input data-fname="newnote" data-parent="' + esc(parent) + '" value="" placeholder="' + esc(fEdit.ph) + '" maxlength="200" aria-label="Name" spellcheck="false" autocomplete="off"></div>';
    return '<div class="tr-ed' + (nf || id === "new" ? "" : " ren") + '" style="--d:' + d + '">' + (nf ? ic("fcode") : ic("folder")) + '<input data-fname="' + id + '" data-parent="' + esc(parent) + '" value="' + esc(val || "") + '" placeholder="' + (nf ? "File name, like main.py" : "Folder name") + '" maxlength="' + (nf ? 120 : 60) + '" aria-label="' + (nf ? "File name" : "Folder name") + '" spellcheck="false"></div>';
  }
  function level(pid: string | null | undefined, d: number) {
    var k = kids(pid!), h = "", note = function (n: Note) { h += noteRow(n as unknown as AiBox, d, ""); }, fold = function (f: Folder) {
      if (fEdit && fEdit.id === f.id) { h += editRow(f.id, f.parent, d, f.n); return; }
      var open = !!U.open[f.id], c = countIn(f.id);
      h += '<div class="tr-row tr-fold" role="treeitem" tabindex="-1" aria-expanded="' + open + '" data-k="folder" data-id="' + f.id + '" style="--d:' + d + '" draggable="true" data-tip="' + esc(f.n) + '">' +
        ic("chev", ' class="chev"') + ic(open ? "folderOpen" : "folder", ' class="fi" style="color:' + f.c + '"') + '<span class="nm">' + esc(f.n) + '</span>' + (f.pin ? ic("pin", ' class="pin"') : "") + '<span class="ct">' + (c || "") + "</span>" +
        '<span class="tr-tools"><button type="button" data-act="fnote" aria-haspopup="menu" aria-label="New in ' + esc(f.n) + '" data-tip="New here">' + ic("plus") + '</button><button type="button" data-act="folder" aria-label="More for ' + esc(f.n) + '" data-tip="More">' + ic("more") + "</button></span></div>";
      if (open) h += '<div class="tr-kids" role="group" style="--d:' + d + '">' + level(f.id, d + 1) + "</div>";
    };
    /* what is pinned comes first, folders and then notes, with a line under it */
    k.fo.filter(function (f) { return f.pin; }).forEach(fold); k.no.filter(function (n) { return n.pinned; }).forEach(note); var top = h; h = "";
    if (fEdit && (fEdit.id === "new" || fEdit.id === "newfile") && fEdit.parent === pid) h += editRow(fEdit.id, pid!, d);
    k.fo.filter(function (f) { return !f.pin; }).forEach(fold);
    if (fEdit && fEdit.id === "newnote" && fEdit.parent === pid) h += editRow("newnote", pid!, d);
    k.no.filter(function (n) { return !n.pinned; }).forEach(note);
    k.fi.forEach(function (f) { h += fileRow(f as Note, d); });
    return top && h ? top + '<div class="tr-line" role="separator" style="--d:' + d + '"></div>' + h : top + h;
  }
  /* recently opened notes and files, like VS Code's open editors */
  function addRecent(k: string) { var r = (U.recent || []).filter(function (x: string) { return x !== k; }); r.unshift(k); U.recent = r.slice(0, 12); }
  function renderRecent() {
    var box = $("#recent"); if (!box) return;
    var items = (U.recent || []).map(function (k: any) {
      var id = k.slice(5);
      if (k.indexOf("note:") === 0) { var n = App.N[id]; return n && !n.trashed && here(n) ? { k: k, on: App.cur && App.cur.id === id, icon: iconOf(n), name: n.title.trim() || "Untitled" } : null; }
      var f: Note = App.FILES[id] as Note; return f && !f.trashed && !(f as any).att && here(f) ? { k: k, on: U.sel === k, icon: App.fileIcon(App.fileKind((f as any).name, (f as any).type), "fi"), name: (f as any).name } : null;
    }).filter(Boolean).slice(0, 6);
    box.hidden = !items.length || U.folder === "trash" || !!qEl.value.trim();
    if (box.hidden) return;
    var open = U.recentOpen !== false;
    box.innerHTML = '<button type="button" class="rc-head" aria-expanded="' + open + '">' + ic("chev", ' class="chev"') + "Recent</button>" +
      (open ? '<div class="rc-list">' + items.map(function (it: any) { return '<button type="button" class="rc-it' + (it.on ? " on" : "") + '" data-rc="' + it.k + '" data-tip="' + esc(it.name) + '">' + it.icon + '<span class="nm">' + esc(it.name) + "</span></button>"; }).join("") + "</div>" : "");
  }
  $("#recent").addEventListener("click", function (e) {
    if ((e.target as HTMLElement).closest(".rc-head")) { U.recentOpen = U.recentOpen === false; saveU(); renderRecent(); return; }
    var it = (e.target as HTMLElement).closest("[data-rc]"); if (!it) return;
    var k = it.getAttribute("data-rc"), id = k!.slice(5);
    if (k!.indexOf("note:") === 0) App.openNote(id); else App.openFile(id);
    if (small()) app.classList.remove("side-open");
  });
  function renderTreeHead() {
    var th = $("#tree-head");
    if (U.folder === "trash") {
      th.innerHTML = '<span class="th-l"><button type="button" class="th-back" data-th="back">' + ic("chevL", ' width="14" height="14"') + "Notes</button><span>· Trash</span></span>" +
        (trashCount() ? '<button type="button" class="ib" data-th="empty" data-tip="Empty the trash" data-hint="Deletes everything in it for good">' + ic("trash") + "</button>" : "");
      return;
    }
    th.innerHTML = '<span class="th-l">' + (qEl.value.trim() ? "Results" : '<b class="th-p">' + esc(projName(root())) + "</b>") + '</span>' +
      '<button type="button" class="ib" data-th="new" aria-haspopup="menu" aria-label="New note" data-tip="New note" data-hint="Blank or from a template, inside the folder you have open. Drag files from your computer onto the list to add them">' + ic("fileplus") + "</button>" +
      '<button type="button" class="ib" data-th="folder" aria-label="New folder" data-tip="New folder" data-hint="Inside the folder you have open">' + ic("folderPlus") + "</button>" +
      '<button type="button" class="ib" data-th="more" aria-haspopup="menu" aria-label="More" data-tip="More" data-hint="Search, tidy, sort, share, import and trash">' + ic("dotsv") + "</button>";
  }
  function trashCount() { return Object.keys(App.N).filter(function (k) { return App.N[k].trashed; }).length + Object.keys(App.FILES).filter(function (k) { return App.FILES[k].trashed && !App.FILES[k].att; }).length; }
  /* nothing in the list: a picture and words. The picture stays when only the words change, so it doesn't start over with each letter you search */
  function none(art: string, words: string) {
    var e = treeEl.firstElementChild as HTMLElement | null; if (!e || e.dataset.art !== art) { treeEl.innerHTML = '<div class="tr-empty" data-art="' + art + '">' + HubStates.art(art) + "<div></div></div>"; e = treeEl.firstElementChild as HTMLElement; }
    var d = e.lastElementChild!; if (d.innerHTML !== words) d.innerHTML = words;
  }
  function renderTree() {
    if (fEdit && treeEl.contains(document.activeElement) && document.activeElement!.tagName === "INPUT") return; /* don't wipe a name being typed */
    renderTreeHead();
    var q = qEl.value.trim(), h = "";
    treeEl.classList.toggle("lv", U.folder !== "trash" && !q); /* folders with arrows, not a flat list of results */
    if (U.folder === "trash") {
      var tn = filtered(), tf = Object.keys(App.FILES).map(function (k) { return App.FILES[k]; }).filter(function (f) { return f.trashed && !f.att; });
      h = tn.map(function (n: any) { return noteRow(n, 0, q); }).join("") + tf.map(function (f: any) { return fileRow(f, 0); }).join("");
      if (h) treeEl.innerHTML = h; else none("trash", "<b>The trash is empty</b><p>Deleted things stay here for 30 days.</p>");
      return;
    }
    if (q) {
      var ns = filtered(), lq = q.toLowerCase();
      var named = q ? Object.keys(App.FILES).map(function (k) { return App.FILES[k]; }).filter(function (f) { return !f.att && !f.trashed && f.name.toLowerCase().indexOf(lq) >= 0; }) : [], fs = named.filter(here);
      var fos = q ? App.FOLDERS.filter(function (f) { return !f.p && projOf(f.id) === root() && f.n.toLowerCase().indexOf(lq) >= 0; }) : [];
      h = fos.map(function (f) { return '<div class="tr-row tr-fold" role="treeitem" tabindex="-1" data-k="folder" data-id="' + f.id + '" data-jump="1" style="--d:0">' + ic("folder", ' class="fi" style="color:' + f.c + '"') + '<span class="nm">' + esc(pathText(f.id)) + "</span></div>"; }).join("") +
        ns.map(function (n: any) { return noteRow(n, 0, q, true); }).join("") + fs.map(function (f: any) { return fileRow(f, 0, true); }).join("");
      var far = filtered(true).map(function (n) { return noteRow(n as AiBox, 0, q, true); }).concat(named.filter(function (f: any) { return !here(f); }).map(function (f: any) { return fileRow(f as Note, 0, true); })); if (far.length) h += '<div class="tr-far">Other projects</div>' + far.join("");
      if (h) treeEl.innerHTML = h; else none("search", "<b>Nothing matches “" + esc(q) + "”</b>");
      return;
    }
    h = level(root(), 0);
    var first = !h && !App.PANE && StudyHubSync.first();
    if (first === "wait") return HubStates.wait(treeEl, "tree");
    if (first) return treeEl.replaceChildren(HubStates.problem(null, StudyHubSync.again, { small: true }));
    if (h) treeEl.innerHTML = h; else none("first", '<b>Nothing here yet</b><button type="button" class="btn primary" data-th="newnote">Write a note</button><button type="button" class="btn" data-th="folder">' + ic("folderPlus") + 'New folder</button><button type="button" class="btn" data-th="upload">' + ic("upload") + "Add files</button>");
  }
  function renderSide() { if (App.PANE) return; if (window.HubTabs) HubTabs.at(root() || "home"); renderTree(); renderRecent(); App.paneNames(); if (App.space) App.space(); }
  function finishFolderEdit(inp: HTMLInputElement, keep: boolean) {
    var id = inp.getAttribute("data-fname"), parent = spot(inp.getAttribute("data-parent")!), name = inp.value.replace(/\s+/g, " ").trim().slice(0, id === "newfile" ? 120 : id === "newnote" ? 200 : 60), was = fEdit;
    fEdit = null!;
    if (id === "newnote") { if (was.shut && (!keep || !name) && !small()) App.toggleSide(); renderSide(); if (keep && name) App.newNote(was.tpl, Object.assign({}, was.opt, { name: name, folder: parent || "home" })); return; }
    if (id === "newfile") { renderSide(); if (keep && name) App.createFile(name, parent); return; }
    if (keep && name) {
      if (id === "new") { var f = { id: uid(), n: name, c: F_COLORS[App.FOLDERS.length % F_COLORS.length], parent: parent }; App.FOLDERS.push(f); saveFolders(); U.cwd = f.id; if (parent) U.open[parent] = true; saveU(); }
      else { var fo = folderById(id); if (fo) { fo.n = name; saveFolders(); } }
    }
    renderSide(); App.paintFoot();
  }
  function newFolder(parent?: string | null | undefined, kind?: string) {
    parent = spot((parent == null ? U.cwd : parent));
    if (parent) U.open[parent] = true;
    U.folder = "all"; qEl.value = "";
    fEdit = { id: kind || "new", parent: parent }; renderSide();
    var i = $("[data-fname]", treeEl); if (i) { i.focus(); i.scrollIntoView({ block: "nearest" }); }
  }
  /* a new note, canvas, tasks…: its name first, typed in the list where it will be. Nothing typed, no note. The page itself starts empty, or as the template */
  App.nameNew = nameNew;
  function nameNew(tplId: string | null | undefined, opt?: any) {
    var t = App.TPL.filter(function (x) { return x.id === tplId; })[0] || App.TPL[0]; if (App.PANE || t.id === "lesson") return App.newNote(t.id, App.PANE ? Object.assign({ name: "" }, opt) : opt); if (!HubGuest.room("notes")) return;
    var to = spot(opt && opt.folder != null ? opt.folder : U.cwd), shut = false; App.closePops(); if (small()) app.classList.add("side-open"); else if (!U.side) { App.toggleSide(); shut = true; } app.classList.remove("focus");
    folderPath(to).forEach(function (f) { U.open[f.id] = true; }); U.folder = "all"; qEl.value = ""; if (document.activeElement && treeEl.contains(document.activeElement)) (document.activeElement as HTMLElement).blur();
    fEdit = { id: "newnote", parent: to, tpl: t.id, icon: /^(canvas|deck|tasks|sheet)$/.test(t.id) ? noteIcon(t.id === "canvas" ? true : t.id) : noteIcon(false), ph: t.id === "blank" ? "Note name" : t.n + " name", opt: opt, shut: shut }; renderSide();
    var i = $("[data-fname]", treeEl); if (i) { i.focus(); i.scrollIntoView({ block: "nearest" }); }
  }
  /* a file or a note takes its new name right in the list, or in the bar of an open file: Enter keeps it, Esc doesn't */
  function setName(k: string, id: string, v: string) {
    v = v.trim(); if (k === "note") { var n = App.N[id]; if (!n || v === n.title) return; v = v.slice(0, 300); if (App.cur && App.cur.id === id) { titleEl.value = v; App.onEdit(); App.save(); } else { n.title = v; n.updated = Date.now(); persist(n); } if (n.kind === "lesson") LessonStudio.rename(id, v); }
    else { var f: Note = App.FILES[id] as Note; if (!f || !v || v === (f as any).name) return; var was = App.extOf((f as any).name); if (was && !/\.[a-z0-9]{1,8}$/i.test(v)) v += "." + was; (f as any).name = v.slice(0, 200); App.fileMeta(f); if (U.sel === "file:" + id) { var h = $(".fv-head h2"); if (h) h.textContent = (f as any).name; } $$('.emb[data-file="' + id + '"]', App.ed as ParentNode).forEach(function (x) { x.setAttribute("data-name", (f as any).name); var b = $(".emb-bar b", x); if (b) b.textContent = (f as any).name; }); }
  }
  function nameBox(k: string, id: string, host: HTMLElement, done: () => void) {
    var x = k === "note" ? App.N[id] : App.FILES[id], name = k === "note" ? x.title : x.name, i = el("input", "nm-in"), over = false; i.value = name; i.placeholder = k === "note" ? "Untitled" : "File name"; i.maxLength = 200; i.spellcheck = false; i.setAttribute("aria-label", "New name");
    var end = function (keep: boolean) { if (over) return; over = true; i.remove(); if (keep) setName(k, id, i.value); done(); };
    i.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.isComposing) return; if (e.key === "Enter") { e.preventDefault(); end(true); } if (e.key === "Escape") { e.preventDefault(); end(false); } }); i.addEventListener("blur", function () { end(true); });
    ["click", "dblclick", "pointerdown", "mousedown", "contextmenu"].forEach(function (t) { i.addEventListener(t, function (e) { e.stopPropagation(); }); });
    host.replaceChildren(i); i.focus({ preventScroll: true }); var dot = k === "file" ? name.lastIndexOf(".") : -1; i.setSelectionRange(0, dot > 0 ? dot : name.length);
  }
  function renameHere(k: string, id: string) {
    var x = k === "note" ? App.N[id] : App.FILES[id]; if (!x || x.trashed) return; var find = function () { return $$(".tr-" + k, treeEl).filter(function (r) { return r.getAttribute("data-id") === id; })[0]; }, r = find(); if (!r || !r.offsetParent) { App.reveal(k, id); r = find(); } if (!r) return;
    var t = $(k === "note" ? ".t" : ".nm", r), svg = $("svg", t); r.draggable = false; r.classList.add("naming"); r.scrollIntoView({ block: "nearest" }); nameBox(k, id, t, function () { renderSide(); }); if (svg) t.prepend(svg);
  }
  function renameFolder(id: string) { var f = folderById(id); if (!f) return; fEdit = { id: id, parent: f.parent }; renderSide(); var i = $("[data-fname]", treeEl); if (i) { i.focus(); (i as HTMLInputElement).select(); } }
  function deleteFolder(id: string) {
    var f = folderById(id); if (!f) return;
    var to = f.parent, moved: { fo: (string | null | undefined)[]; no: string[]; fi: string[] } = { fo: [], no: [], fi: [] };
    App.FOLDERS.forEach(function (x) { if (x.parent === id) { x.parent = to; moved.fo.push(x.id); } });
    Object.keys(App.N).forEach(function (k) { if (App.N[k].folder === id) { App.N[k].folder = to; persist(App.N[k]); moved.no.push(k); } });
    Object.keys(App.FILES).forEach(function (k) { if (App.FILES[k].folder === id) { App.FILES[k].folder = to; App.fileMeta(App.FILES[k]); moved.fi.push(k); } });
    App.FOLDERS = App.FOLDERS.filter(function (x) { return x.id !== id; }); saveFolders();
    if (U.cwd === id) U.cwd = to;
    saveU(); renderSide(); App.paintFoot();
    toast("Folder “" + f.n + "” deleted. What was in it moved up a level.", "Undo", function () {
      App.FOLDERS.push(f!); moved.fo.forEach(function (x) { var g = folderById(x); if (g) g.parent = id; });
      moved.no.forEach(function (k) { if (App.N[k]) { App.N[k].folder = id; persist(App.N[k]); } });
      moved.fi.forEach(function (k) { if (App.FILES[k]) { App.FILES[k].folder = id; App.fileMeta(App.FILES[k]); } });
      saveFolders(); renderSide();
    });
  }
  /* Tidy, in the sort menu: loose notes into folders by what they say. note-sort.ts shows the plan and the sorting, this moves what was left ticked */
  function tidyUp() {
    App.save();
    NoteSort.open({
      el: el, esc: esc, ic: ic, plural: plural, path: pathText, move: moveSorted, show: App.openNote, toast: toast, colors: F_COLORS,
      folders: App.FOLDERS.filter(function (f) { return !f.p && projOf(f.id) === root(); }).map(function (f) { return { id: f.id, name: f.n, parent: f.parent === root() ? "" : f.parent, color: f.c }; }),
      notes: Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed && here(n); }).map(function (n) { return { id: n.id, title: n.title, text: noteText(n), folder: spot(n.folder) === root() ? "" : n.folder, html: n.html, deck: (n.kind) === "deck" }; })
    });
  }
  /* gives back which notes moved, whether the browser ran out of room, and undo() */
  function moveSorted(groups: { notes: string[]; folder: string | null | undefined; name: string; color: any }[]) {
    App.save();
    var made: string[] = [], moved: { id: string; was: string; to: any }[] = [], full = false;
    groups.forEach(function (g) {
      var ids = g.notes.filter(function (id) { return App.N[id] && !App.N[id].trashed && liveFolder(App.N[id].folder) === root(); }), to = g.folder;
      if (!ids.length || full || (to && !folderById(to))) return;
      if (!to) {
        var same = App.FOLDERS.filter(function (f) { return f.parent === root() && !f.p && f.n.toLowerCase() === g.name.toLowerCase(); })[0];
        if (same) to = same.id;
        else { var f = { id: uid(), n: g.name, c: g.color || F_COLORS[App.FOLDERS.length % F_COLORS.length], parent: root() }; App.FOLDERS.push(f); made.push(f.id); to = f.id; saveFolders(); }
      }
      ids.forEach(function (id) {
        if (full) return;
        var was = App.N[id].folder; App.N[id].folder = to;
        if (persist(App.N[id])) moved.push({ id: id, was: was, to: to }); else { App.N[id].folder = was; full = true; }
      });
      folderPath(to).forEach(function (f) { U.open[f.id] = true; });
    });
    var paint = function () { saveU(); renderSide(); App.paintMeta(); App.paintCrumb(); App.paintFoot(); };
    paint();
    return { moved: moved.map(function (m) { return m.id; }), full: full, undo: function () {
      App.save();
      moved.forEach(function (m) { var n = App.N[m.id]; if (n && n.folder === m.to) { n.folder = m.was; persist(n); } });
      App.FOLDERS = App.FOLDERS.filter(function (f) { var k = kids(f.id); return made.indexOf(f.id) < 0 || k.fo.length + k.no.length + k.fi.length; }); saveFolders();
      paint();
    } };
  }
  function folderMenu(anchor: Anchor | EventTarget | null, id: string | null | undefined) {
    var f = folderById(id); if (!f) return;
    App.menuAt(anchor, [f.n,
      App.clipKeys("folder", id!),
      ["plus", "New note here", function () { nameNew("blank", { folder: id }); }],
      ["folderPlus", "New folder inside", function () { newFolder(id); }],
      ["fcode", "New file here", function () { newFolder(id, "newfile"); }],
      ["upload", "Add files here", function () { App.pickFiles(id); }],
      null,
      ["edit", "Rename", function () { renameFolder(id!); }, "F2"],
      ["pin", f.pin ? "Unpin" : "Pin to top", function () { if (f!.pin) delete f!.pin; else f!.pin = 1; saveFolders(); renderSide(); }],
      { colors: F_COLORS.map(function (c, i) { return [c, ["Blue", "Green", "Yellow", "Orange", "Pink", "Purple", "Teal", "Lime"][i]]; }), now: f.c, pick: function (c: string) { f!.c = c; saveFolders(); renderSide(); } },
      f.parent === projOf(id!) ? 0 : ["upload", "Move to the top level", function () { moveNode("folder", id!, projOf(id!) || "home"); }],
      App.otherProjects(projOf(id!)).length ? ["folder", "Move to a project\u2026", function () { App.menuAt(anchor, ["Move to project"].concat(App.otherProjects(projOf(id!)).map(function (p: any) { return ["folder", p[1], function () { moveNode("folder", id!, p[0]); }]; } as any)), { right: true, focus: true }); }] : 0,
      null,
      ["trash", "Delete folder", function () { deleteFolder(id!); }]
    ].filter(function (x) { return x !== 0; }) as any, { right: true });
  }
  function fileMenu(anchor: HTMLElement, id: string) {
    var f = App.FILES[id]; if (!f) return;
    App.menuAt(anchor, [f.name,
      f.trashed ? 0 : App.clipKeys("file", id),
      ["notes", "Open", function () { App.openFile(id); }],
      f.trashed ? 0 : ["wand", "Tools", function () { App.fileTools(id); }],
      ["split", "Open in split view", function () { App.openSide("file", id); }],
      ["attach", "Put in the open note", function () { if (!App.cur) return toast("Open a note first."); App.embedFile(id); }],
      App.fileKind(f.name, f.type) === "sheet" || /\.(csv|tsv)$/i.test(f.name) ? ["table", "Open as a spreadsheet", function () { App.fileAsSheet(id); }] : 0,
      ["download", "Download", function () { App.downloadFile(id); }],
      ["edit", "Rename", function () { renameHere("file", id); }, "F2"],
      null,
      ["trash", "Move to trash", function () { App.trashFile(id); }]
    ].filter(function (x) { return x !== 0; }), { right: true });
  }
  /* the name being typed; the keys for the rows themselves are in tree-select.ts */
  treeEl.addEventListener("keydown", function (e: KeyboardEvent) {
    var inp = (e.target as HTMLElement).closest("[data-fname]");
    if (inp) {
      if (e.key === "Enter") { e.preventDefault(); finishFolderEdit(inp as HTMLInputElement, true); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); finishFolderEdit(inp as HTMLInputElement, false); }
      return;
    }
  });
  treeEl.addEventListener("focusout", function (e: Event) { var inp = (e.target as HTMLElement).closest("[data-fname]"); if (inp && fEdit) setTimeout(function () { if (fEdit && inp!.isConnected) finishFolderEdit(inp as HTMLInputElement, true); }, 0); });
  treeEl.addEventListener("dblclick", function (e: Event) { var o = (e.target as HTMLElement).closest(".tr-note,.tr-file"); if (o && !(e.target as HTMLElement).closest(".acts,.tr-tools,input")) { var ox = o.getAttribute("data-k") === "note" ? App.N[o.getAttribute("data-id")!] : App.FILES[o.getAttribute("data-id")!]; if (ox && !ox.trashed) return renameHere(o.getAttribute("data-k")!, o.getAttribute("data-id")!); } var r = (e.target as HTMLElement).closest('.tr-fold[data-id]'); if (r && !(e.target as HTMLElement).closest(".tr-tools") && !r.hasAttribute("data-jump")) renameFolder(r.getAttribute("data-id")!); });
  treeEl.addEventListener("contextmenu", function (e: MouseEvent) {
    var r = (e.target as HTMLElement).closest(".tr-row"); if (!r) return;
    var k = r.getAttribute("data-k"), id = r.getAttribute("data-id");
    e.preventDefault();
    var anchor = { getBoundingClientRect: function () { return { left: e.clientX, right: e.clientX, top: e.clientY, bottom: e.clientY, width: 0, height: 0 }; } };
    if (k === "folder") folderMenu(r, id);
    else if (k === "file" && !App.FILES[id!].trashed) fileMenu(r, id!);
    else if (k === "note" && App.N[id!] && !App.N[id!].trashed) App.menuAt(r, App.noteMenuItems(id!, r) as any);
    void anchor;
  });
  treeEl.addEventListener("click", function (e: Event) {
    var th = (e.target! as HTMLElement).closest("[data-th]"); if (th) return headAct(th.getAttribute("data-th"));
    var row = (e.target! as HTMLElement).closest(".tr-row");
    if (!row) { if (e.target === treeEl) U.cwd = ""; return; }
    var k = row.getAttribute("data-k"), id = row.getAttribute("data-id"), act = (e.target! as HTMLElement).closest("[data-act]");
    if (act) {
      e.stopPropagation();
      var a = act.getAttribute("data-act");
      if (a === "nmenu") App.menuAt(act, App.noteMenuItems(id!, act) as any, { right: true });
      if (a === "restore") { App.N[id!].trashed = 0; persist(App.N[id!]); renderSide(); toast("Note restored"); if (App.cur && App.cur.id === id) App.openNote(id!); }
      if (a === "purge") App.purgeNote(id!, act);
      if (a === "fnote") App.newMenu(act, id);
      if (a === "folder") folderMenu(act, id);
      if (a === "fmenu") fileMenu(act, id!);
      if (a === "frestore") { App.FILES[id!].trashed = 0; App.fileMeta(App.FILES[id!]); renderSide(); toast("File restored"); }
      if (a === "fpurge") App.purgeFile(id!, act);
      return;
    }
    if (k === "folder") {
      if (row.hasAttribute("data-jump")) { qEl.value = ""; folderPath(id!).forEach(function (f) { U.open[f.id] = true; }); }
      else U.open[id!] = !U.open[id!];
      U.cwd = id; saveU(); renderSide();
      var r2 = $('.tr-row[data-k="folder"][data-id="' + id + '"]', treeEl); if (r2) r2.focus({ preventScroll: true });
      return;
    }
    if (k === "file") { if (App.FILES[id!] && !App.FILES[id!].trashed) { if (U.sel !== "file:" + id) App.openFile(id!); else if (small()) app.classList.remove("side-open"); } return; }
    if (!App.cur || App.cur.id !== id) App.openNote(id!); /* already open: leave it as it is (a double-click renames it) */
    if (small()) app.classList.remove("side-open");
  });
  function headAct(a: string | null) {
    if (a === "folder") newFolder();
    if (a === "share") App.shareProject(root());
    if (a === "newnote") nameNew("blank");
    if (a === "upload") App.pickFiles(U.cwd);
    if (a === "collapse") { U.open = {}; saveU(); renderSide(); }
    if (a === "back") { U.folder = "all"; saveU(); renderSide(); }
    if (a === "empty") emptyTrash();
  }
  $("#tree-head").addEventListener("click", function (e) { var b = (e.target! as HTMLElement).closest("[data-th]"); if (!b) return; if (b.getAttribute("data-th") === "new") return App.newMenu(b); if (b.getAttribute("data-th") === "more") return headMenu(b); headAct(b.getAttribute("data-th")!); });
  /* dragging: notes, files and folders onto folders (or the empty space for the top level); files from the computer too */
  App.dragNode = null;
  treeEl.addEventListener("dragstart", function (e: DragEvent) {
    var r = (e.target! as HTMLElement).closest(".tr-row[draggable]"); if (!r) return;
    App.dragNode = { k: r.getAttribute("data-k"), id: r.getAttribute("data-id") };
    e.dataTransfer!.setData("text/x-node", JSON.stringify(Object.assign({ all: App.pickedWith(App.dragNode.k!, App.dragNode.id!) }, App.dragNode)));
    if (App.dragNode.k === "note") e.dataTransfer!.setData("text/x-note", App.dragNode.id!);
    e.dataTransfer!.effectAllowed = "copyMove";
    r.classList.add("dragging"); app.classList.add("dragging-note");
  });
  treeEl.addEventListener("dragend", function () { App.dragNode = null; app.classList.remove("dragging-note"); $$(".dragging,.drop-in", treeEl).forEach(function (x) { x.classList.remove("dragging", "drop-in"); }); treeEl.classList.remove("drop-root"); });
  function dropTarget(e: Event) {
    var r = (e.target! as HTMLElement).closest(".tr-row");
    if (r) { var k = r.getAttribute("data-k"), id = r.getAttribute("data-id"); if (k === "folder") return { el: r, to: id }; var p = k === "note" ? (App.N[id!] && App.N[id!].folder) : (App.FILES[id!] && App.FILES[id!].folder); var pr = p && $('.tr-fold[data-id="' + p + '"]', treeEl); return { el: pr || null, to: liveFolder(p) === root() ? "" : liveFolder(p) }; }
    return { el: null, to: "" };
  }
  function dragKinds(e: DragEvent) { var t = ([] as string[]).slice.call(e.dataTransfer!.types || []); return { node: t.indexOf("text/x-node") >= 0, files: t.indexOf("Files") >= 0, web: App.webDrag(e) }; }
  treeEl.addEventListener("dragover", function (e: DragEvent) {
    var dk = dragKinds(e); if ((!dk.node && !dk.files && !dk.web) || U.folder === "trash" || qEl.value.trim()) return;
    e.preventDefault(); e.dataTransfer!.dropEffect = dk.files || dk.web ? "copy" : "move";
    var t = dropTarget(e);
    $$(".drop-in", treeEl).forEach(function (x) { if (x !== t.el) x.classList.remove("drop-in"); });
    if (t.el) t.el.classList.add("drop-in");
    treeEl.classList.toggle("drop-root", !t.to);
  });
  treeEl.addEventListener("dragleave", function (e: MouseEvent) { if (!treeEl.contains(e.relatedTarget)) { $$(".drop-in", treeEl).forEach(function (x) { x.classList.remove("drop-in"); }); treeEl.classList.remove("drop-root"); } });
  treeEl.addEventListener("drop", function (e: DragEvent) {
    var dk = dragKinds(e); if ((!dk.node && !dk.files && !dk.web) || (dk.web && (U.folder === "trash" || qEl.value.trim()))) return;
    e.preventDefault();
    var t = dropTarget(e);
    $$(".drop-in", treeEl).forEach(function (x) { x.classList.remove("drop-in"); }); treeEl.classList.remove("drop-root"); app.classList.remove("dragging-note", "dropping-files");
    if (dk.files && e.dataTransfer!.files.length) return App.addFiles(e.dataTransfer!.files, t.to!);
    if (dk.web) return App.dropNew(e.dataTransfer!, t.to || root() || "home");
    var d: any = null; try { d = JSON.parse(e.dataTransfer!.getData("text/x-node")); } catch (x) {}
    if (d && d.all && d.all.length > 1) App.moveNodes(d.all, t.to!); else if (d) moveNode(d.k, d.id, t.to);
  });
  qEl.addEventListener("input", debounce(renderSide, 120));
  qEl.addEventListener("keydown", function (e: { key: string }) { if (e.key === "Enter") { var f = filtered()[0] || (qEl.value.trim() && U.folder !== "trash" && filtered(true)[0]); if (f) App.openNote(f.id); } if (e.key === "Escape") { qEl.value = ""; renderSide(); } });
  /* the dots at the top of the list */
  var SORT = [["edited", "Last edited"], ["created", "Created"], ["title", "Title"]];
  function headMenu(b: HTMLElement) {
    var t = trashCount(), at = function () { return $('#tree-head [data-th="more"]') || $("#tree-head"); };
    App.menuAt(b, [
      { caps: [["search", "Search", findHere], ['<img src="/features/tidy/tidy.svg" alt="">', "Tidy", tidyUp, "m-tidy"]] as [string, string, () => void, string?][] },
      ["sort", "Sort", SORT.map(function (s) { return [U.sort === s[0] ? "tick" : "none", s[1], function () { U.sort = s[0]; saveU(); renderSide(); }]; })],
      ["share", "Share project", function () { App.shareProject(root()); }],
      null,
      App.canPaste() ? ["paste", "Paste", function () { App.pasteInto(root()); }, App.MOD + "V"] : 0,
      ["plus", "Add", [
        ["upload", "Add files", function () { App.pickFiles(U.cwd); }],
        ["globe", "Save a web page", function () { App.askClip(at()); }],
        ["import", "Import notes", function () { $("#file-imp").click(); }, "", null!, App.FROM]
      ]],
      null,
      ["trash", "Trash", function () { U.folder = "trash"; qEl.value = ""; saveU(); renderSide(); }, t ? String(t) : ""]
    ].filter(function (x) { return x !== 0; }) as any, { right: true, focus: !(window.event && (window.event as KeyboardEvent).detail) });
  }
  /* Search in that menu: the open project's folders, notes and files, and an answer from them (find.ts) */
  function findHere() {
    var all = function (o: Record<string, Note> | Record<string, FileMeta>) { return Object.keys(o).map(function (k) { return o[k]; }).filter(function (x: any) { return !x.trashed && !x.att && here(x); }); }, side = function (x: Note | FileMeta) { var p = folderPath(liveFolder(x.folder)); return p.length ? p[p.length - 1].n : ""; }, name = projName(root());
    var note = function (n: Note) { return { icon: iconOf(n), name: n.title.trim() || "Untitled", side: side(n), go: function () { if (!App.cur || App.cur.id !== n.id) App.openNote(n.id); if (small()) app.classList.remove("side-open"); } }; };
    App.save(); HubFind.open({ name: name, only: function (id: string) { return !!App.N[id] && !App.N[id].trashed && here(App.N[id]); }, go: function (s) { if (s.at || !App.cur || App.cur.id !== s.id) App.openNote(s.id, false, s.at ? { at: s.at } : undefined); if (small()) app.classList.remove("side-open"); },
      rows: function (v) {
        var ns = all(App.N).sort(function (a, b) { return b.updated - a.updated; }), W = v.toLowerCase().split(" "), has = function (t: string) { t = t.toLowerCase(); return W.every(function (w) { return t.indexOf(w) >= 0; }); }; if (!v) return ns.filter(function (n) { return !isBlank(n as any); }).slice(0, 6).map(note as ((value: FileMeta | Note, index: number, array: (FileMeta | Note)[]) => any));
        var top = ns.filter(function (n: any) { return has(n.title); }), rest = ns.filter(function (n: any) { return top.indexOf(n) < 0 && has(n.title + " " + noteText(n)); });
        return App.FOLDERS.filter(function (f) { return !f.p && projOf(f.id) === root() && has(f.n); }).slice(0, 4).map(function (f) { return { icon: ic("folder"), name: f.n, side: "Folder", go: function () { app.classList.remove("no-side"); if (small()) app.classList.add("side-open"); U.folder = "all"; qEl.value = ""; folderPath(f.id).forEach(function (x) { U.open[x.id] = true; }); U.cwd = f.id; saveU(); renderSide(); var e = $('.tr-row[data-k="folder"][data-id="' + f.id + '"]', treeEl); if (e) { e.scrollIntoView({ block: "nearest" }); e.focus(); } } }; })
          .concat(top.concat(rest).slice(0, 8).map(note as any), all(App.FILES).filter(function (f: any) { return has(f.name); }).slice(0, 5).map(function (f: any) { return { icon: App.fileIcon(App.fileKind(f.name, f.type), "fi"), name: f.name, side: side(f) || "File", go: function () { App.openFile(f.id); if (small()) app.classList.remove("side-open"); } }; }), [{ icon: ic("plus"), name: "New note \u201c" + v + "\u201d", go: function () { App.newNote("blank", { name: v }); } }] as any);
      } });
  }
  function emptyTrash() {
    var ns: Record<string, Note> = {}, fs: Record<string, FileMeta> = {}; Object.keys(App.N).forEach(function (k) { if (App.N[k].trashed) { ns[k] = App.N[k]; delete App.N[k]; } }); Object.keys(App.FILES).forEach(function (k) { if (App.FILES[k].trashed && !App.FILES[k].att) { fs[k] = App.FILES[k]; delete App.FILES[k]; } });
    if (App.cur && !App.N[App.cur.id]) { App.cur = null!; App.pickNext(); } renderSide();
    forever("Trash emptied", function () { Object.assign(App.N, ns); Object.assign(App.FILES, fs); renderSide(); }, function () { Object.keys(ns).forEach(function (k) { App.N[k] = ns[k]; dropNote(k); }); Object.keys(fs).forEach(App.fileDel); renderSide(); });
  }
});
