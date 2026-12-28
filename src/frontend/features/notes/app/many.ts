/* Several cursors: Ctrl+D takes the next same word, Ctrl+Shift+L all of them, Alt+click and Ctrl+Alt+arrows put one more. Typing goes to all.
   The browser has one cursor only, so the others are ranges drawn over the page; the browser's own one stays on the last */
NotesApp.part(function (App) {
  "use strict";
  var MAC = App.MAC, paper = App.paper, sel = App.sel, rangeIn = App.rangeIn, el = App.el, nodeEl = App.nodeEl, W = "0-9A-Za-z_\u00c0-\u17d3\u17d7\u17db-\u1fff\u2070-\u2fff\u3040-\uffff", WORD = new RegExp("[" + W + "]"), M: { R: Range[]; word: boolean; step: boolean ; keep?: any } = null!, layer: HTMLDivElement = null!, own = false, tick: NodeJS.Timeout | number = 0, picked: Range = null!;
  App.many = function () { return !!M; }; App.manyEnd = end;

  function open() { return App.cur && !App.cur.trashed && (App.ed as HTMLElement).isContentEditable; }
  function boxOf(n: Node) { var e = nodeEl(n) as HTMLElement; return e && App.ed.contains(e) && !e.closest(".emb,.math,.ai-sug,[contenteditable=false]") ? e.closest("pre") || App.blockOf(n) : null; }
  function make(b: HTMLElement, x: number, y: number) { var a: any = App.pointIn(b, x), z = y === x ? a : App.pointIn(b, y), r = document.createRange(); r.setStart(a[0], a[1]); r.setEnd(z[0], z[1]); return r; }
  function spot(r: Range | null) { var b = boxOf(r!.startContainer); return b && b.contains(r!.endContainer) ? { b: b, a: App.offIn(b, r!.startContainer, r!.startOffset), z: App.offIn(b, r!.endContainer, r!.endOffset) } : null; }
  function boxes() { var L = [], w = document.createTreeWalker(App.ed, 4), n, b; while ((n = w.nextNode())) { b = boxOf(n); if (b && L.indexOf(b) < 0) L.push(b); } return L; }
  function own1(r: Range) { own = true; sel()!.removeAllRanges(); sel()!.addRange(r.cloneRange()); clearTimeout(tick); tick = setTimeout(function () { own = false; }, 60); }
  function start(r: Range, word: boolean) { M = { R: [r], word: word, step: false }; App.hideBubble(); layer = el("div", "mc-l"); layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
  function end() { if (!M) return; M = null!; layer.remove(); layer = null!; }
  function tidy() {
    var seen: { b: HTMLElement; a: number; z: number }[] = []; M.R = M.R.filter(function (r) { var s: any = r.startContainer.isConnected && spot(r); if (!s || seen.some(function (q) { return q.b === s.b && (q.a === s.a && q.z === s.z || s.a < q.z && q.a < s.z); })) return false; seen.push(s); return true; });
    if (!M.R.length) return end(); own1(M.R[M.R.length - 1]); if (M.R.length < 2 && !M.keep) return end(); draw();
  }
  function draw() {
    if (!M) return; var c = App.scroller.getBoundingClientRect(), H = "", put = function (q: DOMRect, w: number, k: string) { if (q.bottom < c.top || q.top > c.bottom || !q.height) return; H += '<i class="' + k + '" style="left:' + q.left + "px;top:" + q.top + "px;width:" + w + "px;height:" + q.height + 'px"></i>'; };
    M.R.forEach(function (r, i) { if (!r.collapsed) ([] as DOMRect[]).forEach.call(r.getClientRects(), function (q) { put(q, q.width, "s"); }); else if (i < M.R.length - 1) { var q = r.getClientRects()[0]; if (!q) { var e = nodeEl(r.startContainer) as HTMLElement, p = e.getBoundingClientRect(), h = parseFloat(getComputedStyle(e as Element).lineHeight) || 20; q = (({ left: p.left + (parseFloat(getComputedStyle(e as Element).paddingLeft) || 0), top: p.top + (parseFloat(getComputedStyle(e as Element).paddingTop) || 0), height: h }) as DOMRect); (q as { bottom: number }).bottom = q.top + h; } put(q, 2, "c"); } }); layer.innerHTML = H;
  }
  var css = el("style"); css.textContent = ".mc-l{position:fixed;inset:0;pointer-events:none;z-index:5}.mc-l i{position:fixed}.mc-l .s{background:color-mix(in srgb,var(--acc) 30%,transparent);border-radius:2px}.mc-l .c{background:var(--acc);animation:mc 1.1s steps(1) infinite}@keyframes mc{50%{opacity:0}}@media(prefers-reduced-motion:reduce){.mc-l .c{animation:none}}@media print{.mc-l{display:none}}"; document.head.appendChild(css);

  /* ---------- where they go ---------- */
  function wordAt(r: Range) { var s = spot(r); if (!s) return null; var t = App.textIn(s.b), a = s.a, z = s.a; while (a && WORD.test(t[a - 1])) a--; while (z < t.length && WORD.test(t[z])) z++; return a === z ? null : make(s.b, a, z); }
  function hits(text: string, whole: boolean) { var L: Range[] = []; boxes().forEach(function (b) { var t = App.textIn(b), i = -1; while ((i = t.indexOf(text, i < 0 ? 0 : i + text.length)) >= 0) if (!whole || !WORD.test(t[i - 1] || "") && !WORD.test(t[i + text.length] || "")) L.push(make(b, i, i + text.length)); }); return L; }
  function same(a: Range, b: Range) { return !a.compareBoundaryPoints(0, b) && !a.compareBoundaryPoints(2, b) || a.toString() === b.toString() && a.compareBoundaryPoints(3, b) < 0 && a.compareBoundaryPoints(1, b) > 0; }
  function next(all: boolean) {
    var r = M ? M.R[M.R.length - 1] : rangeIn(), w; if (!r) return; if (r.collapsed) { if (M) { M.R = M.R.map(function (x) { return x.collapsed ? wordAt(x) || x : x; }); return tidy(); } w = wordAt(r); if (!w) return; own1(w); picked = w; if (!all) return; r = w; }
    var s = spot(r); if (!s) return; var t = App.textIn(s.b).slice(s.a, s.z); if (!t.trim()) return; var whole = M ? M.word : !!picked && same(picked, r), L = hits(t, whole); if (!M) start(r.cloneRange(), whole);
    if (all) { M.R = L.length ? L : M.R; if (M.R.length > 400) M.R.length = 400; return tidy(); } var at = -1; L.forEach(function (x, i) { if (same(x, r!)) at = i; });
    for (var i = 1; i <= L.length; i++) { var x = L[(at + i) % L.length]; if (!M.R.some(function (y) { return same(x, y); })) { M.R.push(x); var q = x.getBoundingClientRect(), c = App.scroller.getBoundingClientRect(); if (q.top < c.top + 60 || q.bottom > c.bottom - 60) App.scroller.scrollTop += q.top - c.top - c.height / 2; break; } } tidy();
  }
  function more(d: number) {
    var R = M ? M.R : [rangeIn()], L = R.map(spot).filter(Boolean); if (!L.length) return; var B = boxes(), P = L.map(function (s) { return [B.indexOf(s!.b), s!.z, s]; }).sort(function (a, b) { return (a[0] as number) - (b[0] as number) || (a[1] as number) - (b[1] as number); }), s: any = (d < 0 ? P[0] : P[P.length - 1])[2], t = App.textIn(s.b), ls = s.z ? t.lastIndexOf("\n", s.z - 1) + 1 : 0, col = s.z - ls, r = null, le = t.indexOf("\n", s.z);
    if (d < 0 && ls) { var ps = ls > 1 ? t.lastIndexOf("\n", ls - 2) + 1 : 0; r = make(s.b, Math.min(ps + col, ls - 1), Math.min(ps + col, ls - 1)); } else if (d > 0 && le >= 0) { var ne = t.indexOf("\n", le + 1), x = Math.min(le + 1 + col, ne < 0 ? t.length : ne); r = make(s.b, x, x); }
    else { var b = B[B.indexOf(s.b) + d]; if (!b) return; var u = App.textIn(b), a = d < 0 ? u.lastIndexOf("\n") + 1 : 0, z = u.indexOf("\n", a); a = Math.min(a + col, z < 0 ? u.length : z); r = make(b, a, a); }
    if (!M) start(rangeIn()!.cloneRange(), false); M.R.push(r); tidy();
  }

  /* ---------- what is typed ---------- */
  function edit(fn: (r: Range, a1?: number) => void) {
    var D = App.DOM, had = D.u.slice(), R = M.R; App.change(function () { R.forEach(function (r, i) { if (r.startContainer.isConnected) fn(r, i); }); }); if (!M) return; if (M.step && D.u.length) D.u = had; else if (D.u.length !== had.length || D.u[D.u.length - 1] !== had[had.length - 1]) M.step = true; tidy();
  }
  function write(r: Range, str: string) {
    var b = boxOf(r.startContainer); if (!b) return; r.deleteContents(); if (!str) { if (!App.textIn(b) && !b.querySelector("br,img,.math")) b.insertBefore(el("br"), b.firstChild); return; } var code = b.tagName === "PRE"; if (!code && !App.textIn(b)) ([] as HTMLElement[]).slice.call(b.children).forEach(function (x) { if (x.nodeName === "BR") x.remove(); }); var n: any = r.startContainer, o = r.startOffset;
    if (n.nodeType !== 3) { var near = n.childNodes[o - 1] as HTMLSelectElement, br = n.childNodes[o]; if (near && near.nodeType === 3) { n = near; o = near.length; } else { var t = document.createTextNode(""); n.insertBefore(t, br || null); if (br && br.nodeName === "BR" && !br.nextSibling && !near && !code) br.remove(); n = t; o = 0; } }
    if (!code) { str = str.replace(/\s*\n\s*/g, " "); if (str === " " && (!n.data[o] || /\s/.test((n as Text).data[o]) || !o || (n as Text).data[o - 1] === " ")) str = "\u00a0"; else if (!/^\s/.test(str) && o > 1 && (n as Text).data[o - 1] === "\u00a0" && /\S/.test((n as Text).data[o - 2])) (n as Text).replaceData(o - 1, 1, " "); }
    (n as Text).insertData(o, str); r.setStart(n, o + str.length); r.collapse(true); if (code && /\n$/.test(App.textIn(b)) && b.lastChild!.nodeName !== "BR") b.appendChild(el("br"));
  }
  function rub(back: boolean, word: boolean) {
    edit(function (r) { if (r.collapsed) { var s = spot(r), t = s && App.textIn(s.b), a, z; if (!s) return; a = z = s.a; var m = word && (back ? new RegExp("([" + W + "]+|[^" + W + "\\s]+|\\n)?[^\\S\\n]*$").exec(t!.slice(0, a)) : new RegExp("^[^\\S\\n]*([" + W + "]+|[^" + W + "\\s]+|\\n)?").exec(t!.slice(a))); if (back) a -= m ? m[0].length : /[\udc00-\udfff]/.test(t![a - 1] || "") ? 2 : 1; else z += m ? m[0].length : /[\ud800-\udbff]/.test(t![a] || "") ? 2 : 1; if (a < 0 || z > t!.length || a === z) return; var q = make(s.b, a, z); r.setStart(q.startContainer, q.startOffset); r.setEnd(q.endContainer, q.endOffset); } write(r, ""); });
  }
  function go(k: string, shift: boolean) {
    M.R = M.R.map(function (r) {
      var s = spot(r); if (!s) return r; var t = App.textIn(s.b), left = k === "arrowleft" || k === "home", to = k === "home" ? (s.a ? t.lastIndexOf("\n", s.a - 1) + 1 : 0) : k === "end" ? (t.indexOf("\n", s.z) < 0 ? t.length : t.indexOf("\n", s.z)) : left ? s.a - (shift || s.a === s.z ? 1 : 0) : s.z + (shift || s.a === s.z ? 1 : 0); to = Math.max(0, Math.min(t.length, to));
      return shift ? make(s.b, left ? to : s.a, left ? s.z : to) : make(s.b, to, to);
    }); tidy();
  }
  function text() { return M.R.slice().sort(function (a, b) { return a.compareBoundaryPoints(0, b); }).map(String).join("\n"); }

  paper.addEventListener("beforeinput", function (e: InputEvent) {
    if (!M || !App.ed.contains(e.target as Node)) return; var t = e.inputType, code = M.R.every(function (r) { return !!(nodeEl(r.startContainer) as HTMLElement).closest("pre"); });
    if (t === "insertText" && e.data != null) edit(function (r) { var c = App.U.pairs !== false && !r.collapsed && App.PAIRS[e.data], s = c && spot(r); if (!s) return write(r, e.data!); write(make(s.b, s.z, s.z), c); write(make(s.b, s.a, s.a), e.data!); var q = make(s.b, s.a + 1, s.z + 1); r.setStart(q.startContainer, q.startOffset); r.setEnd(q.endContainer, q.endOffset); }); else if (/^deleteContentBackward|^deleteWordBackward/.test(t)) rub(true, /Word/.test(t)); else if (/^deleteContentForward|^deleteWordForward/.test(t)) rub(false, /Word/.test(t)); else if (/^insert(Paragraph|LineBreak)$/.test(t) && code) edit(function (r) { var s = spot(r), ls = App.textIn(s!.b).slice(0, s!.a).split("\n").pop(); write(r, "\n" + /^[ \t]*/.exec(ls!)![0]); }); else return end();
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  paper.addEventListener("keydown", function (e: KeyboardEvent) {
    if (!open() || e.isComposing || App.slash || !(e.target === App.ed || App.ed.contains(e.target as Node)) || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName) || (e.target as HTMLElement).closest(".emb,.ai-sug")) return; var mod = MAC ? e.metaKey : e.ctrlKey, k = (e.key || "").toLowerCase(), done = true;
    if (mod && !e.altKey && !e.shiftKey && k === "d") next(false); else if (mod && !e.altKey && e.shiftKey && k === "l") next(true); else if (mod && e.altKey && /^arrow(up|down)$/.test(k)) more(k === "arrowup" ? -1 : 1);
    else if (!M) return; else if (/^(control|shift|alt|meta|capslock)$/.test(k)) return; else if (k === "escape") { var f = M.R[0]; end(); own1(f); }
    else if (/^(arrowleft|arrowright|home|end)$/.test(k) && !mod && !e.altKey) go(k, e.shiftKey); else if (mod && !e.altKey && !e.shiftKey && /^[biu]$/.test(k)) { var c = ({ b: "bold", i: "italic", u: "underline" } as Record<string, string>)[k]; edit(function (r) { if (r.collapsed) return; sel()!.removeAllRanges(); sel()!.addRange(r.cloneRange()); document.execCommand(c); var q = rangeIn(); if (q) { r.setStart(q.startContainer, q.startOffset); r.setEnd(q.endContainer, q.endOffset); } }); }
    else if (k === "backspace" || k === "delete") rub(k === "backspace", MAC ? e.altKey : e.ctrlKey); else if (k === "enter" && !mod) { if (M.R.every(function (r) { return !!(nodeEl(r.startContainer) as HTMLElement).closest("pre"); })) { e.stopImmediatePropagation(); return; } end(); return; }
    else if (k.length === 1 && !mod || mod && !e.altKey && /^[cxv]$/.test(k)) { e.stopImmediatePropagation(); return; } else { end(); return; }
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  ["copy", "cut"].forEach(function (t) { paper.addEventListener(t, function (e: ClipboardEvent) { if (!M || !App.ed.contains(e.target as Node)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!text().trim()) return; e.clipboardData!.setData("text/plain", text()); if (t === "cut") edit(function (r) { write(r, ""); }); }, true); });
  paper.addEventListener("paste", function (e: ClipboardEvent) { if (!M || !App.ed.contains(e.target as Node)) return; var t = e.clipboardData!.getData("text/plain").replace(/\r/g, ""); if (!t) return end(); e.preventDefault(); e.stopImmediatePropagation(); var L = t.split("\n"), O = M.R.slice().sort(function (a, b) { return a.compareBoundaryPoints(0, b); }); edit(function (r) { write(r, L.length === O.length ? L[O.indexOf(r)] : t); }); }, true);
  paper.addEventListener("mousedown", function (e: MouseEvent) {
    if (!e.altKey || e.button || !open() || !App.ed.contains(e.target as Node) || !boxOf(e.target as Node) || !document.caretRangeFromPoint) return end(); var r = document.caretRangeFromPoint(e.clientX, e.clientY), c = rangeIn(); if (!r || !App.ed.contains(r.startContainer) || !boxOf(r.startContainer)) return; e.preventDefault(); e.stopImmediatePropagation();
    if (!M) { (App.ed as HTMLElement).focus({ preventScroll: true }); if (!c) return own1(r); start(c.cloneRange(), false); } M.R.push(r); tidy();
  }, true);
  paper.addEventListener("compositionstart", end, true); App.scroller.addEventListener("scroll", draw, { passive: true }); window.addEventListener("resize", draw);
  document.addEventListener("selectionchange", function () { if (!M || own) return; var r = rangeIn(), l = M.R[M.R.length - 1]; if (!r || r.compareBoundaryPoints(0, l) || r.compareBoundaryPoints(2, l)) end(); });
  document.addEventListener("keydown", function (e) { if (M && (e.metaKey || e.ctrlKey) && /^[zy]$/i.test(e.key || "")) end(); }, true);
});
