/* Split view: panels beside the note */

import type { Note, Folder } from "@/models/note.ts";
import type { FileMeta } from "@/models/file.ts";
import type { Task } from "@/models/task.ts";
import type { Pane } from "@/view-models/notes-page.ts";
export interface TState {
  d: { url: string | undefined; z: number | undefined };
  past: string[];
  loads: number;
  busy: boolean;
  fresh: boolean;
  box: HTMLDivElement;
  go: (u: string, back?: boolean) => void;
  log: boolean;
  hist: boolean;
  text: boolean; /* its words are shown in place of the page */
  words: (on: boolean, auto?: boolean) => void;
  auto?: boolean; /* its words came by themselves, for this page only */
  no?: (() => void) | null; /* says why there is no page to go back to */
  real?: WebPage | null;
  copy?: boolean; /* what is shown is our copy of the page */
  only?: boolean; /* the site lets no other page show it, so there is only the copy */
}

NotesApp.part(((function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, MAX_FILE = App.MAX_FILE, MOD = App.MOD, TPL = App.TPL, U = App.U, aiChatMenu = App.aiChatMenu, app = App.app,
      bytes = App.bytes, clamp = App.clamp, closeDeck = App.closeDeck, debounce = App.debounce, el = App.el, esc = App.esc, fileIcon = App.fileIcon,
      fileKind = App.fileKind, hideBubble = App.hideBubble, holdNoSelect = App.holdNoSelect, ic = App.ic, isBlank = App.isBlank, loadAll = App.loadAll,
      menuAt = App.menuAt, newNote = App.newNote, onEdit = App.onEdit, openNote = App.openNote, pathText = App.pathText,
      projName = App.projName, projOf = App.projOf, renderFile = App.renderFile, renderSide = App.renderSide, revealFile = App.revealFile, root = App.root,
      saveBlob = App.saveBlob, saveLayout = App.saveLayout, sideTab = App.sideTab, syncTabs = App.syncTabs, toast = App.toast, togglePane = App.togglePane,
      uid = App.uid;
  /* for the other files */
  App.addPane = addPane; App.openSide = openSide; App.paneGone = paneGone; App.paneLook = paneLook; App.paneNames = paneNames; App.panes = panes;
  App.setSplit = setSplit; App.splitAway = splitAway; App.splitBack = splitBack;

  /* ================================================================ split view: a column of panels beside the note
     (Spacebar pages and files), all in one scroll, with + at the bottom to add another */
  function panes() {
    if (!Array.isArray(U.panes)) U.panes = [];
    if (U.panes.some(function (x: Pane) { return x && x.t === "hub"; })) U.panes = U.panes.filter(function (x: Pane) { return x && x.t !== "hub"; }); /* the panel with all lessons is gone */
    return U.panes;
  }
  var spInput: HTMLInputElement = null!;
  function spPick(cb: (fl: File[]) => void) {
    if (!spInput) { spInput = el("input"); spInput.type = "file"; spInput.multiple = true; spInput.hidden = true; document.body.appendChild(spInput); }
    spInput.value = ""; spInput.onchange = function () { cb(spInput.files as any); }; spInput.click();
  }
  function spSave(list: File[] | FileList, slot?: any) {
    var all = ([] as File[]).slice.call(list || []), arr = all.filter(function (f) { return f.size <= MAX_FILE; });
    if (arr.length < all.length) toast((all.length - arr.length === 1 ? "\u201c" + all.filter(function (f) { return f.size > MAX_FILE; })[0].name + "\u201d is" : (all.length - arr.length) + " files are") + " over " + bytes(MAX_FILE) + ", too big to keep in the browser.");
    if (!arr.length || !HubGuest.room("files", arr.length)) return;
    Promise.all(arr.map(function (f) { return saveBlob(f, { name: f.name, type: f.type, folder: root() } as FileMeta); })).then(function (ms) {
      ms.forEach(function (m, i) { if (i === 0 && slot) { slot.t = "file"; slot.id = m.id; } else panes().push({ k: uid(), t: "file", id: m.id }); });
      saveLayout(); renderSide(); renderPanes(); toast(ms.length > 1 ? ms.length + " files added to your files" : "Added to your files");
    }).catch(function () { toast("That couldn\u2019t be saved. There may be no space left."); });
  }
  /* open the side view; kind: "drop" (an empty panel to drop a file in) or "file" with an id */
  function openSide(kind: string, id: string) {
    var P = panes(), hit = null;
    if (kind === "file" || kind === "note") hit = P.filter(function (x: Pane) { return x.t === kind && x.id === id; })[0];
    if (hit) App.tileShow(hit.k!); if (!hit) { hit = { k: uid(), t: kind } as Pane; if (id) hit.id = id; P.push(hit); }
    U.sideTab = "split"; setSplit(true);
    var c = $('#split .sp-card[data-k="' + hit.k + '"]'); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  /* a note, canvas, presentation or lesson in a panel. at: the key of the empty panel to fill, or true for a new one */
  function addPane(id: string | undefined, at?: string | boolean, fresh?: boolean) {
    var P = panes(), it = P.filter(function (x: Pane) { return x.k === at && x.t === "drop"; })[0] || (P.length === 1 && P[0].t === "drop" ? P[0] : null); if (!it) { it = (({ k: uid() }) as Pane); P.push(it); } it.t = "note"; it.id = id; App.tileShow(it.k!); if (fresh) freshPane = it.k;
    U.sideTab = "split"; if (U.split) { saveLayout(); renderPanes(); syncTabs(); } else setSplit(true); var c = $('#split .sp-card[data-k="' + it.k + '"]'); if (c) c.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  var freshPane = "";
  function kindIcon(n: Note) { return (n.kind) === "deck" ? "present" : n.kind === "canvas" ? "canvas" : n.kind === "lesson" ? "book" : n.kind === "tasks" ? "check" : n.kind === "sheet" ? "table" : "notes"; }
  function paneNames() { $$("#split .spt-note").forEach(function (c) { var it = panes().filter(function (x: any) { return x.k === c.getAttribute("data-k"); })[0], n = it && App.N[it.id], b = $(".sp-tn", c), t = n ? n.title.trim() || "Untitled" : "Not here any more"; if (b.textContent !== t) b.textContent = t; }); }
  function paneLook(f: HTMLIFrameElement) { try { var r = f.contentDocument!.documentElement, a = document.documentElement; ["data-theme", "data-look", "data-caps"].forEach(function (k) { var v = a.getAttribute(k); if (v == null) r.removeAttribute(k); else r.setAttribute(k, v); }); } catch (x) {} }
  function paneGone() { var b = $("#blank"); App.cur = null; closeDeck(); b.hidden = false; app.classList.add("no-note"); b.innerHTML = '<div class="blank-in"><h2>This note isn\u2019t here any more</h2></div>'; }
  /* what to open beside the note: one of yours, or a new one from a template */
  function panePick(at: string | boolean) {
    var d = el("dialog", "dlg sp-pk"), home = root(), L = Object.keys(App.N).map(function (k) { return App.N[k]; }).filter(function (n) { return !n.trashed && !(App.cur && App.cur.id === n.id) && !isBlank(n); }).sort(function (a, b) { var x = projOf(a.folder) === home, y = projOf(b.folder) === home; return x !== y ? (x ? -1 : 1) : b.updated - a.updated; });
    d.innerHTML = '<div class="dlg-h"><h3>Open in split view</h3><button class="ib" type="button" data-x aria-label="Close">' + ic("x") + '</button></div><div class="dlg-b"><label class="srch"><span class="sr">Search</span>' + ic("search") + '<input type="search" placeholder="Search" autocomplete="off"></label><div class="pk-b"></div></div>';
    var q = $("input", d), b = $(".pk-b", d), draw = function () {
      var w = (q as HTMLInputElement).value.trim().toLowerCase(), hit = function (t: string) { return !w || t.toLowerCase().indexOf(w) >= 0; }, T = TPL.filter(function (t) { return hit(t.n + " " + t.d); }), M = L.filter(function (n) { return hit(n.title); }); var deep = !!w && !M.length; App.seenFor(more, deep ? L : null); if (deep) M = L.filter(function (n) { return App.seenWords(n).toLowerCase().indexOf(w) >= 0; });
      var one = function (t: { id: string; g: string; n: string; d: string; icon: string; html: string; own?: number }) { return '<button type="button" class="btn" data-t="' + t.id + '">' + ic(t.icon) + "<span>" + esc(t.n) + "</span></button>"; }, start = '<div class="pk-h">New</div><div class="pk-new">' + T.filter(function (t) { return w || t.g === "Start"; }).map(one).join("") + (w ? "" : '<button type="button" class="btn" data-all>' + ic("grid") + "<span>Templates</span></button>") + "</div>";
      if (all && !w) start = '<div class="pk-h">New</div><div class="pk-new">' + T.map(one).join("") + "</div>";
      b.innerHTML = (T.length ? start : "") + (M.length ? '<div class="pk-h">Yours</div><div class="pk-l">' + M.slice(0, 80).map(function (n) { var p = projOf(n.folder), path = [p === home ? "" : projName(p), pathText(n.folder)].filter(Boolean).join(" / "); return '<button type="button" data-n="' + esc(n.id) + '">' + ic(kindIcon(n)) + "<b>" + esc(n.title.trim() || "Untitled") + "</b><small>" + esc(path) + "</small></button>"; }).join("") + "</div>" : T.length ? "" : '<div class="pk-none">Nothing found</div>');
    }, all = false, more = function () { draw(); if (enter) pick(); };
    /* Enter waits for the words of spreadsheets and slides, when nothing else is found */
    var enter = false, pick = function () { var f = $(".pk-l button", b) || (App.seenBusy() ? null : $(".pk-new button", b)); enter = !f && App.seenBusy(); if (f) f.click(); };
    draw(); q.addEventListener("input", function () { enter = false; draw(); }); q.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); pick(); } });
    d.addEventListener("click", function (e) {
      if (e.target === d || (e.target as HTMLElement).closest("[data-x]")) return d.close(); var t = (e.target as HTMLElement).closest("[data-t]"), n = (e.target as HTMLElement).closest("[data-n]"); if ((e.target as HTMLElement).closest("[data-all]")) { all = true; return draw(); }
      if (n) { d.close(); addPane(n.dataset.n, at); } if (t) { d.close(); App.nameNew(t.dataset.t, { side: at }); }
    });
    d.addEventListener("close", function () { App.seenFor(more, null); d.remove(); }); document.body.appendChild(d); d.showModal(); q.focus();
  }
  function splitAway() { var tab = U.sideTab, ai = !$("#ai").hidden && (U.aiView || "dock") === "dock"; setSplit(false); U.away = ai ? 2 : 1; U.sideTab = tab; if (ai) App.togglePane("ai", false); saveLayout(); }
  function splitBack() { var tab = U.sideTab, ai = U.away === 2; setSplit(true); if (ai) App.togglePane("ai", true); U.sideTab = tab; saveLayout(); syncTabs(); }
  var thin = App.small(); addEventListener("resize", function () { var now = App.small(); if (now === thin || App.PANE) return; thin = now; if (now && U.split) splitAway(); else if (!now && U.away) splitBack(); });
  function setSplit(on: boolean) {
    if (on && !U.split) U.sideTab = "split"; if (bigPanel) bigPanel(); U.split = !!on; U.away = 0;
    if (on && panes().length && panes().every(function (x: Pane) { return x.m; }) && $("#split") && $("#split").hidden) panes().forEach(function (x: Pane) { delete x.m; });
    if (on && !panes().length) panes().push({ k: uid(), t: "drop" });
    saveLayout();
    var pane = $("#split");
    if (on && !pane) {
      pane = el("section", "split"); pane.id = "split"; pane.setAttribute("aria-label", "Split view");
      pane.innerHTML = '<div class="rz rz-split" aria-hidden="true"></div><header class="sp-top"><b>' + ic("split") + 'Split view</b><div class="sp-tabs" role="tablist"><button type="button" role="tab" data-sp="tab-split">' + ic("split") + 'Split view</button><button type="button" role="tab" data-sp="tab-ai">' + ic("spark") + 'AI</button></div><span class="sp"></span>' +
        '<button type="button" class="ib" data-sp="aimenu" aria-label="Chat menu" data-tip="Chat">' + ic("more") + '</button>' +
        '<button type="button" class="ib" data-sp="addtop" aria-label="Add a panel" data-tip="Add a panel">' + ic("plus") + '</button>' +
        '<button type="button" class="ib sp-aiwin" data-win="min" aria-label="Minimize" data-tip="Minimize">' + ic("minus") + '</button><button type="button" class="ib sp-aiwin" data-win="max" aria-label="Maximize" data-tip="Maximize">' + ic("winMax") + '</button>' +
        '<button type="button" class="ib" data-sp="close" aria-label="Close split view" data-tip="Close">' + ic("x") + '</button></header>' +
        '<div class="sp-body"><div class="sp-pin" hidden></div><div class="rz-pin" hidden aria-hidden="true"></div><div class="sp-scroll"><div class="sp-list"></div><button type="button" class="sp-add" data-sp="add">' + ic("plus") + '<span>Add a panel</span></button></div></div>';
      $("#main").after(pane);
      pane.addEventListener("click", function (e) {
        if (Date.now() - sorted < 250) return; /* the click that ends a drag */
        var hd = (e.target as HTMLElement).closest(".sp-ch"); if (hd && !(e.target as HTMLElement).closest("button")) { if (hd.closest(".sp-full,.tile")) return; var fb0 = $(".sp-fold", hd); if (fb0) fb0.click(); return; }
        var b = (e.target as HTMLElement).closest("[data-sp]"); if (!b) return;
        var a = b.getAttribute("data-sp"), card = b.closest(".sp-card"), P = panes(), it = ((card && P.filter(function (x: any) { return x.k === card!.getAttribute("data-k"); })[0]) as Folder);
        if (a === "tab-split" || a === "tab-ai") return sideTab(a.slice(4)); if (a === "aimenu") return aiChatMenu(b);
        if (a === "close") return app.classList.contains("tab-ai") ? togglePane("ai", false) : setSplit(false);
        if (a === "add" || a === "addtop") return menuAt(b, [
          ["notes", "A note, lesson or template", function () { panePick(true); }],
          ["globe", "Browser", function () { var w = { k: uid(), t: "web" }; P.push(w); saveLayout(); renderPanes(true); setTimeout(function () { var q = $('#split .sp-card[data-k="' + w.k + '"] .sp-url'); if (q) q.focus({ preventScroll: true }); }, 60); }],
          ["file", "A file (drop it in)", function () { P.push({ k: uid(), t: "drop" }); saveLayout(); renderPanes(true); }],
          ["upload", "Upload from this computer", function () { spPick(function (fl) { spSave(fl); }); }],
          ["notes", "Notepad", function () { P.push({ k: uid(), t: "text", text: "" }); saveLayout(); renderPanes(true); setTimeout(function () { var l = $("#split .sp-list"); var ta = l && l.lastElementChild && $("textarea", l.lastElementChild); if (ta) ta.focus(); }, 60); }],
          ["paste", "Paste", function () { spPasteClipboard(); }, MOD + "V"]
        ], a === "addtop" ? { right: true } : { above: true });
        if (!it) return;
        if (a === "fold") { it.c = ((!it.c) as unknown as (string | undefined)); saveLayout(); renderPanes(); var ff = $("iframe.sp-frame", card); if (!it.c && ff && ff._go) setTimeout(ff._go, 60); return; }
        if (a === "more") return menuAt(b, spMenu(it, card), { right: true });
        if (a === "small") return bigPanel && bigPanel(); if (a === "pin") return spPin(it, false);
        if (a === "x") { if (it.p) return; P.splice(P.indexOf(it as unknown as Pane), 1); saveLayout(); if (!P.length) setSplit(false); else renderPanes(); }
        if (a === "pick") return panePick((it as any).k); if (a === "up") spPick(function (fl) { spSave(fl, it); });
        if (a === "choose") {
          var fl = Object.keys(App.FILES).map(function (k) { return App.FILES[k]; }).filter(function (f) { return !f.trashed && !f.att; }).sort(function (x, y) { return (y.updated || 0) - (x.updated || 0); }).slice(0, 14);
          if (!fl.length) return toast("No files yet. Drop one in, or upload it.");
          menuAt(b, ["Your files"].concat(fl.map(function (f: HTMLInputElement) { return [null, f.name, function () { (it as any).t = "file"; it.id = f.id; saveLayout(); renderPanes(); }]; } as any)));
        }
      });
      /* drop files: on an empty panel it fills that panel, anywhere else it adds a new one */
      var over = function (e: DragEvent) { var dt = e.dataTransfer; if (!dt || !(dt.types.indexOf("Files") >= 0 || dt.types.indexOf("text/x-node") >= 0 || (App.webDrag(e) && !picOut))) return; e.preventDefault(); dt.dropEffect = "copy"; pane.classList.add("sp-over"); var c = (e.target as HTMLElement).closest(".sp-drop"); $$(".sp-drop.on", pane).forEach(function (x) { if (x !== c) x.classList.remove("on"); }); if (c) c.classList.add("on"); };
      pane.addEventListener("dragover", over); pane.addEventListener("dragenter", over);
      pane.addEventListener("dragleave", function (e) { if (!pane.contains(e.relatedTarget as Node)) { pane.classList.remove("sp-over"); $$(".sp-drop.on", pane).forEach(function (x) { x.classList.remove("on"); }); } });
      pane.addEventListener("drop", function (e) {
        var dt = e.dataTransfer; if (!dt) return;
        pane.classList.remove("sp-over"); $$(".sp-drop.on", pane).forEach(function (x) { x.classList.remove("on"); });
        var card = (e.target as HTMLElement).closest(".sp-card"), P = panes(), slot = ((card && P.filter(function (x: Pane) { return x.k === card!.getAttribute("data-k") && x.t === "drop"; })[0]) as Task);
        var node = null; try { node = JSON.parse(dt.getData("text/x-node") || "null"); } catch (x) {}
        if (node || (dt.files && dt.files.length)) { e.preventDefault(); e.stopPropagation(); }
        if (node && node.k === "file" && App.FILES[node.id]) { if (slot) { slot.t = "file"; slot.id = node.id; } else P.push({ k: uid(), t: "file", id: node.id }); saveLayout(); renderPanes(true); return; }
        if (node && node.k === "note" && App.N[node.id]) return App.cur && App.cur.id === node.id ? toast("This note is already open on the left") : addPane(node.id, slot ? (slot as any).k : true); if (node) return toast("Drop a note or a file here.");
        if (dt.files && dt.files.length) return spSave(dt.files, slot); if (!App.webDrag(e) || picOut) return; e.preventDefault(); e.stopPropagation(); var w = App.webOf(dt);
        if (!w.link) return spAddText(w.text); if (slot) { slot.t = "web"; (slot as any).url = w.link; } else P.push({ k: uid(), t: "web", url: w.link } as Pane); saveLayout(); renderPanes(true);
      });
      $(".rz-split", pane).addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        e.preventDefault(); var rz = e.currentTarget as HTMLElement; rz.setPointerCapture(e.pointerId); document.body.classList.add("resizing"); pane.classList.add("sp-drag");
        var right = pane.getBoundingClientRect().right, w0 = pane.offsetWidth, mainMin = 420;
        var maxW = function () { return Math.max(320, right - ($("#main").getBoundingClientRect().left) - mainMin); };
        var done = false;
        var mv = function (ev: PointerEvent) {
          if (done) return;
          var w = right - ev.clientX;
          if (w < 240) { done = true; app.style.setProperty("--split-w", w0 + "px"); U.splitW = w0; up(); holdNoSelect(); setSplit(false); return; }
          rz.classList.toggle("fold", w < 300);
          w = clamp(w, 320, maxW()); app.style.setProperty("--split-w", w + "px"); U.splitW = w;
        };
        var up = function () { rz.removeEventListener("pointermove", mv); rz.removeEventListener("pointerup", up); rz.removeEventListener("pointercancel", up); rz.classList.remove("fold"); document.body.classList.remove("resizing"); pane.classList.remove("sp-drag"); saveLayout(); };
        rz.addEventListener("pointermove", mv); rz.addEventListener("pointerup", up); rz.addEventListener("pointercancel", up);
      });
      pane.addEventListener("pointerdown", spSort); pane.addEventListener("pointerdown", spTall); pane.addEventListener("dblclick", function (e) { var c = (e.target as HTMLElement).closest(".rz-card"), it = c && spOf(c); if (!it) return; delete it.h; saveLayout(); spHeight(c!.parentNode, it); });
      /* the pinned panel: drag the bar under it to make it taller or shorter, double-click for half */
      $(".rz-pin", pane).addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return; e.preventDefault(); var rz = e.currentTarget as HTMLElement, body = $(".sp-body", pane), box = $(".sp-pin", pane); rz.setPointerCapture(e.pointerId); document.body.classList.add("resizing-y"); pane.classList.add("sp-drag"); rz.classList.add("on");
        var dy = e.clientY - box.getBoundingClientRect().bottom, mv = function (ev: PointerEvent) { var r = body.getBoundingClientRect(); U.pinH = Math.round(clamp((ev.clientY - dy - r.top) / r.height * 100, Math.min(60, 130 / r.height * 100), 100 - Math.min(40, 90 / r.height * 100)) * 10) / 10; box.style.flexBasis = U.pinH + "%"; };
        var up = function () { rz.removeEventListener("pointermove", mv); rz.removeEventListener("pointerup", up); rz.removeEventListener("pointercancel", up); document.body.classList.remove("resizing-y"); pane.classList.remove("sp-drag"); rz.classList.remove("on"); saveLayout(); }; rz.addEventListener("pointermove", mv); rz.addEventListener("pointerup", up); rz.addEventListener("pointercancel", up);
      });
      $(".rz-pin", pane).addEventListener("dblclick", function () { delete U.pinH; $(".sp-pin", pane).style.flexBasis = "50%"; saveLayout(); });
      $(".rz-split", pane).addEventListener("dblclick", function () { U.splitW = 0; app.style.removeProperty("--split-w"); saveLayout(); });
    }
    if (U.splitW) app.style.setProperty("--split-w", U.splitW + "px");
    if (pane) { pane.hidden = !on; if (on) renderPanes(); }
    app.classList.toggle("split-on", !!on); syncTabs();
  }
  var sorted = 0;
  function spSort(e: PointerEvent) {
    var hd = (e.target as HTMLElement).closest(".sp-list .sp-ch"); if (!hd || (bigPanel as any) || e.button || e.pointerType === "touch" || (e.target as HTMLElement).closest("button")) return;
    var pane = $("#split"), list = $(".sp-list", pane), card = hd.parentNode as HTMLElement, rows: HTMLElement[] = $$(".sp-card:not(.tile)", list), from = rows.indexOf(card), to = from, step = 0, base = 0, k = card.getAttribute("data-k")!;
    var rest = function () { to = from; rows.forEach(function (c) { c.style.transform = ""; }); };
    App.tileDrag(e, k, ($("b", hd) as HTMLElement).textContent || "", from < 0 ? null : {
      rows: rows.length, rest: rest,
      begin: function () { pane.classList.add("sp-sort", "sp-drag"); card.classList.add("lift"); var a = card.getBoundingClientRect(), b = (rows[from + 1] || rows[from - 1] || card).getBoundingClientRect(); step = Math.abs(b.top - a.top); base = a.top + a.height / 2; },
      move: function (ev: PointerEvent) {
        var lo = -from * step, hi = (rows.length - 1 - from) * step, d = clamp(ev.clientY - base, lo - 14, hi + 14); to = clamp(from + Math.round(d / step), 0, rows.length - 1); card.style.transform = "translateY(" + d + "px)";
        rows.forEach(function (c, i) { if (c !== card) c.style.transform = i > from && i <= to ? "translateY(" + -step + "px)" : i < from && i >= to ? "translateY(" + step + "px)" : ""; });
      },
      end: function () { pane.classList.remove("sp-sort", "sp-drag"); card.classList.remove("lift"); var n = to; rest(); to = n; },
      drop: function () { sorted = Date.now(); spPlace(k, to); }
    });
  }
  function inList() { return panes().filter(function (x: Pane) { return !x.p && !App.tileHas(x.k!); }); }
  function spPlace(k: string, to: number) { if (bigPanel) bigPanel(); var P = panes(), L = inList(), rest = P.filter(function (x: Pane) { return L.indexOf(x) < 0; }), it = L.filter(function (x: any) { return x.k === k; })[0]; if (!it || L.indexOf(it) === to) return; L.splice(L.indexOf(it), 1); L.splice(to, 0, it); [].splice.apply(P, [0, P.length].concat(rest, L) as any); saveLayout(); renderPanes(); var c = $('#split .sp-card[data-k="' + k + '"]'); if (c) c.scrollIntoView({ block: "nearest" }); }
  /* a panel, large in the middle with the rest faded. It stays where it is in the page (only its style changes), so a site or a PDF doesn't load again */
  var bigPanel: (() => void) = null!;
  function spFull(card: any, it: Folder) {
    if (bigPanel) bigPanel(); if (it.c) { it.c = ((false) as unknown as (string | undefined)); saveLayout(); renderPanes(); } var pane = $("#split"), sc = $(".sp-scroll", pane), y = sc.scrollTop, bd = el("div", "sp-fade"); pane.appendChild(bd); (card.classList as HTMLSelectElement).add("sp-full" as unknown as (HTMLOptionElement | HTMLOptGroupElement)); card.setAttribute("role", "dialog"); hideBubble();
    var key = function (e: KeyboardEvent) { if (e.key !== "Escape" || App.pops.length) return; e.preventDefault(); e.stopPropagation(); shut(); };
    var shut = function () { bigPanel = null!; bd.remove(); (card.classList.remove)("sp-full"); card.removeAttribute("role"); document.removeEventListener("keydown", key, true); sc.scrollTop = y; };
    bd.addEventListener("click", shut); document.addEventListener("keydown", key, true); bigPanel = shut; var f = $('[data-sp="small"]', card); if (f) f.focus({ preventScroll: true });
  }
  function spOf(x: HTMLElement) { var k = x.closest(".sp-card")!.getAttribute("data-k"); return panes().filter(function (p: any) { return p.k === k; })[0]; }
  /* how tall a panel is: its own size until you drag the edge under it; a double-click there gives that back */
  function spHeight(card: ParentNode | null, it: Pane) { var b = $(".sp-cb", card); (card as HTMLElement).classList.toggle("sp-sized", !!it.h); b.style.height = it.h ? it.h + "px" : ""; b.style.minHeight = it.h ? "0" : ""; if (!it.h && (card as HTMLElement)._fit) (card as HTMLElement)._fit!(); }
  function spTall(e: PointerEvent) {
    var rz = (e.target as HTMLElement).closest(".rz-card"); if (!rz || e.button) return; e.preventDefault(); e.stopPropagation(); var pane = $("#split"), sc = $(".sp-scroll", pane), card = rz.parentNode, it = spOf(rz), y0 = e.clientY, s0 = sc.scrollTop, h0 = $(".sp-cb", card).offsetHeight; if (!it) return;
    rz.setPointerCapture(e.pointerId); pane.classList.add("sp-drag", "sp-tall"); document.body.classList.add("resizing-y"); rz.classList.add("on"); var y = y0, roll: NodeJS.Timeout | number = 0;
    var set = function () { var h = Math.round(clamp(h0 + y - y0 + sc.scrollTop - s0, 90, 3000)); if (h !== h0 || it.h) { it.h = h; spHeight(card, it); } }, mv = function (ev: PointerEvent) { y = ev.clientY; set(); };
    /* held at the bottom of the window, it keeps growing */
    roll = setInterval(function () { var b = sc.getBoundingClientRect().bottom; if (y > b - 26 && y !== y0) { it.h = (it.h || h0) + 10; spHeight(card, it); sc.scrollTop += 10; } }, 16);
    var up = function () { clearInterval(roll); rz!.removeEventListener("pointermove", mv); rz!.removeEventListener("pointerup", up); rz!.removeEventListener("pointercancel", up); pane.classList.remove("sp-drag", "sp-tall"); document.body.classList.remove("resizing-y"); rz!.classList.remove("on"); saveLayout(); }; rz.addEventListener("pointermove", mv); rz.addEventListener("pointerup", up); rz.addEventListener("pointercancel", up);
  }
  /* the ... of a panel */
  function spMenu(it: Folder, card: HTMLElement | null) {
    var pin: (string | (() => void))[] | (string | (() => void))[][] = [it.p ? "x" : "pin", it.p ? "Unpin" : "Pin to the top", function () { spPin(it, !it.p); }], fr = $("iframe", card), L = inList(), at = L.indexOf(it as unknown as Pane), tiled = App.tileHas((it as any).k), full = card!.classList.contains("sp-full") ? ["expand", "Leave full screen", function () { if (bigPanel) bigPanel(); }] : ["expand", "Full screen", function () { spFull(card, it); }];
    pin = tiled ? [] : [pin]; if (App.tileOn()) { (pin as any[]).push(["split", "Snap", function () { if (bigPanel) bigPanel(); if (it.p) spPin(it, false); App.snapMenu((it as any).k, $('[data-sp="more"]', card)); }]); if (tiled) (pin as any[]).push(["down", "Back to the column", function () { App.untile((it as any).k); }]); }
    if (at > 0) pin.push(["up", "Move up", function () { spPlace((it as any).k, at - 1); }]); if (at >= 0 && at < L.length - 1) pin.push(["down", "Move down", function () { spPlace((it as any).k, at + 1); }]);
    if ((it as any).t === "file") return (pin as any[]).concat([null, full, ["folderOpen", "Show in files", function () { revealFile(it.id); }]]);
    if ((it as any).t === "note") return (pin as any[]).concat([null, full, ["notes", "Open on the left", function () { var id = it.id, P = panes(); if (card!._kill) { card!._kill(); card!._kill = null!; } P.splice(P.indexOf(it as unknown as Pane), 1); saveLayout(); renderPanes(); loadAll(); if (App.N[id]) openNote(id); if (!P.length) setSplit(false); }]]);
    if ((it as any).t === "web") return (pin as any[]).concat([null, full, ["plus", "New tab", function () { card!._newTab!(); }], ["history", "History", function () { card!._hist!(); }], ["search", "Search suggestions", function () { return NoteWeb.hints(!NoteWeb.hints()); }, "", NoteWeb.hints()]], (it as any).url ? [["grid", "Start page", function () { card!._home!(); }]].concat(!REAL && (card!._copied!() || liveSites().indexOf(siteOf((it as any).url)) >= 0) ? [["globe", card!._copied!() ? "Show the live page" : "Show the page to drag from", function () { card!._live!(); }]] as any : [], [["ext", "Open in a new tab", function () { window.open((it as any).url, "_blank", "noopener"); }], ["copy", "Copy the link", function () { if (navigator.clipboard) navigator.clipboard.writeText((it as any).url).then(function () { toast("Copied"); }); }]]) : []);
    return (pin as any[]).concat([null, full, ["copy", "Copy the text", function () { if (navigator.clipboard) navigator.clipboard.writeText((it as any).text || "").then(function () { toast("Copied"); }); }],
      ["notes", "Save as a note", function () { var body = String((it as any).text || ""); if (newNote("blank")) setTimeout(function () { if (!App.cur) return; var lines = body.split("\n"); (($("#title")) as HTMLInputElement).value = ((it as any).name || lines[0] || "Pasted text").slice(0, 80); $("#title").dispatchEvent(new Event("input", { bubbles: true })); (App.ed as HTMLElement).innerHTML = body.split(/\n{2,}/).map(function (p) { return "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>"; }).join("") || "<p><br></p>"; onEdit(); toast("Saved as a note"); }, 80); }]]);
  }
  /* one panel can be pinned: it stays on top (half the height, or as tall as you drag it), can fold but not close, and the rest scrolls under it */
  function spPin(it: Pane | Folder, on: boolean) { if (bigPanel) bigPanel(); panes().forEach(function (x: Pane) { delete x.p; }); if (on) { it.p = 1; it.c = ((false) as unknown as (string | number | undefined)); } saveLayout(); renderPanes(); }
  /* moving a frame in the page makes it load again; newer browsers can move it without that */
  function spMove(box: any, card: HTMLElement, ref: HTMLElement | null) { if (card.isConnected && box.moveBefore) try { box.moveBefore(card, ref); return; } catch (x) {} box.insertBefore(card, ref); }

  /* ---------- a small browser in a panel. Some sites refuse to be shown inside another page: the server looks at that first (api/frame) */
  var WEB = [["https://www.google.com/webhp?igu=1", "Google"], ["https://en.wikipedia.org/wiki/Main_Page", "Wikipedia"], ["https://www.desmos.com/calculator", "Desmos"], ["https://www.geogebra.org/calculator", "GeoGebra"], ["https://excalidraw.com/", "Excalidraw"], ["https://docs.python.org/3/", "Python docs"]];
  var REAL = !!(window.spacebarDesktop && spacebarDesktop.web);
  if (REAL) { WEB[0][0] = "https://www.google.com/"; WEB.unshift(["https://chatgpt.com/", "ChatGPT"]); spacebarDesktop.web!.on(function (page, url) { $$("#split .sp-card").some(function (c) { return !!c._opened && c._opened(page, url); }); }); }
  function webAddr(t: string) {
    t = String(t || "").trim(); if (!t) return ""; if (/^(https?:\/\/)?(www\.)?google\.com\/?$/i.test(t)) return WEB[REAL ? 1 : 0][0]; if (/^https?:\/\//i.test(t)) { try { return new URL(t).href; } catch (x) { return ""; } }
    if (/^(localhost|127\.0\.0\.1)(:\d+)?([\/?#]|$)/i.test(t)) return "http://" + t; if (!/\s/.test(t) && /^[^\s\/?#@]+\.[a-z\u0080-\uffff]{2,}(:\d+)?([\/?#]|$)/i.test(t)) { try { return new URL("https://" + t).href; } catch (x) {} }
    return webFind(t);
  }
  function webFind(q: string) { return "https://www.google.com/search?" + (REAL ? "" : "igu=1&") + "q=" + encodeURIComponent(q); }
  function webSays(u: string) { try { var x = new URL(u), q = /(^|\.)google\./.test(x.hostname) && x.searchParams.get("q"); return { q: q || "", bar: q || (/igu=1/.test(x.search) ? "" : x.host.replace(/^www\./, "") + (x.pathname === "/" ? "" : x.pathname) + x.search), name: q || x.hostname.replace(/^www\./, "") }; } catch (e) { return { q: "", bar: "", name: "Browser" }; } }
  /* the pictures of the page in front, in a row under the address: a browser never lets a picture be dragged out of another site's page into ours, but these are ours to drag.
     The row comes by itself when a page has pictures; the button puts it away, and that is remembered */
  var PICS_OFF = "hub-web-pics";
  var picOut = false; document.addEventListener("dragend", function () { picOut = false; }, true);
  function webPics(card: HTMLElement) {
    var row = $(".sp-pics", card), btn = $('[data-web="pics"]', card), url = "", turn = 0, seen: Record<string, WebPic[]> = {}, on = function () { try { return App.LS.getItem(PICS_OFF) !== "0"; } catch (e) { return true; } };
    var paint = function (l: WebPic[]) {
      row.hidden = !on() || !l.length; row.scrollLeft = 0; row.replaceChildren.apply(row, l.map(function (p) { var i = el("img"); i.src = p.t; i.alt = p.a; i.draggable = true; i.tabIndex = 0; i.setAttribute("role", "button"); i.setAttribute("data-u", p.u); if (p.a) i.title = p.a; i.addEventListener("load", function () { if (i.naturalWidth < 40 || i.naturalHeight < 40) i.remove(); row.hidden = !on() || !row.children.length; }); i.addEventListener("error", function () { i.remove(); row.hidden = !on() || !row.children.length; }); return i; }));
      btn.setAttribute("aria-pressed", row.hidden ? "false" : "true"); btn.classList.toggle("on", !row.hidden);
    };
    var show = function (u: string, asked?: boolean) {
      url = u; var my = ++turn; if (!/^https?:/.test(u) || /^https?:\/\/(localhost|127\.0\.0\.1)\b/.test(u) || (!on() && !asked)) return paint([]);
      if (seen[u]) return paint(seen[u]); paint([]); WebPics.list(u).then(function (l) { if (my !== turn) return; seen[u] = l; paint(l); if (asked && !l.length) toast("No pictures found here. Copy one on the page, then paste it."); }).catch(function () { if (asked && my === turn) toast("The pictures couldn\u2019t be read."); });
    };
    row.addEventListener("dragstart", function (e) { var i = e.target as HTMLImageElement, dt = e.dataTransfer!, u = i.getAttribute("data-u"); if (!u) return; picOut = true; dt.effectAllowed = "copy"; dt.setData("text/uri-list", u); dt.setData("text/plain", u); dt.setData("text/html", '<img src="' + esc(u) + '" alt="' + esc(i.alt) + '">'); });
    var put = function (t: EventTarget | null) { var u = (t as HTMLElement).getAttribute && (t as HTMLElement).getAttribute("data-u"); if (!u) return; if (!App.cur || App.cur.trashed || !App.ed.isConnected) return toast("Open a note first."); App.webPic(u, App.noteSpot()); };
    row.addEventListener("click", function (e) { put(e.target); }); row.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); put(e.target); } });
    return { show: function (u: string) { if (u === url) return; if (REAL) { url = u; turn++; paint([]); } else show(u); }, flip: function () { var now = row.hidden; try { App.LS.setItem(PICS_OFF, now ? "1" : "0"); } catch (e) {} show(url, !!now); } };
  }
  /* sites whose own page is wanted instead of our copy of it */
  var LIVE = "hub-web-live";
  function liveSites(): string[] { try { var l = JSON.parse(App.LS.getItem(LIVE) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function siteOf(u: string) { try { return new URL(u).hostname; } catch (e) { return ""; } }
  /* does a copy look like a page, with its scripts off? Not when its text is hidden, its style is missing or an icon fills the panel */
  function looksRight(d: Document, busy: boolean) {
    var H = d.defaultView!.innerHeight, W = d.documentElement.clientWidth, P = ([] as HTMLElement[]).filter.call(d.querySelectorAll("p"), function (p) { return p.textContent.trim().length > 80; }), b = getComputedStyle(d.body), a = d.querySelector("a[href]");
    if (d.body.innerText.trim().length < 400) return false;
    if (P.length && !P.some(function (p) { var r = p.getBoundingClientRect(); return r.width > 120 && r.height > 10 && r.top < H * 3 && (!p.checkVisibility || p.checkVisibility({ opacityProperty: true, visibilityProperty: true })); })) return false;
    if (busy && /^"?times/i.test(b.fontFamily) && a && getComputedStyle(a).color === "rgb(0, 0, 238)") return false;
    return !([] as Element[]).some.call(d.querySelectorAll("svg"), function (s) { var r = s.getBoundingClientRect(); return !s.closest("figure") && s.querySelectorAll("*").length < 4 && r.width > W * 0.5 && r.height > H * 0.25 && r.top < H; });
  }
  /* the browser: tabs, each with its own page, history and size. it.tabs = [{ url, z }], it.at = the one in front (its url and size are also it.url, it.z) */
  function webPanel(card: HTMLElement, it: Pane) {
    var bar = $(".sp-url", card), wrap = $(".sp-page", card), nm = $(".sp-tn", card), bk = $('[data-web="back"]', card), ZS = [30, 40, 50, 60, 70, 80, 90, 100, 110, 125, 150, 175, 200], strip = el("div", "sp-tabs"), T: TState[] = [], at = 0, pics = webPics(card);
    strip.setAttribute("role", "tablist"); $(".sp-nav", card).before(strip);
    var keep = function () { var a = T[at]; it.tabs = T.map(function (t) { return t.d; }); it.at = at; it.url = a ? a.d.url : ""; it.z = a ? a.d.z : undefined; saveLayout(); };
    /* a smaller page also gets more room, so a site can show its wide layout in a narrow panel */
    var scale = function () { var t = T[at], z = (t.d.z || 100) / 100, f = $("iframe", t.box); $(".sp-zoom .z", card).textContent = Math.round(z * 100) + "%"; $(".sp-zoom", card).hidden = !t.d.url; var rd = $(".sp-read", t.box); if (rd) rd.style.fontSize = 16 * z + "px"; if (t.real) try { t.real.setZoomFactor(z); } catch (e) {} if (f) { f.style.width = f.style.height = 100 / z + "%"; f.style.transform = z === 1 ? "" : "scale(" + z + ")"; } };
    var zoom = function (d: number) { var t = T[at], z = t.d.z || 100, n = d ? ZS.filter(function (x) { return d > 0 ? x > z : x < z; }) : [100]; if (!n.length) return; t.d.z = d < 0 ? n[n.length - 1] : n[0]; if (t.d.z === 100) delete t.d.z; scale(); keep(); };
    var canBack = function (t: TState) { try { return !!t.real && t.real.isConnected && t.real.canGoBack(); } catch (e) { return false; } };
    var name = function (t: TState) { return t.d.url ? webSays(t.d.url).name : t.hist ? "History" : "New tab"; };
    var tabs = function () { var h = T.map(function (t, i) { return '<div class="sp-tb' + (i === at ? " on" : "") + (t.busy ? " busy" : "") + '" role="tab" tabindex="0" aria-selected="' + (i === at) + '" data-tab="' + i + '" data-tip="' + esc(name(t)) + '"><span>' + esc(name(t)) + '</span><button type="button" data-shut="' + i + '" aria-label="Close this tab">' + ic("x") + "</button></div>"; }).join("") + '<button type="button" class="ib" data-web="new" aria-label="New tab" data-tip="New tab">' + ic("plus") + "</button>"; if (h !== strip._h) strip.innerHTML = strip._h = h; /* the same strip stays: a click that takes the focus off the address must still land */ };
    var head = function () { var t = T[at]; if (!t) return; if (document.activeElement !== bar) (bar as HTMLInputElement).value = webSays(t.d.url!).bar; nm.textContent = T.length > 1 || !t.d.url ? "Browser" : name(t); (bk as HTMLInputElement).disabled = !t.past.length && t.loads < 2 && !t.hist && !canBack(t); card.classList.toggle("sp-busy", t.busy); var tx = $('[data-web="text"]', card) as HTMLButtonElement; tx.disabled = !t.d.url; tx.setAttribute("aria-pressed", t.text ? "true" : "false"); tx.classList.toggle("on", !!t.text); pics.show(t.d.url || ""); scale(); tabs(); };
    var front = function (i: number) { at = clamp(i, 0, T.length - 1); T.forEach(function (t, k) { t.box.hidden = k !== at; }); if (!T[at].fresh) { T[at].fresh = true; T[at].go(T[at].d.url || "", true); } head(); keep(); };
    var open = function (u: string, z?: number | undefined) {
      var t: TState = { d: { url: u || "", z: z }, past: [], loads: 0, busy: false, fresh: false, box: el("div", "sp-one") } as unknown as TState, box = t.box, turn = 0; box.hidden = true; wrap.appendChild(box); T.push(t);
      var paint = function () { if (T[at] === t) head(); else tabs(); };
      var say = function (h: string, b: string, u?: number, i?: string) { box.innerHTML = '<div class="sp-say">' + ic(i || "globe") + "<b>" + esc(h) + "</b><span>" + esc(b) + "</span>" + (u ? '<button type="button" class="btn primary" data-web="out">Open in a new tab</button>' : "") + "</div>"; };
      var real = function (u: string, log: boolean) {
        var bad = function (h: string, b: string) { good(); t.busy = false; var d = el("div", "sp-bad"); d.innerHTML = '<div class="sp-say">' + ic("globe") + "<b>" + esc(h) + "</b><span>" + esc(b) + "</span></div>"; box.appendChild(d); paint(); }, good = function () { var d = $(".sp-bad", box); if (d) d.remove(); };
        u = u.replace(/([?&])igu=1(&|$)/, "$1").replace(/[?&]$/, ""); good(); if (document.activeElement === bar) bar.blur(); t.d.url = u; t.busy = true; keep();
        if (t.real && t.real.isConnected) { var w = t.real; try { if (w.getURL() === u) w.reload(); else w.loadURL(u).catch(function () {}); } catch (e) { w.src = u; } return paint(); }
        var f = t.real = document.createElement("webview") as unknown as WebPage; f.className = "sp-frame"; f.setAttribute("partition", "persist:web"); f.setAttribute("allowpopups", ""); f.setAttribute("aria-label", "Web page"); f.src = u;
        var moved = function (to: string) { if (t.real !== f || !/^https?:/.test(to)) return; var same = to === t.d.url; t.d.url = to; keep(); paint(); if (log) NoteWeb.visit(to); log = true; if (t.text && !same) t.words(true); };
        f.addEventListener("did-start-loading", function () { good(); t.busy = true; paint(); }); f.addEventListener("did-stop-loading", function () { t.busy = false; paint(); }); f.addEventListener("dom-ready", function () { scale(); });
        f.addEventListener("did-navigate", function (e) { moved((e as any).url); }); f.addEventListener("did-navigate-in-page", function (e) { if ((e as any).isMainFrame) moved((e as any).url); });
        f.addEventListener("did-fail-load", function (e) { var x = e as any; if (!x.isMainFrame || x.errorCode === -3) return; if (!navigator.onLine) bad("You\u2019re offline", "Pages need the internet."); else if (x.errorCode === -105) bad("That address can\u2019t be found", "Check the spelling."); else bad("This page didn\u2019t open", x.errorDescription || "Try again."); });
        f.addEventListener("render-process-gone", function () { bad("This page stopped", "Reload it."); });
        box.replaceChildren(f); paint();
      };
      var show = function (src: string) { var f = document.createElement("iframe"); f.className = "sp-frame"; f.title = "Web page"; f.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads allow-presentation"); f.allow = "fullscreen; clipboard-write; encrypted-media; picture-in-picture"; f.src = src; t.loads = 0; f.addEventListener("load", function () { t.loads++; t.busy = false; paint(); }); box.replaceChildren(f); paint(); if (t.text) t.words(true); };
      /* our copy of a page (App.copyPage), so words and pictures can be dragged out of it. Scripts are off in it, so links and searches come through here.
         bad: it can't be used (it needs its scripts to look right, or the browser keeps its clicks from us) */
      var copy = function (p: { url: string; html: string; busy: boolean }, bad: () => void) {
        var f = document.createElement("iframe"), my = turn, tries = 0; f.className = "sp-frame"; f.title = "Web page"; f.setAttribute("sandbox", "allow-same-origin allow-forms"); f.srcdoc = p.html; t.loads = 0; t.copy = true;
        var hash = function (h: string) { var d = f.contentDocument!, id = h.slice(1), x: Element | null = null; try { x = d.getElementById(decodeURIComponent(id)) || d.getElementById(id); } catch (e) {} if (x) x.scrollIntoView(); else if (!id || id === "top") d.defaultView!.scrollTo(0, 0); };
        var wire = function () {
          if (my !== turn || !f.isConnected) return; var d = f.contentDocument; if (!d || d.URL !== "about:srcdoc" || !d.body || d.readyState === "loading") { if (++tries > 200) return bad(); setTimeout(wire, 40); return; }
          if (!f.clientWidth) { setTimeout(wire, 300); return; } /* out of sight: nothing to measure yet */
          if (tries < 60 && ([] as HTMLLinkElement[]).some.call(d.querySelectorAll('link[rel~="stylesheet"]:not([media="print"]):not([disabled])'), function (l) { return !l.sheet; })) { tries++; setTimeout(wire, 40); return; }
          var heard = false; d.addEventListener("hub-try", function () { heard = true; }); d.dispatchEvent(new Event("hub-try")); if (!heard || !looksRight(d, p.busy)) return bad(); f.style.visibility = ""; if (wait) wait.remove();
          var follow = function (e: MouseEvent) { var a = (e.target as Element).closest && (e.target as Element).closest("a[href],area[href]") as HTMLAnchorElement, h = a && a.href; if (!a || e.button > 1) return; e.preventDefault(); if (typeof h !== "string" || !/^https?:/.test(h)) return; if (e.metaKey || e.ctrlKey || e.button === 1) return fresh(h); var i = h.indexOf("#"); if (i >= 0 && h.slice(0, i) === p.url.split("#")[0]) hash(h.slice(i)); else t.go(h); };
          d.addEventListener("click", follow); d.addEventListener("auxclick", follow);
          d.addEventListener("submit", function (e) { e.preventDefault(); var m = e.target as HTMLFormElement, u: URL; if ((m.getAttribute("method") || "get").toLowerCase() !== "get") return toast("Use the live page for this. It\u2019s in the panel menu."); try { u = new URL(m.getAttribute("action") || p.url, p.url); } catch (x) { return; } u.search = ""; new FormData(m).forEach(function (v, k) { if (typeof v === "string") u.searchParams.append(k, v); }); if (/^https?:$/.test(u.protocol)) t.go(u.href); });
          d.addEventListener("dragstart", function () { picOut = true; }); d.addEventListener("dragend", function () { picOut = false; });
          var i = t.d.url!.indexOf("#"), part = i >= 0 ? t.d.url!.slice(i) : ""; t.d.url = p.url.split("#")[0] + part; /* where it really is, after its redirects */ t.loads = 1; t.busy = false; keep(); paint(); if (part) hash(part);
        };
        var wait: HTMLElement | null = HubStates.skeleton("page", 7); wait.classList.add("over"); f.style.visibility = "hidden"; box.replaceChildren(f, wait); paint(); wire(); if (t.text) t.words(true);
      };
      /* the page's words, drawn by us: like its pictures, they can't be dragged out of another site's page, but they can from here */
      t.words = function (on, auto) {
        var old = $(".sp-read", box); if (old) old.remove(); t.text = on && !!t.d.url; t.auto = !!auto; if (!t.text) { if (t.no && !$("iframe", box)) t.no(); return paint(); }
        var r = el("div", "sp-read"); r.tabIndex = 0; r.setAttribute("role", "article"); r.setAttribute("aria-label", "Text of this page"); r.appendChild(HubStates.skeleton("page", 7)); box.appendChild(r); paint();
        r.addEventListener("dragstart", function () { picOut = true; });
        r.addEventListener("click", function (e) { var a = (e.target as HTMLElement).closest("a"), h = a && a.getAttribute("href"); if (!h || !/^https?:/.test(h)) return; e.preventDefault(); if (e.metaKey || e.ctrlKey) fresh(h); else t.go(h); });
        App.readPage(t.d.url!).then(function (p) { if (!r.isConnected) return; if (auto && p.text < 300) throw new Error(); r.innerHTML = "<h1>" + esc(p.title) + "</h1>" + p.body; HubMath.drawAll(r); }).catch(function (e) { if (!r.isConnected) return; t.words(false); if (!auto) App.readFail(e); });
      };
      t.go = function (u, back?: any) {
        t.copy = false; t.no = null; if (t.auto) t.text = t.auto = false; var my = ++turn, log = !back || t.log; t.log = t.hist = false; if (u === "history") { if (t.d.url) t.past.push(t.d.url); t.hist = true; t.d.url = ""; t.loads = 0; t.busy = false; NoteWeb.page(box, { ic: ic, esc: esc, says: webSays, toast: toast, menu: menuAt }); keep(); return paint(); }
        if (!u) { t.d.url = ""; t.loads = 0; t.busy = false; box.innerHTML = '<div class="sp-home">' + WEB.map(function (w) { return '<button type="button" data-url="' + esc(w[0]) + '"><i>' + esc(w[1][0]) + "</i><span>" + esc(w[1]) + "</span></button>"; }).join("") + "</div>"; keep(); return paint(); }
        var x = new URL(u), local = /^(localhost|127\.0\.0\.1)$/.test(x.hostname); if (x.host === location.host) { var own = x.searchParams.get("note"); if (own && App.N[own] && T.length < 2) { it.t = "note"; it.id = own; delete it.url; delete it.tabs; saveLayout(); return renderPanes(); } t.busy = false; paint(); return say("Spacebar is already open", "Add a note or lesson with the + below.", 0, "notes"); }
        if (REAL) return real(u, log);
        if (x.protocol === "http:" && !local && location.protocol === "https:") { x.protocol = "https:"; u = x.href; } if (!back && t.d.url && t.d.url !== u) t.past.push(t.d.url); t.d.url = u; t.loads = 0; t.busy = true; keep(); paint(); if (log && x.host !== location.host) NoteWeb.visit(u);
        var yt = window.HubPlayer && HubPlayer.yt(u); if (yt) return show("https://www.youtube-nocookie.com/embed/" + encodeURIComponent(yt.id) + (yt.t ? "?start=" + parseInt(yt.t, 10) : "")); if (local) return show(u);
        var ours = liveSites().indexOf(x.hostname) >= 0 || webSays(u).q ? Promise.resolve(null) : App.copyPage(u).catch(function () { return null; });
        box.replaceChildren(HubStates.skeleton("page", 7)); fetch("/api/frame", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: u }) }).then(function (r) { return r.ok ? r.json() : { ok: true }; }, function () { return navigator.onLine ? { ok: true } : { ok: false, why: "off" }; }).then(function (r) {
          if (my !== turn) return; var not = function () {
            t.busy = false; paint(); if (r.why === "off") say("You\u2019re offline", "Pages need the internet."); else if (r.why === "missing") say("That address can\u2019t be found", "Check the spelling."); else say(webSays(u).name + " can\u2019t be shown here", "The site doesn\u2019t allow being opened inside other pages.", 1);
          }, live = function (words?: boolean) {
            /* the site's own page, with our words over it when its copy was no good; T shows what is under them */
            if (my !== turn) return; t.copy = false; if (r.ok) { t.busy = true; show(u); if (words && !t.text) t.words(true, true); return; }
            t.no = not; t.busy = false; box.replaceChildren(); t.words(true, !t.text);
          };
          if (!r.ok && r.why !== "blocked") return not(); ours.then(function (p) { if (my !== turn) return; t.only = !r.ok; if (p) copy(p, function () { live(true); }); else live(); });
        });
      };
      return T.length - 1;
    };
    var shut = function (i: number) { var t = T.splice(i, 1)[0]; t.box.remove(); if (!T.length) open(""); front(i < at ? at - 1 : Math.min(at, T.length - 1)); }, fresh = function (u?: string | undefined) { if (T.length >= 12) return toast("That's a lot of tabs. Close one first."); var n = open(u || ""); T[n].log = !!u; front(n); if (!u) bar.focus({ preventScroll: true }); };
    card.addEventListener("click", function (e) {
      var x = (e.target as HTMLElement).closest("[data-shut]"), g = (e.target as HTMLElement).closest("[data-tab]"), t = (e.target as HTMLElement).closest("[data-url]"), b = (e.target as HTMLElement).closest("[data-web]"), c = T[at]; if (x) return shut(+x.getAttribute("data-shut")!); if (g) return front(+g.getAttribute("data-tab")!); if (t) return e.metaKey || e.ctrlKey ? fresh(t.getAttribute("data-url")!) : c.go(t.getAttribute("data-url")!); if (!b) return;
      var w = b.getAttribute("data-web"); if (w === "new") fresh(); if (w === "back") { if (c.hist) return c.go(c.past.pop() || "", true); if (canBack(c)) return c.real!.goBack(); if (c.loads > 1) c.go(c.d.url!, true); else c.go(c.past.pop() || "", true); } if (w === "again") c.go((c.hist ? "history" : c.d.url)!, true); if (w === "out-") zoom(-1); if (w === "in+") zoom(1); if (w === "z1") zoom(0); if (w === "pics") pics.flip(); if (w === "text") c.words(!c.text); if (w === "out") window.open(c.d.url, "_blank", "noopener");
    });
    strip.addEventListener("auxclick", function (e) { var g = (e.target! as HTMLElement).closest("[data-tab]"); if (g && e.button === 1) { e.preventDefault(); shut(+g.getAttribute("data-tab")!); } });
    strip.addEventListener("keydown", function (e) { var g = (e.target! as HTMLElement).closest("[data-tab]"); if (!g || e.target !== g) return; if (e.key === "Enter" || e.key === " ") { e.preventDefault(); front(+g.getAttribute("data-tab")!); } if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); front(at + (e.key === "ArrowRight" ? 1 : -1)); var n = $('[data-tab="' + at + '"]', strip); if (n) n.focus(); } if (e.key === "Delete") { e.preventDefault(); shut(+g.getAttribute("data-tab")!); } });
    NoteWeb.box(bar, $(".sp-nav", card), {
      ic: ic, esc: esc, addr: webAddr, find: webFind, says: webSays, sites: WEB, now: function () { return webSays(T[at].d.url!).bar; }, tabs: function () { return T.map(function (t, i) { return { i: i, url: t.d.url, name: name(t) }; }).filter(function (x) { return x.i !== at; }); },
      go: function (u: string, more: any) { if (more) fresh(u); else T[at].go(u); }, front: front, reset: function (sel: any) { (bar as HTMLInputElement).value = webSays(T[at].d.url!).bar; if (sel) (bar as HTMLInputElement).select(); else head(); }
    });
    card._home = function () { var c = T[at]; if (c.d.url) c.past.push(c.d.url); c.go(""); }; card._newTab = fresh; card._opened = function (page, url) { return T.some(function (t) { try { if (!t.real || t.real.getWebContentsId() !== page) return false; } catch (e) { return false; } fresh(url); return true; }); }; card._copied = function () { return !!T[at].copy && !T[at].only; };
    card._live = function () { var c = T[at], h = siteOf(c.d.url || ""), l = liveSites(), i = l.indexOf(h); if (!h) return; if (i >= 0) l.splice(i, 1); else l.push(h); try { App.LS.setItem(LIVE, JSON.stringify(l.slice(-100))); } catch (e) {} c.go(c.d.url!, true); }; card._hist = function () { T[at].go("history"); };
    var had = Array.isArray(it.tabs) ? it.tabs.filter(function (x) { return x && typeof x.url === "string"; }).slice(0, 12) : []; if (!had.length) had = [{ url: it.url || "", z: it.z }];
    had.forEach(function (x) { open((/^https?:/.test(x.url!) ? x.url : "")!, x.z); }); front(+it.at! || 0);
  }
  /* draw the panels, keeping the ones already there (a Spacebar page keeps its place) */
  function renderPanes(scrollEnd?: boolean) {
    var pane = $("#split"); if (!pane) return;
    var list = $(".sp-list", pane), pinBox = $(".sp-pin", pane), P = panes(), keep: Record<string, number> = {}, at = 0;
    $$(".sp-card", pane).forEach(function (c) { if (!P.some(function (x: Pane) { return x.k === c.getAttribute("data-k"); })) { if (c._kill) c._kill(); c.remove(); } });
    P.forEach(function (it: any) {
      if (it.t === "file" && !App.FILES[it.id]) { if (!App.filesReady) return; it.t = "drop"; delete it.id; delete it.p; saveLayout(); }
      var sig = it.t + ":" + (it.id || ""), card: HTMLElement | null = $('.sp-card[data-k="' + it.k + '"]', pane) as HTMLElement;
      if (card && card.getAttribute("data-sig") !== sig) { if (card._kill) card._kill(); card.remove(); card = null!; }
      if (!card) {
        card = el("div", "sp-card spt-" + it.t); card.setAttribute("data-k", it.k); card.setAttribute("data-sig", sig);
        var tools = (it.t === "drop" ? "" : '<button type="button" class="ib" data-sp="more" aria-label="Panel menu" aria-haspopup="menu">' + ic("more") + "</button>") + '<button type="button" class="ib sp-plus" data-sp="addtop" aria-label="Add a panel" data-tip="Add a panel">' + ic("plus") + '</button><button type="button" class="ib sp-win" data-win="min" aria-label="Minimize" data-tip="Minimize">' + ic("minus") + '</button><button type="button" class="ib sp-win" data-win="max" aria-label="Maximize" data-tip="Maximize">' + ic("winMax") + '</button><button type="button" class="ib sp-unpin" data-sp="pin" aria-label="Unpin" data-tip="Unpin">' + ic("pin") + '</button><button type="button" class="ib sp-small" data-sp="small" aria-label="Close full screen" data-tip="Close full screen">' + ic("x") + '</button><button type="button" class="ib" data-sp="x" aria-label="Close this panel" data-tip="Close">' + ic("x") + "</button>";
        var chev = '<button type="button" class="ib sp-fold" data-sp="fold" aria-label="Collapse or expand" data-tip="Collapse">' + ic("chev") + "</button>";
        if (it.t === "note") {
          var nn = App.N[it.id]; card.innerHTML = '<div class="sp-ch">' + chev + ic(nn ? kindIcon(nn) : "notes") + '<b class="sp-tn"></b><span class="sp"></span>' + tools + '</div><div class="sp-cb"><iframe class="sp-frame" aria-label="Note" allow="fullscreen; clipboard-write; clipboard-read; microphone" src="notes?pane=' + encodeURIComponent(it.id) + (freshPane === it.k ? "&fresh=1" : "") + '"></iframe></div>'; if (freshPane === it.k) freshPane = "";
          (function (f) { var sk = HubStates.skeleton("page", 7); sk.classList.add("over"); f.after(sk); f.addEventListener("load", function () { sk.remove(); paneLook(f); }); card._kill = function () { try { f.contentWindow.StudyHubNotes.flush(); } catch (x) {} }; })($("iframe", card));
        } else if (it.t === "file") {
          var m = App.FILES[it.id], K = fileKind(m.name, m.type);
          card.classList.add("sp-k-" + K);
          card.innerHTML = '<div class="sp-ch">' + chev + fileIcon(K, "fi") + "<b>" + esc(m.name) + '</b><span class="sp"></span>' + tools + '</div><div class="sp-cb"></div>';
          card._kill = renderFile($(".sp-cb", card), m, false);
        } else if (it.t === "web") {
          card.innerHTML = '<div class="sp-ch">' + chev + ic("globe") + '<b class="sp-tn">Browser</b><span class="sp"></span>' + tools + '</div><div class="sp-cb"><div class="sp-nav"><button type="button" class="ib" data-web="back" aria-label="Back" data-tip="Back">' + ic("left") + '</button><button type="button" class="ib" data-web="again" aria-label="Reload" data-tip="Reload">' + ic("reload") + '</button><input class="sp-url ta-plain" type="text" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Search or type an address" aria-label="Search or type an address"><button type="button" class="ib" data-web="text" aria-label="Text of this page" aria-pressed="false" data-tip="Text of this page, to drag into a note">' + ic("text") + '</button><button type="button" class="ib" data-web="pics" aria-label="Pictures on this page" aria-pressed="false" data-tip="Pictures on this page">' + ic("image") + '</button><span class="sp-zoom" role="group" aria-label="Size of the page"><button type="button" data-web="out-" aria-label="Smaller" data-tip="Smaller">\u2212</button><button type="button" class="z" data-web="z1" data-tip="Back to 100%"></button><button type="button" data-web="in+" aria-label="Bigger" data-tip="Bigger">+</button></span></div><div class="sp-pics" hidden></div><div class="sp-page"></div></div>';
          webPanel(card, it);
        } else if (it.t === "text") {
          card.innerHTML = '<div class="sp-ch">' + chev + ic("notes") + '<b class="sp-tn"></b><span class="sp"></span>' +
            tools + '</div>' +
            '<div class="sp-cb"><textarea class="sp-pad ta-plain" spellcheck="true" placeholder="Type or paste anything here. It stays in this panel." aria-label="Notepad"></textarea></div>';
          (function (it, ta, tn) {
            var name = function () { var l = String(it.text || "").split("\n").filter(function (x) { return x.trim(); })[0] || ""; tn.textContent = it.name || (l ? l.trim().slice(0, 48) : "Notepad"); };
            var fit = function () { ta.style.height = "auto"; ta.style.height = Math.max(220, Math.min(ta.scrollHeight + 4, innerHeight * 0.7)) + "px"; };
            var later = debounce(function () { saveLayout(); }, 500);
            ta.value = it.text || ""; name(); requestAnimationFrame(fit); ta.closest(".sp-card")._fit = fit;
            ta.addEventListener("input", function () { it.text = ta.value; name(); fit(); later(); });
          })(it, $("textarea", card), $(".sp-tn", card));
        } else {
          card.innerHTML = '<div class="sp-ch">' + chev + ic("file") + '<b>Empty panel</b><span class="sp"></span>' + tools + '</div><div class="sp-cb"><div class="sp-drop" data-sp="up">' + ic("upload") + "<b>" + (matchMedia("(hover:none)").matches ? "Choose a file" : "Drop a file here") + "</b><span>PDF, pictures, slides, Word, spreadsheets, code and more</span><button type=\"button\" class=\"btn\" data-sp=\"pick\">Open a note, lesson or template</button></div></div>";
        }
      }
      if (!$(".rz-card", card)) card.appendChild(el("div", "rz-card")); spHeight(card, it);
      card.classList.toggle("sp-shut", !!it.c); var fb = $(".sp-fold", card); if (fb) fb.setAttribute("aria-expanded", it.c ? "false" : "true");
      /* a frame that is moved in the page loads again from its first address: leave a panel alone when it's already in its place */
      if (it.p) { if (card.parentNode !== pinBox) spMove(pinBox, card, null); } else { if (list.children[at] !== card) spMove(list, card, ((list.children[at] || null) as HTMLElement)); at++; } keep[it.k] = 1;
    });
    paneNames(); if (bigPanel && !$(".sp-full", pane)) bigPanel();
    var pinned = P.filter(function (x: Pane) { return x.p; })[0]; pinBox.hidden = !pinned; pinBox.classList.toggle("shut", !!(pinned && pinned.c)); $(".rz-pin", pane).hidden = !pinned || !!pinned.c; pinBox.style.flexBasis = (U.pinH || 50) + "%";
    $$(".sp-card", pane).forEach(function (c) { if (!keep[c.getAttribute("data-k")!]) { if (c._kill) c._kill(); c.remove(); } });
    App.tileUp(); if (scrollEnd) { var last = list.lastElementChild; if (last) last.scrollIntoView({ behavior: "smooth", block: "start" }); }
  }
  App.filesReady = false;
  /* paste into split view: files and pictures become file panels, text opens in a notepad panel.
     It counts as pasting "into split view" after a click in it (not in a text box or a page inside it) */
  var spHot = false;
  document.addEventListener("pointerdown", function (e) { var sp = $("#split"); spHot = !!(sp && !sp.hidden && sp.contains(e.target as Node) && !(e.target! as HTMLElement).closest("textarea,input,iframe,[contenteditable=true]")); }, true);
  function spAddText(text: string, name?: any) {
    text = String(text || ""); if (!text.trim()) return;
    var P = panes(), slot = P.filter(function (x: Pane) { return x.t === "drop"; })[0];
    if (slot) { slot.t = "text"; slot.text = text; if (name) slot.name = name; } else P.push({ k: uid(), t: "text", text: text, name: name || undefined });
    if (!U.split) setSplit(true); else { saveLayout(); renderPanes(!slot); }
    toast("Pasted into a notepad panel");
  }
  function spAddFiles(files: File[]) {
    var P = panes(), slot: Task = P.filter(function (x: Pane) { return x.t === "drop"; })[0];
    if (!U.split) setSplit(true);
    spSave(files, slot);
  }
  function spPasteClipboard() {
    if (!navigator.clipboard) return toast("Click in split view, then press " + MOD + "V");
    if (navigator.clipboard.read) navigator.clipboard.read().then(function (items) {
      var files: File[] = [], texts: string[] = [];
      return Promise.all(items.map(function (it) {
        var img = it.types.filter(function (t) { return /^image\/|^application\/pdf/.test(t); })[0];
        if (img) return it.getType(img).then(function (b) { files.push(new File([b], "pasted-" + new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-") + "." + (img.split("/")[1] || "bin").replace("jpeg", "jpg"), { type: img })); });
        if (it.types.indexOf("text/plain") >= 0) return it.getType("text/plain").then(function (b) { return b.text(); }).then(function (t) { texts.push(t); });
      })).then(function () { if (files.length) spAddFiles(files); else if (texts.join("").trim()) spAddText(texts.join("\n")); else toast("Nothing to paste"); });
    }).catch(function () { toast("Click in split view, then press " + MOD + "V"); });
    else navigator.clipboard.readText().then(function (t) { spAddText(t); }).catch(function () { toast("Click in split view, then press " + MOD + "V"); });
  }
  document.addEventListener("paste", function (e) {
    var sp = $("#split"); if (!sp || sp.hidden) return;
    var t = e.target as HTMLElement, inside = sp.contains(t) || (spHot && (t === document.body || t === document.documentElement || sp.contains(document.activeElement) || document.activeElement === document.body));
    if (!inside || (t.closest && t.closest("textarea,input,[contenteditable=true]"))) return;
    var cd = e.clipboardData; if (!cd) return;
    var files = ([] as File[]).slice.call(cd.files || []);
    if (files.length) { e.preventDefault(); e.stopPropagation(); spAddFiles(files); return; }
    var text = cd.getData("text/plain"); if (!text || !text.trim()) return;
    e.preventDefault(); e.stopPropagation(); spAddText(text);
  }, true);
})));
