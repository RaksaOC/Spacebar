/* Files: PDFs, pictures and recordings in Spacebar. Signed in, they are kept in the account (src/app/api/my-files) and this browser has a copy, so
   they open fast and offline. On another device only the names come at first; what's in a file comes when it is opened.
   Each record in IndexedDB "hub-workspace" says whose it is (own: an email, or "guest"): one person's files never show for, or go to, the next
   one who signs in here. v: when what's in it changed, up: the v the account has, updated / mu: the same for its name, folder and bin,
   away: what's in it isn't here yet, gone: deleted here, the account doesn't know yet.
   Files from before they were kept in accounts have no owner. One that a note or folder of this account has is theirs; the rest wait until the
   person says so (loose, claim). Files an agent added (agent: 1) go their own way, through src/app/api/files.
   The tabs of this browser share these records. One that changed something tells the others which file it was, and no more: they look for themselves.
   window.HubFiles: all, watch, old, get, put, write, meta, del, sync, only, loose, claim, leave; on() when something changed, say(text, button, do) to tell the person.
   Only what is in this browser, and never the network: peek (one file), shelf (the list), who; heard(fn) hears of every change. */
import type { Note } from "@/models/note.ts";
import type { FileMeta, StoredFile } from "@/models/file.ts";
import type { AiBox } from "@/view-models/notes-page.ts";

export interface RoundRow {
  agent: string;
  own: string;
  up: any;
  v: unknown;
  id: string;
  gone: number;
  trashed: number;
  blob: any;
  updated: any;
  mu: unknown;
}

