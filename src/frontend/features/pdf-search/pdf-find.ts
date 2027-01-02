/* The search in PDFs next to the search of the workspace, for Home (projects/projects.ts) and Studio (notes/app/find-here.ts). Both use this, so that what is found in PDFs is asked for, checked, ordered and thrown away in one place.
     PdfFind.make({ words, project, place }) -> { find(v, show), more, stop, clear, check }
   words is the search of everything else (WorkspaceSearch.make): it is shown in the same moment as without PDFs, and never waits for them. What HubPdfSearch finds comes to it, in the same order of what fits best (WorkspaceSearch.merge).
     one question at a time   a new one, another project or person, and closing the search end the one before, and what it still brings is thrown away. The same words again go on with what there is
     a step, then a rest      the engine answers in pieces. It goes on by itself until there is enough for a screen, and no longer than a moment; the rest is for who asks (more)
     only what is true now    each file is looked up in this browser before its passages are shown, and again when something happens to it. No words of a PDF are kept after the search is closed, and nobody else gets them: not the
                              AI, not an address, not another tab
   Turned off, or where the browser can't, nothing here loads or asks anything. Nothing here uses the network. */
import type { LocalFile } from "@/models/file.ts";
import type { PdfHit, PdfSearchOptions, PdfSearchResponse } from "@/view-models/pdf-search.ts";
import type { WorkspaceFound, WorkspaceHit, WorkspaceIndex, WorkspacePdf } from "@/view-models/workspace-search.ts";

export interface PdfFindOptions {
  /** the search of everything else */
  words: Pick<WorkspaceIndex, "find" | "stop" | "clear">;
  /** the project that is searched, "" for the first one. Left out: all of them */
  project?: () => string;
  /** changes when folders come into what is searched, or leave it: then the same words are looked for again */
  scope?: () => string;
  /** where this file is, as shown, or null when the page doesn't show it here */
  place: (f: LocalFile) => { project: string; where: string } | null;
}
export interface PdfFinder {
  find: WorkspaceIndex["find"];
  /** More pages, or another try: what WorkspacePdf.next says. */
  more: () => void;
  stop: () => void;
  clear: () => void;
  /** The file of a passage, with what is in it, when it is still right to open it: nothing is fetched for it. all: in any project. */
  check: (id: string, v: number, all?: boolean) => Promise<LocalFile | null>;
}
/* what is asked of the engine now. was: what an earlier look at the same words had found, shown until there is as much again or it took a few steps more than then; quiet: nobody has to know that it looks again; late: something changed meanwhile, so it looks once more after this */
interface Look {
  q: string; project: string | undefined; scope: string; who: string; state: WorkspacePdf["state"]; next: WorkspacePdf["next"]; slow: boolean; offline: boolean; quiet: boolean; late: boolean;
  hits: PdfHit[]; keys: Set<string>; was: PdfHit[] | null; cursor?: string; seen: Set<string>; some: boolean; incomplete?: boolean; rev?: string;
  /* rows that are enough, steps and time that are too much, and how often the index changed under it */
  calls: number; most: number; rows: number; since: number; cut: number; stop: AbortController | null; timers: Set<Timer>;
}
type Timer = ReturnType<typeof setTimeout>;

