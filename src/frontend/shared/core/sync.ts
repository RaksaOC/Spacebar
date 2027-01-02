/* Spacebar accounts: sign in (login.html) and everything this site keeps in the browser follows you (lesson
   progress, notes and highlights, quiz answers, exam runs, saved quiz results, theme, read-aloud settings...).
   Load it first, before the other scripts, so it sees every write.
   - Every localStorage write is stamped (sync:meta, key -> ms). Signed out, nothing leaves the device (guest.ts says how much a guest can keep).
   - Signed in: changed keys are sent to /api/sync a moment later (and on leaving the page); each page load asks for
     what changed elsewhere since the last time. The newer copy of a key wins. If another device changed something,
     the page reloads once so it shows it. Spacebar doesn't reload: it listens for changes (note-live.ts) and shows them as they come
     (StudyHubSync.hook), and a note changed in two places at once is put together from both.
   - In the desktop app without an account (StudyHubSync.local) there is no server at all: desktop/src/main/local.ts answers for it.
   - The first sync after signing in merges: what's only here goes up, what's only in the account comes down.
   - Signing out removes this device's copy (it stays in the account), so the next person here starts clean.
   - A browser gives a site about 5 million characters. A note's old versions repeat its pictures, so each picture is kept once in them
     (slim). When it is full all the same, old versions that are safe in the account make way, and are asked for when someone looks at them (bring).
     Still full, and signed in: what doesn't fit is held by the page (held) and sent to the account at once. Its key stays with nothing in it (a stub),
     so every page still finds it, knows that it is only in the account (sync:missed), and asks for it. Reading and writing localStorage work as always.
   - Never synced: read-aloud's own Gemini key, the running focus timer, and this file's bookkeeping (sync:*). */
