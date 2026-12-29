/* What stands in a note: canvases, files, videos and diagrams */
import type { CanvasDoc } from "@/models/canvas.ts";
import type { FileMeta } from "@/models/file.ts";
NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, MAX_FILE = App.MAX_FILE, SPELL = App.SPELL, U = App.U, app = App.app, bytes = App.bytes, clamp = App.clamp,
      downloadFile = App.downloadFile, esc = App.esc, fileGet = App.fileGet, fileIcon = App.fileIcon, fileKind = App.fileKind, folderById = App.folderById,
      folderPath = App.folderPath, ic = App.ic, openFile = App.openFile, projOf = App.projOf, qEl = App.qEl, renderFile = App.renderFile,
      renderSide = App.renderSide, saveBlob = App.saveBlob, saveU = App.saveU, small = App.small, toProject = App.toProject, toast = App.toast,
      treeEl = App.treeEl, uid = App.uid;
  /* for the other files */
  App.attachFiles = attachFiles; App.embedFile = embedFile; App.hydrate = hydrate; App.hydrateEmbeds = hydrateEmbeds; App.insertBoard = insertBoard;
  App.reveal = reveal; App.revealFile = revealFile; App.sizeBoard = sizeBoard; App.teardownEmbeds = teardownEmbeds; App.toggleFull = toggleFull;
  App.unhydrate = unhydrate; App.watchEmbeds = watchEmbeds;

  /* ---------- blocks inside a note: canvases and files ---------- */
  var BOARD_H = App.BOARD_H = 520;
  function embedFile(id: string) {
    if (!App.cur || App.cur.trashed) return;
    if (!App.rangeIn()) App.placeCaret(App.ed as HTMLElement, false);
    App.insertBlockHTML('<div class="emb" data-kind="file" data-file="' + id + '"></div>');
    App.onEdit();
  }
  function insertBoard() {
    if (!App.cur || App.cur.trashed) return;
    if (!App.rangeIn()) App.placeCaret(App.ed as HTMLElement, false);
    App.insertBlockHTML('<div class="emb" data-kind="board" data-board="' + uid() + '" data-h="' + BOARD_H + '"></div>');
    App.onEdit();
  }
  /* files picked with the paperclip: small pictures go straight into the note, everything else is kept as a file */
  function attachFiles(list: FileList | null, range?: Range | null) {
    if (!App.cur || App.cur.trashed) return;
    var arr = ([] as File[]).slice.call(list || []), pics: File[] = [], rest: File[] = [];
    arr.forEach(function (f) { if (/^image\/(png|jpe?g|webp|avif|bmp)$/.test(f.type) || (f.type === "image/gif" && f.size < 3e6)) pics.push(f); else rest.push(f); });
    if (pics.length) App.addImages(pics, range);
    if (!rest.length || !HubGuest.room("files", rest.length)) return;
    var noteId = App.cur.id;
    Promise.all(rest.filter(function (f) { return f.size <= MAX_FILE; }).map(function (f) { return saveBlob(f, { att: true, note: noteId } as FileMeta); })).then(function (ms) {
      if (!App.cur || App.cur.id !== noteId) return;
      (App.ed as HTMLElement).focus({ preventScroll: true });
      if (range) { App.sel()!.removeAllRanges(); App.sel()!.addRange(range); } else if (!App.rangeIn()) App.placeCaret(App.ed as HTMLElement, false);
      App.insertBlockHTML(ms.map(function (m) { return '<div class="emb" data-kind="file" data-file="' + m.id + '"></div>'; }).join(""));
      App.onEdit();
    }).catch(function () { toast("That couldn\u2019t be saved. There may be no space left."); });
  }
  $("#file-att").addEventListener("change", function (e) { attachFiles((e.target as HTMLInputElement).files); (e.target as HTMLInputElement).value = ""; });
  var EMB_STOP = ["keydown", "keyup", "keypress", "beforeinput", "input", "paste", "cut", "copy", "drop", "dragover", "dragenter", "mousedown", "mouseup", "click", "dblclick", "contextmenu", "selectstart", "focusin"];
  App.boardsDirty = false;
  function hydrate(el: HTMLElement) {
    if (el._h) return; el._h = true;
    setTimeout(function () { var eb = el.querySelector(":scope > .emb-bar"); if (eb) { eb.draggable = true; eb.classList.add("emb-grab"); if (!eb.getAttribute("data-tip")) eb.setAttribute("data-hint", "Drag to move"); } }, 0);
    el.contentEditable = "false";
    EMB_STOP.forEach(function (t) { el.addEventListener(t, function (e) { e.stopPropagation(); }); });
    var kind = el.getAttribute("data-kind"), noteId = App.cur && App.cur.id;
    var bar = '<span class="sp"></span>';
    var del = '<button type="button" data-emb="del" aria-label="Remove from the note" data-tip="Remove from the note">' + ic("trash") + "</button>";
    if (kind === "board") {
      var bid = el.getAttribute("data-board") || uid(); el.setAttribute("data-board", bid);
      var h = parseInt(el.getAttribute("data-h")!, 10) || BOARD_H;
      el.innerHTML = '<div class="emb-bar">' + ic("canvas", ' class="fi"') + "<b>Canvas</b>" + bar + '<button type="button" data-emb="full" aria-label="Open the canvas" data-tip="Open to edit" data-hint="Esc to come back">' + ic("expand", ' class="i-open"') + ic("x", ' class="i-close"') + "</button>" + del + '</div><div class="emb-body" style="--h:' + h + 'px"></div><div class="emb-rz" data-emb="rz" title="Drag to resize"></div>';
      if (!window.NoteCanvas) { $(".emb-body", el as ParentNode).replaceChildren(HubStates.problem(null, function () { location.reload(); }, { title: "The canvas didn\u2019t load", small: true })); return; }
      var boards = App.cur ? (App.cur.boards = App.cur.boards || {}) : {};
      var inst = window.NoteCanvas.mount($(".emb-body", el as ParentNode), (boards[bid] || null), {
        embedded: true, preview: !el.classList.contains("full"), readOnly: !!(App.cur && App.cur.trashed), toast: toast, onDeck: function (d) { App.deckOf(d, App.cur.title); }, ai: App.askDiagram, askAi: App.boxAsk, onPick: App.boxPick, spell: (SPELL && SPELL.box)!,
        onChange: function (doc) { if (!App.cur || App.cur.id !== noteId) return; App.cur.boards = App.cur.boards || {}; App.cur.boards[bid] = doc; App.boardsDirty = true; App.onEdit(); }
      });
      el._kill = function () { inst.destroy(); };
      el._inst = inst; sizeBoard(el);
      $(".emb-body", el as ParentNode).addEventListener("click", function () { if (!el.classList.contains("full")) toggleFull(el); });
    } else if (kind === "yt") {
      var yid = el.getAttribute("data-id"); el.innerHTML = '<div class="emb-bar">' + ic("yt", ' class="fi"') + "<b>YouTube</b>" + bar + '<button type="button" data-emb="ytopen" aria-label="Open on YouTube" data-tip="Open on YouTube">' + ic("ext") + "</button>" + (App.cur && App.cur.trashed ? "" : del) + '</div><div class="emb-body"></div>';
      $(".emb-body", el as ParentNode).appendChild(HubPlayer.ytFrame(yid!, el.getAttribute("data-t")));
    } else if (kind === "diagram") {
      el.innerHTML = '<div class="emb-bar">' + ic("diagram", ' class="fi"') + "<b>Diagram</b>" + bar + (App.cur && App.cur.trashed ? "" : '<button type="button" data-emb="dgedit" aria-label="Edit the diagram" data-tip="Edit">' + ic("edit") + "</button>") + del + '</div><div class="emb-body dg"></div>';
      HubDiagram.draw($(".dg", el as ParentNode), el.getAttribute("data-src") || "");
      $(".dg", el as ParentNode).addEventListener("dblclick", function () { if (App.cur && !App.cur.trashed) App.editDiagram(el); });
    } else if (App.FILES[el.getAttribute("data-file")!] && fileKind(App.FILES[el.getAttribute("data-file")!].name, App.FILES[el.getAttribute("data-file")!].type) === "image") {
      var im0 = App.FILES[el.getAttribute("data-file")!], dead = false, url = "";
      el.classList.add("emb-img"); el.setAttribute("data-name", im0.name);
      el.innerHTML = '<div class="emb-body"><div class="ei-wrap">' + (im0.att ? "" : '<button type="button" class="emb-rev" data-emb="reveal" aria-label="Show in files" data-tip="Show in files">' + ic("file") + "</button>") + "</div></div>";
      fileGet(im0.id).then(function (r: any) {
        if (dead || !r || !r.blob) return;
        url = URL.createObjectURL(r.blob);
        var pic = document.createElement("img"); pic.src = url; pic.alt = im0.name; pic.draggable = true;
        NoteClean.look(pic, el); var pw = parseInt(el.getAttribute("data-pw")!, 10), wrap = $(".ei-wrap", el as ParentNode); if (pw) { wrap.style.width = pw + "%"; el.style.setProperty("--pw", pw + "%"); }
        wrap.insertBefore(pic, wrap.firstChild);
      });
      el.addEventListener("click", function (e) { if ((e.target as HTMLElement).tagName === "IMG") App.pickImg(e.target); });
      el._kill = function () { dead = true; if (url) URL.revokeObjectURL(url); };
    } else {
      var fid = el.getAttribute("data-file"), m = App.FILES[fid!], K = m ? fileKind(m.name, m.type) : "other";
      el.innerHTML = '<div class="emb-bar">' + fileIcon(K, "fi") + "<b>" + esc(m ? m.name : el.getAttribute("data-name") || "File") + "</b><span>" + (m ? bytes(m.size) : "") + "</span>" + bar +
        (m ? '<button type="button" data-emb="open" aria-label="Open" data-tip="Open full size">' + ic("expand") + '</button><button type="button" data-emb="download" aria-label="Download" data-tip="Download">' + ic("download") + "</button>" : "") + del + '</div><div class="emb-body"></div>';
      if (m) el.setAttribute("data-name", m.name);
      el._kill = renderFile($(".emb-body", el as ParentNode), m, true);
    }
  }
  /* show a file in the files list: open its folders and flash its row, without opening it */
  function revealFile(id: string | null) { reveal("file", id); }
  /* shows a folder, note or file in the list on the left and lights it up */
  function reveal(k: string | null, id: string | null) {
    var x = k === "folder" ? folderById(id) : k === "note" ? App.N[id!] : App.FILES[id!]; if (!x) return;
    if (!x.trashed) toProject(k === "folder" ? projOf(id!) : projOf(x.folder));
    folderPath(k === "folder" ? x.parent : x.folder).forEach(function (f) { U.open[f.id] = true; });
    U.folder = "all"; qEl.value = ""; saveU();
    if (small()) app.classList.add("side-open"); else if (!U.side) App.toggleSide();
    renderSide();
    var r = $$(".tr-" + (k === "folder" ? "fold" : k), treeEl).filter(function (e) { return e.getAttribute("data-id") === id; })[0];
    if (r) { $$(".flash", treeEl).forEach(function (e) { e.classList.remove("flash"); }); r.scrollIntoView({ block: "nearest", behavior: "smooth" }); void r.offsetWidth; r.classList.add("flash"); setTimeout(function () { r.classList.remove("flash"); }, 1800); }
  }
  /* in the note a canvas is just its drawing, as tall as the drawing needs */
  function sizeBoard(el: HTMLElement) {
    if (!el._inst || !el._inst.ratio || el.classList.contains("full")) return;
    var body = $(".emb-body", el as ParentNode), w = body.clientWidth || 640, r = el._inst.ratio();
    body.style.setProperty("--h", (r ? clamp(Math.round(w * r), 140, 760) : 170) + "px");
  }
  function toggleFull(el: HTMLElement) {
    var on = !el.classList.contains("full");
    el.classList.toggle("full", on);
    var fb = $('[data-emb="full"]', el); if (fb) { fb.setAttribute("aria-label", on ? "Close" : "Open the canvas"); fb.setAttribute("data-tip", on ? "Close" : "Open to edit"); fb.setAttribute("data-hint", on ? "Esc" : "Esc to come back"); }
    if (!on) App.boardAi(false);
    if (el._inst && el._inst.preview) { el._inst.preview(!on); if (!on) sizeBoard(el); }
    if (on) { el._esc = function (e: { key: string }) { if (e.key === "Escape" && !(el._inst && el._inst.busy && el._inst.busy())) { toggleFull(el); } }; document.addEventListener("keydown", el._esc, true); }
    else if (el._esc) { document.removeEventListener("keydown", el._esc, true); el._esc = null; }
  }
  function unhydrate(el: Node) { if ((el as HTMLElement)._kill) { try { (el as HTMLElement)._kill!(); } catch (e) {} } (el as HTMLElement)._kill = null!; (el as HTMLElement)._h = false; if ((el as HTMLElement)._esc) { document.removeEventListener("keydown", (el as HTMLElement)._esc, true); (el as HTMLElement)._esc = null; } }
  function hydrateEmbeds() { $$(".emb", App.ed as ParentNode).forEach(hydrate); }
  function teardownEmbeds() { App.closeDeck(); if (embObs) { embObs.disconnect(); embObs = null!; } $$(".emb", App.ed as ParentNode).forEach(unhydrate); }
  var embObs: MutationObserver = null!;
  function watchEmbeds() {
    if (embObs) embObs.disconnect();
    embObs = new MutationObserver(function (ms) {
      App.code.refresh(); if (App.IMG) { App.IMG.place(); App.TBL!.refresh(); App.COL!.refresh(); }
      ms.forEach(function (m) {
        ([] as Node[]).forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1 || ((m.target as HTMLElement).closest && (m.target as HTMLElement).closest(".math"))) return; ((n as HTMLElement).classList.contains("math") ? [n] : $$(".math", n as ParentNode)).forEach(function (x) { HubMath.draw(x as HTMLElement); HubMath.pad(x as HTMLElement); }); });
        ([] as Node[]).forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; if ((n as HTMLElement).classList.contains("emb")) hydrate(n as HTMLElement); else $$(".emb", n as ParentNode).forEach(hydrate); });
        ([] as Node[]).forEach.call(m.removedNodes, function (n) { if (n.nodeType !== 1) return; var list = (n as HTMLElement).classList.contains("emb") ? [n] : $$(".emb", n as ParentNode); list.forEach(function (x) { setTimeout(function () { if (!x.isConnected) unhydrate(x as HTMLElement); }, 0); }); });
      });
    });
    embObs.observe(App.ed, { childList: true, subtree: true, characterData: true });
  }
  /* buttons and the resize handle on a block */
  document.addEventListener("click", function (e) {
    var b = (e.target as HTMLElement).closest("[data-emb]"); if (!b || b.getAttribute("data-emb") === "rz") return;
    var el = b.closest(".emb"); if (!el || !App.ed.contains(el)) return;
    var a = b.getAttribute("data-emb");
    if (a === "full") toggleFull(el);
    if (a === "dgedit") App.editDiagram(el);
    if (a === "ytopen") window.open("https://www.youtube.com/watch?v=" + el.getAttribute("data-id"), "_blank", "noopener");
    if (a === "open") openFile(el.getAttribute("data-file")!);
    if (a === "reveal") revealFile(el.getAttribute("data-file"));
    if (a === "download") downloadFile(el.getAttribute("data-file")!);
    if (a === "del") {
      var parent = el.parentNode, next = el.nextSibling;
      if (el.classList.contains("full")) toggleFull(el);
      el.remove(); App.onEdit();
      toast("Removed from the note", "Undo", function () { if (parent!.isConnected) { parent!.insertBefore(el!, next && next.parentNode === parent ? next : null); App.onEdit(); } });
    }
  }, true);
  document.addEventListener("pointerdown", function (e) {
    var hnd = (e.target as HTMLElement).closest && (e.target as HTMLElement).closest('[data-emb="rz"]'); if (!hnd) return;
    var el = hnd.closest(".emb"), body = $(".emb-body", el); if (!body) return;
    e.preventDefault(); hnd.setPointerCapture(e.pointerId); document.body.classList.add("resizing");
    var y0 = e.clientY, h0 = body.getBoundingClientRect().height;
    var mv = function (ev: PointerEvent) { var h = clamp(Math.round(h0 + ev.clientY - y0), 280, 1400); body.style.setProperty("--h", h + "px"); el!.setAttribute("data-h", h); };
    var upF = function () { hnd!.removeEventListener("pointermove", mv); hnd!.removeEventListener("pointerup", upF); document.body.classList.remove("resizing"); App.onEdit(); };
    hnd.addEventListener("pointermove", mv); hnd.addEventListener("pointerup", upF);
  }, true);
});
