/* Lessons on this device. A lesson is too big for localStorage, so it is kept in IndexedDB, and in the account behind /api/lessons.
   It opens at once from here, the newer version comes from the account, and a change made offline goes up when there is internet again.
   Changed in two places at once: put together block by block, from the version both started with. Guests only have the copy here.
   window.LessonStore: get, local (only what is here), put, pic, addPic, copy, drop, pack, unpack, sync, versions, version; on = function(id, lesson) when a newer one arrived */
import type { Lesson } from "@/models/lesson.ts";
import type { Folder } from "@/models/note.ts";

export interface KeepRow {
  id: string | number | boolean;
  lesson: { title?: string; id?: string } | Record<string, any>;
  rev: number;
  base: { id: string } | Record<string, any>;
  dirty: number;
  t: number;
}

(function () {
  "use strict";
  var F = function () { return window.LessonFormat; }, NAME = "hub-lessons", dbp: Promise<unknown> = null!, API = "/api/lessons?id=", timers: Record<string, NodeJS.Timeout> = {}, sending: Record<string, number> = {}, LS = { on: null } as LessonStoreApi;
  var signed = function () { return !!(window.StudyHubSync && StudyHubSync.user()); }, same = function (a: unknown, b: unknown) { return a === b || JSON.stringify(a) === JSON.stringify(b); };
  function db() {
    return dbp = dbp || new Promise(function (ok, no) {
      var r = indexedDB.open(NAME, 1); r.onupgradeneeded = function () { r.result.createObjectStore("docs", { keyPath: "id" }); r.result.createObjectStore("pics", { keyPath: "k" }).createIndex("lesson", "lesson"); };
      r.onsuccess = function () { r.result.onversionchange = function () { r.result.close(); dbp = null!; }; ok(r.result); }; r.onerror = function () { dbp = null!; no(r.error); };
    });
  }
  function tx(store: string, mode: string, fn: (s: IDBObjectStore) => void) { return db().then(function (d: any) { return new Promise(function (ok, no) { var t = d.transaction(store, mode), out: any = fn(t.objectStore(store)); t.oncomplete = function () { ok(out && "result" in out ? out.result : out); }; t.onerror = t.onabort = function () { no(t.error); }; }); }); }
  function row(id: any) { return tx("docs", "readonly", function (s) { return s.get(id); }); }
  function keep(r: KeepRow | unknown) { return tx("docs", "readwrite", function (s) { s.put(r); }).then(function () { return r; }); }

  /* ---------- two sets of changes ---------- */
  function ided(a: { title?: string; id?: string } | Record<string, unknown>) { return Array.isArray(a) && a.length > 0 && a.every(function (x) { return x && typeof x === "object" && typeof x.id === "string"; }); }
  function merge(b: { title?: string }, m: Record<string, any>, t: any) {
    if (same(m, b)) return t; if (same(t, b) || same(m, t)) return m;
    if (ided(m) && ided(t)) return list(ided(b) ? b : [], m, t);
    if (m && t && typeof m === "object" && typeof t === "object" && !Array.isArray(m) && !Array.isArray(t) && !("$fn" in m)) { var o: Record<string, { title?: string | number | null | undefined; id?: string } | Record<string, unknown>> = {}, B: any = b && typeof b === "object" ? b : {}; Object.keys(Object.assign({}, t, m)).forEach(function (k) { var v = merge(B[k], m[k], t[k]); if (v !== undefined) o[k] = v; }); return o; }
    return m; /* the same words changed in both: what was written here stays */
  }
  function list(b: any, m: Record<string, any>, t: { id: string } | Record<string, any>) {
    var by = function (a: any) { var o: Record<string, any> = {}; a.forEach(function (x: { id: string }) { o[x.id] = x; }); return o; }, B = by(b), M = by(m), T = by(t), moved = !same(m.map(function (x: { id: any }) { return x.id; }).filter(function (i: string) { return B[i]; }), b.map(function (x: { id: string | number | boolean }) { return x.id; }).filter(function (i: string) { return M[i]; }));
    var lead: any = moved ? m : t, other: any = moved ? t : m, L = moved ? M : T, O = moved ? T : M, out: { id: any }[] = [];
    var one = function (id: string) { var x = B[id]; if (M[id] && T[id]) return merge(x, M[id], T[id]); if (M[id]) return x && same(x, M[id]) ? null : M[id]; return x && same(x, T[id]) ? null : T[id]; };
    lead.forEach(function (x: { id: string }) { var v = one(x.id); if (v) out.push(v); });
    /* what only the other one has goes after the block it follows there */
    other.forEach(function (x: { id: string }, i: number) { if (L[x.id]) return; var v = one(x.id); if (!v) return; var at = -1; for (var j = i - 1; j >= 0 && at < 0; j--) at = out.findIndex(function (y) { return y.id === other[j].id; }); out.splice(at + 1, 0, v); });
    return out;
  }

  /* ---------- opening ---------- */
  LS.get = function (id) {
    return row(id).then(function (r) { if (r) { if (signed()) LS.sync(id); return r; } if (!signed()) return null; return pull(id, null); });
  };
  LS.local = function (id) { return row(id).then(function (r: any) { return r ? r.lesson : null; }); };
  function pull(id: string | number | boolean | undefined, r: any) {
    return fetch(API + encodeURIComponent(id!) + (r && r.rev ? "&rev=" + r.rev : ""), { credentials: "same-origin", cache: "no-store" }).then(function (x) {
      if (x.status === 404) return r; if (!x.ok) throw Object.assign(new Error("offline"), { status: x.status }); return x.json().then(function (j) { if (!j.same) return took(id!, j); if (r && !r.dirty && j.files) sendPics(id!, r.lesson, j.files); return r; });
    });
  }
  /* a version from the account: as it is when nothing changed here, else put together with what did */
  function took(id: string | number | boolean, j: { lesson: { id?: string; title?: string } | Record<string, any>; rev: number }) {
    return row(id).then(function (r: any) {
      var dirty = r && r.dirty, L = dirty ? merge(r.base || {}, r.lesson, j.lesson) : j.lesson, changed = !r || !same(L, r.lesson);
      return keep({ id: id, lesson: L, rev: j.rev, base: j.lesson, dirty: dirty && !same(L, j.lesson) ? 1 : 0, t: Date.now() }).then(function (n: any) { if (changed && r && LS.on) LS.on(id, L); if (n.dirty) later(id); return n; });
    });
  }
  /* ---------- saving ---------- */
  LS.put = function (id: string, lesson: { title: string }) {
    return row(id).then(function (r: any) { r = r || { id: id, rev: 0, base: null }; if (same(r.lesson, lesson)) return r; r.lesson = lesson; r.dirty = 1; r.t = Date.now(); return keep(r).then(function () { later(id); return r; }); });
  };
  function later(id: string | number | boolean | string, ms?: number) { if (!signed()) return; clearTimeout(timers[id as string]); timers[id as string] = setTimeout(function () { LS.sync(id); }, ms || 900); }
  function names(L: Lesson) { return F() ? F().images(L).map(function (n) { return n.replace(/^image:/, ""); }) : []; }
  function push(id: string | number | boolean, r: { lesson: string; rev: number }) {
    var sent = JSON.stringify(r.lesson);
    return fetch(API + encodeURIComponent(id), { method: "PUT", credentials: "same-origin", headers: { "content-type": "application/json" }, body: '{"rev":' + (r.rev || 0) + ',"c":' + JSON.stringify(window.HUB_PAGE || "") + ',"lesson":' + sent + "}" }).then(function (x) {
      if (x.status === 409) return x.json().then(function (j) { return took(id, j); });
      if (x.status === 429) { later(id, 20000); throw new Error("slow down"); }
      if (!x.ok) return x.json().catch(function () { return {}; }).then(function (j) { throw Object.assign(new Error(j.error || "not saved"), { status: x.status }); });
      return x.json().then(function (j) {
        return row(id).then(function (n: any) { if (!n) return; var still = JSON.stringify(n.lesson) !== sent; n.rev = j.rev; n.base = JSON.parse(sent); n.dirty = still ? 1 : 0; return keep(n).then(function () { if (still) later(id); return sendPics(id, n.lesson, j.files || []); }); });
      });
    });
  }
  function sendPics(id: string | number | boolean, L: Lesson, have: Uint8Array) {
    return names(L).filter(function (n) { return have.indexOf(n as unknown as number) < 0; }).reduce(function (p, n) { return p.then(function () { return cached(id, n); }).then(function (b) { if (b) return fetch(API + encodeURIComponent(id) + "&file=1", { method: "PUT", credentials: "same-origin", headers: { "content-type": b.type }, body: b }).then(function (x) { if (!x.ok && x.status !== 429) LS.failed = 1; }); }); }, Promise.resolve());
  }
  /** Sends what changed here, or brings what changed elsewhere. */
  LS.sync = function (id: any) {
    if (!signed()) return Promise.resolve(); if (sending[id as string]) { sending[id as string] = 2; return Promise.resolve(); } sending[id as string] = 1;
    return row(id).then(function (r: any) { return r && r.dirty ? push(id, r) : pull(id, r); }).catch(function (e) { if (LS.trouble && e && e.status) LS.trouble(id, e); }).then(function () { var again = sending[id as string] === 2; delete sending[id as string]; if (again) later(id, 300); });
  };
  LS.flush = function () { if (!signed()) return; tx("docs", "readonly", function (s) { return s.getAll(); }).then(function (A: any) { A.reduce(function (p: Promise<unknown>, r: { dirty: boolean; id: string | number | boolean }) { return p.then(function () { return r.dirty ? LS.sync(r.id) : 0; } as any); }, Promise.resolve()); }).catch(function () {}); };

  /* ---------- pictures: a name says what is in one, so a copy here never gets old ---------- */
  function cached(id: string | number | boolean, n: string) { return tx("pics", "readonly", function (s) { return s.get(id + "/" + n); }).then(function (r: any) { return r ? new Blob([r.data], { type: r.type }) : null; }); }
  function store(id: string | string | number | boolean, n: string, b: any) { return b.arrayBuffer().then(function (d: any) { return tx("pics", "readwrite", function (s) { s.put({ k: id + "/" + n, lesson: id, type: b.type, data: d }); }); }).then(function () { return n; }); }
  LS.pic = function (id: string, n: string) {
    return cached(id, n).then(function (b) { if (b || !signed()) return b; return fetch(API + encodeURIComponent(id) + "&file=" + encodeURIComponent(n), { credentials: "same-origin" }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) { if (b) store(id, n, b).catch(function () {}); return b; }); });
  };
  LS.nameOf = function (b: any) { return b.arrayBuffer().then(function (d: BufferSource) { return crypto.subtle.digest("SHA-256", d); }).then(function (h: any) { return Array.from(new Uint8Array(h)).slice(0, 10).map(function (x) { return x.toString(16).padStart(2, "0"); }).join(""); }); };
  LS.addPic = function (id: string | number | boolean | undefined, b: Blob) { return LS.nameOf(b).then(function (n: string) { return store(id!, n, b); }); };

  LS.drop = function (id: string) { clearTimeout(timers[id]); return tx("docs", "readwrite", function (s) { s.delete(id); }).then(function () { return tx("pics", "readwrite", function (s) { var r = s.index("lesson").openKeyCursor(IDBKeyRange.only(id)); r.onsuccess = function () { var c = r.result; if (c) { s.delete(c.primaryKey); c.continue(); } }; }); }).catch(function () {}); };
  LS.copy = function (from: string, to: string | number | boolean) { return LS.get(from).then(function (r: any) { if (!r) throw new Error("gone"); var L = JSON.parse(JSON.stringify(r.lesson)); delete L.key; return names(L).reduce(function (p, n) { return p.then(function () { return LS.pic(from, n); }).then(function (b) { return b && store(to, n, b); }); }, Promise.resolve()).then(function () { return LS.put(to, L); }); }); };

  /* ---------- a lesson as one file ---------- */
  function b64(b: Blob) { return new Promise(function (ok, no) { var f = new FileReader(); f.onload = function () { ok((f.result as any).split(",")[1] || ""); }; f.onerror = no; f.readAsDataURL(b); }); }
  /* own: the backup of someone's own notes, where a lesson keeps the name its highlights and progress are under */
  LS.pack = function (id: string, own?: boolean) {
    return LS.get(id).then(function (r: any) { if (!r) throw new Error("gone"); var L = JSON.parse(JSON.stringify(r.lesson)), I: Record<string, { type: string; data: unknown }> = {}; if (!own) delete L.key; return names(L).reduce(function (p: any, n: string) { return p.then(function () { return LS.pic(id, n); }).then(function (b: any) { return b && b64(b).then(function (d) { I[n] = { type: b.type, data: d }; }); }); }, Promise.resolve()).then(function () { return JSON.stringify({ format: "spacebar-lesson-file", v: 1, lesson: L, images: I }); }); });
  };
  /** Reads such a file into the lesson `id`. The pictures get their names again from what is in them, so a file can't pass one off as another. */
  LS.unpack = function (id: string, text: string, own?: boolean) {
    var j: { format: string; lesson: any; images: Record<string, any> }; try { j = JSON.parse(text); } catch (e) { return Promise.reject(new Error("This isn't a lesson file.")); } if (!j || j.format !== "spacebar-lesson-file" || !j.lesson) return Promise.reject(new Error("This isn't a lesson file."));
    var L = j.lesson, map: Record<string, string | number | boolean> = {}, OK = /^image\/(webp|jpeg|png|gif|svg\+xml)$/; if (!own || !/^[a-z0-9-]{2,40}$/.test(L.key || "")) delete L.key; var c = F().check(L); if (c.errors.length) return Promise.reject(new Error("This lesson file is damaged: " + c.errors[0]));
    return Object.keys(j.images || {}).reduce(function (p, n) { return p.then(function () { var i = j.images[n]; if (!/^[a-z0-9]{4,40}$/i.test(n) || !i || !OK.test(i.type)) return; var s = atob(String(i.data)), u = new Uint8Array(s.length); for (var k = 0; k < s.length; k++) u[k] = s.charCodeAt(k); return LS.addPic(id, new Blob([u], { type: i.type })).then(function (m: string) { if (m !== n) map[n] = m; }); }); }, Promise.resolve()).then(function () {
      if (Object.keys(map).length) L = JSON.parse(JSON.stringify(L).replace(/image:([a-z0-9]{4,40})/gi, function (a, n) { return map[n] ? "image:" + map[n] : a; })); return LS.put(id, L).then(function () { return L; });
    });
  };
  var ask = function (q: string) { return fetch(API + q, { credentials: "same-origin", cache: "no-store" }).then(function (r) { if (!r.ok) throw Object.assign(new Error("gone"), { status: r.status }); return r.json(); }); };
  LS.versions = function (id: string) { return ask(encodeURIComponent(id) + "&versions").then(function (j) { return j.versions; }); };
  LS.version = function (id: string, t: string | undefined) { return ask(encodeURIComponent(id) + "&version=" + t).then(function (j) { return j.lesson; }); };
  LS.clear = function () { return new Promise(function (ok) { (dbp || Promise.resolve()).then(function (d: any) { if (d) d.close(); dbp = null!; var r = indexedDB.deleteDatabase(NAME); r.onsuccess = r.onerror = r.onblocked = ok; }, ok); }); };
  /** Every lesson of this account that isn't in the trash: [{ id, page, title, course, folder, lesson, quizzes: [{ name, ch, anchor, qs }] }].
      page is the name its progress and highlights are kept under. The list's .missing says how many couldn't be read. Needs lesson-format.ts. */
  LS.mine = function () {
    var L = window.localStorage, N = [], missing = 0, fs: Folder[] = []; try { fs = JSON.parse(L.getItem("hub-notes-folders")!) || []; } catch (e) { /* no folders */ }
    for (var i = 0; i < L.length; i++) { var k = L.key(i); if (k!.indexOf("hub-note-") === 0) try { var n = JSON.parse(L.getItem(k!)!); if (n && n.kind === "lesson" && !n.trashed) N.push(n); } catch (e) { /* a broken note is left out */ } }
    var plain = function (h: string) { return new DOMParser().parseFromString(String(h || ""), "text/html").body.textContent.trim(); };
    N.sort(function (a, b) { return (a.created || 0) - (b.created || 0) || (a.id < b.id ? -1 : 1); });
    return Promise.all(N.map(function (n) {
      return LS.get(n.id).then(function (r: any) {
        if (!r || !r.lesson) return null; var l = r.lesson, f = fs.filter(function (x) { return x && x.id === n.folder; })[0], q: { name: string | undefined; ch: string; anchor: string; qs: any }[] = [];
        F().each(l, function (b, list, at, c) { if (b.type === "quiz" && c && l.quiz && Array.isArray(l.quiz[b.quiz!]) && !q.some(function (x) { return x.name === b.quiz; })) q.push({ name: b.quiz, ch: plain(c.title), anchor: c.id, qs: l.quiz[b.quiz!] }); });
        return { id: n.id, page: l.key || n.id, title: plain(l.title) || "Untitled", course: plain(l.course), folder: f ? { id: f.id, name: f.n } : null, updated: n.updated || 0, lesson: l, quizzes: q };
      }).catch(function () { missing++; return null; });
    })).then(function (A: any) { A = A.filter(Boolean); A.missing = missing; return A; });
  };
  LS.merge = merge; window.LessonStore = LS; addEventListener("online", LS.flush); setTimeout(LS.flush, 4000);
})();