import type { User } from "@/models/account.ts";
(function () {
  var LS: Storage; try { LS = window.localStorage; LS.getItem("x"); } catch (e) { return; }
  var P = Storage.prototype, raw = { get: P.getItem, set: P.setItem, rem: P.removeItem, clear: P.clear, key: P.key };
  var META = "sync:meta", DIRTY = "sync:dirty", USER = "sync:user", SINCE = "sync:since", WHEN = "sync:when", MISS = "sync:missed", SLIM = "sync:slim";
  var SKIP = /^sync:|^hub-focus-run|^hub-web-|gemini-key|token|secret|password/i;
  var API = "/api/", api = window.StudyHubSync = { push: function (k?) { return push(k); }, pull: function () { return pull(); }, user: function () { return user; }, first: function () { return first; }, hook: null,
    slim: function (s) { return slim(s); }, whole: function (s) { return whole(s); }, missed: function (k) { return !held[k] && !!(jget(MISS, {}) as Record<string, unknown>)[k]; },
    bring: function (k) { return bring(k); }, unsent: function () { return Object.keys(held).some(function (k) { return held[k].d; }); }, held: function () { return held; } } as StudyHubSyncApi;
  api.local = false; try { api.local = !!window.top!.spacebarDesktop!.local; } catch (e) { /* a browser, or inside another site */ }

  function rd(k: string) { return raw.get.call(LS, k); }
  function jget<T = any>(k: string, d: NoInfer<T>) { try { var v = JSON.parse(rd(k)!); return v == null ? d : v; } catch (e) { return d; } }
  function jset(k: string, v: unknown) { try { raw.set.call(LS, k, JSON.stringify(v)); } catch (e) {} }
  var user = jget(USER, null);
  /* what doesn't fit here: value, stamp, and whether the account still has to get it. The page around a panel of the split view shares its own */
  var held: Record<string, { v: string; t: number; d: number }> = Object.create(null);
  if (user) try { if (window.parent !== window) { var up = (window.parent as unknown as { StudyHubSync: StudyHubSyncApi }).StudyHubSync.held(); Object.keys(up).forEach(function (k) { held[k] = { v: up[k].v, t: up[k].t, d: 0 }; }); } } catch (e) { /* on its own, or inside another site */ }
  function stub(k: string) { return rd(k) === "" && (/^hub-(note|deck)-/.test(k) || !!jget(MISS, {})[k]); }
  function at(k: string) { return held[k] ? held[k].v : stub(k) ? null : rd(k); }
  function stamp(k: string, meta: Record<string, number>) { return held[k] ? held[k].t : stub(k) ? 0 : meta[k] || 0; }
  /* a note's old versions (text of a JSON list, newest first): every picture stays where it comes first, and is a short name after that */
  var OLD = /^hub-notehist-/, PIC = /data:[a-z]+\/[a-z0-9.+-]+;base64,[A-Za-z0-9+\/=]{200,}/g;
  function nameOf(s: string) { var a = 0xdeadbeef, b = 0x41c6ce57, i, c; for (i = 0; i < s.length; i++) { c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return "data:,=" + (a >>> 0).toString(36) + "." + (b >>> 0).toString(36) + "." + s.length.toString(36) + ";"; }
  function whole(s: string) { if (!s || s.indexOf("data:,=") < 0) return s; var by: Record<string, string> = {}; (s.match(PIC) || []).forEach(function (p) { by[nameOf(p)] = p; }); return s.replace(/data:,=[a-z0-9]+\.[a-z0-9]+\.[a-z0-9]+;/g, function (n) { return by[n] || n; }); }
  function slim(s: string | null) { if (!s) return s; var had: Record<string, number> = {}; return whole(s).replace(PIC, function (p) { var n = nameOf(p); if (had[n]) return n; had[n] = 1; return p; }); }
  var all = false, told: Record<string, number> = {}; /* all: ask for everything once, not only what is new */
  if (rd(SLIM) !== "1") {
    keys().forEach(function (k) { if (!OLD.test(k)) return; var v = rd(k), s = slim(v); if (s !== v) try { raw.set.call(LS, k, s!); } catch (e) {} });
    try { raw.set.call(LS, SLIM, "1"); all = true; } catch (e) {}
  }
  /* the first visit after the site's address changed: bring over what this browser saved at the old one (carry.ts) */
  if (!api.local && (location.hostname === "app.spacebar.chanraksa.com" || (window as any).HUB_CARRY) && window.top === window.self && rd("sync:carried") !== "1") addEventListener("load", function () { var c = document.createElement("script"); c.src = "/shared/core/carry.js"; document.head.appendChild(c); });

  /* ---------- stamp every write ---------- */
  /* notes: the version the server had when this page started changing one, so two sets of changes can be put together (note-live.ts) */
  var base: Record<string, { v: string; t: number }> = {}, quick = false, NOTE = /^hub-note-/;
  /* notes: what this page wrote itself (short names of the last versions). When the answer to a save is slow or lost, the server sends one of them back,
     and that is not someone else's change: put together with what was typed since, the words at the caret came twice */
  var wrote: Record<string, string[]> = {};
  function mine(k: string) { var v = user && NOTE.test(k) ? at(k) : null; if (v === null) return; var L = wrote[k] = wrote[k] || []; L.push(nameOf(v)); if (L.length > 300) L.shift(); }
  /* notes: what was sent and not answered yet. The server may have one of them, and someone else's change may be made on top of it: it says which (a) */
  var sent: Record<string, { v: string; t: number }[]> = {};
  function sending(k: string, v: string | null, t: number) {
    if (v === null || !NOTE.test(k)) return; var L = sent[k] = sent[k] || [], size = 0; if (!L.length || L[L.length - 1].t !== t) L.push({ v: v, t: t });
    L.forEach(function (x) { size += x.v.length; }); while (L.length > 1 && (L.length > 60 || size > 1e7)) size -= L.shift()!.v.length;
  }
  window.HUB_PAGE = (Date.now().toString(36) + Math.random().toString(36).slice(2, 10)).slice(0, 20);
  /* one old version that is safe in the account makes way, the biggest first */
  function room(meta: Record<string, number>, dirty: Record<string, number>, miss: Record<string, number>) {
    var k = user && keys().filter(function (x) { return OLD.test(x) && !dirty[x] && meta[x]; }).sort(function (a, b) { return rd(b)!.length - rd(a)!.length; })[0];
    if (!k) return false; raw.rem.call(LS, k); delete meta[k]; miss[k] = Date.now(); return true;
  }
  /* write, making room when it is needed. Bookkeeping goes through here too: a change that isn't written down is never sent */
  function put(k: string, v: string) {
    try { raw.set.call(LS, k, v); return true; } catch (e) { if (OLD.test(k)) return false; }
    var meta = jget(META, {}), dirty = jget(DIRTY, {}), miss = jget(MISS, {});
    while (room(meta, dirty, miss)) { jset(META, meta); jset(MISS, miss); try { raw.set.call(LS, k, v); return true; } catch (e) { /* one more */ } }
    return false;
  }
  function note(k: string, v: unknown) { if (!put(k, JSON.stringify(v))) jset(k, v); }
  /* doesn't fit: this page holds it, and the account gets it */
  function holdIt(k: string, v: string, t: number, d: number) {
    held[k] = { v: v, t: t, d: d }; if (!OLD.test(k)) try { raw.set.call(LS, k, ""); } catch (e) { /* not even its name fits */ } else raw.rem.call(LS, k);
    var meta = jget(META, {}), dirty = jget(DIRTY, {}), miss = jget(MISS, {}); if (meta[k]) { delete meta[k]; jset(META, meta); } if (dirty[k]) { delete dirty[k]; jset(DIRTY, dirty); } if (!miss[k]) { miss[k] = Date.now(); note(MISS, miss); }
  }
  /* it fits again */
  function fits(k: string) {
    var h = held[k], miss = jget(MISS, {}); if (miss[k]) { delete miss[k]; jset(MISS, miss); } if (!h) return; delete held[k];
    var meta = jget(META, {}); meta[k] = h.t; note(META, meta); if (h.d) { var d = jget(DIRTY, {}); d[k] = 1; note(DIRTY, d); }
  }
  function touch(k: string, was?: string | null) {
    var meta = jget(META, {}), t = Date.now(), h = held[k]; mine(k);
    if (h) { if (user && NOTE.test(k) && was && h.t && !h.d) base[k] = { v: was, t: h.t }; h.t = Math.max(t, h.t + 1); h.d = 1; later(); return said(); }
    if (user && NOTE.test(k) && was && meta[k] && !(jget(DIRTY, {}) as Record<string, unknown>)[k]) base[k] = { v: was, t: (meta as Record<string, any>)[k] };
    if ((meta as Record<string, any>)[k] >= t) t = (meta as Record<string, any>)[k] + 1;
    (meta as Record<string, unknown>)[k] = t; note(META, meta);
    if (user) { var d = jget(DIRTY, {}); if (!d[k]) { d[k] = 1; note(DIRTY, d); } later(); said(); }
  }
  P.setItem = function (k, v) {
    if (this !== LS) return raw.set.call(this, k, v);
    k = String(k); v = String(v);
    var was = at(k), same = was === v; if (same && held[k]) return;
    if (SKIP.test(k)) { if (!put(k, v)) raw.set.call(this, k, v); return; }
    if (put(k, v)) fits(k); else if (user) holdIt(k, v, held[k] ? held[k].t : jget(META, {})[k] || 0, held[k] ? held[k].d : jget(DIRTY, {})[k] || 0); else return raw.set.call(this, k, v); /* says that it is full */
    if (!same) touch(k, was);
  };
  P.getItem = function (k) { if (this === LS && held[k = String(k)]) return held[k].v; return raw.get.call(this, k); };
  P.removeItem = function (k) {
    if (this !== LS) return raw.rem.call(this, k);
    k = String(k);
    if (SKIP.test(k)) return raw.rem.call(this, k);
    var miss = jget(MISS, {}), h = held[k], had = rd(k) !== null || h || miss[k];
    raw.rem.call(this, k); delete held[k]; if (miss[k]) { delete miss[k]; jset(MISS, miss); }
    if (h) { var meta = jget(META, {}); meta[k] = h.t; note(META, meta); }
    if (had) touch(k);
  };
  P.clear = function () {
    if (this !== LS) return raw.clear.call(this);
    keys().forEach(function (k) { LS.removeItem(k); });
  };
  function keys() { var out = []; for (var i = 0; i < LS.length; i++) { var k = raw.key.call(LS, i); if (k != null && !SKIP.test(k)) out.push(k); } return out; }

  /* ---------- talking to the server ---------- */
  function req(method: string, path: string, body?: { items: Record<string, { v: string; t: number; }>; c: string }, keep?: any) {
    return fetch(API + path, { method: method, credentials: "same-origin", keepalive: !!keep, cache: "no-store",
      headers: body ? { "content-type": "application/json" } : {}, body: body ? JSON.stringify(body) : undefined });
  }
  /* put the server's copy here when it's newer; answers with the keys that changed */
  function take(items: Record<string, any>, refused?: boolean) {
    var names = Object.keys(items || {}).filter(function (k) { return !SKIP.test(k); }), hook = api.hook, changed: string[] = [];
    if (hook && names.length) hook.before(names as any); /* what is being typed right now is saved first, so it counts */
    var stamps = function (k: string, t: number) { var m = jget(META, {}); m[k] = t; note(META, m); }, found = function (k: string) { var m = jget(MISS, {}); if (m[k]) { delete m[k]; jset(MISS, m); } };
    names.sort(function (a, b) { return (OLD.test(a) as unknown as number) - (OLD.test(b) as unknown as number); }).forEach(function (k) {
      var it = items[k], b = base[k], now = at(k), t = stamp(k, jget(META, {})), h = held[k];
      if (it.t !== t && b && (h ? h.d : jget(DIRTY, {})[k]) && it.v !== null && now !== null && window.NoteMerge) {
        /* only for what was refused: the rest is sent first, and comes back here if someone else really wrote in between. An own older save is just the new base */
        if (!refused || it.t === b.t) return; (sent[k] || []).forEach(function (x) { if (x.t === it.a) b = x; }); delete sent[k]; base[k] = { v: it.v, t: it.t }; if (wrote[k] && wrote[k].indexOf(nameOf(it.v)) >= 0) return;
        var both = NoteMerge.note(b.v, now, it.v), t2 = Math.max(Date.now(), it.t + 1);
        if (both !== now) { if (put(k, both)) fits(k); else holdIt(k, both, t2, 1); mine(k); changed.push(k); }
        if (held[k]) { held[k].t = t2; held[k].d = 1; } else stamps(k, t2); return;
      }
      if (!(it.t > t)) { if (!h) found(k); return; } delete base[k]; delete sent[k]; var v = OLD.test(k) ? slim(it.v) : it.v;
      if (it.v === null) { if (rd(k) !== null || h) { raw.rem.call(LS, k); delete held[k]; changed.push(k); } }
      else if (now !== v) {
        if (!put(k, v)) { if (!OLD.test(k) || h) { holdIt(k, v, it.t, 0); changed.push(k); } else { raw.rem.call(LS, k); var gone = jget(META, {}), miss = jget(MISS, {}); delete gone[k]; jset(META, gone); miss[k] = Date.now(); note(MISS, miss); } return; }
        delete held[k]; changed.push(k);
      } else if (h) { h.t = it.t; h.d = 0; return; }
      stamps(k, it.t); found(k);
    });
    return changed;
  }
  /* show what changed: Spacebar does it in place, the other pages reload once */
  function show(keys: Uint8Array[] | string[]) { if (!keys.length) return; if (api.hook) keys = api.hook.after(keys as Uint8Array[]); else if (onWs && !window.StudyHubNotes) return; if (keys.length) soon(); }
  var timer: NodeJS.Timeout | number = 0, busy = false, again = false, guest = false, FOLDERS = "hub-notes-folders";
  function later() { clearTimeout(timer); timer = setTimeout(push, quick ? 250 : 1200); }
  /* send what changed here, in parts of up to ~3 MB */
  function push(keep?: [keep?: boolean | [keep?: boolean | [keep?: boolean | [keep?: boolean | [keep?: boolean | [keep: any] | undefined] | undefined] | undefined] | undefined] | undefined] | boolean | undefined) {
    if (!user) return Promise.resolve();
    if (busy) { again = true; return Promise.resolve(); }
    var dirty = jget(DIRTY, {}), meta = jget(META, {}), names = Object.keys(dirty).filter(function (k) { return !held[k] && !stub(k); }).concat(Object.keys(held).filter(function (k) { return held[k].d; })).filter(function (k) { return told[k] !== stamp(k, meta); }), bad = false;
    if (!names.length) return Promise.resolve();
    var parts = [], cur: Record<string, { v: string; t: number ; b?: number }> = {}, size = 0;
    names.forEach(function (k) {
      var v = at(k), n = (v ? v.length : 0) + k.length + 40;
      if (size && size + n > 3e6) { parts.push(cur); cur = {}; size = 0; }
      cur[k] = { v: v!, t: stamp(k, meta) || 1 }; if (v !== null && base[k]) cur[k].b = base[k].t; size += n;
    });
    parts.push(cur);
    busy = true;
    return parts.reduce(function (p, items) {
      return p.then(function () {
        Object.keys(items).forEach(function (k) { sending(k, items[k].v, items[k].t); });
        /* a browser sends at most 64 KB for a page that is closing, and refuses more: what is bigger goes the ordinary way */
        return req("POST", "sync", { items: items, c: window.HUB_PAGE }, keep && Object.keys(items).reduce(function (n, k) { return n + (items[k].v ? items[k].v.length : 0) + 300; }, 0) < 2e4).then(function (r) {
          if (r.status === 401) { signedOut(); throw 0; }
          if (r.status === 429) { clearTimeout(timer); timer = setTimeout(push, (Math.min(300, +r.headers.get("retry-after")! || 60) + Math.random() * 5) * 1000); }
          else if (r.status === 413) { say413("Your account is out of room. Delete some images or old notes."); throw 1; }
          if (!r.ok) throw 0;
          return r.json();
        }).then(function (res) {
          var d = jget(DIRTY, {}), m = jget(META, {});
          Object.keys(items).forEach(function (k) {
            if (!(res.refused && res.refused[k] && res.refused[k].b)) delete sent[k];
            var h = held[k]; if (res.big && res.big.indexOf(k) >= 0) { told[k] = items[k].t; var n = NOTE.test(k) ? jnote(k) : ""; if (!OLD.test(k)) toast((n ? "\u201c" + n + "\u201d" : "Something") + " is too big for your account. Take some images out."); return; }
            if (h) { if (res.refused && res.refused[k] && res.refused[k].b) { again = true; return; } if (h.t === items[k].t) { h.d = 0; delete base[k]; } else if (NOTE.test(k) && !(res.refused && res.refused[k])) base[k] = { v: items[k].v, t: items[k].t }; return; }
            var no = res.refused && res.refused[k]; if (no && no.b) { again = true; return; } /* changed by someone else meanwhile: put together below, then sent again */
            if ((m[k] || 1) === items[k].t) { delete d[k]; delete base[k]; } else if (NOTE.test(k) && items[k].v !== null && !no) base[k] = { v: items[k].v, t: items[k].t };
          });
          jset(DIRTY, d);
          show(take(res.refused, true));
          jset(WHEN, Date.now()); paint();
        });
      });
    }, Promise.resolve()).catch(function (e) { bad = e !== 1; }).then(function () { busy = false; if (again) { again = false; later(); } else if (bad && user && navigator.onLine) { clearTimeout(timer); timer = setTimeout(push, 20000 + Math.random() * 1e4); } said(); });
  }
  function jnote(k: string) { try { return String(JSON.parse(at(k)!).title || "").trim().slice(0, 40) || "Untitled"; } catch (e) { return ""; } }
  var full = 0; function say413(t: string) { if (Date.now() - full < 6e5) return; full = Date.now(); toast(t); }
  /* one thing that is only in the account, for as long as this page is open. Answers whether it came */
  function bring(k: string): Promise<boolean> {
    if (held[k]) return Promise.resolve(true); if (!user) return Promise.resolve(false);
    return req("GET", "sync?since=9e15&keys=" + encodeURIComponent(k)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var it = j.items[k]; if (!it || it.v === null) { var m = jget(MISS, {}); delete m[k]; jset(MISS, m); return true; } if (!held[k]) held[k] = { v: it.v, t: it.t, d: 0 }; return true; }).catch(function () { return false; });
  }
  function waiting() { return Object.keys(jget(DIRTY, {})).length + Object.keys(held).filter(function (k) { return held[k].d; }).length; }
  /* Whether everything from the account has been here once: "wait" (on its way), "failed", or "" (it has, or nobody is signed in).
     A page with nothing to show asks this before it says that there is nothing; the event "hub-first" tells it when that changes. */
  var first = rd(SINCE) && !(user && keys().some(function (k) { return stub(k) && !held[k]; })) ? "" : "wait";
  function firstIs(v: string) { if (v && user && rd(SINCE)) v = ""; if (first === v || (v !== "" && user && rd(SINCE))) return; first = v; dispatchEvent(new Event("hub-first")); }
  /* for Settings: where syncing is, and "Sync now" */
  function said() { dispatchEvent(new Event("hub-sync")); }
  api.state = function () { return { when: +(rd(WHEN) || 0), waiting: waiting(), busy: busy }; };
  api.now = function () { var t = Date.now(); return pull().then(function () { said(); return +(rd(WHEN) || 0) >= t && !waiting(); }); };
  api.again = function () { firstIs("wait"); return askWho(); };
  /* get what changed elsewhere; the first time (since 0) every key, then send everything newer here */
  function pull() {
    var since = +(rd(SINCE) || 0), all0 = !since;
    /* and what is only in the account */
    var ask = all ? 0 : since, miss = jget(MISS, {}), need = ask ? keys().filter(stub).concat(Object.keys(miss)).filter(function (k, i, L) { return !held[k] && !OLD.test(k) && L.indexOf(k) === i; }) : []; if (need.length > 60) { ask = 0; need = []; } all = false;
    return req("GET", "sync?since=" + ask + (need.length ? "&keys=" + need.map(encodeURIComponent).join(",") : "")).then(function (r) {
      if (r.status === 401) { signedOut(); throw 0; }
      if (!r.ok) throw 0;
      return r.json();
    }).then(function (res) {
      var mine = guest && all0 ? jget(FOLDERS, []) : []; guest = false;
      var changed = take(res.items);
      /* what a guest made keeps its folders next to the ones the account has */
      if (mine.length) { var theirs = jget(FOLDERS, []), more = mine.filter(function (f: any) { return f && f.id && !theirs.some(function (x: any) { return x.id === f.id; }); }); if (more.length) LS.setItem(FOLDERS, JSON.stringify(theirs.concat(more))); }
      if (all0) {
        /* merge: everything here the account doesn't have newer goes up */
        var meta = jget(META, {}), d = jget(DIRTY, {});
        keys().forEach(function (k) { if (held[k] || stub(k)) return; var it = res.items[k]; if (!it || (meta[k] || 1) > it.t) d[k] = 1; });
        Object.keys(meta).forEach(function (k) { if (rd(k) === null && !held[k] && !(res.items[k] && res.items[k].t >= (meta as Record<string, any>)[k])) (d as Record<string, any>)[k] = 1; });
        jset(DIRTY, d);
      }
      put(SINCE, String(res.now)); jset(WHEN, Date.now());
      if (api.hook) { show(changed); changed = []; } /* before anything else is typed */
      firstIs("");
      return push().then(function () { show(changed); paint(); });
    }).catch(function () { firstIs(user ? "failed" : ""); });
  }
  /* another device changed what this page shows: reload once (not while typing) */
  function soon() {
    try { if (sessionStorage.getItem("sync:reloaded") === location.pathname) return; sessionStorage.setItem("sync:reloaded", location.pathname); } catch (e) {}
    var go = function () { var a = document.activeElement as HTMLElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName) || (a && a.isContentEditable)) return setTimeout(go, 3000); location.reload(); };
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", go); else go();
  }
  function signedOut() { if (user) try { raw.set.call(LS, "sync:was", user.email); } catch (e) {} user = null; [USER, SINCE, DIRTY, WHEN, MISS].forEach(function (k) { raw.rem.call(LS, k); }); paint(); }
  /* <html data-signed-in>, for pages that show something else to guests */
  var onWs = document.documentElement.getAttribute("data-app") === "notes";
  function mark() { document.documentElement.toggleAttribute("data-signed-in", !!user); }
  mark();

  addEventListener("pagehide", function () { push(true); });
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") push(true); else if (user) pull(); });
  addEventListener("online", function () { if (user) pull(); }); /* what was written offline goes up as soon as the internet is back */
  addEventListener("storage", function (e) {
    if (e.key === USER) { user = jget(USER, null); paint(); } var k = e.key; if (!k || !user || SKIP.test(k)) return;
    /* another tab ran out of room for it: this one keeps what it had, and asks the account for the newest */
    if (e.newValue === "" && stub(k)) { e.stopImmediatePropagation(); if (e.oldValue && !held[k]) held[k] = { v: e.oldValue, t: 1, d: 0 }; setTimeout(function () { req("GET", "sync?since=9e15&keys=" + encodeURIComponent(k!)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (j) show(take(j.items)); }).catch(function () { /* the next pull */ }); }, 2500); }
    else if (held[k] && !held[k].d) delete held[k];
  });

  /* who is signed in: the saved copy first (so the button shows at once), then the server's answer */
  var enabled = !!user;
  function askWho() { return req("GET", "auth/me").then(function (r) { return r.ok ? r.json() : null; }).then(function (me) {
    if (!me) { firstIs(user ? "failed" : ""); return; }
    enabled = !!me.enabled;
    if (me.user) {
      /* someone else signed in here: the last one's copy goes (it stays in their account), so two people's notes never mix */
      if (user && user.email !== me.user.email) { forget(); keys().forEach(function (k) { raw.rem.call(LS, k); }); [META, SINCE, DIRTY, WHEN, MISS].forEach(function (k) { raw.rem.call(LS, k); }); jset(USER, me.user); location.reload(); return; }
      var fresh = !user; guest = fresh && !rd("sync:was");
      user = me.user; jset(USER, user); raw.rem.call(LS, "sync:was");
      if (fresh) { raw.rem.call(LS, SINCE); flash = "Signed in. Your progress is saved to your account."; }
      if (flash && box) { toast(flash); flash = ""; }
      pull();
    } else { if (user) signedOut(); firstIs(""); }
    paint();
  }).catch(function () { firstIs(user ? "failed" : ""); }); }
  askWho(); if (!user) setTimeout(function () { if (!user) firstIs(""); }, 4000); /* a guest on a slow line isn't kept waiting */

  function signIn() { location.href = "/login?next=" + encodeURIComponent(location.pathname + location.search); }
  /* lessons are kept in a database of their own (lesson-store.ts) */
  function forget() { try { indexedDB.deleteDatabase("hub-lessons"); indexedDB.deleteDatabase("hub-tasks"); indexedDB.deleteDatabase("hub-sheets"); indexedDB.deleteDatabase("hub-clip"); raw.rem.call(LS, "sync:clip"); raw.rem.call(LS, "sync:pdf-search"); indexedDB.deleteDatabase("hub-pdf-search"); /* the searchable copy of PDFs (features/pdf-search) */ if (window.SheetStore) SheetStore.forget(); else Object.keys(LS).forEach(function (k) { if (k.startsWith("sheet:last:") || k.startsWith("sync:sheet-rev:")) raw.rem.call(LS, k); }); } catch (e) {} }
  /* files too (file-store.ts): what the account has goes from here */
  function files(all: boolean | undefined) { return new Promise(function (ok) { var go = function () { HubFiles.leave(all === true).then(ok, ok); }; if (window.HubFiles) return go(); var s = document.createElement("script"); s.src = "/shared/core/file-store.js"; s.onload = go; s.onerror = ok; document.head.appendChild(s); }); }
  function signOut(del?: string) {
    (del ? req("POST", "auth/delete").then(function (r) { if (r.ok) return files(true); }) : push().then(files as (((value: void) => unknown) | null | undefined)).then(function () { return req("POST", "auth/logout"); })).catch(function () {}).then(function () {
      forget(); keys().forEach(function (k) { raw.rem.call(LS, k); });
      [META, USER, SINCE, DIRTY, WHEN, MISS, "sync:was"].forEach(function (k) { raw.rem.call(LS, k); });
      location.reload();
    });
  }

  /* ---------- the account button and its menu ---------- */
  var flash = /[?&]signin=failed/.test(location.search) ? "Sign-in didn't finish. Try again." : "";
  var box: HTMLSpanElement, btn: HTMLButtonElement, menu: HTMLDivElement, gear: HTMLButtonElement, SV = function (p: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; };
  var MI: any = { gear: SV('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-2.8 1.2v.1a2 2 0 1 1-4 0V21a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.9l.1-.1A1.7 1.7 0 0 0 3 14h-.1a2 2 0 1 1 0-4H3a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.9-2.8l.1.1A1.7 1.7 0 0 0 10 3v-.1a2 2 0 1 1 4 0V3a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.9l-.1.1A1.7 1.7 0 0 0 21 10h.1a2 2 0 1 1 0 4H21a1.7 1.7 0 0 0-1.6 1z"/>'), news: SV('<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7C9 7 7 6 7 4.5S10 2.5 12 7c2-4.5 5-4 5-2.5S15 7 12 7"/>'), out: SV('<path d="M10 4.5H6A1.5 1.5 0 0 0 4.5 6v12A1.5 1.5 0 0 0 6 19.5h4M15 8l4 4-4 4M19 12H9.5"/>') };
  var G = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.500" r="4"/><path d="M4.500 20c1-4 4-5.500 7.500-5.500s6.500 1.500 7.500 5.500"/></svg>';
  var esc = function (s: unknown) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  function build() {
    if (box) return;
    var ctl = document.querySelector(".hub-ctl"); if (!ctl) return;
    var st = document.createElement("style");
    st.textContent =
      ".acct{position:relative;display:inline-flex;gap:8px;align-items:stretch}" +
      ".acct-btn{position:relative;display:inline-flex;align-items:center;gap:8px;white-space:nowrap}.acct.news .acct-btn::after,.acct.news [data-acct=news]::after{content:\"\";flex:none;width:9px;height:9px;border-radius:50%;background:#ff5a3c}.acct.news .acct-btn::after{position:absolute;right:-3px;top:-3px;width:11px;height:11px;box-sizing:content-box;border:2px solid var(--bg,#fff)}.acct.news [data-acct=news]::after{margin-left:auto}.acct-btn svg{width:16px;height:16px;flex:none}" +
      ".hub-ctl .acct-gear{display:inline-grid;place-items:center;flex:none;width:40px;min-width:40px;padding:0}.hub-ctl .acct-gear svg{width:18px;height:18px}.acct-gear[hidden]{display:none!important}" +
      ".acct .notes-btn{flex:none;width:auto;min-width:40px;aspect-ratio:1;padding:0!important;margin:0;display:inline-grid;place-items:center;text-decoration:none;color:var(--ink,#000)}.acct .notes-btn svg{width:19px;height:19px;display:block}.slidebar .acct .notes-btn{border-radius:var(--kr,7px)!important}" +
      ".acct-av{width:22px;height:22px;border-radius:50%;flex:none;object-fit:cover;background:var(--ink,#000);color:var(--bg,#fff);display:inline-grid;place-items:center;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0}" +
      ".acct-nm{overflow:hidden;text-overflow:ellipsis;max-width:14ch}" +
      ".acct-menu{position:absolute;z-index:60;top:calc(100% + 6px);right:0;width:272px;max-width:92vw;padding:6px;background:var(--pop-bg,var(--bg,#fff));color:var(--ink,#000);border:1px solid var(--nb,var(--line,#ccc));border-radius:14px;box-shadow:0 12px 32px rgba(0,0,0,.28);font:400 14px/1.4 var(--f-body,system-ui);text-transform:none;letter-spacing:normal;text-align:left}.acct-menu[hidden]{display:none}" +
      ".acct-who{display:grid;gap:1px;padding:8px 10px 10px}.acct-who b,.acct-who small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.acct-who b{font-size:14.5px}.acct-who small{font-size:12.5px;color:var(--muted,#666)}" +
      ".acct-menu button{display:flex;align-items:center;gap:11px;width:100%;min-height:38px;margin:0;padding:0 10px;border:0;border-radius:9px;background:none;color:inherit;font:500 14px/1.2 var(--f-body,system-ui);text-align:left;cursor:pointer}.acct-menu button:hover,.acct-menu button:focus-visible{background:var(--surface-2,#eee);outline:none}.acct-menu button svg{width:17px;height:17px;flex:none;opacity:.8}.acct-menu hr{height:1px;margin:5px 8px;border:0;background:var(--nb,var(--line,#ddd))}" +
      ".acct-menu .acct-cr{display:grid;grid-template-columns:1fr auto;gap:7px 10px;padding:9px 10px;font-size:13px}.acct-cr:empty{display:none!important}.acct-cr span{color:var(--muted,#666)}.acct-cr b{font-weight:600}.acct-cr i{grid-column:1/3;height:5px;border-radius:9px;background:var(--nb,var(--line,#ddd));overflow:hidden}.acct-cr s{display:block;height:100%;border-radius:9px;background:var(--hi,var(--ink,#111))}" +
      ".acct-toast{position:fixed;z-index:80;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 20px);transform:translateX(-50%);max-width:min(440px,92vw);padding:10px 16px;font-size:14px;background:var(--ink,#111);color:var(--bg,#fff);border-radius:var(--r-in,0);box-shadow:0 10px 30px rgba(0,0,0,.3);text-transform:none;letter-spacing:normal}";
    document.head.appendChild(st);
    box = document.createElement("span"); box.className = "acct";
    btn = document.createElement("button"); btn.type = "button"; btn.className = "btn acct-btn";
    menu = document.createElement("div"); menu.className = "acct-menu"; menu.hidden = true; menu.id = "acct-menu";
    btn.setAttribute("aria-controls", "acct-menu");
    box.appendChild(btn);
    /* the Workspace button sits right of the account button (not on the workspace itself) */
    if (!onWs) {
      var ws = document.createElement("a"); ws.className = "btn notes-btn"; ws.target = "studyhub-notes"; ws.href = "notes"; ws.title = "Notes"; ws.setAttribute("aria-label", "Notes");
      ws.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/></svg>';
      box.appendChild(ws);
    }
    box.appendChild(menu); ctl.prepend(box);
    /* Settings: right of the account */
    gear = document.createElement("button"); gear.type = "button"; gear.className = "btn acct-gear"; gear.title = "Settings"; gear.setAttribute("aria-label", "Settings"); gear.innerHTML = MI.gear; gear.addEventListener("click", function () { api.settings(user ? "" : "look"); }); btn.after(gear);
    btn.addEventListener("click", function () { if (!user) return signIn(); open(menu.hidden as boolean); });
    menu.addEventListener("click", function (e) {
      var a = (e.target as HTMLElement).closest<HTMLInputElement>("[data-acct]"); if (!a) return; var k = a.dataset.acct;
      if (k === "out") { a.disabled = true; a.style.opacity = String(0.5); return signOut(); }
      open(false); if (k === "ai") api.settings("ai"); if (k === "news") api.whatsNew();
    });
    /* composedPath: opening redraws the button, so the clicked element may no longer be inside it */
    document.addEventListener("click", function (e) { if (!menu.hidden && (e.composedPath ? e.composedPath().indexOf(box) < 0 : !box.contains(e.target as Node))) open(false); });
    box.addEventListener("keydown", function (e) {
      if (menu.hidden) return; if (e.key === "Escape") { open(false); btn.focus(); }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); var L = ([] as HTMLElement[]).slice.call(menu.querySelectorAll("button")).filter(function (b) { return b.offsetWidth; }), i = L.indexOf(document.activeElement as HTMLElement), d = e.key === "ArrowDown" ? 1 : -1; L[i < 0 ? (d > 0 ? 0 : L.length - 1) : (i + d + L.length) % L.length].focus(); }
    });
    paint();
    if (flash) { toast(flash); flash = ""; if (/signin=failed/.test(location.search)) history.replaceState(null, "", location.pathname + location.hash); }
  }
  /* the year as a story (wrapped.ts): fetched the first time it's asked for on pages that don't have it */
  function wrapped() {
    if (window.HubWrapped) return HubWrapped.open(); var need = [["NoteClean", "/features/notes/note-clean.js"], ["PetArt", "/features/focus/pet-art.js"], ["HubWrapped", "/features/focus/wrapped.js"]].filter(function (x) { return !window[(x as any)[0]]; });
    wait(need.reduce(function (p, x) { return p.then(function () { return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = x[1]; s.onload = ok as any; s.onerror = no; document.head.appendChild(s); }); }); }, Promise.resolve())).then(function () { HubWrapped.open(); }, function () { toast("That didn\u2019t load. Check your connection."); });
  }
  /* What\u2019s new (news.ts). news(true): there is something they haven\u2019t seen */
  var fresh = false; api.whatsNew = function () { need("HubNews", "/features/news/news.js", function () { HubNews.open(); }); }; api.news = function (v) { fresh = v; if (box) box.classList.toggle("news", !!(fresh && user)); };
  /* Settings (settings.ts), at a section: me, look, ai, act, write, keys, data or about. "agents" is a part of ai; faq, privacy, terms and credits are parts of about */
  api.settings = function (k?, o?) { need("HubSelect", "/shared/ui/select.js", function () { need("HubStates", "/shared/ui/states.js", function () { need("HubSettings", "/features/settings/settings.js", function () { HubSettings.open(k, o); }); }); }); };
  /* the on-screen keyboard, when it was left open */
  addEventListener("load", function () { try { if (window.top !== window.self || !localStorage.getItem("sync:keyboard")) return; } catch (e) { return; } import("/features/keyboard/keyboard.js").then(function (m) { if (!m.isOpen()) m.open(); }).catch(function () { /* no connection */ }); });
  /* the scripts and styles of Settings, before anyone asks, so it opens at once */
  addEventListener("load", function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1500); })(function () { if (window.top === window.self && !document.hidden) need("HubStates", "/shared/ui/states.js", function () { need("HubSettings", "/features/settings/settings.js", function () {}, true); }, true); }, { timeout: 6000 }); });
  /* a new name: kept on the server, then shown everywhere here */
  api.rename = function (name) {
    return fetch("/api/auth/name", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: name }) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.user) throw new Error(j.error || "That didn\u2019t save. Try again."); user = j.user; jset(USER, user); paint(); return user; }); }, function () { throw new Error("That didn\u2019t save. Check your connection."); });
  };
  api.agents = function () { api.settings("agents"); };
  api.signIn = signIn; api.signOut = signOut; api.wrapped = wrapped;
  /* a line along the top while something that was pressed is still on its way; nothing when it comes at once */
  var waits = 0, line: HTMLDivElement = null!;
  function wait(p: Promise<unknown>) {
    var t: number | NodeJS.Timeout = setTimeout(function () { t = 0; waits++; if (!line) { line = document.createElement("div"); line.setAttribute("role", "progressbar"); line.setAttribute("aria-label", "Loading"); line.style.cssText = "position:fixed;top:0;left:0;height:3px;width:36%;z-index:2147483000;border-radius:0 3px 3px 0;background:var(--acc,var(--ink,#54a9ff));pointer-events:none"; } document.body.appendChild(line);
      if (line.animate) line.animate(matchMedia("(prefers-reduced-motion:reduce)").matches ? [{ opacity: .4 }, { opacity: 1 }] : [{ transform: "translateX(-100%)" }, { transform: "translateX(280%)" }], { duration: 1100, iterations: Infinity, easing: "ease-in-out" }); }, 180);
    var end = function () { if (t) clearTimeout(t); else if (!--waits) line.remove(); }; p.then(end, end); return p;
  }
  function hold(c: { ok: (() => void)[]; say: boolean ; no?: (value: unknown) => void }) { wait(new Promise(function (r) { c.ok.unshift(r as (() => void)); c.no = r; })); }
  var coming: Record<string, { ok: (() => void)[]; say: boolean ; no?: () => void }> = {}; function need(has: string, src: string, then: () => void, quiet?: boolean) {
    if ((window as unknown as Record<string, unknown>)[has]) return then(); var c = coming[src]; if (c) { c.ok.push(then); if (!quiet) { c.say = true; if (!c.no) hold(c); } return; } c = coming[src] = { ok: [then], say: !quiet }; if (!quiet) hold(c); var s = document.createElement("script"); s.src = src; s.onload = function () { delete coming[src]; c.ok.forEach(function (f) { f(); }); }; s.onerror = function () { delete coming[src]; s.remove(); if (c.no) c.no(); if (c.say) toast("That didn\u2019t load. Check your connection."); }; document.head.appendChild(s);
  }
  function open(v: boolean) { menu.hidden = !v; btn.setAttribute("aria-expanded", v ? "true" : "false"); if (v) { paint(); credits(); } }
  /* this month's AI credits (src/backend/ai/credits.ts) */
  var cr: { left: number; limit: number } = null!;
  function crRow() { return "<span>AI credits</span><b>" + (cr.left.toLocaleString)("en") + " left</b><i><s style=\"width:" + Math.round(100 * cr.left / (cr.limit || 1)) + '%"></s></i>'; }
  function credits() { fetch("/api/credits", { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) { if (!j) return; cr = j; var e = menu.querySelector(".acct-cr"); if (e) e.innerHTML = crRow(); }).catch(function () { /* offline: nothing to show */ }); }
  function paint() {
    mark();
    if (!box) return;
    box.classList.toggle("news", !!(fresh && user)); box.hidden = !enabled && !user; if (box.hidden) box.after(gear); else btn.after(gear);
    if (!user) { btn.innerHTML = G + "<span>Sign in</span>"; btn.setAttribute("aria-label", "Sign in to save your work"); btn.removeAttribute("aria-expanded"); menu.hidden = true; return; }
    var first = (user.name || user.email || "?").split(" ")[0];
    var av = user.picture ? '<img class="acct-av" alt="" referrerpolicy="no-referrer" src="' + esc(user.picture) + '">' : '<span class="acct-av">' + esc(first[0]) + "</span>";
    btn.innerHTML = av + '<span class="acct-nm">' + esc(first) + "</span>";
    btn.setAttribute("aria-label", "Account: " + (user.name || user.email));
    btn.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
    var it = function (k: string, t: string) { return '<button type="button" data-acct="' + k + '">' + MI[k] + t + "</button>"; };
    menu.innerHTML = '<div class="acct-who"><b>' + esc(user.name) + "</b><small>" + esc(user.email) + '</small></div><button type="button" class="acct-cr" data-acct="ai">' + (cr ? crRow() : "") + "</button><hr>" + it("news", "What\u2019s new") + it("out", "Sign out");
  }
  function toast(t: string) {
    var d = document.createElement("div"); d.className = "acct-toast"; d.setAttribute("role", "status"); d.textContent = t;
    document.body.appendChild(d); setTimeout(function () { d.remove(); }, 4200);
  }
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", build); else build();
  if (location.hash === "#agents") { history.replaceState(null, "", location.pathname + location.search); if (document.body) api.agents(); else addEventListener("DOMContentLoaded", api.agents); }

  api.quick = function (v: boolean) { quick = v; };
})();