(function () {
  "use strict";
  var API = "/api/my-files", MB = 1048576, H = { on: null, say: null, used: 0, max: 500 * MB, one: 50 * MB, /* until the server says what they are (src/backend/core/settings.ts) */ full: false } as HubFilesApi, dbp: Promise<unknown> = null!, coming: Record<string, Promise<unknown>> = {}, timer: NodeJS.Timeout | number = 0, running: Promise<void> = null!, again = false, told: Record<string, number> = {};
  var S = function () { return window.StudyHubSync; }, me = function () { var u = S() && S().user(); return (u && u.email) || ""; };
  /* the session ended by itself: what is here is still theirs, as with notes. Signing out clears it (sync.ts) */
  function owner() { var w = me(); if (w) return w; try { return localStorage.getItem("sync:was") || ""; } catch (e) { return ""; } }
  function db() {
    return dbp = dbp || new Promise(function (ok, no) {
      if (!window.indexedDB) return no(new Error("no storage")); var r = indexedDB.open("hub-workspace", 1);
      r.onupgradeneeded = function () { r.result.createObjectStore("files", { keyPath: "id" }); };
      r.onsuccess = function () { r.result.onversionchange = function () { r.result.close(); dbp = null!; }; ok(r.result); }; r.onerror = function () { dbp = null!; no(r.error); };
    });
  }
  function tx(mode: string, fn: (s: IDBObjectStore) => void) { return db().then(function (d: any) { return new Promise(function (ok, no) { var t = d.transaction("files", mode), out: any = fn(t.objectStore("files")); t.oncomplete = function () { ok(out && "result" in out ? out.result : out); }; t.onabort = function () { no(t.error); }; t.onerror = function (e: Event) { no((e.target as IDBRequest)?.error || t.error); }; }); }); }
  function row(id: string) { return tx("readonly", function (s) { return s.get(id); }); }
  function rows() { return tx("readonly", function (s) { return s.getAll(); }).then(function (a) { return a || []; }); }
  function drop(id: string) { return tx("readwrite", function (s) { s.delete(id); }); }
  /* change a record as it is at that moment, so an edit made meanwhile isn't lost */
  function change(id: any, fn: (r: FileMeta) => void) {
    var failed: unknown;
    return tx("readwrite", function (s) {
      var g = s.get(id);
      g.onsuccess = function () {
        try { var r = g.result; if (r && (fn(r) as any) !== false) s.put(r); }
        catch (e) { failed = e; s.transaction.abort(); }
      };
    }).catch(function (e) { throw failed || e; });
  }
  // Ephemeral WebKit stores can accept bytes but reject every Blob. Keep
  // one copy under the same key. Only retry that specific failure, never
  // a full disk or a blocked database. Never retry for a different owner.
  type Bytes = { spacebarBytes: ArrayBuffer; size: number; type: string };
  function bytes(b: any): b is Bytes {
    return b?.spacebarBytes instanceof ArrayBuffer && b.spacebarBytes.byteLength === b.size && typeof b.type === "string";
  }
  function asBlob(b: Blob | Bytes) { return bytes(b) ? new Blob([b.spacebarBytes], { type: b.type }) : b; }
  async function saveBlob<T extends { size: number }>(b: T, save: (value: T | Bytes) => Promise<unknown>) {
    var who = owner();
    try { await save(b); }
    catch (e) {
      if (!(b instanceof Blob) || b.size > H.one || !(e instanceof DOMException) ||
          e.name !== "UnknownError" || !/preparing Blob\/File data/i.test(e.message)) throw e;
      var data = await b.arrayBuffer();
      if (who !== owner()) throw new DOMException("Account changed", "AbortError");
      await save({ spacebarBytes: data, size: b.size, type: b.type });
    }
  }
  function plain(r: any) { var m: Record<string, any> = {}; for (var k in r) if (k !== "blob") m[k] = r[k]; return m; }
  /* the other tabs: the id of a file, or nothing when it can be any, and one look for many words. The line is closed while a page waits to be shown again */
  var tabs: BroadcastChannel | null = null, heard: NodeJS.Timeout | number = 0, age = 0 /* goes up with every change, here or in another tab: a list that was read before is an old one then */, olds: Record<string, 1> = {} /* what another tab changed since the list that is shown */;
  function listen() { try { tabs = new BroadcastChannel("hub-files"); tabs.onmessage = function (e) { age++; if (e && typeof e.data === "string") olds[e.data] = 1; tellEars(e && typeof e.data === "string" ? e.data : ""); heard = heard || setTimeout(function () { heard = 0; if (H.on) H.on(); }, 60); }; } catch (e) { /* then they hear of it when they load */ } }
  /* whoever else wants to hear of it, next to the list (H.heard) */
  var ears: ((id: string) => void)[] = []; function tellEars(id?: string) { ears.slice().forEach(function (f) { try { f(id || ""); } catch (e) { console.error(e); } }); }
  function others(id?: string) { age++; tellEars(id); try { if (tabs) tabs.postMessage(id || 1); } catch (e) { /* it was closed */ } }
  function wrote(id: string) { others(id); later(); }
  function news() { others(); if (H.on) H.on(); }
  function ver(r: any) { return r.v || Math.max(r.updated || 0, r.created || 0) || 1; }
  function mine(r: FileMeta) { return !r.own || r.own === "guest" || r.own === owner(); }

  /* ---------- for the pages ---------- */
  H.all = function () {
    return rows().then(function (a: any) { return a.filter(function (r: FileMeta) {
      if (r.gone || !mine(r)) return false; if (r.trashed && Date.now() - r.trashed > 30 * 864e5) { del(r.id); return false; } return true; }).map(plain); });
  };
  /** For a page that shows them. put(files) gets the newest list, when the function that comes back asks for it and whenever something has changed. One that was read before a change is never shown, however
      long the next one takes, and never one after a newer one. When they can't be read, what there is stays and they are looked up three times more.
      The promise says that the page can go on: with the list, without one when none can be read, and after a second in any case. It doesn't say that there is a list. That is when put is called, and it is when one can
      be read between two changes. While they go on and on, the looks come further apart, up to half a second, and there are never more than two at once. */
  H.watch = function (put) {
    var nth = 0, at = 0 /* the look that is shown */, from = 0, last = false /* when the last look began, and whether it is still under way */, by: string | null = null, turn = 0, busy = 0 /* whose files are looked up, and how many looks for them are under way */, whose: string | null = null, went: Promise<void> | null = null, go = function () {}, wait: NodeJS.Timeout | number = 0, late = 0, gap: NodeJS.Timeout | number = 0, fails = 0, t: NodeJS.Timeout | number = 0;
    function on() { clearTimeout(wait); var f = go; went = null; go = function () {}; f(); }
    function soon() { var ms = late++ ? Math.min(500, 30 << Math.min(late, 5)) : 0; if (ms) gap = setTimeout(look, ms); else if (!heard) look(); }
    function look(): Promise<void> {
      var me = owner(), p = went = went || new Promise<void>(function (ok) { go = ok; wait = setTimeout(on, 1000); }); clearTimeout(gap); gap = 0; if (me !== by) { by = me; turn++; busy = late = fails = 0; last = false; }
      if (last && (from === age || busy > 1)) return p; /* nothing has changed since the last look began, or there will be another one when one of them ends */
      clearTimeout(t); var n = ++nth, was = from = age, mine = turn; busy++; last = true;
      H.all().then(function (L) {
        if (mine !== turn) return; if (me !== owner()) { look(); return; } busy--; if (n === nth) last = false;
        if (was === age && n > at) { at = n; whose = me; fails = late = 0; olds = {}; put(L); on(); } else if (from !== age && !gap) soon();
      }, function () {
        if (mine !== turn) return; busy--; if (n !== nth) return; last = false; if (heard || gap) return; var w = owner(); if (whose !== w) { whose = w; put([]); } on(); if (fails < 3) t = setTimeout(look, [1000, 3000, 9000][fails++]);
      });
      return p;
    }
    H.on = function () { if (!gap) look(); }; return look;
  };
  /** Another tab has changed this file, and the list hasn't been read again since: what the page knows of it, like its name, isn't so any more. */
  H.old = function (id) { return id in olds; }; H.olds = function () { return Object.keys(olds).join(); };
  /** The record with what's in it, and the version of exactly that. It has no blob when that isn't here and can't be fetched now. */
  H.get = function (id: string) {
    return row(id).then(function (r: any) {
      if (r && (r.gone || !mine(r))) return undefined; if (r && r.blob) { r.blob = asBlob(r.blob); return r; }
      if (!me() || (r && r.agent)) return r;
      return (coming[id as string] = coming[id as string] || fetch(API + "?id=" + encodeURIComponent(id), { credentials: "same-origin", cache: "no-store" }).then(function (x) {
        if (!x.ok) return r; var v = +x.headers.get("x-v")! || 0;
        return x.blob().then(function (b) {
          b = new Blob([b], { type: (r && r.type) || b.type }); if (!r) return { id: id, name: "File", type: b.type, size: b.size, blob: b };
          /* the record may have changed while it was fetched: what is in the database then is what counts, and what comes back is that record */
          var now: any = null, kept = false, fetched = function (n: any) { return Object.assign({}, n, { blob: b, size: b.size, v: v || ver(n), up: v || n.up }); };
          return saveBlob(b, function (value) {
            now = null; kept = false;
            return change(id, function (n: any) {
              now = Object.assign({}, n);
              if (n.gone || !mine(n) || (n.blob ? ver(n) >= v : v && v < ver(n))) return false;
              n.blob = value; n.v = n.up = v || ver(n); n.size = b.size; delete n.away;
              now = Object.assign({}, n); kept = true;
            });
          }).then(function () {
            if (!now || now.gone || !mine(now)) return undefined;
            if (kept) tellEars(id);
            if (!now.blob) return fetched(now);
            now.blob = asBlob(now.blob); return now;
          }, function () { /* no room here: it is fetched again next time */ return fetched(r); });
        });
      }).catch(function () { return r; }).then(function (x) { delete coming[id as string]; return x; }));
    });
  };
  /* what there is of a file in this browser. An agent's file, one that belongs to a note, and one that nobody has claimed are no files of this person's own */
  function state(r: any) {
    if (!r) return "none"; if (!r.own || r.agent || r.att || !mine(r)) return "other"; if (r.gone) return "gone"; if (r.trashed) return "trashed"; if (!r.blob) return r.away ? "away" : "broken"; if (!(r.blob instanceof Blob) && !bytes(r.blob)) return "broken";
    return r.away || (r.up || 0) > ver(r) ? "stale" : "here";
  }
  /* records by their ids, each by itself: one that can't be read says so, and the others are still there */
  function each(ids: string[]) { var out: any[] = []; return tx("readonly", function (s) { ids.forEach(function (id, i) { var g = s.get(id); g.onsuccess = function () { out[i] = g.result; }; g.onerror = function (e) { e.preventDefault(); e.stopPropagation(); out[i] = { id: id, hurt: 1 }; }; }); }).then(function () { return out; }); }
  function known(r: any) { var s = r && r.hurt ? "broken" : state(r); return s === "none" || s === "other" || s === "gone" ? { id: r ? r.id : "", state: s } : r.hurt ? { id: r.id, state: s } : Object.assign(plain(r), { state: s, v: ver(r) }); }
  /** One file as it is in this browser: nothing is fetched for it. state: here, away (only in the account), stale (here, but the account has a newer one), trashed, gone, broken (it can't be read), other (not this person's) or
      none. blob is there when it is here, from the same record as v. */
  H.peek = function (id) { return each([id]).then(function (a) { var r = a[0], k: any = known(r); k.id = id; if (k.state === "here") k.blob = asBlob(r.blob); return k; }, function () { return { id: id, state: "broken" }; }); };
  /** Which version of a file a record is: the same number as v of peek and shelf. */
  H.ver = ver;
  /** Every file of this person, or those of ids, with its state and without what is in it. null when the database can't be read. */
  H.shelf = function (ids) {
    return (ids ? each(ids) : rows().catch(function () { return tx("readonly", function (s) { return s.getAllKeys(); }).then(function (k: any) { return each(k); }); })).then(function (a: any) { return a.map(known).filter(function (k: any) { return k.state !== "none" && k.state !== "other" && k.state !== "gone"; }); }, function () { return null; });
  };
  /** Whose files are shown here: an email, also when the session has ended by itself, or "guest". */
  H.who = function () { return owner() || "guest"; };
  /** fn(id) for every change, here or in another tab; "" when it can be any file. What comes back ends it. */
  H.heard = function (fn) { ears.push(fn); return function () { ears = ears.filter(function (f) { return f !== fn; }); }; };
  H.put = function (r: any) {
    var now = Date.now(); r.own = me() || "guest"; r.v = Math.max(now, r.v || 0); r.updated = r.updated || now;
    if (me() && r.blob && r.blob.size > H.one) tell("big", (r.name || "That file").slice(0, 60) + " is over " + Math.round(H.one / MB) + " MB, so it stays in this browser only.");
    age++; return saveBlob(r.blob, function (value) {
      return tx("readwrite", function (s) {
        // A delayed fallback must not overwrite a concurrent insertion.
        if (value === r.blob) s.put(r); else s.add(Object.assign({}, r, { blob: value }));
      });
    }).then(function () { wrote(r.id); return r; });
  };
  H.write = function (id, blob) {
    var out: Record<string, any> = null!, version: number, own: string;
    age++;
    return saveBlob(blob, function (value) {
      out = null!;
      return change(id, function (r: any) {
        if (value !== blob && (r.own !== own || ver(r) !== version)) throw new DOMException("File changed", "AbortError");
        version = ver(r); own = r.own;
        r.blob = value; r.size = blob.size; r.v = r.updated = Math.max(Date.now(), version + 1); delete r.away; out = plain(r);
      });
    }).then(function () { wrote(id); return out; });
  };
  H.meta = function (id, m: any) { age++; return change(id, function (r) { ["name", "folder", "trashed", "att"].forEach(function (k) { if (k in m) (r as Record<string, any>)[k] = m[k]; }); if (!r.v) r.v = ver(r); r.updated = Math.max(Date.now(), (r.updated || 0) + 1); }).then(function () { wrote(id); }); };
  H.del = function (id) { age++; return del(id); };
  function del(id: string) {
    return row(id).then(function (r: any) { if (!r) return; if (r.agent || !r.own || r.own === "guest" || r.own !== owner()) return drop(id).then(function () { others(id); }); return tx("readwrite", function (s) { s.put({ id: id, own: r.own, gone: 1 }); }).then(function () { wrote(id); }); }).catch(function () {});
  }
  /** Why a file is in this browser only, or "" */
  H.only = function (m) { return !me() || !m || m.agent || m.up ? "" : m.size! > H.one || H.full || !m.own ? "Only in this browser" : ""; };
  /** Files here that nobody has claimed. */
  H.loose = function () { return !me() ? Promise.resolve([]) : rows().then(function (a: any) { return a.filter(function (r: StoredFile) { return !r.own && !r.agent && !r.trashed && r.blob; }).map(plain); }); };
  H.claim = function () { var who = me(); if (!who) return Promise.resolve(); return rows().then(function (a: any) { return a.filter(function (r: FileMeta) { return !r.own && !r.agent; }).reduce(function (p: Promise<unknown>, r: { id: string }) { return p.then(function () { return change(r.id, function (n) { n.own = who; }); }); }, Promise.resolve()); }).then(H.sync); };
  function tell(k: string, text: string, b?: string, fn?: () => Promise<unknown>) { if (told[k] || !H.say) return; told[k] = 1; H.say(text, b!, fn!); }

  /* ---------- with the account ---------- */
  function send(method: string, body: any, head?: { "content-type": string; "x-file": string }) { return fetch(API, { method: method, credentials: "same-origin", headers: Object.assign({ "x-page": window.HUB_PAGE || "" }, head || { "content-type": "application/json" }), body: head ? body : JSON.stringify(body) }).then(function (x) { if (x.status === 429) throw { wait: +x.headers.get("retry-after")! || 30 }; if (x.status === 401) throw { out: 1 }; return x; }); }
  function about(r: any) { return { id: r.id, name: r.name, type: r.type, folder: r.folder || "", created: r.created, updated: r.updated || r.created, att: r.att ? 1 : 0, trashed: r.trashed || 0, note: r.note || "", v: ver(r) }; }
  function later(ms?: number) { if (!me()) return; clearTimeout(timer); timer = setTimeout(H.sync, ms || 700); }
  /* does something of this account use it? */
  function theirs() { var text: (string | null)[] = [], F: Record<string, number> = {}, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (/^hub-(note|deck)-/.test(k!)) text.push(localStorage.getItem(k!)); } try { JSON.parse(localStorage.getItem("hub-notes-folders") || "[]").forEach(function (f: { id: string }) { F[f.id] = 1; }); } catch (e) { /* no folders */ } return function (r: any) { return !!F[r.folder] || text.some(function (t) { return t!.indexOf(r.id) >= 0; }); }; }

  function round() {
    var who = me(), changed = false, ok = function () { if (me() !== who) throw { out: 1 }; }; if (!who) return Promise.resolve();
    return Promise.all([rows(), fetch(API, { credentials: "same-origin", cache: "no-store" }).then(function (x) { if (!x.ok) throw { out: 1 }; return x.json(); })]).then(function (two) {
      ok(); var far: Record<string, any> = {}, near: Record<string, any> = {}, jobs: (() => Promise<unknown>)[] = [], up: StoredFile[] = [], loose = 0, has = theirs(); H.used = two[1].used; H.max = two[1].max; H.one = two[1].one || H.one; two[1].files.forEach(function (f: { id: string }) { far[f.id] = f; });
      (two[0] as any).forEach(function (r: RoundRow) {
        if (r.agent) return; if (r.own && r.own !== "guest" && r.own !== who) { if (r.up && r.up === r.v) jobs.push(function () { return drop(r.id); }); return; } /* someone else's, and safe in their account */
        near[r.id as string] = r; var f = far[r.id as string];
        if (r.gone) { jobs.push(function () { return (f && !f.gone ? send("DELETE", { id: r.id } as FileMeta) : Promise.resolve({ ok: true })).then(function (x) { if (x.ok) return drop(r.id); }); }); return; }
        if (!r.own && !f && !has(r)) { if (!r.trashed) loose++; return; }
        if (r.own !== who) jobs.push(function () { return change(r.id, function (n) { n.own = who; }); });
        if (f && f.gone) { changed = true; jobs.push(function () { return drop(r.id); }); return; }
        if (!f || ver(r) > f.v) { if (r.blob) up.push(r as unknown as StoredFile); }
        else if (f.v > ver(r) || r.up !== f.v) { if (f.v > ver(r)) changed = true; jobs.push(function () { return change(r.id, function (n: any) { if (ver(n) > f.v) return false; if (ver(n) < f.v) { delete n.blob; n.away = 1; n.size = f.size; } n.v = n.up = f.v; }); }); }
        if (f && f.updated > (r.updated || 0)) { changed = true; jobs.push(function () { return change(r.id, function (n: any) { if ((n.updated || 0) > f.updated) return false; n.name = f.name; n.folder = f.folder; n.att = !!f.att; n.trashed = f.trashed; n.updated = n.mu = f.updated; }); }); }
        else if (f && (r.updated || 0) > f.updated && r.mu !== r.updated) jobs.push(function () { return send("PATCH", about(r)).then(function (x) { if (x.ok) return change(r.id, function (n: any) { n.mu = r.updated; }); }); });
      });
      two[1].files.forEach(function (f: FileMeta) { if (f.gone || near[f.id]) return; changed = true; jobs.push(function () { return tx("readwrite", function (s) { var g = s.get(f.id); g.onsuccess = function () { if (g.result && (g.result.agent || g.result.own === who)) return; s.put({ id: f.id, name: f.name, type: f.type, size: f.size, folder: f.folder, created: f.created, updated: f.updated, mu: f.updated, att: !!f.att, trashed: f.trashed, note: f.note || undefined, v: f.v, up: f.v, own: who, away: 1 }); }; }); }); });
      up.sort(function (a, b) { return a.blob.size - b.blob.size; }); var stop = false; H.full = false;
      return jobs.reduce(function (p: any, j: any) { return p.then(function () { ok(); return j(); }); }, Promise.resolve()).then(function () {
        if (changed) news();
        return up.reduce(function (p: any, r: any) { return p.then(function () { ok(); if (stop || r.blob.size > H.one) return;
          return send("PUT", asBlob(r.blob), { "content-type": "application/octet-stream", "x-file": encodeURIComponent(JSON.stringify(about(r))) }).then(function (x) {
            if (x.ok) return change(r.id, function (n: any) { n.up = ver(r); n.mu = r.updated; if (!n.v) n.v = n.up; });
            return x.json().catch(function () { return {}; }).then(function (j) {
              if (j.why === "gone") { changed = true; return drop(r.id); }
              if (j.why === "full") { H.full = true; stop = true; tell("full", "Your " + Math.round(H.max / MB) + " MB of storage is full. New files stay in this browser only."); }
              if (j.why === "disk") { H.full = true; stop = true; tell("disk", "There is no room to save files right now. New ones stay in this browser only."); }
            });
          }); }); }, Promise.resolve());
      }).then(function () {
        if (up.length || changed) news();
        if (loose) tell("loose", loose + (loose === 1 ? " file is" : " files are") + " only in this browser.", "Save to my account", H.claim);
      });
    });
  }
  /** Sends what is new here and hears what is new elsewhere. One page at a time does it. */
  H.sync = function () {
    clearTimeout(timer); if (!me()) return Promise.resolve(); if (running) { again = true; return running; }
    var go = function () { return round().catch(function (e) { if (e && e.wait) later(e.wait * 1000); else if (!(e && e.out) && navigator.onLine) later(60000); }); };
    running = (navigator.locks ? navigator.locks.request("hub-files", go) : go()).catch(function () {}).then(function () { running = null!; if (again) { again = false; later(); } });
    return running;
  };
  /** Signing out: what the account has goes from this browser. What it doesn't have yet stays, unseen, until the same person is back. */
  H.leave = function (all: boolean) {
    var who = me(); if (!who) return Promise.resolve();
    return (all ? Promise.resolve() : Promise.race([H.sync(), new Promise(function (ok) { setTimeout(ok, 8000); })])).then(rows).then(function (a: any) {
      return tx("readwrite", function (s) { a.forEach(function (r: FileMeta) { if (r.agent || (r.own === who && (all || r.away || (r.up && r.up === r.v)))) s.delete(r.id); }); });
    }).catch(function () {});
  };
  listen(); addEventListener("pagehide", function () { if (tabs) tabs.close(); tabs = null; }); addEventListener("pageshow", function (e) { if (e.persisted && !tabs) { listen(); age++; tellEars(); if (H.on) H.on(); } });
  addEventListener("online", function () { later(); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) later(1500); });
  window.HubFiles = H;
})();
