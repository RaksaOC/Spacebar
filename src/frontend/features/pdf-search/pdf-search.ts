/* The search in PDFs, as the pages see it: window.HubPdfSearch. This is all of it that a page loads. It does nothing until someone turns it on in Settings (then it starts once the page has settled) or asks it something: the rest
   is in pdf-lifecycle.ts and comes then. The switch is in localStorage "sync:pdf-search", for this browser and this person only; what was read is in the database "hub-pdf-search". Signing out takes both away (sync.ts). */
import type { PdfFlag } from "@/view-models/pdf-search.ts";
import type { Lifecycle, World } from "./pdf-lifecycle.ts";

(function () {
  "use strict";
  var KEY = "sync:pdf-search", loaded: Promise<Lifecycle> | null = null, ears: ((event?: "clear") => void)[] = [];
  function flag(): PdfFlag | null { try { var f = JSON.parse(localStorage.getItem(KEY) || "null"); return f && typeof f.who === "string" && typeof f.since === "number" ? f : null; } catch (e) { return null; } }
  var supported = typeof Worker !== "undefined" && typeof OffscreenCanvas !== "undefined" && typeof BroadcastChannel !== "undefined" && (function () { try { return !!window.indexedDB && !!window.localStorage && typeof navigator.locks?.request === "function"; } catch (e) { return false; } })();
  function folders() { try { var F = JSON.parse(localStorage.getItem("hub-notes-folders") || "[]"); return Array.isArray(F) ? F : []; } catch (e) { return []; } }
  function tell(event?: "clear") { ears.slice().forEach(function (f) { f(event); }); }
  // A history entry can be frozen and restored many times. Own the import,
  // pending lock, workers and event listeners for just one visit at a time.
  var away = false, visit = 0, dispose: (() => void) | null = null;
  function close() {
    if (dispose) dispose();
    dispose = loaded = null;
  }
  addEventListener("pagehide", function () { away = true; visit++; close(); });
  function load(): Promise<Lifecycle> {
    if (away) return Promise.reject(new DOMException("Stopped", "AbortError"));
    if (loaded) return loaded;
    var current = visit;
    function check() { if (current !== visit) throw new DOMException("Stopped", "AbortError"); }
    return loaded = Promise.all([import("./pdf-lifecycle.js"), import("./pdf-storage.js")]).then(async function (a) {
      check();
      var lifetime = new AbortController(), signal = lifetime.signal, tabs = new BroadcastChannel("hub-pdf-search");
      var mine: Lifecycle | undefined;
      dispose = function () { lifetime.abort(); mine?.stop(); tabs.close(); };
      var W: World = {
        files: HubFiles, store: function () { return a[1].open({ indexedDB: indexedDB, IDBKeyRange: IDBKeyRange }); },
        worker: function () { check(); return new Worker("/features/pdf-search/pdf-worker.js", { type: "module" }); },
        flag: { get: flag, set: function (f) { check(); if (f) localStorage.setItem(KEY, JSON.stringify(f)); else localStorage.removeItem(KEY); } },
        lock: async function (fn, failed) {
          try { await navigator.locks.request("hub-pdf-index", { signal }, fn); }
          catch { if (!signal.aborted) failed(); }
        },
        channel: { post: function (x) { if (!signal.aborted) tabs.postMessage(x); }, on: function (fn) { tabs.onmessage = function (e) { fn(e.data); }; } },
        folders: folders, ms: function (n) { return n; }, now: Date.now, online: function () { return navigator.onLine; },
        estimate: async function () {
          try {
            var e = await navigator.storage?.estimate?.();
            if (e && Number.isFinite(e.usage) && Number.isFinite(e.quota)) return { usage: e.usage!, quota: e.quota! };
          } catch { /* the index still enforces its own budget */ }
          return null;
        }
      };
      mine = a[0].make(W);
      mine.subscribe(tell);
      var last = 0, busy = function () { var t = Date.now(); if (t - last > 300) { last = t; mine!.hold(); } };
      addEventListener("online", mine.online, { signal });
      ["pointerdown", "keydown", "wheel"].forEach(function (t) { addEventListener(t, busy, { passive: true, capture: true, signal }); });
      await mine.start();
      check();
      return mine;
    }).catch(function (e) { if (current === visit) close(); throw e; });
  }
  function boot() {
    if (away || !supported || !flag()) return;
    var current = visit, go = function () { if (visit === current && flag()) load().catch(function () { /* retry on demand */ }); };
    if (typeof requestIdleCallback === "function") requestIdleCallback(go, { timeout: 5000 }); else setTimeout(go, 1500);
  }
  function call(k: string) { return function () { var a = arguments; return supported ? load().then(function (x) { return (x as any)[k].apply(null, a); }) : Promise.reject(new DOMException("This browser can\u2019t search inside PDFs", "NotSupportedError")); }; }
  var A: any = window.HubPdfSearch = { supported: supported, enabled: function () { var f = flag(); return !!f && f.who === HubFiles.who(); }, paused: function () { var f = flag(); return !!f && !!f.paused; }, opened: function (id: string) { if (supported && flag()) load().then(function (x) { return x.opened(id); }).catch(function () { /* it is only read later */ }); }, subscribe: function (f: (event?: "clear") => void) { ears.push(f); return function () { ears = ears.filter(function (x) { return x !== f; }); }; } } as any;
  ["search", "enable", "disable", "getIndexCoverage", "getDocumentStatus", "getRevision", "indexAvailable", "rebuildDocumentIndex", "cancelIndexing", "clearDocumentIndex", "clearAllPdfIndexes", "pauseIndexing", "resumeIndexing", "getStorageUsage", "getStorageBudget", "setStorageBudget"].forEach(function (k) { A[k] = call(k); });
  /* another tab turned it on */
  addEventListener("storage", function (e) { if (e.key === KEY && e.newValue && !loaded) boot(); });
  addEventListener("pageshow", function (e) { if (e.persisted) { away = false; boot(); } }); if (document.readyState === "complete") boot(); else addEventListener("load", boot);
})();
