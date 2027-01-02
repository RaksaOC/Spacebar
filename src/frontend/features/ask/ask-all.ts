/* Ask all my notes: one question, answered from every note and lesson, with links to where the answer came from.
   The answer comes in a box under a search bar: AskAll.mount(box) on the projects page (projects.ts), and for one project in Studio (find.ts). The search runs here in the browser. Only the few passages that fit the question are sent to the AI (src/app/api/ask-all).
   The words of a spreadsheet and of slides come from the thing itself, read by workspace-read.ts, and never from what its note keeps of it: that can have in it what is hidden there now. */

import type { Lesson } from "@/models/lesson.ts";
import type { Note } from "@/models/note.ts";
import type { SearchText } from "@/view-models/search.ts";
import type { WorkspaceFrom, WorkspaceText } from "@/view-models/workspace-search.ts";

/** What an answer came from, for its links. The words aren't kept. */
export interface AskAllMSrc {
  src: { kind: string ; key?: any; title?: string | number; href?: any };
}

/** What can be seen of a thing: each place in it, and a sum of what is there. In a spreadsheet a place is a cell, and in the others a line: what is there is how often that line is in it. */
export type AskPlaces = Record<string, string | number>;

export interface HitsPart {
  tf: { has: (a0: string) => any; get: (a0: string) => any };
  len: number;
  src: { kind: string ; key?: any };
}

export interface RankOut {
  tf: { has: (a0: string) => any; get: (a0: string) => any };
  len: number;
  src: { kind: string ; title?: any } ;
  text?: any;
}

export interface MountOptions {
  state?: ((a0: string) => void);
  pic?: ((a0: any, a1?: any) => any);
  only?: ((id: any) => boolean);
  from?: WorkspaceFrom;
  place?: (() => string);
  none?: string;
  closed?: (() => void);
  go?: ((a0: any) => void);
}

export interface OneItem {
  src: { kind: string ; key?: any; title?: any };
}

export interface OKState {
  P: number;
  UL: number;
  OL: number;
  LI: number;
  STRONG: number;
  B: number;
  EM: number;
  I: number;
  CODE: number;
  BR: number;
}
export interface MState {
  q: string;
  a: string;
  src: AskAllMSrc[];
  /** every place its words can have come from, by the id of the thing: those that were sent for it, and those of the answers that went along. null: it doesn't go along any more */
  from: Record<string, AskPlaces> | null;
  busy: boolean;
  el: HTMLDivElement;
  none: boolean;
  err: string | undefined;
  on: boolean;
}