(function () {
  "use strict";
  /* milliseconds. PAUSE: between two letters nothing is asked; SLOW: from then on it says that it is busy; STALL: an answer that takes longer doesn't come, and LOAD for the first one of a page, as the engine may have to be loaded for it; DRAW: between two drawings while more comes in;
     FILES, INDEX: changes that come close together are one; WHY: the reason why PDFs are missing isn't asked for more often, as all files are read for it */
  var PAUSE = 40, SLOW = 400, STALL = 5000, LOAD = 12000, DRAW = 120, FILES = 300, INDEX = 2000, WHY = 10000;
  /* rows of a screen, steps and time that it takes by itself, and how many places one step may bring */
  var ROWS = 12, STEPS = 12, TIME = 1500, FIRST = 20, STEP = 60, FEW = 3;
  var alive = false;
  function engine() { return window.HubPdfSearch && HubPdfSearch.supported ? HubPdfSearch : null; }
  function whole(n: unknown) { return Number.isSafeInteger(n) && (n as number) >= 0; }
  function right(h: PdfHit) { var at = h && h.location; return !!at && typeof h.fileId === "string" && whole(h.fileVersion) && typeof h.excerpt === "string" && whole(at.page) && at.page > 0 && typeof at.sum === "string" && Array.isArray(at.spans) && at.spans.every(function (s) { return whole(s[0]) && whole(s[1]); }); }
  function keyOf(h: PdfHit) { return "pdf/" + h.fileId + "/" + h.fileVersion + "/" + h.location.page + "/" + h.location.spans.join("."); }
  /* from where to where, in place of where and how long */
  function marks(h: PdfHit) { var end = 0, n = h.excerpt.length; return (h.marks || []).filter(function (m) { return whole(m[0]) && whole(m[1]) && m[1] > 0 && m[0] + m[1] <= n; }).sort(function (a, b) { return a[0] - b[0]; }).filter(function (m) { var ok = m[0] >= end; if (ok) end = m[0] + m[1]; return ok; }).map(function (m): [number, number] { return [m[0], m[0] + m[1]]; }); }

  function make(o: PdfFindOptions): PdfFinder {
    var ask: { v: string; show: (r: WorkspaceFound) => void; r: WorkspaceFound | null } | null = null, look: Look | null = null, files = new Map<string, LocalFile>(), doubt = new Set<string>(), off: (() => void)[] = [], drew = 0, cost = 0, drawing: Timer | 0 = 0, due: Timer | 0 = 0, asking: Timer | 0 = 0, checking: Look | null = null, fileEpoch = 0, why = { rev: "", full: false, t: -Infinity };
    // Reuse unchanged rows as more pages arrive. Once a search releases its hits
    // the cache holds neither the passages nor their excerpts alive.
    var rendered = new WeakMap<PdfHit, WorkspaceHit>();
    function project() { return o.project ? o.project() : undefined; }
    function later(L: Look, fn: () => void, ms: number) { var t: Timer = setTimeout(function () { L.timers.delete(t); fn(); }, ms); L.timers.add(t); return t; }
    /* it is over: no clock of it runs on, and no answer of it counts */
    function end() { var L = look; look = null; checking = null; clearTimeout(drawing); drawing = 0; if (!L) return; L.timers.forEach(clearTimeout); L.timers.clear(); if (L.stop) L.stop.abort(); L.stop = null; }

    /* ---------- asking ---------- */
    function begin(v: string, old?: Look | null, quiet?: boolean) {
      var was = old && old.hits.length ? old.hits : null;
      end(); clearTimeout(due); due = 0; var E = engine(), L: Look = look = { q: v, project: project(), scope: o.scope ? o.scope() : "", who: window.HubFiles ? HubFiles.who() : "", state: !E ? "none" : !E.enabled() ? "off" : "busy", next: "", slow: false, offline: false, quiet: !!quiet, late: false, hits: [], keys: new Set(), was: was, seen: new Set(), some: false, calls: 0, most: STEPS + (was ? old!.calls : 0), rows: ROWS, since: performance.now(), cut: 0, stop: null, timers: new Set() };
      if (L.state !== "busy") { L.was = null; return; } later(L, function () { step(L); }, quiet ? 0 : PAUSE); wait(L); verify();
    }
    function wait(L: Look) { later(L, function () { if (L.state === "busy" && !L.quiet) { L.slow = true; put(); } }, SLOW); }
    /* is it still what is wanted? When someone else is here, or another project is open, it begins again for them */
    function mine(L: Look) { if (L !== look || !ask) return false; if (L.who === HubFiles.who() && L.project === project()) return true; files.clear(); begin(ask.v); put(); return false; }
    function cleared(a: string, b: string) { return a.split(".")[0] !== b.split(".")[0]; }
    function step(L: Look) {
      if (!mine(L)) return; var C = L.stop = new AbortController(), x: PdfSearchOptions = { limit: L.calls ? STEP : FIRST, signal: C.signal }, over = false; if (L.project !== undefined) x.projectId = L.project; if (L.cursor) x.cursor = L.cursor; L.calls++;
      var dog = later(L, function () { over = true; C.abort(); if (mine(L)) fail(L); }, alive ? STALL : LOAD), last = function () { if (over || L !== look) return true; over = true; clearTimeout(dog); L.timers.delete(dog); L.stop = null; return !mine(L); };
      HubPdfSearch.search(L.q, x).then(function (r) {
        alive = true; if (over || L !== look || !mine(L)) return; if (r.state !== "ok") { if (last()) return; if (r.state === "unsupported") return fail(L); L.state = r.state === "disabled" ? "off" : "short"; L.hits = []; L.was = null; return put(); }
        var fresh = (r.hits || []).filter(right), ids = fresh.map(function (h) { return h.fileId; }).filter(function (id, i, A) { return A.indexOf(id) === i; });
        // A change can arrive after the worker finished or while metadata is
        // being read. Validate the batch before it can replace any newer rows.
        var epoch = fileEpoch;
        return (ids.length ? HubFiles.shelf(ids) : Promise.resolve([] as LocalFile[])).then(async function (S) {
          if (over || L !== look) return;
          var rev = r.revision ? await HubPdfSearch.getRevision() : "";
          if (over || L !== look) return;
          if (epoch !== fileEpoch || (r.revision && (!rev || cleared(rev, r.revision) || (L.rev && cleared(rev, L.rev))))) {
            throw new DOMException("Search changed", "AbortError");
          }
          if (last()) return;
          if (!S) return fail(L);
          if (rev && rev !== r.revision) L.late = true;
          know(ids, S);
          took(L, r, fresh);
        });
      }).catch(function (e) {
        if (last()) return; if (!e || e.name !== "AbortError") return fail(L);
        /* nobody here stopped it: the index was cleared, or changed while it looked. What it had may be gone */
        L.hits = []; L.was = null; L.keys.clear(); L.seen.clear(); L.cursor = L.rev = undefined; L.quiet = false;
        if (++L.cut > 3) return fail(L); put(); later(L, function () { step(L); }, 100 * L.cut);
      });
    }
    function know(ids: string[], S: LocalFile[]) { ids.forEach(function (id) { files.delete(id); doubt.delete(id); }); S.forEach(function (f) { files.set(f.id, f); }); }
    function good(h: PdfHit) { var f = files.get(h.fileId); return !!f && f.state === "here" && f.v === h.fileVersion; }
    function took(L: Look, r: PdfSearchResponse, fresh: PdfHit[]) {
      fresh.forEach(function (h) { var k = keyOf(h); if (good(h) && !L.keys.has(k)) { L.keys.add(k); L.hits.push(h); } }); L.rev = r.revision || ""; L.some = r.indexedDocuments < r.eligibleDocuments; L.incomplete = !!r.partialDocuments; if (L.was && L.hits.length >= L.was.length) L.was = null;
      var c = r.nextCursor; if (!r.hasMore && !r.partial) return settle(L, ""); /* without a way on, or round in a circle, it ends here: it can begin again */ if (!c || L.seen.has(c)) return settle(L, "again");
      L.seen.add(c); L.cursor = c; if (L.calls >= L.most || (!L.was && (performance.now() - L.since > TIME || rowsOf(L) >= L.rows))) return settle(L, "more"); if (fresh.length) soon(); later(L, function () { step(L); }, 0);
    }
    /* how many rows that makes: three of each PDF, as the rest is folded away at first. So one long book doesn't end the search for the others */
    function rowsOf(L: Look) { var by: Record<string, number> = {}, n = 0; L.hits.forEach(function (h) { var k = by[h.fileId] = (by[h.fileId] || 0) + 1; if (k <= FEW) n++; }); return n; }
    function settle(L: Look, next: Look["next"]) { L.state = "ok"; L.next = next; L.was = null; L.quiet = L.slow = false; put(); reason(L); if (L.late) { L.late = false; again(FILES); } }
    function fail(L: Look) { if (L.was && !L.hits.length) L.hits = L.was; if (L.hits.length) return settle(L, "again"); L.state = "failed"; L.next = "again"; L.was = null; L.quiet = L.slow = false; L.offline = navigator.onLine === false; put(); }
    function more() {
      var L = look as Look; if (!L || !ask || !L.next || L.state === "busy" || !mine(L)) return; if (L.next === "again") { begin(L.q, L); return put(); }
      L.state = "busy"; L.next = ""; L.since = performance.now(); L.most = L.calls + STEPS; L.rows = rowsOf(L) + ROWS; wait(L); later(L, function () { step(L); }, 0); put();
    }

    /* ---------- showing ---------- */
    function rows(L: Look): WorkspaceHit[] {
      if (L.project !== project()) return []; var at = new Map<string, ReturnType<PdfFindOptions["place"]>>();
      return (L.was || L.hits).filter(function (h) { if (!good(h) || doubt.has(h.fileId)) return false; if (!at.has(h.fileId)) at.set(h.fileId, o.place(files.get(h.fileId)!)); return !!at.get(h.fileId); }).map(function (h): WorkspaceHit {
        var f = files.get(h.fileId)!, p = at.get(h.fileId)!, s = h.location.spans[0];
        /* the engine's score only says its tier once more, and nothing else here has one there: with it every page would stand before every note */
        var old = rendered.get(h);
        if (old && old.title === f.name && old.updated === f.updated && old.project === p.project && old.where === p.where) return old;
        var row: WorkspaceHit = { id: h.fileId, key: keyOf(h), kind: "pdf", project: p.project, title: f.name || "", where: p.where, inside: "", text: h.excerpt, at: null, quote: null, passage: { v: h.fileVersion, at: h.location, marks: marks(h) }, tier: h.tier === 5 ? 5 : 4, loose: false, score: 0, updated: +f.updated! || 0, n: h.location.page * 1e7 + (s ? Math.min(s[0], 1e7 - 1) : 0) };
        rendered.set(h, row); return row;
      });
    }
    function put() {
      clearTimeout(drawing); drawing = 0; var r = ask && ask.r, L = look; if (!ask || !r || !L) return; var t = performance.now();
      var busy = L.state === "busy" && !L.quiet, hits = WorkspaceSearch.merge(r.hits, rows(L)), p: WorkspacePdf = { state: L.state === "busy" && L.quiet ? "ok" : L.state, next: L.next, part: !L.some ? "" : engine() && HubPdfSearch.paused() ? "paused" : why.full ? "full" : "some" }; if (L.incomplete) p.incomplete = true; if (L.slow && busy) p.slow = true; if (L.offline) p.offline = true;
      ask.show({ q: r.q, hits: hits, done: r.done && !busy, read: r.done, sure: r.done && (!busy || !!L.slow || (!!hits[0] && hits[0].tier < 4)), cover: { preview: r.cover.preview, failed: r.cover.failed }, pdf: p });
      drew = performance.now(); cost = drew - t;
    }
    /* while more comes in there is no need to draw every bit of it. A long list on a slow computer takes its time: then the page has four times as long for everything else */
    function soon() { if (drawing) return; var ms = drew + Math.max(DRAW, cost * 4) - performance.now(), L = look!; if (ms <= 0 || !L.hits.length) put(); else drawing = later(L, put, ms); }
    /* some PDFs aren't in the index. That there is no more room is known for all of them together only, and no number of it is shown */
    function reason(L: Look) { if (L !== look || !L.some || why.rev === L.rev) return; var ms = why.t + WHY - performance.now(); if (ms > 0) { later(L, function () { reason(L); }, ms); return; } why.t = performance.now(); why.rev = L.rev || ""; HubPdfSearch.getIndexCoverage().then(function (c) { var full = c.state === "storage-full"; if (full === why.full) return; why.full = full; if (look && look.some) put(); }, function () { /* then it only says that some are missing */ }); }

    /* ---------- something changed ---------- */
    /* the same words once more. What is there stays until then, when it is still good */
    function again(ms: number) { var L = look; if (!L || due) return; if (L.state === "busy") { L.late = true; return; } due = setTimeout(function () { due = 0; var M = look; if (!M || !ask || !mine(M)) return; if (M.state === "busy") { M.late = true; return; } if (M.state !== "ok") return; begin(ask.v, M, true); var N = look as Look | null; if (N) { N.next = M.next; N.some = M.some; N.incomplete = M.incomplete; N.rev = M.rev; } }, ms); }
    // Invalidate immediately. A second notification supersedes every outstanding
    // snapshot, including a read started by a previous notification for the same ID.
    function heard(id: string) {
      var L = look;
      if (!L || !ask || !/^(busy|ok|failed)$/.test(L.state)) return;
      fileEpoch++;
      var hide = id ? files.has(id) && !doubt.has(id) : files.size > 0;
      if (id) doubt.add(id);
      else { files.forEach(function (_f, k) { doubt.add(k); }); again(FILES); }
      if (hide) put();
      verify();
    }
    function verify() {
      var L = look;
      if (!L || !doubt.size || checking) return;
      checking = L;
      var epoch = fileEpoch, ids = Array.from(doubt), had = ids.some(function (id) { return files.has(id); });
      HubFiles.shelf(ids).catch(function () { return null; }).then(function (S) {
        if (L !== look || checking !== L || !ask) return;
        checking = null;
        if (epoch !== fileEpoch) return verify();
        if (!S) return;
        know(ids, S);
        if (had) put();
        if (had || S.some(function (f) { return /\.pdf$/i.test(f.name || "") || f.type === "application/pdf"; })) again(FILES);
      });
    }
    /* the index, or the switch: this comes with every page that is read, so it only asks whether an answer could be another one now */
    function told(event?: "clear") {
      var L = look, E = engine(); if (!L || !ask || !E) return; if (!E.enabled()) { if (L.state === "off") return; files.clear(); begin(ask.v); return put(); } if (L.state === "off" || event === "clear") { begin(ask.v); return put(); }
      if (asking) return; asking = setTimeout(function () {
        asking = 0; var M = look; if (!M || !ask) return; HubPdfSearch.getRevision().then(function (rev) {
          var N = look; if (!N || N !== M || !ask || !rev) return; if (N.rev === undefined || rev === N.rev) { if (N.state === "ok" && N.some) put(); return; }
          if (cleared(rev, N.rev)) { begin(ask.v); return put(); } /* something was cleared: nothing of it may stay */ if (N.state === "failed") return; again(Math.max(FILES, N.since + INDEX - performance.now()));
        }, function () { /* the next search says what is wrong */ });
      }, FILES);
    }
    function listen() {
      if (off.length || !engine()) return; var on = function (t: string, f: (e: any) => void) { addEventListener(t, f); off.push(function () { removeEventListener(t, f); }); }; off.push(HubPdfSearch.subscribe(told), HubFiles.heard(heard));
      on("storage", function (e: StorageEvent) { if (e.key === "sync:pdf-search") told(); }); on("pagehide", end); on("pageshow", function (e: PageTransitionEvent) { if (e.persisted && ask) { begin(ask.v); put(); } });
    }
    function stop() { ask = null; end(); files.clear(); doubt.clear(); [due, asking].forEach(clearTimeout); due = asking = 0; off.forEach(function (f) { f(); }); off = []; o.words.stop(); }
    return {
      find: function (v, show) {
        var me = ask = { v: v, show: show, r: null as WorkspaceFound | null }; listen(); if (!look || look.q !== v || look.state === "off" || look.state === "none" || look.who !== HubFiles.who() || look.project !== project()) { files.clear(); doubt.clear(); begin(v); } else if (o.scope && look.scope !== o.scope()) { look.scope = o.scope(); again(0); }
        o.words.find(v, function (r) { if (ask !== me) return; me.r = r; put(); });
      },
      more: more, stop: stop, clear: function () { stop(); why = { rev: "", full: false, t: -Infinity }; o.words.clear(); },
      check: function (id, v, all) {
        var E = engine(), who = window.HubFiles ? HubFiles.who() : "", p = project(), t: Timer; if (!E || !E.enabled()) return Promise.resolve(null);
        // This check also runs after the dialog has closed. Watch for a change
        // spanning the two databases, and release both listeners on timeout.
        var changed = false;
        var offFile = HubFiles.heard(function (file) { if (!file || file === id) changed = true; });
        var offIndex = E.subscribe(function (event) { if (event === "clear" || !E!.enabled()) changed = true; });
        var read = HubFiles.peek(id).then(async function (f) {
          if (!f || f.state !== "here" || f.v !== v || !f.blob || changed) return null;
          var s = await E!.getDocumentStatus(id);
          if (s.state !== "indexed" && s.state !== "partial") return null;
          return !changed && E!.enabled() && HubFiles.who() === who && project() === p && (all || o.place(f)) ? f : null;
        });
        var timeout = new Promise<null>(function (ok) { t = setTimeout(function () { ok(null); }, STALL / 2); });
        return Promise.race([read, timeout]).catch(function () { return null; }).finally(function () { clearTimeout(t); offFile(); offIndex(); });
      }
    };
  }
  window.PdfFind = { make: make };
})();
