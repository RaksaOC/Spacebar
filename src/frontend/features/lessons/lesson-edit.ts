/* Changing a lesson, inside its frame (lesson-boot.ts loads this only for its owner, or someone with a link that allows it).
   Click words to write in them; the bar on a block moves, edits or removes it, or asks the AI to; + adds one. Words are written as they are kept, so maths
   shows as \( … \) while you are in it. Every change goes to the page around the frame as the whole lesson, which saves it (lesson-studio.ts). */
import type { LessonQuestion } from "@/models/lesson.ts";

import type { FileMeta } from "@/models/file.ts";
import type { Lesson, LessonBlock, LessonChapter } from "@/models/lesson.ts";

export interface OfMore {
  title?: number;
  menu?: number | boolean;
  b?: HTMLElement;
  next?: number;
  plain?: number;
  item?: number;
  cell?: number;
}

export interface ToTextQuery {
  t: string;
  q: string;
  o: string[];
  a: any ;
  s?: any[];
  items?: number[][];
  pairs?: string[][];
  buckets?: string[];
  text?: any;
  blanks?: any[];
}

export interface FromTextQuery {
  t: string;
  q?: string;
  o?: string[];
  a?: number | number | number[];
  why?: string ;
  s?: (string | boolean)[][];
  items?: string[] | (string | number)[][];
  pairs?: string[][];
  buckets?: string[];
  text?: string;
  blanks?: unknown;
}

export interface PState {
  up: string;
  down: string;
  edit: string;
  ai: string;
  copy: string;
  del: string;
  plus: string;
  undo: string;
}
export interface TIPState {
  mc: string;
  ms: string;
  tf: string;
  fill: string;
  order: string;
  match: string;
  bucket: string;
}

