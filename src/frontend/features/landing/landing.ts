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
  busy?: boolean;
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

(function () {
  "use strict";
  var $ = function <E extends Element = HTMLElement>(q: string, r?: ParentNode | null): E { return (r || document).querySelector(q); }, all = function <E extends Element = HTMLElement>(q: string, r?: ParentNode | null): E[] { return ([] as HTMLElement[]).slice.call((r || document).querySelectorAll(q)) as unknown as E[]; };
  var root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), small = matchMedia("(max-width: 860px)"), TAU = Math.PI * 2;
  var clamp = function (v: number, a: number, b: number): number { return Math.max(a, Math.min(b, v)); }, ease = function (t: number) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }, wait = function (ms: number) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var esc = function (s: unknown): string { return String(s).replace(/[&<>"]/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]; }); };
  var LS = window.LandSound, hear = function (k: string, o?: { auto?: number | boolean; gain?: number; wait?: number } | null) { if (LS && heard(o)) LS.play(k, o); }; (hear as any).key = function (k: string | number, o: { auto?: number | boolean; gain?: number; wait?: number; up?: boolean } | null | undefined) { if (LS && heard(o)) LS.key(k, o); }; (hear as any).run = function (k: string, n: number, gap: number, o: { wait: number }) { if (LS) LS.run(k, n, gap, o); }; var SELF = { auto: 1 };
  var playing: HTMLElement = null!, seenAt = 0, seenOk = false, seenEl: HTMLElement | null = null; function heard(o: { auto?: number | boolean; gain?: number; wait?: number; up?: boolean } | null | undefined) { if (!o || !o.auto || !playing) return true; var t = performance.now(); if (seenEl === playing && t - seenAt < 250) return seenOk; seenEl = playing; seenAt = t; var b = playing.getBoundingClientRect(), y = (Math.max(b.top, 90) + Math.min(b.bottom, innerHeight)) / 2, e = document.elementFromPoint(b.left + b.width / 2, y); return seenOk = !!e && b.bottom > 90 && b.top < innerHeight && (playing.contains(e) || e.contains(playing)); }
  var isLight = function () { return root.getAttribute("data-theme") === "light"; };
  function rng(s: number) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var loaded: Record<string, Promise<unknown>> = {}; function load(src: string) { return loaded[src] || (loaded[src] = new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); })); }
  function sheet(href: string) { if ($('link[href="' + href + '"]')) return; var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); }
  function near(el: HTMLElement, f: () => void, margin?: string) { var o = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { o.disconnect(); f(); } }, { rootMargin: margin || "700px 0px" }); o.observe(el); }
  function seen(el: HTMLElement, on: (v: boolean) => void, t?: number) { new IntersectionObserver(function (e) { on(e[e.length - 1].isIntersecting); }, { threshold: t || 0 }).observe(el); }

  function film(el: HTMLElement, f: (say: (a0: number) => any) => Promise<void>, t: number) {
    var turn = 0, own = calm.matches;
    function go() { var me = ++turn, say = function (ms: number) { return wait(ms).then(function () { if (me !== turn) throw film; playing = el; }); }; f(say).then(function () { if (me === turn) go(); }, function (e) { if (e !== film) console.error(e); }); }
    seen(el, function (v: boolean) { turn++; if (v && !own) go(); }, t || 0.45); return { stop: function () { own = true; turn++; }, on: function () { return !own; } };
  }

  const still = calm.matches, light = "cubic-bezier(.2,.7,.2,1)", paints: (() => void)[] = [], sections = all("main > section");
  try { if (localStorage.getItem("sync:user")) fetch("/api/auth/me").catch(function () {}); } catch (e) {}
  $("#theme").addEventListener("click", function () {
    const l = !isLight(); root.setAttribute("data-theme", l ? "light" : "dark"); try { localStorage.setItem("qc-theme", l ? "light" : "dark"); } catch (e) {}
    $<HTMLMetaElement>('meta[name="theme-color"]').content = l ? "#bcd5f1" : "#07080c"; paints.forEach(function (f) { f(); });
  });
  if (isLight()) $<HTMLMetaElement>('meta[name="theme-color"]').content = "#bcd5f1";
  $("#get").addEventListener("click", function () { if (window.HubDownload) return HubDownload.open(); const s = document.createElement("script"); s.src = "/features/download/download.js"; s.onload = function () { HubDownload.open(); }; document.head.appendChild(s); });

  function press(el: HTMLElement) { el.classList.add("hit"); setTimeout(function () { el.classList.remove("hit"); }, 130); }
  function show(el: HTMLElement, delay = 0, from = "translateY(26px)", ms = 650) {
    el.classList.remove("wait"); el.animate([{ opacity: 0, transform: from }, { opacity: 1, transform: getComputedStyle(el).transform }], { duration: ms, delay, easing: light, fill: "backwards" });
  }
  function grow(l: HTMLElement[], delay = 0) {
    l.forEach((e, i) => e.animate([{ transform: "scaleY(0)", opacity: 0 }, { transform: "scaleY(1.24)", opacity: 1, offset: 0.55 }, { transform: "scaleY(.95)", offset: 0.8 }, { transform: "none" }], { duration: 850, delay: delay + i * 28, easing: "cubic-bezier(.3,.7,.3,1)", fill: "backwards" }));
  }
  const titles = all(".big");
  titles.forEach((h) => {
    const t = h.textContent; h.setAttribute("aria-label", t); h.style.setProperty("--len", String(t.length));
    h.innerHTML = t.split(" ").map((w) => '<span aria-hidden="true">' + [...w].map((c) => "<i>" + esc(c) + "</i>").join("") + "</span>").join(" ");
  });

  function layout() {
    const w = root.clientWidth, z = Math.min(1.25, w / 1440), room = innerHeight / z - 72, set = (k: string, v: number) => root.style.setProperty(k, v.toFixed(4));
    if (small.matches) { set("--dz", w / 700); set("--pz1", 1); set("--oz", 1); set("--tz", 1); return; }
    const f = clamp(room / 828, 0.7, 1), head = 156 * f; set("--tz", f); set("--dz", z * clamp((room + 120) / 1010, 0.7, 1)); set("--pz1", z * clamp((room - 216 - head) / 690, 0.54, 1)); set("--oz", z * clamp((room - 112 - head) / 574, 0.54, 1));
  }
  layout(); addEventListener("resize", layout);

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
    if (now - mouse.at < 2500 && !m.busy) { tx = clamp((mouse.x - b.left - b.width / 2) / (innerWidth * 0.4), -1, 1); ty = clamp((mouse.y - b.top - b.height / 2) / (innerHeight * 0.5), -1, 1); }
    else { const l = m.look(); tx = l[0]; ty = l[1]; if (l[2]) m.wow = Math.max(m.wow, l[2]); }
    const k = 1 - Math.exp(-dt * 6); m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.wow = Math.max(0, m.wow - dt * 0.7); m.mouth += (clamp(0.35 + m.wow * 0.65, 0, 1) - m.mouth) * (1 - Math.exp(-dt * 9)); m.turn += (m.goal - m.turn) * (1 - Math.exp(-dt * 4));
    m.blink -= dt; if (m.blink < -0.16) m.blink = 1.8 + Math.random() * 3.6;
    const lid = m.blink < 0 ? 1 - Math.sin(clamp(-m.blink / 0.16, 0, 1) * Math.PI) : 1;
    const im = model(px, m.turn + m.x * 0.5, HubHelmet.REST, HubHelmet.LEAN + Math.sin(now / 1500 + m.seed) * 0.03, clamp(m.y * 0.26, -0.28, 0.2), m.mouth, isLight(), { x: clamp(m.x * 0.09, -0.09, 0.1), y: clamp(-m.y * 0.085, -0.085, 0.085), open: (0.96 + m.wow * 0.12) * Math.max(0.08, lid), mood: 3, caret: 0 });
    if (!im) return; const bob = Math.sin(now / 1100 + m.seed) * 0.008 - Math.sin(Math.min(1, m.wow) * Math.PI) * 0.03; m.g.clearRect(0, 0, px, px); m.g.drawImage(im, 0, bob * px, px, px); m.host.style.setProperty("--bob", (bob * m.c.offsetWidth).toFixed(2) + "px"); m.host.classList.add("alive");
  }

  let day: Record<string, { look: number[][]; wow: number[] }> = {}, mac: import("/hero3d/mac.ts").Laptop | null = null;
  const dayFilm = () => "/assets/landing/day-" + (isLight() ? "light" : "dark") + ".mp4", guide = { x: 0.2, y: 0, wow: 0 };
  mascot("hero", () => {
    const d = day[isLight() ? "light" : "dark"], t = mac ? mac.time() : -1; if (!d || t < 0) return [0.75, -0.5, mac && mac.open() > 0 ? 0.8 : 0];
    let i = d.look.findIndex((l) => l[0] > t); i = i < 1 ? d.look.length - 1 : i - 1; return [0.45 + d.look[i][1] * 0.55, -0.75 + d.look[i][2] * 0.5, d.wow.some((w) => t >= w && t < w + 0.5) ? 1 : 0];
  });
  const learner = mascot("learn", () => { const w = guide.wow; guide.wow = 0; return [guide.x, guide.y, w]; });
  const you = mascot("you", () => [0.85, -0.1, 0]);
  mascot("end", () => [0.8, 0.15, 0]);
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

  (function () {
    var box = $("#mood"), cv = $("#scene"), list = $("#scenes"), on = false, raf = 0, last = 0, draw: ((a0: CanvasRenderingContext2D | null, a1: number) => void) = null!, id: string | undefined = "space", W = 0, H = 0, X: Record<string, { make: (a0: number, a1: number) => any; n: number }> = null!, t0 = performance.now(), IDS = ["space", "camp", "rain", "train", "orbit", "angkor", "aurora", "sea", "petals", "city"];
    function fit() { if (!X) return; W = box.clientWidth; H = box.clientHeight; var k = Math.min(1.5, devicePixelRatio || 1); (cv as HTMLInputElement).width = Math.round(W * k); (cv as HTMLInputElement).height = Math.round(H * k); (cv as HTMLCanvasElement).getContext("2d")!.setTransform(k, 0, 0, k, 0, 0); draw = X[id!].make(W, H); paint(performance.now()); }
    function paint(n: number) { if (draw) { var c = (cv as HTMLCanvasElement).getContext("2d"); c!.globalAlpha = 1; draw(c, (n - t0) / 1000 + 20); } }
    function frame(n: number) { raf = requestAnimationFrame(frame); if (n - last < 30) return; last = n; paint(n); (walk as any)(n); }
    function run() { cancelAnimationFrame(raf); raf = 0; if (on && !document.hidden && !calm.matches) raf = requestAnimationFrame(frame); }
    near(box, function () { load("/features/focus/ambience.js").then(function () {
      X = HubAmbience.scenes; list.innerHTML = IDS.map(function (k) { return '<button type="button" data-s="' + k + '" aria-pressed="' + (k === id) + '"><canvas width="270" height="135"></canvas><span>' + esc(X[k].n) + "</span></button>"; }).join(""); fit(); run();
      var todo = all("canvas", list); (function go() { var c = todo.shift() as HTMLCanvasElement; if (!c) return; var g = c.getContext("2d"), k = 270 / 640; g!.setTransform(k, 0, 0, k, 0, 0); X[(c.parentNode! as HTMLElement).dataset.s!].make(640, 320)(g, 27); setTimeout(go, 40); })();
    }); load("/features/focus/pet-art.js").then(pets); }, "900px 0px");
    seen(box, function (v: boolean) { on = v; run(); }); seen(box, function (v: boolean) { there = v; hush(); }, 0.35); document.addEventListener("visibilitychange", run); calm.addEventListener("change", run); new ResizeObserver(function () { if (box.clientWidth !== W || box.clientHeight !== H) fit(); }).observe(box);
    list.addEventListener("click", function (e) { var b = (e.target! as HTMLElement).closest("button"); if (!b) return; id = b.dataset.s; all("button", list).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); fit(); loud = true; hush(); });

    var snd = $("#snd"), loud = false, there = false; function hush() { if (LS) LS.mood(there && loud, id!); snd.setAttribute("aria-pressed", loud && !(LS && LS.quiet())); }
    snd.addEventListener("click", function () { if (LS && LS.quiet()) { loud = true; LS.on(); } else loud = !loud; hush(); }); $("#mute").addEventListener("click", hush);

    var left = 1500, end = 0, clk = $("#clock"), tm = $("#time"), ts = $("#time-s");
    function show() { var s = end ? Math.max(0, Math.round((end - Date.now()) / 1000)) : left; tm.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); clk.style.setProperty("--o", 1 - s / 1500); if (end && !s) { end = 0; left = 1500; ts.textContent = "Start"; PETS.forEach(cheer); hear("done"); } }
    clk.addEventListener("click", function () { if (end) { left = Math.max(1, Math.round((end - Date.now()) / 1000)); end = 0; } else { end = Date.now() + left * 1000; PETS.forEach(cheer); } ts.textContent = end ? "Pause" : "Go on"; clk.setAttribute("aria-label", end ? "Pause the focus timer" : "Go on with the focus timer"); show(); }); setInterval(function () { if (end) show(); }, 250);

    var PETS: { el: HTMLDivElement; x: number; to: number; wait: number; face: number }[] = [];
    function cheer(p: { el: HTMLDivElement; x: number; to: number; wait: number; face: number ; h?: any }) { clearTimeout(p.h); p.el.classList.add("happy"); p.h = setTimeout(function () { p.el.classList.remove("happy"); }, 1500); }
    function pets() { ([["helm", 0.62], ["capy", 0.78], ["duck", 0.9]] as [string, number][]).forEach(function (q, i) { if (small.matches && i === 1) return; var d = document.createElement("div"); d.className = "pet"; d.innerHTML = "<i>" + PetArt.svg(q[0], 0, i === 1 ? "krama" : "") + "</i>"; $("#pets").appendChild(d); var p = { el: d, x: q[1], to: q[1], wait: 60 + i * 50, face: 1 }; PETS.push(p); d.addEventListener("click", function () { if (LS) LS.pet(q[0]); cheer(p); }); place(p); }); }
    function place(p: { el: HTMLDivElement; x: number; to: number; wait: number; face: number }) { p.el.style.transform = "translateX(" + (p.x * (W || innerWidth) - 50).toFixed(1) + "px)"; (p.el.firstChild! as HTMLElement).style.transform = "scaleX(" + p.face + ")"; }
    function walk() { PETS.forEach(function (p) { var d = p.to - p.x, go = Math.abs(d) > 0.004; if (go) { p.face = d < 0 ? 1 : -1; p.x += Math.sign(d) * 1.4 / W; } else if (--p.wait < 0) { p.wait = 120 + Math.random() * 260; p.to = clamp(p.x + (Math.random() - 0.5) * 0.4, small.matches ? 0.15 : 0.45, 0.95); } p.el.classList.toggle("walk", go); place(p); }); }
  })();

  (function () {
    const box = $("#lk"), pic = $("#lk-w"); let turn = 0;
    box.addEventListener("click", (e) => {
      const b = (e.target as HTMLElement).closest("button"); if (!b || b.getAttribute("aria-pressed") === "true") return;
      all("button", box).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); const me = ++turn, old = $<HTMLImageElement>("img:last-child", pic), im = old.cloneNode() as HTMLImageElement; im.loading = "eager"; im.src = "/assets/landing/l-" + b.dataset.l + ".webp"; hear("flick", { gain: 0.8 });
      im.decode().catch(() => {}).then(() => { if (me !== turn) return; pic.appendChild(im); if (still) { old.remove(); return; } im.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }], { duration: 480, easing: light }).finished.then(() => old.remove(), () => old.remove()); });
    });
  })();

  const NOTES = ["Smile. Press space. Let the title sit for a second.", "One place. Point at the note, then the canvas, then the slides.", "Ask who has typed an equation by hand. Then show this.", "Read the big number. Stop talking.", "A PDF went in. This came out. Pause on the exam.", "Finish on “press space”. Then hand them the link."];
  const deck = $("#deck"), phone = $(".phone"), next = $(".ph-x"), note = $("#ph-n"), reel = $("#reel"), slides = all<HTMLImageElement>("img", deck), thumb = $<HTMLImageElement>("#ph-i");
  let page = 0, auto = 0, wearing = "orbit";
  const slideOf = (k: string, i: number) => "/assets/landing/s-" + k + "-" + i + ".webp";
  function flip(n: number) { page = clamp(n, 0, 5); slides.forEach((im, i) => { im.classList.toggle("on", i === page); im.classList.toggle("was", i < page); }); thumb.src = slideOf(wearing, page); note.textContent = NOTES[page]; $("#ph-c").textContent = String(page + 1); }
  function tap() { if (still) return; next.animate([{ transform: "none" }, { transform: "scale(.88)" }, { transform: "none" }], { duration: 260 }); note.animate([{ opacity: 0 }, { opacity: 1 }], 350); }
  function play() { clearInterval(auto); auto = window.setInterval(() => { if (page === 5) { clearInterval(auto); return; } tap(); flip(page + 1); hear("page", SELF); }, 2600); }
  phone.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("button"); if (!b) return; clearInterval(auto); const d = Number(b.dataset.n); if (d > 0) tap(); flip(d > 0 && page === 5 ? 0 : page + d); hear("page"); });
  reel.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("button"); if (!b) return; clearInterval(auto); const k = b.dataset.k!; wearing = k; all("button", reel).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); hear("flick", { gain: 0.8 });
    const first = new Image(); first.src = slideOf(k, page); first.decode().catch(() => {}).then(() => { if (wearing !== k) return; slides.forEach((im, i) => { im.src = slideOf(k, i); }); thumb.src = slideOf(k, page); });
  });
  seen($("#present"), (v) => { if (!v) clearInterval(auto); });

  const board = $("#dw"), art = $<SVGSVGElement>(".dw-a"), pencil = $<SVGSVGElement>("#pencil"), inks = all<SVGPathElement>(".ink", art), late = all<SVGPathElement>(".late", art), things = all(".nd,.st,.ch,.cur", board), rest = [pencil.style.left, pencil.style.top];
  function wake(quick?: boolean) {
    if (!drawn) return; const gone: (SVGElement)[] = [...inks.filter((p) => p.closest(".me")), ...late.filter((p) => p.closest(".me")), pencil]; drawn.live = true; drawn.c.style.opacity = "1";
    if (quick) { gone.forEach((g) => { g.style.opacity = "0"; }); return; }
    drawn.wow = 1.3; drawn.goal += TAU; hear("arrive", SELF); drawn.c.animate([{ opacity: 0, scale: 0.7 }, { opacity: 1, scale: 1.1, offset: 0.5 }, { scale: 1 }], { duration: 800, easing: light }); gone.forEach((g) => { g.animate([{ opacity: 1 }, { opacity: 0 }], 350); g.style.opacity = "0"; });
  }

  (function () {
    const pad = $<HTMLCanvasElement>("#pad"), c = pad.getContext("2d")!, tools = $("#tools"); let lines: { c: string; w: number; p: number[][] }[] = [], now: { c: string; w: number; p: number[][] } | null = null, pen = "#54a9ff", k = 1, from = [0, 0];
    const at = (e: PointerEvent) => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * pad.clientWidth, (e.clientY - b.top) / b.height * pad.clientHeight]; };
    function line(l: { c: string; w: number; p: number[][] }) { c.strokeStyle = l.c; c.lineWidth = l.w; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(l.p[0][0], l.p[0][1]); for (let i = 1; i < l.p.length - 1; i++) c.quadraticCurveTo(l.p[i][0], l.p[i][1], (l.p[i][0] + l.p[i + 1][0]) / 2, (l.p[i][1] + l.p[i + 1][1]) / 2); const e = l.p[l.p.length - 1]; c.lineTo(e[0], e[1]); c.stroke(); }
    function draw() { c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, pad.clientWidth, pad.clientHeight); lines.forEach(line); if (now) line(now); }
    function size() { const b = pad.getBoundingClientRect(); if (!pad.clientWidth) return; k = b.width / pad.clientWidth * Math.min(2, devicePixelRatio || 1); pad.width = Math.round(pad.clientWidth * k); pad.height = Math.round(pad.clientHeight * k); draw(); }
    near(pad, () => { size(); addEventListener("resize", size); });
    pad.addEventListener("pointerdown", (e) => { if (e.button) return; pad.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY]; now = { c: pen, w: pen === "#ffc24a" ? 14 : 7, p: [at(e)] }; });
    pad.addEventListener("pointermove", (e) => { if (!now) return; now.p.push(at(e)); draw(); hear("draw", { gain: 0.5 }); });
    ["pointerup", "pointercancel"].forEach((n) => pad.addEventListener(n, (ev) => {
      const e = ev as PointerEvent; if (!now) return; if (n === "pointerup" && now.p.length > 1 || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 4) lines.push(now); now = null; draw();
      const b = drawn && drawn.live && drawn.c.getBoundingClientRect(); if (b && n === "pointerup" && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 5 && Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2) < b.width * 0.3) { lines = lines.filter((l) => l.p.length > 2); draw(); spin(drawn!); }
    }));
    tools.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("button"); if (!b) return; if (b.dataset.c) { pen = b.dataset.c; all("[data-c]", tools).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); hear("pop"); } else { lines = []; draw(); hear("paper"); } });
  })();

  const lab = $("#lab"), leaf = $("#leaf"), les = $("#les"), lesson = (() => {
    const NAME: Record<string, string> = { read: "Read", try: "Try", check: "Check", exam: "Exam", battle: "Battle your class" }, G = 9.81;
    const dock = $("#les-d"), nums = $("#les-n"), svg = $<SVGSVGElement>("#ls-t"), grab = $("#grab"), stage = grab.parentElement!, part = (c: string) => $<SVGElement>("." + c, svg), radios = all<HTMLInputElement>('[name="ls-c"]', lab), picks = all<HTMLInputElement>('[name="ls-g"]', lab), field = $<SVGSVGElement>("#ls-g"), sides = all(".gm-p", lab);
    let w = { m: 62, x: 40, y: 440, hx: 734, hy: 338, r: 84, k: 14 }, v = 9, a = 45, flying = 0, turn = 0, tally = 0, bout = 0, health = [6000, 6000], now = "try";
    const range = () => v * v * Math.sin(2 * a * Math.PI / 180) / G, top = () => Math.pow(v * Math.sin(a * Math.PI / 180), 2) / 2 / G;
    const at = (k: number) => [w.x + range() * w.m * k, w.y - 4 * top() * w.m * k * (1 - k)];
    const arc = (k: number) => { const e = at(k), c = range() * w.m / 2; return "M" + w.x + " " + w.y + "Q" + (w.x + c * k) + " " + (w.y - 2 * top() * w.m * k) + " " + e[0] + " " + e[1]; };
    const ball = (p: number[]) => { part("ball").setAttribute("transform", "translate(" + p[0] + " " + p[1] + ")"); };
    const watch = (p: number[]) => { guide.x = clamp((p[0] - w.hx) / (w.m * 6), -1, 1); guide.y = clamp((p[1] - w.hy) / (w.m * 4), -1, 1); };

    function aim(nv: number, na: number) {
      v = clamp(nv, 5, 11.5); a = clamp(na, 12, 75); const t = a * Math.PI / 180, l = v * w.k, x = w.x + Math.cos(t) * l, y = w.y - Math.sin(t) * l, h = (d: number) => "L" + (x - Math.cos(t + d) * w.k * 1.3) + " " + (y + Math.sin(t + d) * w.k * 1.3);
      part("pre").setAttribute("d", arc(1)); part("aim").setAttribute("d", "M" + w.x + " " + w.y + "L" + x + " " + y + h(0.6) + "M" + x + " " + y + h(-0.6));
      const d = all("dd", nums), said = [Math.round(a) + "°", v.toFixed(1) + " m/s", range().toFixed(1) + " m"]; d.forEach((e, i) => { e.textContent = said[i]; }); grab.setAttribute("aria-valuenow", String(Math.round(a))); grab.setAttribute("aria-valuetext", said.join(", "));
    }
    function rest() { flying++; if (learner) learner.busy = false; part("run").setAttribute("d", ""); part("aim").style.opacity = "1"; part("ball").style.opacity = "1"; ball([w.x, w.y]); aim(v, a); }
    function fling(o?: { auto: number }) {
      rest(); const me = flying, t0 = performance.now(), long = 2 * v * Math.sin(a * Math.PI / 180) / G * 1000; part("aim").style.opacity = "0"; hear("fling", o); if (learner) learner.busy = true;
      return new Promise<void>((ok) => {
        const end = (hit: boolean) => { if (learner) { learner.busy = false; if (hit) spin(learner); } if (hit) part("ball").style.opacity = "0"; else hear("thump", { ...o, gain: 0.5 }); setTimeout(() => { if (me === flying) rest(); ok(); }, hit ? 1100 : 800); };
        requestAnimationFrame(function step(t) {
          if (me !== flying) return ok(); const k = clamp((t - t0) / long, 0, 1), p = at(k); ball(p); watch(p); part("run").setAttribute("d", arc(k));
          if (Math.hypot(p[0] - w.hx, p[1] - w.hy) < w.r) end(true); else if (k === 1) end(false); else requestAnimationFrame(step);
        });
      });
    }
    function fit() {
      const s = small.matches; w = s ? { m: 34, x: 30, y: 384, hx: 411, hy: 328, r: 48, k: 8.5 } : { m: 62, x: 40, y: 440, hx: 734, hy: 338, r: 84, k: 14 }; [svg, field].forEach((e) => e.setAttribute("viewBox", s ? "0 0 520 400" : "0 0 900 456"));
      part("tk").setAttribute("d", Array.from({ length: 7 }, (_, i) => "M" + (w.x + i * 2 * w.m) + " " + w.y + "v9").join("")); rest();
    }
    function count(o?: { auto: number }) {
      const me = ++tally, pips = all("#ls-o li"), bar = $("i", $("#ls-b")); let right = 0;
      const put = () => { const n = right / 6 * 100; $("#ls-x").textContent = Math.round(n) + "%"; bar.style.width = n + "%"; $("#ls-y").style.opacity = n >= 60 ? "1" : "0"; };
      if (still) return; pips.forEach((p) => p.classList.add("off")); put();
      pips.forEach((p, i) => setTimeout(() => { if (me !== tally) return; p.classList.remove("off"); if (!p.classList.contains("no")) right++; put(); hear(i === 5 ? "done" : "pop", o); if (i === 5 && learner) learner.wow = 1; }, 450 + i * 300));
    }
    function score() { sides.forEach((s, i) => { all("b", s)[1].textContent = health[i].toLocaleString("en"); s.style.setProperty("--hp", health[i] / 60 + "%"); }); }
    function clear() { bout++; if (learner) learner.busy = false; $("path", field).setAttribute("d", ""); $<SVGElement>("circle", field).style.opacity = "0"; }
    function duel(o?: { auto: number }) {
      clear(); const me = bout, win = picks.find((p) => p.checked)!.parentElement!.classList.contains("ok"), l = small.matches ? 75 : 130, from = win ? l : w.hx, to = win ? w.hx : l, up = small.matches ? 170 : 260, shot = $<SVGElement>("circle", field), trail = $<SVGElement>("path", field), t0 = performance.now(), hurt = win ? learner : you, host = $('[data-face="' + (win ? "learn" : "you") + '"]');
      hear(win ? "right" : "drop", o); hear("fling", o); trail.style.setProperty("--c", win ? "#ff8fa8" : "#54a9ff"); if (learner) learner.busy = true; guide.x = -0.9; guide.y = -0.3;
      const land = () => {
        const i = win ? 1 : 0; health[i] = Math.max(0, health[i] - 600); score(); hear("thump", { ...o, gain: 0.7 }); if (hurt) spin(hurt); shot.style.opacity = "0"; trail.setAttribute("d", ""); if (learner) learner.busy = false;
        if (!still) host.animate([{ transform: "none" }, { transform: "translateX(" + (win ? 22 : -22) + "px) rotate(" + (win ? 9 : -9) + "deg)" }, { transform: "none" }], { duration: 520, easing: light });
        if (!still) $(".hat", host).animate([{ transform: "none", easing: "cubic-bezier(.2,.7,.4,1)" }, { transform: "translate(" + (win ? 26 : -26) + "%,-95%) rotate(" + (win ? 200 : -200) + "deg)", offset: 0.45, easing: "cubic-bezier(.6,0,.8,.4)" }, { transform: "translateY(6%) rotate(" + (win ? 360 : -360) + "deg)", offset: 0.88 }, { transform: "rotate(" + (win ? 360 : -360) + "deg)" }], { duration: 1000 });
      };
      if (still) return land();
      requestAnimationFrame(function step(t) {
        if (me !== bout) return; const k = clamp((t - t0 - 150) / 800, 0, 1), c = (from + to) / 2, x = from + (to - from) * k, y = w.hy - 2 * up * k * (1 - k);
        shot.style.opacity = k ? "1" : "0"; shot.setAttribute("transform", "translate(" + x + " " + y + ")"); trail.setAttribute("d", "M" + from + " " + w.hy + "Q" + (from + (c - from) * k) + " " + (w.hy - up * k) + " " + x + " " + y);
        if (k < 1) requestAnimationFrame(step); else land();
      });
    }
    function pick(k: string, o?: { auto: number }) {
      now = k; rest(); clear(); tally++; leaf.dataset.on = k; $("#les-h").textContent = NAME[k]; nums.hidden = k !== "try"; all("button", dock).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k)));
      all("[data-s]", lab).forEach((s) => { s.hidden = s.dataset.s !== k; if (!s.hidden && !still) s.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: light }); });
      guide.x = k === "try" ? -0.7 : -0.85; guide.y = k === "try" ? 0.2 : -0.25;
      if (k === "read" && !still) all<SVGCircleElement>("#ls-r circle").forEach((c) => c.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 500 + Number(c.dataset.i) * 230, fill: "backwards" }));
      if (k === "exam") count(o); if (k === "battle") { health = [6000, 6000]; score(); picks.forEach((p) => { p.checked = false; }); if (learner) learner.wow = 0.8; if (you) you.wow = 0.8; }
    }
    function judge(o?: { auto: number }) {
      const row = radios.find((r) => r.checked)!.parentElement!, ok = row.classList.contains("ok"); hear(ok ? "right" : "drop", o); if (ok && learner) spin(learner);
      if (!still) row.animate(ok ? [{ transform: "scale(1)" }, { transform: "scale(1.025)" }, { transform: "none" }] : [{ transform: "none" }, { transform: "translateX(-9px)" }, { transform: "translateX(8px)" }, { transform: "translateX(-4px)" }, { transform: "none" }], { duration: 320, easing: "ease-out" });
    }

    const N = 6, px = (i: number) => 34 + i / N * 520, py = (i: number) => 226 - 4 * 196 * (i / N) * (1 - i / N), dot = (x: number, y: number, r: number, c: string, i: number) => '<circle class="' + c + '" data-i="' + i + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    $("#ls-r").innerHTML = '<path d="M6 246V10M6 246H580"/><path d="M' + px(0) + " " + py(0) + "Q" + px(3) + " " + (226 - 392) + " " + px(N) + " " + py(N) + '"/>' + Array.from({ length: N + 1 }, (_, i) => dot(px(i), py(i), 10, "", i) + dot(px(i), 246, 6, "h", i) + (i <= N / 2 ? dot(6, py(i), 6, "v", i) : "")).join("");

    dock.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("button"); if (!b) return; pick(b.dataset.k!); hear("flick", { gain: 0.8 }); });
    ["pointerdown", "keydown"].forEach((n) => lab.addEventListener(n, () => { turn++; }, true));
    radios.forEach((r) => r.addEventListener("change", () => judge())); picks.forEach((p) => p.addEventListener("change", () => duel()));
    let held = false;
    const point = (e: PointerEvent) => { const b = svg.getBoundingClientRect(), s = svg.viewBox.baseVal.width / b.width, x = (e.clientX - b.left) * s - w.x, y = w.y - (e.clientY - b.top) * s; aim(Math.hypot(x, y) / w.k, Math.atan2(Math.max(y, 0), Math.max(x, 1)) * 180 / Math.PI); };
    stage.addEventListener("pointerdown", (e) => { if (e.button) return; held = true; stage.setPointerCapture(e.pointerId); rest(); point(e); });
    stage.addEventListener("pointermove", (e) => { if (held) point(e); });
    stage.addEventListener("pointerup", () => { if (!held) return; held = false; fling(); }); stage.addEventListener("pointercancel", () => { held = false; });
    grab.addEventListener("keydown", (e) => {
      const d = ({ ArrowUp: [0, 2], ArrowDown: [0, -2], ArrowRight: [0.3, 0], ArrowLeft: [-0.3, 0] } as Record<string, number[]>)[e.key];
      if (d) { e.preventDefault(); rest(); aim(v + d[0], a + d[1]); } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fling(); }
    });
    small.addEventListener("change", fit); fit();
    seen($("#learn"), (on) => { if (!on) turn++; });

    async function play() {
      const me = ++turn, on = async (p: number | Promise<void>) => { await (typeof p === "number" ? wait(p) : p); if (me !== turn) throw play; };
      try {
        pick("read", SELF); await on(4200);
        pick("try", SELF); aim(9, 45); await on(700); await on(fling(SELF));
        for (let i = 1; i <= 24; i++) { const k = ease(i / 24); aim(9 + 1.6 * k, 45 + 7 * k); await on(25); }
        await on(250); await on(fling(SELF)); pick("check", SELF); await on(1900); radios[1].checked = true; judge(SELF); await on(1900);
        pick("exam", SELF); await on(4000); pick("battle", SELF); await on(1700); picks[1].checked = true; duel(SELF); await on(3300); radios[1].checked = false; pick("try", SELF);
      } catch (e) { if (e !== play) throw e; if (now === "check") return; radios.forEach((r) => { r.checked = false; }); }
    }
    return { play };
  })();
  const acts: Record<string, () => void> = {
    draw() {
      things.forEach((b, i) => show(b, i * 70, "translateY(18px)", 450)); pencil.style.opacity = "1"; late.forEach((p) => { p.style.opacity = "1"; p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: p.closest(".me") ? 2100 : 350, fill: "backwards" }); }); hear("draw", SELF);
      const T = [[300, 800], [700, 1000], [900, 1650], [1550, 2150], [2100, 3000]], t0 = performance.now(), len = inks.map((s) => s.getTotalLength()), way = inks.map((s, i) => i > 1 ? Array.from({ length: 61 }, (_, k) => s.getPointAtLength(len[i] * k / 60)) : []);
      requestAnimationFrame(function step(now) {
        const t = now - t0; inks.forEach((s, i) => { const k = clamp((t - T[i][0]) / (T[i][1] - T[i][0]), 0, 1), e = k * k * (3 - 2 * k); s.style.opacity = k ? "1" : "0"; s.style.strokeDasharray = len[i] + " " + len[i]; s.style.strokeDashoffset = String(len[i] * (1 - e)); if (i > 1 && k > 0 && k < 1) { const p = way[i][Math.round(e * 60)]; pencil.style.left = p.x - 7 + "px"; pencil.style.top = p.y - 69 + "px"; } });
        if (t < 3000) { requestAnimationFrame(step); return; } inks.forEach((s) => { s.style.strokeDasharray = ""; }); pencil.style.left = rest[0]; pencil.style.top = rest[1]; setTimeout(wake, 250);
      });
    },
    present() { show(deck, 0, "translateY(40px)"); show(phone, 180, "translateY(70px)"); play(); },
    lab() {
      leaf.classList.remove("wait"); leaf.dataset.on = ""; leaf.animate([{ transform: "translateY(-620px) rotate(9deg)", opacity: 0 }, { transform: "translateY(-300px) rotate(6deg)", opacity: 1, offset: 0.35 }, { transform: "none" }], { duration: 700, easing: "cubic-bezier(.4,0,.5,1)" }); setTimeout(() => hear("paper", SELF), 640);
      show(les, 520); setTimeout(lesson.play, 620);
    }
  };

  const links = all<HTMLAnchorElement>(".lp-nav a");
  $("#rail").innerHTML = sections.map((s) => '<a href="#' + s.id + '"><span>' + s.dataset.name + "</span></a>").join("");
  const mark = new IntersectionObserver((l) => { l.forEach((e) => { if (e.isIntersecting) [...links, ...all<HTMLAnchorElement>("#rail a")].forEach((a) => { if (a.hash === "#" + e.target.id) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }); }); }, { rootMargin: "-45% 0px -54% 0px" }); sections.forEach((s) => mark.observe(s));

  all(".pane").forEach((p) => new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); p.classList.add("go"); } }, { threshold: 0.2 }).observe(p));
  const layers = all(".stars i"), soft = { x: 0, y: 0 }; let then = performance.now();
  function tick(now: number) {
    const dt = clamp((now - then) / 1000, 0, 0.05); then = now; faces.forEach((m) => { if (m.on && m.live) paint(m, now, dt); });
    const live = now - mouse.at < 4000, dx = ((live ? mouse.x / innerWidth * 2 - 1 : 0) - soft.x) * 0.06, dy = ((live ? mouse.y / innerHeight * 2 - 1 : 0) - soft.y) * 0.06;
    if (Math.abs(dx) + Math.abs(dy) > 0.0004) { soft.x += dx; soft.y += dy; layers.forEach((l, i) => { l.style.transform = "translate(" + -soft.x * (i ? 9 : 20) + "px," + -soft.y * (i ? 6 : 14) + "px)"; }); }
    requestAnimationFrame(tick);
  }

  async function warm() {
    const t0 = performance.now(), frame = () => new Promise<void>((ok) => { requestAnimationFrame(() => requestAnimationFrame(() => ok())); setTimeout(ok, 250); }).then(() => wait(45)), to = (y: number) => scrollTo({ top: y, behavior: "instant" });
    history.scrollRestoration = "manual"; await Promise.race([Promise.all([document.fonts.ready, started]), wait(1400)]); if (drawn) drawn.c.style.opacity = "0.02";
    for (let y = 0; y < root.scrollHeight && performance.now() - t0 < 3600; y += innerHeight * 0.65) { to(y); await frame(); faces.forEach((m) => { const b = m.c.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) paint(m, performance.now(), 0); }); }
    slides.forEach((im) => { im.loading = "eager"; }); await Promise.race([Promise.all(slides.map((im) => im.decode().catch(() => {}))), wait(400)]);
    if (drawn) drawn.c.style.opacity = "0"; to(0); await frame(); history.scrollRestoration = "auto"; try { localStorage.setItem("lp-seen", "1"); } catch (e) {}
  }

  async function begin() {
    const top = all(".hero h1 span"), side = all(".hero-t>:not(h1)"), view = $(".hero-v");
    if (still) { wake(true); const all_ = () => faces.forEach((m) => paint(m, performance.now(), 1)); all_(); paints.push(all_); addEventListener("resize", all_); $("#boot").remove(); return; }
    if (root.classList.contains("first")) await warm();
    const plain = [...all(".pane,.tiles li,.fin>.face,.fin-t,.sub,.mid")]; [...plain, ...things, ...titles, deck, phone, leaf, les].forEach((e) => e.classList.add("wait")); [...inks, ...late, pencil].forEach((p) => { p.style.opacity = "0"; });
    $("#boot").classList.add("gone"); setTimeout(() => { root.classList.remove("first"); $("#boot").remove(); }, 600);
    const arrive = new IntersectionObserver((l) => { let i = 0; l.forEach((e) => { if (!e.isIntersecting) return; arrive.unobserve(e.target); show(e.target as HTMLElement, i++ * 90); }); }, { rootMargin: "0px 0px -12% 0px" }); plain.forEach((e) => arrive.observe(e));
    const rise = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; rise.unobserve(e.target); e.target.classList.remove("wait"); grow(all("i", e.target)); }), { rootMargin: "0px 0px -18% 0px" }); titles.forEach((t) => rise.observe(t));
    const once = new IntersectionObserver((l) => l.forEach((e) => { if (!e.isIntersecting) return; once.unobserve(e.target); acts[e.target.id](); }), { rootMargin: "-35% 0px -35% 0px" }); Object.keys(acts).forEach((k) => once.observe($("#" + k)));
    grow(top, 150); side.forEach((e) => show(e, 500)); show(view, 180, "translateY(60px)", 1000); requestAnimationFrame(tick);
    setTimeout(() => faces.forEach((m, i) => setTimeout(() => { if (!m.on) paint(m, performance.now(), 0); }, i * 120)), 1500);
  }
  begin();
})();
