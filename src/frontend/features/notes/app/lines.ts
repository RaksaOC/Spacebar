/* Keys and typing like in a code editor: lines that move, copy and go, brackets that close, code that keeps its indent */

export interface OPENState {
  "(": string; "[": string; "{": string; "\"": string; "'": string; "`": string;
}

NotesApp.part(function (App) {
  "use strict";
  var MAC = App.MAC, U = App.U, paper = App.paper, sel = App.sel, rangeIn = App.rangeIn, el = App.el, nodeEl = App.nodeEl, change = App.change, placeCaret = App.placeCaret,
      BOX = ".callout,.cols,blockquote", OPEN: Record<string, string> = { "(": ")", "[": "]", "{": "}", "\"": "\"", "'": "'", "`": "`" };
  App.PAIRS = OPEN; App.dropCode = dropCode; App.codeToText = codeToText; App.offIn = offIn; App.textIn = textIn; App.pointIn = pointIn; App.selectIn = selectIn;

  /* Chrome writes a new line in code as <br>: it counts as one character here, except the last one, which only holds the line open */
  function bits(b: any) { var w = document.createTreeWalker(b, 5, function (n) { return n.nodeType === 3 || (n as HTMLElement).tagName === "BR" ? 1 : 3; }), L = [], n; while ((n = w.nextNode())) if (n.nodeType === 1 || (n as HTMLSelectElement).length) L.push(n); if (L.length && L[L.length - 1].nodeType === 1) L.pop(); return L; }
  function textIn(b: { hubTab: unknown } | string | Node) { return bits(b).map(function (n) { return n.nodeType === 3 ? (n as Text).data : "\n"; }).join(""); }
  function offIn(b: any, n: Node, o: number) { var r = document.createRange(), c, k; r.selectNodeContents(b); r.setEnd(n, o); c = r.cloneContents(); k = c.textContent.length + c.querySelectorAll("br").length; return Math.min(k, textIn(b).length); }
  function pointIn(b: { hubTab: unknown } | string | Node, off: number) {
    var L = bits(b), i, n: any, last = null; for (i = 0; i < L.length; i++) { n = L[i]; if (n.nodeType === 3) { if (off <= (n as HTMLSelectElement).length) return [n, off]; off -= (n as HTMLSelectElement).length; last = [n, (n as HTMLSelectElement).length]; } else { var at = ([] as ChildNode[]).indexOf.call(n.parentNode.childNodes, n); if (!off) return [n.parentNode, at]; off--; last = [n.parentNode, at + 1]; } }
    return last || [b, 0];
  }
  function selectIn(b: { hubTab: unknown } | string | Node, x: number, y?: number) { var a = pointIn(b, x), z = y == null || y === x ? a : pointIn(b, y), r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(z[0], z[1]); sel()!.removeAllRanges(); sel()!.addRange(r); }
  function preOf(r: Range) { var p = (nodeEl(r.startContainer) as HTMLElement).closest("pre"); return p && App.ed.contains(p) && p.contains(r.endContainer) ? p : null; }
  function open() { return App.cur && !App.cur.trashed && (App.ed as HTMLElement).isContentEditable; }

  /* ---------- lines of text ---------- */
  function unit(n: Node | null) {
    if (n === App.ed) return null; var x: ParentNode | null = nodeEl(n) as HTMLElement;
    for (; x && x !== App.ed; x = x.parentNode) {
      if ((x as HTMLElement).tagName === "LI") return x; if ((x as HTMLElement).tagName === "TR" && (x.parentNode as HTMLElement).tagName !== "THEAD" && !(x as HTMLElement).closest("table")!.querySelector("[rowspan]")) return x;
      var p = x.parentNode as HTMLElement; if (p === App.ed || p.matches(BOX) && !(p.matches('[data-kind="fold"]') && x === p.firstElementChild)) return x;
    } return null;
  }
  function depth(x: ParentNode | null) { var d = 0; while (x && x !== App.ed) { d++; x = x.parentNode; } return d; }
  function units() {
    var r = rangeIn(); if (!r) return null; var s = r.startContainer, e = r.endContainer; if (s === App.ed) s = App.ed.childNodes[r.startOffset] || App.ed.lastChild; if (e === App.ed) e = App.ed.childNodes[Math.max(0, r.endOffset - 1)] || App.ed.lastChild;
    var A = unit(s) as HTMLElement, B = unit(e) as HTMLElement, eb = App.blockOf(e); if (!A || !B) return null; if (A !== B && !r.collapsed && eb && !eb.contains(s) && App.offIn(eb, r.endContainer === App.ed ? eb : r.endContainer, r.endContainer === App.ed ? 0 : r.endOffset) === 0 && B.previousElementSibling && B.parentNode === A.parentNode) B = B.previousElementSibling as HTMLElement;
    for (var i = 0; A && B && A.parentNode !== B.parentNode && i < 30; i++) { if (depth(A) >= depth(B)) A = unit(A.parentNode) as HTMLElement; else B = unit(B.parentNode) as HTMLElement; } if (!A || !B || A.parentNode !== B.parentNode) return null;
    var L = [A]; while (A !== B && (A = A.nextElementSibling as HTMLElement)) L.push(A); return L;
  }
  function keepSel(fn: () => void) { var r = rangeIn(), k: any = r && [r.startContainer, r.startOffset, r.endContainer, r.endOffset]; fn(); if (k && k[0].isConnected && (k[2]).isConnected) { r = document.createRange(); r.setStart(k[0] as Node, k[1]); r.setEnd(k[2] as Node, k[3]); sel()!.removeAllRanges(); sel()!.addRange(r); } }
  function gone(box: ParentNode | null) { while (box && box !== App.ed && !box.firstElementChild && !box.textContent!.trim()) { var p = box.parentNode; (box as HTMLElement).remove(); box = p; } }
  function put(L: Node[] | null, spot: HTMLElement | null, after: boolean) { if (after) L!.slice().reverse().forEach(function (x) { spot!.after(x); }); else L!.forEach(function (x) { spot!.before(x); }); }
  function moveTo(d: number) {
    var L = units(); if (!L) return; var up = d < 0, box = L[0].parentNode as HTMLElement, near = function (a: HTMLElement, z: HTMLElement) { return up ? a.previousElementSibling : z.nextElementSibling; }, nb = near(L[0], L[L.length - 1]);
    var title = up && nb && box.matches('[data-kind="fold"]') && nb === box.firstElementChild, list = /^[UO]L$/.test(box.tagName); if (nb && !title) return go(function () { if (up) (L![L!.length - 1]).after(nb!); else (L![0]).before(nb!); });
    if (box === App.ed || (L[0]).tagName === "TR") return; var up1 = list && (box.parentNode as HTMLElement).tagName === "LI" ? box.parentNode : null; if (up1) return go(function () { put(L, up1 as HTMLElement, !up); gone(box); }); if (!list) return go(function () { put(L, box, !up); gone(box); });
    var n2 = near(box, box); if (!n2) return; if (box.children.length === L.length) return go(function () { if (up) box.after(n2!); else box.before(n2!); });
    go(function () { if (n2!.tagName === box.tagName && n2!.className === box.className) { if (up) n2!.append.apply(n2, L!); else n2!.prepend.apply(n2, L!); return; } var l2 = box.cloneNode(false) as HTMLElement; l2.removeAttribute("start"); l2.append.apply(l2, L!); if (up) n2!.before(l2); else n2!.after(l2); });
    function go(fn: () => void) { change(function () { keepSel(fn); }); (L![0]).scrollIntoView({ block: "nearest" }); }
  }
  function copyTo(d: number) {
    var L = units(), r = rangeIn(); if (!L || L.some(function (x) { return x.matches(".emb,.ai-sug") || x.querySelector(".emb"); })) return;
    var way = function (n: any) { var i = L!.findIndex(function (x) { return x.contains(n); }), p = []; if (i < 0) return null; while (n !== L![i]) { p.unshift(([] as ChildNode[]).indexOf.call(n.parentNode.childNodes, n)); n = n.parentNode; } return [i, p]; }, a = way(r!.startContainer), z = way(r!.endContainer), ao = r!.startOffset, zo = r!.endOffset;
    change(function () { var N = L!.map(function (x) { return x.cloneNode(true); }); keepSel(function () { put(N, L![L!.length - 1], true); }); if (d > 0 && a && z) { var to = function (w: any[]) { return w[1].reduce(function (n: HTMLElement, i: any) { return n.childNodes[i]; }, N[w[0] as number]); }, q = document.createRange(); q.setStart(to(a), ao); q.setEnd(to(z), zo); sel()!.removeAllRanges(); sel()!.addRange(q); } });
    var b = App.curBlock(); if (b) b.scrollIntoView({ block: "nearest" });
  }
  function drop() {
    var L = units(); if (!L) return; change(function () {
      var next: ParentNode | null = (L![L!.length - 1]).nextElementSibling || (L![0]).previousElementSibling, box = L![0].parentNode; if (L!.length === 1 && (L![0]).tagName === "LI") { var K = ([] as HTMLElement[]).filter.call((L![0]).children, function (x) { return /^[UO]L$/.test(x.tagName); }), first = K[0] && K[0].firstElementChild; K.forEach(function (k) { while (k.firstElementChild) (L![0]).before(k.firstElementChild); }); next = first || next; }
      if (!next) { next = box; while (next !== App.ed && !(next! as HTMLElement).nextElementSibling && !(next! as HTMLElement).previousElementSibling) next = next!.parentNode; next = next === App.ed ? null : (next! as HTMLElement).nextElementSibling || (next! as HTMLElement).previousElementSibling; } L!.forEach(function (x) { x.remove(); }); gone(box);
      if (!(App.ed as HTMLElement).firstElementChild) App.ed.appendChild(el("p", "", "<br>")); if (!next || !next.isConnected) next = (App.ed as HTMLElement).lastElementChild; placeCaret((((next! as HTMLElement).matches("table") ? next!.querySelector("td,th") : next) as HTMLElement), true);
    });
  }
  function newLine(above: boolean) {
    var r = rangeIn(), b = App.curBlock(), u = r && unit(r.startContainer); if (!u || !b || b.closest("td,th,pre") || b.matches('[data-kind="fold"] > :first-child')) return false;
    change(function () { var li = (u! as HTMLElement).tagName === "LI", n = el(li ? "li" : "p", "", "<br>"); if (li && (u!.parentNode! as HTMLElement).classList.contains("checklist")) n.setAttribute("data-checked", "false"); if (above) (u! as HTMLElement).before(n); else (u! as HTMLElement).after(n); placeCaret(n, true); }); return true;
  }
  function lineRange(b: HTMLElement) { var r = document.createRange(); r.selectNodeContents(b); var k = b.tagName === "LI" && ([] as HTMLElement[]).filter.call(b.children, function (x) { return /^[UO]L$/.test(x.tagName); })[0]; if (k) r.setEndBefore(k); return r; }
  function pickLine() {
    var r = rangeIn(), b = App.curBlock(); if (!r || !b) return; var pre = preOf(r); if (pre) { var x = span(pre); return selectIn(pre, x.ls, Math.min(x.t.length, x.le + 1)); }
    var l = lineRange(b), eb = App.blockOf(r.endContainer) || b, full = !r.collapsed && r.toString() === l.toString() || eb !== b; if (full) { var w = document.createTreeWalker(App.ed, 1); w.currentNode = eb; var n; while ((n = w.nextNode())) if ((n as HTMLElement).matches("p,h1,h2,h3,li,td,th") && !eb.contains(n)) break; if (n) { var z = lineRange(n as HTMLElement); l.setStart(r.startContainer, r.startOffset); l.setEnd(z.endContainer, z.endOffset); } } sel()!.removeAllRanges(); sel()!.addRange(l);
  }
  function grabLine(cut: boolean) {
    var r = rangeIn(), b = App.curBlock(), pre = r && preOf(r); if (!b || !r!.collapsed || App.selImg || App.TBL && App.TBL.picked()) return false; var k = r!.cloneRange(), l; if (pre) { var x = span(pre); if (x.ls === x.le) return false; selectIn(pre, x.ls, Math.min(x.t.length, x.le + 1)); } else { l = lineRange(b); if (!l.toString().replace(/\u200b/g, "").trim()) return false; sel()!.removeAllRanges(); sel()!.addRange(l); }
    document.execCommand("copy"); sel()!.removeAllRanges(); sel()!.addRange(k); if (cut) { if (pre) codeDrop(pre); else if (b.closest("td,th")) { sel()!.removeAllRanges(); sel()!.addRange(l!); document.execCommand("delete"); } else drop(); } return true;
  }

  /* ---------- lines of code ---------- */
  function span(pre: { hubTab: unknown } | string | Node) { var r = rangeIn(), t = textIn(pre), a = offIn(pre, r!.startContainer, r!.startOffset), z = r!.collapsed ? a : offIn(pre, r!.endContainer, r!.endOffset), e = z > a && t[z - 1] === "\n" ? z - 1 : z, le = t.indexOf("\n", e); return { t: t, a: a, z: z, ls: a ? t.lastIndexOf("\n", a - 1) + 1 : 0, le: le < 0 ? t.length : le }; }
  function swap(pre: any, from: number, to: number, str: string, a: number, z: number) { change(function () { var x = pointIn(pre, from), y = pointIn(pre, to), r = document.createRange(); r.setStart(x[0], x[1]); r.setEnd(y[0], y[1]); r.deleteContents(); if (str) r.insertNode(document.createTextNode(str)); pre.normalize(); var l = pre.lastChild; if (!l || l.nodeType === 3 && /\n$/.test(l.data)) pre.appendChild(el("br")); selectIn(pre, a, z); }); }
  function codeMove(pre: { hubTab: unknown } | string | Node, d: number) { var x = span(pre), t = x.t, o; if (d < 0) { if (!x.ls) return; var ps = x.ls > 1 ? t.lastIndexOf("\n", x.ls - 2) + 1 : 0; o = t.slice(ps, x.ls - 1); swap(pre, ps, x.le, t.slice(x.ls, x.le) + "\n" + o, x.a - o.length - 1, x.z - o.length - 1); } else { if (x.le >= t.length || x.le === t.length - 1) return; var ne = t.indexOf("\n", x.le + 1); if (ne < 0) ne = t.length; o = t.slice(x.le + 1, ne); swap(pre, x.ls, ne, o + "\n" + t.slice(x.ls, x.le), x.a + o.length + 1, x.z + o.length + 1); } }
  function codeCopy(pre: HTMLElement, d: number) { var x = span(pre), s = x.t.slice(x.ls, x.le), n = d > 0 ? s.length + 1 : 0; swap(pre, x.le, x.le, "\n" + s, x.a + n, x.z + n); }
  function codeDrop(pre: HTMLElement) { var x = span(pre), t = x.t, last = x.le >= t.length, from = last && x.ls ? x.ls - 1 : x.ls, at = !last ? x.ls : from ? t.lastIndexOf("\n", from - 1) + 1 : 0; if (!t) return dropCode(pre); swap(pre, from, last ? x.le : x.le + 1, "", Math.max(0, at), Math.max(0, at)); }
  function dropCode(pre: any) {
    if (!App.ed.contains(pre)) return; change(function () { var next = pre.nextElementSibling || pre.previousElementSibling, box = pre.parentNode; pre.remove(); if (!next) { next = el("p", "", "<br>"); box.appendChild(next); } (App.ed as HTMLElement).focus({ preventScroll: true }); if (next.matches(".emb,.pics,hr")) { var p = el("p", "", "<br>"); next.before(p); next = p; } placeCaret(next.matches("table") ? next.querySelector("td,th") : next, true); });
  }
  function codeToText(pre: HTMLElement) {
    change(function () { var P = textIn(pre).split("\n").map(function (t) { var p = el("p"); if (t.trim()) p.textContent = t.replace(/^[ \t]+/, function (w) { return w.replace(/\t/g, "    ").replace(/ /g, "\u00a0"); }); else p.appendChild(el("br")); return p; }); pre.replaceWith.apply(pre, P); placeCaret(P[0], true); });
  }
  function lang(pre: { hubTab: unknown } | string | Node) { try { return HubCode.langOf(pre); } catch (e) { return ""; } }
  function step1(pre: any, t: string) { return pre.hubTab = /^\t/m.test(t) ? "\t" : /^ {2}\S/m.test(t) ? "  " : pre.hubTab || (/^ {4}/m.test(t) || lang(pre) === "py" ? "    " : "  "); }
  function each(pre: { hubTab: unknown } | string | Node, fn: (L: string[]) => string[]) { var x = span(pre), L = x.t.slice(x.ls, x.le).split("\n"), N = fn(L), s = N.join("\n"), d0 = N[0].length - L[0].length; if (s === L.join("\n")) return; swap(pre, x.ls, x.le, s, Math.max(x.ls, x.a + d0), Math.max(x.ls, x.z + s.length - (x.le - x.ls))); }
  function codeIn(pre: HTMLElement, out: boolean) { var u = step1(pre, textIn(pre)); each(pre, function (L) { return L.map(function (l) { return out ? l.replace(u === "\t" ? /^(\t| {1,4})/ : new RegExp("^( {1," + u.length + "}|\\t)"), "") : l || L.length === 1 ? u + l : l; }); }); }
  function codeNote(pre: HTMLElement) {
    var g = lang(pre), T = /^(py|sh)$/.test(g) ? ["#", ""] : g === "sql" ? ["--", ""] : g === "html" ? ["<!--", "-->"] : g === "css" ? ["/*", "*/"] : ["//", ""];
    each(pre, function (L) { var F = L.filter(function (l) { return l.trim(); }), on = F.length && F.every(function (l) { return l.trim().indexOf(T[0]) === 0; }), m = Math.min.apply(null, F.map(function (l) { return /^\s*/.exec(l)![0].length; })); return L.map(function (l) { if (!l.trim()) return l; if (!on) return l.slice(0, m) + T[0] + " " + l.slice(m) + (T[1] ? " " + T[1] : ""); var i = l.indexOf(T[0]); l = l.slice(0, i) + l.slice(i + T[0].length).replace(/^ /, ""); return T[1] ? l.replace(new RegExp(" ?" + T[1].replace(/[*/]/g, "\\$&") + "\\s*$"), "") : l; }); });
  }
  function codeEnter(pre: HTMLElement) {
    var r = rangeIn(); if (!r!.collapsed) return false; var x = span(pre), t = x.t, head = t.slice(x.ls, x.a), ind = /^[ \t]*/.exec(head)![0], u = step1(pre, t), tail = t.slice(x.a, x.le);
    if (ind && !head.trim() && !tail.trim() && !t.slice(x.le).trim()) { selectIn(pre, x.ls, x.le); document.execCommand("delete"); return true; }
    var o = /[({[]\s*$/.exec(head), more = o || lang(pre) === "py" && /:\s*$/.test(head); if (!ind && !more) return false; var mid = o && tail[0] === OPEN[o[0].trim()], s = "\n" + ind + (more ? u : ""); document.execCommand("insertText", false, s + (mid ? "\n" + ind : "")); if (mid && (sel()!.modify as any)) for (var i = 0; i <= ind.length; i++) sel()!.modify("move", "backward", "character"); return true;
  }

  /* ---------- brackets ---------- */
  function around() { var r = rangeIn(), b = r && (preOf(r) || App.blockOf(r.startContainer)); if (!b || !b.contains(r!.endContainer)) return null; var a = offIn(b, r!.startContainer, r!.startOffset), z = r!.collapsed ? a : offIn(b, r!.endContainer, r!.endOffset), t = textIn(b); return { b: b, a: a, z: z, t: t, code: b.tagName === "PRE", p: t[a - 1] || "", n: t[z] || "" }; }
  paper.addEventListener("beforeinput", function (e: InputEvent) {
    if (e.defaultPrevented || !open() || App.many() || U.pairs === false || !App.ed.contains(e.target as Node) || e.isComposing || App.slash) return; var ch = e.data, c;
    if (e.inputType === "deleteContentBackward") { c = around(); if (c && c.a === c.z && c.p && (OPEN as Record<string, string>)[c.p] === c.n && (c.code || /[([{]/.test(c.p))) { e.preventDefault(); selectIn(c.b, c.a - 1, c.a + 1); document.execCommand("delete"); } return; }
    if (e.inputType !== "insertText" || !ch || ch.length !== 1 || !/[()[\]{}"'`*_~]/.test(ch)) return; c = around(); if (!c) return;
    if (c.a !== c.z) {
      if (!c.t.slice(c.a, c.z).trim() || /[)\]}]/.test(ch) || c.code && /[*_~]/.test(ch)) return; while (/\s/.test(c.t[c.z - 1])) c.z--; e.preventDefault(); if (!c.code && /[`*_~]/.test(ch)) { if (ch === "`") App.insertHTML("<code>" + App.esc(c.t.slice(c.a, c.z)) + "</code>\u200b"); else App.exec(({ "*": "bold", _: "italic", "~": "strikeThrough" } as Record<string, string>)[ch]); return; }
      selectIn(c.b, c.z); document.execCommand("insertText", false, (OPEN as Record<string, string>)[ch]); selectIn(c.b, c.a); document.execCommand("insertText", false, ch); selectIn(c.b, c.a + 1, c.z + 1); return;
    }
    var line = c.t.slice(0, c.a).split("\n").pop(), many = function (s: string | undefined, k: string) { return s!.split(k).length - 1; }, q = /["'`]/.test(ch);
    if (ch === c.n && (/[)\]}]/.test(ch) || q && c.code)) { var o = ({ ")": "(", "]": "[", "}": "{" } as Record<string, string>)[ch], head = c.code ? c.t.slice(0, c.a) : line; if (q ? many(line, ch) % 2 : many(head, o) > many(head, ch)) { e.preventDefault(); selectIn(c.b, c.a + 1); if (!c.code) App.slashCheck(); } return; }
    if (!(OPEN as Record<string, string>)[ch] || q && !c.code) return; if (ch === "[" && c.p === "[" && c.n === "]" && !c.code) { selectIn(c.b, c.a, c.a + 1); document.execCommand("delete"); return; }
    if (c.n && !/[\s)\]},;:.]/.test(c.n) || !c.code && /[:;\-]/.test(c.p) || q && (/[\w"'`]/.test(c.p) || many(line, ch) % 2)) return;
    e.preventDefault(); document.execCommand("insertText", false, ch + (OPEN as Record<string, string>)[ch]); var s = sel(); if ((s!.modify as any)) s!.modify("move", "backward", "character"); if (!c.code) App.slashCheck();
  }, true);

  /* ---------- copy on select ---------- */
  var held = false; document.addEventListener("mousedown", function (e) { held = !e.button && App.ed.contains(e.target as Node); }, true);
  document.addEventListener("mouseup", function () { if (!held) return; held = false; if (!U.selcopy) return; setTimeout(function () { var r = rangeIn(); if (r && !r.collapsed && r.toString().trim() && !App.many() && App.ed.contains(document.activeElement)) document.execCommand("copy"); }, 0); }, true);

  /* ---------- keys ---------- */
  paper.addEventListener("keydown", function (e: KeyboardEvent) {
    if (e.isComposing || e.defaultPrevented || !open() || App.many() || App.slash || !(e.target === App.ed || App.ed.contains(e.target as Node)) || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target! as HTMLElement).tagName) || (e.target! as HTMLElement).closest(".emb,.ai-sug")) return;
    var r = rangeIn(); if (!r) return; var mod = MAC ? e.metaKey : e.ctrlKey, k = (e.key || "").toLowerCase(), pre = preOf(r), d = k === "arrowup" ? -1 : k === "arrowdown" ? 1 : 0, done = false;
    if (d && e.altKey && !e.ctrlKey && !e.metaKey) { done = true; if (pre) (e.shiftKey ? codeCopy : codeMove)(pre, d); else (e.shiftKey ? copyTo : moveTo)(d); }
    else if (mod && !e.altKey && e.shiftKey && k === "k") { done = true; if (pre) codeDrop(pre); else drop(); }
    else if (mod && !e.altKey && k === "enter" && !pre) done = newLine(e.shiftKey);
    else if (mod && !e.altKey && !e.shiftKey && k === "l") { done = true; pickLine(); }
    else if (mod && !e.altKey && !e.shiftKey && k === "a" && pre) { var c = span(pre); done = c.a > 0 || c.z < c.t.length; if (done) selectIn(pre, 0, c.t.length); }
    else if (mod && !e.altKey && !e.shiftKey && (k === "c" || k === "x") && r.collapsed) done = grabLine(k === "x");
    else if (mod && !e.altKey && !e.shiftKey && (k === "]" || k === "[")) { var li = App.closestIn("li", r.startContainer); if (pre) codeIn(pre, k === "["); else if (li) App.exec(k === "[" ? "outdent" : "indent"); done = !!(pre || li); }
    else if (mod && !e.altKey && k === "/" && pre) { done = true; codeNote(pre); }
    else if (k === "tab" && !mod && !e.altKey && pre) { done = true; if (e.shiftKey || !r.collapsed) codeIn(pre, e.shiftKey); else document.execCommand("insertText", false, step1(pre, textIn(pre))); }
    else if (k === "enter" && !mod && !e.altKey && !e.shiftKey && pre) done = codeEnter(pre);
    if (done) { e.preventDefault(); e.stopPropagation(); App.hideBubble(); }
  }, true);
});
