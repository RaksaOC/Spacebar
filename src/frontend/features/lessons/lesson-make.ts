/* A lesson from a PDF, or from a note: { name, note: [its words, in parts] }, which has no pages to show or to take pictures from. The pages are read on this device; the AI (src/app/api/lesson-make) first makes a plan, which the person can change, then writes one chapter
   at a time with its quiz, and an exam. Its demos are run once in a sealed frame before anyone sees them: one that breaks goes back to be fixed.
   LessonMake.open(file, { post, ic, el, store, add(null, fill), toast }) */

import type { FileMeta, StoredFile } from "@/models/file.ts";
import type { Lesson, LessonBlock, LessonChapter, LessonCell, LessonPicture, LessonNumber } from "@/models/lesson.ts";

export interface LessonMakeSendMatch {
  t?: string;
  what?: { k: string; v?: { text: string; busy: boolean } };
  re?: any;
  v?: unknown;
  err?: string;
  theme?: string;
  look?: string;
  caps?: string;
  see?: boolean;
  id?: number | undefined;
}

export interface PostA {
  step: string;
  count?: number;
  text?: string;
  wish?: string;
  pages?: any;
  outline?: PlanState;
  i?: number;
  block?: any;
  title?: string;
  chapter?: string;
  what?: string;
}

export interface A1Intro {
  type: string;
  title: string;
  blocks: { type: string; items: string[] }[];
  look?: undefined;
  text?: undefined;
}

export interface LessonMakeAddA {
  format: string;
  v: number;
  title: string;
  course: string;
  label: string;
  intro: ({ type: string; look: string; text: string; title?: undefined; blocks?: undefined } | A1Intro)[];
  chapters: never[];
  quiz: {};
}

export interface OpenItem {
  el: (a0: string, a1?: string, a2?: string) => any;
  ic: (a0: string) => any;
  post: (a0: PostA, a1: AbortSignal) => any;
  add: (a0: any, a1: (id: any) => Promise<Lesson | LessonMakeAddA>) => any;
  store: { addPic: (a0: PostA, a1: AbortSignal) => any; nameOf: (a0: PostA) => any };
  toast: (a0: string) => void;
}

export interface PostBox {
  step: string;
  count?: any;
  text?: string;
  wish?: string;
  pages?: number;
  outline?: PlanState;
  i?: number;
  block?: unknown;
  title?: string;
  chapter?: string;
  what?: string;
}

export interface RenderA {
  canvas: HTMLCanvasElement;
  canvasContext: CanvasRenderingContext2D | null;
  viewport: unknown;
  background: string;
}

export interface DrawPart {
  getViewport: (a0: { scale: number; offsetX?: number; offsetY?: number }) => any;
  render: (a0: RenderA) => any;
}

export interface PlanState {
  title: string | LessonNumber | LessonCell | (string | LessonCell)[] | LessonPicture;
  chapters: any[];
  course: string;
  label: any;
  lede: unknown;
}
export interface HState {
  frame: HTMLIFrameElement;
  y: () => number;
  go: (id: number | undefined) => void;
  do: (w: { k: string; }) => void;
  send: (m: LessonMakeSendMatch, move?: any) => void;
  want: () => Promise<unknown>;
  close: () => void;
}

