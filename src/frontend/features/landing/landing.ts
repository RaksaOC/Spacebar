import type { FileMeta } from "@/models/file.ts";
import type { Task, TaskPerson } from "@/models/task.ts";

export interface PicField {
  n?: string;
  c?: string;
  pos?: number;
  end?: number;
  t?: string;
  d?: string;
  col?: string;
  who?: string[];
  pri?: number;
  due?: string;
  lab?: string[];
  type?: string;
  start?: string;
  rep?: string;
  num?: number;
  made?: number;
  done?: number;
  by?: string;
  task?: string;
  size?: number;
}
export interface BLines {
  id: string;
  name: string;
  what: string;
  arg: string | string[];
  t: number;
  edited: number;
  picture: string;
  mine: boolean;
}
export interface RState {
  pic?: { k: string; f: { x: number; } & PicField };
}
export interface PageState {
  root: HTMLDivElement;
  show: (id: string) => void;
  name: (t: Task) => void;
  focus: () => void;
  open: () => string;
  draw: () => void;
  destroy: () => void;
}
export interface BState {
  id: string;
  people: TaskPerson[];
  me: string;
  own: boolean;
  edit: boolean;
  online: boolean;
  state: string;
  talk: Record<string, number>;
  on: ((a0: string, a1: string | undefined) => void);
  set: (id: string, f: { col: string;  pos?: number ; done?: number }, k?: string | undefined) => void;
  add: (k: number, f: any) => number;
  get: (id: string) => any;
  list: (k: any) => any[];
  html: () => string;
  close: () => void;
  flush: () => void;
  pull: () => void;
  lines: (id: string) => Promise<BLines[]>;
  say: (id: string, words: string | string[]) => Promise<void>;
  resay: (id: string, l: string, words: boolean) => Promise<void>;
  attach: (id: any, f: FileMeta) => Promise<number>;
  file: (id: string) => Promise<any>;
  by: string;
}
export interface Mascot {
  host: HTMLElement;
  c: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
  look: () => number[];
  x: number;
  y: number;
  mouth: number;
  turn: number;
  goal: number;
  blink: number;
  wow: number;
  seed: number;
  on: boolean;
  live: boolean;
}
export type HeldLo = {
  borderTopWidth?: any;
  borderBottomWidth?: any;
  borderTopColor?: string;
  borderBottomColor?: string;
  translate?: string;
  scale?: string;
};
export interface Held {
  el: HTMLElement;
  lo: HeldLo;
  deep: number;
  cap: boolean;
  a: Animation;
  end: number;
}
export interface Rock {
  x: number;
  y: number;
  s: number;
  v: number;
  k: number;
  a: number;
  w: number;
  dx: number;
  dy: number;
  ux: number;
  uy: number;
}
interface Pic { x: number; y: number; r: number; s: number; f: number }

