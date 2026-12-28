/* A shared lesson, canvas or page of tasks on the share page (share.ts brings this in for them): it fills the page under the bar. To read, or to change together when the
   link allows it. ShareWide.show(note, ctx) -> { take(note), pull() }. A lesson runs in its sealed frame (lesson-host.ts); who reads it keeps their own highlights and
   quiz answers on this device. */

import type { Note, Folder } from "@/models/note.ts";
import type { CanvasItem, CanvasDoc } from "@/models/canvas.ts";
import type { Task } from "@/models/task.ts";
import type { LessonAsk } from "@/view-models/lesson-page.ts";
import type { SharedNote } from "@/view-models/share.ts";

export interface ShareWideSendMatch {
  t?: string;
  what?: { k: string; v?: { text: string; busy: boolean } };
  re?: string;
  v?: number;
  err?: string;
  theme?: string;
  look?: string;
  caps?: string;
  see?: boolean;
  id?: number | undefined;
}

export interface CanvasCard {
  toast: ((msg: string, action: string, fn: () => void) => void) | undefined;
  id: string | number | boolean;
  fetchNote: () => any;
  name: (a0: number) => void;
}

export interface SheetPart {
  S: any;
  focus: () => void;
  name: (t: string) => void;
  who: (L: Folder[]) => void;
  put: (t: any) => void;
  html: () => any;
  files: (f: string) => void;
  flush: () => void;
  destroy: () => void;
}

export interface InstState {
  doc: () => CanvasDoc;
  view: () => { x: number; y: number; z: number; };
  load: (d: CanvasDoc) => void;
  warm: (d: CanvasDoc) => Promise<unknown>;
  paint: (d: { items: CanvasItem[]; }, w: number) => HTMLCanvasElement;
  put: (list: { id: any; }[], first: any) => void;
  redraw: () => void;
  fit: (list?: any) => void;
  focus: () => void;
  exportPng: (kind: string | null, picked: boolean) => void | Promise<void>;
  size: (it: CanvasItem) => { w: number; h: number; pad: number; lines: string[]; };
  preview: (on: any) => void;
  ratio: () => number;
  respell: () => void;
  busy: () => boolean;
  setTitle: (t: string) => void;
  destroy: () => void;
}
export interface HState {
  frame: HTMLIFrameElement;
  y: () => number;
  go: (id: number | undefined) => void;
  do: (w: { k: string; }) => void;
  send: (m: ShareWideSendMatch, move?: any) => void;
  want: () => Promise<unknown>;
  close: () => void;
}