(function () {
  "use strict";
  var esc = function (s: unknown) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); }, F = window.LessonFormat;
  var CSS = ".lm{width:min(620px,calc(100vw - 24px))}.lm .dlg-b{display:grid;gap:14px}.lm label{display:grid;gap:6px;font-weight:700;font-size:13.5px}.lm input,.lm textarea{font:inherit;font-weight:500;font-size:14.5px;color:var(--ink);background:var(--bg);border:1px solid var(--nb);border-radius:10px;padding:9px 12px;min-width:0}.lm textarea{min-height:76px;resize:vertical}.lm p{margin:0;color:var(--muted);font-size:14px}.lm .bad{color:var(--ink);font-weight:600}.lm-f{display:flex;gap:10px;justify-content:flex-end;align-items:center}.lm-f span{margin-right:auto;font-size:13px;color:var(--muted)}" +
    ".lm-cs{list-style:none;margin:0;padding:0;display:grid;gap:8px;max-height:46vh;overflow:auto}.lm-cs li{display:grid;grid-template-columns:1fr auto auto;gap:8px;align-items:center}.lm-cs .pg:not([hidden]){display:flex;align-items:center;gap:5px;font-size:13px;color:var(--muted)}.lm-cs .pg input{width:54px;text-align:center;padding:9px 4px}" +
    ".lm-go li{grid-template-columns:22px 1fr auto;font-size:14.5px;padding:7px 2px}.lm-go i{width:16px;height:16px;border-radius:50%;border:2px solid var(--nb)}.lm-go .on i{border-color:var(--acc);border-right-color:transparent;animation:lm-s .8s linear infinite}.lm-go .ok i{background:var(--acc);border-color:var(--acc)}.lm-go .no i{border-style:dashed}.lm-go small{color:var(--muted);font-size:13px}@keyframes lm-s{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.lm-go .on i{animation:none}}@media (max-width:560px){.lm-cs:not(.lm-go) li{grid-template-columns:1fr auto}.lm-cs:not(.lm-go) li .pg{grid-row:2}}";

  function open(file: FileMeta, X: OpenItem) {
    if (!document.getElementById("lm-css")) { var st = document.createElement("style"); st.id = "lm-css"; st.textContent = CSS; document.head.appendChild(st); }
    var d = X.el("dialog", "dlg lm"), task: any = null, doc: any = null, reads: Promise<{ text: (n: number, page: any) => Promise<any>; end: () => void } | null> = Promise.resolve(null), T: string[] = [], plan: PlanState = null!, wish = "", ctrl = new AbortController(), over = false, working = false;
    d.innerHTML = '<div class="dlg-h"><h3>Lesson from a ' + (file.note ? "note" : "PDF") + '</h3><button class="ib" type="button" data-x aria-label="Close">' + X.ic("x") + '</button></div><div class="dlg-b"></div>'; var body = d.querySelector(".dlg-b");
    document.body.appendChild(d); d.showModal();
    var leave = function (e: BeforeUnloadEvent) { if (working) e.preventDefault(); }; addEventListener("beforeunload", leave);
    d.addEventListener("cancel", function (e: Event) { if (working) e.preventDefault(); }); d.querySelector("[data-x]").addEventListener("click", function () { d.close(); });
    d.addEventListener("close", function () { over = true; working = false; ctrl.abort(); removeEventListener("beforeunload", leave); if (task) task.destroy(); reads.then(function (R) { if (R) R.end(); }); d.remove(); });
    var post = function (b: PostBox) { return X.post(b, ctrl.signal); };
    function fail(e: Error) { if (over || (e && e.name === "AbortError")) return; working = false; body.innerHTML = '<p class="bad"></p>'; body.firstChild.textContent = (e && e.message) || "That didn\u2019t work. Try again."; }

    /* ---------- the document ---------- */
    body.innerHTML = "<p>Reading the pages\u2026</p>";
    if (file.note) { (file.note as any).forEach(function (t: string, i: number) { T[i + 1] = t; }); doc = { numPages: file.note.length, getPage: function () { return Promise.reject(new Error()); } }; ask(); } else import("/viewers/pdf.js").then(function (v) { return v.open(file); }).then(function (t) { task = t; t.onPassword = function () { fail(new Error("This PDF has a password. Save a copy without one first.")); t.destroy(); }; return t.promise; }).then(function (x) {
      doc = x; reads = import("/features/files/pdf-khmer.js").then(function (k) { return k.reader(file as unknown as Blob); }).catch(function () { return null; }); if (doc.numPages > 400) throw new Error("This PDF has " + doc.numPages + " pages. Split it into parts of up to 400.");
      var n = 1; return (function next() { if (over || n > doc.numPages) return; return doc.getPage(n).then(function (p: { getTextContent: () => any }) { return reads.then(function (R) { return R && R.text(n, p); }).then(function (t) { return t || p.getTextContent(); }); }).then(function (c: { items: { transform: any[]; str: string | null; hasEOL: any }[] }) { var y: number = null!, s = ""; c.items.forEach(function (i) { /* a mark in the PDF, not text */ if (!i.transform) return; if (y !== null && Math.abs(i.transform[5] - y) > 2 && !/\n$/.test(s)) s += "\n"; s += i.str + (i.hasEOL ? "\n" : ""); y = i.transform[5]; }); T[n] = s.replace(/[ \t]+/g, " ").trim(); body.firstChild.textContent = "Reading page " + n + " of " + doc.numPages; n++; return next(); }); })();
    }).then(function () { if (!over) ask(); }).catch(fail);
    function text(a: number, b: number) { var o = ""; for (var i = a; i <= b; i++) o += "[Page " + i + "]\n" + (T[i] || "(no text on this page)") + "\n\n"; return o; }
    /* a page, or a part of it, as a picture */
    function draw(n: number, width: number, crop: any, type: string, q: number): any {
      return Promise.all([doc.getPage(n), import("/features/files/pdf-core.js")]).then(function (r: [DrawPart, typeof import("../files/pdf-core.js")]) {
        var p = r[1].awake(r[0]), c = crop || [0, 0, 1, 1], one = p.getViewport({ scale: 1 }), k = Math.min(width / (one.width * (c[2] - c[0])), 5), v = p.getViewport({ scale: k, offsetX: -one.width * c[0] * k, offsetY: -one.height * c[1] * k }), cv = document.createElement("canvas"); cv.width = Math.round(one.width * (c[2] - c[0]) * k); cv.height = Math.round(one.height * (c[3] - c[1]) * k);
        return p.render({ canvas: cv, canvasContext: cv.getContext("2d"), viewport: v, background: "#fff" }).promise.then(function () { return new Promise(function (ok, no) { cv.toBlob(function (b) { b ? ok({ blob: b, w: cv.width, h: cv.height }) : no(new Error("The page couldn\u2019t be drawn.")); }, type, q); }); });
      });
    }
    function b64(b: Blob) { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { ok((f.result as any).split(",")[1]); }; f.onerror = no; f.readAsDataURL(b); }); }
    /* small pictures for the AI: the pages with the least words first, those say the most with a picture */
    function looks(a: number, b: number, max: number, width: number) { if (file.note) return Promise.resolve([]); var L = []; for (var i = a; i <= b; i++) L.push(i); L.sort(function (x, y) { return (T[x] || "").length - (T[y] || "").length; }); L = L.slice(0, max).sort(function (x, y) { return x - y; }); return L.reduce(function (p, n) { return p.then(function (o: { n: number; data: string }[]) { return over ? o : draw(n, width, null, "image/jpeg", 0.6).then(function (r: StoredFile) { return b64(r.blob); }).then(function (s: string) { o.push({ n: n, data: s }); return o; }, function () { return o; }); }); }, Promise.resolve([])); }

    /* ---------- what they want ---------- */
    function ask() {
      body.innerHTML = '<p></p><label>Anything it should do?<textarea class="ta-plain" maxlength="1000" placeholder="Focus on the exam topics, explain the maths slowly, keep it short\u2026"></textarea></label><div class="lm-f"><span></span><button type="button" class="btn primary">Plan it</button></div>';
      body.firstChild.textContent = file.note ? file.name : file.name + ", " + doc.numPages + (doc.numPages === 1 ? " page" : " pages"); fetch("/api/credits", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (c) { var s = body.querySelector(".lm-f span"); if (c && s) s.textContent = c.left.toLocaleString() + " AI credits left"; }).catch(function () {});
      body.querySelector("textarea").focus(); body.querySelector(".primary").addEventListener("click", function () {
        wish = body.querySelector("textarea").value.trim(); body.innerHTML = "<p>Reading it and planning the chapters\u2026</p>"; var n = doc.numPages, words = T.join("").length, all = text(1, n); if (all.length > 380000) { var each = Math.floor(380000 / n); all = ""; for (var i = 1; i <= n; i++) all += "[Page " + i + "]\n" + (T[i] || "").slice(0, each) + "\n\n"; }
        (words / n < 150 ? looks(1, n, 20, 560) : Promise.resolve([])).then(function (P) { return post({ step: "outline", count: n, text: all, wish: wish, pages: P }); }).then(function (o) { if (over) return; plan = o; review(); }).catch(fail);
      });
    }
    /* ---------- the plan ---------- */
    function review() {
      var N = doc.numPages; body.innerHTML = '<label>Title<input data-t maxlength="200"></label><ol class="lm-cs"></ol><div class="lm-f"><span></span><button type="button" class="btn primary">Make the lesson</button></div>'; body.querySelector("[data-t]").value = F.bare(plan.title); var ol = body.querySelector("ol"), note = body.querySelector(".lm-f span");
      var count = function () { var k = ol.children.length; body.querySelector(".primary").disabled = !k; note.textContent = k ? "About " + (k * 30 + 5) + " credits" : ""; };
      plan.chapters.slice(0, 14).forEach(function (c: any) {
        var li = X.el("li", "", '<input data-c maxlength="200" aria-label="Chapter"><span class="pg"' + (file.note ? " hidden" : "") + '>p. <input data-a inputmode="numeric" aria-label="First page"> \u2013 <input data-b inputmode="numeric" aria-label="Last page"></span><button class="ib" type="button" aria-label="Leave out">' + X.ic("x") + "</button>"); li._c = c; var p = Array.isArray(c.pages) ? c.pages : [1, N];
        li.querySelector("[data-c]").value = F.bare(c.title); li.querySelector("[data-a]").value = Math.max(1, Math.min(N, +p[0] || 1)); li.querySelector("[data-b]").value = Math.max(1, Math.min(N, +p[1] || N)); li.querySelector("button").addEventListener("click", function () { li.remove(); count(); }); ol.appendChild(li);
      }); count();
      body.querySelector(".primary").addEventListener("click", function () {
        plan.title = body.querySelector("[data-t]").value.trim() || "Untitled lesson"; plan.chapters = ([] as HTMLElement[]).map.call(ol.children, function (li) { var g = function (k: string) { return Math.max(1, Math.min(N, parseInt(li.querySelector<HTMLInputElement>("[data-" + k + "]").value, 10) || 1)); }, a = g("a"), b = g("b"); return Object.assign({}, li._c, { title: li.querySelector<HTMLInputElement>("[data-c]").value.trim() || "Chapter", pages: [Math.min(a, b), Math.max(a, b)] }); }); write();
      });
    }

    /* ---------- writing ---------- */
    function write() {
      working = true; var C = plan.chapters, made: ({ ch: LessonChapter; quiz: any } | null)[] = [], pics: Record<string, any> = {}, steps = C.map(function (c: any) { return c.title; }).concat(["Final exam", "Trying out the demos"]);
      body.innerHTML = '<p>This takes a few minutes. Keep this open.</p><ol class="lm-cs lm-go">' + steps.map(function (s) { return "<li><i></i><span>" + esc(s) + "</span><small></small></li>"; }).join("") + '</ol><div class="lm-f"></div>';
      var li = function (i: number, c: string, t?: string) { var e = body.querySelectorAll(".lm-go li")[i]; if (e) { e.className = c; e.querySelector("small").textContent = t || ""; } };
      function chapter(i: number) {
        var c = C[i], n = i + 1, a = c.pages[0], b = c.pages[1]; li(i, "on", "writing");
        return looks(a, b, 16, 640).then(function (P) { return post({ step: "chapter", outline: plan, i: i, wish: wish, text: text(a, b), pages: P }); }).then(function (r) { li(i, "on", "pictures"); return figures(r.blocks, pics).then(function () { return r.blocks; }); }).then(function (B) {
          li(i, "on", "quiz"); var ch = { id: "ch" + n, num: "Chapter " + n, title: esc(c.title), refs: file.note ? [] : ["Pages " + a + "\u2013" + b], blocks: B };
          return post({ step: "quiz", text: F.chapterText(ch), wish: wish }).catch(function (e: { name: string }) { if (e.name === "AbortError") throw e; return {}; }).then(function (q: { quiz: string; recap: any[] }) {
            var k = B.filter(function (x: { type: string }) { return x.type === "section"; }).length + 1; if (q.quiz && q.quiz.length) B.push({ type: "section", id: F.newId(), title: n + "." + k + " Check yourself", blocks: [{ type: "quiz", id: F.newId(), quiz: String(n) }] });
            if (Array.isArray(q.recap) && q.recap.length) B.push({ type: "recap", id: F.newId(), title: "Chapter " + n + " in short", blocks: [{ type: "list", id: F.newId(), items: q.recap.map(String) }] }); made[i] = { ch: ch, quiz: q.quiz }; li(i, "ok");
          });
        }).catch(function (e) { if (over || e.name === "AbortError") throw e; made[i] = null; li(i, "no", e.message); });
      }
      function run(list: number[]) { var at = 0, one = function (): any { if (at >= list.length || over) return; return chapter(list[at++]).then(one); }; return Promise.all([one(), one()]); }
      function round(list: number[]) {
        return run(list).then(function () {
          if (over) return; var no = C.map(function (c, i) { return i; }).filter(function (i) { return !made[i]; }); if (!no.length) return finish(); var f = body.querySelector(".lm-f"); f.innerHTML = '<button type="button" class="btn" data-go>Go on without ' + (no.length > 1 ? "them" : "it") + '</button><button type="button" class="btn primary" data-re>Try again</button>'; f.querySelector("[data-go]").hidden = no.length === C.length;
          f.querySelector("[data-re]").onclick = function () { f.innerHTML = ""; round(no).catch(fail); }; f.querySelector("[data-go]").onclick = function () { f.innerHTML = ""; finish().catch(fail); };
        });
      }
      function finish() {
        var ok = made.filter(Boolean), L: Lesson = { format: "spacebar-lesson", v: 1, title: esc(plan.title), course: esc(plan.course || ""), label: esc(plan.label || ""), intro: [{ type: "paragraph", look: "lede", text: String(plan.lede || "") }, { type: "recap", title: "The plan", blocks: [{ type: "list", items: ok.map(function (m, i) { return "<b>Chapter " + (i + 1) + "</b>: " + esc((C[made.indexOf(m)] || {}).goal || F.bare(m!.ch.title)); }) }] }], chapters: [], quiz: {} } as unknown as Lesson, E = C.length;
        ok.forEach(function (m, i) { L.chapters.push(m!.ch); if (m!.quiz && m!.quiz.length) L.quiz![m!.ch.id.slice(2)] = m!.quiz; }); li(E, "on");
        return post({ step: "exam", wish: wish, text: L.chapters.map(function (c, i) { return "## Chapter " + (i + 1) + ": " + F.bare(c.title) + "\n" + F.chapterText(c); }).join("\n\n").slice(0, 300000) + "\n\nAlready asked: " + JSON.stringify(Object.keys(L.quiz!).map(function (k) { return L.quiz![k].map(function (q) { return q.q; }); })).slice(0, 30000) }).then(function (x: { sections: string }) {
          if (x.sections && x.sections.length) { L.exam = x; L.chapters[L.chapters.length - 1].blocks.push({ type: "exam", id: F.newId() }); } li(E, "ok");
        }, function (e: { name: string }) { if (e.name === "AbortError") throw e; li(E, "no", "left out"); }).then(function () { li(E + 1, "on"); return tryout(L, pics); }).then(function () {
          if (over) return; li(E + 1, "ok"); var c = F.check(L); if (c.errors.length) throw new Error("The lesson didn\u2019t come out right: " + c.errors[0]);
          working = false; return X.add(null, function (id) { return Object.keys(pics).reduce(function (p, n) { return p.then(function () { return X.store.addPic(id, pics[n]); }); }, Promise.resolve()).then(function () { return L; }); }).then(function () { d.close(); X.toast("Your lesson is ready"); });
        });
      }
      round(C.map(function (c, i) { return i; })).catch(fail);
    }
    /* "page:12" becomes that page, or the part of it that was asked for */
    function figures(B: LessonBlock[] | undefined, pics: Record<string, any>) {
      var todo: any[][] = []; F.each({ intro: B } as Lesson, function (b, list) { (b.type === "figure" ? [b] : b.images || []).forEach(function (f) { todo.push([f, b, list]); }); });
      return todo.reduce(function (p, t) { return p.then(function () {
        var f = t[0], m = /^page:(\d+)$/.exec(f.image || ""), c = f.crop; delete f.crop; if (!m || +m[1] < 1 || +m[1] > doc.numPages) { f.image = ""; return; }
        c = Array.isArray(c) && c.length === 4 ? c.map(function (v) { return Math.max(0, Math.min(1, +v || 0)); }) : null; if (c && (c[2] - c[0] < 0.08 || c[3] - c[1] < 0.08)) c = null;
        return draw(+m[1], 1400, c, "image/webp", 0.86).then(function (r: { blob: any; w: any; h: any }) { return X.store.nameOf(r.blob).then(function (n: string) { pics[n] = r.blob; f.image = "image:" + n; f.w = r.w; f.h = r.h; if (!f.ref && t[1].type === "figure") f.ref = "p." + m![1]; }); }).catch(function () { f.image = ""; });
      }); }, Promise.resolve()).then(function () { todo.forEach(function (t) { if (t[0].image) return; if (t[1].type === "slides") t[1].images = t[1].images.filter(function (x: LessonBlock) { return x.image; }); if (t[1].type === "figure" || !t[1].images.length) { var i = t[2].indexOf(t[1]); if (i >= 0) t[2].splice(i, 1); } }); });
    }
    /* every demo runs once, out of sight */
    function runs(L: Lesson, pics: Record<string, any>) {
      return new Promise(function (ok) { var h = X.el("div"); h.style.cssText = "position:fixed;left:-3000px;top:0;width:1100px;height:900px;visibility:hidden"; document.body.appendChild(h); var H: HState = null!, end = function (t: Record<string, any>) { clearTimeout(tm); if (H) H.close(); h.remove(); ok(t); }, tm = setTimeout(function () { end({}); }, 45000); H = LessonHost.open(h, { page: "tryout", lesson: L, own: false, pic: function (n) { return Promise.resolve(pics[n] || null); }, on: { ready: function (t: Record<string, any>) { end(t); } } }); });
    }
    function tryout(L: Lesson, pics: Record<string, any>) {
      F.check(L); return runs(L, pics).then(function (bad: any) {
        var ids = Object.keys(bad).filter(function (i) { return F.find(L, i); }); if (!ids.length) return;
        return ids.reduce(function (p, id) { return p.then(function () { var f = F.find(L, id); return post({ step: "edit", block: f.block, title: F.bare(L.title), chapter: f.chapter ? F.chapterText(f.chapter) : "", what: "This demo stops with an error when it runs: " + bad[id] + ". Fix it. It should do the same thing." }).then(function (r: LessonChapter) { if (r.blocks && r.blocks.length === 1) { r.blocks[0].id = id; f.list[f.at] = r.blocks[0]; } }, function (e: { name: string }) { if (e.name === "AbortError") throw e; }); }); }, Promise.resolve()).then(function () { return runs(L, pics); }).then(function (still) { Object.keys(still!).forEach(function (id) { var f = F.find(L, id); if (f) f.list.splice(f.at, 1); }); });
      });
    }
  }
  window.LessonMake = { open: open };
})();
