/* The spreadsheets of this device. Every change is there at once and goes to the account behind /api/sheets a moment later; made offline, it goes when
   there is internet again. It works like task-store.ts, for something that can be much bigger: only what changed is sent and fetched, and the copy in
   this browser (IndexedDB "hub-sheets") is written once things are quiet for a moment. How it was before is kept here too, now and then (versions).
   SheetStore.open({ id } or { share }) -> a book: recs, edit, own, set, pull, flush, close; on(what, ids) with what: recs, state, gone */
import type { FileMeta } from "@/models/file.ts";
import type { BoardRef } from "@/models/record.ts";
import type { SheetRecord, SheetRecords } from "@/view-models/sheet.ts";
(function () {
  "use strict";
  var dbp: Promise<unknown> = null!, open: any = {}, BUSY = "hub-sheet:", T = {} as SheetStoreApi, signed = function () { return !!(window.StudyHubSync && StudyHubSync.user()); }, copy = function (x: Record<string, any>) { return JSON.parse(JSON.stringify(x)); };
  function db() {
    return dbp = dbp || new Promise(function (ok, no) {
      var r = indexedDB.open("hub-sheets", 1); r.onupgradeneeded = function () { r.result.createObjectStore("books", { keyPath: "id" }); r.result.createObjectStore("was", { keyPath: ["id", "t"] }); };
      r.onsuccess = function () { r.result.onversionchange = function () { r.result.close(); dbp = null!; far.clear(); }; ok(r.result); }; r.onerror = function () { dbp = null!; no(r.error); };
    });
  }
  function tx(mode: string, fn: (s: IDBObjectStore) => void, store?: string) { store = store || "books"; return db().then(function (d: any) { return new Promise(function (ok, no) { var t = d.transaction(store, mode), out: any = fn(t.objectStore(store)); t.oncomplete = function () { ok(out && "result" in out ? out.result : out); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }

  /* b into a: the ids and fields that are different now */
  function merge(a: any, b: Record<string, SheetRecord>, own?: boolean) {
    var hit: Record<string, Record<string, unknown>> = {};
    Object.keys(b || {}).forEach(function (id) {
      var n = b[id], r = a[id] || { k: n.k, f: {}, s: {} };
      Object.keys(n.f).forEach(function (k) { var t = n.s[k] || 0, was = r.s[k] || 0; if (t < was) return; var v = n.f[k], o = r.f[k], same = v === o || (v && typeof v === "object" && JSON.stringify(v) === JSON.stringify(o)); if (t === was && !own && o !== undefined && !(JSON.stringify(v) > JSON.stringify(o))) return; if (!same) (hit[id] = hit[id] || {})[k] = v; r.f[k] = v; r.s[k] = t; });
      a[id] = r;
    });
    return hit;
  }
  /* A reply acknowledges only the fields in that request. Another tab may already
     have replaced one of them, even at the same timestamp. */
  function acknowledge(queue: SheetRecords, sent: SheetRecords) {
    for (const id of Object.keys(sent)) {
      const r = queue[id], done = sent[id];
      if (!r) continue;
      for (const k of Object.keys(done.f)) {
        if (r.s[k] > done.s[k] || (r.s[k] === done.s[k] && JSON.stringify(r.f[k]) !== JSON.stringify(done.f[k]))) continue;
        delete r.s[k]; delete r.f[k];
      }
      if (!Object.keys(r.f).length) delete queue[id];
    }
  }
  function changed(id: string) { dispatchEvent(new CustomEvent("hub-sheet-revision", { detail: id })); }
  /* Workbook keys are strings. A separate [id] key in the same store holds the
     highest revision announced by the account. Updating this small record never
     copies a workbook. Read both in the same transaction before using any cells. */
  const far = new Map<string, number>(), REV = "sync:sheet-rev:", NOTICE = "sync:sheet-change";
  let tabs: BroadcastChannel | undefined;
  function received(id: string, rev?: number) {
    if (T.quiet || typeof id !== "string") return;
    if (rev && Number.isSafeInteger(rev)) far.set(id, Math.max(far.get(id) || 0, rev));
    else if (rev === 0) far.delete(id);
    changed(id);
  }
  try {
    tabs = new BroadcastChannel("hub-sheets");
    tabs.onmessage = e => received(e.data?.id, e.data?.rev);
  } catch (e) { /* Storage events and focus still refresh the list. */ }
  function announce(id: string, rev?: number) {
    if (tabs) tabs.postMessage({ id, rev });
    else try {
      localStorage.setItem(NOTICE, JSON.stringify({ id, rev }));
      localStorage.removeItem(NOTICE);
    } catch (e) { /* Without either channel other tabs refresh on focus. */ }
    changed(id);
  }
  /* A navigation can interrupt a pending IndexedDB transaction. Keep a temporary
     local-only marker until commit. Lack of localStorage space doesn't block IDB. */
  function pending(id: string) {
    try { return Number(localStorage.getItem(REV + id)) || 0; } catch (e) { return 0; }
  }
  function remember(id: string, rev: number) {
    if (T.quiet || !Number.isSafeInteger(rev) || rev <= (far.get(id) || 0)) return;
    far.set(id, rev);
    try { if (pending(id) < rev) localStorage.setItem(REV + id, String(rev)); } catch (e) {}
    tx("readwrite", function (s) {
      const g = s.get([id]);
      g.onsuccess = function () {
        if (!T.quiet && (g.result?.rev || 0) < rev) s.put({ id: [id], rev });
      };
    }).then(function () {
      try { if (pending(id) === rev) localStorage.removeItem(REV + id); } catch (e) {}
    }).catch(function () { /* The synchronous marker still protects subsequent reads. */ });
    announce(id, rev);
  }
  addEventListener("storage", function (e) {
    if (!e.key || e.key === "sync:user") far.clear();
    if (e.key === NOTICE && e.newValue) try {
      const m = JSON.parse(e.newValue);
      received(m.id, m.rev);
    } catch (err) { /* Invalid notice */ }
  });
  T.fresh = function () { return window.SheetCore ? SheetCore.fresh() : {}; };
  function bring(n: string) { return new Promise(function (ok, no) { var s = document.createElement("script"); s.async = false; s.src = "/features/sheet/" + n + ".js"; s.onload = ok; s.onerror = function () { s.remove(); no(new Error(n)); }; document.head.appendChild(s); }); }
  /** Only what works out the cells, without the page for them: for the search. */
  var half: Promise<unknown[]> = null!; T.core = function () { return half = half || Promise.all(["sheet-core", "sheet-fns"].map(bring)).catch(function (e) { half = null!; throw e; }); };
  /** What a spreadsheet is shown with, in the order it needs. Brought in when the first one is opened. */
  var got: Promise<unknown[]> = null!; T.page = function () {
    return got = got || Promise.all([new Promise(function (ok, no) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/features/sheet/sheet.css"; l.onload = ok; l.onerror = function () { l.remove(); no(new Error("sheet.css")); }; document.head.appendChild(l); }), T.core()].concat(["sheet-tools", "sheet-panels", "sheet-chart", "sheet-files", "sheet-start", "sheet"].map(bring))).catch(function (e) { got = null!; throw e; });
  };
  /** What a new page of this kind keeps for the list and search: the first cells, as tables. */
  T.html = function (recs) { return new SheetCore.Book(recs).html(); };

  interface Book extends SheetBookApi {}
  class Book { constructor(ref: BoardRef) {
    var B = this, mine = !ref.share, api = "/api/sheets?" + (mine ? "id=" + encodeURIComponent(ref.id!) : "share=" + encodeURIComponent(ref.share!)), pend: Record<string, any> = {}, t: number | NodeJS.Timeout = 0, busy = false, shut = false, wait = 800, slow: NodeJS.Timeout | number = 0, kt: number | NodeJS.Timeout = 0, asked = 0, vers: NodeJS.Timeout | number = 0, late: Record<string, SheetRecord> = {}, going = {}, nth = 0, bye = false, made = false /* on this page, and not saved yet */, key = mine ? ref.id : "/" + ref.share, LAST = "sheet:last:" + ref.id;
    B.id = ref.id; B.recs = {}; B.rev = 0; B.edit = mine; B.own = mine; B.on = null; B.online = !mine || signed(); B.state = "";
    var say = function (what: string, x?: Record<string, Record<string, any>>) { if (B.on && !shut) B.on(what, x); };
    /* as long as something isn't in the database yet, the other tabs can tell (T.still). It is a lock nobody waits for, so it is gone when this page is */
    var free: (() => void) | null = null; B.busy = function () { return !!free; }; B.alone = function () { return made && !B.rev; };
    function hold() { if (free || !navigator.locks) return; var p = new Promise<void>(function (ok) { free = ok; }); navigator.locks.request(BUSY + B.id, { mode: "shared" }, function () { return p; }).catch(function () {}); }
    /* Merge both the workbook and its queue in one transaction, including on pagehide.
       Only this tab's new edits are added. Its copy of pend can be older than a
       successful upload in another tab. Keep in-flight edits durable until the reply. */
    var acknowledged: SheetRecords = {}, fullDownload = false, incomplete = false;
    function keepNow() {
      clearTimeout(kt); kt = 0; asked = 0; if (!mine || T.quiet) return Promise.resolve();
      const edits = late, done = acknowledged, n = ++nth;
      merge(going, edits, true); late = {}; acknowledged = {};
      let hit: Record<string, Record<string, unknown>> = {}, notify = false, partial = false;
      return tx("readwrite", function (s) {
        const g = s.get(B.id!);
        g.onsuccess = function () {
          if (T.quiet) return;
          const r = g.result, queue = r?.pend || {};
          merge(queue, edits);
          acknowledge(queue, done);
          const valid = r && !r.incomplete && sound(r.recs);
          if (valid) {
            hit = merge(B.recs, r.recs);
            B.rev = Math.max(B.rev, r.rev || 0);
          }
          /* A stale editor cannot reconstruct a lost or damaged base. Keep the
             pending fields for sync, but only a new book or a full download can
             establish a base when none is present. */
          partial = !valid && !(made && !r) && !fullDownload;
          notify = partial !== incomplete || !!r?.incomplete !== partial || (r?.rev || 0) < B.rev || Object.keys(edits).length > 0;
          if (partial) {
            if (r || Object.keys(queue).length) s.put({ id: B.id, incomplete: true, recs: r?.recs || {}, rev: 0, pend: queue, t: Date.now() });
          } else {
            if (!valid && fullDownload) hit = merge(B.recs, queue);
            s.put({ id: B.id, recs: B.recs, rev: B.rev, pend: queue, t: Date.now() });
          }
        };
      }).then(function () {
        made = fullDownload = false; incomplete = partial;
        if (n === nth) {
          going = {};
          try { if (receipt && localStorage.getItem(LAST) === receipt) localStorage.removeItem(LAST); } catch (e) {}
          receipt = null;
          if (free && !kt) { free(); free = null; }
        }
        if (notify && !T.quiet) announce(B.id!);
        if (Object.keys(hit).length) say("recs", hit);
      }, function () {
        merge(late, edits); merge(acknowledged, done);
      });
    }
    /* a page that closes doesn't wait for the database: what isn't in there yet is left where it is kept at once, and picked up by the next page */
    var receipt: string | null = null;
    function leaveNote() {
      if (!mine || T.quiet) return;
      merge(going, late, true);
      if (!Object.keys(going).length) return;
      try {
        const o = JSON.parse(localStorage.getItem(LAST) || "{}");
        merge(o, going);
        localStorage.setItem(LAST, JSON.stringify(o));
        receipt = JSON.stringify(going);
      } catch (e) { /* keepNow still checks the database when localStorage is full */ }
    }
    function pickUp() { var o = null; try { receipt = localStorage.getItem(LAST); o = JSON.parse(receipt!); } catch (e) {} if (!o || typeof o !== "object") return; merge(B.recs, copy(o)); merge(pend, copy(o)); merge(late, o); keep(); }
    function keep() { if (!mine) return; hold(); var big = Object.keys(B.recs).length > 2500; if (!asked) asked = Date.now(); clearTimeout(kt); kt = setTimeout(keepNow, Date.now() - asked > 8000 ? 0 : big ? 2000 : 350); }
    function took(j: { recs: Record<string, SheetRecord>; rev: number; edit: boolean; own: any }) {
      const hit = j.recs ? merge(B.recs, j.recs) : {}, was = B.edit, previous = B.rev;
      if (j.rev !== undefined) B.rev = j.rev;
      if ("edit" in j) { B.edit = j.edit; B.own = j.own; }
      keep();
      /* A pull can be the first notice of a remote hide. Block the old saved
         copy during the delay before this editor writes the new records. */
      if (mine && j.recs && j.rev > previous) remember(B.id!, j.rev);
      if (Object.keys(hit).length) say("recs", hit);
      if (was !== B.edit) say("edit");
    }
    function ask(url: string, o?: { method: string; headers: { "content-type": string }; body: string; keepalive: boolean }) { return fetch(url, Object.assign((({ credentials: "same-origin", cache: "no-store" }) as any), o)).then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw Object.assign(new Error(j.error || "not saved"), { status: r.status }); }); return r.json(); }); }
    var state = function (s: string) { if (B.state !== s) { B.state = s; say("state"); } };
    /* a big change (a file someone opened) goes in parts */
    function part() { var ids = Object.keys(pend), o: Record<string, SheetRecord> = {}, size = 0; for (var i = 0; i < ids.length && size < 9e5 && i < 4000; i++) { size += JSON.stringify(pend[ids[i]]).length; o[ids[i]] = pend[ids[i]]; delete pend[ids[i]]; } return o; }
    function push() {
      clearTimeout(t); t = 0; if (!B.online || busy || (mine && T.quiet) || !Object.keys(pend).length) return Promise.resolve(); busy = true; var sent = part();
      var body = JSON.stringify({ c: window.HubLive ? HubLive.id : "", rev: B.rev, recs: sent });
      return ask(api, { method: "POST", headers: { "content-type": "application/json" }, body: body, keepalive: bye && body.length < 2e4 }).then(function (j) { if (mine) merge(acknowledged, sent); took(j); wait = 800; state(Object.keys(pend).length ? "saving" : ""); return true; }, function (e) {
        var newer = pend; pend = sent; merge(pend, newer, true); if (e.status === 403 || e.status === 404) { pend = {}; state("gone"); say("gone"); return false; } state(e.status === 413 ? "full" : "offline"); wait = Math.min(60000, wait * 2 + 1000); return false;
      }).then(function (ok): any { busy = false; keep(); if (!Object.keys(pend).length) return; if (ok) return push(); t = setTimeout(push, wait); });
    }
    /** Changes fields of a record, or makes one (k says what kind). Whoever asks for it knows what it changed, so on() isn't called. */
    B.set = function (id, k, f: any) {
      if (!B.edit) return; var r = B.recs[id], now = Date.now(), one = { k: r ? r.k : k, f: {}, s: {} }; Object.keys(f).forEach(function (n) { (one.f as Record<string, any>)[n] = f[n]; (one.s as Record<string, any>)[n] = Math.max(now, ((r && r.s[n]) || 0) + 1); });
      if (!r) r = B.recs[id] = { k: k, f: {}, s: {} }; var p = pend[id] || (pend[id] = { k: one.k, f: {}, s: {} }); Object.assign(r.f, one.f); Object.assign(r.s, one.s); Object.assign(p.f, one.f); Object.assign(p.s, one.s); if (mine) { p = late[id] || (late[id] = { k: one.k, f: {}, s: {} }); Object.assign(p.f, one.f); Object.assign(p.s, one.s); }
      keep(); if (!t) { t = setTimeout(push, 450); if (B.online) state("saving"); dispatchEvent(new CustomEvent("hub-wrote", { detail: B.id })); } if (!vers) vers = setTimeout(B.version, 9 * 6e4);
    };
    B.dirty = function () { return busy || Object.keys(pend).length > 0; };
    B.flush = push;
    /* On reconnect another tab may already have closed, leaving changes that
       this editor never saw. Pick them up before asking for server changes. */
    function resumeQueue() {
      if (!mine || busy || T.quiet) return Promise.resolve();
      return tx("readonly", s => s.get(B.id!)).then(function (r: any) {
        if (!r?.pend || busy || T.quiet) return;
        acknowledge(r.pend, acknowledged);
        merge(pend, r.pend);
        const hit = merge(B.recs, r.pend);
        if (Object.keys(hit).length) say("recs", hit);
      }).catch(function () {});
    }
    function pull(reload: boolean) {
      if (!B.online || (mine && T.quiet)) return Promise.resolve();
      return (reload ? resumeQueue().then(push) : push()).then(function () {
        return ask(api + (B.rev ? "&rev=" + B.rev : ""));
      }).then(function (j) { took(j); if (!B.dirty()) state(""); }).catch(function (e) {
        if (e.status === 404 || e.status === 403) { if (!mine) say("gone"); } else state("offline"); throw e;
      });
    }
    B.pull = () => pull(true);
    /* someone changed something: one look for a burst of them */
    B.soon = function () { clearTimeout(slow); slow = setTimeout(function () { B.pull().catch(function () {}); }, 120); };
    /** Keeps how it is now, to go back to: 25 of them, the older ones further apart. */
    B.version = function () {
      clearTimeout(vers); vers = 0; if (!mine) return Promise.resolve(); var now = Date.now();
      return tx("readwrite", function (s) { s.put({ id: B.id, t: now, recs: B.recs }); }, "was").then(function () { return T.versions(B.id); }).then(function (L) { var drop: IDBValidKey[] = []; for (var i = 1; i < L.length - 1; i++) { var age = now - L[i], gap = L[i - 1] - L[i + 1]; if (age > 864e5 ? gap < 864e5 : age > 36e5 ? gap < 36e5 : false) { drop.push(L[i]); L.splice(i--, 1); } } drop = drop.concat(L.splice(25)); if (drop.length) return tx("readwrite", function (s) { drop.forEach(function (x) { s.delete([B.id!, x]); }); }, "was"); }).catch(function () {});
    };
    B.close = function () { if (vers) B.version(); shut = true; clearTimeout(slow); if (open[key!] === B) delete open[key!]; if (kt) keepNow(); return push(); };
    B.leave = function () { leaveNote(); if (kt) keepNow(); bye = true; push(); bye = false; };
    B.start = function (first) {
      var blind = false, here = mine ? tx("readonly", function (s) { return s.get(B.id!); }).catch(function () { blind = true; return null; }) : Promise.resolve(null);
      return here.then(function (r: any) {
        if (r) {
          pend = r.pend || {};
          incomplete = !!r.incomplete || !sound(r.recs);
          if (!incomplete) { B.recs = r.recs; B.rev = r.rev; }
          else { B.recs = copy(pend); r = null; }
        }
        if (!r && first && !incomplete) { made = !blind; B.recs = copy(first); pend = copy(first); late = copy(first); keep(); }
        if (mine) pickUp();
        open[key!] = B;
        if (!B.online) {
          if (incomplete) { delete open[key!]; throw new Error("This spreadsheet needs a complete download"); }
          return B;
        }
        if (r || (first && !incomplete) || !mine) {
          const pulling = pull(false);
          if (!mine) return pulling.then(() => B);
          pulling.catch(function () {}); return B;
        }
        /* Only a complete GET on a clean editor can replace a missing base.
           A delta or the reply to an upload cannot restore it. */
        return ask(api).then(function (j) {
          fullDownload = sound(j.recs);
          if (incomplete && !fullDownload) throw new Error("Incomplete spreadsheet");
          took(j);
          if (B.edit && !B.rev && !Object.keys(B.recs).length) {
            const f = T.fresh(); merge(B.recs, copy(f)); pend = f; merge(late, f); made = !blind;
          }
          if (B.dirty()) push();
          return B;
        }).catch(function (e) { if (open[key!] === B) delete open[key!]; throw e; });
      });
    };
    open[key!] = B;
  } }
  /* the account is known a moment after the page opens, and a guest can sign in: then what is open goes there */
  new MutationObserver(function () { if (signed()) Object.keys(open).forEach(function (id) { var b = open[id]; if (!b.online) { b.online = true; b.pull().catch(function () {}); } }); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] });
  T.open = function (ref: BoardRef, first?: Record<string, SheetRecord> | undefined) { return new Book(ref).start(first!); };
  /** Something changed on the server: { t: "sheet", id, rev, by }. */
  T.heard = function (m: any, me) { if (m.by === me || T.quiet) return; var b = open[m.id]; if (b) b.soon(); remember(m.id, +m.rev); };
  T.versions = function (id) { return tx("readonly", function (s) { return s.getAllKeys(IDBKeyRange.bound([id, 0], [id, 9e15])); }, "was").then(function (L: any) { return L.map(function (k: any[]) { return k[1]; }).reverse(); }); };
  T.version = function (id: IDBValidKey, t: number) { return tx("readonly", function (s) { return s.get([id, t]); }, "was").then(function (r: any) { return r && r.recs; }); };
  /** What was changed offline, in books that aren't open. */
  T.flush = function () { if (!signed() || !window.indexedDB) return; tx("readonly", function (s) { return s.getAll(); }).then(function (A: any) { A.reduce(function (p: Promise<unknown>, r: { id: string | undefined; pend: any }) { return p.then(function () { if (typeof r.id !== "string" || open[r.id] || !Object.keys(r.pend || {}).length) return; return T.open({ id: r.id }).then(function (b: any) { return b.pull().then(b.flush).then(b.close, b.close); }).catch(function () {}); }); }, Promise.resolve()); }).catch(function () {}); };
  function again(recs: Record<string, any>) { var out = copy(recs), now = Date.now(); Object.keys(out).forEach(function (id) { var r = out[id]; r.s = {}; Object.keys(r.f).forEach(function (k) { r.s[k] = now; }); }); return out; }
  /** The same book on a page of its own. */
  T.copy = function (from: string, to: string | undefined) { return T.recs(from).then(function (r) { return T.make(to, r); }); };
  T.make = function (id: string | undefined, recs: Record<string, any>) { return T.open({ id: id }, again(recs)).then(function (b: any) { return b.flush().then(b.close); }); };
  /** Puts back a book from a backup. Later changes win, as always. */
  T.put = function (id: string, recs: any) { return T.open({ id: id }, recs).then(function (b: any) { Object.keys(recs).forEach(function (k) { var o: Record<string, any> = {}; o[k] = recs[k]; var hit = merge(b.recs, copy(o))[k]; if (hit) b.set(k, recs[k].k, hit); }); return b.flush().then(b.close); }); };
  T.recs = function (id: string) { return open[id] ? Promise.resolve(open[id].recs) : tx("readonly", function (s) { return s.get(id); }).then(function (r: any) { return r ? r.recs : T.open({ id: id }).then(function (b: any) { b.close(); return b.recs; }); }); };
  /** The same, but only what this browser has: null when that can't be told, and nothing is fetched. For the search. What a closed page left behind (sheet:last) is in it, and stays there. */
  T.local = function (id) {
    return tx("readonly", s => ({ book: s.get(id), required: s.get([id]) })).then(function (r: any) {
      return now(id, r.book.result, r.required.result);
    });
  };
  function left(id: string, recs: any) { var o = null; try { o = JSON.parse(localStorage.getItem("sheet:last:" + id)!); } catch (e) {} if (o && typeof o === "object") merge(recs, o); return recs; }
  /* is it what a book is made of? */
  function sound(R: any) { var is = function (x: any) { return !!x && typeof x === "object" && !Array.isArray(x); }; return is(R) && Object.keys(R).every(function (k) { return is(R[k]) && is(R[k].f) && is(R[k].s); }) && Object.keys(R).some(function (k) { return R[k].k === "sheet"; }); }
  /* What can be told of a book: what is saved, with what is newer on this page. A book that is open here never counts by itself: it can be from before another tab hid something, and when the saved one has gone,
     can't be read or is damaged, nothing says so any more. Only one that was made on this page, and that nobody else can have yet, is as it is here. r: what is saved of it. null: it can't be told */
  function told(id: string, r: any) { var b = open[id]; if (!r) return b && b.alone() ? b.recs : null; if (r.incomplete || !sound(r.recs)) return null; var R = left(id, r.recs); if (b) merge(R, b.recs); return R; }
  /** These books as they all are at one moment, for the AI: fn gets the records of each by its id, and what it does at once is done before anything else can be saved in one of them, in any tab.
      null: what can be seen of it can't be told. It isn't here, it is damaged or can't be read, another tab has something it didn't save yet (that is waited for, ms at most), or the account has a newer one. */
  T.still = function (ids, fn, ms) {
    return unsaved(ids).then(function (L) {
      if (!L.length || !(ms > 0)) return L; var c = new AbortController(), t = setTimeout(function () { c.abort(); }, ms);
      return Promise.all(L.map(function (id) { return navigator.locks.request(BUSY + id, { signal: c.signal }, function () {}); })).catch(function () {}).then(function () { clearTimeout(t); c.abort(); return unsaved(ids); });
    }).then(function (not) {
      var got: Record<string, any> = {}, required: Record<string, any> = {}, over = false, tell = function () { over = true; var R: Record<string, any> = {}; ids.forEach(function (id) { try { R[id] = not.indexOf(id) < 0 ? now(id, got[id], required[id]) : null; } catch (e) { R[id] = null; /* damaged */ } }); fn(R); };
      return db().then(function (d: any) { return new Promise<void>(function (ok, no) {
        var t = d.transaction("books", "readonly"), s = t.objectStore("books"), n = ids.length * 2, one = function () { if (--n) return; tell(); ok(); }; t.onabort = function () { no(t.error); };
        ids.forEach(function (id) {
          const g = s.get(id), revision = s.get([id]);
          g.onsuccess = function () { got[id] = g.result; one(); };
          revision.onsuccess = function () { required[id] = revision.result; one(); };
          g.onerror = revision.onerror = function (e: Event) { e.preventDefault(); not.push(id); one(); };
        });
      }); }).catch(function (e) { if (over) throw e; not = ids; tell(); /* the database can't be asked: nothing can be told */ });
    });
  };
  function now(id: string, r: any, marker: { rev: number } | undefined) {
    if (T.quiet || (marker && !Number.isSafeInteger(marker.rev))) return null;
    const required = Math.max(marker?.rev || 0, far.get(id) || 0, pending(id));
    return required && !(Number.isSafeInteger(r?.rev) && r.rev >= required) ? null : told(id, r);
  }
  /* which of them have something in another tab that isn't in the database */
  function unsaved(ids: string[]): Promise<string[]> {
    if (!navigator.locks) return Promise.resolve([]);
    return navigator.locks.query().then(function (q) { var n: Record<string, number> = {}; (q.held || []).concat(q.pending || []).forEach(function (l) { if (l.mode === "shared") n[l.name!] = (n[l.name!] || 0) + 1; /* the others only wait for it */ }); return ids.filter(function (id) { return (n[BUSY + id] || 0) > (open[id] && open[id].busy() ? 1 : 0); }); }, function () { return []; });
  }
  /** Someone signed out: nothing of theirs stays in this browser. */
  T.forget = function () { T.quiet = true; far.clear(); try { Object.keys(localStorage).forEach(function (k) { if (k.startsWith("sheet:last:") || k.startsWith(REV)) localStorage.removeItem(k); }); } catch (e) {} };
  T.drop = function (id: string) {
    try { localStorage.removeItem("sheet:last:" + id); localStorage.removeItem(REV + id); } catch (e) {}
    if (!window.indexedDB) return;
    tx("readwrite", function (s) { s.delete(id); s.delete([id]); }).then(function () { far.delete(id); announce(id, 0); }).catch(function () {});
    tx("readwrite", function (s) { s.delete(IDBKeyRange.bound([id, 0], [id, 9e15])); }, "was").catch(function () {});
  };
  addEventListener("online", function () { Object.keys(open).forEach(function (k) { open[k].soon(); }); setTimeout(T.flush, 1500); });
  addEventListener("pagehide", function () { Object.keys(open).forEach(function (k) { open[k].leave(); }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) Object.keys(open).forEach(function (k) { open[k].leave(); }); });
  window.SheetStore = T;
})();