(function () {
  "use strict";
  var got: Record<string, Promise<unknown>> = {}, merge = function (b: Record<string, unknown>, m: { id: string } | Record<string, unknown>, t: Record<string, any>) { return LessonStore.merge(b, m as { title: Task; }, t); }, same = function (a: { id: string } | Record<string, any>, b: Record<string, any>) { return JSON.stringify(a) === JSON.stringify(b); };
  function one(f: string) { return got[f] || (got[f] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "/" + f + ".js"; s.onload = ok; s.onerror = function () { delete got[f]; s.remove(); no(new Error(f)); }; document.head.appendChild(s); })); }
  function need(l: string[]) { return l.reduce(function (p: any, f) { return p.then(function () { return one(f); }); }, Promise.resolve()); }
  /* one save at a time, a moment after the last change. o: { put() -> Promise(true when it was saved) } */
  function saver(put: () => Promise<any>, toast: any) {
    var t: NodeJS.Timeout | number = 0, busy = false, dirty = false, told = false;
    function go() { clearTimeout(t); if (busy || !dirty) return; busy = true; dirty = false; put().then(function () { told = false; }, function (e) { dirty = true; if (!told) toast(e && e.status === 413 ? "There is no room left to save this" : "Not saved yet. Trying again\u2026"); told = true; }).then(function () { busy = false; if (dirty) t = setTimeout(go, told ? 5000 : 800); }); }
    addEventListener("beforeunload", function (e) { if (dirty || busy) { go(); e.preventDefault(); } });
    window.hubSave = function () { go(); return dirty || busy; }; /* share-project.ts, before it lets this page go */
    return { touch: function () { dirty = true; dispatchEvent(new Event("hub-wrote")); clearTimeout(t); t = setTimeout(go, 800); }, on: function () { return dirty || busy; } };
  }
  function fail(r: Response) { return Object.assign(new Error("not saved"), { status: r.status }); }

  /* ================================================================ canvas */
  function canvas(n: { html: string; boards: any; rev: number; title: any; edit: boolean }, c: CanvasCard, box: HTMLElement) {
    var bid = (/data-board="([\w-]+)"/.exec(n.html) || [])[1] || "", doc = (n.boards || {})[bid] || null, base = { rev: n.rev, title: n.title, html: n.html, doc: doc }, title = n.title, inst: any = null, S = saver(put, c.toast);
    function put() {
      var sent = { title: title, doc: doc }, B: Record<string, any> = {}; B[bid] = doc;
      return fetch("/api/share?id=" + encodeURIComponent(c.id), { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ rev: base.rev, title: title, html: base.html, boards: doc ? B : undefined, c: HubLive.id }) }).then(function (r) {
        if (r.status === 409) return c.fetchNote().then(function (r: Response) { if (!r.ok) throw fail(r); return r.json(); }).then(function (x: SharedNote) { take(x); S.touch(); });
        if (!r.ok) throw fail(r); return r.json().then(function (j) { base = { rev: j.rev, title: sent.title, html: base.html, doc: sent.doc }; });
      });
    }
    function draw() { if (inst) inst.destroy(); box.replaceChildren(); inst = NoteCanvas.mount(box, doc, { title: title, readOnly: !n.edit, toast: c.toast, onTitle: function (v: number) { title = v; c.name(v); S.touch(); }, onChange: function (d: CanvasDoc) { doc = d; S.touch(); } }); }
    function take(x: SharedNote) {
      if (x.rev === base.rev) return; var d = (x.boards || {})[bid] || null, was = doc; doc = S.on() ? merge(base.doc || {}, doc || {}, d || {}) : d; title = title === base.title ? x.title : title;
      base = { rev: x.rev, title: x.title, html: x.html, doc: d }; c.name(title); if (!same(was, doc)) draw();
    }
    draw(); return { take: take };
  }

  /* ================================================================ lesson */
  function lesson(n: any, c: any, box: HTMLDivElement) {
    var api = "/api/lessons?share=" + encodeURIComponent(c.id), L: { id?: any; title?: any } | Record<string, any> = null!, base: { id: string } | Record<string, any> | null = null, rev = 0, H: HState = null!, edit = false, y = 0, wrote = 0, after: (() => void) = null!, S = saver(put, c.toast), pics: Record<string, any> = {}, btn: HTMLButtonElement = null!;
    function put() {
      var sent = L; return fetch(api, { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ rev: rev, lesson: sent }) }).then(function (r) {
        if (r.status === 409) return r.json().then(function (j) { got(j); S.touch(); }); if (!r.ok) throw fail(r); return r.json().then(function (j) { rev = j.rev; base = sent; });
      });
    }
    function got(j: { lesson: { id: string } | Record<string, any>; rev: number }) { var was = L; L = S.on() ? merge(base || {}, L, j.lesson) : j.lesson; base = j.lesson; rev = j.rev; return !same(was, L); }
    function pic(k: string) { if (pics[k as string]) return Promise.resolve(pics[k as string]); return fetch((n.lesson ? "/api/admin/note" + location.search : api) + "&file=" + encodeURIComponent(k)).then(function (r) { return r.ok ? r.blob() : null; }); }
    function add(b: any) { return Promise.resolve(b).then(function (b) { return fetch(api + "&file=1", { method: "PUT", headers: { "content-type": b.type }, body: b }).then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.file) throw new Error(j.error || "That picture can\u2019t be used."); pics[j.file] = b; return j.file; }); }); }); }
    function ask(d: LessonAsk) { return fetch("/api/lesson-make", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ step: "edit", what: d.what, block: d.block, quiz: d.quiz, title: d.title, chapter: d.chapter }) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || j.error) throw new Error(r.status === 401 ? "Sign in to use the AI." : (j.error && j.error.message) || j.error || "The AI didn\u2019t answer. Try again."); return j; }); }); }
    var past: any = null; function draw(at?: any) {
      var steps = past; past = null; if (H) { var sk = HubStates.skeleton("page"); sk.classList.add("pad", "late"); box.appendChild(sk); H.close(); } H = LessonHost.open(box, { again: function () { draw(at); }, page: "s" + c.id, lesson: L, edit: edit, own: false, space: "share", at: at, y: y, past: steps, pic: pic, file: (n.lesson ? null : function (f) { return api + "&att=" + encodeURIComponent(f); })!, on: {
        scroll: function (v: number) { y = v; }, change: function (l: string[]) { L = l; wrote = Date.now(); S.touch(); }, image: add, ask: ask, note: function (d: { text: any }) { c.toast(String(d.text || "").slice(0, 200)); },
        redraw: function (d: { past: any; lesson: any; y: number; at: any }) { past = d.past; L = d.lesson; y = +d.y || 0; S.touch(); draw(d.at); }, stopped: function () { if (after) { var f = after; after = null!; f(); } } } });
    }
    function flip() { var go = function () { edit = !edit; btn.textContent = edit ? "Done" : "Edit"; draw(); }; if (!edit) return go(); after = go; H.do("stop" as any); setTimeout(function () { if (after) { after = null!; go(); } }, 600); }
    var soon: NodeJS.Timeout | number = 0; function pull() { clearTimeout(soon); soon = setTimeout(function () { fetch(api + "&rev=" + rev, { cache: "no-store" }).then(function (r) { if (r.status === 404) location.reload(); return r.ok ? r.json() : null; }).then(function (j) { if (j && !j.same && got(j)) { c.name(LessonFormat.bare(L.title)); draw(); } }).catch(function () {}); }, Math.max(600, edit ? 5000 - (Date.now() - wrote) : 0)); }
    if (n.edit) { btn = document.createElement("button"); btn.type = "button"; btn.className = "me"; btn.textContent = "Edit"; btn.addEventListener("click", flip); c.slot.replaceChildren(btn); }
    if (n.lesson) { L = base = n.lesson; draw(); return { take: function () {}, pull: function () {} }; }
    return fetch(api, { cache: "no-store" }).then(function (r) { if (!r.ok) throw fail(r); return r.json(); }).then(function (j) { got(j); draw(); return { take: pull, pull: pull }; });
  }

  /* ================================================================ tasks */
  function tasks(n: { title: string }, c: { id: string; name: (a0: Task) => void; fetchNote: () => any; toast: (a0: string) => void }, box: HTMLElement) {
    var task = new URLSearchParams(location.search).get("task") || "", said = 0;
    return TaskStore.open({ share: c.id }).then(function (B) {
      box.replaceChildren(); var P = TaskPage.mount(box, { board: B, title: n.title, task: task, onHtml: null!, gone: function () { location.reload(); }, signIn: function () { (inner() ? window.top : window)!.location.href = "/login?next=" + encodeURIComponent((inner() ? window.top : window)!.location.pathname); }, link: function (t) { return location.origin + "/s/" + encodeURIComponent(c.id) + "?task=" + t; } });
      window.hubSave = function () { B.flush(); return B.dirty(); }; addEventListener("beforeunload", function (e) { if (B.dirty()) { B.flush(); e.preventDefault(); } });
      return { take: function (x: { title: Task }) { P.name(x.title); c.name(x.title); }, heard: function (m: { t: string; by: string; talk: string; task: string; name: any; what: string; title: Task }) {
        if (m.t === "tasks" && m.by !== HubLive.id) { B.soon(); if (m.talk && B.on) B.on("talk", m.talk); } if (m.t === "hello" && said++) { B.soon(); c.fetchNote().then(function (r: Response) { return r.ok ? r.json() : null; }).then(function (x: { title: Task }) { if (x) { P.name(x.title); c.name(x.title); } }).catch(function () {}); }
        if (m.t === "note" && m.by !== HubLive.id) c.fetchNote().then(function (r: Response) { return r.ok ? r.json() : null; }).then(function (x: { title: Task }) { if (x) { P.name(x.title); c.name(x.title); } }).catch(function () {});
        if (m.t === "task" && P.open() !== m.task) c.toast(m.name + (m.what === "who" ? " gave you \u201c" : m.what === "at" ? " named you in \u201c" : " wrote in \u201c") + (String(m.title).slice(0, 40) || "Untitled") + "\u201d");
      } };
    });
  }
  /* ================================================================ a spreadsheet */
  function sheet(n: { title: string }, c: { id: number | undefined; fetchNote: () => any; name: (a0: string) => void }, box: HTMLElement) {
    var said = 0; return SheetStore.open({ share: c.id }).then(function (B: any) {
      var P: SheetPart, name = function () { c.fetchNote().then(function (r: Response) { return r.ok ? r.json() : null; }).then(function (x: { title: any }) { if (x) { P.name(x.title); c.name(x.title); } }).catch(function () {}); };
      box.replaceChildren(); P = SheetPage.mount(box, { book: B, title: n.title, gone: function () { location.reload(); }, at: function (p) { HubLive.at(p); }, talk: (window.HubTalk ? function () { HubTalk.toggle(); } : null)! }); P.S.on("sel", function () { if (window.HubTalk && HubTalk.on()) HubTalk.picked(); });
      window.hubSave = function () { B.flush(); return B.dirty(); }; addEventListener("beforeunload", function (e) { if (B.dirty()) { B.flush(); e.preventDefault(); } });
      return { now: function () { return P.S.a1(P.S.cur(), true); }, go: P.S.find1, take: function (x: { title: string }) { P.name(x.title); c.name(x.title); }, heard: function (m: { t: string; list: Folder[]; by: string }) {
        if (m.t === "who") P.who(HubLive.who(m.list)); if (m.t === "sheet" && m.by !== HubLive.id) B.soon(); if (m.t === "hello") { HubLive.at(P.S.at()); if (said++) { B.soon(); name(); } } if (m.t === "note" && m.by !== HubLive.id) name();
      } };
    });
  }
  function inner() { try { return window.top !== window && !!window.top!.location.href; } catch (e) { return false; } }
  function css(h: string) { return new Promise(function (ok, no) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = h; l.onload = ok; l.onerror = no; document.head.appendChild(l); }); }

  window.ShareWide = { show: function (n: Note, c) {
    var box = document.createElement("div"); box.className = "wide"; document.body.appendChild(box); document.documentElement.classList.add("is-wide"); var wait = HubStates.skeleton("page"); wait.classList.add("pad"); box.appendChild(wait);
    return (n.kind === "tasks" ? css("/features/tasks/tasks.css").then(function () { return need(["features/tasks/task-store", "features/tasks/tasks"]); }) : n.kind === "sheet" ? need(["features/sheet/sheet-store"]).then(function () { return SheetStore.page(); }) : need(n.kind === "lesson" ? ["features/lessons/lesson-format", "features/lessons/lesson-store", "features/lessons/lesson-host"] : ["features/lessons/lesson-store"])).then(function () { return (n.kind === "lesson" ? lesson : n.kind === "tasks" ? tasks : n.kind === "sheet" ? sheet : canvas)(n, c, box); })
      .catch(function (e: any) { box.remove(); document.documentElement.classList.remove("is-wide"); throw e; }); /* the page behind says so */
  } };
})();
