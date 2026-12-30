/* The ... menu, templates, presenting and the phone */

import type { Note } from "@/models/note.ts";
import type { CanvasItem } from "@/models/canvas.ts";
import type { SlideDeck } from "@/models/slides.ts";
import type { Task } from "@/models/task.ts";
import type { LessonChapter } from "@/models/lesson.ts";
import type { AiMessage } from "@/view-models/notes-page.ts";
export interface NOT_IN_PANEState {
  "Pin to top": number;
  Unpin: number;
  Duplicate: number;
  "Import files": number;
  "Focus mode": number;
  "Leave focus mode": number;
  "Full screen": number;
  "Leave full screen": number;
  "Move to trash": number;
  "What’s new": number;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, DPFX = App.DPFX, MAC = App.MAC, MOD = App.MOD, SPELL = App.SPELL, U = App.U, addImages = App.addImages,
      addToolOverflow = App.addToolOverflow, aiFetch = App.aiFetch, app = App.app, applyEdPrefs = App.applyEdPrefs, askDiagram = App.askDiagram,
      boardAi = App.boardAi, boxAsk = App.boxAsk, boxPick = App.boxPick, busy = App.busy, change = App.change, clean = App.clean, closePops = App.closePops,
      download = App.download, duplicate = App.duplicate, el = App.el, esc = App.esc, exportAs = App.exportAs, forAi = App.forAi, fromAi = App.fromAi,
      hideBubble = App.hideBubble, ic = App.ic, insertHTML = App.insertHTML, insertYt = App.insertYt, isCanvas = App.isCanvas, isDeck = App.isDeck,
      isLesson = App.isLesson, jget = App.jget, jset = App.jset, keepDeck = App.keepDeck, leftOut = App.leftOut, menuAt = App.menuAt, onEdit = App.onEdit,
      openFind = App.openFind, openNote = App.openNote, paintFoot = App.paintFoot, paintMeta = App.paintMeta, persist = App.persist,
      placeCaret = App.placeCaret, readPhoto = App.readPhoto, renderSide = App.renderSide, save = App.save, saveU = App.saveU, sel = App.sel,
      serialize = App.serialize, shareNote = App.shareNote, showHistory = App.showHistory, showParts = App.showParts, spellItems = App.spellItems,
      textOf = App.textOf, toast = App.toast, trashNote = App.trashNote;
  /* for the other files */
  App.keepPages = keepPages; App.noteSpot = noteSpot; App.pagesOf = pagesOf; App.presentNote = presentNote;
  App.noteSlides = function (n, sig?) { return enhance(n, sig).then(function () { if (App.cur && App.cur.id === n.id) slidesOf(n); }); };

