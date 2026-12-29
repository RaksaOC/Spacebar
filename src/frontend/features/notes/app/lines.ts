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
    if (shift(d)) return; var L = units(); if (!L) return; var up = d < 0, box = L[0].parentNode as HTMLElement, near = function (a: HTMLElement, z: HTMLElement) { return up ? a.previousElementSibling : z.nextElementSibling; }, nb = near(L[0], L[L.length - 1]);
    var title = up && nb && box.matches('[data-kind="fold"]') && nb === box.firstElementChild, list = /^[UO]L$/.test(box.tagName); if (nb && !title) return go(function () { if (list || (L![0]).tagName === "TR") { if (up) (L![L!.length - 1]).after(nb!); else (L![0]).before(nb!); return; } lift(up); L = units() || L; pass(L as HTMLElement[], near(L![0], L![L!.length - 1]) as HTMLElement, up); });
    if (box === App.ed || (L[0]).tagName === "TR") return; var up1 = list && (box.parentNode as HTMLElement).tagName === "LI" ? box.parentNode : null; if (up1) return go(function () { put(L, up1 as HTMLElement, !up); gone(box); }); if (!list) return go(function () { put(L, box, !up); gone(box); });
    var n2 = near(box, box); if (!n2) return; if (box.children.length === L.length) return go(function () { if (up) box.after(n2!); else box.before(n2!); });
    go(function () { if (n2!.tagName === box.tagName && n2!.className === box.className) { if (up) n2!.append.apply(n2, L!); else n2!.prepend.apply(n2, L!); return; } var l2 = box.cloneNode(false) as HTMLElement; l2.removeAttribute("start"); l2.append.apply(l2, L!); if (up) n2!.before(l2); else n2!.after(l2); });
    function go(fn: () => void) { change(function () { keepSel(fn); }); (L![0]).scrollIntoView({ block: "nearest" }); }
  }
  function pathIn(l: Line, n: Node) { var i = l.findIndex(function (x) { return x.contains(n); }), p: number[] = []; if (i < 0) return null; while (n !== l[i]) { p.unshift(([] as ChildNode[]).indexOf.call(n.parentNode!.childNodes, n as ChildNode)); n = n.parentNode!; } return function (m: Line) { return p.reduce(function (y: Node, j) { return y.childNodes[j]; }, m[i]); }; }
  function copyTo(d: number) {
    var q = picked(); if (q && q.L.length === 1 && q.last && (q.a > 0 || q.z < q.last)) {
      var b0 = q.L[0], a0 = q.a, z0 = q.z, R = rangeIn()!, n0 = R.startContainer, o0 = R.startOffset, n1 = R.endContainer, o1 = R.endOffset;
      return change(function () {
        var S = cut(b0), mine = S.slice(a0, z0 + 1), twin = mine.map(function (l) { return l.map(function (x) { return x.cloneNode(true) as ChildNode; }); }), use = d > 0 ? twin : mine, g = pathIn(mine[0], n0), h = pathIn(mine[mine.length - 1], n1); S.splice.apply(S, ([z0 + 1, 0] as any[]).concat(twin) as any); sew(b0, S);
        if (!g || !h) return caret(b0, d > 0 ? z0 + 1 : a0); var r = document.createRange(); r.setStart(g(use[0]), o0); r.setEnd(h(use[use.length - 1]), o1); sel()!.removeAllRanges(); sel()!.addRange(r);
      });
    }
    var L = units(), r = rangeIn(); if (!L || L.some(function (x) { return x.matches(".emb,.ai-sug") || x.querySelector(".emb"); })) return;
    var way = function (n: any) { var i = L!.findIndex(function (x) { return x.contains(n); }), p = []; if (i < 0) return null; while (n !== L![i]) { p.unshift(([] as ChildNode[]).indexOf.call(n.parentNode.childNodes, n)); n = n.parentNode; } return [i, p]; }, a = way(r!.startContainer), z = way(r!.endContainer), ao = r!.startOffset, zo = r!.endOffset;
    change(function () { var N = L!.map(function (x) { return x.cloneNode(true); }); keepSel(function () { put(N, L![L!.length - 1], true); }); if (d > 0 && a && z) { var to = function (w: any[]) { return w[1].reduce(function (n: HTMLElement, i: any) { return n.childNodes[i]; }, N[w[0] as number]); }, q = document.createRange(); q.setStart(to(a), ao); q.setEnd(to(z), zo); sel()!.removeAllRanges(); sel()!.addRange(q); } });
    var b = App.curBlock(); if (b) b.scrollIntoView({ block: "nearest" });
  }
  function drop() {
    var q = picked(); if (q && (q.a > 0 || q.z < q.last)) {
      var b = q.L, a0 = q.a, z0 = q.z, end = b.length - 1;
      return change(function () {
        b.forEach(function (x, i) { var S = cut(x), rest = S.filter(function (_, j) { return i === 0 && j < a0 || i === end && j > z0; }); if (rest.length) sew(x, rest); else x.remove(); });
        if (b[end].isConnected && z0 < q!.last) caret(b[end], end ? 0 : a0); else caret(b[0], count(b[0]) - 1);
      });
    }
    var L = units(); if (!L) return; change(function () {
      var next: ParentNode | null = (L![L!.length - 1]).nextElementSibling || (L![0]).previousElementSibling, box = L![0].parentNode; if (L!.length === 1 && (L![0]).tagName === "LI") { var K = ([] as HTMLElement[]).filter.call((L![0]).children, function (x) { return /^[UO]L$/.test(x.tagName); }), first = K[0] && K[0].firstElementChild; K.forEach(function (k) { while (k.firstElementChild) (L![0]).before(k.firstElementChild); }); next = first || next; }
      if (!next) { next = box; while (next !== App.ed && !(next! as HTMLElement).nextElementSibling && !(next! as HTMLElement).previousElementSibling) next = next!.parentNode; next = next === App.ed ? null : (next! as HTMLElement).nextElementSibling || (next! as HTMLElement).previousElementSibling; } L!.forEach(function (x) { x.remove(); }); gone(box);
      if (!(App.ed as HTMLElement).firstElementChild) App.ed.appendChild(el("p", "", "<br>")); if (!next || !next.isConnected) next = (App.ed as HTMLElement).lastElementChild; placeCaret((((next! as HTMLElement).matches("table") ? next!.querySelector("td,th") : next) as HTMLElement), true);
    });
  }
  function newLine(above: boolean) {
    var r = rangeIn(), b = App.curBlock(), u = r && unit(r.startContainer); if (!u || !b || b.closest("td,th,pre") || b.matches('[data-kind="fold"] > :first-child')) return false;
    if (count(b) > 1) { var at = rowOf(b, r!.startContainer, r!.startOffset) + (above ? 0 : 1); change(function () { var S = cut(b!); S.splice(at, 0, []); sew(b!, S); caret(b!, at); }); return true; }
    change(function () { var li = (u! as HTMLElement).tagName === "LI", n = el(li ? "li" : "p", "", "<br>"); if (li && (u!.parentNode! as HTMLElement).classList.contains("checklist")) n.setAttribute("data-checked", "false"); if (above) (u! as HTMLElement).before(n); else (u! as HTMLElement).after(n); placeCaret(n, true); }); return true;
  }
  function lineRange(b: HTMLElement) { var r = document.createRange(); r.selectNodeContents(b); var k = b.tagName === "LI" && ([] as HTMLElement[]).filter.call(b.children, function (x) { return /^[UO]L$/.test(x.tagName); })[0]; if (k) r.setEndBefore(k); return r; }
  type Line = ChildNode[];
  function brs(x: ParentNode) { return ([] as HTMLElement[]).filter.call(x.querySelectorAll("br"), function (y) { return !y.closest(".math"); }); }
  function bare(x: Node) { return !x.textContent!.replace(/[\u200b\r\n\t ]/g, "") && !(x as HTMLElement).querySelector("img,br,.math,.emb"); }
  function upTo(b: HTMLElement, n: Node, o: number) { var r = document.createRange(); r.setStart(b, 0); r.setEnd(n, o); return r.cloneContents(); }
  function afterBr(f: DocumentFragment) { var L = brs(f), l = L[L.length - 1]; if (!l) return bare(f); var r = document.createRange(); r.setStartAfter(l); r.setEnd(f, f.childNodes.length); return bare(r.cloneContents()); }
  function count(b: HTMLElement) { var f = lineRange(b).cloneContents(), n = brs(f).length; return n ? n + (afterBr(f) ? 0 : 1) : 1; }
  function rowOf(b: HTMLElement, n: Node, o: number) { return Math.min(count(b) - 1, brs(upTo(b, n, o)).length); }
  function lineAt(b: HTMLElement, i: number) { var r = lineRange(b), L = brs(b); if (i > 0 && L[i - 1]) r.setStartAfter(L[i - 1]); if (L[i] && r.comparePoint(L[i].parentNode!, ([] as ChildNode[]).indexOf.call(L[i].parentNode!.childNodes, L[i] as ChildNode)) <= 0) r.setEndBefore(L[i]); return r; }
  function nested(b: HTMLElement) { return ([] as HTMLElement[]).filter.call(b.children, function (x) { return /^[UO]L$/.test(x.tagName); })[0] || null; }
  function cut(b: HTMLElement): Line[] {
    var stop = nested(b), S: Line[] = [[]];
    brs(lineRange(b).cloneContents()).forEach(function (_, i) { var x = brs(b)[i]; while (x.parentNode !== b) { var p = x.parentNode as HTMLElement, tail = p.cloneNode(false) as HTMLElement; while (x.nextSibling) tail.appendChild(x.nextSibling); p.after(x); if (tail.firstChild) x.after(tail); if (!p.firstChild) p.remove(); } });
    for (var n = b.firstChild; n && n !== stop; n = n.nextSibling) if ((n as HTMLElement).tagName === "BR") S.push([]); else S[S.length - 1].push(n);
    if (S.length > 1 && S[S.length - 1].every(function (x) { return x.nodeType === 3 && !(x as Text).data.replace(/[\u200b\r\n\t ]/g, ""); })) S.pop(); return S;
  }
  function sew(b: HTMLElement, S: Line[]) {
    var stop = nested(b); while (b.firstChild && b.firstChild !== stop) b.firstChild.remove();
    S.forEach(function (l, i) { l.forEach(function (x) { b.insertBefore(x, stop); }); if (i < S.length - 1 || !l.some(function (x) { return x.nodeType === 1 || (x as Text).data; })) b.insertBefore(el("br"), stop); });
  }
  function caret(b: HTMLElement, i: number) { var r = lineAt(b, i); sel()!.collapse(r.startContainer, r.startOffset); }
  function keepAt(fn: () => void) { var r = rangeIn()!, k: any[] = [r.startContainer, r.startOffset, r.endContainer, r.endOffset], text = function (n: Node) { return n.nodeType === 3; }; fn(); if (!text(k[0]) || !text(k[2]) || !k[0].isConnected || !k[2].isConnected) return false; var q = document.createRange(); q.setStart(k[0], k[1]); q.setEnd(k[2], k[3]); sel()!.removeAllRanges(); sel()!.addRange(q); return true; }
  function picked() {
    var r = rangeIn(); if (!r || r.startContainer === App.ed || r.endContainer === App.ed) return null; var A = solid(r.startContainer), B = solid(r.endContainer), text = /^(P|H[1-6]|LI|TD|TH)$/; if (!text.test(A.tagName) || !text.test(B.tagName)) return null;
    var a = rowOf(A, r.startContainer, r.startOffset), z = rowOf(B, r.endContainer, r.endOffset);
    if (!r.collapsed && (A !== B || z > a) && afterBr(upTo(B, r.endContainer, r.endOffset))) { if (z > 0) z--; else if (B.previousElementSibling && B.previousElementSibling.tagName === "P") { B = B.previousElementSibling as HTMLElement; z = count(B) - 1; } }
    var L = [A], x: HTMLElement | null = A; if (A !== B) { if (A.tagName !== "P") return null; while (x && x !== B) { x = x.nextElementSibling as HTMLElement | null; if (!x || x.tagName !== "P") return null; L.push(x); } }
    return { L: L, a: a, z: z, last: count(B) - 1 };
  }
  function shift(d: number) {
    var p = picked(); if (!p) return false; var up = d < 0, L = p.L.slice(), A = L[0], B = L[L.length - 1], edge = up ? p.a === 0 : p.z === p.last, whole = p.a === 0 && p.z === p.last, off = 0;
    if (edge) {
      var nb = (up ? A.previousElementSibling : B.nextElementSibling) as HTMLElement | null;
      if (A.tagName !== "P" || !nb || nb.tagName !== "P" || L.concat(nb).every(function (x) { return count(x) === 1; })) return false;
      if (whole && count(nb) === 1) return false; if (up) { L.unshift(nb); off = count(nb); } else L.push(nb);
    }
    var x0 = off + p.a, y0 = p.z + off; for (var i = 0; i < p.L.length - 1; i++) y0 += count(p.L[i]);
    change(function () {
      var kept = keepAt(function () {
        var S = L.map(cut), flat = ([] as Line[]).concat.apply([], S), one: Line[]; if (up) { one = flat.splice(x0 - 1, 1); flat.splice(y0, 0, one[0]); } else { one = flat.splice(y0 + 1, 1); flat.splice(x0, 0, one[0]); }
        var at = 0; L.forEach(function (b, j) { sew(b, flat.slice(at, at += S[j].length)); });
      });
      if (!kept) { var m = x0 + d, j = 0; while (j < L.length - 1 && m >= count(L[j])) m -= count(L[j++]); caret(L[j], m); }
    });
    var c = App.curBlock(); if (c) c.scrollIntoView({ block: "nearest" }); return true;
  }
  function lift(up: boolean) {
    var p = picked(); if (!p || p.L.length > 1 || p.L[0].tagName !== "P" || !p.last || p.a === 0 && p.z === p.last || (up ? p.a > 0 : p.z < p.last)) return;
    var b = p.L[0], n = b.cloneNode(false) as HTMLElement, a = p.a, z = p.z, was = keepAt(function () { var S = cut(b), mine = S.splice(a, z - a + 1); sew(b, S); sew(n, mine); if (up) b.before(n); else b.after(n); }); if (!was) caret(n, 0);
  }
  function sameList(a: Element | null, b: Element | null) { return !!a && !!b && a !== b && /^[UO]L$/.test(a.tagName) && a.tagName === b.tagName && a.className === b.className; }
  function first(l: HTMLElement) { return parseInt(l.getAttribute("start")!, 10) || 1; }
  function pass(L: HTMLElement[], nb: HTMLElement, up: boolean) {
    var out = (up ? L[L.length - 1].nextElementSibling : L[0].previousElementSibling) as HTMLElement | null, n: HTMLElement;
    if (/^[UO]L$/.test(nb.tagName)) {
      var li = (up ? nb.lastElementChild : nb.firstElementChild) as HTMLElement, from = first(nb), len = nb.children.length; n = nb;
      if (len > 1) { n = nb.cloneNode(false) as HTMLElement; n.appendChild(li); if (up) nb.after(n); else nb.before(n); if (nb.tagName === "OL") { (up ? n : nb).setAttribute("start", String(from + (up ? len - 1 : 1))); } }
      if (up) L[L.length - 1].after(n); else L[0].before(n);
      if (sameList(n, out)) { if (up) { if (n.tagName === "OL") { var s = first(n); if (s > 1) out!.setAttribute("start", String(s)); else out!.removeAttribute("start"); } out!.prepend.apply(out, ([] as Element[]).slice.call(n.children)); } else out!.append.apply(out, ([] as Element[]).slice.call(n.children)); n.remove(); }
      return;
    }
    n = nb; if (nb.tagName === "P" && count(nb) > 1) { n = nb.cloneNode(false) as HTMLElement; var S = cut(nb), one = up ? S.pop()! : S.shift()!; sew(nb, S); sew(n, [one]); }
    if (up) L[L.length - 1].after(n); else L[0].before(n);
  }
  function pickLine() {
    var r = rangeIn(), pre = r && preOf(r); if (!r) return; if (pre) { var x = span(pre); return selectIn(pre, x.ls, Math.min(x.t.length, x.le + 1)); }
    var A = App.curBlock(), B = (App.blockOf(r.endContainer) || A) as HTMLElement; if (!A || !B) return; var a = rowOf(A, r.startContainer, r.startOffset), z = rowOf(B, r.endContainer, r.endOffset), l = lineAt(A, a), end = lineAt(B, z); l.setEnd(end.endContainer, end.endOffset);
    if (!r.collapsed && r.toString() === l.toString()) {
      if (z < count(B) - 1) end = lineAt(B, z + 1); else { var w = document.createTreeWalker(App.ed, 1), n; w.currentNode = B; while ((n = w.nextNode())) if ((n as HTMLElement).matches("p,h1,h2,h3,li,td,th") && !(B.contains(n) && !(n as HTMLElement).matches("li"))) break; if (n) end = lineAt(n as HTMLElement, 0); }
      l.setEnd(end.endContainer, end.endOffset);
    }
    sel()!.removeAllRanges(); sel()!.addRange(l);
  }
  function grabLine(cut: boolean) {
    var r = rangeIn(), b = App.curBlock(), pre = r && preOf(r); if (!b || !r!.collapsed || App.selImg || App.TBL && App.TBL.picked()) return false; var k = r!.cloneRange(), l; if (pre) { var x = span(pre); if (x.ls === x.le) return false; selectIn(pre, x.ls, Math.min(x.t.length, x.le + 1)); } else { l = lineAt(b, rowOf(b, r!.startContainer, r!.startOffset)); if (!l.toString().replace(/\u200b/g, "").trim()) return false; sel()!.removeAllRanges(); sel()!.addRange(l); }
    document.execCommand("copy"); sel()!.removeAllRanges(); sel()!.addRange(k); if (cut) { if (pre) codeDrop(pre); else if (b.closest("td,th") && count(b) === 1) { sel()!.removeAllRanges(); sel()!.addRange(l!); document.execCommand("delete"); } else drop(); } return true;
  }

  var SOLID = /^(P|H[1-6]|LI|UL|OL|PRE|BLOCKQUOTE|DIV|TABLE|TBODY|THEAD|TFOOT|TR|TD|TH|FIGURE|FIGCAPTION|SECTION|SUMMARY|DETAILS|HR)$/;
  function solid(n: Node) { var x = nodeEl(n) as HTMLElement; while (x !== App.ed && !SOLID.test(x.tagName)) x = x.parentNode as HTMLElement; return x; }
  function starts() {
    var out: [Node, number][] = [], fresh = true, spot = function (n: Node) { if (fresh) out.push([n.parentNode!, ([] as ChildNode[]).indexOf.call(n.parentNode!.childNodes, n as ChildNode)]); fresh = false; };
    (function walk(box: Node, code: boolean) {
      for (var n = box.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) {
          var s = (n as Text).data; if (!code) { if (fresh && /[^ \t\r\n]/.test(s)) { out.push([n, 0]); fresh = false; } continue; }
          for (var i = 0; i < s.length; i++) { if (fresh) { out.push([n, i]); fresh = false; } if (s[i] === "\n") fresh = true; } continue;
        }
        if (n.nodeType !== 1) continue; var x = n as HTMLElement; if (x.tagName === "BR") { spot(x); fresh = true; continue; }
        var block = SOLID.test(x.tagName); if (block) fresh = true; if (block && !x.getClientRects().length) continue;
        if (x.contentEditable === "false" || x.matches(".emb,.math,.ai-sug,.pics,img,svg")) { if (!block && x.matches(".math,img")) spot(x); continue; }
        if (!x.firstChild) { if (/^(P|H[1-6]|LI|TD|TH|PRE)$/.test(x.tagName)) out.push([x, 0]); } else walk(x, code || x.tagName === "PRE"); if (block) fresh = true;
      }
    })(App.ed, false); return out;
  }
  function hop(d: number) {
    var s = sel(), n = s!.focusNode, o = s!.focusOffset; if (!n || !App.ed.contains(n)) return false; var L = starts(), at = document.createRange(), i = 0; at.setStart(n, o);
    var same = function (p?: [Node, number]) { if (!p || solid(p[0]) !== solid(n!)) return false; var q = document.createRange(); q.setStart(p[0], p[1]); if (at.compareBoundaryPoints(0, q) < 0) q.setStart(n!, o), q.setEnd(p[0], p[1]); else q.setEnd(n!, o); var c = q.cloneContents(); return !c.textContent!.replace(/\u200b/g, "") && !c.querySelector("br,img,.math"); };
    while (i < L.length && at.comparePoint(L[i][0], L[i][1]) <= 0) i++;
    var to = d < 0 ? same(L[i]) || !same(L[i - 1]) ? L[i - 1] : L[i - 2] : same(L[i]) ? L[i + 1] : L[i]; if (!to) { if (d < 0) return true; to = [App.ed, App.ed.childNodes.length]; }
    s!.extend(to[0], to[1]);
    var see = document.createRange(), k = to[0].childNodes[to[1]]; see.setStart(to[0], to[1]); if (to[0].nodeType === 3) see.setEnd(to[0], Math.min((to[0] as Text).length, to[1] + 1)); else if (k) see.selectNode(k);
    var b = see.getClientRects()[0] || (nodeEl(to[0]) as HTMLElement).getBoundingClientRect(), v = App.scroller.getBoundingClientRect(); if (b.top < v.top + 60) App.scroller.scrollTop += b.top - v.top - 60; else if (b.bottom > v.bottom - 40) App.scroller.scrollTop += b.bottom - v.bottom + 40;
    return true;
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
    else if (d && !MAC && e.ctrlKey && !e.altKey && !e.metaKey) { done = true; if (e.shiftKey) hop(d); else { var row = App.blockOf(r.startContainer) || App.ed, high = parseFloat(getComputedStyle(row as HTMLElement).lineHeight) || 28; App.scroller.scrollTop += d * high; } }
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
