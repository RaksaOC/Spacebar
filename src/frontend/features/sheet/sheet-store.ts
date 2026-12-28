/* The spreadsheets of this device. Every change is there at once and goes to the account behind /api/sheets a moment later; made offline, it goes when
   there is internet again. It works like task-store.ts, for something that can be much bigger: only what changed is sent and fetched, and the copy in
   this browser (IndexedDB "hub-sheets") is written once things are quiet for a moment. How it was before is kept here too, now and then (versions).
   SheetStore.open({ id } or { share }) -> a book: recs, edit, own, set, pull, flush, close; on(what, ids) with what: recs, state, gone */
import type { FileMeta } from "@/models/file.ts";
import type { BoardRef } from "@/models/record.ts";
import type { SheetRecord } from "@/view-models/sheet.ts";
(function () {
  "use strict";
  var dbp: Promise<unknown> = null!, open: any = {}, T = {} as SheetStoreApi, signed = function () { return !!(window.StudyHubSync && StudyHubSync.user()); }, copy = function (x: Record<string, any>) { return JSON.parse(JSON.stringify(x)); };
  function db() {
    return dbp = dbp || new Promise(function (ok, no) {
      var r = indexedDB.open("hub-sheets", 1); r.onupgradeneeded = function () { r.result.createObjectStore("books", { keyPath: "id" }); r.result.createObjectStore("was", { keyPath: ["id", "t"] }); };
      r.onsuccess = function () { r.result.onversionchange = function () { r.result.close(); dbp = null!; }; ok(r.result); }; r.onerror = function () { dbp = null!; no(r.error); };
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
  T.fresh = function () { return window.SheetCore ? SheetCore.fresh() : {}; };
  /** What a spreadsheet is shown with, in the order it needs. Brought in when the first one is opened. */
  var got: Promise<unknown[]> = null!; T.page = function () {
    return got = got || Promise.all([new Promise(function (ok, no) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/features/sheet/sheet.css"; l.onload = ok; l.onerror = function () { l.remove(); no(new Error("sheet.css")); }; document.head.appendChild(l); })].concat(["core", "fns", "tools", "panels", "chart", "files", "start"].map(function (n) { return "sheet-" + n; }).concat("sheet").map(function (n) {
      return new Promise(function (ok, no) { var s = document.createElement("script"); s.async = false; s.src = "/features/sheet/" + n + ".js"; s.onload = ok; s.onerror = function () { s.remove(); no(new Error(n)); }; document.head.appendChild(s); }); }))).catch(function (e) { got = null!; throw e; });
  };
  /** What a new page of this kind keeps for the list and search: the first cells, as tables. */
  T.html = function (recs) { return new SheetCore.Book(recs).html(); };

  interface Book extends SheetBookApi {}
  class Book { constructor(ref: BoardRef) {
    var B = this, mine = !ref.share, api = "/api/sheets?" + (mine ? "id=" + encodeURIComponent(ref.id!) : "share=" + encodeURIComponent(ref.share!)), pend: Record<string, any> = {}, t: number | NodeJS.Timeout = 0, busy = false, shut = false, wait = 800, slow: NodeJS.Timeout | number = 0, kt: number | NodeJS.Timeout = 0, asked = 0, vers: NodeJS.Timeout | number = 0, late: Record<string, SheetRecord> = {}, going = {}, nth = 0, bye = false, key = mine ? ref.id : "/" + ref.share, LAST = "sheet:last:" + ref.id;
    B.id = ref.id; B.recs = {}; B.rev = 0; B.edit = mine; B.own = mine; B.on = null; B.online = !mine || signed(); B.state = "";
    var say = function (what: string, x?: Record<string, Record<string, any>>) { if (B.on && !shut) B.on(what, x); };
    function keepNow() {
      clearTimeout(kt); kt = 0; asked = 0; if (!mine) return Promise.resolve(); merge(going, late, true); late = {}; var n = ++nth;
      return tx("readwrite", function (s) { s.put({ id: B.id, recs: B.recs, rev: B.rev, pend: pend, t: Date.now() }); }).then(function () { if (n === nth) { going = {}; try { localStorage.removeItem(LAST); } catch (e) {} } }).catch(function () {});
    }
    /* a page that closes doesn't wait for the database: what isn't in there yet is left where it is kept at once, and picked up by the next page */
    function leaveNote() { if (!mine || T.quiet) return; var o = merge(going, late, true) && going; late = {}; if (Object.keys(o).length) try { localStorage.setItem(LAST, JSON.stringify(o)); } catch (e) {} }
    function pickUp() { var o = null; try { o = JSON.parse(localStorage.getItem(LAST)!); } catch (e) {} if (!o || typeof o !== "object") return; merge(B.recs, copy(o)); merge(pend, copy(o)); merge(late, o); keep(); }
    function keep() { if (!mine) return; var big = Object.keys(B.recs).length > 2500; if (!asked) asked = Date.now(); clearTimeout(kt); kt = setTimeout(keepNow, Date.now() - asked > 8000 ? 0 : big ? 2000 : 350); }
    function took(j: { recs: Record<string, SheetRecord>; rev: number; edit: boolean; own: any }) { var hit = j.recs ? merge(B.recs, j.recs) : {}, was = B.edit; if (j.rev !== undefined) B.rev = j.rev; if ("edit" in j) { B.edit = j.edit; B.own = j.own; } keep(); if (Object.keys(hit).length) say("recs", hit); if (was !== B.edit) say("edit"); }
    function ask(url: string, o?: { method: string; headers: { "content-type": string }; body: string; keepalive: boolean }) { return fetch(url, Object.assign((({ credentials: "same-origin", cache: "no-store" }) as any), o)).then(function (r) { if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw Object.assign(new Error(j.error || "not saved"), { status: r.status }); }); return r.json(); }); }
    var state = function (s: string) { if (B.state !== s) { B.state = s; say("state"); } };
    /* a big change (a file someone opened) goes in parts */
    function part() { var ids = Object.keys(pend), o: Record<string, SheetRecord> = {}, size = 0; for (var i = 0; i < ids.length && size < 9e5 && i < 4000; i++) { size += JSON.stringify(pend[ids[i]]).length; o[ids[i]] = pend[ids[i]]; delete pend[ids[i]]; } return o; }
    function push() {
      clearTimeout(t); t = 0; if (!B.online || busy || !Object.keys(pend).length) return Promise.resolve(); busy = true; var sent = part();
      var body = JSON.stringify({ c: window.HubLive ? HubLive.id : "", rev: B.rev, recs: sent });
      return ask(api, { method: "POST", headers: { "content-type": "application/json" }, body: body, keepalive: bye && body.length < 2e4 }).then(function (j) { took(j); wait = 800; state(Object.keys(pend).length ? "saving" : ""); return true; }, function (e) {
        var newer = pend; pend = sent; merge(pend, newer, true); if (e.status === 403 || e.status === 404) { pend = {}; state("gone"); say("gone"); return false; } state(e.status === 413 ? "full" : "offline"); wait = Math.min(60000, wait * 2 + 1000); return false;
      }).then(function (ok): any { busy = false; keep(); if (!Object.keys(pend).length) return; if (ok) return push(); t = setTimeout(push, wait); });
    }
    /** Changes fields of a record, or makes one (k says what kind). Whoever asks for it knows what it changed, so on() isn't called. */
    B.set = function (id, k, f: any) {
      if (!B.edit) return; var r = B.recs[id], now = Date.now(), one = { k: r ? r.k : k, f: {}, s: {} }; Object.keys(f).forEach(function (n) { (one.f as Record<string, any>)[n] = f[n]; (one.s as Record<string, any>)[n] = Math.max(now, ((r && r.s[n]) || 0) + 1); });
      if (!r) r = B.recs[id] = { k: k, f: {}, s: {} }; var p = pend[id] || (pend[id] = { k: one.k, f: {}, s: {} }); Object.assign(r.f, one.f); Object.assign(r.s, one.s); Object.assign(p.f, one.f); Object.assign(p.s, one.s); if (mine) { p = late[id] || (late[id] = { k: one.k, f: {}, s: {} }); Object.assign(p.f, one.f); Object.assign(p.s, one.s); }
      keep(); if (!t) { t = setTimeout(push, 450); if (B.online) state("saving"); dispatchEvent(new Event("hub-wrote")); } if (!vers) vers = setTimeout(B.version, 9 * 6e4);
    };
    B.dirty = function () { return busy || Object.keys(pend).length > 0; };
    B.flush = push;
    B.pull = function () { if (!B.online) return Promise.resolve(); return push().then(function () { return ask(api + (B.rev ? "&rev=" + B.rev : "")); }).then(function (j) { took(j); if (!B.dirty()) state(""); }).catch(function (e) { if (e.status === 404 || e.status === 403) { if (!mine) say("gone"); } else state("offline"); throw e; }); };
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
      var here = mine ? tx("readonly", function (s) { return s.get(B.id!); }).catch(function () { return null; }) : Promise.resolve(null);
      return here.then(function (r: any) {
        if (r) { B.recs = r.recs; B.rev = r.rev; pend = r.pend || {}; }
        if (!r && first) { B.recs = copy(first); pend = copy(first); late = copy(first); keep(); }
        if (mine) pickUp();
        open[key!] = B; if (!B.online) return B; if (r || first) { B.pull().catch(function () {}); return B; }
        return B.pull().then(function () { if (B.edit && !B.rev && !Object.keys(B.recs).length) { var f = T.fresh(); merge(B.recs, copy(f)); pend = f; push(); } return B; }); /* made by someone who only had the note */
      });
    };
    open[key!] = B;
  } }
  /* the account is known a moment after the page opens, and a guest can sign in: then what is open goes there */
  new MutationObserver(function () { if (signed()) Object.keys(open).forEach(function (id) { var b = open[id]; if (!b.online) { b.online = true; b.pull().catch(function () {}); } }); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-signed-in"] });
  T.open = function (ref: BoardRef, first?: Record<string, SheetRecord> | undefined) { return new Book(ref).start(first!); };
  /** Something changed on the server: { t: "sheet", id, by }. */
  T.heard = function (m: any, me) { var b = open[m.id]; if (b && m.by !== me) b.soon(); };
  T.versions = function (id) { return tx("readonly", function (s) { return s.getAllKeys(IDBKeyRange.bound([id, 0], [id, 9e15])); }, "was").then(function (L: any) { return L.map(function (k: any[]) { return k[1]; }).reverse(); }); };
  T.version = function (id: IDBValidKey, t: number) { return tx("readonly", function (s) { return s.get([id, t]); }, "was").then(function (r: any) { return r && r.recs; }); };
  /** What was changed offline, in books that aren't open. */
  T.flush = function () { if (!signed() || !window.indexedDB) return; tx("readonly", function (s) { return s.getAll(); }).then(function (A: any) { A.reduce(function (p: Promise<unknown>, r: { id: string | undefined; pend: any }) { return p.then(function () { if (open[r.id!] || !Object.keys(r.pend || {}).length) return; return T.open({ id: r.id }).then(function (b: any) { return b.pull().then(b.flush).then(b.close, b.close); }).catch(function () {}); }); }, Promise.resolve()); }).catch(function () {}); };
  function again(recs: Record<string, any>) { var out = copy(recs), now = Date.now(); Object.keys(out).forEach(function (id) { var r = out[id]; r.s = {}; Object.keys(r.f).forEach(function (k) { r.s[k] = now; }); }); return out; }
  /** The same book on a page of its own. */
  T.copy = function (from: string, to: string | undefined) { return T.recs(from).then(function (r) { return T.make(to, r); }); };
  T.make = function (id: string | undefined, recs: Record<string, any>) { return T.open({ id: id }, again(recs)).then(function (b: any) { return b.flush().then(b.close); }); };
  /** Puts back a book from a backup. Later changes win, as always. */
  T.put = function (id: string, recs: any) { return T.open({ id: id }, recs).then(function (b: any) { Object.keys(recs).forEach(function (k) { var o: Record<string, any> = {}; o[k] = recs[k]; var hit = merge(b.recs, copy(o))[k]; if (hit) b.set(k, recs[k].k, hit); }); return b.flush().then(b.close); }); };
  T.recs = function (id: string) { return open[id] ? Promise.resolve(open[id].recs) : tx("readonly", function (s) { return s.get(id); }).then(function (r: any) { return r ? r.recs : T.open({ id: id }).then(function (b: any) { b.close(); return b.recs; }); }); };
  /** Someone signed out: nothing of theirs stays in this browser. */
  T.forget = function () { T.quiet = true; try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("sheet:last:") === 0) localStorage.removeItem(k); }); } catch (e) {} };
  T.drop = function (id: string) { try { localStorage.removeItem("sheet:last:" + id); } catch (e) {} if (!window.indexedDB) return; tx("readwrite", function (s) { s.delete(id); }).catch(function () {}); tx("readwrite", function (s) { s.delete(IDBKeyRange.bound([id, 0], [id, 9e15])); }, "was").catch(function () {}); };
  addEventListener("online", function () { Object.keys(open).forEach(function (k) { open[k].soon(); }); setTimeout(T.flush, 1500); });
  addEventListener("pagehide", function () { Object.keys(open).forEach(function (k) { open[k].leave(); }); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) Object.keys(open).forEach(function (k) { open[k].leave(); }); });
  window.SheetStore = T;
})();
