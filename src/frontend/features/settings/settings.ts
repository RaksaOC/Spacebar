/* Settings: one dialog for everything that can be set, and what there is to read about the app. HubSettings.open("look") opens it at a section; sync.ts loads this file the
   first time someone asks for it. What a setting does stays where it was (themes.ts, focus-timer.ts, notes/app, offline.ts, backup.ts,
   connect.ts): this file only shows it and changes the same saved values.
   The admin panel opens it too (admin.ts). It has window.HubAdmin = { user(), signOut() } in place of an account, and only the sections in FOR. */

import type { User } from "@/models/account.ts";
export interface IState {
  me: string;
  look: string;
  ai: string;
  act: string;
  write: string;
  keys: string;
  data: string;
  about: string;
  sun: string;
  moon: string;
  sys: string;
  x: string;
}
export interface LABELState {
  notes: string;
  lesson: string;
  ask: string;
  voice: string;
  photo: string;
  all: string;
  "lesson-make": string;
  teach: string;
  "note-make": string;
  say: string;
}

(function () {
  "use strict";
  var LS = window.localStorage, M = window.HubAdmin, A = M || window.StudyHubSync, FOR = /^(me|look)$/, D: HTMLDialogElement = null!, root: ShadowRoot, main: HTMLElement, now = "", turn = 0, MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent), MOD = MAC ? "\u2318" : "Ctrl+", ALT = MAC ? "\u2325" : "Alt+";
  var esc = function (s: unknown) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  var get = function <T = any>(k: string, d: NoInfer<T>) { try { var v = JSON.parse(LS.getItem(k)!); return v && typeof v === "object" ? v : d; } catch (e) { return d; } }, str = function (k: string) { try { return LS.getItem(k) || ""; } catch (e) { return ""; } };
  var put = function (k: string, v: unknown) { try { if (v === "") LS.removeItem(k); else LS.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) { /* storage blocked */ } };
  var I: any = {
    me: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20c1-4 4-5.5 7.5-5.5s6.5 1.5 7.5 5.5"/>', look: '<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.5 0 2-1 1.6-2.2-.5-1.5.3-2.8 2-2.8h1.9c1.9 0 3-1.3 3-3.2 0-5-3.8-8.8-8.5-8.8z"/><path d="M8 11h.01M11 7.5h.01M15.5 8.5h.01" stroke-width="2.8"/>',
    ai: '<path d="M12 3.5l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2z"/>', act: '<rect x="3.5" y="4.5" width="17" height="16" rx="2.5"/><path d="M3.5 9.5h17M8 2.5v4M16 2.5v4M8 13.5h.01M12 13.5h.01M16 13.5h.01M8 17h.01M12 17h.01" />',
    write: '<path d="M4 20h4L19 9l-4-4L4 16zM13.5 6.5l4 4"/>', keys: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8"/>',
    data: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.5 6v12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8V6M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>', about: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>', moon: '<path d="M20.4 14.5A8.5 8.5 0 0 1 9.5 3.6a8.5 8.5 0 1 0 10.9 10.9z"/>', sys: '<rect x="3" y="4.5" width="18" height="12" rx="2"/><path d="M9 20h6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  var ic = function (n: string) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + "</svg>"; };
  function el<K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, h?: string | number | null) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h as string; if (t === "button") (e as HTMLInputElement).type = "button"; return e; }
  var asked: Record<string, Promise<unknown>> = {}; function load(has: string, src: string) { return (window as unknown as Record<string, unknown>)[has] ? Promise.resolve() : asked[src] || (asked[src] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { delete asked[src]; no(); }; document.head.appendChild(s); })); }

  /* ---------- the controls ---------- */
  function row(name: any, sub: string, c?: HTMLElement) { var r = el("div", "r"), t = el("span", "", "<b>" + esc(name) + "</b>" + (sub ? "<small>" + esc(sub) + "</small>" : "")); r.appendChild(t); if (c) { r.appendChild(c); if (c.tagName === "HUB-SELECT" || c.tagName === "BUTTON" && !c.textContent.trim()) c.setAttribute("aria-label", name); } main.appendChild(r); return r; }
  function btn(t: string, f: (b: HTMLInputElement) => void, cls?: string) { var b = el("button", "keycap" + (cls ? " " + cls : ""), esc(t)); b.addEventListener("click", function () { f(b as unknown as HTMLInputElement); }); return b; }
  function toggle(on: boolean, f: (v: any) => void) { var b: any = el("button", "sw"); b.setAttribute("role", "switch"); b.setAttribute("aria-checked", !!on); b.addEventListener("click", function () { on = !on; b.setAttribute("aria-checked", on); var r: any = f(on); if (r && r.then) r.then(function (v: any) { on = !!v; b.setAttribute("aria-checked", on); }); }); b.set = function (v: any) { on = !!v; b.setAttribute("aria-checked", on); }; return b; }
  function pick(list: (string | number)[][], v: string, f: (v: any) => void) { var s = el("hub-select" as any); list.forEach(function (o) { var x = el("option"); x.value = o[0] as string; x.textContent = o[1] as string; x.selected = String(o[0]) === String(v); s.appendChild(x); }); s.addEventListener("change", function () { f((s as HTMLInputElement).value); }); return s; }
  /* one of a few; arrow keys move between them */
  function group(box: HTMLDivElement, name: string, v: string | undefined, f: (v: string) => void) {
    var B = ([] as HTMLElement[]).slice.call(box.children), set = function (x: string | undefined) { v = x; B.forEach(function (b) { var on = b.dataset.v === v; b.setAttribute("aria-checked", on); b.tabIndex = on ? 0 : -1; }); }; box.setAttribute("role", "radiogroup"); box.setAttribute("aria-label", name); B.forEach(function (b) { b.setAttribute("role", "radio"); }); set(v);
    box.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("[data-v]"); if (b) { set(b.dataset.v); f(v!); } });
    box.addEventListener("keydown", function (e) { var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key], i = B.indexOf(root.activeElement as HTMLElement); if (!d || i < 0) return; e.preventDefault(); var n = B[(i + d + B.length) % B.length]; n.focus(); n.click(); }); return box;
  }
  function seg(name: string, list: string[][], v: string, f: (v: string) => void) { return group(el("div", "seg", list.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + (o[2] ? ic(o[2]) : "") + esc(o[1]) + "</button>"; }).join("")), name, v, f); }
  function step(v: number, lo: number, hi: number, unit: string, f: (v: number) => void) { var b = el("div", "st", '<button type="button" aria-label="Less">\u2212</button><output></output><button type="button" aria-label="More">+</button>'), o = b.children[1], say = function () { o.textContent = v + " " + unit; }; say(); b.addEventListener("click", function (e) { var i = ([] as HTMLElement[]).indexOf.call(b.children, (e.target as HTMLElement).closest("button")!); if (i < 0) return; var d = i ? 1 : -1; v = Math.max(lo, Math.min(hi, v + d * (v + (d > 0 ? 0 : -1) >= 10 ? 5 : 1))); say(); f(v); }); return b; }
  function head(t: string) { main.appendChild(el("h3", "", esc(t))); }
  function toast(t: string) { var d = el("div", "acct-toast"); d.setAttribute("role", "status"); d.textContent = t; d.style.zIndex = String(9); (root.querySelector("dialog") || document.body).appendChild(d); d.style.cssText += ";position:fixed;left:50%;bottom:24px;transform:translateX(-50%);max-width:min(440px,92vw);padding:10px 16px;border-radius:10px;font-size:14px;background:var(--ink);color:var(--bg);box-shadow:0 10px 30px rgba(0,0,0,.3)"; setTimeout(function () { d.remove(); }, 4200); }

  /* the name in the account, and a pencil that turns it into a text box */
  function myName(me: HTMLDivElement, u: User) {
    var b = me.querySelector("b"), pen = el("button", "pen", ic("write")); pen.title = "Change name"; pen.setAttribute("aria-label", "Change name"); me.appendChild(pen);
    pen.addEventListener("click", function () {
      var i = el("input", "nm"), busy = false, over = false; i.type = "text"; i.maxLength = 60; i.value = u.name || ""; i.setAttribute("aria-label", "Your name"); i.autocomplete = "name"; b.hidden = pen.hidden = true; b.parentNode!.insertBefore(i, b); i.focus(); i.select();
      function end(back: boolean) { if (over) return; over = true; i.remove(); b.hidden = pen.hidden = false; if (back) pen.focus(); }
      function save(back?: boolean) {
        var v = i.value.replace(/\s+/g, " ").trim(); if (busy || over) return; if (!v || v === u.name) return end(back!); busy = true; i.disabled = true; me.setAttribute("aria-busy", "true");
        A.rename!(v).then(function (x: any) { u = x; b.textContent = x.name as (string | null); me.removeAttribute("aria-busy"); var p = me.querySelector("i"); if (p) p.textContent = x.name[0]; end(back!); }, function (e: { message: string }) { busy = false; i.disabled = false; me.removeAttribute("aria-busy"); toast(e.message); i.focus(); });
      }
      i.addEventListener("keydown", function (e) { if (e.isComposing) return; if (e.key === "Enter") { e.preventDefault(); save(true); } if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); end(true); } }); i.addEventListener("blur", function () { if (!busy) save(); });
    });
  }

  /* ---------- the sections ---------- */
  /* a switch: the colour of its stem and of its housing. And the profiles of keycap.css */
  var CAPS = [["space", "Spacebar"], ["cherry", "Cherry"], ["oem", "OEM"], ["sa", "SA"], ["mt3", "MT3"], ["kat", "KAT"], ["dsa", "DSA"], ["xda", "XDA"], ["mda", "MDA"], ["low", "Low profile"], ["pudding", "Pudding"], ["type", "Typewriter"]];
  var IN = function () { return !!A.user(); }, LABEL: Record<string, string> = { notes: "Notes AI", lesson: "Lesson AI", ask: "Ask first", voice: "Voice notes", photo: "Photo to text", all: "Ask all my notes", "lesson-make": "Making lessons", teach: "Teach it back", "note-make": "Turn into", say: "Voices" };
  /* the profiles: each tile wears its own */
  function keycaps() {
    var R = document.documentElement, k = el("div", "kbc", CAPS.map(function (c) { return '<button type="button" data-v="' + c[0] + '" data-caps="' + c[0] + '"><i aria-hidden="true"><b class="keycap">Q</b><b class="keycap">W</b><b class="keycap go">\u21b5</b></i><span>' + c[1] + "</span></button>"; }).join("")); head("Keycaps");
    main.appendChild(group(k, "Keycaps", R.getAttribute("data-caps") || "space", function (v: string | number | boolean) {
      if (v === "space") R.removeAttribute("data-caps"); else R.setAttribute("data-caps", v); put("hub-caps", v === "space" ? "" : v);
      ([] as HTMLElement[]).forEach.call(k.querySelectorAll('[data-v="' + v + '"] .keycap'), function (b, i) { setTimeout(function () { b.classList.add("hit"); if (window.HubSound && HubSound.prefs().on) HubSound.tap(i === 2 ? "enter" : 1); setTimeout(function () { b.classList.remove("hit"); }, 110); }, i * 90); });
    }));
  }
  function sounds(box: HTMLElement) {
    var H = HubSound, p = H.prefs(), vol = el("input"), was = main; main = box;
    /* a click plays a few keys, on or off */
    var g = el("div", "kbs", H.switches.map(function (s) { return '<button type="button" data-v="' + s[0] + '">' + H.look(s[0]) + "<span><b>" + esc(s[1]) + "</b><small>" + s[2] + "</small></span></button>"; }).join("")); main.appendChild(group(g, "Switches", p.sw, function (v: string | number | boolean | undefined) { H.set("sw", v); H.run(v as string); }));
    vol.type = "range"; vol.min = String(5); vol.max = String(100); vol.value = p.vol; vol.setAttribute("aria-label", "Volume"); vol.addEventListener("input", function () { H.set("vol", +vol.value); }); vol.addEventListener("change", function () { H.run(H.prefs().sw); }); row("Volume", "", vol); main = was;
    return { on: function () { return H.prefs().on; }, set: function (v: string | number | boolean | undefined) { H.set("on", v); if (v) H.run(H.prefs().sw); } };
  }
  /* a part of a section with a switch of its own, faded while that is off. What is in it comes when it is nearly in sight.
     get: its scripts, or a function that fetches them; fill(box, say) puts it there and gives { on(), set(v) }; it calls say() when it may have been turned on or off in another way */
  function part(name: string, on: boolean, get: string[][] | (() => Promise<typeof import("/features/keyboard/keyboard.ts")>), fill: (box: HTMLElement, m: { inside: () => any; isOpen: () => any; open: (a0: (t: string) => void) => void; }) => { on: () => any; set: (v: any) => void; }) {
    var p = el("section", "pt"), box = el("div", "in"), api: { on: () => any; set: (v: string) => void } = null!, wait: any = null, sw = toggle(on, function (v: string) { p.classList.toggle("off", !v); bring().then(function () { api.set(v); say(); }, function () { say(); }); }), h = el("div", "pt-h", "<h3>" + esc(name) + "</h3>"); sw.setAttribute("aria-label", name); h.appendChild(sw); p.append(h, box); p.classList.toggle("off", !on); main.appendChild(p);
    function say() { var v = api ? !!api.on() : false; if (sw.getAttribute("aria-checked") !== String(v)) sw.set(v); p.classList.toggle("off", !v); }
    function bring() {
      return wait || (wait = ((typeof get === "function" ? get() : get.reduce(function (q: any, f: any) { return q.then(function () { return load(f[0], f[1]); }); }, Promise.resolve()))).then(function (m: { inside: () => any; isOpen: () => any; open: (a0: (t: string) => void) => void }) { box.textContent = ""; api = typeof get === "function" ? fill(box, m) : fill(box, function () { if (api) say(); } as any); say(); }, function (e: unknown) { wait = null; box.replaceChildren(HubStates.problem(new TypeError("no script"), bring)); throw e; }));
    }
    box.appendChild(HubStates.skeleton("list", 3)); var eye = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { eye.disconnect(); bring().catch(function () { /* the box says so */ }); } }, { root: main, rootMargin: "400px" }); eye.observe(p);
  }
  /* something that is styled by the page: it stays outside the shadow root, and shows in the box */
  var slots = 0; function light(box: HTMLElement, x: HTMLDivElement) { var s = el("slot"); s.name = x.slot = "p" + ++slots; root.host.appendChild(x); box.appendChild(s); }
  /* the pages about the app, all written out one below the other, with their names on top to go to one. part: the one to begin at */
  var ABOUT = [["about", "About"], ["faq", "Questions"], ["privacy", "Privacy"], ["terms", "Terms"], ["credits", "Credits"]], goTo: ((k: string) => void) = null!;
  function about(part: string) {
    need("HubInfo", "/features/info/info.js", function () {
      var at: { k: string; el: HTMLElement; b: HTMLDivElement } = null!, bar = el("nav", "jp", ABOUT.map(function (x) { return '<button type="button" data-p="' + x[0] + '">' + x[1] + "</button>"; }).join("")), P = ABOUT.map(function (x) { var p = el("section", "inf", x[0] === "about" ? "" : "<h3>" + x[1] + "</h3>"), b = el("div"); p.dataset.p = x[0]; p.append(b); return { k: x[0], el: p, b: b }; });
      bar.setAttribute("aria-label", "About"); main.append(bar); P.forEach(function (p) { main.append(p.el); fill(p); });
      P[0].el.prepend(row("Take the tour", "", btn("Start", function () { try { sessionStorage.setItem("hub-tour", "{}"); } catch (e) { return fail(); } location.href = "/projects"; })), row("What\u2019s new", "", btn("Play", function () { close(); A.whatsNew!(); })));
      function fill(p: { k: string; el: HTMLElement; b: HTMLDivElement }) { HubInfo.into(p.b, "/" + p.k).then(keep, function () { var n = el("div"); p.b.replaceWith(n); p.b = n; n.appendChild(HubStates.problem(new TypeError("no page"), function () { var m = el("div"); p.b.replaceWith(m); p.b = m; fill(p); })); }); }
      /* the ones above it still get longer while they load: it stays where it was asked for, until someone scrolls */
      function keep() { if (at && bar.isConnected) { main.scrollTop = at === P[0] ? 0 : at.el.getBoundingClientRect().top - bar.getBoundingClientRect().bottom + main.scrollTop; } mark(); }
      function mark() { var y = bar.getBoundingClientRect().bottom + 24, now = P[0]; P.forEach(function (p) { if (p.el.getBoundingClientRect().top <= y) now = p; }); if (main.scrollTop + main.clientHeight > main.scrollHeight - 4) now = P[4]; if (at) now = at; ([] as HTMLElement[]).forEach.call(bar.children, function (b) { if (b.dataset.p === now.k) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); }); }
      goTo = function (k) { at = P.filter(function (p) { return p.k === k; })[0] || P[0]; keep(); };
      bar.addEventListener("click", function (e) { var b = (e.target as HTMLElement).closest("button"); if (b) goTo(b.dataset.p!); }); ["wheel", "touchmove", "keydown", "pointerdown"].forEach(function (t) { main.addEventListener(t, function (e) { if (bar.isConnected && !bar.contains(e.target as Node)) at = null!; }, { passive: true }); }); main.addEventListener("scroll", function () { if (bar.isConnected) mark(); }, { passive: true });
      goTo(part);
    });
  }
  /* what a guest has of the guest space */
  function guest() {
    var box = el("div", "by"); main.appendChild(box); load("HubGuest", "/shared/core/guest.js").then(function () { return load("HubFiles", "/shared/core/file-store.js"); }).then(function () { return HubGuest.count(); }).then(function (u) {
      var X = HubGuest.MAX, line = function (n: string, v: number, max: number, t: string) { return "<span>" + n + '</span><i><s style="width:' + Math.min(100, Math.round(100 * v / max)) + '%"></s></i><b>' + t + "</b>"; };
      box.innerHTML = line("Notes", u.notes, X.notes, u.notes + " of " + X.notes) + line("Files", u.files, X.files, u.files + " of " + X.files) + line("Writing", u.chars, X.chars, Math.min(100, Math.floor(100 * u.chars / X.chars)) + "%");
    }).catch(fail);
  }
  function mb(b: number) { var m = b / 1048576; return !b ? "0 MB" : m >= 1024 ? +(m / 1024).toFixed(1) + " GB" : m >= 10 ? Math.round(m) + " MB" : m >= .1 ? +m.toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB"; }
  /* the search in PDFs (pdf-search/pdf-search.ts): the switch, how far it is, and what can be done with what it read */
  function pdfs(box: HTMLElement, say: any) {
    var H = HubPdfSearch, want: boolean | null = null, was = main, due: any = 0, busy = false, again = false, cap = function (t: string) { return t.charAt(0).toUpperCase() + t.slice(1); }, are = function (x: number, one: string, more: string) { return x.toLocaleString("en") + " " + (x === 1 ? one : more); };
    box.before(el("p", "sub", H.supported ? "Search text in indexed PDFs on Home and in Studio. The index stays in this browser and is never sent anywhere. Open older PDFs or choose Index available PDFs to include them. New ones up to 20 MB and 300 pages are indexed automatically, and larger ones up to 50 MB and 2,000 pages when you choose that." : "This browser can\u2019t read PDFs for the search. A newer Chrome, Edge, Firefox or Safari can.")); box.hidden = true; box.classList.add("pdfs"); main = box;
    var g = el("div", "by", '<span>PDFs</span><i aria-hidden="true"><s></s></i><b></b><span>Storage</span><i aria-hidden="true"><s></s></i><b></b>'), B = g.querySelectorAll("b"), L = g.querySelectorAll("s"), c: any = null; box.appendChild(g);
    var hold = btn("Pause indexing", function () { run(c && c.paused ? H.resumeIndexing() : H.pauseIndexing()); }), all = btn("Index available PDFs", function () { run(H.indexAvailable()); }) as unknown as HTMLButtonElement, wipe = btn("Clear search index", function (b) { if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Clear it now?"; b.classList.add("bad"); setTimeout(calm, 5000); return; } calm(); run(H.clearAllPdfIndexes().then(function () { toast("The search index is empty. Your PDFs are still here."); })); });
    function calm() { delete wipe.dataset.sure; wipe.textContent = "Clear search index"; wipe.classList.remove("bad"); }
    var r1 = row("Reading", " ", hold), r2 = row("PDFs you already have", " ", all); row("Search index", "Deletes what was read. Your PDFs stay", wipe); var how = r1.querySelector("small")!, rest = r2.querySelector("small")!, more = el("p", "sub"); how.innerHTML = '<span role="status"></span> <span></span>'; box.appendChild(more); main = was;
    function run(p: Promise<unknown>) { p.catch(function () { toast("That didn\u2019t work. Try again."); }).then(paint); }
    function text(e: Element, t: string) { if (e.textContent !== t) e.textContent = t; }
    /* one look at a time, and the last one always comes */
    function soon() { if (!box.isConnected) return bye(); if (!due) due = setTimeout(function () { due = 0; paint(); }, 250); }
    function paint() {
      var on = want == null ? H.enabled() : want; box.hidden = !on; if (!on || want != null) return; if (busy) { again = true; return; } busy = true;
      Promise.all([H.getIndexCoverage(), H.getStorageUsage().catch(function () { return null; })]).then(function (a) { if (box.isConnected && H.enabled()) show(a[0], a[1]); }, function () { text(how.children[0], "This can\u2019t be shown right now"); }).then(function () { busy = false; if (again) { again = false; paint(); } });
    }
    function show(v: Awaited<ReturnType<typeof H.getIndexCoverage>>, u: Awaited<ReturnType<typeof H.getStorageUsage>> | null) {
      c = { paused: v.paused }; var read = v.indexed + v.partial, S = v.skipped, left = Math.max(0, v.local - read - v.waiting - S.size - S.password - S.text - S.unsupported - S.failed - S.storage), full = v.state === "storage-full", T: string[] = [], no: string[] = [];
      text(B[0], read.toLocaleString("en") + " of " + v.eligible.toLocaleString("en")); L[0].style.width = (v.eligible ? Math.round(100 * read / v.eligible) : 0) + "%"; text(B[1], u ? mb(u.bytes) + " of " + mb(u.budget) : "\u2013"); L[1].style.width = (u ? Math.min(100, Math.round(100 * u.bytes / (u.budget || 1))) : 0) + "%";
      text(how.children[0], v.state === "failed" ? "The index can\u2019t be opened in this browser right now" : v.state === "unsupported" ? "This browser can\u2019t read PDFs for the search" : v.paused ? "Paused" + (v.waiting ? ". " + are(v.waiting, "PDF waits", "PDFs wait") : "") : full ? "There\u2019s no more room for the index" : v.state === "indexing" ? are(v.waiting, "PDF to go", "PDFs to go") : v.waiting ? are(v.waiting, "PDF waits", "PDFs wait") + " until you\u2019re online" : read ? "Done. " + are(v.pages, "page", "pages") + " can be searched" : "Nothing to read right now"); text(how.children[1], v.now && !v.paused ? "Page " + Math.min(v.now.page, v.now.pages || v.now.page).toLocaleString("en") + (v.now.pages ? " of " + v.now.pages.toLocaleString("en") : "") : "");
      text(hold, v.paused ? "Resume indexing" : "Pause indexing"); text(rest, left ? are(left, "PDF isn\u2019t", "PDFs aren\u2019t") + " read yet" : "None left to read"); all.disabled = !left;
      if (v.partial) T.push(are(v.partial, "is", "are") + " only partly searchable: some words in " + (v.partial === 1 ? "it" : "them") + " are hidden or can\u2019t be read."); if (v.cloud.files) T.push(are(v.cloud.files, "is", "are") + " only in your account (" + mb(v.cloud.bytes) + "). Open one to have it read.");
      if (S.password) no.push(are(S.password, "has", "have") + " a password"); if (S.text) no.push(are(S.text, "has", "have") + " no text, like a scan"); if (S.size) no.push(are(S.size, "is", "are") + " too big"); if (S.storage) no.push(are(S.storage, "has", "have") + " no room"); if (S.unsupported + S.failed) no.push(S.unsupported + S.failed + " couldn\u2019t be read"); if (no.length) T.push("Not searchable: " + no.join(", ") + "."); text(more, T.map(cap).join(" "));
    }
    var bye = H.subscribe(soon); paint();
    return { on: function () { return want == null ? H.enabled() : want; }, set: function (v: boolean) { if (!H.supported) return toast("This browser can\u2019t read PDFs for the search."); want = v; paint(); (v ? H.enable() : H.disable()).then(function () { if (!v) toast("PDF search is off. What it read is deleted, your PDFs are still here."); }, function () { toast("PDF search can\u2019t be turned " + (v ? "on" : "off") + " here right now."); }).then(function () { want = null; say(); paint(); }); } };
  }
  /* is everything in the account? */
  function syncRow() {
    if (!StudyHubSync.user()) return void row("Sync", StudyHubSync.local ? "Off. Everything stays on this computer" : "Off. Everything stays in this browser", btn("Sign in", function () { A.signIn!(); }));
    var bad = false, b = btn("Sync now", function () { b.disabled = true; bad = false; say(); StudyHubSync.now().then(function (ok) { bad = !ok; b.disabled = false; say(); }); }) as HTMLButtonElement, r = row("Sync", " ", b), sub = r.querySelector("small")!;
    function say() {
      var s = StudyHubSync.state(), m = Math.floor((Date.now() - s.when) / 60000), left = s.waiting + (s.waiting === 1 ? " change" : " changes"), ago = !s.when ? "Not synced yet" : m < 1 ? "Synced just now" : m < 60 ? "Synced " + m + " min ago" : "Last synced " + new Date(s.when).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
      sub.textContent = b.disabled ? "Syncing\u2026" : !navigator.onLine ? "You\u2019re offline. " + (s.waiting ? left + " will sync when you\u2019re back" : ago) : bad ? "Couldn\u2019t sync. " + (s.waiting ? left + " saved here, waiting" : "Try again in a moment") : s.waiting ? left + " on the way" : ago;
    }
    say(); var on = ["hub-sync", "online", "offline"], see = function () { if (!r.isConnected) return on.forEach(function (e) { removeEventListener(e, see); }); say(); }; on.forEach(function (e) { addEventListener(e, see); });
  }
  var S: [string, string, (o: string) => void][] = [
    ["me", "Account", function () {
      var u = A.user(); if (!u) { row("You\u2019re not signed in", StudyHubSync.local ? "Everything stays on this computer. Sign in to sync it" : "Your notes stay in this browser", btn("Sign in", function () { A.signIn!(); }, "go")); if (!StudyHubSync.local) guest(); return; }
      var me = el("div", "me", (/^https:/.test(u.picture || "") ? '<img alt="" referrerpolicy="no-referrer" src="' + esc(u.picture) + '">' : "<i>" + esc((u.name || u.email || "?")[0]) + "</i>") + "<span><b>" + esc(u.name || "") + "</b><small>" + esc(u.email || "") + "</small></span>"); main.appendChild(me); if (M) return void row("Sign out", "", btn("Sign out", function () { close(); M.signOut(); })); myName(me, u);
      row("Wrapped", "Your year in study", btn("Open", function () { close(); A.wrapped!(); }));
      row("Sign out", "Your notes stay in your account", btn("Sign out", function (b) { b.disabled = true; A.signOut(); }));
      row("Delete account", "Everything in it goes, for good", btn("Delete", function (b) { if (!b.dataset.sure) { b.dataset.sure = String(1); b.textContent = "Delete everything?"; b.classList.add("bad"); setTimeout(function () { if (b.disabled) return; delete b.dataset.sure; b.textContent = "Delete"; b.classList.remove("bad"); }, 4000); return; } b.disabled = true; b.textContent = "Deleting\u2026"; A.signOut(true); }));
    }],
    ["look", "Appearance", function () {
      var L = window.HubLooks; if (!L) return;
      row("Mode", "", seg("Mode", [["light", "Light", "sun"], ["dark", "Dark", "moon"], ["", "System", "sys"]], L.mode(), function (v) { L.setMode(v); paintLooks(); }));
      var g = el("div", "lk", L.list.map(function (l) { return '<button type="button" data-v="' + l.id + '" title="' + esc(l.note) + '"><i></i><span>' + esc(l.name) + "</span></button>"; }).join("")); head("Theme"); main.appendChild(group(g, "Theme", L.now(), function (v: string) { L.choose(v); }));
      function paintLooks() { ink(); ([] as HTMLElement[]).forEach.call(g.children, function (b, i) { var c = L.list[i].sw[L.dark() ? "d" : "l"], s = (b.firstChild as HTMLElement).style; s.setProperty("--a", c[0]); s.setProperty("--b", c[1]); s.setProperty("--c", L.list[i].id ? c[2] : c[1]); }); } paintLooks();
      keycaps(); if (M) return;
      part("Switch sounds", !!get("hub-sound", {} as { on?: any }).on, [["HubSound", "/shared/ui/sound.js"]], sounds);
      part("On-screen keyboard", !!document.querySelector(".kb"), function () { return import("/features/keyboard/keyboard.js"); }, function (box, m) { light(box, m.inside()); return { on: m.isOpen, set: function (v: any) { if (v !== m.isOpen()) m.open(toast); } }; });
      var dock = ["HubDock", "/shared/ui/dock-card.js"], pets = get("hub-pets", {} as { hide?: number; on?: any });
      part("Pets", !pets.hide && !!(pets.on || []).length, [dock, ["PetArt", "/features/focus/pet-art.js"], ["HubPet", "/features/focus/pet.js"]], function (box, say) { light(box, HubPet.inside(say)); return { on: HubPet.shown, set: HubPet.show }; });
      part("Background", !!get("hub-ambience", {} as { id?: string | undefined }).id, [dock, ["HubAmbience", "/features/focus/ambience.js"]], function (box, say) { light(box, HubAmbience.inside(say)); return { on: function () { return !!HubAmbience.id(); }, set: HubAmbience.show }; });
    }],
    ["ai", "AI", function (o) {
      var box = el("div"), ag: ChildNode | null; if (IN()) main.appendChild(box);
      if (IN()) HubStates.load(box, { wait: "page", n: 6, small: true, get: function () { return HubStates.fetch("/api/credits"); }, show: function (j: any) {
        var n = function (x: number) { return x.toLocaleString("en"); }, by = j.by || [], top = by.length ? by[0].n : 1;
        box.innerHTML = '<p class="big"><b>' + n(j.left) + "</b><span>of " + n(j.limit) + ' credits left</span></p><i class="bar"><s style="width:' + Math.round(100 * j.left / (j.limit || 1)) + '%"></s></i><p class="sub">Starts again on ' + new Date(j.resets).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" }) + "</p>" +
          (by.length ? '<h3>This month</h3><div class="by">' + by.map(function (x: { tool: string; n: number }) { return "<span>" + esc(LABEL[x.tool] || x.tool) + '</span><i><s style="width:' + Math.max(3, Math.round(100 * x.n / top)) + '%"></s></i><b>' + n(x.n) + "</b>"; }).join("") + "</div>" : "");
      } });
      /* the AI agents that can get into the notes, and how to add one */
      head("Agents"); ag = main.lastChild; (ag as HTMLElement).classList.add("ag"); need("HubConnect", "/features/account/connect.js", function () { var b = el("div"); main.appendChild(b); HubConnect.into(b); if (o === "agents") (ag as HTMLElement).scrollIntoView(); });
    }],
    ["act", "Activity", function () {
      need("HubFocus", "/features/focus/focus-timer.js", function () { var F = HubFocus, h = el("div", "heat", F.stats()), s: any = F.prefs(); if (!root.getElementById("ft-css")) { var c = document.getElementById("ft-css"); if (c) root.insertBefore(c.cloneNode(true), D); } main.appendChild(h);
        head("Focus timer"); [["f", "Focus"], ["s", "Short break"], ["l", "Long break"]].forEach(function (x) { row(x[1], "", step(s[x[0]], 1, 180, "min", function (v) { F.set(x[0], v); })); });
        row("Sound when time is up", "", toggle(s.sound, function (v: number) { F.set("sound", v); })); if (window.Notification) row("Notification when time is up", "", toggle(s.note, function (v: number) { return F.set("note", v); }));
      });
    }],
    ["write", "Notes", function () {
      var U = window.StudyHubNotes && StudyHubNotes.pref, u: any = get("hub-notes-ui", {}), val = function (k: string) { return U ? U(k) : u[k] == null ? k === "pairs" || /spell|gram|deep/.test(k) && !matchMedia("(pointer:coarse)").matches : !!(u as Record<string, any>)[k]; }, set = function (k: string) { return function (v: any) { if (U) return void U(k, v); u = get("hub-notes-ui", {}); (u as Record<string, any>)[k] = v; put("hub-notes-ui", u); }; };
      row("Check spelling", "", toggle(val("spell"), set("spell"))); row("Check grammar", "", toggle(val("gram"), set("gram"))); if (!matchMedia("(pointer:coarse)").matches) row("Deeper grammar check", "29 MB", toggle(val("deep"), set("deep"))); row("Lines under headings", "", toggle(val("hLine"), set("hLine"))); row("Close brackets", "", toggle(val("pairs"), set("pairs"))); row("Copy on select", "", toggle(val("selcopy"), set("selcopy"))); row("Full width page", "", toggle(val("wide"), set("wide")));
      head("Voice"); row("Language you speak in voice notes", "", pick([["Auto", "Any language"], ["English", "English"], ["Khmer", "Khmer"]], str("hub-voice-lang") || "Auto", function (v: string) { put("hub-voice-lang", v); }));
      row("Speed when listening to a lesson", "From the next lesson you open", pick([.75, .9, 1, 1.1, 1.25, 1.5, 1.75, 2].map(function (r) { return [r, r + "\u00d7"]; }), get("tts-settings", {} as { rate?: number }).rate || 1, function (v: number) { var t = get("tts-settings", {} as { rate?: number }); t.rate = +v; put("tts-settings", t); }));
    }],
    ["keys", "Shortcuts", function (o) {
      var N = [["Bold", MOD + "B"], ["Italic", MOD + "I"], ["Underline", MOD + "U"], ["Strike through", MOD + "Shift+X"], ["Link", MOD + "K"], ["Highlight", MOD + "Shift+H"], ["Heading 1, 2, 3", MOD + ALT + "1 / 2 / 3"], ["Text", MOD + ALT + "0"], ["Bullet list", MOD + "Shift+8"], ["Numbered list", MOD + "Shift+7"], ["Checklist", MOD + "Shift+9"],
        ["Indent / outdent in lists", "Tab / Shift+Tab"], ["Next table cell", "Tab"], ["Undo / redo", MOD + "Z / " + (MAC ? "\u21e7\u2318Z" : "Ctrl+Y")], ["Find and replace", MOD + "F"], ["AI assistant", MOD + "J"], ["New note", "Alt+N"], ["Show or hide the list", MOD + "\\"], ["Focus mode", MOD + "Shift+."], ["Blocks menu", "/"], ["Heading", "# then space"], ["Bullet list", "- then space"], ["Numbered list", "1. then space"], ["Checklist", "[] then space"],
        ["Quote", "> then space"], ["Code block", "```"], ["Run a code block", MOD + "Enter"], ["Equation", MAC ? "\u2325=" : "Alt+="], ["Divider", "--- then Enter"], ["Bold / italic", "**text** / _text_"], ["Code / highlight", "`text` / ==text=="], ["Equation while typing", "$x^2$"],
        ["All commands", MOD + "Shift+P"], ["Move the line", ALT + "\u2191 / \u2193"], ["Copy the line up or down", "Shift+" + ALT + "\u2191 / \u2193"], ["Delete the line", MOD + "Shift+K"], ["New line below / above", MOD + "Enter / " + MOD + "Shift+Enter"], ["Copy or cut the line", MOD + "C / " + MOD + "X"], ["Select the line", MOD + "L"],
        ["Select the next same word", MOD + "D"], ["Select all the same words", MOD + "Shift+L"], ["One more cursor", ALT + "click"], ["Cursor above / below", MOD + ALT + "\u2191 / \u2193"], ["Indent / outdent", MOD + "] / " + MOD + "["], ["Comment in code", MOD + "/"], ["Put in brackets", "Select, then ("]];
      var box = el("div", "ks"), show = function (v: string) { (v === "les" ? load("AnnTools", "/features/lessons/frame/ann-tools.js") : Promise.resolve()).then(function () { var K = v === "les" ? AnnTools.TOOLS.map(function (t) { return [t.n, t.k]; }).concat([["Back to Select", "Esc"], ["Undo / redo", MOD + "Z / " + (MAC ? "\u21e7\u2318Z" : "Ctrl+Y")], ["Search this lesson", "Space or /"], ["AI assistant", MOD + "J"], ["Show or hide the list", MOD + "\\"], ["New note", "Alt+N"]]) : N; box.innerHTML = K.map(function (k) { return "<div><span>" + esc(k[0]) + "</span><kbd>" + esc(k[1]) + "</kbd></div>"; }).join(""); }, fail); };
      var s = seg("Shortcuts for", [["note", "Notes"], ["les", "Lessons"]], o || "note", show); s.style.width = "max-content"; main.appendChild(s); main.appendChild(box); show(o || "note");
    }],
    ["data", "Data", function () {
      if (window.StudyHubSync) syncRow();
      /* how much of their storage is used (src/backend/files/space.ts), and the files that aren't in the account yet */
      if (window.StudyHubSync && StudyHubSync.user()) { var fr = el("div", "sto"); main.appendChild(fr); var paintF = function () { HubStates.load(fr, { wait: "page", n: 3, small: true, get: function () { return load("HubFiles", "/shared/core/file-store.js").catch(function () { throw new TypeError("no script"); }).then(function () { return Promise.all([HubStates.fetch("/api/my-files"), HubFiles.loose()]); }); }, show: function (x: any) {
        var was = main, j = x[0], full = j.used >= j.max, K = [["files", "Files"], ["notes", "Notes"], ["lessons", "Lessons"]]; main = fr; fr.innerHTML = '<p class="big"><b>' + mb(j.used) + "</b><span>of " + mb(j.max) + ' used</span></p><i class="bar kinds">' + K.map(function (k) { return j.by[k[0]] ? '<s class="' + k[0] + '" style="width:' + Math.min(100, 100 * j.by[k[0]] / Math.max(j.max, j.used)) + '%"></s>' : ""; }).join("") + '</i><p class="lg">' + K.map(function (k) { return '<span><i class="' + k[0] + '"></i>' + k[1] + " <b>" + mb(j.by[k[0]]) + "</b></span>"; }).join("") + '</p><p class="sub' + (full ? ' bad">Full. New files stay in this browser only. Notes are still saved.' : '">Each file can be up to ' + mb(j.one)) + "</p>";
        if (x[1].length) { var b = btn("Save to my account", function () { b.disabled = true; HubFiles.claim().then(paintF); }); row(x[1].length + (x[1].length === 1 ? " file is" : " files are") + " only in this browser", "", b); } main = was; } }); }; paintF(); }
      var app = el("div"), more = [["LessonFormat", "/features/lessons/lesson-format.js"], ["LessonStore", "/features/lessons/lesson-store.js"], ["NoteClean", "/features/notes/note-clean.js"], ["HubBackup", "/shared/core/backup.js"]], ready = function (f: () => void) { return function () { more.reduce(function (p: any, x: any) { return p.then(function () { return load(x[0], x[1]); }); }, Promise.resolve()).then(f, function () { toast("That didn\u2019t load. Check your connection."); }); }; };
      row("Back up all notes", "Notes and folders in one file, without your files", btn("Download", ready(function () { HubBackup.save(toast); }))); var rs = btn("Choose a file", ready(function () { HubBackup.pick(toast); })); rs.addEventListener("pointerenter", ready(function () {}), { once: true }); row("Restore a backup", "Newer notes here are kept", rs);
      if (!window.spacebarDesktop) row("Get the app", "On your desktop, or from the browser", btn("Download", function () { load("HubDownload", "/features/download/download.js").then(function () { HubDownload.open(); }, fail); }));
      main.appendChild(app); var draw = function () { if (!app.isConnected) return; var was = main; main = app; app.textContent = ""; if (window.HubApp) HubApp.items().forEach(function (x) { row(x[1], "", btn(x[0] === "tick" ? "Update" : "Save", function () { (x[2] as any)(); })); }); main = was; }; draw(); if (window.HubApp) HubApp.changed = draw;
      var n = 0, size = 0, k, v; for (var i = 0; i < LS.length; i++) { k = LS.key(i); v = LS.getItem(k!) || ""; size += (k!.length + v.length) * 2; if (/^hub-note-/.test(k!)) try { if (!JSON.parse(v).trashed) n++; } catch (e) { /* a broken note isn't counted */ } }
      row(window.spacebarDesktop ? "On this computer" : "In this browser", n + (n === 1 ? " note, " : " notes, ") + (size > 1048576 ? (size / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(size / 1024)) + " KB"));
      part("PDF search", !!get("sync:pdf-search", {} as { who?: string }).who, [["HubFiles", "/shared/core/file-store.js"], ["WorkspaceSearch", "/shared/core/workspace-search.js"], ["HubPdfSearch", "/features/pdf-search/pdf-search.js"]], pdfs);
    }],
    ["about", "About", about]
  ];
  /* a section that needs a script of its own: it shows that it's on its way, and has "Try again" when it doesn't come */
  function need(has: string, src: string, f: () => void) {
    var my = turn, box = el("div"); if (!(window as unknown as Record<string, unknown>)[has]) main.appendChild(box);
    HubStates.load(box, { wait: "page", n: 5, small: true, get: function () { return load(has, src).catch(function () { throw new TypeError("no script"); }); }, show: function () { if (my !== turn) return; box.remove(); f(); } });
  }
  function fail() { toast("That didn\u2019t load. Check your connection."); }

  /* ---------- the dialog ---------- */
  /* its styles, fetched with this file, so the dialog doesn't wait for them when it opens */
  var SHEET: CSSStyleSheet = null!, HREF = "/features/settings/settings.css", KEYS = "/shared/styles/keycap.css"; if (window.CSSStyleSheet && "replaceSync" in CSSStyleSheet.prototype) Promise.all([KEYS, HREF].map(function (u) { return fetch(u).then(function (r) { if (!r.ok) throw r; return r.text(); }); })).then(function (t) { var s = new CSSStyleSheet(); s.replaceSync(t.join("\n")); SHEET = s; }).catch(function () { /* the link does it */ });
  function ink() { var h = root.host, d = window.HubLooks ? HubLooks.dark() : document.documentElement.getAttribute("data-theme") === "dark"; h.toggleAttribute("data-dark", d); h.toggleAttribute("data-ink", d && !getComputedStyle(document.documentElement).getPropertyValue("--hi").trim()); }
  function has(s: any) { return (!M || FOR.test(s[0])) && (!s[3] || s[3]()); }
  function show(k: string, o?: string | undefined) {
    if (k === "agents") { k = "ai"; o = "agents"; } if (/^(faq|privacy|terms|credits)$/.test(k)) { o = k; k = "about"; } if (k === "about" && now === k && goTo && main.querySelector(".jp")) return goTo(o || k);
    var s = S.filter(function (x) { return x[0] === k && has(x); })[0] || S[1]; now = s[0]; turn++; if (window.HubApp) HubApp.changed = null;
    ([] as HTMLElement[]).forEach.call(root.querySelectorAll("nav button"), function (b) { if (b.dataset.s === now) { b.setAttribute("aria-current", "page"); b.scrollIntoView({ block: "nearest", inline: "center" }); } else b.removeAttribute("aria-current"); });
    main.textContent = ""; main.scrollTop = 0; root.host.replaceChildren(); main.appendChild(el("h2", "", s[1])); s[2](o!);
  }
  function close() { if (D) D.close(); }
  function open(k?: string | undefined, o?: string | undefined) {
    if (D) return show(k || now, o);
    var host = el("div"), css = el("link"); root = host.attachShadow({ mode: "open" }); css.rel = "stylesheet"; css.href = HREF; if (!SHEET) { var kc = el("link"); kc.rel = "stylesheet"; kc.href = KEYS; root.append(kc); }
    D = el("dialog", "", '<nav aria-label="Settings"><h1>Settings</h1>' + S.filter(has).map(function (s) { return '<button type="button" data-s="' + s[0] + '">' + ic(s[0]) + s[1] + "</button>"; }).join("") + '</nav><main tabindex="-1"></main><button type="button" class="x" aria-label="Close" title="Close">' + ic("x") + "</button>");
    D.setAttribute("aria-label", "Settings"); main = D.querySelector("main"); HubStates.dress(root); if (SHEET) { root.adoptedStyleSheets = [SHEET]; root.append(D); } else root.append(css, D); document.body.appendChild(host); var d = D;
    d.addEventListener("click", function (e) { var a = e.composedPath().filter(function (x) { return (x as HTMLElement).tagName === "A"; })[0] as HTMLAnchorElement, to = a && !e.metaKey && !e.ctrlKey && a.origin === location.origin && /^\/(about|faq|privacy|terms|credits|connect)$/.exec(a.pathname); if (to) { e.preventDefault(); return show(to[1] === "connect" ? "agents" : to[1]); } var b = (e.target as HTMLElement).closest("[data-s]"); if (b) return show(b.dataset.s!); if (e.target === d || (e.target as HTMLElement).closest(".x")) d.close(); });
    d.addEventListener("close", function () { D = null!; turn++; if (window.HubApp) HubApp.changed = null; host.remove(); }); host.addEventListener("keydown", function (e) { e.stopPropagation(); }); /* the page has keys of its own */
    var go = function () { if (D !== d || d.open) return; d.showModal(); ink(); show(k || (IN() ? "me" : "look"), o); main.focus(); }; if (SHEET) go(); else css.onload = css.onerror = go;
  }
  window.HubSettings = { open: open, close: close };
})();