  /* in a panel the ... has only what is about the note itself */
  var NOT_IN_PANE: any = { "Pin to top": 1, Unpin: 1, Duplicate: 1, "Import files": 1, "Focus mode": 1, "Leave focus mode": 1, "Full screen": 1, "Leave full screen": 1, "Move to trash": 1, "What\u2019s new": 1 };
  function moreMenu(b: EventTarget | null, items: any[]) { if (App.PANE) items = items.filter(function (x) { return !x || !NOT_IN_PANE[x[1]]; }).filter(function (x, i, a) { return x || (i && a[i - 1] && i < a.length - 1); }); return menuAt(b, items, { right: true }); }
  $("#more-btn").addEventListener("click", function (e) {
    var b = e.currentTarget;
    if (!App.cur) { addHubTools(menuAt(b, [["import", "Import notes", function () { $("#file-imp").click(); }, "", null!, App.FROM], ["download", "Backup", function () { StudyHubSync.settings("data"); }], ["keys", "Keyboard shortcuts", App.showKeys], ["news", "What\u2019s new", function () { HubNews.open(); }]], { right: true })!); return; }
    if (isCanvas() || isLesson() || App.isTasks() || App.isSheet()) { var ln = App.cur as LessonChapter, lp = moreMenu(b, (isLesson() ? (App.PANE && LessonStudio.listen() ? [LessonStudio.listen()!.slice(0, 3)] : []).concat(LessonStudio.items(), [null]) : []).concat([["pin", ln.pinned ? "Unpin" : "Pin to top", function () { ln.pinned = !ln.pinned; persist(ln); renderSide(); }], ["copy", "Duplicate", duplicate], ["share", "Share", shareNote], isCanvas() ? ["present", "Change to presentation", function () { App.deckHere(); }] : 0, isLesson() ? ["history", "Version history", showHistory] : 0, isLesson() ? ["download", "Export lesson file", function () { LessonStudio.save(ln); }] : 0, ["keys", "Keyboard shortcuts", App.showKeys, MOD + "/"], ["news", "What\u2019s new", function () { HubNews.open(); }], null, ["trash", "Move to trash", function () { trashNote(ln.id); }]]).filter(function (x) { return (x as any) !== 0; })); addHubTools(lp!); var ov = lp && isLesson() && LessonStudio.over(); if (ov) { $(".menu", lp).prepend(ov); ov.addEventListener("click", function (e) { var t = (e.target as HTMLElement).closest("[data-lb]"); if (!t) return; var r = t.getBoundingClientRect(); closePops(); LessonStudio.press(t.getAttribute("data-lb")!, { getBoundingClientRect: function () { return r; } }); }); } return; }
    if (isDeck()) { addHubTools(moreMenu(b, [["pin", App.cur.pinned ? "Unpin" : "Pin to top", function () { App.cur.pinned = !App.cur.pinned; persist(App.cur); renderSide(); }], ["copy", "Duplicate", duplicate], ["share", "Share", shareNote], ["download", "PDF (.pdf)", function () { exportAs("pdf"); }], ["fslide", "PowerPoint (.pptx)", function () { HubDeck.press("ppt"); }], ["keys", "Keyboard shortcuts", App.showKeys, MOD + "/"], ["news", "What\u2019s new", function () { HubNews.open(); }], null].concat(spellItems() as (ConcatArray<(string | (() => void))[] | null>), [null, ["trash", "Move to trash", function () { trashNote(App.cur.id); }]]))!); return; }
    var mp = moreMenu(b, [
      ["pin", App.cur.pinned ? "Unpin" : "Pin to top", function () { App.cur.pinned = !App.cur.pinned; persist(App.cur); renderSide(); paintMeta(); }],
      ["copy", "Duplicate", duplicate],
      ["share", "Share", shareNote],
      ["template", "Save as template", App.keepTemplate],
      ["history", "Version history", showHistory],
      ["search", "Find and replace", function () { openFind(true); }, MOD + "F"],
      ["grid", "Files in this note", showParts],
      null, "Export",
      ["download", "PDF (.pdf)", function () { exportAs("pdf"); }],
      ["download", "Markdown (.md)", function () { exportAs("md"); }],
      ["download", "Web page (.html)", function () { exportAs("html"); }],
      ["download", "Plain text (.txt)", function () { exportAs("txt"); }],
      ["print", "Print", function () { exportAs("print"); }, MOD + "P"],
      ["copy", "Copy as Markdown", function () { exportAs("copy"); }],
      ["upload", "Import files", function () { $("#file-imp").click(); }],
      null,
      ["wide", U.wide ? "Narrow page" : "Full width page", function () { U.wide = !U.wide; saveU(); applyEdPrefs(); paintFoot(); }],
      ["heading", "Lines under headings", function () { U.hLine = !U.hLine; saveU(); applyEdPrefs(); return U.hLine; }, "", !!U.hLine],
      ["focus", app.classList.contains("focus") ? "Leave focus mode" : "Focus mode", App.toggleFocus, MAC ? "⇧⌘." : "Ctrl+Shift+."],
      ["keys", "Keyboard shortcuts", App.showKeys, MOD + "/"], ["news", "What\u2019s new", function () { HubNews.open(); }],
      null].concat(spellItems(), [
      null,
      ["trash", "Move to trash", function () { trashNote(App.cur.id); }]
    ]));
    addHubTools(mp!); addToolOverflow(mp!);
  });
  /* the tools, as tiles on top of the ... menu: three by three, so what is used most in the list below moves up to fill it */
  var UP = [["Share"], ["Find and replace", "Find"], ["Focus mode", "Focus"], ["Leave focus mode", "Leave focus"], ["Version history", "History"], ["Duplicate"], ["Pin to top", "Pin"], ["Unpin"], ["Import notes", "Import"], ["Backup"], ["Keyboard shortcuts", "Shortcuts"]];
  function fillTools(m: HTMLElement, box: HTMLDivElement) {
    var list = $$(".mi", m), of = function (u: string[]) { return list.filter(function (b) { var s = b.querySelector("span:not(.ic)"); return s && s.textContent === u[0] && b.querySelector("svg"); })[0]; }, got = UP.map(function (u) { return [of(u), u[1] || u[0]]; }).filter(function (x) { return x[0]; }), have = box.children.length, want = Math.ceil(have / 3) * 3; if (have + got.length >= 9 && have <= 9) want = 9;
    got.slice(0, want - have).forEach(function (x: any) { var b = x[0], k = b.querySelector(".k"); if (k) b.setAttribute("data-tip", k.textContent); b.className = ""; b.replaceChildren(b.querySelector("svg"), el("span", "", x[1])); box.appendChild(b as Node); });
    $$(".msep", m).forEach(function (s) { var n = s.nextElementSibling; if (!n || n.classList.contains("msep")) s.remove(); });
  }
  function addHubTools(p: HTMLDivElement) {
    var m = p && $(".menu", p); if (!m || App.PANE) return; var hear = isLesson() && LessonStudio.listen(), T = (hear ? [hear] : []).concat(App.isTasks() || App.isSheet() ? [] : [["present", "Present", presentNote], ["phone", "Phone", openPhone], ["teach", "Teach it back", App.teachNote], ["turn", "Turn into", App.turnNote]], [["cards", "Flashcards", function () { if (App.isSheet()) return App.sheetStudy(); save(); App.studyCards([App.cur]); }], ["timer", "Timer", function () { HubFocus.open($("#more-btn")); }], ["battle", "Battle", function () { save(); location.href = "battle?lesson=" + encodeURIComponent(App.cur.id); }], ["music", "Music", function () { HubMusic.open(); }], ["calc", "Calculator", openCalc, HubCalc.on()], ["split", "Split view", function () { App.setSplit(!U.split); }, U.split]]).filter(function (t) { return t[1] === "Battle" ? isLesson() : t[1] === "Flashcards" ? App.isSheet() ? App.sheetStudy(true) : App.cur && !App.cur.kind && HubDue.cards((App.ed as HTMLElement).innerHTML).length : App.cur && !isCanvas() && !isLesson() || !({ Present: 1, Phone: 1 } as Record<string, number>)[t[1]]; }).filter(function (t) { return App.cur && !App.cur.kind || !({ teach: 1, turn: 1 } as Record<string, number>)[t[0]]; });
    var box = el("div", "hub-tools", T.map(function (t, i) { return '<button type="button" role="menuitem" data-i="' + i + '"' + (t[3] ? ' class="on"' : "") + ">" + ic(t[0]) + "<span>" + t[1] + "</span></button>"; }).join("")); m.insertBefore(box, m.firstChild); box.after(el("div", "msep")); m.classList.add("has-tools"); fillTools(m, box);
    box.addEventListener("mousedown", function (e) { e.preventDefault(); }); box.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("[data-i]"); if (!b) return; closePops(); T[+b.dataset.i!][2](); });
    var r = p.getBoundingClientRect(); p.style.left = Math.max(8, $("#more-btn").getBoundingClientRect().right - r.width) + "px";
  }
  /* a copy of the note that stands on its own: canvases, diagrams and pictures as they look now */
  function stillCopy(html?: string | undefined) { /* html: another version of this note, with the same pictures */
    var c = html ? el("div") : App.ed.cloneNode(true), live = $$(".emb", App.ed as ParentNode), key = function (x: HTMLElement) { return ["data-board", "data-file", "data-src", "data-id"].map(function (a) { return x.getAttribute(a) || ""; }).join("|"); }; if (html) { (c as HTMLElement).innerHTML = clean(html, true); HubMath.drawAll(c as HTMLElement, false); }
    $$(".emb", c).forEach(function (x, i) {
      var k = x.getAttribute("data-kind"), L = html ? live.filter(function (y) { return key(y) === key(x); })[0] : live[i], cv = L && L.querySelector("canvas"), g = L && L.querySelector(".dg svg"), im = L && L.querySelector(".ei-wrap img"), o = null;
      if (k === "board" && cv) { o = new Image(); try { o.src = (cv as HTMLCanvasElement).toDataURL("image/png"); } catch (e) {} } else if (k === "diagram" && g) { o = el("div", "dg"); o.appendChild(g.cloneNode(true)); } else if (k === "yt") o = HubPlayer.ytFrame(x.getAttribute("data-id")!, x.getAttribute("data-t")); else if (im) { o = new Image(); o.src = (im as HTMLInputElement).src; if (x.style.getPropertyValue("--ar")) o.style.setProperty("--ar", x.style.getPropertyValue("--ar")); }
      else { o = el("p", "fc"); o.textContent = "File: " + (x.getAttribute("data-name") || "attachment"); } x.replaceWith(o);
    });
    $$(".ai-sug", c as ParentNode).forEach(function (x) { x.remove(); }); $$(".ai-old,.ai-dim,.nt-sel,.cur,.sel", c as ParentNode).forEach(function (x) { x.classList.remove("ai-old", "ai-dim", "nt-sel", "cur", "sel"); }); $$("pre", c as ParentNode).forEach(function (x) { x.style.marginBottom = ""; }); $$("[contenteditable]", c as ParentNode).forEach(function (x) { x.removeAttribute("contenteditable"); }); $$("img", c as ParentNode).forEach(function (x) { if (!x.closest(".pics")) x.style.width = ""; x.removeAttribute("data-w"); x.removeAttribute("data-wrap"); }); return c;
  }
  /* a note's slides as pages to edit (deck.ts). They are kept beside the note, so the note itself stays as it is */
  function pagesOf(n: CanvasItem, at?: number, more?: { host: HTMLElement; name: string | undefined; fresh: boolean | undefined; rename: (v: Task) => void }) {
    HubDeck.open(Object.assign({ title: n.title!.trim() || "Untitled", deck: jget(DPFX + n.id, null), at: at || 0, toast: toast, ai: askDiagram, askAi: boxAsk, onPick: boxPick, spell: SPELL && SPELL.box, onClose: function () { if (!isDeck()) boardAi(false); }, busy: busy, file: function (b: string | Blob, name: string) { download(name, b); }, save: function (d: SlideDeck) { if (more) keepDeck(n, d); else keepPages(n, d); },
      present: function (d: SlideDeck | null, i: unknown) { HubDeck.pages(d).then(function (p) { if (isDeck()) hideBubble(); HubPresent.play({ title: n.title!.trim() || "Untitled", pages: p, at: i, notes: Object.assign({}, n.pn || {}), save: function (pn) { keepPn(n, pn); }, onEnd: function () { HubPhone.state(); } }); }); }, again: function () { slidesOf(n as unknown as Note); } }, more || {}));
  }
  function keepPn(n: CanvasItem | Note, pn: any) { if (!App.N[n.id]) return; Object.keys(pn).forEach(function (k) { if (!pn[k]) delete pn[k]; }); (App.N[n.id]).pn = pn; persist(App.N[n.id]); }
  /* Enhance with AI: the note written again for slides (headings, short points, columns). The note itself stays as it is; the answer is kept until the note changes */
  var BETTER = {} as { id?: any; h?: unknown; html?: string; on?: number };
  function enhance(n: Note, signal: AbortSignal | undefined) {
    var h = serialize(); if (BETTER.id === n.id && BETTER.h === h) { BETTER.on = 1; return Promise.resolve(stillCopy(BETTER.html)); }
    var m = { last: { action: "slides" }, out: "" } as AiMessage; if (!textOf(h).trim()) return Promise.reject(new Error("Write something in the note first."));
    return aiFetch(m, { signal: signal! }, "/api/notes-ai", { action: "slides", html: forAi(h, m), title: n.title }).then(function () {
      var x = fromAi(m.out, m); if (!textOf(x).trim()) throw new Error("AI didn\u2019t answer. Try again."); x += leftOut(m, x); BETTER = { id: n.id, h: h, html: x, on: 1 }; return stillCopy(x);
    });
  }
  function keepPages(n: CanvasItem, d: unknown) { if (App.N[n.id] && !jset(DPFX + n.id, d)) toast("Spacebar is out of room. Use fewer or smaller pictures."); }
  function presentNote() {
    if (!App.cur || isCanvas() || isLesson() || App.isTasks() || App.isSheet()) return; save(); closePops(); hideBubble(); if (isDeck()) return HubDeck.press("go"); var n = App.cur as CanvasItem, d = jget(DPFX + n.id, null); if (!d) return slidesOf(n as unknown as Note);
    HubDeck.view(d, function (x) { keepPages(n, x); }).then(function (v) { slidesOf(n as unknown as Note, v as unknown as (SlideDeck | undefined)); }, function () { pagesOf(n); });
  }
  /* the small window with the looks. deck: the pages made earlier, shown instead of the note's own slides */
  function slidesOf(n: Note, deck?: SlideDeck) {
    var me = (({}) as { name: string; }); try { me = window.StudyHubSync && StudyHubSync.user() || {}; } catch (e) {}
    HubPresent.start({ title: n.title.trim() || "Untitled", own: !!n.free, by: me.name || "", date: new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }), root: stillCopy(), deck: deck, better: BETTER.id === n.id && BETTER.on && BETTER.h === serialize() ? stillCopy(BETTER.html) : null, enhance: function (sig) { return enhance(n, sig); }, pr: (n as any).pr, savePr: function (q) { if (!App.N[n.id]) return; if (Object.keys(q).length) (App.N[n.id]).pr = q; else delete (App.N[n.id]).pr; persist(App.N[n.id]); }, notes: Object.assign({}, (n as any).pn || {}), langOf: HubCode.langOf,
      edit: function (slides, look, tidy) { if (typeof slides === "number") return pagesOf(n as unknown as CanvasItem, slides); var J = busy("Making the pages"), old = jget(DPFX + n.id, null); HubDeck.make(slides, look, tidy, function (p: any) { (J.set)(p); }).then(function (d: SlideDeck) { if (!App.N[n.id]) return (J.done)(); if (!jset(DPFX + n.id, d)) return (J.fail)("There\u2019s no room for the pages. Use fewer or smaller pictures."); pagesOf(n as unknown as CanvasItem); if (old) J.done("New pages made from the note", "Undo", function () { HubDeck.drop(); jset(DPFX + n.id, old); pagesOf(n as unknown as CanvasItem); }); else (J.done)(); }, function () { (J.fail)("The pages couldn\u2019t be made."); }); },
      save: function (pn) { keepPn(n, pn); }, onEnd: function () { HubPhone.state(); if (window.HubHl && App.cur) HubHl.paint($$("pre", App.ed as ParentNode), HubCode.langOf); } });
  }
  /* take a photo out again when the phone asks: from the open note (it can be undone), or from the note it went to */
  var PHONED: Record<string, { id: string; src?: unknown; text?: string }> = {};
  function phoneUndo(n: string) {
    var p = PHONED[n], q = p && App.N[p.id]; if (!q || !p.src) return; delete PHONED[n];
    var cutOut = function (root: HTMLElement) { var im = $$("img", root).filter(function (x) { return x.getAttribute("src") === p.src; }).pop(); if (!im) return; var e = im.closest(".emb") || im, up = e.parentNode as HTMLElement; e.remove(); if (up !== root && /^P$/.test(up.tagName) && !up.textContent.trim() && !up.querySelector("img,.emb,.math")) up.remove(); };
    if (App.cur && App.cur.id === p.id) change(function () { cutOut(App.ed as HTMLElement); }); else { var d = el("div"); d.innerHTML = clean(q.html, true); cutOut(d); q.html = d.innerHTML; q.updated = Date.now(); persist(q); } toast("Photo removed");
  }
  /* go to something the phone sent, in the note it went to */
  function phoneShow(n: string) {
    var p = PHONED[n]; if (!p || !App.N[p.id] || App.N[p.id].trashed) return toast("That note is gone."); var same = App.cur && App.cur.id === p.id; if (!same) openNote(p.id);
    setTimeout(function () {
      var x = p.src ? $$("img", App.ed as ParentNode).filter(function (i) { return i.getAttribute("src") === p.src; })[0] : p.text ? $$("p,li,h1,h2,h3,td,blockquote,div", App.ed as ParentNode).filter(function (b) { return b.textContent.indexOf(p.text!.split("\n")[0]) >= 0; }).pop() : null; if (!x) return;
      x.scrollIntoView({ block: "center", behavior: "smooth" }); if (x.animate) x.animate([{ outline: "3px solid var(--acc)", outlineOffset: "3px" }, { outline: "3px solid transparent", outlineOffset: "8px" }], { duration: 1500, easing: "ease-in" });
    }, same ? 30 : 450);
  }
  /* where something from outside goes: the last place the cursor was, else the end of the note */
  function noteSpot() { if (App.lastSpot && App.ed.contains(App.lastSpot.startContainer)) return App.lastSpot.cloneRange(); if (!(App.ed as HTMLElement).lastElementChild || !/^P$/.test((App.ed as HTMLElement).lastElementChild!.tagName) || (App.ed as HTMLElement).lastElementChild!.textContent.trim()) App.ed.appendChild(el("p", "", "<br>")); var r = document.createRange(); r.selectNodeContents((App.ed as HTMLElement).lastElementChild!); r.collapse(true); return r; }
  var calcLast = "";
  App.openCalc = openCalc;
  function openCalc() {
    HubCalc.open({ ready: function () { if (App.cur && !App.cur.trashed) return true; toast("Open a note first."); return false; }, picture: function (f: Blob) { if (App.isSheet()) return toast("Pictures don\u2019t go in a spreadsheet."); addImages([f], noteSpot()); },
      text: function (t) { if (App.isSheet()) { App.sheetPut(t); return toast("Added to your spreadsheet"); } var r = noteSpot(); (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(r);
        /* one result after another: each on its own line. In a sentence: just a space before it */
        var b = r.cloneRange(), top = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentElement; top = (top as HTMLElement).closest("p,li,h1,h2,h3,td,th,blockquote,.ed") || App.ed; b.setStart(top!, 0); var before = b.toString(); if (calcLast && before.slice(-calcLast.length) === calcLast) document.execCommand("insertParagraph"); else if (before && !/\s$/.test(before)) t = " " + t;
        document.execCommand("insertText", false, t); calcLast = t; onEdit(); toast("Added to your note"); } });
  }
  function openPhone() {
    if (HubGuest.on()) return HubGuest.gate("phone"); HubPhone.open({ title: function () { return App.cur && !App.cur.trashed ? App.cur.title.trim() || "Untitled" : ""; }, undo: phoneUndo, toast: toast, cmd: function (c: string | undefined) { if (HubPresent.on()) HubPresent.act(c!); },
      photo: function (f: Blob, read: any, n: any) { if (!App.cur || App.cur.trashed) { toast("Open a note to put the photo in."); return false; } var id = App.cur.id; PHONED[n] = { id: id }; if (read) readPhoto(f); else { addImages([f], noteSpot(), function (src) { PHONED[n] = { id: id, src: src }; }); toast("Photo from your phone"); } return true; }, show: phoneShow,
      text: function (t: string, n: any) { if (!App.cur || App.cur.trashed) { toast("Open a note to put the text in."); return false; } PHONED[n] = { id: App.cur.id, text: t.trim() }; var v: Task = HubPlayer.yt(t) as Task, r = noteSpot(); (App.ed as HTMLElement).focus({ preventScroll: true }); if (r) { sel()!.removeAllRanges(); sel()!.addRange(r); } else placeCaret(App.ed as HTMLElement, false); if (v) insertYt(v); else if (/^https?:\/\/\S+$/.test(t.trim())) insertHTML('<a href="' + esc(t.trim()) + '">' + esc(t.trim()) + "</a>&nbsp;"); else document.execCommand("insertText", false, t); onEdit(); toast("Text from your phone"); return true; } });
  }
});