(function () {
  "use strict";
  var $ = function <E extends Element = HTMLElement>(q: string, r?: ParentNode | null): E { return (r || document).querySelector(q); }, all = function <E extends Element = HTMLElement>(q: string, r?: ParentNode | null): E[] { return ([] as HTMLElement[]).slice.call((r || document).querySelectorAll(q)) as unknown as E[]; };
  var root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), small = matchMedia("(max-width: 860px)"), TAU = Math.PI * 2;
  var clamp = function (v: number, a: number, b: number): number { return Math.max(a, Math.min(b, v)); }, mix = function (a: number, b: number, t: number) { return a + (b - a) * t; }, ease = function (t: number) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, wait = function (ms: number) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s: unknown): string { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  var LS = window.LandSound, hear = function (k: string, o?: { auto?: number | boolean; gain?: number; wait?: number } | null) { if (LS && heard(o)) LS.play(k, o); }; (hear as any).key = function (k: string | number, o: { auto?: number | boolean; gain?: number; wait?: number; up?: boolean } | null | undefined) { if (LS && heard(o)) LS.key(k, o); }; (hear as any).run = function (k: string, n: number, gap: number, o: { wait: number }) { if (LS) LS.run(k, n, gap, o); }; var SELF = { auto: 1 };
  var playing: HTMLElement = null!, seenAt = 0, seenOk = false, seenEl: HTMLElement | null = null; function heard(o: { auto?: number | boolean; gain?: number; wait?: number; up?: boolean } | null | undefined) { if (!o || !o.auto || !playing) return true; var t = performance.now(); if (seenEl === playing && t - seenAt < 250) return seenOk; seenEl = playing; seenAt = t; var b = playing.getBoundingClientRect(), y = (Math.max(b.top, 90) + Math.min(b.bottom, innerHeight)) / 2, e = document.elementFromPoint(b.left + b.width / 2, y); return seenOk = !!e && b.bottom > 90 && b.top < innerHeight && (playing.contains(e) || e.contains(playing)); }
  var isLight = function () { return root.getAttribute("data-theme") === "light"; };
  function rng(s: number) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var loaded: Record<string, Promise<unknown>> = {}; function load(src: string) { return loaded[src] || (loaded[src] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); })); }
  function sheet(href: string) { if ($('link[href="' + href + '"]')) return; var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }
  function near(el: HTMLElement, f: () => void, margin?: string) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); f(); } }, { rootMargin: margin || "700px 0px" }); o.observe(el); }
  function seen(el: HTMLElement, on: (v: boolean) => void, t?: number) { new IntersectionObserver(function (e) { on(e[e.length - 1].isIntersecting); }, { threshold: t || 0 }).observe(el); }

  /* plays over and over while you can see it. What is still in the hand of cards waits */
  function film(el: HTMLElement, f: (say: (a0: number) => any) => Promise<void>, t: number) {
    let turn = 0, own = calm.matches; const hidden = () => !!el.closest(".nb:not(.go)");
    function go() { const me = ++turn, say = async function (ms: number) { await wait(ms); while (me === turn && hidden()) await wait(200); if (me !== turn) throw film; playing = el; }; f(say).then(function () { if (me === turn) go(); }, function (e) { if (e !== film) console.error(e); }); }
    seen(el, function (v: boolean) { turn++; if (v && !own) go(); }, t || 0.45); return { stop: function () { own = true; turn++; }, on: function () { return !own; } };
  }

  /* ------------------------------------------------------------------ scenes: a function of how far you have scrolled through something */
  var scenes: (() => void)[] = [], VH = innerHeight;
  /* f(p, rect): p goes 0 to 1 while a tall section is pinned */
  function pinned(el: HTMLElement, f: (p: number, b: { top: number; }) => void) { scenes.push(function () { var b = el.getBoundingClientRect(); if (b.top < VH * 1.2 && b.bottom > -VH * 0.2) f(clamp(-b.top / Math.max(1, b.height - VH), 0, 1), b); }); }
  /* f(p): p goes 0 to 1 while the top of el travels from "from" to "to", in screen heights */
  function passing(el: HTMLElement, from: number, to: number, f: (p: number, b: { top: number; }) => void) { scenes.push(function () { var b = el.getBoundingClientRect(); if (b.top < VH * 1.3 && b.bottom > -VH * 0.3) f(clamp((from * VH - b.top) / ((from - to) * VH), 0, 1), b); }); }
  var part = function (p: number, a: number, b: number) { return clamp((p - a) / (b - a), 0, 1); };

  /* what plays by itself: f(p) by the clock while you look at el, and it waits when you look away. keys are [p, seconds]. again: from the start when it has ended.
     hurry(p) plays fast up to p */
  function plays(el: HTMLElement, keys: number[][], f: (p: number) => void, again?: boolean, t = 0.55) {
    let at = 0, last = 0, raf = 0, goal = -1; const end = keys[keys.length - 1][1];
    const p = (s: number) => { let i = 1; while (i < keys.length - 1 && keys[i][1] < s) i++; const a = keys[i - 1], b = keys[i]; return mix(a[0], b[0], clamp((s - a[1]) / Math.max(0.001, b[1] - a[1]), 0, 1)); };
    function step(n: number) { raf = 0; const dt = Math.min(0.05, (n - last) / 1000); last = n; if (goal >= 0 && p(at) >= goal) goal = -1; at += dt * (goal >= 0 ? 7 : 1); if (at >= end) { if (!again) { at = end; f(p(at)); return; } at = 0; goal = -1; } playing = el; f(p(at)); raf = requestAnimationFrame(step); }
    seen(el, (v) => { cancelAnimationFrame(raf); raf = 0; if (v && at < end) { last = performance.now(); raf = requestAnimationFrame(step); } }, t);
    return { hurry(q: number) { goal = q; }, p: () => p(at) };
  }

  /* ------------------------------------------------------------------ headings: cut into letters, fitted to one width, played once when you reach them */
  function letters(el: HTMLElement, dead?: any) { var i = 0; el.innerHTML = el.textContent.split(" ").map(function (w) { return '<span class="wd">' + w.split("").map(function (c) { var r = rng(i * 77 + 5); return '<span class="ch" style="--i:' + i++ + ";--x:" + ((r() - 0.5) * 3).toFixed(2) + ";--y:" + ((r() - 0.5) * 3).toFixed(2) + ";--r:" + Math.round((r() - 0.5) * 260) + '">' + esc(c) + "</span>"; }).join("") + "</span>"; }).join(" "); return i; }
  var locks = all(".lock");
  locks.forEach(function (h) {
    h.setAttribute("aria-label", (h.dataset.say || "") + h.textContent.replace(/\s+/g, " ").trim()); var n = 0; all(".ln", h).forEach(function (l) { l.setAttribute("aria-hidden", "true"); if (l.classList.contains("sub")) return; var k = letters(l); all(".ch", l).forEach(function (c) { c.style.setProperty("--i", +c.style.getPropertyValue("--i") + n); }); n += k; });
    h.style.setProperty("--late", { keys: n * 0.07 + 0.35, tumble: 0.75, flip: n * 0.034 + 0.35, fog: 0.9 }[h.dataset.fx!] + "s");
    h.classList.add("wait"); var o = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) return; o.disconnect(); h.classList.remove("wait"); h.classList.add("go"); if (h.dataset.fx === "keys") (hear as any).run("key", n, 0.07, { gain: 0.34, wait: 0.12 }); else if (h.dataset.fx === "flip") (hear as any).run("pop", Math.min(14, n), 0.034, { gain: 0.6 }); else if (h.dataset.fx === "tumble") hear("orbit"); else hear("arrive"); }, { threshold: calm.matches ? 0 : 0.45 }); o.observe(h);
  });
  function fit() { locks.forEach(function (h) { var w = h.clientWidth; all(".ln", h).forEach(function (l) { l.style.fontSize = "100px"; var k = l.offsetWidth; l.style.fontSize = (w / k * 100).toFixed(2) + "px"; }); }); }
  fit(); if (document.fonts) document.fonts.ready.then(fit); var fitW = 0; addEventListener("resize", function () { if (fitW !== innerWidth + innerHeight) { fitW = innerWidth + innerHeight; fit(); } });
  all(".st h3").forEach(function (h) { var i = 0; h.setAttribute("aria-label", h.textContent); h.innerHTML = h.textContent.split(" ").map(function (w) { return '<span class="w" aria-hidden="true"><span style="--i:' + i++ + '">' + esc(w) + "</span></span>"; }).join(" "); });

  const still = calm.matches, light = "cubic-bezier(.2,.7,.2,1)", paints: (() => void)[] = [], sections = all("main > section");
  try { if (localStorage.getItem("sync:user")) fetch("/api/auth/me").catch(function () {}); } catch (e) {}
  $("#theme").addEventListener("click", function () {
    const l = !isLight(); root.setAttribute("data-theme", l ? "light" : "dark"); try { localStorage.setItem("qc-theme", l ? "light" : "dark"); } catch (e) {}
    $<HTMLMetaElement>('meta[name="theme-color"]').content = l ? "#adc8e6" : "#07080c"; paints.forEach(function (f) { f(); }); floor(true);
  });
  if (isLight()) $<HTMLMetaElement>('meta[name="theme-color"]').content = "#adc8e6";
  $("#get").addEventListener("click", function () { if (window.HubDownload) return HubDownload.open(); const s = document.createElement("script"); s.src = "/features/download/download.js"; s.onload = function () { HubDownload.open(); }; document.head.appendChild(s); });

  function press(el: HTMLElement) { el.classList.add("hit"); setTimeout(function () { el.classList.remove("hit"); }, 130); }
  function show(el: HTMLElement, delay = 0, from = "translateY(26px)", ms = 650) {
    el.classList.remove("wait"); el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: getComputedStyle(el).transform }], { duration: ms, delay, easing: light, fill: "backwards" });
  }
  function grow(l: HTMLElement[], delay = 0) {
    l.forEach((e, i) => e.animate([{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1.24)", opacity: 1, offset: 0.55 }, { transform: "scaleY(.95)", offset: 0.8 }, { transform: "none" }], { duration: 850, delay: delay + i * 28, easing: "cubic-bezier(.3,.7,.3,1)", fill: "backwards" }));
  }
  const titles = all("h2.big");
  titles.forEach((h) => {
    const t = h.textContent; h.setAttribute("aria-label", t); h.style.setProperty("--len", String(t.length));
    h.innerHTML = t.split(" ").map((w) => '<span aria-hidden="true">' + [...w].map((c) => "<i>" + esc(c) + "</i>").join("") + "</span>").join(" ");
  });

  function layout() {
    const w = root.clientWidth, z = Math.min(1.25, w / 1440), room = innerHeight / z - 72, set = (k: string, v: number) => root.style.setProperty(k, v.toFixed(4));
    if (small.matches) { set("--oz", 1); set("--tz", 1); set("--phz", 1); return; }
    const f = clamp(room / 828, 0.7, 1), head = 156 * f; set("--tz", f); set("--oz", z * clamp((room - 40 - head) / 824, 0.5, 1)); set("--phz", clamp((innerHeight - 250) / 640, 0.6, 1.12) * clamp(w / 1300, 0.72, 1));
  }
  layout(); addEventListener("resize", layout);


  /* ------------------------------------------------------------------ the mascot, wherever it is, and the laptop it watches */
  const mouse = { x: 0, y: 0, at: -1e9 };
  addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); }, { passive: true });

  const model = HubHelmet.model(), faces: Mascot[] = [];
  function mascot(name: string, look: () => number[]): Mascot | null {
    if (!model) return null;
    const host = $('[data-face="' + name + '"]'), c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", "The Spacebar mascot"); host.appendChild(c);
    const m: Mascot = { host, c, g: c.getContext("2d")!, look, x: 0.3, y: 0, mouth: 0.4, turn: 0, goal: 0, blink: 2 + Math.random() * 3, wow: 0, seed: Math.random() * 9, on: false, live: true };
    c.addEventListener("click", () => spin(m)); new IntersectionObserver((l) => { m.on = l[l.length - 1].isIntersecting; }, { rootMargin: "80px" }).observe(c); faces.push(m); return m;
  }
  function spin(m: Mascot) { m.goal += TAU; m.wow = 1; hear("orbit"); if (still) paint(m, performance.now(), 1); }
  function paint(m: Mascot, now: number, dt: number) {
    const b = m.c.getBoundingClientRect(), px = Math.round(b.width * clamp((devicePixelRatio || 1) * 1.5, 1.5, 2)); if (!px) return; if (m.c.width !== px) m.c.width = m.c.height = px;
    let tx: number, ty: number;
    if (now - mouse.at < 2500) { tx = clamp((mouse.x - b.left - b.width / 2) / (innerWidth * 0.4), -1, 1); ty = clamp((mouse.y - b.top - b.height / 2) / (innerHeight * 0.5), -1, 1); }
    else { const l = m.look(); tx = l[0]; ty = l[1]; if (l[2]) m.wow = Math.max(m.wow, l[2]); }
    const k = 1 - Math.exp(-dt * 6); m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.wow = Math.max(0, m.wow - dt * 0.7); m.mouth += (clamp(0.35 + m.wow * 0.65, 0, 1) - m.mouth) * (1 - Math.exp(-dt * 9)); m.turn += (m.goal - m.turn) * (1 - Math.exp(-dt * 4));
    m.blink -= dt; if (m.blink < -0.16) m.blink = 1.8 + Math.random() * 3.6;
    const lid = m.blink < 0 ? 1 - Math.sin(clamp(-m.blink / 0.16, 0, 1) * Math.PI) : 1;
    const im = model(px, m.turn + m.x * 0.5, HubHelmet.REST, HubHelmet.LEAN + Math.sin(now / 1500 + m.seed) * 0.03, clamp(m.y * 0.26, -0.28, 0.2), m.mouth, isLight(), { x: clamp(m.x * 0.09, -0.09, 0.1), y: clamp(-m.y * 0.085, -0.085, 0.085), open: (0.96 + m.wow * 0.12) * Math.max(0.08, lid), mood: 3, caret: 0 });
    if (!im) return; m.g.clearRect(0, 0, px, px); m.g.drawImage(im, 0, Math.sin(now / 1100 + m.seed) * px * 0.008 - Math.sin(Math.min(1, m.wow) * Math.PI) * px * 0.03, px, px); m.host.classList.add("alive");
  }

  let day: Record<string, { look: number[][]; wow: number[] }> = {}, mac: import("/hero3d/mac.ts").Laptop | null = null;
  const dayFilm = () => "/assets/landing/day-" + (isLight() ? "light" : "dark") + ".mp4", guide = { x: 0.2, y: 0, wow: 0 };
  mascot("hero", () => {
    const d = day[isLight() ? "light" : "dark"], t = mac ? mac.time() : -1; if (!d || t < 0) return [0.75, -0.5, mac && mac.open() > 0 ? 0.8 : 0];
    let i = d.look.findIndex((l) => l[0] > t); i = i < 1 ? d.look.length - 1 : i - 1; return [0.45 + d.look[i][1] * 0.55, -0.75 + d.look[i][2] * 0.5, d.wow.some((w) => t >= w && t < w + 0.5) ? 1 : 0];
  });
  const pupil = mascot("learn", () => { const w = guide.wow; guide.wow = 0; return [guide.x, guide.y, w]; });
  const host = mascot("end", () => [0.8, 0.15, 0]);
  const drawn = mascot("draw", () => [-0.5, 0.1, 0]);
  if (drawn) { drawn.live = false; drawn.c.style.opacity = "0"; }

  const shot = $("#mac"), started = new Promise<void>((ok) => {
    if (!document.createElement("canvas").getContext("webgl2")) return ok();
    fetch("/assets/landing/day.json").then((r) => r.json()).then((d) => { day = d; }).catch(() => {});
    import("/hero3d/mac.js").then((m) => {
      const c = document.createElement("canvas"); c.className = "mac"; c.setAttribute("role", "img"); c.setAttribute("aria-label", "Spacebar on a laptop: a note, a drawing, tasks and slides"); shot.before(c);
      try { mac = m.start(c, { film: dayFilm(), still, stillAt: 20, turn: small.matches ? -0.2 : -0.3, there: () => { shot.style.visibility = "hidden"; } }); } catch (e) { c.remove(); throw e; }
      seen(c, (v) => { mac!.show(v); }); paints.push(() => { mac!.film(dayFilm()); });
    }).catch((e) => { console.error(e); shot.style.visibility = ""; }).finally(ok);
  });

  /* ------------------------------------------------------------------ the laptop turns to you, comes near, and its screen is the app */
  const dive = $("#dive"), win = $("#win"), figs = all("figure", win), tags = all(".dive-w b"); let stage = -2, inside = calm.matches;
  function diveAt(p: number) {
    const s = !inside ? -1 : p < 0.34 ? 0 : p < 0.7 ? 1 : 2; if (s === stage) return; if (stage > -2) hear(s === 0 && stage < 0 ? "arrive" : "flick"); stage = s;
    figs.forEach((f, i) => { f.classList.toggle("on", i === Math.max(0, s)); }); tags.forEach((t, i) => { t.className = i === s ? "on" : i < s ? "was" : ""; });
  }
  dive.classList.toggle("in", inside);
  if (!calm.matches) {
    const top = $("#top"), text = $(".hero-t"), look = $('[data-face="hero"]'), halo = $(".halo"), smooth = (k: number) => k * k * (3 - 2 * k);
    pinned(top, (p) => {
      const c = $<HTMLElement>(".mac") || shot, t = smooth(part(p, 0.02, 0.97)), away = part(p, 0.04, 0.42), g = mac ? mac.glass() : [0.22, 0.06, 0.62, 0.56], v = c.offsetParent as HTMLElement, x0 = v.offsetLeft + c.offsetLeft, y0 = v.offsetTop + c.offsetTop, W = c.offsetWidth, H = c.offsetHeight;
      if (mac) mac.face(smooth(part(p, 0.02, 0.7)));
      /* where the middle of the screen is now, where the window will be, and everything between */
      const sx = (g[0] + g[2] / 2) * W, sy = (g[1] + g[3] / 2) * H, tx = win.offsetLeft + win.offsetWidth / 2, ty = win.offsetTop + win.offsetHeight / 2, k = Math.pow(win.offsetWidth / (g[2] * W), t);
      c.style.transform = p ? "translate3d(" + (mix(x0 + sx, tx, t) - x0 - sx * k).toFixed(2) + "px," + (mix(y0 + sy, ty, t) - y0 - sy * k).toFixed(2) + "px,0) scale(" + k.toFixed(4) + ")" : "";
      text.style.opacity = String(1 - away); text.style.transform = p ? "translate3d(" + (-away * 14).toFixed(2) + "vw,0,0)" : ""; text.style.visibility = away >= 1 ? "hidden" : "";
      look.style.opacity = String(1 - part(p, 0.4, 0.62)); look.style.transform = p ? "translate3d(" + (-ease(part(p, 0, 0.7)) * 46).toFixed(2) + "vw," + (Math.sin(part(p, 0, 0.7) * 2.6) * -12).toFixed(2) + "vh,0) rotate(" + (-part(p, 0, 0.7) * 34).toFixed(1) + "deg) scale(" + (1 + part(p, 0, 0.7) * 0.7).toFixed(3) + ")" : ""; look.style.visibility = p > 0.62 ? "hidden" : "";
      halo.style.opacity = String(1 - part(p, 0.3, 0.8)); if (window.LandSpace) LandSpace.warp(Math.sin(p * Math.PI) * 0.75);
      const now = p > 0.985; if (now !== inside) { inside = now; dive.classList.toggle("in", now); top.classList.toggle("out", now); diveAt(0); }
    });
  }
  near(dive, () => { all<HTMLImageElement>("img", win).forEach((i) => { if (i.offsetParent) { i.loading = "eager"; i.decode().catch(() => {}); } }); }, "900px 0px");
  if (!calm.matches) { let n = 0; setInterval(() => { if (!inside || document.hidden) { n = 0; return; } const b = dive.getBoundingClientRect(); if (b.bottom < VH * 0.6) return; if (++n % 13 === 0) diveAt(((stage + 1) % 3) / 3 + 0.05); }, 200); } else diveAt(0);


  /* ------------------------------------------------------------------ the space bar: every press pushes down what is in front of you, then takes you on */
  function to(y: number) { scrollTo({ top: y, behavior: "instant" }); }
  var stops: { y: number; k: string; i: number }[] = [], nav = $(".lp-top"), rail = $("#rail"), aim: number | null = null, tapped: HTMLElement = null!;
  /* a stop: where it is, whose it is, and which one of its own it is */
  function measure() { VH = innerHeight; var end = root.scrollHeight - VH; stops = []; all("[data-stop]").forEach(function (s) { var b = s.getBoundingClientRect(), top = b.top + scrollY, pad = parseFloat(getComputedStyle(s).paddingTop) || 0; (s.dataset.at || "0").split(",").forEach(function (q, i) { stops.push({ y: Math.round(clamp("mid" in s.dataset ? top + pad / 2 - (VH - b.height) / 2 : top + Math.max(0, b.height - VH) * (q as unknown as number), 0, end)), k: s.id, i: i }); }); }); stops.sort(function (a, b) { return a.y - b.y; }); }
  var gl = 0; function stopGlide() { cancelAnimationFrame(gl); gl = 0; aim = null; } ["wheel", "touchstart", "pointerdown"].forEach(function (n) { addEventListener(n, stopGlide, { passive: true }); });
  function glide(y: number, ms?: number, how?: (a0: number) => any, then?: (() => void) | null) { stopGlide(); var a = scrollY, d = y - a, t0 = performance.now(); if (calm.matches) { to(y); return; } aim = y; ms = ms || clamp(Math.abs(d) * 0.6, 600, 1900); how = how || ease; (function f(n) { var k = clamp((n - t0) / ms, 0, 1); to(a + d * how(k)); if (k < 1) gl = requestAnimationFrame(f); else { gl = 0; aim = null; if (then) then(); } })(t0); }

  /* how you arrive somewhere: the shortest time it takes, and the way it moves */
  var WAY: any = { drop: function (k: number) { return Math.pow(k, 2.3); }, sail: function (k: number) { return (1 - Math.cos(Math.PI * k)) / 2; }, flick: function (k: number) { return 1 - Math.pow(1 - k, 4); }, rush: function (k: number) { return k < 0.6 ? 0.62 * Math.pow(k / 0.6, 3) : 1 - 0.38 * Math.pow((1 - k) / 0.4, 2.4); }, spring: function (k: number) { return 1 + 2.1 * Math.pow(k - 1, 3) + 1.1 * Math.pow(k - 1, 2); } };
  var MOVE: any = { top: [1100, "sail"], dive: [1300, "sail"], deal: [1100, "sail"], learn: [1300, "sail"], draw: [1500, "sail"], zoom: [900, "rush"], run: [620, "flick"], send: [900, "spring"], more: [900, "spring"], yours: [480, "flick"], start: [1300, "sail"] };

  /* things go down like keys and stay down for as long as you hold the bar */
  var held: Held[] = [];
  /* a keycap goes down inside its case, which stays where it is */
  /* the pieces of the board (.st) are already moved by half their size, so a press adds to that */
  function sunk(el: HTMLElement, n: number) { return el.matches(".st") ? "-50% calc(-50% + " + n + "px)" : "0 " + n + "px"; }
  function push(el: HTMLElement, deep: number, wait?: number) { if (!el || calm.matches || !el.animate) return; deep = deep || 10; var cap = el.matches(".card,.bx2"), w: any = cap && getComputedStyle(el), lo = cap ? { borderTopWidth: w.borderBottomWidth, borderBottomWidth: w.borderTopWidth, borderTopColor: "rgba(0,0,0,.36)", borderBottomColor: "rgba(0,0,0,.2)" } : { translate: sunk(el, deep), scale: String(1 - Math.min(0.03, deep / 400)) }; held.push({ el: el, lo: lo, deep: deep, cap: cap, a: el.animate([{}, lo], { duration: 80, delay: wait || 0, easing: "ease-out", fill: "forwards" }), end: performance.now() + (wait || 0) + 130 }); }
  function lift() { held.splice(0).forEach(function (h) { setTimeout(function () { if (h.cap) { h.el.animate([h.lo, {}], { duration: 140, easing: "ease-out" }); return h.a.cancel(); } var up = { translate: sunk(h.el, -h.deep * 0.45), scale: "1.004", offset: 0.42 }; h.el.animate([h.lo, up, {}], { duration: 420, easing: "ease-out" }); h.a.cancel(); }, Math.max(0, h.end - performance.now())); }); }
  function wave(l: HTMLElement[], deep: number, gap: number) { l.forEach(function (el, i) { push(el, deep, i * gap); }); }
  function letters2(q: string) { var h = $(q), c = h ? all(".ch", h) : []; wave(c, c.length ? parseFloat(getComputedStyle(c[0]).fontSize) * 0.07 : 0, 16); }
  var DOWN: any = {
    top: function () { push($(".hero .open"), 10); if (faces[0]) faces[0].wow = 1; },
    dive: function () { push(win, 12); },
    deal: function (i: number) { if (!i) letters2(".deal .lock"); push($("#note"), 8); },
    learn: function () { press($("#ask-s")); },
    draw: function (i: number) { push(i < 4 ? $(".st.s" + i) : $("#board"), 14); },
    zoom: function () { var c = $("#zoom canvas"); if (!calm.matches && c.animate) c.animate([{}, { scale: "1.05", offset: 0.3 }, {}], { duration: 420, easing: "ease-out" }); },
    run: function (i: number, dir: number) { press($('.phone [data-n="' + dir + '"]')); },
    send: function () { wave(all("#send b"), 9, 70); },
    more: function () { push(onTop("#crew .card"), 12); },
    yours: function () { push($('#lk [aria-pressed="true"]'), 5); push($("#lk-w"), 10, 40); }
  };
  function onTop(q: string) { return all(q).filter(function (c) { var b = c.getBoundingClientRect(); return b.top < VH * 0.5 && b.bottom > VH * 0.5; }).pop()!; }

  function next(dir: number) {
    measure(); var y = aim == null ? scrollY : aim, l = stops.filter(function (s) { return dir < 0 ? s.y < y - 12 : s.y > y + 12; }), to = dir < 0 ? l.pop() || stops[0] : l[0]; if (!to) return;
    var m = MOVE[to.k || "more"]; hear(m[1]); glide(to.y, clamp(Math.abs(to.y - scrollY) * 0.55, m[0], 2000), WAY[m[1]]);
  }
  /* one press of the bar. At the end it is the big key that goes down, and Spacebar opens */
  var leaving = false;
  function bar(dir: number) {
    measure(); var y = aim == null ? scrollY : aim, last = stops[stops.length - 1];
    if (dir > 0 && y >= last.y - 12) { if (leaving || scrollY < last.y - VH * 0.4) return; leaving = true; $("#go").classList.add("hit"); hear("arrive", { gain: 1.6 }); if (host) spin(host); if (belt) belt(); setTimeout(function () { location.href = (($("#go")) as HTMLAnchorElement).href; }, calm.matches ? 0 : 480); return; }
    var here = stops.reduce(function (a, b) { return Math.abs(b.y - y) < Math.abs(a.y - y) ? b : a; }); lift(); if (!here.k) here.k = "more"; if (DOWN[here.k]) (DOWN as Record<string, any>)[here.k](here.i, dir);
    if (calm.matches) next(dir); else setTimeout(function () { next(dir); }, 95);
  }
  addEventListener("pageshow", function () { leaving = false; $("#go").classList.remove("hit"); });
  /* a button you clicked with the mouse gives the bar back. One you reached with Tab keeps it */
  addEventListener("click", function (e) { if (e.detail) tapped = (e.target as HTMLElement).closest("button,a,input[type=range]")!; }); addEventListener("focusin", function (e) { if (e.target !== tapped) tapped = null!; });
  var down = false; addEventListener("keyup", function (e) { if (e.key === " ") { if (down) (hear as any).key("space", { up: true }); down = false; lift(); } }); addEventListener("blur", function () { down = false; lift(); });
  addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return; var t = e.target as HTMLElement, busy = t.closest && t.closest("input:not([type=range]),textarea,select,button,a,[contenteditable],[role=slider],.cv");
    if (e.key === " " && busy && busy === tapped) { busy.blur(); busy = null; }
    if (e.key === " " && !busy) { e.preventDefault(); if (e.repeat) return; down = true; (hear as any).key("space"); bar(e.shiftKey ? -1 : 1); return; }
    if (busy && t.closest("input,textarea,.cv")) return;
  });

  /* ------------------------------------------------------------------ what floats on top wears the colours of the floor under it: [floor, ink]. Mostly that is the sky */
  const FLOOR: Record<string, string[]> = { yours: ["#05070f", "#ffffff"], show: ["var(--show-b)", "var(--show-i)"] }, solid = all(".show-in,.looks-in"); let zoomed = 0, swapped = false, floorAt = "";
  $("#rail").innerHTML = sections.map((s) => '<a href="#' + s.id + '"><span>' + s.dataset.name + "</span></a>").join(""); const rails = all<HTMLAnchorElement>("#rail a");
  function floor(force?: boolean) {
    const under = (y: number) => sections.filter((x) => { const b = x.getBoundingClientRect(); return b.top <= y && b.bottom > y; }).pop(), s = under(44), mid = under(VH / 2); let k = s ? s.id : ""; if (k === "present") k = zoomed < 0.92 ? "" : "show";
    rails.forEach((a) => { if (mid && a.hash === "#" + mid.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    if (window.LandSpace) LandSpace.cover(solid.some((e) => { const b = e.getBoundingClientRect(); return b.top <= 0 && b.bottom >= VH; }));
    if (k === floorAt && !force) return; floorAt = k; const f = FLOOR[k] || ["var(--sky)", "var(--ink)"]; [nav, rail].forEach((e) => { e.style.setProperty("--b", f[0]); e.style.setProperty("--i", f[1]); }); rail.classList.toggle("on-c", !!FLOOR[k]);
  }
  rail.addEventListener("click", (e) => { const a = (e.target as HTMLElement).closest<HTMLAnchorElement>("#rail a"); if (!a) return; e.preventDefault(); measure(); const t = $(a.hash), y = t.getBoundingClientRect().top + scrollY, s = stops.find((q) => q.y >= y - 2 && q.y < y + t.offsetHeight); hear("sail"); glide(s && a.hash !== "#dive" ? s.y : y, 1100); });
  let tick = false; function onScroll() { if (tick) return; tick = true; requestAnimationFrame(() => { tick = false; scenes.forEach((f) => f()); floor(); }); }
  addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", () => { VH = innerHeight; onScroll(); }); diveAt(0);


  /* ------------------------------------------------------------------ write: what is on each card. Mess goes in, the AI makes sense of it */
  (function () {
    var box = $("#rw-t"), bar = $("#rw-b"), M = function (t: string) { return '<span class="math" data-tex="' + esc(t) + '"></span>'; }, tb = function (r: string[][]) { return "<table>" + r.map(function (x, i) { return "<tr>" + x.map(function (c) { return i ? "<td>" + c + "</td>" : "<th>" + c + "</th>"; }).join("") + "</tr>"; }).join("") + "</table>"; };
    var node = function (x: number, y: number, w: number, t: string, c: string, d: number) { return '<g class="rw-n" style="--i:' + d + '">' + (t === "Dry?" ? '<path d="M' + (x + w / 2) + " " + (y - 14) + "l" + w / 2 + " 44-" + w / 2 + " 44-" + w / 2 + '-44z" fill="' + c + '"/>' : '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="60" rx="13" fill="' + c + '"/>') + '<text x="' + (x + w / 2) + '" y="' + (y + 36) + '">' + t + "</text></g>"; };
    var JOBS = [
      ["Fix spelling", "so the plan is we probaly leave friday early becuase the trains get really full and i think its about four hours, also someone shoud bring a umbrela", "<p>So the plan is we probably leave Friday early because the trains get really full, and I think it’s about four hours. Also, someone should bring an umbrella.</p>"],
      ["Equations", "roots are x = (-b +- sqrt(b^2 - 4ac)) / 2a   and the area under it from 0 to 1 is int x^2 dx = 1/3", "<p>The roots are</p><div>" + M("x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}") + "</div><p>and the area under it from 0 to 1 is</p><div>" + M("\\int_0^1 x^2 \\, dx = \\frac{1}{3}") + "</div>"],
      ["Table", "mon rice 45 min lin cooks, tues noodles 20 min dara, wed nobody cooked lol, thurs soup 35 min me", tb([["Day", "Dinner", "Time", "Cook"], ["Monday", "Rice", "45 min", "Lin"], ["Tuesday", "Noodles", "20 min", "Dara"], ["Wednesday", "–", "–", "Nobody"], ["Thursday", "Soup", "35 min", "Me"]])],
      ["Study notes", "photosynthesis = plants make sugar from light!! needs water + co2. light part in the thylakoid makes atp + nadph then calvin cycle in stroma makes the sugar. oxygen is just the leftovers", "<h4>Photosynthesis</h4><p>Plants turn light, water and CO₂ into sugar.</p><ol><li><b>Light reactions</b>, in the thylakoid: make ATP and NADPH</li><li><b>Calvin cycle</b>, in the stroma: builds the sugar</li></ol><p class=\"rw-k\"><b>Remember</b> Oxygen is what is left over.</p>"],
      ["Diagram", "check the soil. if its dry water it, if not wait a day and check again", '<svg viewBox="0 0 640 250"><g class="rw-a"><path pathLength="1" d="M160 125H206"/><path pathLength="1" d="M340 125C400 125 372 50 430 50"/><path pathLength="1" d="M340 125C400 125 372 200 426 200"/><path pathLength="1" d="M520 232C520 262 82 262 82 166"/></g><path class="rw-h" d="M197 117l10 8-10 8M419 42l10 8-10 8M419 192l10 8-10 8M74 173l8-10 8 10"/>' + node(4, 95, 156, "Check the soil", "#1971c2", 1) + node(210, 95, 130, "Dry?", "#6741d9", 3) + node(434, 20, 170, "Water it", "#2f9e44", 5) + node(434, 170, 170, "Wait a day", "#e8590c", 6) + "</svg>"],
      ["Code", "go through the marks, skip the ones that are missing, tell me the average", "<pre><b>def</b> <i>average</i>(marks):\n    known = [m <b>for</b> m <b>in</b> marks <b>if</b> m <b>is not</b> <u>None</u>]\n    <b>return</b> sum(known) / len(known)\n\n<b>print</b>(average([<u>14</u>, <u>None</u>, <u>17</u>, <u>11</u>]))</pre>"],
      ["Translate", "we leave early on friday. bring an umbrella and the snacks", '<dl><dt>Français</dt><dd>On part tôt vendredi. Prenez un parapluie et les en-cas.</dd><dt>ភាសាខ្មែរ</dt><dd lang="km">យើងចេញដំណើរពីព្រលឹមនៅថ្ងៃសុក្រ។ យកឆ័ត្រ និងអាហារសម្រន់មកផង។</dd><dt>日本語</dt><dd lang="ja">金曜日は早めに出発します。傘とお菓子を持ってきてください。</dd></dl>']];
    bar.innerHTML = JOBS.map(function (j) { return '<button type="button" aria-pressed="false">' + j[0] + "</button>"; }).join(""); var tabs = all("button", bar), at = 0;
    function answer(j: string[]) {
      box.className = "rw-t"; box.innerHTML = '<p class="rw-m">' + esc(j[1]) + "</p>" + j[2]; if (at === 0 && window.NoteDiff) { var a = document.createElement("div"), b = document.createElement("div"); a.innerHTML = "<p>" + esc(j[1]) + "</p>"; b.innerHTML = j[2]; if (NoteDiff.mark(a, b) > 0.2) { all("ins,del", b).forEach(function (x, i) { x.style.setProperty("--i", i); }); box.innerHTML = b.innerHTML; box.classList.add("df"); } }
      all(".math", box).forEach(function (m) { HubMath.draw(m); }); if (!box.classList.contains("df")) all("p,h4,li,tr,dt,dd,pre,div", box).forEach(function (x, i) { x.classList.add("rw-i"); x.style.setProperty("--i", i); });
    }
    function mark(i: number, hit?: boolean) { tabs.forEach(function (t, n) { t.className = n === i ? hit ? "on hit" : "on" : ""; t.setAttribute("aria-pressed", String(n === i)); }); var t = tabs[i], x = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2; bar.scrollTo({ left: x, behavior: calm.matches ? "auto" : "smooth" }); }
    near(box, function () { Promise.all([load("/features/notes/note-diff.js"), load("/features/notes/editor/math.js")]).then(function () {
      let turn = 0, demo: { stop: () => void } | null = null;
      bar.addEventListener("click", async function (e) {
        const b = (e.target as HTMLElement).closest("button"); if (!b) return; const me = ++turn; if (demo) demo.stop(); at = tabs.indexOf(b); mark(at); hear("pop");
        if (!calm.matches) { box.className = "rw-t raw"; box.textContent = JOBS[at][1]; await wait(450); if (me !== turn) return; box.classList.add("think"); await wait(400); if (me !== turn) return; }
        answer(JOBS[at]); hear("tell");
      });
      if (calm.matches) { mark(0); answer(JOBS[0]); return; }
      demo = film($("#rw"), async function (say) {
        var j = JOBS[at], n; box.className = "rw-t raw"; box.textContent = ""; tabs.forEach(function (t) { t.className = ""; }); await say(120);
        for (n = 3; n < j[1].length + 3; n += 3) { box.textContent = j[1].slice(0, n); (hear as any).key(j[1][n - 1] === " " ? "space" : null, SELF); await say(14); }
        await say(180); mark(at, true); (hear as any).key(2, { auto: 1, gain: 3 }); await say(120); mark(at); box.classList.add("think"); await say(350); answer(j); hear("tell", SELF); await say(2000); at = (at + 1) % JOBS.length;
      }, 0.4);
    }).catch(function () {}); });
  })();

  (function () {
    var inp = $("#fx"), out = $("#fx-m"), cv = $("#fx-g"), box = cv.parentNode as HTMLElement, f: ((x: number) => any) = null!, hx: number = null!, ready = false, k = 1, raf = 0;
    function graph() {
      var w = cv.clientWidth, h = cv.clientHeight, D = Math.min(2, devicePixelRatio || 1); if (!w || !h) return; if ((cv as HTMLInputElement).width !== Math.round(w * D) || (cv as HTMLInputElement).height !== Math.round(h * D)) { (cv as HTMLInputElement).width = Math.round(w * D); (cv as HTMLInputElement).height = Math.round(h * D); } var c = (cv as HTMLCanvasElement).getContext("2d"), u = w / 14, ox = w / 2, oy = h * 0.46, x, y; c!.setTransform(D, 0, 0, D, 0, 0); c!.clearRect(0, 0, w, h);
      c!.lineWidth = 1; for (x = -7; x <= 7; x++) { c!.strokeStyle = x ? "#20272c" : "#59636b"; c!.beginPath(); c!.moveTo(ox + x * u, 0); c!.lineTo(ox + x * u, h); c!.stroke(); } for (y = -9; y <= 9; y++) { c!.strokeStyle = y ? "#20272c" : "#59636b"; c!.beginPath(); c!.moveTo(0, oy + y * u); c!.lineTo(w, oy + y * u); c!.stroke(); }
      if (!f) return; c!.strokeStyle = "#93b0f0"; c!.lineWidth = 4; c!.lineJoin = c!.lineCap = "round"; c!.beginPath(); var pen = false, was = 0; for (x = 0; x <= w * k; x += 1.5) { y = f((x - ox) / u); var py = oy - y * u; if (!isFinite(y) || Math.abs(py - was) > h * 3) pen = false; if (isFinite(y)) { if (pen) c!.lineTo(x, py); else c!.moveTo(x, py); pen = true; was = py; } } c!.stroke();
      if (hx != null && k === 1) { y = f((hx - ox) / u); if (isFinite(y)) { py = oy - y * u; c!.fillStyle = "#f1cd75"; c!.beginPath(); c!.arc(hx, py, 7, 0, TAU); c!.fill(); c!.font = "600 15px JetBrains Mono,monospace"; c!.textAlign = hx > w - 130 ? "right" : "left"; c!.fillText((Math.round((hx - ox) / u * 100) / 100) + ", " + Math.round(y * 100) / 100, hx + (hx > w - 130 ? -14 : 14), clamp(py - 12, 18, h - 10)); } }
    }
    function sweep() { cancelAnimationFrame(raf); if (calm.matches) { k = 1; graph(); return; } var t0 = performance.now(); (function s(n) { k = ease(clamp((n - t0) / 550, 0, 1)); graph(); if (k < 1) raf = requestAnimationFrame(s); })(t0); }
    function read(half?: boolean) {
      if (!ready) return; var s = (inp as HTMLInputElement).value.trim(), g = null; try { var q = HubCalc.parse(s); q(1, {}); g = function (x: number) { try { return q(x, {}); } catch (e) { return NaN; } }; } catch (e) {} box.classList.toggle("bad", !g && !half); if (!g) return; f = g;
      var m = document.createElement("span"); m.className = "math"; m.setAttribute("data-tex", MathRead.guess(s)); m.id = "fx-m"; out.replaceWith(m); out = m; HubMath.draw(m); if (half) { cancelAnimationFrame(raf); k = 1; graph(); } else sweep();
    }
    near(box, function () { Promise.all([load("/features/notes/editor/math-read.js"), load("/features/notes/editor/math.js"), load("/features/focus/calculator.js")]).then(function () { ready = true; read(); }).catch(function () {}); });
    var SUMS = ["sin(2x) + x/3", "x^2/4 - 2", "sqrt(9 - x^2)", "3cos(x) e^(-x^2/9)"], sum = 0, pen = film(box, async function (say) {
      if (!ready) return say(300); var s = SUMS[sum++ % SUMS.length], n; for (n = (inp as HTMLInputElement).value.length; n >= 0; n--) { (inp as HTMLInputElement).value = (inp as HTMLInputElement).value.slice(0, n); await say(9); }
      for (n = 1; n <= s.length; n++) { (inp as HTMLInputElement).value = s.slice(0, n); (hear as any).key(null, SELF); if (n < s.length) read(true); await say(34); } read(); hear("fling", SELF); await say(1900);
    }, 0.5);
    ["pointerdown", "focusin"].forEach(function (n) { box.addEventListener(n, function (e) { if (e.target !== cv) pen.stop(); }); }); inp.addEventListener("input", function () { read(); }); $(".fx-c").addEventListener("click", function (e) { var b = (e.target! as HTMLElement).closest("button"); if (b) { (inp as HTMLInputElement).value = b.textContent; read(); } });
    cv.addEventListener("pointermove", function (e) { hx = e.offsetX; graph(); }); cv.addEventListener("pointerleave", function () { hx = null!; graph(); }); new ResizeObserver(graph).observe(cv);
  })();

    (function () {
      var box = $("#co"), pre = $("#co-p"), ta = $("#co-x"), out = $("#co-o"), run = $("#co-go"), ptr = $("#co-m"), L = all(".co-t button"), lang: string | undefined = "py", turn = 0, bars = function (n: number) { return "▮".repeat(n); };
      var CODE: Record<string, string> = { py: 'cups = [3, 5, 2, 7, 4]\nfor day, n in enumerate(cups, 1):\n    print(day, "▮" * n)\nprint("Tea this week:", sum(cups))', js: 'const cups = { Mon: 3, Tue: 5, Wed: 4 };\nfor (const [day, n] of Object.entries(cups))\n  console.log(day, "▮".repeat(n));\nconst all = Object.values(cups);\nconsole.log("A day:", all.reduce((a, b) => a + b) / 3);' };
      var OUT: any = { py: [3, 5, 2, 7, 4].map(function (n, d) { return d + 1 + " " + bars(n); }).concat("Tea this week: 21"), js: ["Mon " + bars(3), "Tue " + bars(5), "Wed " + bars(4), "A day: 4"] };
      function paint(s: string) { return esc(s).replace(/(&quot;.*?(?:&quot;|$)|'[^'\n]*'?)|((?:#|\/\/).*)|\b(for|in|of|if|else|elif|def|return|import|from|as|while|const|let|var|function|print|not|and|or|class|new)\b|\b(\d+(?:\.\d+)?)\b/g, function (m, str, rem, key) { return str ? "<u>" + m + "</u>" : rem ? "<s>" + m + "</s>" : key ? "<b>" + m + "</b>" : "<i>" + m + "</i>"; }) + "\n"; }
      function put(s: string) { (ta as HTMLInputElement).value = s; pre.innerHTML = paint(s); }
      function pickLang(k: string | undefined) { lang = k; L.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.c === k); }); }
      function line(t: string, c?: string) { var d = document.createElement("div"); d.textContent = t; if (c) d.className = c; out.appendChild(d); out.scrollTop = 1e6; }
      async function saved(say: (ms: number) => Promise<void>) { out.innerHTML = ""; for (var i = 0; i < OUT[lang!].length; i++) { await say(i ? 60 : 130); line((OUT as Record<string, string[]>)[lang!][i]); hear("pop", demo.on() ? SELF : { gain: 0.5 }); } }
      function mine() { if (demo.on()) { demo.stop(); ptr.classList.remove("on"); if ((ta as HTMLInputElement).value !== CODE[lang!]) put((CODE as Record<string, string>)[lang!]); } }
      function go() {
        mine(); var me = ++turn; if ((ta as HTMLInputElement).value.trim() === (CODE as Record<string, string>)[lang!]) { saved(function (ms: number) { return wait(calm.matches ? 0 : ms).then(function () { if (me !== turn) throw film; }); }).catch(function () {}); return; }
        out.innerHTML = ""; line("Running…", "dim"); var first = true; function fresh() { if (first) { out.innerHTML = ""; first = false; } }
        load("/features/notes/editor/coderun.js").then(function () { HubCode.run(lang!, (ta as HTMLInputElement).value, [], function (m) { if (me !== turn) return; if (m.t === "state" && first) { out.innerHTML = ""; line(m.s, "dim"); } if (m.t === "out") { fresh(); m.parts.forEach(function (p) { p[1].replace(/\n$/, "").split("\n").forEach(function (l) { line(l, p[0] === "err" ? "err" : ""); }); }); } if (m.t === "done" && first) { fresh(); line("Done. It printed nothing.", "dim"); } }); }, function () { fresh(); line("That didn’t load. Try again.", "err"); });
      }
      var demo = film(box, async function (say) {
        pickLang(lang); put(""); out.innerHTML = ""; ptr.classList.remove("on"); await say(200); var s = (CODE as Record<string, string>)[lang!], n; for (n = 1; n <= s.length; n++) { put(s.slice(0, n)); (hear as any).key(s[n - 1] === "\n" ? "enter" : null, SELF); await say(s[n - 1] === "\n" ? 60 : 10); }
        await say(120); var b = box.getBoundingClientRect(), r = run.getBoundingClientRect(); ptr.style.transition = "none"; ptr.style.transform = "translate(" + b.width * 0.3 + "px," + b.height * 0.5 + "px)"; void ptr.offsetWidth; ptr.style.transition = ""; ptr.classList.add("on"); ptr.style.transform = "translate(" + (r.left - b.left + r.width * 0.55) + "px," + (r.top - b.top + r.height * 0.55) + "px)";
        await say(520); press(run); (hear as any).key(2, { auto: 1, gain: 3 }); await saved(say); await say(400); ptr.classList.remove("on"); await say(1700); lang = lang === "py" ? "js" : "py";
      }, 0.5);
      put(CODE.py); if (calm.matches) OUT.py.forEach(function (l: string) { line(l); });
      ta.addEventListener("focus", mine); ta.addEventListener("pointerdown", mine); ta.addEventListener("input", function () { pre.innerHTML = paint((ta as HTMLInputElement).value); }); ta.addEventListener("scroll", function () { pre.scrollLeft = ta.scrollLeft; pre.scrollTop = ta.scrollTop; });
      ta.addEventListener("keydown", function (e) { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); } }); run.addEventListener("click", go);
      L.forEach(function (b) { b.addEventListener("click", function () { mine(); turn++; pickLang(b.dataset.c); put((CODE as Record<string, string>)[lang!]); out.innerHTML = ""; }); });
    })();

  (function () {
    var r = rng(4), w = ""; for (var i = 0; i < 46; i++) w += '<i style="--h:' + Math.round(18 + r() * 80) + ";--n:" + i + '"></i>'; $("#wave").innerHTML = w;
    var cam = $("#cam"), slot = $("#cam-s"), phone = $("#cam-p"), view = $("#cam-v"), shut = $("#cam-b"), snaps = 0, WHO = [["cat", "Comes by at four"], ["duck", "Lives in the bath"], ["fox", "Only seen once"], ["capy", "Everyone’s friend"]], SKY = ["#ffc9a3,#e8794d", "#bfe3f5,#4a90c2", "#cfe8c4,#5a9a52", "#e6d3f7,#8f6bc4"], flying = false;
    function shot() { var n = snaps % WHO.length, c = SKY[n].split(","); return '<div class="cam-i" style="--a:' + c[0] + ";--b:" + c[1] + '">' + PetArt.svg(WHO[n][0], 0, "") + "</div>"; }
    function pose() { view.innerHTML = shot(); }
    function empty() { slot.innerHTML = WHO.map(function () { return "<figure></figure>"; }).join(""); }
    async function snap(self?: { auto: number } | PointerEvent) {
      if (flying || !window.PetArt) return; flying = true; var n = snaps % WHO.length; if (!n) empty(); var f = slot.children[n], b, v, t, d = document.createElement("div"); f.innerHTML = "<div></div><figcaption>" + WHO[n][1] + "</figcaption>"; press(shut); hear("shot", self === SELF ? SELF : null); cam.classList.remove("flash"); void cam.offsetWidth; cam.classList.add("flash"); d.className = "cam-f"; d.innerHTML = shot(); b = cam.getBoundingClientRect(); v = view.getBoundingClientRect(); t = (f.firstChild! as HTMLElement).getBoundingClientRect();
      if (!calm.matches) { d.style.cssText = "left:" + (t.left - b.left) + "px;top:" + (t.top - b.top) + "px;width:" + t.width + "px;height:" + t.height + "px"; cam.appendChild(d); await d.animate([{ transform: "translate(" + (v.left - t.left) + "px," + (v.top - t.top) + "px) scale(" + v.width / t.width + "," + v.height / t.height + ")" }, { transform: "translate(" + (v.left - t.left) * 0.4 + "px," + ((v.top - t.top) - 50) + "px) scale(.9) rotate(-9deg)", offset: 0.5 }, { transform: "none" }], { duration: 560, easing: "cubic-bezier(.4,0,.2,1)" }).finished.catch(function () {}); }
      d.style.cssText = ""; f.replaceChild(d, f.firstChild!); f.classList.add("in"); hear("paper", { auto: self === SELF, gain: 0.7 }); snaps++; phone.classList.add("pan"); setTimeout(function () { pose(); phone.classList.remove("pan"); }, calm.matches ? 0 : 260); flying = false;
    }
    empty(); shut.addEventListener("click", snap); near(cam, function () { load("/features/focus/pet-art.js").then(function () { pose(); if (calm.matches) snap(); film(cam, async function (say) { await say(snaps % WHO.length ? 600 : snaps ? 1500 : 500); await snap(SELF); await say(150); }, 0.5); }).catch(function () {}); });
  })();

  /* the web beside the note: a word is typed, a page opens, and the line you like goes into the note */
  (function () {
    const box = $("#br"), t = $("#br-t"), mark = $("#br-m"), q = $("#br-q"), W = "newton’s cr", LINE = mark.textContent!;
    if (calm.matches) { box.classList.add("on", "page", "mark"); t.textContent = "newton’s cradle"; q.textContent = LINE; return; }
    film(box, async (say) => {
      box.classList.remove("on", "pick", "page", "mark"); t.textContent = ""; q.textContent = ""; await say(600);
      for (let n = 1; n <= W.length; n++) { t.textContent = W.slice(0, n); (hear as any).key(null, SELF); if (n === 3) box.classList.add("on"); await say(75); }
      await say(500); box.classList.add("pick"); hear("pop", SELF); await say(420); t.textContent = "newton’s cradle"; box.classList.add("page"); hear("page", SELF); await say(1300); box.classList.add("mark"); hear("draw", SELF); await say(900);
      const k = box.offsetWidth / box.getBoundingClientRect().width, b = box.getBoundingClientRect(), m = mark.getBoundingClientRect(), f = document.createElement("div"), at = (x: number, y: number) => "translate(" + x + "px," + y + "px)"; q.textContent = LINE; q.style.opacity = "0"; const to = q.getBoundingClientRect();
      f.className = "br-fly"; f.textContent = LINE; f.style.cssText = "left:0;top:0;width:" + Math.min(m.width, to.width + 40) * k + "px"; box.appendChild(f); hear("fling", SELF);
      await f.animate([{ transform: at((m.left - b.left) * k, (m.top - b.top) * k), opacity: 0 }, { opacity: 1, offset: 0.1 }, { transform: at((m.left + to.left - 2 * b.left) / 2 * k, (Math.min(m.top, to.top) - b.top) * k - 60) + " rotate(-5deg)", offset: 0.5 }, { transform: at((to.left - b.left) * k, (to.top - b.top) * k), opacity: 1 }], { duration: 760, easing: "cubic-bezier(.45,0,.2,1)" }).finished.catch(() => {});
      f.remove(); q.style.opacity = ""; hear("paper", SELF); await say(3200);
    }, 0.4);
  })();

  /* ------------------------------------------------------------------ write: a note, and a hand of cards beside it. Each card is played into the note, and there it is what it says */
  (function () {
    const sec = $("#deal"), pin = $("#deal-pin"), note = $("#note"), view = $(".note-v", note), page = $("#note-p"), hand = $("#hand"), C = all(".hc", hand), B = all(".nb", page), n = C.length, slot = B.map((b) => $(".nb-s", b));
    near(sec, () => { ["/features/notes/note-diff.js", "/features/notes/editor/math.js", "/features/notes/editor/math-read.js", "/features/focus/calculator.js", "/features/focus/pet-art.js"].forEach((u) => { load(u).catch(() => {}); }); });
    if (calm.matches) { sec.classList.add("flat"); sec.dataset.at = "0"; B.forEach((b) => b.classList.add("go")); return; }
    let step = 7, W = 0, H = 0, w = 0, h = 0, one = false, V = 0, nx = 0, ny = 0, hx = 0, hy = 0, off: number[] = [], S: number[][] = [], open = 0, last = 0; const QUIET = { auto: 1 };
    function size() {
      W = pin.clientWidth; H = pin.clientHeight; one = small.matches; w = one ? Math.min(150, W * 0.36) : clamp(Math.min(W * 0.145, H * 0.27), 140, 280); h = w * 1.4; hand.style.setProperty("--w", w.toFixed(1) + "px"); hand.style.setProperty("--h", h.toFixed(1) + "px");
      nx = note.offsetLeft + view.offsetLeft; ny = note.offsetTop + view.offsetTop; V = view.clientHeight; note.style.setProperty("--bh", Math.round(V * (one ? 0.76 : 0.68)) + "px");
      const max = Math.max(0, page.offsetHeight - V); S = slot.map((e) => { const b = e.parentElement as HTMLElement; return [b.offsetLeft + e.offsetLeft, b.offsetTop + e.offsetTop, e.offsetWidth, e.offsetHeight]; }); off = S.map((q) => clamp(q[1] + q[3] / 2 - V * 0.53, 0, max));
      const right = note.offsetLeft + note.offsetWidth; hx = one ? W / 2 : (right + W - 26) / 2; hy = one ? H - h * 0.36 : H * 0.6; step = Math.asin(clamp(((one ? W - 20 : (W - right) * 1.06) - w) / 2 / (h * 1.9), 0.1, 0.6)) * 180 / Math.PI / 2.5;
    }
    const start = (i: number) => 0.125 + i * 0.142, FLY = 0.08, out = (t: number) => 1 - Math.pow(1 - t, 3);
    function draw(p: number) {
      if (!w) return; const fan = out(part(p, 0.015, 0.1)); let y = 0, gone = 0;
      for (let i = 0; i < n; i++) { y = mix(y, off[i], ease(part(p, start(i) - 0.035, start(i) + 0.035))); gone += ease(part(p, start(i), start(i) + FLY * 0.8)); }
      page.style.transform = "translate3d(0," + (-y).toFixed(1) + "px,0)";
      const left = n - gone, mid = (Math.max(1, left) - 1) / 2;
      C.forEach((el, i) => {
        const t = part(p, start(i), start(i) + FLY), j = Math.max(0, i - gone), a = (j - mid) * step * fan, first = clamp(1 - j, 0, 1) * fan, turn = 1 - ease(part(p, 0.025 + i * 0.008, 0.07 + i * 0.008)), R = h * 1.9;
        /* in the hand: round a point far below, the next one a little out of it */
        const px = hx + Math.sin(a * Math.PI / 180) * R + (1 - fan) * i * 1.4, py = hy + (1 - Math.cos(a * Math.PI / 180)) * R - first * h * 0.13 - (1 - fan) * i * 1.6;
        const q = S[i], gx = nx + q[0] + q[2] / 2, gy = ny + q[1] + q[3] / 2 - y, e = ease(t), up = Math.sin(t * Math.PI), big = Math.min(q[3] / h, q[2] / w) * 0.96;
        const x = mix(px, gx, e), v = mix(py, gy, e) - up * H * 0.12, rot = mix(a, 0, e) - up * 13, sc = mix(1 + first * 0.05, big, e) + up * 0.06, flip = turn * 180 + up * 34;
        el.style.zIndex = String(t > 0 ? 60 : 30 - i); el.classList.toggle("down", turn > 0.5); el.style.opacity = String(1 - part(t, 0.84, 1)); el.style.visibility = t >= 1 ? "hidden" : "";
        el.style.transform = "translate3d(" + (x - w / 2).toFixed(1) + "px," + (v - h / 2).toFixed(1) + "px,0) rotate(" + rot.toFixed(2) + "deg)" + (flip ? " perspective(1200px) rotateY(" + flip.toFixed(1) + "deg)" : "") + " scale(" + sc.toFixed(4) + ")";
        const go = t > 0.86, was = B[i].classList.contains("go"); if (go !== was) { B[i].classList.toggle("go", go); if (go) hear("thump", { auto: 1, gain: 0.8 }); } B[i].classList.toggle("next", t > 0.02 && !go || !go && i === Math.round(gone) && p > start(i) - 0.03);
      });
      const f = Math.floor(gone + 0.9); if (f !== last) { if (f > last) hear("fling", { auto: 1, gain: 0.9 }); last = f; } const o = fan > 0.4 ? 1 : 0; if (o !== open) { open = o; hear("paper", QUIET); }
    }
    let at = 0; const again = () => { size(); draw(at); }; again(); const ro = new ResizeObserver(again); ro.observe(pin); ro.observe(view);
    /* one card after the other, each with time to show what it does; at the end they all come back to the pack. A card you take is played next */
    const STAY = [4.8, 3.4, 4.6, 3.6, 4.4, 3.6], K = [[0, 0], [start(0) - 0.035, 1.5]]; let t = 1.5; STAY.forEach((d, i) => { K.push([start(i) + FLY + 0.005, t += 1.15], [i < n - 1 ? start(i + 1) - 0.035 : 1, t += d]); }); K.push([1, t += 2.4], [0, t += 1.5], [0, t += 0.4]);
    const run = plays(sec, K, (p) => { at = p; draw(p); }, true); C.forEach((el, i) => el.addEventListener("click", () => run.hurry(start(i) + FLY)));
  })();

  /* ------------------------------------------------------------------ a PDF goes to the AI, a lesson opens, and is written while you watch. All of it hangs on the scroll; what flies goes by the clock */
  let write: (w: number) => void = () => {}, nib = () => [0.5, 0.5];
  (function () {
    const sec = $("#learn"), orbit = $("#orbit"), ob = all(".ob", orbit), pdf = $("#pdf"), ask = $("#askb"), pct = $("#ask-p"), typed = $("#ask-t"), go = $("#ask-s"), gen = $<HTMLCanvasElement>("#gen"), c = gen.getContext("2d")!, face = $('[data-face="learn"]'), lw = $("#lw"), TEXT = "Turn this into a lesson";
    if (calm.matches) { sec.classList.add("flat"); sec.dataset.at = "0"; [ask, pdf, gen].forEach((e) => { e.style.display = "none"; }); return; }
    const rnd = rng(19), WORD = ["angle", "speed", "gravity", "45°", "v²", "sin 2θ", "height", "range", "10 m/s", "why?"], bits = Array.from({ length: 46 }, (_, i) => ({ d: rnd(), v: 0.55 + rnd() * 0.5, b: (rnd() - 0.5) * 2, s: 1.5 + rnd() * 2.5, w: i < 10 ? WORD[i] : "", h: rnd() < 0.7 ? "#54a9ff" : "#ffc24a" }));
    let P = 0, raf = 0, sent = false, up = false, done = false, opened = false, letter = 0, sm = false; const home = ob.map(() => ({ x: 0, y: 0 })), X = ob.map((o) => parseFloat(o.style.getPropertyValue("--x")));
    function size() {
      sm = small.matches; const wide = orbit.offsetWidth, room = sm ? 0 : (root.clientWidth / (parseFloat(root.style.getPropertyValue("--oz")) || 1) - wide) / 2;
      if (!sm) ob.forEach((o, i) => { o.style.setProperty("--x", (X[i] < wide / 2 ? Math.max(X[i], 34 - room) : Math.min(X[i], wide + room - o.offsetWidth - 74)).toFixed(0) + "px"); });
      ob.forEach((o, i) => { home[i] = { x: o.offsetLeft + o.offsetWidth / 2, y: o.offsetTop + o.offsetHeight / 2 }; }); const k = Math.min(1.5, devicePixelRatio || 1) * (sm ? 1 : 0.8); gen.width = Math.round(gen.offsetWidth * k); gen.height = Math.round(gen.offsetHeight * k);
    }
    /* what the mascot has read goes over to the page, word by word */
    let fx = 0, fy = 0;
    function stream(now: number) {
      const W = gen.offsetWidth, H = gen.offsetHeight, on = part(P, 0.42, 0.46) * (1 - part(P, 0.78, 0.81)); c.setTransform(gen.width / W, 0, 0, gen.height / H, 0, 0); c.clearRect(0, 0, W, H); if (!on || sm) { raf = 0; return; } raf = requestAnimationFrame(stream);
      const h = nib(), ax = fx - gen.offsetLeft, ay = fy - gen.offsetTop, bx = lw.offsetLeft + h[0] * lw.offsetWidth - gen.offsetLeft, by = lw.offsetTop + h[1] * lw.offsetHeight - gen.offsetTop, t = now / 1000, L = isLight(); c.lineCap = "round"; c.textAlign = "center"; c.textBaseline = "middle";
      bits.forEach((q) => {
        const at = (k: number) => { const m = 1 - k, cx = (ax + bx) / 2 + q.b * 60, cy = Math.min(ay, by) - 120 + q.b * 90; return [m * m * ax + 2 * m * k * cx + k * k * bx, m * m * ay + 2 * m * k * cy + k * k * by]; }, k = (t * 0.5 * q.v + q.d) % 1, a = at(k); c.globalAlpha = on * Math.min(1, k * 6) * Math.min(1, (1 - k) * 5) * 0.8;
        if (q.w) { c.fillStyle = L ? "#0b2a52" : "#e8eef6"; c.font = "700 " + (24 - k * 9).toFixed(1) + "px Inter,system-ui,sans-serif"; c.fillText(q.w, a[0], a[1]); return; }
        const b = at(Math.max(0, k - 0.045)); c.strokeStyle = q.h; c.lineWidth = q.s; c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0], a[1]); c.stroke();
      }); c.globalAlpha = 1;
    }
    function draw(p: number) {
      P = p; const s = orbit.style, inn = 1 - Math.pow(1 - part(p, 0, 0.08), 3), fall = part(p, 0.04, 0.16), got = part(p, 0.16, 0.24), leave = ease(part(p, 0.36, 0.42)), page = part(p, 0.37, 0.45), pe = 1 - Math.pow(1 - page, 3), pop = part(p, 0.84, 0.88);
      ask.style.opacity = String(inn * (1 - leave)); ask.style.transform = "translateY(" + ((1 - inn) * 160 - leave * 60) + "px) scale(" + (1 + leave * 0.12) + ")"; ask.style.visibility = leave >= 1 || !inn ? "hidden" : "";
      /* down it falls, turning, into the box */
      const px = pdf.offsetLeft, py = pdf.offsetTop, tx = ask.offsetLeft + 60 - px - 78, ty = ask.offsetTop + 50 - py - 100, e = ease(fall), hang = Math.sin(Math.min(1, fall * 1.6) * Math.PI / 2), far = part(fall, 0.55, 1), fe = ease(far);
      pdf.style.visibility = fall <= 0 || fall >= 1 ? "hidden" : ""; pdf.style.transform = "translate(" + (mix((1 - hang) * (sm ? 260 : 760), tx, fe)).toFixed(1) + "px," + (mix((1 - hang) * -620, ty, fe) - Math.sin(far * Math.PI) * 60).toFixed(1) + "px) perspective(900px) rotateY(" + ((1 - hang) * 200).toFixed(1) + "deg) rotate(" + ((1 - e) * 34 - fe * 8).toFixed(1) + "deg) scale(" + mix(1.25, 0.2, fe).toFixed(3) + ")";
      s.setProperty("--fo", String(part(fall, 0.93, 1))); s.setProperty("--fp", got.toFixed(3)); pct.textContent = got < 1 ? Math.round(got * 100) + "%" : "24 pages"; if (got > 0 !== up) { up = got > 0; if (up) { hear("drop"); guide.wow = 0.6; } }
      const l = Math.round(part(p, 0.25, 0.335) * TEXT.length); if (l !== letter) { typed.textContent = TEXT.slice(0, l); if (l > letter) (hear as any).key(TEXT[l - 1] === " " ? "space" : null); letter = l; }
      const st = p > 0.35; if (st !== sent) { sent = st; if (st) { press(go); (hear as any).key(2, { gain: 2 }); if (pupil) { pupil.goal += TAU; pupil.wow = 1; } } }
      /* the page opens out of the box, and is written */
      const o = page > 0; if (o !== opened) { opened = o; hear("page"); } lw.style.visibility = page ? "" : "hidden"; lw.style.opacity = String(Math.min(1, page * 3)); lw.style.transform = "translateY(" + ((1 - pe) * 130 - Math.sin(pop * Math.PI) * 10).toFixed(1) + "px) scale(" + mix(0.62, 1, pe).toFixed(4) + "," + mix(0.24, 1, pe).toFixed(4) + ")"; write(part(p, 0.45, 0.82));
      const all_ = p > 0.835; if (all_ !== done) { done = all_; if (all_) { hear("arrive", { gain: 1.2 }); if (pupil) { pupil.goal += TAU; pupil.wow = 1.5; } } }
      /* it moves aside for the page, and looks at what is being written */
      const m = ease(part(p, 0.36, 0.45)), off = ease(part(p, 0.82, 0.9)), k = mix(0.86 + 0.14 * inn, sm ? 0 : 0.5 - off * 0.13, m) * (1 + Math.sin(pop * Math.PI) * 0.16), dx = (sm ? 0 : -(face.offsetLeft + face.offsetWidth / 2) + 20) * m, dy = (sm ? -80 : 350 + (1 - part(p, 0.82, 0.88)) * -70) * m, ex = sm ? 0 : off * 1262; fx = face.offsetLeft + face.offsetWidth / 2 + dx; fy = face.offsetTop + face.offsetHeight / 2 + dy;
      face.style.transform = "translate(" + (dx + ex).toFixed(1) + "px," + (dy + (ex ? off * -238 - Math.sin(part(p, 0.82, 0.9) * Math.PI) * 150 : 0)).toFixed(1) + "px) scale(" + k.toFixed(4) + ")"; face.style.visibility = k < 0.02 ? "hidden" : "";
      if (m > 0.5 && p < 0.82) { const h = nib(); guide.x = 0.75; guide.y = clamp((h[1] - 0.5) * 1.4, -0.7, 0.7); } else { guide.x = p < 0.16 ? 0.5 - fall * 0.5 : 0; guide.y = p < 0.13 ? -0.5 + fall : p < 0.4 ? 0.9 : -0.3; }
      ob.forEach((b, i) => {
        const a = sm ? 0.84 + i * 0.034 : 0.845 + [0, 1, 3, 2][i] * 0.016, t = part(p, a, a + (sm ? 0.045 : 0.07)), q = 1 - Math.pow(1 - t, 3), over = t < 1 ? 1 + Math.sin(t * Math.PI) * 0.12 : 1; b.style.opacity = String(Math.min(1, t * 5)); b.style.visibility = t ? "" : "hidden";
        if (sm) { b.style.transform = "translateY(" + ((1 - q) * 380 - (ob.length - 1 - i) * 8 * q).toFixed(1) + "px) rotate(" + (i === 3 ? 0 : (i % 2 ? 2 : -2) * q + (1 - q) * 16).toFixed(2) + "deg)"; return; }
        b.style.transform = "translate(" + ((664 - home[i].x) * (1 - q)).toFixed(1) + "px," + ((400 - home[i].y) * (1 - q)).toFixed(1) + "px) rotate(calc(var(--r) + " + ((1 - q) * (i % 2 ? 40 : -40)).toFixed(1) + "deg)) scale(" + ((0.2 + 0.8 * q) * over).toFixed(4) + ")";
      });
      if (!raf && p > 0.42 && p < 0.81) raf = requestAnimationFrame(stream);
    }
    size(); draw(0); new ResizeObserver(() => { size(); draw(P); }).observe(orbit); addEventListener("resize", () => { size(); draw(P); });
    plays(sec, [[0, 0], [0.16, 2.3], [0.24, 3.1], [0.35, 4.9], [0.45, 6.1], [0.82, 12.8], [1, 15]], draw);
  })();

  /* ------------------------------------------------------------------ the lesson itself: a blank one first, filled in line by line, then yours to look round in */
    (function () {
      var box = $("#ls"), flow = $("#ls-p"), P = all("section", flow), tabs = all(".ls-m button"), sl = $("#ls-r"), exam = $("#ls-x"), pp = $(".ls-pp"), O = all(".ls-o"), chk = $("#ls-v"), why = $("#ls-y"), cur = 0, NAME = ["Before we begin", "Two movements at once", "See it happen", "Check yourself", "Too flat, too steep", "Twice as fast"];
      function fly(t: number) {
        (sl as HTMLInputElement).value = t as unknown as string; var up = 14.7 - 9.8 * t, y = 14.7 * t - 4.9 * t * t, c = $("#ls-c"); c.setAttribute("cx", 40 + 180 * t); c.setAttribute("cy", 200 - 15 * y); $("#ls-o").textContent = (+t).toFixed(1) + " s"; $("#ls-u").textContent = up.toFixed(1) + " m/s"; $("#ls-d").textContent = (10 * t).toFixed(1) + " m";
        $("#ls-w").textContent = Math.abs(up) < 0.6 ? "The very top. It has stopped going up, and still goes along." : up > 0 ? "Still going up, and slowing down. Along, nothing changes." : "Coming down, faster and faster. Along, nothing changes.";
      }
      function choose(b: HTMLElement | null) { O.forEach(function (o) { o.className = "ls-o" + (o === b ? " on" : ""); }); why.hidden = true; chk.textContent = "Check answer"; }
      function check() { if (!why.hidden) { show(4); return; } var b = O.filter(function (o) { return o.classList.contains("on"); })[0]; if (!b) return; var ok = !b.dataset.k; hear(ok ? "right" : "thump"); b.classList.add(ok ? "right" : "wrong"); why.innerHTML = ok ? "<b>Correct.</b>Nothing pulls it sideways, so that speed never changes." : "<b>Not quite.</b>" + b.dataset.k; why.hidden = false; chk.textContent = "Next question"; }
      function place() { var room = flow.scrollHeight - (flow.parentNode! as HTMLElement).clientHeight; flow.style.transform = "translateY(" + -Math.min(room, cur ? P[cur].offsetTop : 0) + "px)"; }
      function show(i: number) {
        var ex = i >= P.length; exam.classList.toggle("on", ex); exam.inert = !ex; cur = Math.min(i, P.length - 1); P.forEach(function (p, n) { p.inert = ex || n !== cur; }); place();
        tabs.forEach(function (b) { if (+b.dataset.i! === cur && (!cur || !b.classList.contains("c"))) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
        var k = ex ? 1 : cur / (P.length - 1); $("#ls-n").textContent = Math.round(k * 100) + "%"; $("#ls-s").textContent = ex ? "Final exam" : NAME[cur]; $("#ls-b").style.transform = "scaleX(" + k + ")"; pp.classList.toggle("no", !cur);
      }
      sl.addEventListener("input", function () { fly(+(sl as HTMLInputElement).value); }); O.forEach(function (o) { o.addEventListener("click", function () { choose(o); }); }); chk.addEventListener("click", check); $("#ls-z").addEventListener("click", function () { show(6); }); $("#ls-back").addEventListener("click", function () { show(5); }); tabs.forEach(function (b) { b.addEventListener("click", function () { show(+b.dataset.i!); }); });
      fly(0.8);
      /* every word on its own, and every frame, table and picture: in the order they are written */
      const U: { el: Element; box: boolean; sec: number; y: number; x: number }[] = [], BOX = ".ls-top,.ls-ch,.ls-bx,.ls-k,.ls-e,table,.ls-g,.ls-a input,.ls-key,.ls-o,.msg"; let head = -1, finished = calm.matches;
      if (!calm.matches) {
        P.forEach((sct, n) => (function walk(e: Element) { [...e.childNodes].forEach((k) => {
          if (k.nodeType === 1) { const q = k as Element; if (q.matches(BOX)) { q.classList.add("un"); U.push({ el: q, box: true, sec: n, y: 0, x: 0 }); } if (!q.matches("svg,.math,input,.msg,output,[id]:not(section,.ls-key)")) walk(q); return; }
          if (k.nodeType !== 3 || !k.textContent!.trim()) return; const f = document.createDocumentFragment(); k.textContent!.split(/(\s+)/).forEach((w) => { if (!w.trim()) { f.append(w); return; } const i = document.createElement("i"); i.className = "nw"; i.textContent = w; f.append(i); U.push({ el: i, box: false, sec: n, y: 0, x: 0 }); }); k.replaceWith(f);
        }); })(sct));
        const spots = () => { const f = flow.getBoundingClientRect(), k = flow.offsetHeight / (f.height || 1); if (!f.height) return; U.forEach((u) => { const b = u.el.getBoundingClientRect(); u.y = (b.top - f.top + (u.box ? 20 : b.height)) * k; u.x = (b.right - f.left) * k; }); }; new ResizeObserver(spots).observe(flow); document.fonts.ready.then(spots);
        nib = () => { const u = U[Math.max(0, head)], v = flow.parentNode as HTMLElement; return [(v.offsetLeft + u.x) / box.offsetWidth, clamp((u.y - gone) / box.offsetHeight, 0.05, 0.95)]; };
      }
      let gone = 0;
      write = (w: number) => {
        const n = w >= 1 ? U.length - 1 : Math.floor(w * U.length) - 1; if (n === head) return; const a = Math.min(n, head), b = Math.max(n, head); if (!finished && head >= 0) U[head].el.classList.remove("cur");
        for (let i = a + 1; i <= b; i++) U[i].el.classList.toggle(U[i].box ? "un" : "nw", i > n); if (n > head && !U[Math.max(0, n)].box && n % 3 === 0) (hear as any).key(null, { gain: 0.5 }); head = n; const end = w >= 1;
        if (end !== finished) { finished = end; box.classList.toggle("wip", !end); if (end) { show(0); return; } } if (end) return; const u = U[Math.max(0, n)]; u.el.classList.add("cur");
        const view = (flow.parentNode as HTMLElement).clientHeight; gone = clamp(u.y - view * 0.64, 0, Math.max(0, flow.scrollHeight - view)); flow.style.transform = "translateY(" + (-gone).toFixed(1) + "px)";
        cur = u.sec; tabs.forEach((t) => { const i = +t.dataset.i!; t.classList.toggle("to", i > u.sec); if (i === u.sec && (!i || !t.classList.contains("c"))) t.setAttribute("aria-current", "true"); else t.removeAttribute("aria-current"); }); const pc = Math.round(clamp(w, 0, 1) * 100); $("#ls-n").textContent = pc + "%"; $("#ls-s").textContent = NAME[u.sec]; $("#ls-b").style.transform = "scaleX(" + pc / 100 + ")"; pp.classList.remove("no");
      };
 new ResizeObserver(() => { if (finished) place(); }).observe(box); show(0); if (!finished) { box.classList.add("wip"); P.forEach((p) => { p.inert = true; }); write(0); } near(box, function () { load("/features/notes/editor/math.js").then(function () { HubMath.draw($(".math", flow) as HTMLElement); if (finished) place(); }).catch(function () {}); });
    })();

    /* class battle: filmed from the game. It loads when the card is near and plays while it can be seen */
    (function () { var v = $("#bt-v"); near($("#learn"), function () { (v as HTMLInputElement).src = "/assets/landing/battle.mp4"; (v as HTMLVideoElement).preload = "auto"; seen(v, function (on: any) { if (on && !calm.matches) (v as HTMLVideoElement).play().catch(function () {}); else (v as HTMLVideoElement).pause(); }, 0.2); }); })();

  /* big cards that come up over each other: the one below leans back */
  if (!calm.matches) all(".kit").forEach((kit) => { const L = all(".card", kit); scenes.push(() => { const b = kit.getBoundingClientRect(); if (b.top > VH || b.bottom < 0) return; const tops = L.map((c) => c.getBoundingClientRect().top); L.forEach((c, i) => { if (i === L.length - 1) return; const k = clamp(1 - (tops[i + 1] - VH * 0.1) / c.offsetHeight, 0, 1); c.style.transform = k ? "perspective(1400px) rotateX(" + (k * 5).toFixed(2) + "deg) scale(" + (1 - k * 0.09).toFixed(4) + ") rotate(" + (-1.6 * k).toFixed(3) + "deg)" : ""; }); }); });


  /* ------------------------------------------------------------------ together */
  (function () {
    var box = $("#tw"), note = $("#tw-n"), rows = $("#tw-p"), TITLE = "A week in Kyoto";
    var P = ([["Lin", "#7048e8", 1, 2], ["Dara", "#e8590c", 1, 3], ["Sam", "#0c8599", 1, 2]] as [string, string, number, number][]).map(function (p) { return { n: p[0], c: p[1], edit: true, slow: p[3], at: 0, k: 0 }; }), agents = true;
    var L = [["p", [0, "The train leaves at 8:12, "], [1, "so we meet at the bakery by half past seven."]], ["li", [0, "Bring the big umbrella"]], ["li", [1, "Book the hotel for day 5"]], ["li", [2, "Ask Grandma which garden she liked"]]], ticked = false, all_: { line: number; who: string | number; t: any; n: number }[] = [];
    L.forEach(function (l, i) { l.slice(1).forEach(function (j) { all_.push({ line: i, who: j[0], t: j[1], n: 0 }); }); });
    var job = function (i: number | string) { return all_.filter(function (j) { return j.who === i && j.n < j.t.length; })[0]; }, last = function (i: number) { return all_.filter(function (j) { return j.who === i && j.n; }).pop() || all_.filter(function (j) { return j.who === i; })[0]; };
    function put() {
      var at = P.map(function (p, i) { return p.edit ? job(i) || last(i) : null; }); note.innerHTML = '<b class="tw-h">' + TITLE + "</b>" + L.map(function (l, i) {
        return "<p" + (l[0] === "li" ? ' class="tw-k' + (i === 2 && ticked ? " done" : "") + '"' : "") + ">" + all_.filter(function (j) { return j.line === i; }).map(function (j) { return esc(j.t.slice(0, j.n)) + ((at as any)[j.who] === j ? '<i' + (job(j.who) ? "" : ' class="off"') + ' data-n="' + (P as any)[j.who].n + '" style="--k:' + (P as any)[j.who].c + '"></i>' : ""); }).join("") + "</p>"; }).join("");
      P.forEach(function (p, i) { var s = p.edit && job(i) ? "writing" : p.edit ? "looking" : "reading", e = rows.children[i].querySelector("small"); if (e.dataset.s !== s) { e.dataset.s = s; e.innerHTML = s === "writing" ? '<em class="hh-w" aria-hidden="true"><i></i><i></i><i></i></em>writing in ' + TITLE : "on " + TITLE; } });
    }
    var down = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg>';
    rows.innerHTML = P.map(function (p, i) { return '<div class="shd-r"><i class="hh-f" style="--pc:' + p.c + '" aria-hidden="true">' + p.n[0] + "</i><span><b>" + p.n + '</b><small></small></span><button type="button" class="shd-p" data-i="' + i + '"></button></div>'; }).join("") + '<div class="shd-r tw-a"><i class="hh-f" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="4.5" y="8" width="15" height="11" rx="3"/><path d="M12 8V4.500M9 13h.01M15 13h.01M2.500 12.500v3M21.500 12.500v3"/></svg></i><button type="button" class="shd-p wide" data-i="a"></button></div>';
    function names() { all("button", rows).forEach(function (b) { var p = P[b.dataset.i! as unknown as number], t = p ? p.edit ? "Can edit" : "Can read" : agents ? "Their AI agents can use it too" : "Their AI agents can\u2019t use it"; b.innerHTML = "<span>" + t + "</span>" + down; if (p) b.setAttribute("aria-label", p.n + ": " + t); }); }
    rows.addEventListener("click", function (e) { var b = (e.target! as HTMLElement).closest("button"); if (!b) return; if (b.dataset.i === "a") agents = !agents; else P[b.dataset.i! as unknown as number].edit = !P[b.dataset.i! as unknown as number].edit; names(); put(); });
    near(box, function () { sheet("/features/share/share-dialog.css"); }); names(); all_.forEach(function (j) { j.n = j.t.length; }); ticked = true; put(); if (calm.matches) return;
    film(box, async function (say) {
      all_.forEach(function (j) { j.n = 0; }); ticked = false; put(); await say(500); var n = 0;
      while (P.some(function (p, i) { return p.edit && job(i); })) { n++; P.forEach(function (p, i) { var j = job(i); if (p.edit && j && n > i * 7 && n % p.slow === 0) { j.n++; if (n % 2 === 0) (hear as any).key((j.t)[j.n - 1] === " " ? "space" : i + 1, { auto: 1, pan: (i - 1) * 0.6 }); } }); put(); await say(34); }
      await say(600); if (P[2].edit && !job(1)) { ticked = true; hear("right", SELF); put(); } await say(2600);
    }, 0.4);
  })();

  (function () {
    var host = $("#plan"), R: any, SAID: Record<string, BLines[]>, n = 0, page: PageState = null!, N = 5;
    var B: BState = { id: "landing", people: [{ key: "me", name: "Me", picture: "", owner: true }, { key: "lin", name: "Lin", picture: "" }, { key: "dara", name: "Dara", picture: "" }, { key: "sam", name: "Sam", picture: "" }], me: "me", own: true, edit: true, online: true, state: "", talk: {}, on: null } as unknown as BState;
    var rec = function (k: string, f: PicField) { return { k: k, f: Object.assign({ x: 0 }, f) }; }, soon = function (d: number) { var x = new Date(); x.setDate(x.getDate() + d); return TaskStore.today(x); }, line = function (name: string, what: string, arg: string | string[], ago?: number) { return { id: "l" + ++n, name: name, what: what, arg: arg, t: Date.now() - (ago || 0) * 6e4, edited: 0, picture: "", mine: name === "Me" }; };
    function fresh() {
      R = {}; N = 5; [["todo", "To do", "#8a94a6"], ["doing", "In progress", "#54a9ff"], ["look", "In review", "#ffc24a"], ["done", "Done", "#63d39b"]].forEach(function (c, i) { R[c[0]] = rec("col", { n: c[1], c: c[2], pos: i + 1, end: i === 3 ? 1 : 0 }); });
      [["shop", "Shop", "#ff93c1"], ["food", "Baking", "#ffc24a"], ["town", "Outside", "#54d1d6"]].forEach(function (l) { (R as Record<string, unknown>)[l[0]] = rec("label", { n: l[1], c: l[2] }); });
      ([["sign", "Paint the window sign", "doing", ["dara", "me"], 3, 2, "shop", "art"], ["flour", "Order the flour", "todo", ["lin"], 4, 0, "food", "task"], ["bake", "Test bake for thirty", "look", ["sam", "lin"], 2, 1, "food", "task"], ["cafe", "Ask three caf\u00e9s what they charge", "todo", ["me"], 0, 5, "town", "read"], ["door", "The oven door sticks", "doing", ["sam"], 3, 0, "shop", "bug"], ["day", "Pick the opening day", "done", ["me"], 0, null, "", "task"]] as [string, string, string, string[], number, number | null, string, string][])
        .forEach(function (t, i) { (R as Record<string, unknown>)[t[0]] = rec("task", { t: t[1], d: t[0] === "sign" ? "Big, blue, and readable from the bus." : "", col: t[2], pos: i + 1, who: t[3], pri: t[4], due: t[5] == null ? "" : soon(t[5]), lab: t[6] ? [t[6]] : [], type: t[7], start: "", rep: "", num: i + 1, made: Date.now(), done: t[2] === "done" ? 1 : 0, by: "me" }); }); N = 7;
      ([["sign", "Measure the window", 1], ["sign", "Pick the blue", 1], ["sign", "Paint the letters", 0], ["bake", "Buns", 1], ["bake", "Bread", 0]] as [string, string, number][]).forEach(function (s, i) { (R as Record<string, unknown>)["s" + i] = rec("sub", { task: s[0], t: s[1], done: s[2], pos: i }); });
      R.pic = rec("file", { task: "sign", n: "Opening month.webp", type: "image/webp", size: 214000, made: Date.now(), by: "dara" });
      SAID = { sign: [line("Me", "made", "", 190), line("Dara", "who", ["dara"], 96), line("Dara", "say", "Is this blue too dark?", 42), line("Me", "say", "I like it. Can you read it from the bus stop?", 31)], bake: [line("Sam", "say", "Second tray was better.", 80)] }; tell();
    }
    function tell() { B.talk = {}; Object.keys(SAID).forEach(function (k) { B.talk[k] = SAID[k].filter(function (l) { return l.what === "say"; }).length; }); }
    var ring = function (w: string, x?: string) { if (B.on) B.on(w, x); };
    B.set = function (id, f, k) { var r = (R as Record<string, any>)[id] = (R as Record<string, any>)[id] || rec(k!, {}), was = r.f.col; Object.assign(r.f, f); if (r.k === "task" && !r.f.num) r.f.num = N++; if (r.k === "task" && was && f.col && f.col !== was) (SAID[id] = SAID[id] || []).push(line(B.by || "Me", "col", (R as Record<string, any>)[f.col].f.n)); ring("recs"); };
    B.add = function (k, f: any) { var id = k + ++n; B.set(id as any, Object.assign({ x: 0 }, f), k as any); return id; };
    B.get = function (id) { return (R as Record<string, any>)[id] && !(R as Record<string, any>)[id].f.x ? Object.assign({ id: id }, (R as Record<string, any>)[id].f) : null; };
    B.list = function (k: any) { return Object.keys(R).filter(function (id) { return (R as Record<string, any>)[id].k === k && !(R as Record<string, any>)[id].f.x; }).map(function (id) { return Object.assign({ id: id }, (R as Record<string, any>)[id].f); }).sort(function (a, b) { return (a.pos || 0) - (b.pos || 0); }); };
    B.html = function () { return ""; }; B.close = B.flush = B.pull = function () {}; B.lines = function (id) { return Promise.resolve((SAID[id] || []).slice()); };
    B.say = function (id, words) { (SAID[id] = SAID[id] || []).push(line(B.by || "Me", "say", words)); tell(); ring("people"); return Promise.resolve(); };
    B.resay = function (id, l, words: any) { SAID[id] = SAID[id].filter(function (x) { if (x.id === l && words !== null) { x.arg = words; x.edited = 1; } return x.id !== l || words !== null; }); tell(); ring("people"); return Promise.resolve(); };
    var blobs: any = {}; B.attach = function (id: any, f) { var k = B.add("file" as any, { task: id, n: f.name, type: f.type, size: f.size, made: Date.now(), by: "me" }); blobs[k] = f; return Promise.resolve(k); };
    B.file = function (id) { return blobs[id] ? Promise.resolve((blobs)[id]) : fetch("/assets/landing/canvas-" + (isLight() ? "light" : "dark") + ".webp").then(function (r) { return r.blob(); }); };
    function carry(id: string, col: string, by: string) {
      var find = function () { return $('.tk-body [data-id="' + id + '"]', host); }, a = find(), from = a && a.getBoundingClientRect(), g = a && a.cloneNode(true); B.by = by; B.set(id, { col: col, pos: 0, done: col === "done" ? Date.now() : 0 }); B.by = ""; var b = find(); if (!a || !b) return;
      var h = host.getBoundingClientRect(), to = b.getBoundingClientRect(), fly = document.createElement("div"), pos = function (r: DOMRect) { return "translate(" + (r.left - h.left) + "px," + (r.top - h.top) + "px)"; }; fly.className = "tk tk-fly"; fly.style.cssText = "position:absolute;z-index:19"; (g as HTMLElement).classList.add("tk-ghost"); (g as HTMLElement).style.width = from.width + "px"; fly.appendChild(g); host.appendChild(fly); b.style.opacity = String(0); hear("flick", SELF); setTimeout(function () { hear("thump", { auto: 1, gain: 0.8 }); if (col === "done") hear("right", SELF); }, 560);
      (g as HTMLElement).animate([{ transform: pos(from) }, { transform: pos(to) }], { duration: 620, easing: "cubic-bezier(.5,0,.2,1)", fill: "both" }).finished.then(function () { fly.remove(); var c = find(); if (c) c.style.opacity = ""; }, function () { fly.remove(); });
    }
    near(host, function () {
      sheet("/features/tasks/tasks.css"); load("/features/tasks/task-store.js").then(function () { return load("/features/tasks/tasks.js"); }).then(function () {
        fresh(); page = TaskPage.mount(host, { board: B, title: "Opening the bakery", view: "board", keep: false }); if (calm.matches) return; var first = true;
        var f = film(host, async function (say) {
          if (!first) { if (page.open()) page.show(""); fresh(); ring("recs"); } first = false; await say(1300);
          carry("flour", "doing", "Lin"); await say(1300); (B.set as any)("s4", { done: 1 }); hear("pop", SELF); await say(700); carry("bake", "done", "Sam"); await say(1400);
          B.add("task" as any, { t: "Thank-you cards for the neighbours", d: "", col: "todo", pos: 9, who: ["lin"], pri: 1, due: soon(7), lab: ["town"], type: "task", start: "", rep: "", made: Date.now(), done: 0, by: "lin" }); hear("pop", SELF); await say(1500);
          if (host.clientWidth > 760 && (document.activeElement === document.body || host.contains(document.activeElement))) { page.show("sign"); (document.activeElement! as HTMLElement).blur(); await say(1700); B.by = "Dara"; B.say("sign", "From the second bench, easily."); B.by = ""; ring("talk", "sign"); await say(2600); page.show(""); if (host.contains(document.activeElement)) (document.activeElement! as HTMLElement).blur(); await say(900); }
        }, 0.5);
        ["pointerdown", "keydown"].forEach(function (k) { host.addEventListener(k, function () { f.stop(); }, true); });
      }).catch(function (e) { console.error(e); });
    });
  })();

  /* ------------------------------------------------------------------ draw: a camera over one big board. [x, y, zoom, tilt], held at each stop */
  var landed = false, arrive: (v: boolean) => void = function () {};
  (function () {
    var sec = $("#draw"), fly = $("#fly"), world = $("#world"), land = $("#land"), st = all(".st", world), rt = all(".route path"), AT = [[0, 0], [1900, 760], [3720, -160], [5450, 760]], HOLD = [[0, 0.08], [0.23, 0.35], [0.48, 0.59], [0.72, 0.82]];
    st.forEach(function (s, i) { s.style.left = AT[i][0] + "px"; s.style.top = AT[i][1] + "px"; }); rt.forEach(function (p) { var l = (p as unknown as SVGPathElement).getTotalLength(); p.style.strokeDasharray = l as unknown as string; p.dataset.l = l as unknown as string; p.style.strokeDashoffset = l as unknown as string; });
    pinned(sec, function (p, b) {
      var i = 0, z0 = small.matches ? Math.min(innerWidth / 690, VH / 900) : Math.min(innerWidth / 1330, VH / 800), t = 0; while (i < 3 && p > HOLD[i][1]) { t = part(p, HOLD[i][1], HOLD[i + 1][0]); if (t < 1) break; i++; t = 0; } if (calm.matches) { i += t > 0.5 ? 1 : 0; t = 0; }
      var a = AT[i], c = AT[Math.min(3, i + 1)], e = ease(t), x = mix(a[0], c[0], e), y = mix(a[1], c[1], e), z = z0 * (1 - Math.sin(e * Math.PI) * 0.42), tilt = Math.sin(e * Math.PI) * (i % 2 ? 5 : -5), out = part(p, 0.89, 0.97); var go = part(p, 0.82, 0.9); z *= 1 - ease(go) * 0.55;
      world.style.transform = "scale(" + z.toFixed(4) + ") rotate(" + tilt.toFixed(2) + "deg) translate(" + -x.toFixed(1) + "px," + -y.toFixed(1) + "px)"; world.style.opacity = String(1 - part(p, 0.83, 0.885)); fly.style.setProperty("--z", z.toFixed(4)); fly.style.setProperty("--px", (innerWidth / 2 - x * z).toFixed(1) + "px"); fly.style.setProperty("--py", (VH / 2 - y * z).toFixed(1) + "px");
      st.forEach(function (s, n) { if (b.top < VH * 0.45 && (n === i ? t < 0.6 : n === i + 1 && t > 0.62)) { if (!s.classList.contains("on")) { s.classList.add("on"); hear("draw", { gain: 0.8 }); if (n === 2) type($("[data-say]", s)); } } }); rt.forEach(function (r, n) { r.style.strokeDashoffset = String((r.dataset.l! as unknown as number) * (1 - (n < i ? 1 : n === i ? e : 0))); });
      land.style.setProperty("--o", out.toFixed(3)); land.classList.toggle("near", p > 0.8); if (!landed && p > 0.95) hear("arrive"); landed = p > 0.95; land.classList.toggle("in", landed); arrive(landed);
    });
    function type(el: HTMLElement) { var s = el.dataset.say, n = 0; if (calm.matches) { el.textContent = s!; return; } (function f() { el.textContent = s!.slice(0, ++n); playing = null!; (hear as any).key(null, SELF); if (n < s!.length) setTimeout(f, 24); })(); }
  })();

  /* ------------------------------------------------------------------ where the flight lands: the app's own canvas, with all its tools, and the sky behind it. What is drawn by hand is drawn while you look, then it is on the board like the rest: take it and move it */
  (function () {
    const host = $("#board"), land = $("#land"), go = $("#board-go"), over = $("#dw"), art = $<SVGSVGElement>(".dw-a", over), pencil = $<SVGSVGElement>("#pencil"), inks = all<SVGPathElement>(".ink", art), late = all<SVGPathElement>(".late", art), me = $<SVGGElement>(".me", art), face = $('[data-face="draw"]'), rest = [1318, 404]; let cv: any = null, going = false, lite = false, state = 0, raf = 0, phone = small.matches;
    const SHIFT = phone ? [-790, 320] : [0, 0], INK = [["#1b2b4d", "#f1f3f5"], ["#34496a", "#ced4da"], ["#d98200", "#ffc24a"]], tint = (i: number) => INK[i][isLight() ? 0 : 1];
    if (phone) { me.setAttribute("transform", "translate(-790 320)"); face.style.left = 820 - 790 + "px"; face.style.top = 259 + 320 + "px"; late[0].style.display = "none"; inks[1].style.display = "none"; $(".cur", over).style.cssText = "left:560px;top:520px"; }
    late[0].style.display = "none";
    function doc() {
      const it: any[] = []; let n = 0; const id = () => "lp" + n++;
      const box = (x: number, y: number, t: string, f: string, type = "rect") => { it.push({ id: id(), type, x, y, w: 176, h: 88, rot: 0, op: 1, stroke: f, sw: 3, dash: "solid", fill: f, rad: 16, text: t, font: "inter", size: 19, bold: true, align: "center", color: "#ffffff", lh: 1.2 }); };
      const note = (x: number, y: number, t: string, f: string, r: number) => { it.push({ id: id(), type: "sticky", x, y, w: 186, h: 168, rot: r, op: 1, text: t, fill: f, font: "inter", size: 20, align: "left", color: "#1e1e1e", lh: 1.3 }); };
      const arrow = (a: number[], b: number[]) => { it.push({ id: id(), type: "arrow", pts: [a, b], x: 0, y: 0, stroke: tint(1), sw: 4, dash: "solid", op: 1, rot: 0, route: "straight", start: "none", end: "tri", cap: "round" }); };
      it.push({ id: id(), type: "text", x: 72, y: 66, w: 520, h: 290, rot: 0, op: 1, text: "DRAW ON\nA CANVAS", font: "anton", size: 128, bold: false, align: "left", color: tint(0), auto: true, lh: 1.12 });
      const X = phone ? [30, 262, 494] : [666, 902, 1138], Y = phone ? 420 : 90; box(X[0], Y, "Get the keys", "#1971c2"); box(X[1], Y, "Test bake", "#6741d9"); box(X[2], Y, "Open the doors", "#2f7d3f", "ellipse"); arrow([X[0] + 180, Y + 44], [X[1] - 5, Y + 44]); arrow([X[1] + 180, Y + 44], [X[2] - 5, Y + 44]);
      if (!phone) { note(84, 520, "Window sign: big and blue", "#fff3a3", -0.087); note(256, 556, "Free bun for the first 50", "#ffd6e7", 0.07); it.push({ id: id(), type: "chart", kind: "bar", x: 560, y: 470, w: 280, h: 250, rot: 0, op: 1, labels: ["Rent", "Oven", "Paint", "Flour"], series: [{ name: "Budget", values: [12, 19, 5, 8] }] }); }
      return { v: 1, board: isLight() ? "white" : "dark", grid: "dots", items: it };
    }
    const frame = () => cv && cv.fit([phone ? { type: "rect", x: -80, y: 60, w: 860, h: 1010, rot: 0 } : { type: "rect", x: 56, y: 50, w: 1290, h: 760, rot: 0 }]);
    /* the hand-drawn layer keeps to the board, wherever it is moved */
    function follow() { raf = requestAnimationFrame(follow); if (!cv) return; const v = cv.view(), t = "translate(" + v.x.toFixed(2) + "px," + v.y.toFixed(2) + "px) scale(" + v.z.toFixed(4) + ")"; if (over.style.transform !== t) over.style.transform = t; }
    function mount() {
      return Promise.all([load("/features/notes/note-fonts.js"), load("/features/notes/note-bar.js"), document.fonts.load("100px Anton")]).catch(() => {}).then(() => { if (window.NoteFonts && !window.NotesFonts) window.NotesFonts = { ...NoteFonts, lazy() {} } as any; return load("/features/canvas/canvas.js"); }).then(() => {
        /* what you drew stays when light and dark change: only the board and the plain inks do */
        let old: any = null; const L = isLight(); if (cv) { old = cv.doc(); cv.destroy(); const swap = (v: string) => { const p = INK.find((q) => q[L ? 1 : 0] === v); return p ? p[L ? 0 : 1] : v; }; old.board = L ? "white" : "dark"; old.items.forEach((i: any) => { if (i.type === "sticky" || i.hl) return; if (i.stroke !== i.fill) i.stroke = swap(i.stroke); if (i.type !== "rect" && i.type !== "ellipse") i.color = swap(i.color); }); }
        lite = L; land.style.transform = "none"; host.classList.add("live"); host.innerHTML = ""; const d = document.createElement("div"); d.style.cssText = "position:absolute;inset:0"; host.appendChild(d); cv = window.NoteCanvas.mount(d, old || doc(), { title: "", onChange() {}, onTitle() {}, toast() {}, clear: true } as any);
        if (phone && !host.classList.contains("mine")) cv.preview(true); requestAnimationFrame(() => requestAnimationFrame(() => { frame(); land.style.transform = ""; })); over.classList.add("set");
      }).catch((e) => { console.error(e); });
    }
    function pen(p: SVGPathElement, c: string, w: number) { const l = p.getTotalLength(), n = Math.round(l / 9), pts = Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(l * i / n); return [q.x, q.y]; }); cv.doc().items.push({ id: "ink" + w + n, type: "pen", pts, stroke: c, sw: w, op: 1 }); }
    function wake(quick?: boolean) {
      state = 2; if (cv) { pen(inks[0], tint(2), 6); if (!phone) pen(inks[1], "#54a9ff", 6); cv.redraw(); inks.slice(0, 2).forEach((s) => { s.style.display = "none"; }); }
      if (!drawn) return; const gone: SVGElement[] = [...inks.slice(2), ...late.slice(1), pencil]; drawn.live = true; drawn.c.style.opacity = "1"; if (quick) { gone.forEach((g) => { g.style.opacity = "0"; }); paint(drawn, performance.now(), 1); return; }
      drawn.wow = 1.3; drawn.goal += TAU; hear("arrive", SELF); drawn.c.animate([{ opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1.1, offset: 0.5 }, { scale: 1 }], { duration: 800, easing: light }); gone.forEach((g) => { g.animate([{ opacity: 1 }, { opacity: 0 }], 350); g.style.opacity = "0"; });
    }
    [...inks, ...late, pencil].forEach((p) => { p.style.opacity = "0"; });
    function ink() {
      state = 1; pencil.style.opacity = "1"; late.slice(1).forEach((p) => { p.style.opacity = "1"; p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 2100, fill: "backwards" }); }); hear("draw", SELF); setTimeout(() => hear("draw", SELF), 1300);
      const T = [[200, 800], [650, 1000], [900, 1650], [1550, 2150], [2100, 3000]], t0 = performance.now(), len = inks.map((s) => s.getTotalLength()), way = inks.map((s, i) => Array.from({ length: 61 }, (_, k) => s.getPointAtLength(len[i] * k / 60)));
      requestAnimationFrame(function step(now) {
        const t = now - t0; inks.forEach((s, i) => { const k = clamp((t - T[i][0]) / (T[i][1] - T[i][0]), 0, 1), e = k * k * (3 - 2 * k); s.style.opacity = k ? "1" : "0"; s.style.strokeDasharray = len[i] + " " + len[i]; s.style.strokeDashoffset = String(len[i] * (1 - e)); if (k > 0 && k < 1) { const p = way[i][Math.round(e * 60)], d = i > 1 ? SHIFT : [0, 0]; pencil.style.left = p.x + d[0] - 7 + "px"; pencil.style.top = p.y + d[1] - 69 + "px"; } });
        if (t < 3000) { requestAnimationFrame(step); return; } inks.forEach((s) => { s.style.strokeDasharray = ""; }); pencil.style.left = rest[0] + SHIFT[0] + "px"; pencil.style.top = rest[1] + SHIFT[1] + "px"; setTimeout(wake, 250);
      });
    }
    arrive = (v) => { cancelAnimationFrame(raf); if (v) follow(); if (v && !state && cv) { if (calm.matches) wake(true); else { state = 1; setTimeout(ink, 350); } } else if (v && !state) setTimeout(() => arrive(landed), 200); };
    /* the page keeps scrolling over it; pinch or Ctrl and wheel still zoom */
    host.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); }, { capture: true, passive: true });
    /* a tap on the mascot makes it turn */
    let from = [0, 0]; host.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; }, true); host.addEventListener("pointerup", (e) => { const b = drawn && drawn.live && drawn.c.getBoundingClientRect(); if (b && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 5 && Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < b.width * 0.24) spin(drawn!); }, true);
    paints.push(() => { if (cv && lite !== isLight()) mount(); }); let fitW = innerWidth; addEventListener("resize", () => { if (innerWidth !== fitW) { fitW = innerWidth; frame(); } });
    if (phone) { go.hidden = false; go.addEventListener("click", () => { host.classList.add("mine"); go.hidden = true; if (cv) { cv.preview(false); frame(); } }); }
    pinned($("#draw"), (p) => { if (p > 0.35 && !going) { going = true; mount(); } land.style.pointerEvents = p > 0.95 ? "" : "none"; });
  })();

  /* ------------------------------------------------------------------ present: through the title into the slides */
  (function () {
    /* name, floor, ink on it */
    var LOOK = [["Poster", "#ea4327", "#100c08"], ["Orbit", "#05081a", "#f2f3ff"], ["Shapes", "#f6b81a", "#15161c"], ["Garden", "#2f6b46", "#fbfaf4"], ["Aura", "#5a2bd0", "#ffffff"], ["Retro", "#f3ddb0", "#3a1f12"], ["Bold", "#15130f", "#ff6a33"], ["Lotus", "#f3d6e4", "#4a1030"], ["Blueprint", "#0c2c59", "#ecf4ff"], ["Swiss", "#d8221c", "#ffffff"], ["Waves", "#bfe3f5", "#0b3a5c"], ["Paper", "#f2a99b", "#46182c"], ["Terminal", "#0b120d", "#7ee29a"], ["Journal", "#1f6b4f", "#f3f5f2"], ["Notebook", "#fff3a3", "#22264a"], ["Press", "#e9e5da", "#161512"], ["Living", "#0b0a18", "#efeaff"], ["Clean", "#2f5bea", "#ffffff"]];
    var SAY = ["Smile. Press space. Let the title sit for a second.", "One place. Point at the note, then the canvas, then the slides.", "Ask who has typed an equation by hand. Then show this.", "Read the big number. Stop talking.", "A PDF went in. This came out. Pause on the exam.", "Finish on “press space”. Then hand them the link."], NAME = ["What makes Spacebar so amazing", "Everything in one place", "It cleans up after you", "In numbers", "A PDF becomes a lesson", "Press space"], N = NAME.length;
    var show = $("#present"), run = $("#run"), view = $("#run-v"), track = $("#track"), reel = $("#reel"), look = 0, at = 0, touched = false, src = function (l: number, p: number) { return "/assets/landing/s-" + LOOK[l][0].toLowerCase() + "-" + p + ".webp"; }, pic = function (p: number) { return '<img src="' + src(look, p) + '" alt="Slide ' + (p + 1) + ": " + NAME[p] + '" width="2560" height="1440" decoding="async"' + (p > 1 ? ' loading="lazy"' : "") + ">"; };
    reel.innerHTML = LOOK.map(function (l, i) { return '<button type="button" data-l="' + i + '" aria-pressed="' + !i + '"><img src="/assets/landing/t-' + l[0].toLowerCase() + '.webp" alt="" width="520" height="292" loading="lazy" decoding="async"><span>' + l[0] + "</span></button>"; }).join("");
    near(run, function () { track.innerHTML = NAME.map(function (n, i) { return '<div class="pg2">' + pic(i) + "</div>"; }).join(""); slide(pos); }, "1200px 0px");
    /* they turn by themselves; when you turn one, they wait for you a while */
    var pos = 0; function slide(x: number) { pos = x; var P = all(".pg2", track); if (!P.length) return; var i = Math.min(N - 2, Math.floor(x)), f = x - i, e = ease(clamp((f - 0.12) / 0.76, 0, 1)), step = P[1].offsetLeft - P[0].offsetLeft; track.style.transform = "translate3d(" + (-(i + e) * step).toFixed(1) + "px,0,0)" + (rise < 1 ? " rotateX(" + (1 - rise) * 52 + "deg)" : ""); P.forEach(function (p, n) { p.style.setProperty("--k", (1 - 0.1 * clamp(Math.abs(n - i - e), 0, 1)).toFixed(3)); }); var a = Math.round(i + e); if (a !== at) { at = a; words(); hear("page", { auto: 1 }); } }
    function words() { $("#ph-c").textContent = at + 1 + " / " + N ; $("#ph-n").textContent = SAY[at]; }
    let to2 = 0, turnRaf = 0, rest = 0;
    function turnTo(n: number, mine?: boolean) { to2 = clamp(n, 0, N - 1); if (mine) rest = performance.now() + 9000; cancelAnimationFrame(turnRaf); const a = pos, t0 = performance.now(), ms = calm.matches ? 0 : 560 + Math.abs(to2 - a) * 130; playing = run; (function f(t: number) { const k = ms ? clamp((t - t0) / ms, 0, 1) : 1; slide(mix(a, to2, k)); if (k < 1) turnRaf = requestAnimationFrame(f); })(t0); if (!touched) reel.scrollTo({ left: to2 / (N - 1) * (reel.scrollWidth - reel.clientWidth), behavior: calm.matches ? "auto" : "smooth" }); }
    show.addEventListener("click", function (e) { var t = e.target as HTMLElement, b = t.closest<HTMLElement>("[data-n]"), g = t.closest<HTMLElement>(".pg2"); if (b) { press(b); turnTo(to2 + +b.dataset.n!, true); } else if (g) { const i = all(".pg2", track).indexOf(g); turnTo(i === to2 ? i + 1 : i, true); } });
    let watch = false; seen(run, (v) => { watch = v; rest = Math.max(rest, performance.now() + 2600); }, 0.6);
    if (!calm.matches) setInterval(() => { if (!watch || document.hidden || performance.now() < rest) return; rest = performance.now() + 3600; const b = $('.phone [data-n="1"]'); press(b); turnTo(to2 >= N - 1 ? 0 : to2 + 1); }, 200);
    function wear() { root.style.setProperty("--show-b", LOOK[look][1]); root.style.setProperty("--show-i", LOOK[look][2]); show.style.setProperty("--sb", LOOK[look][1]); show.style.setProperty("--si", LOOK[look][2]); faint(); zoom(zoomed); floor(true); }
    /* a look you point at is fetched already */
    reel.addEventListener("pointerover", function (e) { var b = (e.target! as HTMLElement).closest("button"); if (!b || b.dataset.got) return; b.dataset.got = String(1); new Image().src = src(+b.dataset.l!, at); });
    reel.addEventListener("click", function (e) {
      var b = (e.target! as HTMLElement).closest("button"); if (!b) return; touched = true; hear("page"); look = +b.dataset.l!; var mine = look; all("button", reel).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); wear(); reel.scrollTo({ left: b.offsetLeft - reel.clientWidth / 2 + b.clientWidth / 2, behavior: calm.matches ? "auto" : "smooth" });
      all(".pg2", track).forEach(function (p, i) { var d = document.createElement("div"); d.innerHTML = pic(i); var im = d.firstChild as HTMLImageElement, go = function () { if (look !== mine) return; im.className = "come"; p.appendChild(im); setTimeout(function () { all("img", p).slice(0, -1).forEach(function (o) { o.remove(); }); }, 720); }; if (Math.abs(i - at) > 1) { p.replaceChildren(im); return; } im.loading = "eager"; ((im.decode) ? im.decode() : Promise.resolve()).then(go, go); });
    });
    /* through the title: the last thing you fly into is the stroke of the I, which is the colour of the next floor */
    var zb = $("#zoom"), zc = $("canvas", zb);
    /* a look too close to the board's own colour is shown on its ink instead, so the title can be read */
    function faint() { var lum = function (h: string) { return [1, 3, 5].reduce(function (a, i, n) { var v = parseInt(h.substr(i, 2), 16) / 255; return a + (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)) * [0.2126, 0.7152, 0.0722][n]; }, 0.05); }, a = lum(LOOK[look][1]), b = lum(isLight() ? "#adc8e6" : "#07080c"); swapped = Math.max(a, b) / Math.min(a, b) < 2; zb.style.background = swapped ? LOOK[look][2] : ""; }
    paints.push(faint);
    function zoom(p: number) {
      if (zoomed < 0.3 !== p < 0.3) hear("rush", { gain: 1.2 }); zoomed = p; var W = zc.clientWidth, H = zc.clientHeight, D = Math.min(1.5, devicePixelRatio || 1), c = (zc as HTMLCanvasElement).getContext("2d"); if (!W || !H) return; if ((zc as HTMLInputElement).width !== Math.round(W * D) || (zc as HTMLInputElement).height !== Math.round(H * D)) { (zc as HTMLInputElement).width = Math.round(W * D); (zc as HTMLInputElement).height = Math.round(H * D); }
      c!.setTransform(D, 0, 0, D, 0, 0); c!.fillStyle = LOOK[look][1]; if (p >= 0.995) { c!.fillRect(0, 0, W, H); return; } c!.clearRect(0, 0, W, H);
      var set = function (s: number) { c!.font = s + "px Anton,Impact,sans-serif"; }; set(100); var F = Math.min(W * 0.92 / c!.measureText("PRESENT IT.").width, H * 0.86 / 100) * 100; set(F); c!.textBaseline = "alphabetic"; c!.textAlign = "left";
      var w = c!.measureText("PRESENT IT.").width, x0 = (W - w) / 2, m = c!.measureText("H"), cap = m.actualBoundingBoxAscent, y0 = H / 2 + cap / 2, ix = x0 + c!.measureText("PRESENT ").width + c!.measureText("I").width / 2, e = p < 0.06 ? 0 : (p - 0.06) / 0.94, s = Math.exp(Math.pow(e, 1.5) * Math.log(Math.max(W / (F * 0.12), H / cap * 1.7))), k = 1 - Math.pow(1 - e, 2.2);
      c!.translate(mix(ix, W / 2, k), H / 2); c!.rotate(Math.sin(e * Math.PI) * -0.07); c!.scale(s, s); c!.translate(-ix, -H / 2); c!.fillText("PRESENT IT.", x0, y0);
    }
    pinned(zb, function (p) { zoom(calm.matches ? p > 0.3 ? 1 : 0 : part(p, 0, 0.53)); }); if (document.fonts) document.fonts.load("100px Anton").then(function () { zoom(zoomed); }); new ResizeObserver(function () { zoom(zoomed); }).observe(zc);

    /* the pages stand up and the phone comes in as you arrive; the looks slide by */
    var ph = $(".phone", show), rise = 1; if (!calm.matches) { rise = 0; passing(run, 0.95, 0.06, function (p: number) { rise = 1 - Math.pow(1 - p, 2); ph.style.transform = rise < 1 ? "perspective(1200px) translateY(" + (1 - rise) * 420 + "px) rotateY(" + (1 - rise) * -50 + "deg) rotate(" + (1 - rise) * 14 + "deg)" : ""; slide(pos); });
      ["pointerdown", "wheel", "focusin"].forEach(function (n) { reel.addEventListener(n, function (e) { if (n !== "wheel" || Math.abs((e as WheelEvent).deltaX) > Math.abs((e as WheelEvent).deltaY)) touched = true; }, { passive: true }); }); }

    /* your pointer is the laser, as when you present */
    (function () { var c = document.createElement("canvas"), t: number[][] = [], raf = 0, g = c.getContext("2d"); c.setAttribute("aria-hidden", "true"); view.appendChild(c); function f(n: number) { t = t.filter(function (q) { return n - q[2] < 380; }); if (c.width !== c.clientWidth) { c.width = c.clientWidth; c.height = c.clientHeight; } g!.clearRect(0, 0, c.width, c.height); g!.lineCap = "round"; for (var i = 1; i < t.length; i++) { var a = 1 - (n - t[i][2]) / 380; g!.strokeStyle = "rgba(255,40,40," + a * 0.7 + ")"; g!.lineWidth = 9 * a; g!.beginPath(); g!.moveTo(t[i - 1][0], t[i - 1][1]); g!.lineTo(t[i][0], t[i][1]); g!.stroke(); } if (at2) { g!.fillStyle = "#ff2828"; g!.shadowColor = "#ff2828"; g!.shadowBlur = 16; g!.beginPath(); g!.arc(at2[0], at2[1], 7, 0, TAU); g!.fill(); g!.shadowBlur = 0; g!.fillStyle = "#fff"; g!.beginPath(); g!.arc(at2[0], at2[1], 2.6, 0, TAU); g!.fill(); } raf = t.length || at2 ? requestAnimationFrame(f) : 0; }
      var at2: number[] = null!; view.addEventListener("pointermove", function (e) { if (e.pointerType === "touch" || !(e.target! as HTMLElement).closest(".pg2")) { at2 = null!; return; } var b = view.getBoundingClientRect(); at2 = [(e.clientX - b.left) / b.width * view.clientWidth, (e.clientY - b.top) / b.height * view.clientHeight]; t.push([at2[0], at2[1], performance.now()]); if (!raf) raf = requestAnimationFrame(f); }); view.addEventListener("pointerleave", function () { at2 = null!; }); })();

    var send = $("#send"); all("b", send).forEach(function (b, i) { b.style.setProperty("--n", i); }); new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); send.classList.add("go"); (hear as any).run("pop", send.querySelectorAll("b").length, 0.09); } }, { threshold: 0.7 }).observe(send);
    wear(); words();
  })();


  /* ------------------------------------------------------------------ so much more: files, templates, a question, and six small ones */
  (function () {
    /* what each file looks like when it is open. go() plays it */
    const v = $("#mf-v"), tabs = all("[data-f]"), F = tabs.map((t) => t.dataset.f!), pane: Record<string, HTMLElement> = {}, pic = (n: string, a: string) => '<img class="d" src="/assets/landing/' + n + '-dark.webp" alt="' + a + '" loading="lazy"><img class="l" src="/assets/landing/' + n + '-light.webp" alt="" loading="lazy">';
    const ROWS: [string, number, number][] = [["Buns", 182, 2.5], ["Bread", 96, 4], ["Coffee", 240, 2], ["Cake", 41, 6.5], ["Jam", 58, 3]], sum = ROWS.reduce((a, q) => a + q[1] * q[2], 0), top = Math.max(...ROWS.map((q) => q[1] * q[2]));
    const PY = [["import", " math"], [], ["def", " height(t, v=", "10", ", angle=", "45", "):"], ["    up = v * math.sin(math.radians(angle))"], ["    ", "return", " up * t - ", "4.9", " * t ** ", "2"], [], ["for", " t ", "in", " range(", "15", "):"], ["    h = height(t / ", "10", ")"], ["    print(", "\"#\"", " * round(h * ", "20", "))"]];
    const MAKE: Record<string, () => string> = {
      sheet: () => '<div class="fs"><div class="fs-g"><i></i><i>A</i><i>B</i><i>C</i><i>D</i><b>1</b><s>What</s><s>Sold</s><s>Price</s><s>Total</s>' + ROWS.map((q, i) => "<b>" + (i + 2) + "</b><u>" + q[0] + '</u><u class="n">' + q[1] + '</u><u class="n">$' + q[2].toFixed(2) + '</u><u class="n t" style="--n:' + i + '">$' + (q[1] * q[2]).toFixed(2) + "</u>").join("") + '<b>7</b><u></u><u></u><u class="n">=SUM(D2:D6)</u><u class="n t z" style="--n:6">$' + sum.toFixed(2) + '</u></div><div class="fs-c">' + ROWS.map((q, i) => '<span style="--h:' + (q[1] * q[2] / top).toFixed(3) + ";--n:" + i + '"><i></i>' + q[0] + "</span>").join("") + "</div></div>",
      deck: () => '<div class="fd"><img src="/assets/landing/deck-dark.webp" class="d" alt="A talk about bees" loading="lazy"><img src="/assets/landing/deck-light.webp" class="l" alt="" loading="lazy"></div>', board: () => '<div class="fd in">' + pic("canvas", "A canvas with shapes, notes and a chart") + "</div>", gear: () => '<div class="fg" id="fg"></div>',
      pdf: () => '<div class="fp">' + [0, 1].map((n) => "<div><b>" + (n ? "2. The two halves" : "Projectile motion") + "</b>" + (n ? '<svg viewBox="0 0 200 90" aria-hidden="true"><path d="M8 82H192M8 82V8"/><path class="c" pathLength="1" d="M8 82Q96 -46 184 82"/></svg>' : "") + [92, 84, 96, 70, 88, 94, 60, 90, 82].slice(0, n ? 6 : 9).map((w, i) => '<i style="width:' + w + '%"' + (!n && (i === 1 || i === 2) ? ' class="m"' : "") + "></i>").join("") + "</div>").join("") + "</div>",
      code: () => '<pre class="fc">' + PY.map((l, i) => '<span style="--n:' + i + '">' + l.map((w) => /^(import|def|return|for|in)$/.test(w) ? '<b class="k">' + w + "</b>" : /^[\d.]+$/.test(w) ? '<b class="d">' + w + "</b>" : w[0] === '"' ? '<b class="q">' + esc(w) + "</b>" : esc(w)).join("") + "</span>").join("\n") + "</pre>",
      map: () => '<div class="fm"><svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMid slice" role="img" aria-label="A ride round a lake on a map"><path class="g" d="M0 0h230l-40 110-90 60L0 150zM420 400l60-120 160-60v180z"/><path class="w" d="M250 150c60-60 170-40 200 20s-30 120-110 120-150-80-90-140z"/><path class="r" d="M-10 210L150 190 230 320 260 410M150 190L240 60 230-10M240 60L480 90 650 40M480 90L520 220 440 330 260 330M520 220L650 260M440 330L460 410"/><path class="t" pathLength="1" d="M150 190L240 60 480 90 520 220 440 330 260 330 230 320z"/><circle cx="150" cy="190" r="9"/></svg><b>21.4 km</b></div>',
      sound: () => '<div class="fw">' + Array.from({ length: 64 }, (_, i) => '<i style="--h:' + (0.16 + 0.84 * Math.abs(Math.sin(i * 0.53) * Math.sin(i * 0.17 + 1))).toFixed(2) + ";--n:" + i + '"></i>').join("") + "</div>"
    };
    let cur = "", since = 0, mine = false, there = false, gears = false;
    function open(k: string) {
      if (k === cur) return; cur = k; tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.f === k))); if (!pane[k]) { const d = document.createElement("div"); d.className = "mf-p " + k; d.innerHTML = MAKE[k](); v.append(d); pane[k] = d; d.offsetWidth; }
      F.forEach((x) => { if (pane[x]) pane[x].classList.toggle("on", x === k); });
      if (k === "gear" && !gears) { gears = true; const box = $("#fg"); import("/viewers/model.js").then((m) => m.mount(box, LandMore.gears(), "stl", { wheel: false })).catch((e) => { console.error(e); gears = false; }); }
      const t = tabs[F.indexOf(k)], l = t.closest("ul")!; if (l.scrollWidth > l.clientWidth) l.scrollTo({ left: t.offsetLeft - 20, behavior: calm.matches ? "auto" : "smooth" });
    }
    const files = $(".m-files"); near(files, () => { load("/features/landing/landing-more.js").then(() => { open("sheet"); keys(); }); }, "900px 0px");
    seen($(".mf"), (x) => { there = x; since = performance.now(); }, 0.5); tabs.forEach((t) => t.addEventListener("click", () => { mine = true; hear("page"); open(t.dataset.f!); }));
    if (!calm.matches) setInterval(() => { const n = performance.now(); if (mine || !there || !cur || document.hidden || n - since < (cur === "gear" ? 5600 : 3600)) return; since = n; playing = files; hear("page", { auto: 1, gain: 0.6 }); open(F[(F.indexOf(cur) + 1) % F.length]); }, 200);

    /* the templates: a key goes down, and there is its page */
    function keys() {
      const T = LandMore.templates, k = $("#mt-k"), page = $("#mt-p"); let at = -1, own = false, on = false, then = 0;
      k.innerHTML = T.map((t, i) => '<button type="button" class="hm-k" data-i="' + i + '" aria-pressed="false"><svg viewBox="0 0 48 48" fill="none" aria-hidden="true">' + t[3] + "</svg><span>" + t[1] + "</span></button>").join("");
      const B = all("button", k), put = (i: number) => { if (i === at) return; at = i; B.forEach((b, n) => b.setAttribute("aria-pressed", String(n === i))); page.innerHTML = '<div class="mt-n"><h4>' + T[i][2] + "</h4>" + T[i][4] + "</div>"; all(".mt-n>*", page).forEach((e, n) => e.style.setProperty("--n", String(n))); };
      put(0); k.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("button"); if (!b) return; own = true; hear("pop"); put(+b.dataset.i!); }); seen(page, (x) => { on = x; then = performance.now(); }, 0.5);
      if (!calm.matches) setInterval(() => { if (own || !on || document.hidden || performance.now() - then < 2600) return; then = performance.now(); const n = (at + 3) % T.length; press(B[n]); playing = page; hear("pop", { auto: 1, gain: 0.7 }); put(n); }, 200);
    }

    const ma = $("#ma"), q = $(".ma-q", ma), an = $(".ma-a", ma), Q = "When does our train leave?", A = "At 8:12 on Monday. You said you would meet at the bakery at half past seven.";
    q.textContent = Q; an.textContent = A; ma.classList.add("done");
    if (!calm.matches) film(ma, async (say) => { ma.classList.remove("done"); q.textContent = an.textContent = ""; await say(500); for (let n = 1; n <= Q.length; n++) { q.textContent = Q.slice(0, n); (hear as any).key(Q[n - 1] === " " ? "space" : null, SELF); await say(42); } await say(500); const W = A.split(" "); for (let n = 1; n <= W.length; n++) { an.textContent = W.slice(0, n).join(" "); await say(70); } ma.classList.add("done"); hear("right", SELF); await say(4200); }, 0.5);
    /* the small ones only count: data-s says how far they are, and the style sheet does the rest */
    all(".mm").forEach((m) => { const n = +m.dataset.step!, t = $("small", m), SAY = ["Now", "Tuesday", "Monday", "Last week", "The first word"]; const put = (i: number) => { m.dataset.s = String(i); if (t) t.textContent = SAY[i]; }; put(n - 1); if (!calm.matches) film(m, async (say) => { put(0); for (let i = 1; i < n; i++) { await say(1250); put(i); } await say(2400); }, 0.5); });
  })();

  /* ------------------------------------------------------------------ the room: a view, its sound, a timer, three friends, and what your notes wear in it */
  var view: (k: string) => void = function () {};
  (function () {
    var box = $("#room"), cv = $("#scene"), far = $<HTMLCanvasElement>("#far"), list = $("#scenes"), on = false, raf = 0, last = 0, draw: ((a0: CanvasRenderingContext2D | null, a1: number) => void) = null!, id: string | undefined = "space", W = 0, H = 0, X: Record<string, { make: (a0: number, a1: number) => any; n: number }> = null!, t0 = performance.now(), IDS = ["space", "camp", "rain", "train", "orbit", "angkor", "aurora", "sea", "petals", "city"];
    far.width = 96; far.height = 60;
    function fade() { if (!X || !on || calm.matches) return; var g = (cv.cloneNode() as HTMLCanvasElement); g.removeAttribute("id"); g.className = "was"; g.width = (cv as unknown as HTMLCanvasElement).width; g.height = (cv as unknown as HTMLCanvasElement).height; g.getContext("2d")!.drawImage(cv as unknown as HTMLCanvasElement, 0, 0); cv.after(g); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: "ease-in-out" }).finished.then(function () { g.remove(); }, function () { g.remove(); }); }
    view = function (k: string) { if (k === id) return; fade(); id = k; all("button", list).forEach(function (x) { x.setAttribute("aria-pressed", String(x.dataset.s === k)); }); fit(); hush(); };
    function fit() { if (!X) return; W = box.clientWidth; H = box.clientHeight; var k = Math.min(1.5, devicePixelRatio || 1); (cv as HTMLInputElement).width = Math.round(W * k); (cv as HTMLInputElement).height = Math.round(H * k); (cv as HTMLCanvasElement).getContext("2d")!.setTransform(k, 0, 0, k, 0, 0); draw = X[id!].make(W, H); paint(performance.now()); glow(calm.matches ? 1 : 0.4); }
    function paint(n: number) { if (draw) { var c = (cv as HTMLCanvasElement).getContext("2d"); c!.globalAlpha = 1; draw(c, (n - t0) / 1000 + 20); } }
    /* and round it the same view, far out of focus: small, and always a little of what it was */
    function glow(k: number) { var g = far.getContext("2d")!; g.globalAlpha = k; g.drawImage(cv as unknown as HTMLCanvasElement, 0, 0, far.width, far.height); }
    function frame(n: number) { raf = requestAnimationFrame(frame); if (n - last < 30) return; last = n; paint(n); glow(0.09); (walk as any)(n); }
    function run() { cancelAnimationFrame(raf); raf = 0; if (on && !document.hidden && !calm.matches) raf = requestAnimationFrame(frame); }
    near(box, function () { load("/features/focus/ambience.js").then(function () {
      X = HubAmbience.scenes; list.innerHTML = IDS.map(function (k) { return '<button type="button" data-s="' + k + '" aria-pressed="' + (k === id) + '"><canvas width="270" height="135"></canvas><span>' + esc(X[k].n) + "</span></button>"; }).join(""); fit(); run();
      var todo = all("canvas", list); (function go() { var c = todo.shift() as HTMLCanvasElement; if (!c) return; var g = c.getContext("2d"), k = 270 / 640; g!.setTransform(k, 0, 0, k, 0, 0); X[(c.parentNode! as HTMLElement).dataset.s!].make(640, 320)(g, 27); setTimeout(go, 40); })();
    }); load("/features/focus/pet-art.js").then(pets); }, "900px 0px");
    seen(box, function (v: boolean) { on = v; run(); }); seen(box, function (v: boolean) { there = v; hush(); }, 0.35); document.addEventListener("visibilitychange", run); calm.addEventListener("change", run); new ResizeObserver(function () { if (box.clientWidth !== W || box.clientHeight !== H) fit(); }).observe(box);
    list.addEventListener("click", function (e) { var b = (e.target! as HTMLElement).closest("button"); if (!b || b.dataset.s === id) return; fade(); id = b.dataset.s; all("button", list).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fit(); loud = true; hush(); });

    var snd = $("#snd"), loud = false, there = false; function hush() { if (LS) LS.mood(there && loud, id!); snd.setAttribute("aria-pressed", loud && !(LS && LS.quiet())); }
    snd.addEventListener("click", function () { if (LS && LS.quiet()) { loud = true; LS.on(); } else loud = !loud; hush(); }); $("#mute").addEventListener("click", hush);

    var left = 1500, end = 0, clk = $("#clock"), tm = $("#time"), ts = $("#time-s");
    function show() { var s = end ? Math.max(0, Math.round((end - Date.now()) / 1000)) : left; tm.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); clk.style.setProperty("--o", 1 - s / 1500); if (end && !s) { end = 0; left = 1500; ts.textContent = "Start"; PETS.forEach(cheer); hear("done"); } }
    clk.addEventListener("click", function () { if (end) { left = Math.max(1, Math.round((end - Date.now()) / 1000)); end = 0; } else { end = Date.now() + left * 1000; PETS.forEach(cheer); } ts.textContent = end ? "Pause" : "Go on"; clk.setAttribute("aria-label", end ? "Pause the focus timer" : "Go on with the focus timer"); show(); }); setInterval(function () { if (end) show(); }, 250);

    var PETS: { el: HTMLDivElement; x: number; to: number; wait: number; face: number }[] = [];
    function cheer(p: { el: HTMLDivElement; x: number; to: number; wait: number; face: number ; h?: any }) { clearTimeout(p.h); p.el.classList.add("happy"); p.h = setTimeout(function () { p.el.classList.remove("happy"); }, 1500); }
    function pets() { ([["helm", 0.14], ["capy", 0.34], ["duck", 0.52]] as [string, number][]).forEach(function (q, i) { if (small.matches && i === 1) return; var d = document.createElement("div"); d.className = "pet"; d.innerHTML = "<i>" + PetArt.svg(q[0], 0, i === 1 ? "krama" : "") + "</i>"; $("#pets").appendChild(d); var p = { el: d, x: q[1], to: q[1], wait: 60 + i * 50, face: 1 }; PETS.push(p); d.addEventListener("click", function () { if (LS) LS.pet(q[0]); cheer(p); }); place(p); }); }
    function place(p: { el: HTMLDivElement; x: number; to: number; wait: number; face: number }) { p.el.style.transform = "translateX(" + (p.x * (W || innerWidth) - p.el.offsetWidth / 2).toFixed(1) + "px)"; (p.el.firstChild! as HTMLElement).style.transform = "scaleX(" + p.face + ")"; }
    function walk() { PETS.forEach(function (p) { var d = p.to - p.x, go = Math.abs(d) > 0.004; if (go) { p.face = d < 0 ? 1 : -1; p.x += Math.sign(d) * 1.4 / W; } else if (--p.wait < 0) { p.wait = 120 + Math.random() * 260; p.to = clamp(p.x + (Math.random() - 0.5) * 0.4, 0.07, 0.62); } p.el.classList.toggle("walk", go); place(p); }); }
  })();

  /* ------------------------------------------------------------------ the looks: what the notes wear, and the room goes with them */
  (function () {
    var box = $("#yours"), list = $("#lk"), pic = $("#lk-w"), cur = "studio", L = [["studio", "Black and White", "#0e0e0e", "#f2f2f2", "#f2f2f2", "Anton"], ["reading-room", "Reading Room", "#faf9f5", "#141413", "#cc785c", "Cormorant Garamond"], ["night-session", "Night Session", "#121212", "#ffffff", "#1ed760", "Figtree"], ["pop-block", "Pop Block", "#ffe45c", "#111111", "#ff5252", "Inter"], ["deep-lab", "Deep Lab", "#00211c", "#ffffff", "#ff7759", "Space Grotesk"], ["clay", "Clay Play", "#e2d8f7", "#2e2a3a", "#d9796c", "Inter"], ["brass-works", "Brass Works", "#f3e2bd", "#2b1a0e", "#a85f22", "IM Fell English SC"], ["heads-up", "Heads-Up", "#05090d", "#e0fbff", "#00e5ff", "IBM Plex Mono"], ["orbit", "Orbit", "#e9e2dd", "#141413", "#cf4500", "Sofia Sans"]];
    list.innerHTML = L.map(function (l) { return '<button type="button" data-l="' + l[0] + '" aria-pressed="' + (l[0] === cur) + '" style="font-family:\'' + l[5] + "',var(--f-body)" + (l[5] === "Anton" ? "" : ";font-weight:" + (l[5] === "Cormorant Garamond" ? 600 : l[5] === "IM Fell English SC" ? 400 : 700)) + '">' + l[1] + "</button>"; }).join("");
    function wear(id: string) {
      if (id === cur) return; cur = id; hear("flick", dressed ? { gain: 0.8 } : { auto: 1, gain: 0.8 }); var l = L.filter(function (x) { return x[0] === id; })[0]; box.style.setProperty("--lb", l[2]); box.style.setProperty("--li", l[3]); box.style.setProperty("--la", l[4]); view(ROOM[id]);
      all("button", list).forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.l === id); }); turn(id);
    }
    const ROOM: Record<string, string> = { studio: "space", "reading-room": "rain", "night-session": "city", "pop-block": "petals", "deep-lab": "sea", clay: "camp", "brass-works": "angkor", "heads-up": "orbit", orbit: "aurora" };
    /* every look is read into memory on the way here, so a change is only one picture drawn over the other: there is nothing to wait for */
    var cv = $("#look"), got: Record<string, ImageBitmap> = {}, was: ImageBitmap | null = null, now: ImageBitmap | null = null, raf = 0, k = 1;
    function draw() { var c = (cv as HTMLCanvasElement).getContext("2d"), w = (cv as HTMLInputElement).width, h = (cv as HTMLInputElement).height, one = function (b: ImageBitmap) { if (b) c!.drawImage(b, 0, 0, w, h); }; c!.clearRect(0, 0, w, h); one(was!); if (!now) return; c!.save(); c!.beginPath(); c!.rect(w * (1 - k), 0, w * k, h); c!.clip(); one(now); c!.restore(); hole(c!, w, h); }
    /* the room shows round the page: from under the tools to over the last line, and right of the list */
    function hole(c: CanvasRenderingContext2D, w: number, h: number) { c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.rect(w * 0.2355, h * 0.0615, w, h * 0.891); c.roundRect(w * 0.315, h * 0.094, w * 0.605, h * 0.53, w * 0.012); c.fill("evenodd"); c.restore(); }
    function turn(id: string) { if (!got[id]) return; cancelAnimationFrame(raf); was = now && k > 0.5 ? now : was || now; now = got[id]; if (calm.matches || !was) { k = 1; draw(); return; } var t0 = performance.now(); (function f(n) { k = 1 - Math.pow(1 - clamp((n - t0) / 380, 0, 1), 3); draw(); if (k < 1) raf = requestAnimationFrame(f); })(t0); }
    near(box, async function () {
      var W = Math.min(1920, Math.round(pic.clientWidth * Math.min(2, devicePixelRatio || 1))), H = Math.round(W / 1.6); (cv as HTMLInputElement).width = W; (cv as HTMLInputElement).height = H;
      for (var i = 0; i < L.length; i++) await (function (id) { return fetch("/assets/landing/l-" + id + ".webp").then(function (r) { return r.blob(); }).then(function (b) { return createImageBitmap(b, { resizeWidth: W, resizeHeight: H, resizeQuality: "high" }); }).then(function (b) { got[id] = b; if (id === cur) turn(id); }).catch(function () {}); })(L[i][0]);
    }, "2600px 0px");
    /* one after the other while you look, until you pick one */
    let dressed = false, there = false, since = 0; seen(box, (v) => { there = v; since = performance.now(); }, 0.6);
    if (!calm.matches) setInterval(() => { if (dressed || !there || document.hidden || performance.now() - since < 3400) return; since = performance.now(); playing = box; wear(L[(L.findIndex((l) => l[0] === cur) + 1) % L.length][0]); }, 200);
    list.addEventListener("click", function (e) { var b = (e.target! as HTMLElement).closest("button"); if (!b) return; dressed = true; wear(b.dataset.l!); });
    $("#scenes").addEventListener("click", () => { dressed = true; });
    near(box, function () { var f = document.createElement("link"); f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Figtree:wght@700&family=IBM+Plex+Mono:wght@600&family=IM+Fell+English+SC&family=Sofia+Sans:wght@700&family=Space+Grotesk:wght@700&display=swap"; document.head.appendChild(f); });
  })();

  /* ------------------------------------------------------------------ the asteroid belt: lumpy rocks, each turned and lit once into a strip of pictures, then sent drifting */
  var belt: (() => void) = null!; near($("#belt"), function () {
    var cv = $("#belt"), c = (cv as HTMLCanvasElement).getContext("2d"), N = 96, F = 48, KIND = 6, r = rng(41), strips: HTMLCanvasElement[] = [], W = 0, H = 0, D = 1, rocks: Rock[] = [], dust: number[][] = [], raf = 0, last = 0, gust = 0, oldY = scrollY, mx = -999, my = 0, jobs: (() => void)[] = [];
    function dir() { var z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); return [q * Math.cos(a), q * Math.sin(a), z]; }
    /* a rock is a ball with long, short and very short waves on it, and a few dents */
    function rock() {
      var w: number[][] = [], d: number[][] = [], i, o, axis = dir(), warm = r(); for (i = 0; i < 17; i++) { o = dir(); var f = i < 4 ? 1.4 + r() * 1.3 : i < 9 ? 4 + r() * 6 : 14 + r() * 20; w.push([o[0] * f, o[1] * f, o[2] * f, r() * TAU, i < 4 ? 0.1 : i < 9 ? 0.026 : 0.0085]); } for (i = 0; i < 7; i++) d.push(dir().concat(0.2 + r() * 0.26));
      function lump(x: number, y: number, z: number, g: number[]) { var h = 0, k; g[0] = g[1] = g[2] = 0; for (k = 0; k < 17; k++) { var q = w[k], s = x * q[0] + y * q[1] + z * q[2] + q[3] + (k > 8 ? 2.6 * Math.sin(x * 5.3 + k * 2.1) * Math.sin(y * 4.7 + z * 6.1 + k) : 0), co = Math.cos(s) * q[4] * (k > 8 ? 0.55 + 0.45 * Math.sin(z * 7 + x * 4 + k * 1.7) : 1); h += Math.sin(s) * q[4]; g[0] += co * q[0]; g[1] += co * q[1]; g[2] += co * q[2]; } for (k = 0; k < 7; k++) { var e = d[k], far = Math.acos(clamp(x * e[0] + y * e[1] + z * e[2], -1, 1)) / e[3]; if (far < 1.25) { var up = far < 1 ? 1.1 * far : -1.6 * (1.25 - far), l = 1; h -= far < 1 ? 0.1 * (1 - far * far) : 0; g[0] -= up * e[0] * l; g[1] -= up * e[1] * l; g[2] -= up * e[2] * l; } } return h; }
      var strip = document.createElement("canvas"); strip.width = N * F; strip.height = N; var sc = strip.getContext("2d"); strips.push(strip);
      function turn(p: number[], a: number, out: number[]) { var co = Math.cos(a), si = Math.sin(a), k = (axis[0] * p[0] + axis[1] * p[1] + axis[2] * p[2]) * (1 - co); out[0] = p[0] * co + (axis[1] * p[2] - axis[2] * p[1]) * si + axis[0] * k; out[1] = p[1] * co + (axis[2] * p[0] - axis[0] * p[2]) * si + axis[1] * k; out[2] = p[2] * co + (axis[0] * p[1] - axis[1] * p[0]) * si + axis[2] * k; }
      for (i = 0; i < F; i++) (function (n) { jobs.push(function () {
        var im = sc!.createImageData(N, N), px = im.data, a = n / F * TAU, q = [0, 0, 0], g = [0, 0, 0], b = [0, 0, 0], R = N * 0.36, x, y, edge = [], m; for (m = 0; m < 180; m++) { turn([Math.cos(m / 180 * TAU), Math.sin(m / 180 * TAU), 0], a, q); edge.push(1 + lump(q[0], q[1], q[2], g)); }
        for (y = 0; y < N; y++) for (x = 0; x < N; x++) { var u = (x + 0.5 - N / 2) / R, v = (y + 0.5 - N / 2) / R, l = Math.hypot(u, v), at = (Math.atan2(v, u) / TAU + 1) % 1 * 180, e0 = edge[at | 0], rim = e0 + (edge[((at | 0) + 1) % 180] - e0) * (at % 1), al = clamp((rim - l) * R + 0.5, 0, 1); if (!al) continue; u /= rim; v /= rim; var z = Math.sqrt(Math.max(0, 1 - u * u - v * v)); turn([u, v, z], a, q); var h = lump(q[0], q[1], q[2], g); turn(g, -a, b); var nx = u - b[0], ny = v - b[1], nz = z - b[2], s = Math.hypot(nx, ny, nz) || 1, lit = Math.max(0, (nx * -0.62 + ny * -0.52 + nz * 0.59) / s), tone = 0.92 + h * 1.5 + 0.09 * Math.sin(q[0] * 19 + 3 * Math.sin(q[1] * 13)) * Math.sin(q[2] * 17 + q[1] * 9), k = 0.04 + lit * 1.12 * tone, j = (y * N + x) * 4; px[j] = Math.min(255, 9 + k * (158 + warm * 26)); px[j + 1] = Math.min(255, 15 + k * (166 + warm * 4)); px[j + 2] = Math.min(255, 27 + k * (184 - warm * 34)); px[j + 3] = al * 255; }
        sc!.putImageData(im, n * N, 0);
      }); })(i);
    }
    for (var i = 0; i < KIND; i++) rock();
    function bell() { return (r() + r() + r()) / 1.5 - 1; }
    function size() {
      W = cv.clientWidth; H = cv.clientHeight; D = Math.min(2, devicePixelRatio || 1); (cv as HTMLInputElement).width = W * D; (cv as HTMLInputElement).height = H * D; r = rng(97); rocks = []; dust = []; var n = Math.round(clamp(W / 7.5, 60, 210)), k; for (k = 0; k < n; k++) { var t = Math.pow(r(), 3.6), s = 5 + t * Math.min(58, 26 + W * 0.024); rocks.push({ x: (k + r()) / n * (W + 160), y: bell() * (1 - t * 0.55), s: s, v: 7 + s * 0.42 + r() * 4, k: k % KIND, a: r() * F, w: (r() < 0.5 ? -1 : 1) * (3 + r() * 10) * (1.2 - t * 0.7), dx: 0, dy: 0, ux: 0, uy: 0 }); }
      rocks.sort(function (a, b) { return a.s - b.s; }); for (k = 0; k < W / 3.2; k++) dust.push([r() * W, bell(), 0.5 + r() * 1.1, 4 + r() * 9, 0.25 + r() * 0.6]);
    }
    /* the belt bends a little, like a piece of a very big ring */
    function mid(x: number) { var u = x / W - 0.5; return H * (0.44 + u * u * 0.5 - u * 0.12); }
    function draw(dt: number) {
      c!.setTransform(D, 0, 0, D, 0, 0); c!.clearRect(0, 0, W, H); var go = 1 + gust, b = cv.getBoundingClientRect(), px = mx - b.left, py = my - b.top; c!.fillStyle = isLight() ? "#5b6f8c" : "#a9bdd8"; dust.forEach(function (d) { d[0] = (d[0] + d[3] * go * dt) % W; c!.globalAlpha = d[4]; c!.fillRect(d[0], mid(d[0]) + d[1] * H * 0.36, d[2], d[2]); }); c!.globalAlpha = 1;
      rocks.forEach(function (o) { o.x = (o.x + o.v * go * dt) % (W + 160); o.a = (o.a + o.w * (1 + gust * 0.4) * dt + F * 4) % F; var x = o.x - 80, y = mid(x) + o.y * H * 0.33, ex = x + o.dx - px, ey = y + o.dy - py, far = Math.hypot(ex, ey) || 1; if (far < 110) { var p = (1 - far / 110) * 900 * dt * (24 / (o.s + 12)); o.ux += ex / far * p; o.uy += ey / far * p; } o.ux += -o.dx * 7 * dt; o.uy += -o.dy * 7 * dt; var f = Math.exp(-2.4 * dt); o.ux *= f; o.uy *= f; o.dx += o.ux * dt; o.dy += o.uy * dt; var s = o.s / 0.72; var n = o.a | 0, X = x + o.dx - s / 2, Y = y + o.dy - s / 2; c!.drawImage(strips[o.k], n * N, 0, N, N, X, Y, s, s); if (o.s > 16) { c!.globalAlpha = o.a - n; c!.drawImage(strips[o.k], (n + 1) % F * N, 0, N, N, X, Y, s, s); c!.globalAlpha = 1; } });
    }
    function step(n: number) { raf = requestAnimationFrame(step); var t = performance.now(); while (jobs.length && performance.now() - t < 6) jobs.shift()!(); var dt = Math.min(0.05, (n - last) / 1000 || 0.016), dy = scrollY - oldY; last = n; oldY = scrollY; gust += (clamp(Math.abs(dy) * 0.35, 0, 9) - gust) * Math.min(1, dt * 4); draw(dt); }
    size(); addEventListener("resize", function () { size(); draw(0); }); addEventListener("pointermove", function (e) { if (e.pointerType !== "touch") { mx = e.clientX; my = e.clientY; } }, { passive: true });
    if (calm.matches) { (function f() { var t = performance.now(); while (jobs.length && performance.now() - t < 8) jobs.shift()!(); if (jobs.length) requestAnimationFrame(f); else draw(0); })(); paints.push(function () { draw(0); }); return; }
    seen(cv, function (v: boolean) { cancelAnimationFrame(raf); if (v) { last = performance.now(); oldY = scrollY; raf = requestAnimationFrame(step); } });
    (function warm() { if (!jobs.length) return; jobs.shift()!(); requestAnimationFrame(warm); })();
    /* the big key shakes the whole belt */
    belt = function () { rocks.forEach(function (o) { var k = 30 / (o.s + 10); o.uy += (90 + Math.random() * 190) * k; o.ux += (Math.random() - 0.5) * 260 * k; }); };
  }, "900px 0px");

  /* ------------------------------------------------------------------ it begins */
  new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body); measure(); onScroll(); floor(true);
  $("#go").addEventListener("mouseenter", () => { if (host) host.wow = 1; });
  let then = performance.now(); function live(now: number) { const dt = clamp((now - then) / 1000, 0, 0.05); then = now; faces.forEach((m) => { if (m.on && m.live) paint(m, now, dt); }); requestAnimationFrame(live); }
  async function begin() {
    const top = all(".hero h1 span"), side = all(".hero-t>:not(h1)"), scene = $(".hero-v");
    if (still) { const all_ = () => faces.forEach((m) => { if (m.live) paint(m, performance.now(), 1); }); all_(); paints.push(all_); addEventListener("resize", all_); $("#boot").remove(); root.classList.remove("first"); return; }
    if (root.classList.contains("first")) { await Promise.race([Promise.all([document.fonts.ready, started]), wait(2200)]); await wait(250); try { localStorage.setItem("lp-seen", "1"); } catch (e) {} }
    const plain = all(".fin>.face,.fin-t"); [...plain, ...titles].forEach((e) => e.classList.add("wait")); $("#boot").classList.add("gone"); setTimeout(() => { root.classList.remove("first"); $("#boot").remove(); }, 600);
    const come = new IntersectionObserver((l) => { let i = 0; l.forEach((e) => { if (!e.isIntersecting) return; come.unobserve(e.target); show(e.target as HTMLElement, i++ * 90); }); }, { rootMargin: "0px 0px -12% 0px" }); plain.forEach((e) => come.observe(e));
    const rise = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; rise.unobserve(e.target); e.target.classList.remove("wait"); grow(all("i", e.target)); }), { rootMargin: "0px 0px -18% 0px" }); titles.forEach((t) => rise.observe(t));
    grow(top, 150); side.forEach((e) => show(e, 500)); show(scene, 180, "translateY(60px)", 1000); requestAnimationFrame(live);
  }
  begin();
})();
