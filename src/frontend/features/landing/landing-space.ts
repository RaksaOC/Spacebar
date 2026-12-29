/* What lies behind the front page: clouds of gas far away, planets and a galaxy nearer, and stars at every depth in front of them. Everything slides at the speed of its distance as you scroll,
   the stars stretch when you go fast, and now and then one falls. In light it is a bright day with specks of sun in the air. Painted once on the way in, then only moved: it costs little.
   landing.ts tells it when to rush (LandSpace.warp) and when something in front covers all of it (LandSpace.cover). */

export interface Star { x: number; y: number; z: number; r: number; c: string; t: number; s: number; big: boolean }
export interface Far { at: number; x: number; size: number; z: number; pic: HTMLCanvasElement; spin: number }
export interface Fall { x: number; y: number; vx: number; vy: number; t: number; life: number; w: number }

(function () {
  "use strict";
  const host = document.querySelector<HTMLElement>("#space")!; if (!host) return;
  const root = document.documentElement, calm = matchMedia("(prefers-reduced-motion: reduce)"), small = matchMedia("(max-width: 860px)"), TAU = Math.PI * 2;
  const lit = () => root.getAttribute("data-theme") === "light", clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const rng = (s: number) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* ---------- noise: soft lumps, and the same lumps again smaller and smaller */
  const N = 256, grid = new Float32Array(N * N), g0 = rng(12); for (let i = 0; i < grid.length; i++) grid[i] = g0();
  function lump(x: number, y: number): number {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), a = (yi & 255) * N, b = (yi + 1 & 255) * N, c = xi & 255, d = xi + 1 & 255;
    return mix(mix(grid[a + c], grid[a + d], u), mix(grid[b + c], grid[b + d], u), v);
  }
  function fbm(x: number, y: number, n: number): number { let v = 0, a = 0.5, s = 0; for (let i = 0; i < n; i++) { v += lump(x, y) * a; s += a; a *= 0.52; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return v / s; }

  /* ---------- work that waits for a free moment, a few milliseconds of it per frame */
  const jobs: (() => void)[] = []; let working = false;
  function work() { if (working) return; working = true; (function go() { const t = performance.now(); while (jobs.length && performance.now() - t < 7) jobs.shift()!(); if (jobs.length) requestAnimationFrame(go); else working = false; })(); }

  /* ---------- the gas: one tall picture, as tall as the whole journey, its colours changing on the way down */
  const GAS: [number, number[], number[]][] = [[0, [28, 96, 190], [86, 190, 255]], [0.2, [42, 58, 170], [120, 150, 255]], [0.4, [120, 62, 22], [255, 176, 84]], [0.58, [96, 34, 92], [255, 128, 150]], [0.76, [14, 92, 112], [104, 226, 220]], [1, [26, 82, 176], [120, 200, 255]]];
  const gas = document.createElement("canvas"), wisp = document.createElement("canvas"), GW = 300, GH = 1200; gas.className = "sp-gas"; wisp.className = "sp-wisp"; gas.width = GW; gas.height = GH; wisp.width = 240; wisp.height = 720;
  function gasRows(c: HTMLCanvasElement, seed: number, big: number, strong: number) {
    const g = c.getContext("2d")!, W = c.width, H = c.height, rows = 24;
    for (let y0 = 0; y0 < H; y0 += rows) jobs.push(() => {
      const im = g.createImageData(W, Math.min(rows, H - y0)), p = im.data;
      for (let y = 0; y < im.height; y++) for (let x = 0; x < W; x++) {
        const v = (y + y0) / H, nx = x / W * big + seed, ny = (y + y0) / W * big + seed, wx = fbm(nx + 3.1, ny + 8.2, 3), wy = fbm(nx + 7.7, ny + 1.3, 3), f = fbm(nx + wx * 2.4, ny + wy * 2.4, 5), dust = fbm(nx * 1.7 + wy * 3 + 40, ny * 1.7 + 11, 4);
        /* a band that leans across, brighter in its middle, as a galaxy seen from inside */
        const lean = Math.sin((y + y0) / W * 1.5 + x / W * 1.9 + seed) * 0.5 + 0.5, k = clamp((f - 0.43) * 3.4, 0, 1) * (0.32 + lean * 0.8), hot = clamp((f - 0.6) * 5, 0, 1) * lean, dark = clamp((dust - 0.5) * 3.4, 0, 1);
        let i = 0; while (i < GAS.length - 2 && v > GAS[i + 1][0]) i++; const t = clamp((v - GAS[i][0]) / (GAS[i + 1][0] - GAS[i][0]) + (wx - 0.5) * 0.7, 0, 1), j = (y * W + x) * 4;
        for (let q = 0; q < 3; q++) p[j + q] = mix(mix(GAS[i][1][q], GAS[i + 1][1][q], t), mix(GAS[i][2][q], GAS[i + 1][2][q], t), hot);
        p[j + 3] = 255 * clamp(k * strong * (1 - dark * 0.75) + hot * 0.16, 0, 0.8);
      }
      g.putImageData(im, 0, y0);
    });
  }

  /* ---------- planets and a galaxy, each painted once */
  function planet(size: number, a: number[], b: number[], c: number[], seed: number, bands: number, ring: number[] | null): HTMLCanvasElement {
    const cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d")!, R = size * (ring ? 0.27 : 0.44), o = size / 2, rows = 12, off = document.createElement("canvas"); off.width = off.height = size; const og = off.getContext("2d")!;
    for (let y0 = 0; y0 < size; y0 += rows) jobs.push(() => {
      const im = og.createImageData(size, rows), p = im.data;
      for (let y = 0; y < rows; y++) for (let x = 0; x < size; x++) {
        const u = (x + 0.5 - o) / R, v = (y + y0 + 0.5 - o) / R, l = Math.hypot(u, v); if (l > 1.16) continue; const j = (y * size + x) * 4;
        if (l > 1) { const h = Math.pow(1 - (l - 1) / 0.16, 3) * clamp(0.5 - (u * 0.7 + v * 0.7) * 0.8, 0, 1); for (let q = 0; q < 3; q++) p[j + q] = mix(c[q], 255, 0.4); p[j + 3] = h * 120; if (l > 1.012) continue; }
        const z = Math.sqrt(Math.max(0, 1 - l * l)), sx = u * 0.96 - v * 0.27, sy = v * 0.96 + u * 0.27, lon = Math.atan2(sx, z), f = fbm(lon * 1.6 + seed, sy * 2.2 + seed, 5), w = bands ? Math.sin(sy * bands + f * 5.5) * 0.5 + 0.5 : clamp((f - 0.42) * 5, 0, 1), light = clamp((-u * 0.62 - v * 0.55 + z * 0.56) * 1.25 + 0.06, 0, 1), rim = Math.pow(1 - z, 3) * clamp(0.7 - u * 0.6 - v * 0.6, 0, 1);
        for (let q = 0; q < 3; q++) p[j + q] = clamp((mix(a[q], b[q], w) * (0.86 + f * 0.3)) * light + c[q] * rim * 0.9, 0, 255); p[j + 3] = 255 * clamp((1 - l) * R + 0.5, 0, 1) || p[j + 3];
      }
      og.putImageData(im, 0, y0);
    });
    jobs.push(() => {
      const half = (front: boolean) => { if (!ring) return; g.save(); g.translate(o, o); g.rotate(-0.32); g.beginPath(); g.rect(-o, front ? 0 : -o, size, o); g.clip(); for (let i = 0; i < 26; i++) { const r = R * (1.32 + i * 0.022), k = 0.12 + 0.55 * lump(i * 0.9 + seed, 3); g.strokeStyle = "rgba(" + ring + "," + k + ")"; g.lineWidth = R * 0.02; g.beginPath(); g.ellipse(0, 0, r, r * 0.24, 0, 0, TAU); g.stroke(); } g.restore(); };
      half(false); g.drawImage(off, 0, 0); half(true);
    });
    return cv;
  }
  function galaxy(size: number): HTMLCanvasElement {
    const cv = document.createElement("canvas"); cv.width = cv.height = size; const g = cv.getContext("2d")!, r = rng(8), o = size / 2;
    jobs.push(() => {
      g.translate(o, o); g.rotate(-0.5); g.scale(1, 0.42); const core = g.createRadialGradient(0, 0, 0, 0, 0, o * 0.9); core.addColorStop(0, "rgba(255,240,210,.95)"); core.addColorStop(0.08, "rgba(255,214,160,.55)"); core.addColorStop(0.3, "rgba(120,150,255,.16)"); core.addColorStop(1, "rgba(80,110,230,0)"); g.fillStyle = core; g.fillRect(-o, -o, size, size);
      for (let i = 0; i < 2600; i++) { const d = Math.pow(r(), 0.72), a = (i % 2) * Math.PI + d * 6.4 + (r() - 0.5) * (0.5 + (1 - d) * 0.9), x = Math.cos(a) * d * o * 0.88, y = Math.sin(a) * d * o * 0.88; g.globalAlpha = (1 - d) * 0.75 + 0.08; g.fillStyle = r() < 0.16 ? "#ffd9a8" : r() < 0.5 ? "#9fc0ff" : "#e6eeff"; const s = 0.5 + r() * 1.1; g.fillRect(x, y, s, s * 2); }
    });
    return cv;
  }

  /* a bright star's own light, with its thin cross */
  function flare(col: string): HTMLCanvasElement {
    const c = document.createElement("canvas"); c.width = c.height = 96; const g = c.getContext("2d")!; const h = g.createRadialGradient(48, 48, 0, 48, 48, 30); h.addColorStop(0, "#fff"); h.addColorStop(0.09, col); h.addColorStop(0.28, col.replace("1)", ".2)")); h.addColorStop(1, col.replace("1)", "0)")); g.fillStyle = h; g.fillRect(0, 0, 96, 96);
    for (const [w, hh] of [[96, 1.3], [1.3, 96]]) { const l = w > hh ? g.createLinearGradient(0, 0, 96, 0) : g.createLinearGradient(0, 0, 0, 96); l.addColorStop(0, "rgba(255,255,255,0)"); l.addColorStop(0.5, "rgba(255,255,255,.85)"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(48 - w / 2, 48 - hh / 2, w, hh); } return c;
  }

  const sky = document.createElement("canvas"), c = sky.getContext("2d")!; sky.className = "sp-sky"; host.append(gas, wisp, sky);
  const TINT = ["#ffffff", "#dbe7ff", "#a9c8ff", "#ffe2b0", "#ffc7a0"], GLOW = [flare("rgba(150,200,255,1)"), flare("rgba(255,214,150,1)"), flare("rgba(255,255,255,1)")];
  let W = 0, H = 0, D = 1, stars: Star[] = [], motes: number[][] = [], far: Far[] = [], falls: Fall[] = [], next = 1.6, raf = 0, last = 0, T = 0, y = scrollY, speed = 0, warp = 0, want = 0, covered = false, mx = 0, my = 0, px = 0, py = 0, long = 1;
  function size() {
    W = innerWidth; H = innerHeight; D = Math.min(1.5, devicePixelRatio || 1); sky.width = Math.round(W * D); sky.height = Math.round(H * D); long = Math.max(1, root.scrollHeight - H);
    const r = rng(31), n = Math.round(clamp(W * H / 2100, 170, 760)); stars = [];
    for (let i = 0; i < n; i++) { const z = Math.pow(r(), 2.4), big = i < n * 0.035; stars.push({ x: r(), y: r(), z: big ? 0.45 + r() * 0.5 : 0.12 + z * 0.88, r: big ? 0.9 + r() * 0.9 : 0.45 + z * 1.15 + r() * 0.35, c: TINT[Math.floor(r() * r() * 5)], t: r() * TAU, s: 0.5 + r() * 2.4, big }); }
    motes = []; for (let i = 0; i < 46; i++) motes.push([r(), r(), 0.3 + r() * 0.7, r() * TAU, 1.5 + r() * r() * 7]);
  }
  /* where each one is on the way down (0 the top, 1 the end), how far across, how big, and how near */
  function heavens() {
    far = [{ at: 0.02, x: 0.5, size: 150, z: 0.06, pic: galaxy(420), spin: 0 }, { at: 0.1, x: 0.93, size: 330, z: 0.15, pic: planet(480, [176, 92, 44], [246, 190, 122], [255, 196, 130], 4, 9, [255, 214, 160]), spin: 0 },
      { at: 0.235, x: 0.05, size: 210, z: 0.11, pic: planet(320, [24, 62, 140], [120, 186, 240], [130, 200, 255], 11, 0, null), spin: 0 }, { at: 0.43, x: 0.96, size: 170, z: 0.1, pic: planet(280, [112, 104, 100], [196, 188, 178], [230, 220, 210], 23, 0, null), spin: 0 },
      { at: 0.7, x: 0.03, size: 380, z: 0.16, pic: planet(520, [52, 40, 120], [150, 130, 230], [170, 160, 255], 41, 7, [190, 200, 255]), spin: 0 }, { at: 0.93, x: 0.9, size: 240, z: 0.12, pic: planet(360, [20, 96, 110], [140, 220, 205], [150, 240, 230], 57, 5, null), spin: 0 }]; work();
  }
  function fall(w = 1) { const a = 0.32 + Math.random() * 0.4, s = 620 + Math.random() * 640, left = Math.random() < 0.3; falls.push({ x: (left ? 0.5 + Math.random() * 0.5 : Math.random() * 0.7) * W, y: Math.random() * H * 0.42, vx: Math.cos(a) * s * (left ? -1 : 1), vy: Math.sin(a) * s, t: 0, life: 0.7 + Math.random() * 0.7, w }); }

  function paint(dt: number) {
    const L = lit(); c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, W, H); c.lineCap = "round";
    if (L) {
      c.fillStyle = "#fff"; motes.forEach((m) => { const a = 0.25 + 0.45 * (Math.sin(T * 0.9 + m[3]) * 0.5 + 0.5), x = ((m[0] * W + Math.sin(T * 0.23 + m[3]) * 40 - px * 26 * m[2]) % W + W) % W, v = ((m[1] * (H + 60) - T * 9 * m[2] - y * m[2] * 0.22) % (H + 60) + H + 60) % (H + 60) - 30; c.globalAlpha = a * 0.5; c.beginPath(); c.arc(x, v, m[4], 0, TAU); c.fill(); c.globalAlpha = a; c.beginPath(); c.arc(x, v, m[4] * 0.42, 0, TAU); c.fill(); }); c.globalAlpha = 1; return;
    }
    if (!small.matches || W > 700) far.forEach((f) => { const k = clamp(W / 1440, 0.55, 1.3), v = H * 0.36 + (f.at * long - y) * f.z, s = f.size * k; if (v < -s || v > H + s) return; c.globalAlpha = 0.72; c.drawImage(f.pic, f.x * W - s / 2 - px * 30 * f.z * 6, v - s / 2 - py * 20 * f.z * 6, s, s); });
    const cx = W / 2, cy = H / 2, sp = clamp(speed * 0.035, -70, 70);
    stars.forEach((s) => {
      const h = H + 40, x = ((s.x * (W + 40) - px * 34 * s.z + T * s.z * 1.6) % (W + 40) + W + 40) % (W + 40) - 20, v = ((s.y * h - y * s.z * 0.3) % h + h) % h - 20, tw = 0.62 + 0.38 * Math.sin(T * s.s + s.t), a = clamp((0.2 + s.z * 0.62) * tw, 0, 1);
      if (warp > 0.02 || Math.abs(sp * s.z) > 1.2) { /* going fast: a star is a line, along the way you go */
        const ex = (x - cx) * warp * 0.5 * s.z, ey = (v - cy) * warp * 0.5 * s.z + sp * s.z; c.globalAlpha = Math.min(0.8, a * (1 + warp * 0.6)); c.strokeStyle = s.c; c.lineWidth = s.r * 1.25; c.beginPath(); c.moveTo(x - ex * 0.3, v - ey * 0.3); c.lineTo(x + ex, v + ey); c.stroke(); return;
      }
      if (s.big) { const q = (13 + s.r * 13) * (0.8 + 0.35 * tw); c.globalAlpha = 0.3 + 0.42 * tw; c.drawImage(GLOW[Math.floor(s.t) % 3], x - q / 2, v - q / 2, q, q); return; }
      c.globalAlpha = a; c.fillStyle = s.c; if (s.r < 0.95) c.fillRect(x - s.r, v - s.r, s.r * 2, s.r * 2); else { c.beginPath(); c.arc(x, v, s.r, 0, TAU); c.fill(); }
    });
    falls = falls.filter((f) => f.t < f.life); falls.forEach((f) => {
      f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; const k = f.t / f.life, a = Math.sin(Math.min(1, k * 1.15) * Math.PI), q = 0.2 * f.w, g = c.createLinearGradient(f.x, f.y, f.x - f.vx * q, f.y - f.vy * q); g.addColorStop(0, "rgba(255,255,255," + Math.max(0, a) + ")"); g.addColorStop(0.3, "rgba(150,205,255," + Math.max(0, a) * 0.5 + ")"); g.addColorStop(1, "rgba(120,180,255,0)");
      c.globalAlpha = 1; c.strokeStyle = g; c.lineWidth = 2.1 * f.w; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x - f.vx * q, f.y - f.vy * q); c.stroke(); c.globalAlpha = Math.max(0, a); c.drawImage(GLOW[0], f.x - 11 * f.w, f.y - 11 * f.w, 22 * f.w, 22 * f.w);
    }); c.globalAlpha = 1;
  }
  function slide() { const k = clamp(y / long, 0, 1); gas.style.transform = "translate3d(" + (-px * 10).toFixed(1) + "px," + (-k * 75).toFixed(3) + "%,0)"; wisp.style.transform = "translate3d(" + (-px * 22).toFixed(1) + "px," + (-k * 83).toFixed(3) + "%,0)"; }
  function frame(now: number) {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000 || 0.016), was = y; last = now; T += dt; y = scrollY; speed += ((y - was) / dt * 0.06 - speed) * Math.min(1, dt * 9); if (Math.abs(speed) < 0.5) speed = 0;
    warp += (want - warp) * Math.min(1, dt * 5); px += (mx - px) * 0.05; py += (my - py) * 0.05; next -= dt; if (next < 0) { next = 2.4 + Math.random() * 4.5; if (!lit()) { fall(); if (Math.random() < 0.18) for (let i = 1; i < 4; i++) setTimeout(fall, i * 170, 0.7); } }
    slide(); paint(dt);
  }
  function run() { cancelAnimationFrame(raf); raf = 0; host.style.visibility = covered ? "hidden" : ""; if (covered || document.hidden) return; if (calm.matches) { y = scrollY; T = 3; slide(); paint(0); } else { last = performance.now(); raf = requestAnimationFrame(frame); } }

  size(); if (!small.matches) heavens(); gasRows(gas, 2.3, 3.1, 0.62); gasRows(wisp, 9.1, 4.6, 0.36); jobs.push(run); work(); run();
  let rw = 0; addEventListener("resize", () => { if (rw === innerWidth + innerHeight) return; rw = innerWidth + innerHeight; size(); run(); }); new ResizeObserver(() => { long = Math.max(1, root.scrollHeight - H); }).observe(document.body);
  if (calm.matches) addEventListener("scroll", () => { y = scrollY; slide(); paint(0); }, { passive: true });
  if (matchMedia("(hover:hover)").matches) addEventListener("pointermove", (e) => { mx = e.clientX / W * 2 - 1; my = e.clientY / H * 2 - 1; }, { passive: true });
  document.addEventListener("visibilitychange", run); calm.addEventListener("change", run); new MutationObserver(() => { if (calm.matches) paint(0); }).observe(root, { attributeFilter: ["data-theme"] });
  window.LandSpace = { warp(k) { want = calm.matches ? 0 : clamp(k, 0, 1); }, cover(v) { if (v !== covered) { covered = v; run(); } }, fall() { if (!calm.matches && !lit()) fall(1.4); } };
})();
