/* Finds things by their words, for the search on Home (projects/find-all.ts) and the one in Studio (notes/app/find-here.ts): how words are compared, what
   comes first, and the few words shown around what was found. It knows nothing about notes or files: those come from a list, and their words from
   workspace-read.ts. Nothing here leaves the page, and nothing is kept longer than the page is open.
   WorkspaceSearch.make({ list, ok, file }) -> { find(v, show), refresh, stop, clear } */
import type { WorkspaceDoc, WorkspaceEntry, WorkspaceFound, WorkspaceHit, WorkspacePart, WorkspacePlace, WorkspaceQuery, WorkspaceIndex, WorkspaceMore, WorkspacePdf, WorkspaceSource, WorkspaceSpot, WorkspaceText } from "@/view-models/workspace-search.ts";

interface Pack { v: string | number; all: string; start: number[]; parts: WorkspacePart[]; of: number[]; named: boolean[]; first: number[]; entries: WorkspaceEntry[]; cover: "full" | "preview" | "failed"; live: boolean; uses: WorkspaceText["uses"] }
interface Places { t: string; from: number[]; to: number[] }
/* need: what isn't read, or has to be read again; left: what of that isn't being read yet; over: its last result was shown */
interface Search { q: WorkspaceQuery; show: (r: WorkspaceFound) => void; docs: WorkspaceDoc[]; need: Map<string, WorkspaceDoc>; left: WorkspaceDoc[]; hits: Map<string, WorkspaceHit[]>; cover: Map<string, string>; uses: Map<string, WorkspaceText["uses"]>; said: number; over: boolean }
interface Read { v: string | number; live: boolean }

