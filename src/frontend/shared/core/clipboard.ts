/* One clipboard for everything in Spacebar: folders, pages and files from the list, parts of a canvas, slides and tasks. What was copied stays here when
   another project, page or tab opens, and after a reload, until something else is copied.
   The computer's own clipboard gets the words, and the id of the copy beside them. That is how a paste knows whether the last thing copied was ours.
   - HubClip.put(kind, data, { text, html, cut, e }): kind is "list", "canvas", "slides" or "tasks". e: the copy event, when there is one
   - HubClip.of(e): what this paste event is about ({ id, kind, cut, n }), or null when the last thing copied came from somewhere else
   - HubClip.head(): the same for a menu, which can't look at the computer's clipboard
   - HubClip.get(): Promise of what was copied, with its data
   - HubClip.write(text, html): only the computer's clipboard; clear(): nothing is kept here any more
   The head is in localStorage "sync:clip" (stays on this device), the data in IndexedDB "hub-clip". Signing out clears both (sync.ts). */
import type { ClipHead, ClipItem, ClipOptions } from "@/models/clip.ts";

(function () {
  "use strict";
  if (window.HubClip) return;
  var KEY = "sync:clip", TYPE = "application/x-spacebar", LS = window.localStorage, mem: ClipItem | null = null;
  var plain = function (s: string) { return s.replace(/\r/g, ""); };
  function who() { var u = window.StudyHubSync && StudyHubSync.user(); return (u && u.email) || ""; }
  function store<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    return new Promise(function (ok, no) {
      var r = indexedDB.open("hub-clip", 1); r.onupgradeneeded = function () { r.result.createObjectStore("clip"); }; r.onerror = function () { no(r.error); };
      r.onsuccess = function () { var d = r.result, t = d.transaction("clip", mode), q = fn(t.objectStore("clip")); d.onversionchange = function () { d.close(); }; t.oncomplete = function () { d.close(); ok(q.result); }; t.onerror = t.onabort = function () { d.close(); no(t.error); }; };
    });
  }
  function head(): ClipHead | null {
    var h: ClipHead | null = null; try { h = JSON.parse(LS.getItem(KEY)!); } catch (e) { /* not ours */ }
    if (!h || !h.id || !h.kind) return null; return h.who && window.StudyHubSync && h.who !== who() ? null : h; /* someone else is signed in now */
  }
  /* onto the computer's clipboard, from a key or a menu: the browser asks what to copy, and this answers */
  function out(text: string, html: string, id: string) {
    var done = false, ask = function (e: Event) { e.preventDefault(); }, put = function (e: ClipboardEvent) { done = true; e.stopImmediatePropagation(); fill(e, text, html, id); };
    addEventListener("beforecopy", ask, true); addEventListener("copy", put, true); try { document.execCommand("copy"); } catch (e) { /* not allowed now */ } removeEventListener("copy", put, true); removeEventListener("beforecopy", ask, true);
    if (!done && navigator.clipboard) navigator.clipboard.writeText(text).catch(function () {});
  }
  function fill(e: ClipboardEvent, text: string, html: string, id: string) { e.preventDefault(); var d = e.clipboardData; if (!d) return; d.setData("text/plain", text); if (html) d.setData("text/html", html); if (id) d.setData(TYPE, id); }

  window.HubClip = {
    put: function (kind, data, o: ClipOptions) {
      var text = o.text || "", h: ClipHead = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), kind: kind, cut: !!o.cut, n: o.n || 1, text: plain(text).slice(0, 2000), len: plain(text).length, who: who() };
      mem = Object.assign({ data: JSON.parse(JSON.stringify(data)) }, h); try { LS.setItem(KEY, JSON.stringify(h)); } catch (e) { /* full: it still works on this page */ }
      store("readwrite", function (s) { return s.put(mem, "now"); }).catch(function () {}); if (o.e) fill(o.e, text, o.html || "", h.id); else out(text, o.html || "", h.id); return h;
    },
    head: head,
    of: function (e) {
      var d = e.clipboardData, h = head(); if (!h || !d) return null; var id = d.getData(TYPE); if (id) return id === h.id ? h : null;
      var t = plain(d.getData("text/plain")); if (!t && (d.types.length || h.len)) return null; return t.length === h.len && t.slice(0, 2000) === h.text ? h : null; /* a browser that drops the id */
    },
    get: function () {
      var h = head(); if (!h) return Promise.resolve(null); var id = h.id; if (mem && mem.id === id) return Promise.resolve(JSON.parse(JSON.stringify(mem)));
      return store("readonly", function (s) { return s.get("now") as IDBRequest<ClipItem>; }).then(function (x) { return x && x.id === id ? (mem = x, JSON.parse(JSON.stringify(x))) : null; }).catch(function () { return null; });
    },
    write: function (text, html) { out(text, html || "", ""); },
    clear: function () { mem = null; LS.removeItem(KEY); store("readwrite", function (s) { return s.clear() as IDBRequest<any>; }).catch(function () {}); }
  };
})();