(function () {
  "use strict";
  var $ = function <E extends Element = HTMLElement>(s: string, r?: ParentNode | null) { return (r || document).querySelector(s); };
  var esc = function (s: unknown) { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  var SIZE = 1000, TAKE = 10, EACH = 3;

  /* ---------- the words of a text ---------- */
  var STOP: Record<string, number> = {}; ("a an the of to in on at by for and or but is are was were be been it its this that these those as with from into than then so if not no do does did done can could should would will may might has have had i me my we you your he she they them their our us what which who whom whose when where why how about tell explain describe give show say said mean means note notes lesson lessons please").split(" ").forEach(function (w) { STOP[w] = 1; });
  var JOINED = /[\u0E00-\u0EFF\u1780-\u17FF\u3040-\u30FF\u3400-\u9FFF]/;
  function stem(w: string) { return w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + "y" : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w; }
  function words(s: string, keep?: boolean) {
    var out: string[] = [];
    (String(s).toLowerCase().normalize("NFKC").match(/[\p{L}\p{N}\p{M}]+/gu) || []).forEach(function (w) {
      if (JOINED.test(w)) { for (var i = 0; i < Math.max(1, w.length - 2); i++) out.push(w.slice(i, i + 3)); return; } /* written without spaces */
      if (keep || !STOP[w]) out.push(stem(w));
    });
    return out;
  }

  /* ---------- passages ---------- */
  var BLOCKS = "h1,h2,h3,h4,p,li,td,th,pre,blockquote,figcaption,dt,dd,div,tr";
  function textOf(el: HTMLElement) {
    el.querySelectorAll("script,style,svg,button,[data-xq],.xq,.lab,.quiz").forEach(function (x) { x.remove(); });
    el.querySelectorAll("[data-tex]").forEach(function (x) { x.textContent = " " + x.getAttribute("data-tex") + " "; });
    el.querySelectorAll(BLOCKS).forEach(function (x) { x.append("\n"); });
    el.querySelectorAll("br").forEach(function (x) { x.replaceWith("\n"); });
    return el.textContent.replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
  }
  /* a and b: the first and the last line that is in it */
  function split(text: string) {
    var out: { t: string; a: number; b: number }[] = [], now = "", a = 0, L = text.split("\n"), end = function (b: number) { if (now) out.push({ t: now, a: a, b: b }); now = ""; };
    L.forEach(function (l, i) {
      while (l.length > SIZE) { var at = l.lastIndexOf(" ", SIZE); if (at < SIZE / 2) at = SIZE; end(i - 1); out.push({ t: l.slice(0, at), a: i, b: i }); l = l.slice(at).trim(); }
      if (now && now.length + l.length > SIZE) end(i - 1);
      if (!now) a = i; now += (now ? "\n" : "") + l;
    });
    end(L.length - 1); return out;
  }
  function pieces(src: { kind: string; key: string; title: string; href: string; id: string; at?: string }, text: string, see?: () => Seen) {
    var head = words(src.title);
    return split(text).map(function (x) { var w = words(x.t, true).concat(head, head), tf = new Map(); w.forEach(function (y) { tf.set(y, (tf.get(y) || 0) + 1); }); return { src: src, text: x.t, tf: tf, len: w.length, a: x.a, b: x.b, see: see }; });
  }
  var parse = function (h: string) { return new DOMParser().parseFromString(h, "text/html"); };
  /* docs: what was made of a lesson, as long as it says the same. Its note can't tell: a lesson from the account is there before that is */
  var docs: Record<string, { lesson: string; list: any[] }> = {};
  function loadLessons(): Promise<{ id: string; updated: number; list: any[] }[]> {
    return LessonStore.mine().then(function (L) {
      var had = docs; docs = {};
      return L.map(function (l: { id: string; updated: any; course: string; title: string; lesson: Lesson }) {
        var was = had[l.id as string], v = sum(JSON.stringify(l.lesson)); if (was && was.lesson === v) { docs[l.id as string] = was; return { id: l.id, updated: l.updated, list: was.list }; } var out: string | any[] = [], name = l.course || l.title;
        parse(LessonFormat.render(l.lesson).main).querySelectorAll("section.sub[id]").forEach(function (s) { var t = $("h3", s), n = t ? t.textContent.replace(/\s+/g, " ").trim() : ""; out = out.concat(pieces({ kind: "lesson", key: l.id + s.id, title: name + (n ? ": " + n : ""), href: "/notes?note=" + encodeURIComponent(l.id) + "#" + encodeURIComponent(s.id), id: l.id, at: s.id }, textOf(s)) as unknown as string); });
        docs[l.id as string] = { lesson: v, list: out as unknown as any[] }; return { id: l.id, updated: l.updated, list: out as unknown as any[] };
      });
    }, function () { return []; });
  }
  function passages(n: Pick<Note, "id" | "title">, text: string, see?: () => Seen) { var title = String(n.title || "").trim() || "Untitled"; return pieces({ kind: "note", key: "n" + n.id, id: n.id, title: title, href: "/notes?note=" + encodeURIComponent(n.id) }, text || title, see); }
  /* what can be seen of a spreadsheet or on slides, up to LONG letters, each part on a line of its own. Nothing, when they aren't here or can't be read. at: say where each line is, too */
  var LONG = 1e5, SLOW = 3000;
  function shown(n: Note, x: WorkspaceText, at?: boolean) { var t = ([] as string[]).concat.apply([], x.entries.map(function (e) { return e.parts.map(function (p) { return p.t; }).filter(Boolean); })).join("\n").slice(0, LONG), s: Seen | null = null; return t || x.cover === "full" ? passages(n, t, at ? function () { return s = s || seenIn(x); } : undefined) : []; }
  /* seen: what was made of a note, as long as it is the same one. Of a spreadsheet, of slides and of a lesson only which one it is (n), as their words can change without it */
  var seen: Record<string, { raw: string | null; list: any[]; n: Note | null }> = {};
  function everyNote(fn: (x: { list: any[]; n: Note | null }) => void) {
    var had = seen; seen = {};
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i); if (k!.indexOf("hub-note-") !== 0) continue;
      var raw = localStorage.getItem(k!), was = seen[k!] = had[k!];
      if (!was || was.raw !== raw) {
        was = seen[k!] = { raw: raw, list: [], n: null };
        try { var n = JSON.parse(raw!); if (n && n.id && !n.trashed) { if (/^(sheet|deck|lesson)$/.test(n.kind)) was.n = { id: n.id, title: n.title, kind: n.kind, updated: +n.updated || 0 } as Note; else was.list = passages(n, textOf(parse(String(n.html || "")).body)); } } catch (e) { /* a broken note is left out */ }
      }
      fn(was);
    }
  }
  /* S: what was read of the spreadsheets, by their id. L: and of the lessons. Those that were deleted since don't count, nor a lesson that was changed since */
  function loadNotes(S: Record<string, any[]>, L: Record<string, { updated: number; list: any[] }>, from: WorkspaceFrom | undefined) {
    var out: any[] = []; everyNote(function (x) {
      out = out.concat(x.list); if (!x.n) return; if (x.n.kind === "lesson") { var l = L[x.n.id]; if (l && l.updated === x.n.updated) out = out.concat(l.list); return; } if (!from) return;
      if (x.n.kind === "sheet") out = out.concat(S[x.n.id] || []); else try { out = out.concat(shown(x.n, WorkspaceRead.read(x.n, from) as WorkspaceText, true)); } catch (e) { /* so are broken slides */ }
    }); return out;
  }
  function sheets(fn: (n: Note) => void) { everyNote(function (x) { if (x.n && x.n.kind === "sheet") fn(x.n); }); }
  /* what comes of p, or null when it takes longer than ms, fails, or isn't wanted any more */
  function within<T>(p: Promise<T>, ms: number, sig: AbortSignal) { return new Promise<T | null>(function (ok) { var t = ms < Infinity ? setTimeout(function () { end(null); }, ms) : 0, stop = function () { end(null); }, end = function (x: T | null) { clearTimeout(t); sig.removeEventListener("abort", stop); ok(x); }; if (sig.aborted) return end(null); sig.addEventListener("abort", stop); p.then(end, stop); }); }
  /* every book once, one after the other, those edited last first. It only says which ones could fit. All of them together get three seconds: what isn't read by then is left out */
  function loadBooks(may: (id: string) => boolean, from: WorkspaceFrom | undefined, sig: AbortSignal) {
    var out: Record<string, any[]> = {}, N: Note[] = [], over = false; if (from) sheets(function (n) { if (may(n.id)) N.push(n); });
    return within(N.sort(function (a, b) { return b.updated - a.updated; }).reduce(function (p, n) { return p.then(function () { if (!over) return Promise.resolve(WorkspaceRead.read(n, from!)).then(function (x) { if (!over) out[n.id] = shown(n, x); }).catch(function () { /* left out */ }); }); }, Promise.resolve()), SLOW, sig).then(function () { over = true; return out; });
  }

  /* BM25: rare words count more, long passages count less */
  function rank(list: SearchText[], q: string, before: string) {
    var terms: Record<string, number> = {}, own = words(q); own.forEach(function (w) { terms[w] = 1; });
    words(before || "").forEach(function (w) { if (!terms[w]) terms[w] = 0.35; });
    var keys = Object.keys(terms), avg = list.reduce(function (n, p) { return n + p.len; }, 0) / (list.length || 1), df: Record<string, number> = {};
    keys.forEach(function (w) { df[w] = 0; list.forEach(function (p) { if (p.tf.has(w)) df[w]++; }); });
    var hits: { p: HitsPart; s: number }[] = [];
    list.forEach(function (p) {
      var s = 0, n = 0;
      keys.forEach(function (w) { var f = p.tf.get(w); if (!f) return; n++; s += terms[w] * Math.log(1 + (list.length - df[w] + 0.5) / (df[w] + 0.5)) * f * 2.2 / (f + 1.2 * (0.25 + 0.75 * p.len / avg)); });
      if (s) hits.push({ p: p, s: s * (0.5 + n / keys.length) * (p.src.kind === "note" ? 1.25 : 1) });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    var per: Record<string, any> = {}, out: RankOut[] = [];
    hits.forEach(function (h) { var k = h.p.src.key; if (out.length < TAKE && h.s > hits[0].s * 0.2 && (per[k] = (per[k] || 0) + 1) <= EACH) out.push(h.p); });
    return out;
  }
  /* Finds the passages for a question and hands them to use(), with all there are. go(): is it still wanted? past: the answers before this one.
     Reading takes a moment, and a cell can be hidden in it. So what was read at first only says which spreadsheets fit. Those are then all read again at one moment (SheetStore.still), what fits is chosen
     once more from what can be seen of them now, and use() sends it before anything else can be saved in any of them. When another one fits now, that is done once more with it, twice at most.
     They get six seconds for one question. A spreadsheet that can't be told about by then is left out */
  function search(q: string, before: string, o: MountOptions, go: () => boolean, sig: AbortSignal, past: MState[], use: (src: RankOut[], all: any[]) => unknown): Promise<unknown> {
    var may = function (id: string) { return !o.only || o.only(id); }, S: Record<string, any[]> = {}, L: Record<string, { updated: number; list: any[] }> = {}, end = 0, left = function () { return end - performance.now(); };
    var all = function () { return loadNotes(S, L, o.from).filter(function (p) { return may(p.src.id); }); }, books = function (A: any[], not: string[]) { var on: Record<string, 1> = {}; A.forEach(function (p) { if (S[p.src.id] && not.indexOf(p.src.id) < 0) on[p.src.id] = 1; }); return Object.keys(on); };
    function look(ids: string[], more: number): unknown {
      if (!go()) return; var over = false, out: unknown, next: string[] | null = null;
      var now = function (R: Record<string, unknown>) {
        if (over || !go()) return; over = true; sheets(function (n) { if (ids.indexOf(n.id) < 0) return; var x = R[n.id]; try { S[n.id] = x && left() > 0 ? shown(n, WorkspaceRead.sheet(x), true) : []; } catch (e) { S[n.id] = []; /* damaged */ } });
        var A = all(), src = rank(A, q, before), rest = books(src, ids); if (rest.length && more) { next = ids.concat(rest); return; }
        if (rest.length) { Object.keys(S).forEach(function (id) { if (ids.indexOf(id) < 0) delete S[id]; }); A = all(); src = rank(A, q, before); } try { out = use(src, A); } catch (e) { out = Promise.reject(e); }
      };
      if (!ids.length) { now({}); return out; }
      return within(o.from!.sheets(ids, now, Math.min(SLOW, left() - 500)), left(), sig).then(function () { if (next) return look(next, more - 1); if (!over && go()) { over = true; S = {}; var A = all(); out = use(rank(A, q, before), A); } return out; });
    }
    return within(loadLessons(), Infinity, sig).then(function (x) { (x || []).forEach(function (l) { L[l.id] = l; }); end = performance.now() + SLOW * 2; return loadBooks(may, o.from, sig); }).then(function (x) { S = x; return look(books((rank(all(), q, before) as any[]).concat(([] as any[]).concat.apply([], past.map(function (m) { return Object.keys(m.from || {}).map(function (id) { return { src: { id: id } }; }); }))), []), 2); });
  }

  /* ---------- what goes along with the next question ----------
     An answer can have its words from what was sent for it, and from the answers that went along then, which had theirs from others. So it keeps every one of those places (MState.from), each with a sum of
     what could be seen there and never the words. It goes along only while all of them can still be seen as they were: not when a row was hidden and another one says the same. */
  interface Seen { at: string[]; by: AskPlaces }
  /* how many places are kept, in one thing and in all, before the whole of a thing counts as one place, and from how many things, LIVE of them spreadsheets and slides, which have to be read again each time.
     Over that the oldest answers don't go along, so a conversation of any length stays small */
  var PLACES = 400, ALL = 5000, THINGS = 200, LIVE = 40;
  function sum(s: string) { var h = 2166136261, i = 0; for (; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + "." + i; }
  /* a cell goes by the names of its row and column, so one that says the same isn't taken for it, and a line by its slide and its words: one less of them is a change. at: the place of each line of its text */
  function seenIn(x: WorkspaceText): Seen {
    var at: string[] = [], by: AskPlaces = {}; x.entries.forEach(function (e) { e.parts.forEach(function (p) { if (!p.t) return; var s = p.at || {}, k = "/" + e.key + "/" + (s.col ? (s.row || "") + "/" + s.col : sum(p.t)); at.push(k); by[k] = s.col ? sum((by[k] || "") + p.t) : (+by[k] || 0) + 1; }); });
    return { at: at, by: by };
  }
  /* besides those, each has its title */
  function part(p: any): string { return p.src.at || ""; }
  function placesOf(p: any): string[] { return [part(p)].concat(p.see ? p.see().at.slice(p.a, p.b + 1) : p.text.split("\n").map(function (l: string) { return part(p) + "/" + sum(l); })); }
  /* everything that can be seen of these things now. at: what is in a place of one, and "*" is all of it as one, worked out when it is asked for */
  function sight(ids: Record<string, unknown>, all: any[]) {
    var out: Record<string, AskPlaces> = {}, whole: Record<string, string> = {}, live: Record<string, () => Seen> = {};
    all.forEach(function (p) { var id = p.src.id, k = part(p); if (!ids[id]) return; var o = out[id] = out[id] || {}; o[k] = sum(p.src.title); if (!p.see) placesOf(p).slice(1).forEach(function (x) { o[x] = (+o[x] || 0) + 1; }); else if (!live[id]) { live[id] = p.see; Object.assign(o, p.see().by); } });
    return { live: live, at: function (id: string, k: string) { var o = out[id]; return !o ? undefined : k === "*" ? whole[id] = whole[id] || sum(JSON.stringify(o)) : o[k]; } };
  }
  /* turns: those of past that can go along. from: what the answer can have its words from then */
  function along(past: MState[], src: any[], all: any[]) {
    var ids: Record<string, 1> = {}, each = function (F: Record<string, AskPlaces>, fn: (id: string, k: string) => unknown) { return Object.keys(F).every(function (id) { return Object.keys(F[id]).every(function (k) { return fn(id, k) !== false; }); }); };
    src.forEach(function (p) { ids[p.src.id] = 1; }); past.forEach(function (m) { Object.keys(m.from || {}).forEach(function (id) { ids[id] = 1; }); });
    var now = sight(ids, all), turns = past.filter(function (m) { return !!m.from && each(m.from, function (id, k) { return now.at(id, k) === m.from![id][k]; }); });
    for (;;) {
      var from: Record<string, AskPlaces> = {}, add = function (id: string, k: string) { (from[id] = from[id] || {})[k] = now.at(id, k)!; };
      src.forEach(function (p) { placesOf(p).forEach(function (k) { add(p.src.id, k); }); }); turns.forEach(function (m) { each(m.from!, add); });
      var T = Object.keys(from), most = PLACES, n = 0; do { n = 0; T.forEach(function (id) { var k = Object.keys(from[id]).length; if (k > 1 && ("*" in from[id] || k > most)) { from[id] = { "*": now.at(id, "*")! }; k = 1; } n += k; }); most >>= 1; } while (n > ALL);
      if (!turns.length || (T.length <= THINGS && T.filter(function (id) { return now.live[id]; }).length <= LIVE)) return { turns: turns, from: from }; turns.shift();
    }
  }

  /* ---------- the answer: simple HTML, with [1] as links ---------- */
  var OK: any = { P: 1, UL: 1, OL: 1, LI: 1, STRONG: 1, B: 1, EM: 1, I: 1, CODE: 1, BR: 1 };
  /* num: gives each source one number, in the order they come up */
  function clean(h: string, src: AskAllMSrc[], num?: {  } | null) {
    var t = document.createElement("template"); t.innerHTML = String(h).replace(/^```(?:html)?\s*/i, "").replace(/```\s*$/, "");
    (function walk(n) {
      ([] as ChildNode[]).slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) return cite(c as Text, src, num);
        if (c.nodeType !== 1 || /^(SCRIPT|STYLE|IFRAME|OBJECT|TEMPLATE|SVG|MATH)$/i.test((c as HTMLElement).tagName)) return c.remove();
        walk(c as unknown as DocumentFragment);
        if (!OK[(c as HTMLElement).tagName]) return c.replaceWith.apply(c, ([] as ChildNode[]).slice.call(c.childNodes));
        ([] as Attr[]).slice.call((c as HTMLElement).attributes).forEach(function (a) { (c as HTMLElement).removeAttribute(a.name); });
      });
    })(t.content);
    return t.content;
  }
  function cite(node: Text, src: AskAllMSrc[], num: any) {
    var bits = node.data.split(/(\[\d+(?:\s*,\s*\d+)*\])/); if (bits.length < 2) return;
    var f = document.createDocumentFragment();
    bits.forEach(function (b, i: number) {
      if (i % 2 === 0) return f.append(b);
      var had: Record<string, number> = {}; b.match(/\d+/g)!.forEach(function (n: any) { var s = src[n - 1]; if (!s) return; if (num) { n = num[s.src.key] || (num[s.src.key] = Object.keys(num).length + 1); if (had[n]) return; had[n] = 1; } f.append(link(s.src, n, "aa-c")); });
    });
    node.replaceWith(f);
  }
  function link(s: { kind: string ; href?: any; title?: any }, label: string | number, cls: string) {
    var a = document.createElement("a"); a.className = cls; a.href = s.href; a.textContent = label as string; a.title = s.title;
    return a;
  }
  function used(m: MState) { var on: Record<string, number> = {}; (m.a.match(/\[[\d\s,]+\]/g) || []).forEach(function (x) { x.match(/\d+/g)!.forEach(function (n) { on[n] = 1; }); }); return m.src.map(function (p, i) { return { p: p, n: i + 1 }; }).filter(function (x) { return on[x.n]; }); }

  /* ---------- the box ---------- */
  var css = document.createElement("style");
  css.textContent = ".aa{position:relative;text-align:left;border:1px solid var(--nb,var(--line,#ccc));border-radius:14px;background:var(--pop-bg,var(--bg,#fff));color:var(--ink,#000);font:15.5px/1.6 var(--f-body,system-ui);overflow:hidden}.aa[hidden]{display:none}" +
    ".aa-x{position:absolute;right:8px;top:8px;z-index:1;display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:9px;background:var(--pop-bg,var(--bg,#fff));color:var(--muted,#666);cursor:pointer}.aa-x svg{width:18px;height:18px}.aa-x:hover{background:var(--surface-2,#eee);color:inherit}.aa button:focus-visible,.aa a:focus-visible{outline:2px solid var(--hi,var(--ink,#000));outline-offset:2px}" +
    ".aa-log{position:relative;max-height:min(520px,58vh);overflow-y:auto;overscroll-behavior:contain;padding:16px 20px 8px}" +
    ".aa-q{margin:0 34px 6px 0;font-weight:700;overflow-wrap:anywhere;white-space:pre-wrap}.aa-a+.aa-q{margin-top:14px;padding-top:16px;border-top:1px solid var(--nb,var(--line,#ddd))}" +
    ".aa-a{overflow-wrap:anywhere}.aa-a p{margin:0 0 10px}.aa-a ul,.aa-a ol{margin:0 0 10px;padding-left:22px}.aa-a.err{padding-bottom:10px;color:var(--bad,#c62828)}.aa-a.none,.aa-a.wait{padding-bottom:10px;color:var(--muted,#666)}" +
    ".aa-c{display:inline-grid;place-items:center;min-width:19px;height:19px;margin:0 1px 0 3px;padding:0 5px;border-radius:99px;background:color-mix(in srgb,var(--hi,#0a66c2) 22%,transparent);color:inherit;font-size:11.5px;font-weight:700;line-height:1;text-decoration:none;vertical-align:2px}" +
    ".aa-a .aa-s{display:grid;gap:6px;margin:0 0 10px;padding:0;list-style:none}.aa-s li{display:flex;align-items:center;gap:6px;font-size:14px}.aa-s a:not(.aa-c){color:var(--link,inherit)}.aa-s small{color:var(--muted,#666)}";
  document.head.appendChild(css);

  /* who is signed in. When that is someone else, or nobody, nothing of the first one stays: no words of a note, no question and no answer */
  function whose() { var u = window.StudyHubSync && StudyHubSync.user(); return (u && u.email) || ""; }
  var mine = whose(), boxes: (() => void)[] = []; /* every box there is, until its destroy() */
  function who() { if (whose() === mine) return; mine = whose(); docs = {}; seen = {}; boxes.slice().forEach(function (gone) { gone(); }); }
  new MutationObserver(who).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] }); addEventListener("storage", function (e) { if (e.key === "sync:user") who(); });

  /* o.only(id): which notes to look in. o.from: where the words of spreadsheets and slides are read from; without it they are left out. o.place(): what is open, as the project: an answer for
     another one is given up. o.go(src): opens one of them without leaving the page. o.none: what to say when nothing fits.
     o.state(s): called as it goes: look, read, talk, done, none, bad, or "" once closed. o.pic(src, n): a picture for a source, with its number once there is an answer; with it, what is being read shows while waiting, and an answer can be copied.
     ask(q) again while it's open goes on with what was asked before; close() forgets it, and the box can be asked again. destroy() is for when the box itself goes: nothing of it stays here, what is on its
     way is given up, and it does nothing any more. */
  function mount(at: HTMLElement, o: MountOptions) {
    o = o || {}; at.classList.add("aa"); at.hidden = true;
    at.innerHTML = '<button type="button" class="aa-x" aria-label="Close" title="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div class="aa-log" aria-live="polite"></div>';
    var log = $(".aa-log", at), msgs: MState[] = [], ctrl: AbortController = null!, say = function (x: string) { if (o.state) o.state(x); };
    function paint(m: MState) {
      var e = m.el; e.className = "aa-a" + (m.none ? " none" : m.err ? " err" : !m.a ? " wait" : ""); e.textContent = "";
      if (m.err || !m.a) {
        var S = one(m.src), n = S.length; e.textContent = m.err || (o.pic && n ? "Reading " + (n === 1 ? "one page" : n + " pages") : "Searching") + (o.pic ? "" : "\u2026");
        if (o.pic && !m.err && n) { var r = document.createElement("div"); r.className = "aa-r"; S.forEach(function (s) { r.append(o.pic!(s)); }); e.append(r); } if (o.pic && m.err && !m.none) e.append(tool("Try again", "M20 11a8 8 0 1 0-2.3 6.200M20 4.500V11h-6.500", function () { ask(m.q); }));
        return;
      }
      var num: any = o.pic ? {} : null; e.append(clean(m.a, m.src, num));
      var u = m.busy ? [] : used(m), ul = document.createElement("ul"); ul.className = "aa-s";
      if (o.pic) { /* each source once */
        one(u.map(function (x) { return x.p; })).sort(function (a, b) { return num[a.key] - (num as Record<string, any>)[b.key]; }).forEach(function (s) { var li = document.createElement("li"), a = link(s, "", "aa-p"); a.removeAttribute("title"); a.append(o.pic!(s, (num as Record<string, any>)[s.key]), document.createElement("span")); a.lastChild!.textContent = s.title; li.append(a); ul.append(li); }); if (u.length) e.append(ul);
        if (!m.busy) e.append(tool("Copy", "M9 9h11v11H9zM15 9V4H4v11h5", function (b) { var t = document.createElement("div"); t.append(clean(m.a.replace(/\s*\[[\d\s,]+\]/g, ""), [])); t.style.cssText = "position:fixed;left:-9999px;white-space:pre-wrap"; document.body.append(t); var x = t.innerText.trim(); t.remove(); navigator.clipboard.writeText(x).then(function () { b.classList.add("ok"); b.querySelector("path").setAttribute("d", "M5 12.5l4.5 4.5L19 7"); }, function () {}); }));
        return;
      }
      if (!u.length) return;
      u.forEach(function (x) { var li = document.createElement("li"); li.append(link(x.p.src, x.n, "aa-c"), link(x.p.src, x.p.src.title!, "")); if (x.p.src.kind === "note") li.insertAdjacentHTML("beforeend", "<small>Note</small>"); ul.append(li); });
      e.append(ul);
    }
    function one(L: OneItem[]) { var had: Record<string, number> = {}; return L.map(function (p) { return p.src; }).filter(function (s) { return !had[s.key] && (had[s.key] = 1); }); }
    function tool(name: string, d: string, f: (b: HTMLElement) => void) { var b = document.createElement("button"); b.type = "button"; b.className = "aa-b"; b.setAttribute("aria-label", name); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d.replace(/(\.\d)00/g, "$1") + '"/></svg>'; b.addEventListener("click", function () { f(b); }); return b; }
    function ask(q: string) {
      if (boxes.indexOf(gone) < 0) return; if (ctrl) ctrl.abort(); q = q.slice(0, 600);
      var good = msgs.filter(function (m) { return m.a && !m.err; }), past = good.splice(-3); good.forEach(function (m) { m.from = null; }); var last = past[past.length - 1], me = ctrl = new AbortController();
      var m: MState = { q: q, a: "", src: [], from: null, busy: true, el: document.createElement("div") } as unknown as MState; msgs.push(m); at.hidden = false;
      log.insertAdjacentHTML("beforeend", '<div class="aa-q">' + esc(q) + "</div>"); var head = log.lastChild as HTMLElement; log.append(m.el); paint(m); say("look"); log.scrollTop = head.offsetTop - 14;
      var who = whose(), at0 = o.place ? o.place() : "", go = function () { return !me.signal.aborted && whose() === who && (!o.place || o.place() === at0); }, over = function () { if (me.signal.aborted) return true; if (go()) return false; me.abort(); m.a = ""; m.src = []; m.from = null; return true; };
      search(q, last ? last.q : "", o, go, me.signal, past, function (src, all) {
        m.src = src.map(function (p) { return { src: p.src }; });
        if (src.length) { paint(m); say("read"); } if (!src.length) { m.none = true; m.err = o.none || "Nothing about that in your notes or lessons."; return; }
        var A = along(past, src, all); m.from = A.from;
        return fetch("/api/ask-all", { method: "POST", headers: { "Content-Type": "application/json" }, signal: me.signal, body: JSON.stringify({ ask: q,
          sources: src.map(function (p) { return { kind: p.src.kind, title: p.src.title, text: p.text }; }),
          history: A.turns.map(function (x) { return { q: x.q, a: x.a.replace(/<[^>]*>|\[[\d\s,]+\]/g, " ") }; }) }) }).then(function (r) {
          if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error((j.error && j.error.message) || "The AI couldn't answer right now."); });
          var rd = r.body!.getReader(), dec = new TextDecoder(), buf: string | undefined = "";
          return (function pump() {
            return rd.read().then(function (c): any {
              if (over()) return; buf += c.done ? "" : dec.decode(c.value, { stream: true }); var L = buf!.split("\n"); buf = c.done ? "" : L.pop();
              L.forEach(function (l) { if (l.indexOf("data:") !== 0) return; try { JSON.parse(l.slice(5)).candidates[0].content.parts.forEach(function (p: { text: any }) { m.a += p.text || ""; }); } catch (e) { /* a broken line */ } });
              if (m.a && !m.on) { m.on = true; say("talk"); } paint(m); log.scrollTop = Math.max(log.scrollTop, head.offsetTop - 14); if (!c.done) return pump();
            });
          })();
        }).then(function () { if (!m.a && !over()) throw new Error("The AI couldn't answer right now."); });
      }).then(over).catch(function (e) { if (!me.signal.aborted) m.err = e instanceof TypeError ? "No connection." : e.message; })
        .then(function () { if (boxes.indexOf(gone) < 0) return; if (me.signal.aborted && !m.a) m.err = "Stopped."; m.busy = false; if (ctrl === me) { ctrl = null!; say(m.none ? "none" : m.err ? "bad" : "done"); } paint(m); log.scrollTop = Math.max(log.scrollTop, head.offsetTop - 14); });
    }
    function close() { if (ctrl) ctrl.abort(); ctrl = null!; msgs = []; log.textContent = ""; at.hidden = true; say(""); }
    function gone() { if (at.hidden) return; close(); if (o.closed) o.closed(); }
    function destroy() { var i = boxes.indexOf(gone); if (i < 0) return; boxes.splice(i, 1); close(); at.removeEventListener("click", click); at.replaceChildren(); o = {}; }
    function click(e: Event) {
      if ((e.target as HTMLElement).closest(".aa-x")) { close(); if (o.closed) o.closed(); return; }
      var a = (e.target as HTMLElement).closest("a[href]"); if (!a || !o.go || (e as MouseEvent).metaKey || (e as MouseEvent).ctrlKey || (e as MouseEvent).shiftKey) return;
      var s = null; msgs.forEach(function (m) { m.src.forEach(function (p) { if (p.src.href === a!.getAttribute("href")) s = p.src; }); }); if (s) { e.preventDefault(); o.go(s); }
    }
    boxes.push(gone); at.addEventListener("click", click);
    return { ask: ask, close: close, destroy: destroy };
  }
  window.AskAll = { mount: mount, count: function () { return boxes.length; } };
})();