(function () {
  "use strict";
  /* ---------- comparing words ---------- */
  var QUOTES = /[\u2018\u2019\u201b\u02bc\u2032\u00b4\uff07]/g, DOUBLES = /[\u201c\u201d\u201e\u2033]/g, NOTHING = /[\u00ad\u200b\u200c\u200e\u200f\u2060\ufe0e\ufe0f\ufeff]/g;
  /* what is one letter to a reader: with its marks, a Khmer letter with the ones under it, an emoji made of several, a flag */
  var LETTER = /\r\n|(?:\p{RI}\p{RI}|\p{ExtPict}(?:[\p{M}\p{EMod}\u{e0020}-\u{e007f}]|\u200d\p{ExtPict})*|[\u1100-\u115f]+[\u1160-\u11a7]*[\u11a8-\u11ff]*|[^])(?:\u17d2[\u1780-\u17b3]|[\p{M}\p{EMod}\u00ad\u200b-\u200f\u2060\ufeff\uff9e\uff9f\u0e33\u0eb3])*/gu;
  function same(s: string) { return s.replace(QUOTES, "'").replace(DOUBLES, '"').replace(NOTHING, "").normalize("NFKC").toUpperCase().toLowerCase().replace(/\u03c2/g, "\u03c3").normalize("NFKC"); }
  function fold(s: unknown) { var t = String(s == null ? "" : s); return (/^[\x00-\x7f]*$/.test(t) ? t.toLowerCase() : same(t)).replace(/\s+/g, " ").trim(); }
  /** The same, and where every character of it was: from[i] to to[i] in the text as it was written, always whole letters. */
  function places(s: string): Places {
    var t = "", from: number[] = [], to: number[] = [], put = function (x: string, a: number, b: number) { for (var i = 0; i < x.length; i++) { var c = /\s/.test(x[i]) ? " " : x[i]; if (c === " " && (!t || t[t.length - 1] === " ")) continue; t += c; from.push(a); to.push(b); } };
    if (/^[\x00-\x7f]*$/.test(s)) for (var i = 0; i < s.length; i++) put(s[i].toLowerCase(), i, i + 1); else { var at = 0; (s.match(LETTER) || []).forEach(function (x) { put(same(x), at, at + x.length); at += x.length; }); }
    if (t[t.length - 1] === " ") { t = t.slice(0, -1); from.pop(); to.pop(); } return { t: t, from: from, to: to };
  }
  var SMALL = /^(a|an|the|of|to|in|on|at|by|for|and|or|but|is|are|was|were|be|it|its|this|that|these|those|as|with|from|about|than|then|so|if|do|does|did|can|could|should|would|will|have|has|had|i|me|my|we|our|you|your|what|which|who|whom|whose|when|where|why|how|tell|explain|describe|give|show|please|notes?|write|wrote)$/;
  /** What was typed: as a whole, the words that say something, and those without the mark a sentence ends with. */
  function ask(v: string): WorkspaceQuery {
    var t = fold(v), all = t.split(" ").filter(Boolean), once = function (w: string, i: number, L: string[]) { return w && L.indexOf(w) === i; }, big = function (L: string[]) { var B = L.filter(function (w) { return !SMALL.test(w); }); return (B.length ? B : L).filter(once); };
    return { t: t, words: big(all), loose: big(all.map(function (w) { return w.replace(/[?!.,;:]+$/, ""); }).filter(Boolean)) };
  }

  /* ---------- showing it ---------- */
  /* the same few texts are marked again while someone types. No more than 80 of them, and 100,000 letters: the longest cells would take far more room than that */
  var kept = new Map<string, Places>(), held = 0; function forget() { kept.clear(); held = 0; }
  function placed(s: string) { var p = kept.get(s); if (p) return p; p = places(s); if (kept.size >= 80 || held + s.length > 1e5) forget(); if (s.length <= 1e5) { kept.set(s, p); held += s.length; } return p; }
  function every(t: string, w: string) { var out: number[][] = []; if (w) for (var i = t.indexOf(w); i >= 0 && out.length < 200; i = t.indexOf(w, i + w.length)) out.push([i, i + w.length]); return out; }
  /** What to mark in a text: what was typed as a whole, or else each word of it. */
  function marks(s: string, q: WorkspaceQuery) {
    var P = placed(s), L = every(P.t, q.t), by = function (W: string[]) { return ([] as number[][]).concat.apply([], W.filter(function (w) { return w.length > 1 || W.length === 1; }).map(function (w) { return every(P.t, w); })); };
    if (!L.length) L = by(q.words); if (!L.length) L = by(q.loose); var out: [number, number][] = [];
    L.map(function (x): [number, number] { return [P.from[x[0]], P.to[x[1] - 1]]; }).sort(function (a, b) { return a[0] - b[0]; }).forEach(function (x) { var was = out[out.length - 1]; if (was && x[0] <= was[1]) was[1] = Math.max(was[1], x[1]); else out.push(x); });
    return out;
  }
  /** A few words around the first thing marked, cut between letters, and between words where there is a space near. */
  function excerpt(s: string, q: WorkspaceQuery, max?: number, before?: number) {
    max = max || 96; before = before || 28; var M = marks(s, q); if (s.length <= max && (!M.length || M[0][1] <= before * 3)) return { t: s, m: M };
    var P = placed(s), edge = function (i: number, up: boolean) { var lo = 0, hi = P.from.length; while (lo < hi) { var mid = (lo + hi) >> 1; if (P.from[mid] < i) lo = mid + 1; else hi = mid; } return up ? (lo < P.from.length ? P.from[lo] : s.length) : lo ? P.to[lo - 1] <= i ? P.to[lo - 1] : P.from[lo - 1] : 0; };
    var hit = M[0] || [0, 0], room = Math.max(0, max - (hit[1] - hit[0])), a = Math.max(0, Math.min(hit[0] - Math.min(before, room >> 1), s.length - (max >> 1))), b = Math.min(a + max, s.length);
    if (a > 0) { var sp = s.indexOf(" ", a); a = sp >= 0 && sp < hit[0] && sp - a < 15 ? sp + 1 : Math.min(edge(a, true), hit[0]); } if (b < s.length) { var back = s.lastIndexOf(" ", b); b = back >= hit[1] && b - back < 15 ? back : Math.max(edge(b, false), Math.min(hit[1], s.length)); }
    var pre = a > 0 ? "\u2026" : ""; return { t: pre + s.slice(a, b) + (b < s.length ? "\u2026" : ""), m: M.filter(function (m) { return m[1] > a && m[0] < b; }).map(function (m): [number, number] { return [Math.max(m[0], a) - a + pre.length, Math.min(m[1], b) - a + pre.length]; }) };
  }
  /** The same words with less in front of the first ones that are marked, for where there is little room. For an excerpt that was made already, as those of PDFs are: it is only cut, and nothing is looked for in it again. */
  function near(s: string, M: [number, number][], before: number) {
    var hit = M[0]; if (!hit || hit[0] <= before * 2) return { t: s, m: M }; var a = hit[0] - before, sp = s.indexOf(" ", a); if (sp >= 0 && sp < hit[0] && sp - a < 15) a = sp + 1; else a = Math.min(placed(s).from.filter(function (i) { return i >= a; })[0], hit[0]);
    return { t: "\u2026" + s.slice(a), m: M.map(function (m): [number, number] { return [m[0] - a + 1, m[1] - a + 1]; }) };
  }
  /** A short sum of some words, to know them by when they are looked for again. */
  function sum(s: string) { var t = fold(s), h = 2166136261; for (var i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36); }

  /* ---------- what is found, and how well ----------
     0 the title, 1 its start, 2 inside it, 3 a tag someone gave it, then a heading or what it is, 4 the words as typed, 5 every word apart, 6 every word without ? or . at its end, 7 some of them */
  function pack(d: WorkspaceDoc, x: WorkspaceText | null): Pack {
    var p: Pack = { v: d.v, all: "", start: [], parts: [], of: [], named: [], first: [], entries: x ? x.entries : [], cover: x ? x.cover : "failed", live: !!d.live, uses: x ? x.uses : undefined }, out: string[] = [], n = 0, add = function (part: WorkspacePart, e: number, name: boolean) { var t = fold(part.t); if (!t) return; p.start.push(n); p.parts.push(part); p.of.push(e); p.named.push(name); out.push(t); n += t.length + 1; };
    p.entries.forEach(function (e, i) { p.first.push(p.start.length); if (e.name) add({ t: e.name }, i, true); e.parts.forEach(function (y) { add(y, i, false); }); }); p.first.push(p.start.length); p.all = out.join("\n"); return p;
  }
  function match(q: WorkspaceQuery, d: WorkspaceDoc, p: Pack | null): WorkspaceHit[] {
    var out: WorkspaceHit[] = [], best: Record<number, { tier: number; part: number; score?: number }> = {}, title = fold(d.title), tags = " " + fold(d.tags) + " ", about = title + "\n" + fold(d.names || ""), scope = d.scope ? " " + fold(d.scope) : "", labels = (d.labels || []).map(function (l) { return { l: l, t: fold(l) }; }), i, k; if (!q.t) return out;
    /* a tag is typed in full, with its # or without: as a whole, or one of its words next to other words */
    var bare = function (w: string) { return w.replace(/^#+ ?/, ""); }, tagged = function (w: string, part: boolean) { var b = bare(w); return b ? labels.filter(function (x) { return x.t === b || (part && (" " + x.t + " ").indexOf(" " + b + " ") >= 0); }).map(function (x) { return x.l; }) : []; }, whole = labels.length ? tagged(q.t, false) : [], also: string[] = [];
    var at = title.indexOf(q.t), own = at < 0 ? 9 : at ? 2 : title === q.t ? 0 : 1; if (own < 3) whole = []; if (own > 3 && (whole.length || tags.indexOf(" " + q.t + " ") >= 0)) own = 3; if (own < 9) best[0] = { tier: own, part: -1, score: whole.length ? 1 : 0 };
    var all = p ? p.all : "", start = p ? p.start : [], end = function (n: number) { return n + 1 < start.length ? start[n + 1] - 1 : all.length; };
    for (i = all.indexOf(q.t), k = 0; i >= 0; i = k < start.length ? all.indexOf(q.t, start[k]) : -1) {
      while (k + 1 < start.length && start[k + 1] <= i) k++; var e = p!.of[k], tier = p!.named[k] ? i > start[k] ? 2 : end(k) - i === q.t.length ? 0 : 1 : p!.parts[k].k === "head" ? 3 : 4, had = best[e]; if (!had || tier < had.tier) best[e] = { tier: tier, part: k }; else if (had.part < 0) had.part = k; k++;
    }
    /* every word, somewhere in it: in a part of it, or for the thing itself anywhere in it */
    var apart = function (W: string[], tier: number) {
      var rest = scope ? W.filter(function (w) { return scope.indexOf(" " + w) < 0; }) : W; if (rest.length) W = rest; var by: string[] = [], here = W.map(function (w) { if (about.indexOf(w) >= 0 || tags.indexOf(" " + w + " ") >= 0) return true; var T = labels.length ? tagged(w, true) : []; by = by.concat(T); return !!T.length; }); if (!W.length || !W.every(function (w, n) { return here[n] || all.indexOf(w) >= 0; })) return false;
      var next = W.map(function () { return -2; }), any = false; if (p) p.entries.forEach(function (_e, n) {
        var a = p.first[n], z = p.first[n + 1]; if (a === z || (n === 0 && p.entries.length > 1 && best[0])) return; var from = start[a], to = end(z - 1), some = false, seen: Record<number, number> = {}, ok = W.every(function (w, m) { if (next[m] !== -1 && next[m] < from) next[m] = all.indexOf(w, from); if (next[m] >= 0 && next[m] < to) { some = true; var lo = a, hi = z - 1; while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (start[mid] <= next[m]) lo = mid; else hi = mid - 1; } seen[lo] = (seen[lo] || 0) + 1; return true; } return here[m]; });
        if (!ok || !some) return; any = true; if (best[n]) { if (best[n].part < 0) best[n].part = +Object.keys(seen)[0]; return; } best[n] = { tier: tier, part: +Object.keys(seen).sort(function (x, y) { return seen[+y] - seen[+x] || +x - +y; })[0] };
      }); if (!any && !best[0]) best[0] = { tier: tier, part: -1 }; also = by; return true;
    };
    if (!apart(q.words, 5) && !Object.keys(best).length && !apart(q.loose, 6)) {
      var text = " " + about + " " + all.replace(/\n/g, " "), n = q.loose.filter(function (w) { var T = labels.length ? tagged(w, true) : []; also = also.concat(T); return !!T.length || (w.length > 3 || /[^\x00-\x7f]/.test(w)) && (text.indexOf(" " + w) >= 0 || (/[^\x00-\x7f]/.test(w) && text.indexOf(w) >= 0)); }); if (n.length) { var spot = -1; for (i = 0; i < n.length && spot < 0; i++) { var f = all.indexOf(n[i]); if (f >= 0) for (k = 0; k < start.length && start[k] <= f; k++) spot = k; } best[spot < 0 ? 0 : p!.of[spot]] = { tier: 7, part: spot, score: n.length }; }
    }
    var keys = Object.keys(best).map(Number), inner = keys.some(function (x) { return x > 0; }); if (inner && best[0] && best[0].tier > 4) keys = keys.filter(function (x) { return x > 0; }); /* a page of it says more than the whole */
    keys.forEach(function (n) {
      var b = best[n], e = p && p.entries[n], part = p && b.part >= 0 && !p.named[b.part] ? p.parts[b.part] : null, name = e && e.name, top = n === 0 && b.tier < 4 && !(part && part.k === "head" && b.tier === 3 && own > 3);
      out.push({ id: d.id, key: d.id + (e && e.key ? "/" + e.key : ""), kind: part && part.quote ? "quote" : (e && e.kind) || d.kind, project: d.project, title: name || d.title, where: d.where, inside: name ? d.title : top ? "" : (part && part.where) || (e && e.where) || "", text: (b.tier > 4 ? also : n ? [] : whole).filter(function (l, j, L) { return L.indexOf(l) === j; }).map(function (l) { return "#" + l; }).concat(part ? part.t : []).join(" \u00b7 "), at: top ? null : (part && part.at) || (e && e.at) || null, quote: (part && part.quote) || null, tier: b.tier, loose: b.tier > 5, score: b.score || 0, updated: (e && e.updated) || d.updated || 0, n: n });
    });
    return out.sort(order);
  }
  function order(a: WorkspaceHit, b: WorkspaceHit) { return a.tier - b.tier || b.score - a.score || b.updated - a.updated || (a.id < b.id ? -1 : a.id > b.id ? 1 : a.n - b.n); }

  /** Two lists of what was found as one, in order: also when one of them comes later, or bit by bit. */
  function merge(a: WorkspaceHit[], b: WorkspaceHit[]) {
    if (!b.length) return a; var L = a.concat(b), ways = new Set<string>(); if (L.some(function (h) { return h.tier < 7; })) L = L.filter(function (h) { return h.tier < 7; });
    return L.sort(order).filter(function (h) { if (!h.passage) return true; return !ways.has(h.key) && !!ways.add(h.key); });
  }

  /* ---------- the search itself ----------
     What was read stays for the next thing typed. A read belongs to the state its thing had when it began: reading says which one that is now, and what an older one
     brings, or that it failed, is thrown away whenever it ends. A search ends once, when it needs nothing any more */
  function make(src: WorkspaceSource): WorkspaceIndex {
    var packs = new Map<string, Pack>(), reading = new Map<string, Read>(), hot = new Set<string>(), going = 0, size = 0, max = src.keep || 24e6, now: Search | null = null, age = 0, timer: ReturnType<typeof setTimeout> | number = 0, soon: ReturnType<typeof setTimeout> | number = 0;
    function id(d: WorkspaceDoc) { return d.kind + ":" + d.id; }
    function drop(k: string) { var p = packs.get(k); if (p) { size -= p.all.length * 2; packs.delete(k); } }
    function took(d: WorkspaceDoc, x: WorkspaceText | null) { var p = pack(d, x), k = id(d); drop(k); if (size + p.all.length * 2 <= max) { packs.set(k, p); size += p.all.length * 2; } return p; }
    /* was it read with a name that a file doesn't have any more? */
    function old(u: WorkspaceText["uses"]) { return !!u && !!src.file && Object.keys(u).some(function (f) { return src.file!(f) !== u[f]; }); }
    function put(s: Search, d: WorkspaceDoc, p: Pack) { var k = id(d); s.need.delete(k); s.hits.set(k, match(s.q, d, p)); s.cover.set(k, p.cover); s.uses.set(k, p.uses); }
    /* until it is read only its name and tags are known */
    function want(s: Search, d: WorkspaceDoc) { var k = id(d); s.need.set(k, d); s.hits.set(k, match(s.q, d, null)); s.cover.delete(k); s.uses.delete(k); }
    /* what still has to be read, and isn't being read: what is in a database comes last, as that can take longer, and first of those what was on the screen before it changed */
    function line(s: Search) { var at = function (d: WorkspaceDoc) { return d.live ? hot.has(id(d)) ? 1 : 2 : 0; }; s.left = Array.from(s.need.values()).filter(function (d) { return !reading.has(id(d)); }).sort(function (a, b) { return at(a) - at(b); }); }
    function show(s: Search) {
      if (now !== s || s.over) return; var hits: WorkspaceHit[] = [], cover = { preview: 0, failed: 0 }; s.over = !s.need.size; s.said = performance.now(); s.hits.forEach(function (L) { hits = hits.concat(L); });
      if (src.ok) { var may: Record<string, boolean> = {}; hits = hits.filter(function (h) { var k = h.kind + ":" + h.id; return k in may ? may[k] : (may[k] = src.ok!(h.id, h.kind)); }); } if (hits.some(function (h) { return h.tier < 7; })) hits = hits.filter(function (h) { return h.tier < 7; }); hits.sort(order); var ways = new Set<string>(); hits = hits.filter(function (h) { var w = href(h); return !ways.has(w) && !!ways.add(w); }); if (hits[0] && hits[0].tier === 7) hits = hits.slice(0, 5);
      s.cover.forEach(function (c) { if (c === "preview") cover.preview++; else if (c === "failed") cover.failed++; }); s.show({ q: s.q, hits: hits, done: s.over, cover: cover });
    }
    function start(s: Search, d: WorkspaceDoc) {
      var k = id(d), mine = age, me: Read = { v: d.v, live: !!d.live }, r: WorkspaceText | Promise<WorkspaceText>; try { r = d.read!(); } catch (e) { put(s, d, took(d, null)); return; }
      if (!("then" in r)) { put(s, d, took(d, r)); return; }
      reading.set(k, me); going++; r.then(function (x): WorkspaceText | null { return x; }, function () { return null; }).then(function (x) {
        if (age !== mine) return; going--; if (reading.get(k) === me) { reading.delete(k); if (old(x ? x.uses : undefined)) { if (now) line(now); } else { var p = took(d, x), o = now && now.need.get(k); if (o) put(now!, o, p); } } next();
      });
    }
    /* reads what wasn't read yet, a little at a time so that typing never waits for it, and no more than six at once: one that nobody waits for any more counts until it ends */
    function work() {
      timer = 0; var s = now, t = performance.now(); if (!s || s.over) return; while (s.left.length && going < 6 && performance.now() - t < 8) start(s, s.left.shift()!);
      if (!s.need.size) return show(s); if (performance.now() - s.said > 60) show(s); else if (!soon) soon = setTimeout(function () { soon = 0; if (now) show(now); }, 60); /* what is found doesn't wait for the rest */ if (now === s && s.left.length && going < 6) next();
    }
    function next() { if (!timer) timer = setTimeout(work, 0); }
    return {
      find: function (v, fn) {
        var s: Search = now = { q: ask(v), show: fn, docs: [], left: [], need: new Map(), hits: new Map(), cover: new Map(), uses: new Map(), said: 0, over: false }; if (!s.q.t) { show(s); return; } s.docs = src.list(); var here = new Map<string, WorkspaceDoc>();
        s.docs.forEach(function (d) { var k = id(d), p = packs.get(k); here.set(k, d); if (p && p.v === d.v) put(s, d, p); else if (d.read) want(s, d); else s.hits.set(k, match(s.q, d, null)); });
        packs.forEach(function (p, k) { var d = here.get(k); if (!d || d.v !== p.v) drop(k); }); reading.forEach(function (r, k) { var d = here.get(k); if (!d || d.v !== r.v) reading.delete(k); }); line(s); show(s); if (now === s && s.left.length) next();
      },
      refresh: function () {
        var s = now; if (s) { hot.clear(); s.hits.forEach(function (L, k) { if (L.length) hot.add(k); }); } packs.forEach(function (p, k) { if (p.live || p.cover === "failed" || old(p.uses)) drop(k); }); reading.forEach(function (r, k) { if (r.live) reading.delete(k); });
        if (!s || s.over) return; s.docs.forEach(function (d) { var k = id(d); if (d.read && (d.live || s!.cover.get(k) === "failed" || old(s!.uses.get(k)))) want(s!, d); }); line(s); s.said = 0; next();
      },
      stop: function () { now = null; },
      clear: function () { now = null; age++; going = 0; size = 0; packs.clear(); reading.clear(); hot.clear(); clearTimeout(timer); clearTimeout(soon); timer = soon = 0; forget(); },
      size: function () { return size; }
    };
  }

  /* three of each thing at first, so that one long presentation doesn't push the rest away, and every task */
  var FEW = 3, MORE = 24;
  /** What a screen shows of it, in the same order: where more of one thing was left out there is a row that opens it. open: how many more were asked for, by the id of the thing. keep: the one that someone chose: when better ones came in before it, as many more are shown as it needs */
  function some(hits: WorkspaceHit[], open: Record<string, number>, keep?: (h: WorkspaceHit) => boolean): (WorkspaceHit | WorkspaceMore)[] {
    var it = keep && hits.filter(keep)[0]; if (it && it.kind !== "task") { var nth = hits.filter(function (h) { return h.id === it!.id && h.kind !== "task"; }).indexOf(it) + 1; if (nth > FEW + (open[it.id] || 0)) open[it.id] = nth - FEW; }
    var all: Record<string, number> = {}, had: Record<string, number> = {}, out: (WorkspaceHit | WorkspaceMore)[] = [], row = function (h: WorkspaceHit, n: number): WorkspaceMore { return { more: h.id, key: "more/" + h.id, name: n ? "Show " + n + " more match" + (n === 1 ? "" : "es") : "Show fewer matches", title: h.title, project: h.project, n: n, next: n ? h : null }; };
    hits.forEach(function (h) { if (h.kind !== "task") all[h.id] = (all[h.id] || 0) + 1; });
    hits.forEach(function (h) { if (h.kind === "task") { out.push(h); return; } var n = had[h.id] = (had[h.id] || 0) + 1, may = FEW + (open[h.id] || 0); if (n <= may) out.push(h); else if (n === may + 1) out.push(row(h, Math.min(MORE, all[h.id] - may))); if (n === all[h.id] && n <= may && n > FEW) out.push(row(h, 0)); });
    return out;
  }

  /* ---------- what is said about it, the same on both screens ---------- */
  var NAME: Record<string, string> = { note: "Note", lesson: "Lesson", tasks: "Tasks", task: "Task", sheet: "Spreadsheet", slides: "Slides", slide: "Slide", canvas: "Canvas", quote: "Highlight", file: "File", pdf: "PDF", folder: "Folder", project: "Project", group: "Folder" };
  function what(h: Pick<WorkspaceHit, "kind" | "inside" | "quote" | "passage">) { var n = NAME[h.kind], i = h.quote ? h.quote.name + ", p. " + h.quote.page : h.passage ? "p. " + h.passage.at.page : h.inside; return !i || i === n ? n : h.kind === "task" ? n + " in " + i : h.kind === "slide" ? i : n + " \u00b7 " + i; }
  /** How many there are, and what someone should know about that. first: nothing was searched yet since the page opened */
  function say(r: Pick<WorkspaceFound, "hits" | "cover"> & { done?: boolean; read?: boolean; pdf?: WorkspaceFound["pdf"] }, first?: boolean) {
    var p = r.pdf; if (r.done === false) return { count: "", note: !p || !r.read ? "Searching\u2026" : p.slow ? "Searching PDFs\u2026" : "" };
    var n = r.hits.length, more = !!p && p.next === "more", bad = !!p && p.state === "failed", part = r.cover.preview ? "Some items are only available as previews." : r.cover.failed ? "Some items couldn\u2019t be read." : "";
    return { count: n ? n + (n === 1 ? " result" : " results") + (more ? " so far." : ".") : "", note: [n ? "" : more ? "Nothing found so far." : part || bad ? "No matches found." : p && p.state === "ok" ? "No matches in saved workspace text or indexed PDFs." : "No matches in saved workspace text.", n && r.hits[0].tier === 7 ? "Nothing has all of these words." : "", part, p ? inPdfs(p, n) : "", p?.incomplete ? "Some PDF text or pages couldn’t be indexed." : "", first ? about(p) : ""].filter(Boolean).join(" ") };
  }
  /* what was left out of PDFs, or couldn't be done: one thing, and what helps */
  function inPdfs(p: WorkspacePdf, n: number) {
    if (p.state === "failed") return p.offline ? "PDFs couldn\u2019t be searched: you\u2019re offline, and a part of it was never loaded here." : "PDFs couldn\u2019t be searched right now."; if (p.state === "short") return "To search inside PDFs, type 3 characters or more.";
    if (p.next === "again") return "Not all pages of PDFs were searched."; if (p.next === "more" && n) return "More pages of PDFs can be searched."; if (p.next === "more") return "There are more pages of PDFs to search.";
    return p.part === "paused" ? "Some PDFs aren\u2019t indexed: indexing is paused in Settings." : p.part === "full" ? "Some PDFs aren\u2019t indexed: the index is full. See PDF search in Settings." : p.part ? "Some PDFs aren\u2019t indexed. See PDF search in Settings." : "";
  }
  /* what is looked through at all, said once */
  function about(p?: WorkspacePdf) { return !p ? "Search covers saved highlights and file names, not what is inside files." : p.state === "off" ? "Search covers saved highlights and file names. To search inside PDFs, turn on PDF search in Settings." : p.state === "none" ? "Search covers saved highlights and file names. This browser can\u2019t search inside PDFs." : "Text inside files is only searched in indexed PDFs."; }
  /** Puts a text in an element with the found words marked, as text and nothing else. */
  function paint(e: Element, t: string, m: [number, number][]) { var at = 0; e.replaceChildren(); m.forEach(function (x) { if (x[0] > at) e.append(t.slice(at, x[0])); var k = document.createElement("mark"); k.textContent = t.slice(x[0], x[1]); e.appendChild(k); at = x[1]; }); if (at < t.length) e.append(t.slice(at)); }

  /* ---------- the way there ---------- */
  var SPOTS: [string, (keyof WorkspaceSpot)[]][] = [["block", ["block", "sum"]], ["item", ["board", "item"]], ["board", ["board"]], ["slide", ["slide"]], ["cell", ["sheet", "row", "col"]], ["sheet", ["sheet"]], ["folder", ["folder" as keyof WorkspaceSpot]]];
  function hash(at: WorkspaceSpot) { for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i][1].every(function (k) { return at[k] !== undefined; })) return "#at=" + [SPOTS[i][0]].concat(SPOTS[i][1].map(function (k) { return encodeURIComponent(String(at[k])); })).join("."); return ""; }
  /** The address of something found. It says which and where with ids and numbers; no words of it, and nothing that was typed. */
  function href(h: Pick<WorkspaceHit, "id" | "kind" | "at" | "project" | "passage">) {
    var e = encodeURIComponent, to = "notes?note=" + e(h.id), at = h.at; if (h.passage) return "notes?file=" + e(h.id) + pdfHash(h.passage); if (h.kind === "file") return "notes?file=" + e(h.id); if (h.kind === "group") return "#f=" + h.id; if (h.kind === "project") return "notes?project=" + e(h.id || "home"); if (h.kind === "folder") return "notes?project=" + e(h.project || "home") + "#at=folder." + e(h.id);
    return !at ? to : at.task ? to + "&task=" + e(at.task) : at.section ? to + "#" + e(at.section) : to + hash(at);
  }
  /** What such an address points at, or null when it isn't one. */
  function spot(s: string): (WorkspaceSpot & { folder?: string }) | null {
    var m = /^#at=([a-z]+)\.([\w%.-]+)$/.exec(s || ""), is = m && SPOTS.filter(function (x) { return x[0] === m![1]; })[0], v: string[]; if (!is) return null; try { v = m![2].split(".").map(decodeURIComponent); } catch (e) { return null; }
    if (v.length !== is[1].length || !v.every(function (x) { return /^[\w-]{1,60}$/.test(x); })) return null; var out: Record<string, string | number> = {}; is[1].forEach(function (k, i) { out[k] = v[i]; }); if (is[0] === "block") { if (!/^\d{1,6}$/.test(v[0])) return null; out.block = +v[0]; } return out as WorkspaceSpot;
  }
  /* a passage: #pdf=<version>.<page>.<sum>.<from>-<length>. ... It is only on its way from Home to Studio, which takes it out of the address (notes/app/start.ts) */
  var PLACE = /^#pdf=(\d{1,16})\.(\d{1,5})\.([0-9a-z]{1,8})((?:\.\d{1,7}-\d{1,5})*)$/, SPANS = 400;
  function pdfHash(p: WorkspacePlace) { return "#pdf=" + [p.v, p.at.page, p.at.sum].concat(p.at.spans.length > SPANS ? [] /* then it is only the page */ : p.at.spans.map(function (s) { return s[0] + "-" + s[1]; }) as any[]).join("."); }
  /** The passage that such an address points at, or null when it isn't one. Anyone can write an address: only numbers that can be right come back, and the words there are compared before anything is marked. */
  function passage(s: string): WorkspacePlace | null {
    var m = s && s.length < 9000 ? PLACE.exec(s) : null; if (!m) return null; var v = +m[1], page = +m[2], L = m[4] ? m[4].slice(1).split(".").map(function (x): [number, number] { var a = x.split("-"); return [+a[0], +a[1]]; }) : [];
    return Number.isSafeInteger(v) && v > 0 && page > 0 && L.length <= SPANS && L.every(function (x) { return x[0] < 2e6 && x[1] > 0 && x[1] <= 5000; }) ? { v: v, at: { page: page, spans: L, sum: m[3] } } : null;
  }
  window.WorkspaceSearch = { fold: fold, places: places, ask: ask, marks: marks, excerpt: excerpt, near: near, sum: sum, make: make, merge: merge, some: some, what: what, say: say, paint: paint, href: href, spot: spot, passage: passage };
})();
