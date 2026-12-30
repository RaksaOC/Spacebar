/* What is selected, and the formatting commands */

import type { Task } from "@/models/task.ts";
import type { AiMessage } from "@/view-models/notes-page.ts";
export interface BodyState {
  action: string;
  ask: any;
  now: string;
  html: string;
  title: any;
  bad: string;
}

NotesApp.part(function (App) {
  "use strict";
  /* from the files before this one */
  var $ = App.$, $$ = App.$$, LISTS = App.LISTS, U = App.U, bare = App.bare, clamp = App.clamp, el = App.el, esc = App.esc, isDeck = App.isDeck,
      onEdit = App.onEdit, paper = App.paper, scroller = App.scroller, serialize = App.serialize, textOf = App.textOf, titleEl = App.titleEl,
      toast = App.toast;
  /* for the other files */
  App.askDiagram = askDiagram; App.askYt = askYt; App.clearFormat = clearFormat; App.ownMarks = ownMarks; App.closestIn = closestIn; App.colorSel = colorSel;
  App.colsNow = colsNow; App.curBlock = curBlock; App.editDiagram = editDiagram; App.editMath = editMath; App.editSmart = editSmart; App.exec = exec;
  App.inlineCode = inlineCode; App.insertBlockHTML = insertBlockHTML; App.insertCallout = insertCallout;
  App.insertDiagram = insertDiagram; App.insertHTML = insertHTML; App.insertMath = insertMath; App.insertSmart = insertSmart;
  App.insertTable = insertTable; App.turn = turn; App.insertYt = insertYt; App.nodeEl = nodeEl; App.placeCaret = placeCaret; App.rangeIn = rangeIn; App.sel = sel;
  App.setBlock = setBlock; App.setCols = setCols; App.sizeNow = sizeNow; App.sizeTyped = sizeTyped; App.stay = stay; App.textSize = textSize;
  App.toggleChecklist = toggleChecklist; App.topBlock = topBlock;

  function sel() { return window.getSelection(); }
  function rangeIn() { var s = sel(); if (!s!.rangeCount) return null; var r = s!.getRangeAt(0); return App.ed.contains(r.commonAncestorContainer) ? r : null; }
  function nodeEl(n: Node | null) { return n && (n.nodeType === 1 ? n : n.parentElement); }
  function curBlock() {
    var r = rangeIn(); if (!r) return null;
    var e = nodeEl(r.startContainer) as HTMLElement;
    if (e === App.ed) { var ch = App.ed.childNodes[r.startOffset] || App.ed.childNodes[r.startOffset - 1]; e = ((nodeEl(ch) || App.ed) as HTMLElement); }
    var b = e && e.closest("p,h1,h2,h3,li,blockquote,pre,td,th,div.callout");
    return b && App.ed.contains(b) ? b : null;
  }
  function topBlock(n: Node | null) { n = nodeEl(n); while (n && n.parentNode && n.parentNode !== App.ed) n = n.parentNode; return n && n.parentNode === App.ed ? n : null; }
  /* taking an AI answer or an undo puts the cursor somewhere, and the browser would scroll there: the page stays where it is */
  function stay(fn: () => void, list?: HTMLCollection | HTMLElement[]) {
    /* list: the blocks on screen now, which come back as the note's own. A version with its changes marked is taller than the text it becomes, so the paragraph you see is held, not the distance from the top */
    var y = scroller.scrollTop, top = scroller.getBoundingClientRect().top, k = list ? ([] as HTMLElement[]).findIndex.call(list, function (x) { return x.getBoundingClientRect().bottom > top + 60; }) : -1, at = k >= 0 ? list![k].getBoundingClientRect().top : 0;
    var back = function () { var x = k >= 0 && (App.ed as HTMLElement).children[k], to = x ? scroller.scrollTop + x.getBoundingClientRect().top - at : y; if (Math.abs(scroller.scrollTop - to) > 1) scroller.scrollTo({ top: to, behavior: "instant" }); };
    try { return fn(); } finally { back(); requestAnimationFrame(function () { back(); requestAnimationFrame(back); }); }
  }
  function placeCaret(node: HTMLElement | null, atStart: boolean) {
    node!.focus && node !== App.ed && (App.ed as HTMLElement).focus({ preventScroll: true });
    if (node === App.ed) (App.ed as HTMLElement).focus({ preventScroll: true });
    var r = document.createRange(), s = sel();
    r.selectNodeContents(node!); r.collapse(!!atStart);
    s!.removeAllRanges(); s!.addRange(r);
  }
  /* cells picked in a table have no selected words: what is done to words is done to everything in each of them, as one change */
  function inCells(fn: (c: HTMLElement) => void) {
    var L = App.TBL && App.cur && !App.cur.trashed ? App.TBL.cells() : []; if (!L.length) return false; (App.ed as HTMLElement).focus({ preventScroll: true });
    App.change(function () { L.forEach(function (c) { if (!c.textContent.replace(/\u200b/g, "").trim()) return; var r = document.createRange(); r.selectNodeContents(c); sel()!.removeAllRanges(); sel()!.addRange(r); fn(c); }); }); sel()!.removeAllRanges(); return true;
  }
  var inside = false; /* already going through the cells */
  function perCell(fn: () => void) { if (inside) return false; inside = true; try { return inCells(fn); } finally { inside = false; } }
  function exec(c: string, v?: string) {
    if (/^(bold|italic|underline|strikeThrough)$/.test(c)) { var was: boolean | null = null; if (perCell(function () { var on = document.queryCommandState(c); if (was === null) was = on; if (on === was) document.execCommand(c); })) return App.paintTools(); }
    var r = rangeIn(), kind = c === "insertUnorderedList" ? "ul" : c === "insertOrderedList" ? "ol" : "";
    if (r && r.collapsed && (kind || c === "formatBlock") && !closestIn("pre", r.startContainer) && !(App.TBL && App.TBL.cells().length)) {
      var li = itemAt(r.startContainer), b = curBlock(); if (kind) return turn(li && kindOf(li.parentElement!) === kind ? "p" : kind);
      if (li || b && /^(P|H[1-3]|BLOCKQUOTE)$/.test(b.tagName) && !bareOf(b) && b.querySelector("br")) return turn(v!.replace(/[<>]/g, ""));
    }
    if (document.activeElement !== App.ed) (App.ed as HTMLElement).focus({ preventScroll: true }); try { document.execCommand(c, false, (v == null ? null : v)!); } catch (e) {} onEdit(); App.paintTools(); }
  function insertHTML(h: string) { exec("insertHTML", h); }
  function closestIn(sel_: string, n: Node) { var e = nodeEl(n) as HTMLElement; var r = e && e.closest(sel_); return r && App.ed.contains(r) ? r : null; }
  try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}

  /* ================================================================ formatting commands */
  var TEXT_COLORS = App.TEXT_COLORS = NoteBar.COLORS, HL_COLORS = App.HL_COLORS = NoteBar.HIGHLIGHTS;
  App.lastHl = HL_COLORS[1][0];
  /* highlights from elsewhere are <mark>, which the browser's commands leave alone: the ones the selection touches become highlights of our own first,
     so that part of one can be cleared or recoloured too */
  function marks() { var r = rangeIn(); return r ? $$("mark", App.ed as ParentNode).filter(function (m) { return r!.intersectsNode(m); }) : []; }
  function unmark() {
    var s = sel()!, a = s.anchorNode!, ao = s.anchorOffset, f = s.focusNode!, fo = s.focusOffset;
    marks().forEach(function (m) { var n = document.createElement("span"); n.style.backgroundColor = m.style.backgroundColor || HL_COLORS[1][0]; while (m.firstChild) n.appendChild(m.firstChild); m.replaceWith(n); if (a === m) a = n; if (f === m) f = n; });
    s.setBaseAndExtent(a, ao, f, fo);
  }
  /* in what is about to go in: the same, for the whole of it */
  function ownMarks(html: string) { return html.replace(/<mark(?: style="([^"]*)")?>/g, function (_, st) { return '<span style="' + (st || "background-color:" + HL_COLORS[1][0]) + '">'; }).replace(/<\/mark>/g, "</span>"); }
  /* colour the selection: run the browser's command with a marker colour, then set the real value (or none) on what it made */
  function colorSel(prop: string, val: string) {
    if (perCell(function () { colorSel(prop, val); })) return; if (prop === "bg" && marks().length) return App.change(function () { unmark(); colorSel(prop, val); });
    var marker = prop === "color" ? "rgb(1, 2, 3)" : "rgb(3, 2, 1)";
    try { document.execCommand("styleWithCSS", false, ((true) as unknown as (string | undefined))); } catch (e) {}
    exec(prop === "color" ? "foreColor" : "hiliteColor", marker);
    try { document.execCommand("styleWithCSS", false, ((false) as unknown as (string | undefined))); } catch (e) {}
    $$("[style]", App.ed as ParentNode).forEach(function (x) {
      var cs = prop === "color" ? x.style.color : x.style.backgroundColor;
      if (cs !== marker) return;
      if (prop === "color") x.style.color = val || ""; else x.style.backgroundColor = val || "";
      if (!x.getAttribute("style")) x.removeAttribute("style");
      if (x.tagName === "SPAN" && !x.attributes.length) { while (x.firstChild) x.parentNode!.insertBefore(x.firstChild, x); x.remove(); }
    });
    $$("font[color]", App.ed as ParentNode).forEach(function (f) { if (/^#010203$/i.test(f.getAttribute("color")!)) { var sp = document.createElement("span"); if (val) sp.style.color = val; while (f.firstChild) sp.appendChild(f.firstChild); f.replaceWith(sp); } });
    if (prop === "bg" && val) App.lastHl = val;
    onEdit();
  }
  /* text size: the selected words, or what you type next where the cursor is. The rest of the note keeps its size */
  App.nextFs = 0;
  function sizeSpot() { var r = rangeIn(); if (r) return r; return App.lastSpot && App.ed.contains(App.lastSpot.startContainer) ? App.lastSpot : null; }
  /* the cells a size is for: the picked ones, or the one the cursor is in when no words are selected */
  function sizeCells() { var L = App.TBL ? App.TBL.cells() : []; if (L.length) return L; var r = sizeSpot(), c = r && r.collapsed ? closestIn("td,th", r.startContainer) as HTMLElement : null; return c ? [c] : []; }
  function sizeNow() { var pc = !App.nextFs && sizeCells()[0]; if (pc) { var tw = document.createTreeWalker(pc, 4), tn = tw.nextNode(); return Math.round(parseFloat(getComputedStyle(tn ? tn.parentElement! : pc).fontSize)); } if (App.nextFs) return App.nextFs; var r = sizeSpot(), n = r && r.startContainer; if (n && !r!.collapsed && n.nodeType === 3 && r!.startOffset === (n as HTMLSelectElement).length) { var w = document.createTreeWalker(App.ed, 4); w.currentNode = n; n = w.nextNode() || n; } while (n && !r!.collapsed && n.nodeType === 1 && n.childNodes[n === r!.startContainer ? r!.startOffset : 0]) n = n.childNodes[n === r!.startContainer ? r!.startOffset : 0]; n = n && nodeEl(n); return Math.round(n && App.ed.contains(n) ? parseFloat(getComputedStyle(n as Element).fontSize) : U.size); }
  function setFs(x: HTMLElement, v: number) { x.removeAttribute("size"); x.setAttribute("data-fs", v); x.style.fontSize = v + "px"; $$("[data-fs]", x).forEach(function (y) { y.removeAttribute("data-fs"); y.style.fontSize = ""; if (!y.getAttribute("style")) y.removeAttribute("style"); }); }
  function textSize(v: number, stay?: boolean | undefined) {
    v = clamp(Math.round(v), 6, 144); if (!App.cur || App.cur.trashed) return; var cl = sizeCells(); if (cl.length) { App.change(function () { cl.forEach(function (c) { setFs(c, v); $$("font[size]", c).forEach(function (f) { f.removeAttribute("size"); }); }); }); App.nextFs = 0; ($("#ft-size") as HTMLInputElement).value = String(v); return; }
    var r = sizeSpot(), inBox = stay && document.activeElement === $("#ft-size"); if (!r) { placeCaret(App.ed as HTMLElement, false); r = rangeIn(); }
    r = r!.cloneRange(); (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(r); try { document.execCommand("styleWithCSS", false, ((false) as unknown as (string | undefined))); } catch (e) {}
    var none = r.collapsed; sizing = true; try { document.execCommand("fontSize", false, "7"); } finally { sizing = false; } var made = $$('font[size="7"]', App.ed as ParentNode);
    if (none || !made.length) App.nextFs = v; else { App.nextFs = 0; made.forEach(function (x) { setFs(x, v); }); var q = document.createRange(); q.setStartBefore(made[0]); q.setEndAfter(made[made.length - 1]); sel()!.removeAllRanges(); sel()!.addRange(q); App.lastSpot = q.cloneRange(); onEdit(); }
    (($("#ft-size")) as HTMLInputElement).value = v as unknown as string; if (inBox) $("#ft-size").focus();
  }
  /* the words typed after picking a size */
  var sizing = false; /* the command above tells the page it changed before it is done: what it made is not something typed */
  function sizeTyped() { if (sizing) return; var f = $$('font[size="7"]', App.ed as ParentNode); if (f.length) f.forEach(function (x) { setFs(x, App.nextFs || U.size); }); if (f.length) App.nextFs = 0; }
  /* two or three columns for the selected blocks; 1 puts them back */
  function colsNow() { var r = sizeSpot(), c = r && closestIn(".cols", r.startContainer); return c ? +c.getAttribute("data-n")! || 2 : 1; }
  function setCols(n: number) {
    var r = sizeSpot(); if (!r || !App.cur || App.cur.trashed) return; var c = closestIn(".cols", r.startContainer);
    if (c) return App.change(function () { if (n > 1) c!.setAttribute("data-n", n); else { var f = c!.firstChild; $$("[data-br]", c).forEach(function (x) { x.removeAttribute("data-br"); }); while (c!.firstChild) c!.before(c!.firstChild); c!.remove(); if (f && f.nodeType === 1) placeCaret(f as HTMLElement, true); } });
    if (n < 2) return; if (r.collapsed) return App.change(function () { /* nothing selected: empty columns, ready to write in */
      var w = el("div", "cols", "<p><br></p>" + '<p data-br="1"><br></p>'.repeat(n - 1)), t = topBlock(r!.startContainer) as HTMLElement; w.setAttribute("data-n", n); if (t && t.tagName === "P" && !t.textContent.replace(/\u200b/g, "").trim() && !t.querySelector("img,.math,.emb")) t.replaceWith(w);
      else if (t) { var li = nodeEl(r!.startContainer) as HTMLElement; if (/^[UO]L$/.test(t.tagName) && li !== t) { while (li.parentNode !== t) li = li.parentNode as HTMLElement; splitList(t, li); t.after(w); LISTS.sweep(li); } else { restOf(t, r!); t.after(w); } }
      else App.ed.appendChild(w); if (!w.nextElementSibling) w.after(el("p", "", "<br>")); placeCaret(w.firstElementChild as HTMLElement, true); App.lastSpot = rangeIn() && rangeIn()!.cloneRange(); });
    var a = topBlock(r.startContainer) || (App.ed as HTMLElement).children[r.startOffset], b = topBlock(r.endContainer) || (App.ed as HTMLElement).children[r.endOffset - 1] || a; if (!a) return;
    App.change(function () { var w = el("div", "cols"); w.setAttribute("data-n", n); (a as HTMLElement).before(w); for (var x = a as HTMLElement; x;) { var nx: any = x.nextElementSibling; if (x.classList.contains("cols")) { while (x.firstChild) w.appendChild(x.firstChild); x.remove(); } else w.appendChild(x); if (x === b) break; x = nx; } if (!w.nextElementSibling) w.after(el("p", "", "<br>")); placeCaret(w.lastElementChild as HTMLElement, false); App.lastSpot = rangeIn() && rangeIn()!.cloneRange(); });
  }
  function inlineCode() {
    var r = rangeIn(); if (!r) return;
    var c = closestIn("code", r.startContainer);
    if (c && !closestIn("pre", c)) { var t = document.createTextNode(c.textContent); c.replaceWith(t); var nr = document.createRange(); nr.selectNodeContents(t); sel()!.removeAllRanges(); sel()!.addRange(nr); onEdit(); return; }
    if (r.collapsed) { insertHTML("<code>\u200bcode</code>\u200b"); return; }
    insertHTML("<code>" + esc(r.toString()) + "</code>\u200b");
  }
  function setBlock(tag: string) {
    var b = curBlock();
    if (tag === "blockquote") {
      var bq = b && closestIn("blockquote", b) as HTMLElement | null, r = rangeIn(); if (bq && r) { step(function () { var m = mark(r!); bq!.replaceWith.apply(bq, blocksOf(([] as ChildNode[]).slice.call(bq!.childNodes))); unmarkAt(m); onEdit(); }); return App.paintTools(); }
      exec("formatBlock", "<blockquote>"); return;
    }
    if (b && b.tagName.toLowerCase() === tag && tag !== "p") tag = "p";
    exec("formatBlock", "<" + tag + ">");
  }
  function step(fn: () => void) { if (App.DOM.on) fn(); else App.change(fn); }
  function bareOf(x: Node) { return !x.textContent!.replace(/[\u200b\s]/g, "") && !(x as HTMLElement).querySelector("img,.math,.emb,table,hr"); }
  function itemAt(n: Node) { var li = closestIn("li", n) as HTMLElement | null, box = closestIn("td,th,.callout", n); return li && box && li.contains(box) ? null : li; }
  function kindOf(l: HTMLElement) { return l.tagName === "OL" ? "ol" : l.classList.contains("checklist") ? "check" : "ul"; }
  function mark(r: Range) { var m = el("i"), at = r.cloneRange(); at.collapse(true); at.insertNode(m); if (m.parentNode === App.ed) { var nx = m.nextElementSibling; if (nx && nx.tagName === "P") nx.prepend(m); else { var p = el("p"); m.before(p); p.appendChild(m); } } return m; }
  function unmarkAt(m: HTMLElement) {
    var a = m.previousSibling, z = m.nextSibling, r = document.createRange(); if (z && z.nodeType === 3 && !z.nodeValue) { z.remove(); z = m.nextSibling; } if (a && a.nodeType === 3 && !a.nodeValue) { a.remove(); a = m.previousSibling; }
    if (a && a.nodeType === 3) { r.setStart(a, a.nodeValue!.length); if (z && z.nodeType === 3) { var n = a.nodeValue!.length; a.nodeValue += z.nodeValue!; z.remove(); r.setStart(a, n); } } else r.setStartBefore(m);
    m.remove(); r.collapse(true); (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(r);
  }
  var BLOCKS = /^(P|H[1-3]|UL|OL|PRE|BLOCKQUOTE|TABLE|HR|DIV)$/;
  function blocksOf(L: ChildNode[]) { var out: HTMLElement[] = [], p: HTMLElement | null = null; L.forEach(function (n) { if (BLOCKS.test(n.nodeName)) { out.push(n as HTMLElement); p = null; } else { if (!p) { if (n.nodeType === 3 && !n.nodeValue!.trim()) return; out.push(p = el("p")); } p.appendChild(n); } }); return out; }
  function swap(x: HTMLElement, tag: string) { var n = document.createElement(tag); if (x.style.textAlign) n.style.textAlign = x.style.textAlign; if (x.hasAttribute("data-br")) n.setAttribute("data-br", "1"); while (x.firstChild) n.appendChild(x.firstChild); x.replaceWith(n); return n; }
  function cutLine(x: HTMLElement, m: HTMLElement, below: boolean) {
    var L = $$("br", x).filter(function (b) { return !b.closest(".math,.emb") && !!(m.compareDocumentPosition(b) & (below ? 4 : 2)); }), br = below ? L[0] : L[L.length - 1]; if (!br) return;
    var q = document.createRange(), part = x.cloneNode(false) as HTMLElement; q.selectNodeContents(x); if (below) q.setStartAfter(br); else q.setEndBefore(br);
    part.appendChild(q.extractContents()); br.remove(); if (bareOf(part)) return; if (below) { part.removeAttribute("data-br"); x.after(part); } else { x.removeAttribute("data-br"); x.before(part); }
  }
  function lineOf(m: HTMLElement, list: boolean) {
    var x = closestIn("p,h1,h2,h3", m) as HTMLElement | null, bq = m.parentElement!.closest("blockquote"); if (!x && bq && !list && !([] as HTMLElement[]).some.call(bq.children, function (n) { return BLOCKS.test(n.tagName); })) x = bq as HTMLElement;
    if (x) { cutLine(x, m, true); cutLine(x, m, false); return x; }
    var c = m.parentElement!.closest("td,th,.callout,blockquote,.cols") || App.ed, a: ChildNode = m, p = el("p"), flat = function (n: ChildNode | null) { return !!n && n.nodeName !== "BR" && !BLOCKS.test(n.nodeName); }; while (a.parentNode !== c) a = a.parentNode as HTMLElement;
    while (flat(a.previousSibling)) a = a.previousSibling!; if (a.previousSibling && a.previousSibling.nodeName === "BR") a.previousSibling.remove(); a.before(p); while (flat(p.nextSibling)) p.appendChild(p.nextSibling!); if (p.nextSibling && p.nextSibling.nodeName === "BR") p.nextSibling.remove(); return p;
  }
  function liftItem(li: HTMLElement, m: HTMLElement) {
    var list = li.parentElement!; splitList(list, li, true); list.after.apply(list, blocksOf(([] as ChildNode[]).slice.call(li.childNodes))); li.remove(); if (!list.children.length) list.remove(); return lineOf(m, false);
  }
  function listOf(x: HTMLElement, kind: string) {
    var l = el(kind === "ol" ? "ol" : "ul"), li = el("li"); if (kind === "check") { l.className = "checklist"; li.setAttribute("data-checked", "false"); } while (x.firstChild) li.appendChild(x.firstChild); l.appendChild(li); if (x.hasAttribute("data-br")) l.setAttribute("data-br", "1"); x.replaceWith(l);
    var pv = l.previousElementSibling as HTMLElement | null, nx = l.nextElementSibling as HTMLElement | null, same = function (y: HTMLElement | null) { return !!y && /^[UO]L$/.test(y.tagName) && kindOf(y) === kind; };
    if (same(nx) && !nx!.hasAttribute("data-br")) { while (nx!.firstChild) l.appendChild(nx!.firstChild); nx!.remove(); } if (same(pv) && !l.hasAttribute("data-br")) { while (l.firstChild) pv!.appendChild(l.firstChild); l.remove(); } return li;
  }
  function relist(l: HTMLElement, kind: string) {
    var n = el(kind === "ol" ? "ol" : "ul"); if (kind === "check") n.className = "checklist"; if (l.hasAttribute("data-br")) n.setAttribute("data-br", "1"); while (l.firstChild) n.appendChild(l.firstChild); l.replaceWith(n);
    ([] as HTMLElement[]).forEach.call(n.children, function (x) { if (kind === "check") x.setAttribute("data-checked", "false"); else ["data-checked", "data-due", "data-when", "class"].forEach(function (a) { x.removeAttribute(a); }); });
  }
  /* the line the caret is on becomes a p, h1-h3, pre, blockquote, ul, ol or check. Not execCommand: it wraps a list item instead of changing it, and can't be undone once liftLists has moved the list */
  function turn(kind: string, one?: boolean) {
    var r = rangeIn(); if (!r) { placeCaret(App.ed as HTMLElement, false); r = rangeIn(); } if (!r || !App.cur || App.cur.trashed) return;
    step(function () {
      var m = mark(r!), list = /^(ul|ol|check)$/.test(kind), li = itemAt(m), x: HTMLElement;
      if (li && list && !one) { if (kindOf(li.parentElement!) !== kind) relist(li.parentElement!, kind); return unmarkAt(m); }
      x = li ? liftItem(li, m) : lineOf(m, list); if (list) x = listOf(x, kind); else if (x.tagName.toLowerCase() !== kind) x = swap(x, kind);
      if (bareOf(x) && !x.querySelector("br")) x.appendChild(el("br")); unmarkAt(m); onEdit();
    }); App.paintTools();
  }
  function toggleChecklist() {
    var at = rangeIn(); if (at && at.collapsed && !closestIn("pre", at.startContainer)) { var it = itemAt(at.startContainer); return turn(it && kindOf(it.parentElement!) === "check" ? "ul" : "check"); }
    var b = curBlock(), li = b && b.closest("li"), list = li && li.parentElement;
    if (list && list.tagName === "UL" && list.classList.contains("checklist")) { list.classList.remove("checklist"); if (!list.className) list.removeAttribute("class"); ([] as HTMLElement[]).forEach.call(list.children, function (l) { l.removeAttribute("data-checked"); }); onEdit(); App.paintTools(); return; }
    if (!(list && list.tagName === "UL")) { exec("insertUnorderedList"); b = curBlock(); li = b && b.closest("li"); list = li && li.parentElement; }
    if (list && list.tagName === "UL") { list.classList.add("checklist"); ([] as HTMLElement[]).forEach.call(list.children, function (l) { if (!l.hasAttribute("data-checked")) l.setAttribute("data-checked", "false"); }); onEdit(); App.paintTools(); }
  }
  function insertTable(rows: number, cols: number) {
    rows = rows || 3; cols = cols || 3;
    var h = "<table><thead><tr>"; for (var c = 0; c < cols; c++) h += "<th><br></th>"; h += "</tr></thead><tbody>";
    for (var r = 0; r < rows - 1; r++) { h += "<tr>"; for (var c2 = 0; c2 < cols; c2++) h += "<td><br></td>"; h += "</tr>"; }
    insertBlockHTML(h + "</tbody></table>");
    var t = $$("table", App.ed as ParentNode).filter(function (x) { return !x.dataset.seen; }).pop();
    $$("table", App.ed as ParentNode).forEach(function (x) { x.dataset.seen = String(1); });
    if (t) { var th = t.querySelector("th"); if (th) placeCaret(th, true); }
    $$("table[data-seen]", App.ed as ParentNode).forEach(function (x) { x.removeAttribute("data-seen"); });
  }
  function restOf(b: HTMLElement, r: Range) {
    if (!/^(P|H[1-3]|BLOCKQUOTE)$/.test(b.tagName)) return;
    var cut = document.createRange(), at = r.cloneRange(), line = nodeEl(r.startContainer) as HTMLElement, br: HTMLElement | undefined; at.collapse(true); cut.selectNodeContents(b);
    while (line !== b && line.parentNode !== b) line = line.parentNode as HTMLElement;
    if (line !== b && /^(P|H[1-3]|UL|OL|PRE|TABLE|DIV)$/.test(line.tagName)) cut.setStartAfter(line);
    else {
      br = $$("br", b).filter(function (x) { return !x.closest(".math,.emb") && at.comparePoint(x.parentNode!, ([] as ChildNode[]).indexOf.call(x.parentNode!.childNodes, x as ChildNode)) >= 0; })[0]; if (!br) return;
      cut.setStartAfter(br);
    }
    var some = cut.cloneContents(); if (!some.textContent!.replace(/[\u200b\s]/g, "") && !some.querySelector("img,.math,.emb")) return;
    var rest = b.cloneNode(false) as HTMLElement; rest.removeAttribute("data-br"); rest.appendChild(cut.extractContents()); if (br) br.remove(); b.after(rest);
  }
  function splitList(list: HTMLElement, li: HTMLElement, gone?: boolean) {
    if (!li.nextElementSibling) return; var rest = list.cloneNode(false) as HTMLElement, n = ([] as Element[]).indexOf.call(list.children, li) + (gone || LISTS.hollow(li) ? 0 : 1); rest.removeAttribute("data-br");
    if (list.tagName === "OL") rest.setAttribute("start", String((parseInt(list.getAttribute("start")!, 10) || 1) + n));
    while (li.nextSibling) rest.appendChild(li.nextSibling); list.after(rest);
  }
  /* put block HTML after the line the caret is on (or replace an empty paragraph) and keep a paragraph after it */
  function insertBlockHTML(h: string) { step(function () { putBlock(h); }); }
  function putBlock(h: string) {
    var r = rangeIn(); if (!r) { placeCaret(App.ed as HTMLElement, false); r = rangeIn(); }
    var tail = r && LISTS.put(h, r); if (tail) { HubMath.drawAll(App.ed as HTMLElement, true); placeCaret(tail, false); onEdit(); return; }
    var hollow = function (n: Node | null | undefined) { return !!n && (n as HTMLElement).tagName === "P" && !n.textContent!.trim() && !(n as HTMLElement).querySelector("img"); };
    var from = r!.startContainer, kids = App.ed.childNodes, o = r!.startOffset, tb = (from === App.ed ? (hollow(kids[o]) ? kids[o] : kids[o - 1]) : topBlock(from)) as HTMLElement | null | undefined;
    while (tb && tb.matches && tb.matches(".cols,.callout") && tb !== from && tb.contains(from)) { var inn: Node = from; while (inn.parentNode !== tb) inn = inn.parentNode!; tb = inn as HTMLElement; }
    var li = nodeEl(from) as HTMLElement, box: Node = tb ? tb.parentNode! : App.ed, after: ChildNode | null = null, empty = hollow(tb), bul: HTMLElement | null = null;
    if (tb && /^[UO]L$/.test(tb.tagName) && tb.contains(from)) { li = li.closest("td,th") ? li.closest("table")!.closest("li")! : li.closest("li")!; bul = li && tb.contains(li) ? li : null; }
    if (bul && (bul.parentNode !== tb || LISTS.sub(bul))) { box = bul; after = LISTS.sub(bul); }
    else { if (bul) splitList(tb!, bul); else if (tb && !empty && tb.nodeType === 1 && tb.contains(from)) restOf(tb, r!); after = tb ? tb.nextSibling : App.ed.firstChild; }
    var nx = after && after.nodeType === 3 ? (after as Text).nextElementSibling : after as HTMLElement | null, on = nx && /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE)$/.test(nx.tagName) && !nx.querySelector("img") ? nx : null, hold = document.createElement("div"); hold.innerHTML = h + (on ? "" : "<p><br></p>");
    var nodes = ([] as ChildNode[]).slice.call(hold.childNodes);
    if (empty) tb!.replaceWith.apply(tb, nodes); else nodes.forEach(function (n) { box.insertBefore(n, after); });
    placeCaret(((on || nodes[nodes.length - 1]) as HTMLElement), true); if (bul && bul.isConnected && App.ed.contains(bul)) LISTS.sweep(bul);
    onEdit();
  }
  function insertCallout(kind: string) {
    var r = rangeIn(); if (!r) { placeCaret(App.ed as HTMLElement, false); r = rangeIn(); }
    var tb = r && topBlock(r.startContainer);
    var c = document.createElement("div"); c.className = "callout"; c.setAttribute("data-kind", kind);
    if (tb && (tb as HTMLElement).tagName === "P") return step(function () { var m = mark(r!), x = lineOf(m, false); x.replaceWith(c); c.appendChild(x); if (bareOf(x) && !x.querySelector("br")) x.appendChild(el("br")); if (kind === "fold") c.appendChild(el("p", "", "<br>")); if (!c.nextSibling) App.ed.appendChild(el("p", "", "<br>")); unmarkAt(m); onEdit(); });
    if (tb && (tb as HTMLElement).classList && (tb as HTMLElement).classList.contains("callout")) return step(function () { (tb as HTMLElement).setAttribute("data-kind", kind); (tb as HTMLElement).removeAttribute("data-shut"); onEdit(); });
    c.innerHTML = "<p><br></p>" + (kind === "fold" ? "<p><br></p>" : "");
    var had = $$(".callout", App.ed as ParentNode); insertBlockHTML(c.outerHTML);
    var mine = $$(".callout", App.ed as ParentNode).filter(function (x) { return had.indexOf(x) < 0; })[0];
    if (mine) placeCaret((((mine.querySelector("p") || mine) as HTMLElement)), true);
  }
  /* equations: the box opens where the caret is and puts the equation there */
  function insertMath() {
    if (!App.cur || App.cur.trashed) return;
    if (!rangeIn()) placeCaret(App.ed as HTMLElement, false);
    var r = rangeIn()!.cloneRange(), tb = topBlock(r.startContainer) as HTMLElement, pf = document.createElement("div"); pf.appendChild(r.cloneContents()); $$(".math", pf).forEach(function (m) { m.textContent = m.getAttribute("data-tex"); }); var picked = r.collapsed ? "" : pf.textContent.replace(/\u200b/g, "").trim();
    if (picked.length > 400) picked = "";
    HubMath.edit({ onSmart: function (v) { (App.ed as HTMLElement).focus({ preventScroll: true }); if (App.ed.contains(r.startContainer)) { sel()!.removeAllRanges(); sel()!.addRange(r); } insertSmart(v !== MathRead.guess(picked) ? v : undefined); }, tex: MathRead.guess(picked), block: !!(tb && tb.tagName === "P" && !tb.textContent.replace(/\u200b/g, "").trim()), onDone: function (tex, block) {
      (App.ed as HTMLElement).focus({ preventScroll: true }); if (App.ed.contains(r.startContainer)) { sel()!.removeAllRanges(); sel()!.addRange(r); } else placeCaret(App.ed as HTMLElement, false);
      if (block) insertBlockHTML("<p>" + HubMath.span(tex, true) + "</p>"); else { insertHTML(HubMath.span(tex) + "&nbsp;"); onEdit(); }
    }, onCancel: function () { (App.ed as HTMLElement).focus({ preventScroll: true }); if (App.ed.contains(r.startContainer)) { sel()!.removeAllRanges(); sel()!.addRange(r); } } });
  }
  /* a smart equation (smart-eq.ts): a box in the note for maths in your own words. What is selected becomes its text */
  function insertSmart(src?: string) {
    if (!App.cur || App.cur.trashed) return; if (!rangeIn()) placeCaret(App.ed as HTMLElement, false); var r = rangeIn();
    if (!r!.collapsed) { if (typeof src !== "string") { var pf = document.createElement("div"); pf.appendChild(r!.cloneContents()); $$(".math", pf).forEach(function (m) { m.textContent = m.getAttribute("data-src") || m.getAttribute("data-tex"); }); pf.innerHTML = pf.innerHTML.replace(/<br[^>]*>|<\/(p|li|h\d|div|tr|pre)>/gi, "\n"); src = pf.textContent.replace(/\u200b/g, "").replace(/\n{2,}/g, "\n").trim().slice(0, 2000); } document.execCommand("delete", false, null!); }
    src = typeof src === "string" ? src : ""; insertBlockHTML('<p><span class="math" data-new="1" data-block="1" data-tex="' + esc(MathRead.lines(src)) + '" data-src="' + esc(src) + '"></span></p>');
    var m = $(".math[data-new]", App.ed as ParentNode); if (m) { m.removeAttribute("data-new"); editSmart(m); }
  }
  function editSmart(m: HTMLElement) {
    var ctrl: AbortController = null!, near = m.closest("p,li,td") || m;
    SmartEq.open(m, {
      ask: function (text, bad) {
        ctrl = new AbortController(); var q = { out: "", last: { action: "smarteq" } } as AiMessage, i = ([] as HTMLElement[]).indexOf.call((App.ed as HTMLElement).children, topBlock(m) as HTMLElement), about = ([] as HTMLElement[]).slice.call((App.ed as HTMLElement).children, Math.max(0, i - 4), i).map(function (x) { return textOf(HubMath.toAi((bare(x) as any).outerHTML || "")); }).join("\n").slice(-1200);
        return App.aiFetch(q, ctrl, "/api/notes-ai", { action: "smarteq", html: text, title: titleEl.value, ask: about, bad: bad }).then(function () { return q.out; });
      },
      stop: function () { if (ctrl) ctrl.abort(); }, save: function () { onEdit(); },
      gone: function (x) { var p = x.parentNode as HTMLElement; x.remove(); if (p && p.tagName === "P" && !p.textContent.replace(/\u200b/g, "").trim() && !p.children.length) p.innerHTML = "<br>"; onEdit(); (App.ed as HTMLElement).focus({ preventScroll: true }); if (p && p.isConnected) placeCaret(p, true); },
      after: function () { var tb = topBlock(m) as HTMLElement, nx = near.nextElementSibling || tb && tb.nextElementSibling; (App.ed as HTMLElement).focus({ preventScroll: true }); if (near.tagName === "LI") placeCaret(near, false); else if (nx && !nx.matches(".emb,.pics,table,hr")) placeCaret(nx as HTMLElement, true); },
      keys: function (x, cl) { if (cl) cl(); if (x.isConnected) editMath(x, true); else insertMath(); }
    });
  }
  function editMath(m: HTMLElement, keys?: boolean) {
    if (m.hasAttribute("data-src") && !keys) return editSmart(m);
    var back = function () { if (!m.isConnected) return; var at = document.createRange(); at.setStartAfter(m); at.collapse(true); (App.ed as HTMLElement).focus({ preventScroll: true }); sel()!.removeAllRanges(); sel()!.addRange(at); };
    HubMath.edit({ onSmart: function (v) { App.change(function () { m.setAttribute("data-tex", v); if (!m.getAttribute("data-src")) m.setAttribute("data-src", v); m.setAttribute("data-block", "1"); }); editSmart(m); }, tex: m.getAttribute("data-tex")!, block: m.hasAttribute("data-block"), target: m,
      onDone: function (tex, block) { if (!m.isConnected) return; if (tex !== m.getAttribute("data-tex")) m.removeAttribute("data-src"); m.setAttribute("data-tex", tex); if (block) m.setAttribute("data-block", "1"); else m.removeAttribute("data-block"); HubMath.draw(m); HubMath.pad(m); onEdit(); back(); }, onCancel: back,
      onDelete: function () { var mp = m.parentNode as HTMLElement, at = document.createRange(); at.setStartBefore(m); at.collapse(true); App.change(function () { m.remove(); LISTS.sweep(mp); if (mp.isConnected && mp !== App.ed && !mp.firstChild) mp.innerHTML = "<br>"; }); (App.ed as HTMLElement).focus({ preventScroll: true }); if (App.ed.contains(at.startContainer)) { sel()!.removeAllRanges(); sel()!.addRange(at); } } });
    m.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function insertYt(v: { id: string; t?: string | number }) { if (!App.cur || App.cur.trashed) return; App.change(function () { insertBlockHTML('<div class="emb" data-kind="yt" data-id="' + v.id + '"' + (v.t ? ' data-t="' + v.t + '"' : "") + "></div>"); }); }
  function askYt() {
    var r = rangeIn() && rangeIn()!.cloneRange(), box = el("div", "linkp"), inp = el("input"), ok = el("button", "btn primary", "Add"); inp.type = "url"; inp.placeholder = "Paste a YouTube link"; ok.type = "button"; box.append(inp, ok);
    var go = function () { var v: Task = HubPlayer.yt(inp.value) as Task; if (!v) { toast("That isn't a link to a YouTube video."); return inp.focus(); } App.closePops(); (App.ed as HTMLElement).focus({ preventScroll: true }); if (r) { sel()!.removeAllRanges(); sel()!.addRange(r); } insertYt(v); };
    ok.addEventListener("click", go); inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); go(); } if (e.key === "Escape") App.closePops(); }); var p = App.popAt(r ? App.rangeRect(r) : App.ed, box); p.dataset.float = String(1); setTimeout(function () { inp.focus(); }, 0);
  }
  /* the round AI button in the diagram window: what they ask for, on top of what is there. A mistake in it goes back once */
  function askDiagram(ask: boolean, now: string, signal: AbortSignal) {
    var m: AiMessage = { last: { action: "diagram" }, out: "" } as AiMessage, body: BodyState = { action: "diagram", ask: ask, now: now.slice(0, 4000), html: App.forAi(App.cur && isDeck(App.cur) ? App.cur.html : serialize(), m).slice(0, 59000), title: titleEl.value } as BodyState, get = function () { m.out = ""; return App.aiFetch(m, { signal: signal }, "/api/notes-ai", body).then(function () { return HubDiagram.check(App.dgSrc(m)); }); };
    return get().then(function (bad) { if (!bad) return ""; body.bad = App.dgSrc(m).slice(0, 4000) + "\n\nERROR: " + bad; return get(); }).then(function (bad) { if (bad || !App.dgSrc(m)) throw new Error("That didn\u2019t come out right. Try saying it another way."); return App.dgSrc(m); });
  }
  function insertDiagram(kind: string) {
    if (!App.cur || App.cur.trashed) return;
    if (!rangeIn()) placeCaret(App.ed as HTMLElement, false); var r = rangeIn()!.cloneRange();
    HubDiagram.edit({ kind: typeof kind === "string" ? kind : "", ai: askDiagram, onDone: function (src: any) { (App.ed as HTMLElement).focus({ preventScroll: true }); if (App.ed.contains(r.startContainer)) { sel()!.removeAllRanges(); sel()!.addRange(r); } insertBlockHTML('<div class="emb" data-kind="diagram" data-src="' + esc(src) + '"></div>'); onEdit(); } });
  }
  function editDiagram(x: HTMLElement) { HubDiagram.edit({ src: x.getAttribute("data-src"), ai: askDiagram, onDone: function (src: string) { if (!x.isConnected) return; x.setAttribute("data-src", src); HubDiagram.draw($(".dg", x), src); onEdit(); } }); }
  paper.addEventListener("click", function (e: Event) { var m = (e.target! as HTMLElement).closest && (e.target! as HTMLElement).closest(".math"); if (m && !m.classList.contains("smart-on") && App.ed.contains(m) && App.cur && !App.cur.trashed) { e.preventDefault(); editMath(m); } });
  function clearFormat() { if (perCell(clearFormat)) return; if (marks().length) return App.change(function () { unmark(); clearFormat(); }); exec("removeFormat"); var b = curBlock(); if (b && /^H[1-3]$|^PRE$|^BLOCKQUOTE$/.test(b.tagName)) exec("formatBlock", "<p>"); }
});