(function () {
  "use strict";
  var F = LessonFormat, L = LESSON.lesson, R = LessonRun, main = document.querySelector("main"), esc = F.esc, body = document.body, past: any = LESSON.past || [], last = JSON.stringify(L), now: any = null, on: { id: string } = null!;
  var el = function <K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, h?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h as string; return e; }, $ = function <E extends Element = HTMLElement>(s: string, r?: ParentNode | null) { return (r || document).querySelector(s); }, all = function <E extends Element = HTMLElement>(s: string, r?: ParentNode | null) { return ([] as HTMLElement[]).slice.call((r || document).querySelectorAll(s)) as unknown as E[]; };
  var P: any = { up: "M6 15l6-6 6 6", down: "M6 9l6 6 6-6", edit: "M4 20h4L19 9l-4-4L4 16zM13.500 6.500l4 4", ai: "M12 3l1.800 5.200L19 10l-5.200 1.800L12 17l-1.800-5.200L5 10l5.200-1.800z", copy: "M8.500 8.500h11v11h-11zM15.500 8.500V5h-11v11h4", del: "M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13", plus: "M12 5v14M5 12h14", undo: "M9 7L4.500 11.500 9 16M5 11.500h9a5 5 0 0 1 0 10h-3" };
  var ic = function (k: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + P[k] + '"/></svg>'; };
  document.head.appendChild(el("style", "", "body.editing [data-b]{cursor:text}body.editing [data-b].le-on{outline:2px solid var(--hi,#3b8cff);outline-offset:6px;border-radius:4px}body.editing [contenteditable]{outline:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--hi,#3b8cff) 45%,transparent);border-radius:4px;min-height:1em}" +
    ".le-bar,.le-top{display:flex;gap:2px;padding:3px;border-radius:10px;background:var(--bg);border:1px solid var(--line);box-shadow:0 6px 22px rgba(0,0,0,.18);z-index:45}.le-bar{position:absolute}.le-bar[hidden]{display:none}.le-top{position:fixed;right:18px;bottom:18px}.le-bar button,.le-top button{all:unset;box-sizing:border-box;display:grid;place-items:center;width:32px;height:32px;border-radius:7px;cursor:pointer;color:var(--ink)}.le-bar button:hover,.le-top button:hover{background:var(--surface-2,rgba(128,128,128,.18))}.le-bar button:focus-visible,.le-top button:focus-visible{outline:2px solid var(--hi,#3b8cff)}.le-bar svg,.le-top svg{width:17px;height:17px}.le-bar button:disabled,.le-top button:disabled{opacity:.35;cursor:default}" +
    ".le-menu{position:absolute;z-index:60;display:grid;grid-template-columns:1fr 1fr;gap:2px;width:280px;max-height:340px;overflow:auto;padding:6px;border-radius:12px;background:var(--bg);border:1px solid var(--line);box-shadow:0 14px 40px rgba(0,0,0,.28)}.le-menu button{all:unset;padding:8px 10px;border-radius:7px;font-size:14px;cursor:pointer}.le-menu button:hover,.le-menu button:focus-visible{background:var(--surface-2,rgba(128,128,128,.18))}" +
    ".le-dlg{width:min(760px,94vw);max-height:90vh;padding:0;border:1px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}.le-dlg::backdrop{background:rgba(0,0,0,.5)}.le-dlg form{display:grid;gap:12px;padding:20px}.le-dlg h3{margin:0;font-size:18px}.le-dlg label{display:grid;gap:5px;font-size:13px;font-weight:600}.le-dlg input:not([type=file]),.le-dlg textarea,.le-dlg hub-select{width:100%;box-sizing:border-box;padding:9px 11px;border:1px solid var(--line);border-radius:9px;background:var(--surface,transparent);color:var(--ink);font-family:inherit;font-size:14px;font-weight:400;line-height:1.5}.le-dlg textarea{resize:vertical;min-height:64px}.le-dlg .mono{font-family:var(--f-mono,ui-monospace,monospace);font-size:13px;tab-size:2}.le-row{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.le-err{color:#d9480f;font-size:13px;font-weight:600;white-space:pre-wrap}.le-err:empty{display:none}.le-q{display:grid;gap:8px;padding:12px;border:1px solid var(--line);border-radius:12px}.le-tip{font-weight:400;color:var(--muted)}"));
  body.classList.add("editing");

  /* ---------- keeping ---------- */
  var t: number | NodeJS.Timeout = 0;
  function send() { clearTimeout(t); t = 0; LESSON.tell({ t: "change", lesson: L }); }
  function changed(typing?: boolean) { var s = JSON.stringify(L); if (s === last) return; if (!typing || !past.length || Date.now() - past.t > 4000) { past.push(last); if (past.length > 40) past.shift(); past.t = Date.now(); } last = s; undoB.disabled = false; clearTimeout(t); t = setTimeout(send, 300); }
  function undo() { stop(); if (!past.length) return; clearTimeout(t); LESSON.tell({ t: "say", what: "redraw", lesson: JSON.parse(past.pop()), y: scrollY, past: past.slice(-15) }); }
  function menuNow() { $("#toc-list").innerHTML = F.menu(L); LessonPage.list(); }

  /* ---------- drawing one block again ---------- */
  function node(id: string | undefined) { return $('[data-b="' + CSS.escape(id!) + '"]', main); }
  function live(e: HTMLElement, b: FileMeta | LessonBlock | { type: string; alt: string; caption: string; size: string; } & { image: string; w: unknown; h: string | number | null; } | Lesson) {
    LessonPage.dress(e); R.math(e); var L1 = { chapters: [{ blocks: [b] }] } as Lesson;
    F.each(L1, function (x) { if (x.type === "demo") { R.clear(x.id); R.demo(x); } if (x.type === "quiz") quizNow(x.quiz); });
  }
  function quizNow(k: any) { if (window.StudyQuiz && L.quiz && L.quiz[k as string]) all('[data-xq="' + CSS.escape(k as string) + '"]').forEach(function (h) { h.replaceChildren(); StudyQuiz.quiz(h, k, JSON.parse(JSON.stringify(L.quiz![k as string]))); }); }
  function make(b: FileMeta | LessonBlock | { type: string; alt: string; caption: string; size: string; } & { image: string; w: unknown; h: string | number | null; } | Lesson) { var h = el("div", "", R.hold(F.one(b as LessonBlock, true))); return h.firstElementChild || el("div"); }
  function redraw(b: FileMeta) { var o = node(b.id), n = make(b); if (o) o.replaceWith(n); live(n as HTMLElement, b); if (on && on.id === b.id) pick(b.id); if (b.type === "section" || b.type === "heading") menuNow(); }

  /* ---------- the words ---------- */
  var OK = /^(B|I|EM|STRONG|CODE|A|SUB|SUP|BR|SPAN|U|S|MARK|SMALL|KBD)$/;
  function tidy(e: HTMLElement) {
    var c = e.cloneNode(true) as HTMLElement; all("*", c).forEach(function (x) { if (!OK.test(x.tagName)) { if (/^(DIV|P|LI)$/.test(x.tagName) && x.previousSibling) x.before(" "); x.replaceWith.apply(x, ([] as ChildNode[]).slice.call(x.childNodes)); return; } ([] as Attr[]).slice.call(x.attributes).forEach(function (a) { if (!/^(href|class|title|data-[\w-]+|style|id)$/.test(a.name) || /^\s*javascript:/i.test(a.value)) x.removeAttribute(a.name); }); });
    return c.innerHTML.replace(/&nbsp;/g, " ").replace(/(<br>\s*)+$/, "").trim();
  }
  /* which words of the lesson were clicked: { get, set, el } */
  function field(x: HTMLElement) {
    var c = x.closest("[data-c]"), h = x.closest("h1,h2,.num,.slidebar span"), b = x.closest("[data-b]"), of = function (o: any, k: string | number, e: HTMLElement, more?: OfMore) { return Object.assign({ el: e, get: function () { return o[k] == null ? "" : String(o[k]); }, set: function (v: any) { o[k] = v; } }, more); };
    if (h && c && !b) { if (h.tagName === "H1") return of(L, "title", h, { title: 1 }); if (h.closest(".slidebar")) return of(L, h.nextElementSibling ? "course" : "label", h); var ch = L.chapters.filter(function (z) { return z.id === c!.dataset.c; })[0]; return ch && of(ch, h.tagName === "H2" ? "title" : "num", h, { menu: 1 }); }
    if (!b || x.closest("button,input,select,hub-select,textarea,canvas,.lab-body,.xq,[data-xq]")) return null; var f = F.find(L, b.dataset.b), B = f && f.block, e: HTMLElement | null; if (!B) return null;
    if (B.type === "paragraph" || B.type === "heading") return of(B, "text", b, { b: B, next: 1, menu: B.type === "heading" }); if (B.type === "code") return B.html == null ? of(B, "text", b, { b: B, plain: 1 }) : null;
    if (B.type === "section" || B.type === "recap") { e = x.closest("h3"); return e && e.parentNode === b ? of(B, "title", e, { b: B, menu: 1 }) : null; }
    if (B.type === "box") { e = x.closest(".tag"); return e && e.parentNode === b ? { el: e, b: B, get: function () { return e!.textContent; }, set: function (v: any) { B.label = v; } } : null; }
    if (B.type === "demo") { e = x.closest(".lab-head h4"); return e ? of(B, "title", e, { b: B }) : null; }
    if (B.type === "list") { e = x.closest("li"); while (e && e.parentNode !== b) e = e.parentNode && (e.parentNode as HTMLElement).closest("li"); return e ? of(B.items, ([] as HTMLElement[]).indexOf.call(b.children, e), e, { b: B, item: 1 }) : null; }
    if (B.type === "numbers") { e = x.closest("b,span"); var k = e && e.closest(".kpi"); return k ? of(B.items[([] as HTMLElement[]).indexOf.call(b.children, k)], e!.tagName === "B" ? "value" : "label", e!, { b: B }) : null; }
    if (B.type === "table") { e = x.closest("th,td"); if (!e) return null; var r = e.parentNode, row = (r!.parentNode as HTMLElement).tagName === "THEAD" ? B.head : B.rows[([] as HTMLElement[]).indexOf.call(r!.parentNode!.children, r as HTMLElement)], i = ([] as HTMLElement[]).indexOf.call(r!.children, e); if (!row || row[i] === undefined) return null; return row[i] && typeof row[i] === "object" ? of(row[i], "text", e, { b: B, cell: 1 }) : of(row, i, e, { b: B, cell: 1 }); }
    return null;
  }
  function start(f: any, ev?: PointerEvent) {
    if (now && now.el === f.el) return; stop(); now = f; var src = f.get(), e = f.el, maths = /\\\(|\\\[/.test(src); f.was = src; var at = !maths && ev && document.caretRangeFromPoint ? document.caretRangeFromPoint(ev.clientX, ev.clientY) : null;
    if (maths || !at) { if (f.plain) e.textContent = src; else e.innerHTML = src; at = null; } e.contentEditable = f.plain ? "plaintext-only" : "true"; e.focus({ preventScroll: true }); var s = getSelection(); s!.removeAllRanges(); if (!at || !e.contains(at.startContainer)) { at = document.createRange(); at.selectNodeContents(e); at.collapse(false); } s!.addRange(at);
  }
  function keep(f: any) { f.set(f.plain ? f.el.textContent : tidy(f.el)); }
  function stop() { if (!now) return; var f = now; now = null; keep(f); f.el.removeAttribute("contenteditable"); if (!f.plain) { f.el.innerHTML = R.hold(f.get()); R.math(f.el); } if (f.menu) menuNow(); if (f.get() !== f.was) changed(); }
  main.addEventListener("click", function (e) {
    if (now && now.el.contains(e.target as Node)) return; if ((e.target as HTMLElement).closest("a[href]") && !(e.target as HTMLElement).closest("[data-exam-open]")) e.preventDefault(); var b = (e.target as HTMLElement).closest("[data-b]"), f = field(e.target as HTMLElement); stop(); pick((b ? b.dataset.b : "")!); if (f && getSelection()!.isCollapsed) start(f, e);
  });
  main.addEventListener("input", function (e) { if (now && now.el.contains(e.target as Node)) { keep(now); changed(true); place(); } });
  main.addEventListener("paste", function (e) { if (!now) return; e.preventDefault(); var d = e.clipboardData, im = ([] as File[]).filter.call(d!.files || [], function (x) { return /^image\//.test(x.type); })[0]; if (im && now.b) { var b = now.b; stop(); return addPic(im, b.id); } document.execCommand("insertText", false, d!.getData("text/plain")); });
  main.addEventListener("keydown", function (e) {
    if (!now || !now.el.contains(e.target as Node)) return; var f = now, B = f.b, one = !f.plain && e.key === "Enter" && !e.shiftKey && !e.isComposing;
    if (e.key === "Escape") { e.preventDefault(); stop(); }
    else if (one && f.next) { e.preventDefault(); stop(); add({ type: "paragraph", text: "" } as LessonBlock, B.id, true); }
    else if (one && f.item) { e.preventDefault(); var i = ([] as HTMLElement[]).indexOf.call(f.el.parentNode.children, f.el); stop(); if (!B.items[i]) { B.items.splice(i, 1); redraw(B); changed(); return add({ type: "paragraph", text: "" } as LessonBlock, B.id, true); } B.items.splice(i + 1, 0, ""); redraw(B); changed(); start(field(node(B.id).children[i + 1] as HTMLElement)); }
    else if (one) { e.preventDefault(); stop(); }
    else if (e.key === "Tab" && f.cell) { e.preventDefault(); var cs = all("th,td", node(B.id)), j = cs.indexOf(f.el) + (e.shiftKey ? -1 : 1); stop(); if (cs[j]) start(field(cs[j])); else if (!e.shiftKey) { B.rows.push(B.rows[0].map(function () { return ""; })); redraw(B); changed(); var tr = $("tbody", node(B.id)).lastElementChild; start(field(tr!.firstElementChild as HTMLElement)); } }
    else if (e.key === "Backspace" && f.next && !f.el.textContent) { e.preventDefault(); stop(); var p = F.find(L, B.id), q = p.list[p.at - 1]; remove(B.id); if (q && (q.type === "paragraph" || q.type === "heading")) start(field(node(q.id))); }
  });
  document.addEventListener("keydown", function (e) { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && e.key.toLowerCase() === "z" && !now && !/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); undo(); } });
  addEventListener("pagehide", function () { stop(); if (t) send(); });

  /* ---------- the bar ---------- */
  var bar = el("div", "le-bar"), top = el("div", "le-top"), B2 = function (k: string, name: string, fn: (b: HTMLButtonElement) => void) { var b = el("button", "", ic(k)); b.type = "button"; b.setAttribute("aria-label", name); b.title = name; b.addEventListener("mousedown", function (e) { e.preventDefault(); }); b.addEventListener("click", function (e) { e.stopPropagation(); fn(b); }); return b; };
  bar.hidden = true; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Block"); body.append(bar, top);
  var undoB = B2("undo", "Undo", undo); undoB.disabled = !past.length; top.append(undoB, B2("plus", "Add a chapter", addChapter));
  ([["up", "Move up", function () { move(-1); }], ["down", "Move down", function () { move(1); }], ["edit", "Edit", function () { stop(); form(on.id); }], ["ai", "Ask AI", function () { stop(); askAi(on.id); }], ["copy", "Duplicate", dup], ["plus", "Add below", function (b) { stop(); addMenu(b, on.id); }], ["del", "Delete", function () { stop(); remove(on.id); }]] as [string, string, (b: any) => void][]).forEach(function (x) { bar.appendChild(B2(x[0], x[1], x[2])); });
  function pick(id: string) { if (on) { var o = node(on.id); if (o) o.classList.remove("le-on"); } on = (id && node(id) ? { id: id } : null)!; bar.hidden = !on; if (!on) return; node(id).classList.add("le-on"); place(); }
  function place() { if (!on) return; var n = node(on.id); if (!n) return pick(""); var r = n.getBoundingClientRect(), y = r.top + scrollY - 48; if (r.top < 56) y = Math.min(r.bottom, innerHeight) > 90 ? scrollY + 8 : r.bottom + scrollY + 8; bar.style.top = y + "px"; bar.style.left = Math.max(8, Math.min(r.right - bar.offsetWidth, innerWidth - bar.offsetWidth - 8)) + "px"; }
  addEventListener("scroll", place, { passive: true }); addEventListener("resize", place);
  function move(d: number) {
    stop(); var f = F.find(L, on.id); if (!f) return; var j = f.at + d, n = node(on.id);
    if (j >= 0 && j < f.list.length) { var o = f.list[j]; f.list.splice(f.at, 1); f.list.splice(j, 0, f.block); var m = node(o.id); if (m) d < 0 ? m.before(n) : m.after(n); }
    else { /* out of the end of what it is in, or into the next chapter */
      var up: { list: any[]; at: any } = null!; F.each(L, function (b, list, i) { if (b.blocks === f.list) { up = { list: list, at: i }; return false; } });
      if (up) { f.list.splice(f.at, 1); up.list.splice(up.at + (d > 0 ? 1 : 0), 0, f.block); var h = node((up.list[up.at + (d > 0 ? 0 : 1)] || {}).id); if (h) d > 0 ? h.after(n) : h.before(n); }
      else { var all0 = [{ blocks: L.intro = L.intro || [] }].concat(L.chapters), k = all0.findIndex(function (c) { return c.blocks === f.list; }) + d, to = all0[k]; if (!to) return; f.list.splice(f.at, 1); to.blocks.splice(d > 0 ? 0 : to.blocks.length, 0, f.block); changed(); return again(); }
    }
    changed(); menuNow(); place(); n.scrollIntoView({ block: "nearest" });
  }
  function again() { clearTimeout(t); LESSON.tell({ t: "say", what: "redraw", lesson: L, y: scrollY, past: past.slice(-15) }); }
  function remove(id: string) { var f = F.find(L, id); if (!f) return; f.list.splice(f.at, 1); var n = node(id); if (n) n.remove(); pick(""); changed(); menuNow(); }
  function fresh(b: HTMLElement) { var c = JSON.parse(JSON.stringify(b)); F.each({ chapters: [{ blocks: [c] } as LessonChapter] } as Lesson, function (x) { x.id = F.newId(); delete x.anchor; }); return c; }
  function dup() { stop(); var f = F.find(L, on.id); if (f) add(fresh(f.block), on.id); }
  /* after: a block's id, or "c:<chapter>" for the first place in a chapter */
  function add(b: any, after: string, write?: boolean) {
    if (!b.id) b.id = F.newId(); var n = make(b); if (after.indexOf("c:") === 0) { var c = L.chapters.filter(function (x) { return "c:" + x.id === after; })[0]; c.blocks.unshift(b as LessonBlock); $('[data-c="' + CSS.escape(c.id) + '"] .chapter-head', main).after(n); }
    else { var f = F.find(L, after); if (!f) return; if (b.type !== "section" && f.block.type === "section") { f.block.blocks.push(b); node(after).appendChild(n); } else { if (b.type === "section" && f.block.type !== "section") { var top = f.chapter && f.chapter.blocks.findIndex(function (x: { id: string | undefined }) { var hit = x.id === after; F.each({ chapters: [{ blocks: [x] } as LessonChapter] } as Lesson, function (y) { if (y.id === after) hit = true; }); return hit; }); if (top >= 0 && top != null) f = { list: f.chapter.blocks, at: top, block: f.chapter.blocks[top] }; } f.list.splice(f.at + 1, 0, b); node(f.block.id).after(n); } }
    live(n as HTMLElement, b); changed(); menuNow(); pick(b.id); n.scrollIntoView({ block: "nearest" }); if (write) { var w = field(n as HTMLElement) || field(n.querySelector("h3,li,td,p") || n); if (w) start(w); } return b;
  }
  function addChapter() { stop(); var n = L.chapters.length + 1, id = "ch" + n; while (L.chapters.some(function (c) { return c.id === id; })) id = "ch" + ++n; L.chapters.push({ id: id, num: "Chapter " + (L.chapters.length + 1), title: "New chapter", blocks: [{ type: "paragraph", id: F.newId(), text: "Start writing here." }] }); changed(); clearTimeout(t); LESSON.tell({ t: "say", what: "redraw", lesson: L, at: id, past: past.slice(-15) }); }
  var say = function (s: string) { return [{ type: "paragraph", id: F.newId(), text: s }]; };
  var NEW: any[] = [
    ["Text", function () { return { type: "paragraph", text: "" }; }], ["Heading", function () { return { type: "heading", text: "Heading" }; }], ["Section", function () { return { type: "section", title: "New section", blocks: say("Start writing here.") }; }], ["List", function () { return { type: "list", items: ["First"] }; }], ["Numbered list", function () { return { type: "list", ordered: true, items: ["First"] }; }], ["Table", function () { return { type: "table", head: ["", ""], rows: [["", ""], ["", ""]] }; }],
    ["Key idea", function () { return { type: "box", kind: "key", blocks: say("The one thing to remember.") }; }], ["Real world", function () { return { type: "box", kind: "real", blocks: say("Where you meet this.") }; }], ["Careful", function () { return { type: "box", kind: "warn", blocks: say("What people get wrong.") }; }], ["Think of it like\u2026", function () { return { type: "box", kind: "analogy", blocks: say("It is like\u2026") }; }], ["Recap", function () { return { type: "recap", title: "Recap", blocks: [{ type: "list", id: F.newId(), items: ["First"] }] }; }],
    ["Picture", "pic"], ["Formula", function () { return { type: "formula", tex: "E = mc^2" }; }, 1], ["Code", function () { return { type: "code", text: "print('hello')" }; }], ["Demo", function () { return { type: "demo", title: "Move the slider", html: '<label class="ctl">Size <input type="range" min="1" max="10" value="4"></label>\n<div class="readout"></div>', js: "var s = root.querySelector('input'), out = root.querySelector('.readout');\nfunction draw() { out.textContent = 'Area: ' + s.value * s.value; }\ns.addEventListener('input', draw);\ndraw();" }; }, 1],
    ["Quiz", function () { L.quiz = L.quiz || {}; var k = 1; while (L.quiz[k]) k++; L.quiz[k] = [{ t: "mc", q: "Your question", o: ["Right answer", "Wrong answer"], a: 0, why: "" }]; return { type: "quiz", quiz: String(k) }; }, 1], ["Two columns", function () { return { type: "columns", blocks: say("Left").concat(say("Right")) }; }]
  ];
  if (LESSON.own) NEW.splice(NEW.findIndex(function (x) { return x[1] === "pic"; }) + 1, 0, ["File", "file"]);
  function addMenu(b: HTMLElement, id: string) {
    all(".le-menu").forEach(function (x) { x.remove(); }); var m = el("div", "le-menu"), r = b.getBoundingClientRect(); m.setAttribute("role", "menu");
    NEW.forEach(function (x) { var i = el("button", "", esc(x[0])); i.type = "button"; i.setAttribute("role", "menuitem"); i.addEventListener("click", function () { off(); if (x[1] === "pic") return choose(function (f) { addPic(f, id); }); if (x[1] === "file") return choose(function (f) { addFile(f, id); }, ""); var n = add(x[1](), id, !x[2]); if (x[2] && n) form(n.id); }); m.appendChild(i); });
    body.appendChild(m); m.style.left = Math.max(8, Math.min(r.right - 280, innerWidth - 288)) + "px"; m.style.top = scrollY + (r.bottom + m.offsetHeight + 8 > innerHeight ? Math.max(8, r.top - m.offsetHeight - 6) : r.bottom + 6) + "px"; (m.firstChild as HTMLElement).focus();
    function off() { m.remove(); document.removeEventListener("pointerdown", out, true); } function out(e: PointerEvent) { if (!m.contains(e.target as Node)) off(); } document.addEventListener("pointerdown", out, true); m.addEventListener("keydown", function (e) { if (e.key === "Escape") { off(); b.focus(); } });
  }
  function choose(fn: (f: File | FileMeta) => void, accept?: string) { var i = el("input"); i.type = "file"; i.accept = accept == null ? "image/*" : accept; i.onchange = function () { if (i.files![0]) fn(i.files![0]); }; i.click(); }
  /* a picture is made to fit (1600 px, webp) before it goes in; drawings (svg) and moving ones (gif) stay as they are */
  function shrink(f: any) { if (/svg|gif/.test(f.type)) return Promise.resolve({ b: f }); return createImageBitmap(f).then(function (m) { var k = Math.min(1, 1600 / Math.max(m.width, m.height)), c = el("canvas"); c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); c.getContext("2d")!.drawImage(m, 0, 0, c.width, c.height); return new Promise(function (ok) { c.toBlob(function (b) { ok({ b: b, w: c.width, h: c.height }); }, "image/webp", 0.86); }); }); }
  function picture(f: File | FileMeta) { return shrink(f).then(function (x: any) { return LESSON.ask({ t: "add-image", blob: x.b }).then(function (n) { return { image: "image:" + n, w: x.w, h: x.h }; }); }); }
  function addPic(f: File | FileMeta, id: string | undefined) { picture(f).then(function (p) { var n = add(Object.assign({ type: "figure", alt: "", caption: "", size: "md" }, p), id!); if (n) form(n.id); }, function (e) { LESSON.tell({ t: "say", what: "note", text: e.message || "That picture can't be used." }); }); }
  /* a file goes to the person's own files; the lesson only links to it. Below a list of files it joins that list */
  function addFile(f: File | FileMeta, id: string) {
    var said = function (t: string | undefined) { LESSON.tell({ t: "say", what: "note", text: t }); };
    LESSON.ask({ t: "add-file", file: f }).then(function (n) {
      var ext = (/\.([a-z0-9]{1,5})$/i.exec(f.name) || [])[1], big = f.size < 1048576 ? Math.max(1, Math.round(f.size / 1024)) + " KB" : Math.round(f.size / 1048576) + " MB", item = '<a href="file:' + n + '">' + esc(f.name.replace(/\.[a-z0-9]{1,5}$/i, "")) + '</a> <span class="small muted">' + (ext ? esc(ext.toUpperCase()) + " \u00b7 " : "") + big + "</span>", at = F.find(L, id), b = at && at.block;
      if (b && b.type === "list" && b.class === "dl") { b.items.push(item); redraw(b); changed(); } else add({ type: "list", class: "dl", items: [item] } as LessonBlock, id);
    }, function (e) { said(e.message || "That file can\u2019t be added."); });
  }
  document.addEventListener("dragover", function (e) { if (e.dataTransfer && ([] as string[]).indexOf.call(e.dataTransfer.types, "Files") >= 0) e.preventDefault(); });
  document.addEventListener("drop", function (e) { var f = e.dataTransfer && e.dataTransfer.files[0]; if (!f) return; e.preventDefault(); var b = (e.target as HTMLElement).closest && (e.target as HTMLElement).closest("[data-b]"); if (/^image\//.test(f.type) && b) addPic(f, b.dataset.b); });

  /* ---------- the window for what isn't just words ---------- */
  function dialog(title: string, inner: string, ok: (x: { elements: { file?: HTMLInputElement; ask?: { value: string; }; }; }) => void, done?: string) {
    var d = el("dialog", "le-dlg"), f = el("form"); f.innerHTML = "<h3>" + esc(title) + "</h3>" + inner + '<p class="le-err" role="alert"></p><div class="le-row"><button type="button" class="btn" data-x>Cancel</button><button class="btn primary">' + (done || "Done") + "</button></div>"; d.appendChild(f); body.appendChild(d); d.showModal();
    var err = $(".le-err", f), go = $(".btn.primary", f); f.addEventListener("submit", function (e) { e.preventDefault(); err.textContent = ""; (go as HTMLInputElement).disabled = true; Promise.resolve().then(function () { return ok(f as { elements: { file?: HTMLInputElement; ask?: { value: string; }; }; }); }).then(function () { d.close(); }, function (x) { err.textContent = x.message || String(x); (go as HTMLInputElement).disabled = false; }); });
    f.addEventListener("click", function (e) { if ((e.target as HTMLElement).closest("[data-x]")) d.close(); }); d.addEventListener("close", function () { d.remove(); });
    f.addEventListener("keydown", function (e) { if (e.key === "Tab" && (e.target as HTMLElement).classList.contains("mono") && !e.shiftKey) { e.preventDefault(); (e.target as HTMLInputElement).setRangeText("  ", (e.target as HTMLInputElement).selectionStart!, (e.target as HTMLInputElement).selectionEnd!, "end"); } if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); f.requestSubmit(); } }); return f;
  }
  var inp = function (n: string, label: string, v: string) { return "<label>" + label + '<input name="' + n + '" value="' + esc(v) + '"></label>'; }, area = function (n: string, label: string, v: string, rows: number, mono?: number) { return "<label>" + label + '<textarea name="' + n + '" rows="' + (rows || 3) + '"' + (mono ? ' class="mono" spellcheck="false"' : ' class="ta-plain"') + ">" + esc(v) + "</textarea></label>"; };
  var pickOf = function (n: string, label: string, o: string[][], v: string) { return "<label>" + label + '<hub-select name="' + n + '">' + o.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === (v || "") ? " selected" : "") + ">" + esc(x[1]) + "</option>"; }).join("") + "</hub-select></label>"; };
  /* the change is tried on a copy first; what doesn't hold together never gets into the lesson */
  function put(id: string, b: Lesson, quiz?: Record<string, unknown[]>) { var c = JSON.parse(JSON.stringify(L)), f = F.find(c, id); f.list[f.at] = b; if (quiz) c.quiz = Object.assign({}, c.quiz, quiz); var r = F.check(c); if (r.errors.length) throw new Error(r.errors.slice(0, 3).join("\n")); f = F.find(L, id); f.list[f.at] = b; if (quiz) L.quiz = Object.assign(L.quiz || {}, quiz); redraw2(id, b); changed(); menuNow(); }
  function redraw2(id: string, b: any) { var o = node(id), n = make(b); if (o) o.replaceWith(n); live(n as HTMLElement, b); pick(b.id); }
  var SZ = [["", "As it is"], ["xs", "Very small"], ["sm", "Small"], ["md", "Medium"], ["lg", "Large"]];
  function form(id: string) {
    var f = F.find(L, id); if (!f) return; var b = JSON.parse(JSON.stringify(f.block)), v = function (x: { elements: Record<string, any> }, n: string) { return x.elements[n].value; };
    if (b.type === "demo") return dialog("Demo", inp("title", "Title", b.title) + area("html", 'HTML <span class="le-tip">what is on the page</span>', b.html, 8, 1) + area("js", 'JavaScript <span class="le-tip">root is this demo</span>', b.js, 14, 1), function (x) { b.title = v(x, "title"); b.html = v(x, "html"); b.js = v(x, "js"); put(id, b); });
    if (b.type === "formula" && b.text == null) return dialog("Formula", area("tex", "LaTeX", b.tex, 4, 1), function (x) { b.tex = v(x, "tex"); put(id, b); });
    if (b.type === "code" && b.html == null) return dialog("Code", area("text", "Code", b.text, 14, 1) + pickOf("look", "Look", [["", "Code"], ["output", "Output"]], b.look), function (x) { b.text = v(x, "text"); b.look = v(x, "look") || undefined; put(id, b); });
    if (b.type === "html") return dialog("HTML", area("html", "HTML", b.html, 18, 1), function (x) { b.html = v(x, "html"); put(id, b); });
    if (b.type === "figure") return dialog("Picture", '<label>Replace it<input type="file" name="file" accept="image/*"></label>' + inp("alt", 'Describe it <span class="le-tip">for people who can\u2019t see it, and for the AI</span>', b.alt) + area("caption", "Caption", b.caption, 2) + inp("ref", "Source", b.ref) + pickOf("size", "Size", SZ, b.size), function (x) { var g = function () { ["alt", "caption", "ref", "size"].forEach(function (k) { if (v(x, k)) b[k] = v(x, k); else delete b[k]; }); put(id, b); }, n = x.elements.file!.files![0]; if (!n) return g(); return picture(n).then(function (p) { Object.assign(b, p); g(); }); });
    if (b.type === "box") return dialog("Box", pickOf("kind", "Kind", Object.keys(F.BOX).map(function (k) { return [k, F.BOX[k] || "Plain"]; }), b.kind) + inp("label", 'Label <span class="le-tip">empty: the usual one</span>', b.label), function (x) { b.kind = v(x, "kind"); if (v(x, "label")) b.label = v(x, "label"); else delete b.label; put(id, b); });
    if (b.type === "table") { var line = function (r: { text: any }[]) { return r.map(function (c) { return String(c && typeof c === "object" ? c.text : c).replace(/\|/g, "\\|"); }).join(" | "); }; if (![b.head || []].concat(b.rows).some(function (r) { return r.some(function (c: any) { return c && typeof c === "object"; }); })) return dialog("Table", inp("head", 'Headings <span class="le-tip">a | b | c</span>', line(b.head || [])) + area("rows", 'Rows <span class="le-tip">one a line</span>', b.rows.map(line).join("\n"), 10), function (x) { var cut = function (s: string) { return s.split(/(?<!\\)\|/).map(function (c) { return c.replace(/\\\|/g, "|").trim(); }); }; b.head = v(x, "head").trim() ? cut(v(x, "head")) : undefined; b.rows = v(x, "rows").split("\n").filter(function (l: string) { return l.trim(); }).map(cut); put(id, b); }); }
    if (b.type === "quiz") return quizForm(id, b);
    var words = field(node(id)); if (words && !b.blocks) return start(words);
    dialog("Block", area("json", 'JSON <span class="le-tip">everything this block holds</span>', JSON.stringify(b, null, 2), 20, 1), function (x) { var n = JSON.parse(v(x, "json")); n.id = id; put(id, n); });
  }

  /* ---------- quizzes: each question as a few lines of text ---------- */
  var QT = [["mc", "One right answer"], ["ms", "Several right answers"], ["tf", "True or false"], ["fill", "Fill in the blanks"], ["order", "Put in order"], ["match", "Match pairs"], ["bucket", "Sort into groups"]];
  var TIP: Record<string, string> = { mc: "One answer a line. * before the right one", ms: "One answer a line. * before each right one", tf: "One statement a line, then = true or = false", fill: "The sentence with {0}, {1}. Then a line for each blank: answers with / between them, a number like 3.5 ~ 0.1, or choices like a | *b", order: "One a line, in the right order", match: "left = right, one a line", bucket: "First line: group | group. Then text = group, one a line" };
  function toText(q: ToTextQuery) {
    if (q.t === "mc" || q.t === "ms") return q.o.map(function (o, i) { return (q.t === "mc" ? i === q.a : q.a.indexOf(i) >= 0) ? "* " + o : o; }).join("\n"); if (q.t === "tf") return q.s!.map(function (s: string[]) { return s[0] + " = " + s[1]; }).join("\n"); if (q.t === "order") return q.items!.join("\n"); if (q.t === "match") return q.pairs!.map(function (p: any[]) { return p.join(" = "); }).join("\n");
    if (q.t === "bucket") return q.buckets!.join(" | ") + "\n" + q.items!.map(function (i: any[]) { return i[0] + " = " + q.buckets![i[1]]; }).join("\n");
    if (q.t === "fill") return q.text + "\n" + q.blanks!.map(function (b) { return typeof b.num === "number" ? b.num + " ~ " + (b.tol || 0) : b.opts && b.opts.length ? b.opts.map(function (o: any, i: number) { return i === b.a ? "*" + o : o; }).join(" | ") : (b.ans || []).join(" / "); }).join("\n"); return "";
  }
  function fromText(q: FromTextQuery | undefined, s: string) {
    var T = s.split("\n").map(function (l) { return l.trim(); }).filter(Boolean), eq = function (l: string) { var i = l.lastIndexOf(" = "); if (i < 0) throw new Error('Write " = " in: ' + l); return [l.slice(0, i).trim(), l.slice(i + 3).trim()]; };
    if (q!.t === "mc" || q!.t === "ms") { var r: number[] = []; q!.o = T.map(function (l, i) { if (l[0] === "*") { r.push(i); return l.slice(1).trim(); } return l; }); if (!r.length || (q!.t === "mc" && r.length > 1)) throw new Error("Put * before " + (q!.t === "mc" ? "the one right answer: " : "the right answers: ") + q!.q); q!.a = q!.t === "mc" ? r[0] : r; }
    else if (q!.t === "tf") q!.s = T.map(function (l) { var p = eq(l); if (!/^(true|false)$/i.test(p[1])) throw new Error("End with = true or = false: " + l); return [p[0], /^true$/i.test(p[1])]; }); else if (q!.t === "order") q!.items = T; else if (q!.t === "match") q!.pairs = T.map(eq);
    else if (q!.t === "bucket") { q!.buckets = (T.shift() || "").split("|").map(function (x) { return x.trim(); }); q!.items = T.map(function (l) { var p = eq(l), i = q!.buckets!.indexOf(p[1]); if (i < 0) throw new Error("There is no group called " + p[1]); return [p[0], i]; }); }
    else if (q!.t === "fill") { q!.text = T.shift() || ""; q!.blanks = T.map(function (l) { var m = /^(-?[\d.]+)\s*~\s*([\d.]+)$/.exec(l); if (m) return { num: +m[1], tol: +m[2] }; if (l.indexOf("|") >= 0) { var a = 0, o = l.split("|").map(function (x, i) { x = x.trim(); if (x[0] === "*") { a = i; x = x.slice(1).trim(); } return x; }); return { opts: o, a: a }; } return { ans: l.split(" / ").map(function (x) { return x.trim(); }) }; }); }
    return q;
  }
  function quizForm(id: string, b: Lesson) {
    var Q = JSON.parse(JSON.stringify((L.quiz || {})[b.quiz as unknown as string] || [])), known = function (q: { t: string; q: string; o: string[]; a: number }) { return QT.some(function (x) { return x[0] === q.t; }); };
    var f = dialog("Quiz", '<div class="le-qs" style="display:grid;gap:12px"></div><div><button type="button" class="btn" data-more>Add a question</button></div>', function () { var out = read(); if (!out.length) throw new Error("Add a question first."); var q: Record<string, unknown[]> = {}; q[b.quiz as unknown as string] = out; put(id, b, q); quizNow(b.quiz); }), box = $(".le-qs", f);
    function row(q: { t: string; q: string; o: string[]; a: number ; why?: string }) { var r = el("div", "le-q"); r._q = q; r.innerHTML = (known(q) ? pickOf("t", "Kind", QT, q.t) + area("q", "Question", q.q, 2) + area("body", '<span class="le-tip">' + TIP[q.t] + "</span>", toText(q), 5) : area("json", "This kind is written as JSON", JSON.stringify(q, null, 2), 10, 1)) + (known(q) ? area("why", 'Why <span class="le-tip">shown after answering</span>', q.why!, 2) : "") + '<div class="le-row"><button type="button" class="btn" data-del>Delete</button></div>'; return r; }
    function read() { return ([] as HTMLElement[]).map.call(box.children, function (r) { var g = function (n: string) { return $('[name="' + n + '"]', r); }, q = r._q; if (g("json")) return JSON.parse((g("json") as HTMLInputElement).value); var n = q!.t === (g("t") as HTMLInputElement).value ? q : { t: (g("t") as HTMLInputElement).value } as { t: string; q?: string; why?: string }; n!.q = (g("q") as HTMLInputElement).value.trim(); if ((g("why") as HTMLInputElement).value.trim()) n!.why = (g("why") as HTMLInputElement).value.trim(); else delete n!.why; return fromText(n, (g("body") as HTMLInputElement).value); }); }
    Q.forEach(function (q: { t: string; q: string; o: string[]; a: number }) { box.appendChild(row(q)); });
    f.addEventListener("click", function (e) { if ((e.target! as HTMLElement).closest("[data-more]")) { var r = row({ t: "mc", q: "", o: ["", ""], a: 0 }); (($('[name="body"]', r)) as HTMLInputElement).value = "* Right answer\nWrong answer"; box.appendChild(r); $('[name="q"]', r).focus(); } var x = (e.target! as HTMLElement).closest("[data-del]"); if (x) x.closest(".le-q")!.remove(); });
    f.addEventListener("change", function (e) { if ((e.target! as HTMLInputElement).name === "t") $(".le-tip", (e.target! as HTMLElement).closest(".le-q")).textContent = (TIP as Record<string, string>)[(e.target! as HTMLInputElement).value]; });
  }

  /* ---------- the AI, on one block ---------- */
  function askAi(id: string) {
    var f = F.find(L, id); if (!f) return; var c = f.chapter;
    dialog("Ask AI", area("ask", "What should it do with this?", "", 3) + '<p class="le-tip" style="margin:0;font-size:13px">For example: explain it more simply, add an example, turn it into a table, make a demo of it.</p>', function (x) {
      var s = x.elements.ask!.value.trim(); if (!s) throw new Error("Say what to change first."); var go = $(".btn.primary", x as unknown as (ParentNode | null | undefined)); go.textContent = "Working\u2026"; var q = f.block.type === "quiz" ? (L.quiz || {})[f.block.quiz] : undefined;
      return LESSON.ask({ t: "ask-edit", what: s, block: f.block, quiz: q, title: F.bare(L.title), chapter: c ? F.chapterText(c).slice(0, 16000) : "" }).then(function (r: any) {
        var B = r && r.blocks; if (!B || !B.length) throw new Error("The AI didn't answer with something that fits here. Try again."); var old: Record<string, number> = {}; F.each(L, function (y) { old[y.id] = 1; }); B.forEach(function (n: { type: any }, i: number) { if (i || n.type !== f.block.type) F.each({ chapters: [{ blocks: [n] } as LessonChapter] } as Lesson, function (y) { if (!y.id || old[y.id]) y.id = F.newId(); }); }); if (B.length && !B[0].id) B[0].id = id;
        var k = JSON.parse(JSON.stringify(L)), g = F.find(k, id); if (!g) throw new Error("That part isn't in the lesson any more."); g.list.splice.apply(g.list, [g.at, 1].concat(B)); if (r.quiz) k.quiz = Object.assign({}, k.quiz, r.quiz); var z = F.check(k); if (z.errors.length) throw new Error(z.errors.slice(0, 2).join("\n"));
        g = F.find(L, id); g.list.splice.apply(g.list, [g.at, 1].concat(B)); if (r.quiz) L.quiz = Object.assign(L.quiz || {}, r.quiz); changed(); send(); again();
      }).finally(function () { go.textContent = "Ask"; });
    }, "Ask");
  }
  window.LessonDo = function (w) { if (w === "stop") { stop(); if (t) send(); LESSON.tell({ t: "say", what: "stopped" }); } if (w === "undo") undo(); };
})();
