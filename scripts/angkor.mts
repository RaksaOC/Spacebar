/* Draws the temple of the Angkor theme: src/frontend/shared/styles/angkor-*.svg. Run it after changing something here: node scripts/angkor.mts
   Everything is seen from the west, the front: five lotus-bud towers, three rings of galleries that rise towards the middle, gate houses, stairs, and sugar palms.
   A shape goes into one of five tones, and each part of the temple is one path per tone, so the file stays small. */
import { writeFileSync } from "node:fs";
import path from "node:path";

type Tone = "back" | "stone" | "lit" | "carved" | "door";
/** From the back to the front: what a later tone covers. */
const ORDER: Tone[] = ["back", "stone", "lit", "carved", "door"];
const W = 1200, H = 236, n = (v: number): string => String(+v.toFixed(1));

class Part {
  d: Record<Tone, string> = { back: "", stone: "", lit: "", carved: "", door: "" };
  box(t: Tone, x: number, y: number, w: number, h: number): void { this.d[t] += `M${n(x)} ${n(y)}h${n(w)}v${n(h)}h${n(-w)}z`; }
  /** Both sides of the middle at once: from the middle out to half. */
  mid(t: Tone, x: number, y: number, half: number, h: number): void { this.box(t, x - half, y, half * 2, h); }
  /** Always drawn the same way round: two shapes that turn against each other would cut a hole where they overlap. */
  shape(t: Tone, ...p: [number, number][]): void { if (p.reduce((a, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return a + x * v - u * y; }, 0) < 0) p.reverse(); this.d[t] += `M${p.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}z`; }
  /** A leaf of stone standing on its foot, as on every edge of the towers. */
  leaf(t: Tone, x: number, y: number, w: number, h: number, lean = 0): void { this.d[t] += `M${n(x - w / 2)} ${n(y)}Q${n(x - w * 0.62)} ${n(y - h * 0.55)} ${n(x + lean)} ${n(y - h)}Q${n(x + w * 0.62)} ${n(y - h * 0.55)} ${n(x + w / 2)} ${n(y)}z`; }
  /** A gable: flames along both edges, a carved field, and the ends turned up like the heads of a naga. */
  gable(x: number, y: number, w: number, h: number): void {
    this.d.stone += `M${n(x - w / 2 - 2)} ${n(y)}Q${n(x - w * 0.34)} ${n(y - h * 0.3)} ${n(x - w * 0.2)} ${n(y - h * 0.62)}Q${n(x - w * 0.1)} ${n(y - h * 0.8)} ${n(x)} ${n(y - h * 1.12)}Q${n(x + w * 0.1)} ${n(y - h * 0.8)} ${n(x + w * 0.2)} ${n(y - h * 0.62)}Q${n(x + w * 0.34)} ${n(y - h * 0.3)} ${n(x + w / 2 + 2)} ${n(y)}z`;
    this.d.lit += `M${n(x - w * 0.36)} ${n(y - 1)}Q${n(x - w * 0.22)} ${n(y - h * 0.34)} ${n(x)} ${n(y - h * 0.86)}Q${n(x + w * 0.22)} ${n(y - h * 0.34)} ${n(x + w * 0.36)} ${n(y - 1)}z`;
    this.d.carved += `M${n(x - w * 0.24)} ${n(y - 1)}Q${n(x - w * 0.14)} ${n(y - h * 0.3)} ${n(x)} ${n(y - h * 0.64)}Q${n(x + w * 0.14)} ${n(y - h * 0.3)} ${n(x + w * 0.24)} ${n(y - 1)}z`;
    for (const s of [-1, 1]) { this.leaf("stone", x + s * (w / 2 + 0.6), y, 3.2, h * 0.42, s * 1.4); this.leaf("stone", x + s * w * 0.32, y - h * 0.3, 2.6, h * 0.3, s * 1.2); this.leaf("stone", x + s * w * 0.18, y - h * 0.62, 2.2, h * 0.24, s * 0.9); }
    this.leaf("lit", x, y - 1, w * 0.12, h * 0.36);
  }
  /** A run of gallery: a ribbed vault with a crest, a lower half vault, columns with the dark behind them, and a moulded foot. y is its foot. */
  gallery(x0: number, x1: number, y: number, k: number, step: number): void {
    const w = x1 - x0, foot = 5 * k, col = 9 * k, eave = 2.4 * k, half = 4.6 * k, roof = 8 * k; let at = y - foot;
    this.box("stone", x0 - 2, y - foot, w + 4, foot); this.box("lit", x0 - 2, y - foot, w + 4, 1); this.box("carved", x0 - 1, y - foot * 0.55, w + 2, 0.9);
    this.box("stone", x0, at - col, w, col); const count = Math.max(1, Math.round(w / step)), gap = w / count;
    for (let i = 0; i < count; i++) { const x = x0 + gap * i; this.box("carved", x + gap * 0.26, at - col + 1.2, gap * 0.62, col - 1.2); this.box("lit", x + gap * 0.02, at - col + 0.6, gap * 0.1, col - 0.6); }
    at -= col; this.box("lit", x0 - 1.4, at - eave, w + 2.8, eave * 0.5); this.box("stone", x0 - 1.4, at - eave * 0.5, w + 2.8, eave * 0.5); at -= eave;
    this.shape("stone", [x0 - 1, at], [x1 + 1, at], [x1 - 1, at - half], [x0 + 1, at - half]); for (let x = x0 + 2; x < x1 - 1; x += step * 0.5) this.box("carved", x, at - half + 0.5, 0.55, half - 0.8);
    at -= half; this.box("lit", x0, at - 0.9, w, 0.9); at -= 0.9;
    this.d.stone += `M${n(x0)} ${n(at)}Q${n(x0)} ${n(at - roof)} ${n(x0 + 4)} ${n(at - roof)}H${n(x1 - 4)}Q${n(x1)} ${n(at - roof)} ${n(x1)} ${n(at)}z`; for (let x = x0 + 3; x < x1 - 2; x += step * 0.5) this.box("carved", x, at - roof + 1.2, 0.55, roof - 1.8);
    at -= roof; this.box("lit", x0 + 3, at, w - 6, 0.8); for (let x = x0 + 5; x < x1 - 3; x += step * 0.62) this.leaf("stone", x, at + 0.2, step * 0.36, 2.6 * k);
  }
  /** Steep stairs with a wall on both sides, and a lion on each. */
  stairs(x: number, y: number, h: number, top: number, bottom: number): void {
    this.shape("lit", [x - top, y - h], [x + top, y - h], [x + bottom, y], [x - bottom, y]); const steps = Math.round(h / 2.3);
    for (let i = 1; i < steps; i++) { const a = i / steps, half = top + (bottom - top) * a; this.box("carved", x - half, y - h + h * a, half * 2, 0.8); }
    for (const s of [-1, 1]) { this.shape("stone", [x + s * top, y - h], [x + s * (top + 3), y - h], [x + s * (bottom + 4), y], [x + s * bottom, y]); this.lion(x + s * (bottom + 4.5), y, s); }
  }
  /** On their own, over the rest: a lion that looks left turns the other way round. */
  lions = "";
  lion(x: number, y: number, s: number): void { this.lions += `M${n(x - 2.6)} ${n(y - 2)}h5.2v2h-5.2z`; this.lions += `M${n(x - s * 2.2)} ${n(y - 2)}L${n(x - s * 1.8)} ${n(y - 6)}Q${n(x)} ${n(y - 7)} ${n(x + s * 0.4)} ${n(y - 9.4)}Q${n(x + s * 1.6)} ${n(y - 10.8)} ${n(x + s * 2.6)} ${n(y - 9)}L${n(x + s * 2.2)} ${n(y - 7)}L${n(x + s * 2)} ${n(y - 2)}z`; }
  svg(): string { return ORDER.filter((t) => this.d[t]).map((t) => `<path class="${t}" d="${this.d[t]}"/>`).join("") + (this.lions && `<path class="lit" d="${this.lions}"/>`); }
}

/** One tower, 100 wide at its porch and about 210 high, with its foot at 0 0: it is used five times. */
function tower(): string {
  const p = new Part(), TIERS = 9, foot = -62;
  /* the room at its foot: a porch on each side, and the door under two gables */
  p.mid("stone", 0, -8, 50, 8); p.mid("lit", 0, -8, 50, 1.4); p.mid("carved", 0, -4.2, 49, 1.2); p.mid("stone", 0, -13, 46, 5); p.mid("lit", 0, -13, 46, 1.1);
  for (const s of [-1, 1]) { p.box("back", s > 0 ? 28 : -46, -40, 18, 27); p.box("stone", s > 0 ? 28 : -42, -44, 14, 31); p.box("carved", s > 0 ? 32 : -39, -36, 7, 23); p.box("door", s > 0 ? 33.4 : -37.6, -33, 4.2, 20); for (const x of [30, 40]) p.box("lit", s * x - 0.7, -38, 1.4, 25); p.gable(s * 35, -43, 20, 15); }
  p.mid("back", 0, foot, 31, 50); p.mid("stone", 0, foot, 27, 50); for (const x of [16, 20.5, 25]) for (const s of [-1, 1]) p.box("lit", s * x - 0.8, foot + 6, 1.6, 43);
  p.mid("stone", 0, -48, 14, 35); p.mid("carved", 0, -40, 8.4, 27); p.mid("door", 0, -36, 5.4, 23); for (const s of [-1, 1]) { p.box("lit", s * 11 - 1.1, -42, 2.2, 29); p.box("lit", s * 6.8 - 0.5, -38, 1, 25); } p.mid("lit", 0, -41.4, 12.5, 1.6);
  p.gable(0, -46, 38, 27); p.gable(0, -41.5, 27, 17);
  /* the tiers: each a smaller copy of the one below, set back at the corners, with a leaf on every corner */
  let y = foot; const half = (a: number): number => 33 * (1 - 0.8 * Math.pow(a, 1.85));
  for (let k = 0; k < TIERS; k++) {
    const a = k / TIERS, w = half(a), next = half((k + 1) / TIERS), h = 15.6 - k * 0.92;
    p.mid("back", 0, y - 3.4, w + 1.6, 3.4); p.mid("stone", 0, y - 3.4, w * 0.86, 3.4); p.mid("lit", 0, y - 3.6, w + 2, 1); p.mid("carved", 0, y - 1.3, w * 0.98, 0.8); /* the ledge */
    p.mid("back", 0, y - h, next + 0.6, h - 3.2); p.mid("stone", 0, y - h, next * 0.8, h - 3.2); p.mid("lit", 0, y - h, next * 0.4, h - 3.2); /* the wall, in three steps towards the front */
    const leaves = k < 3 ? [1, 0.8, 0.6, 0.42] : k < 6 ? [1, 0.74, 0.46] : [1, 0.58];
    leaves.forEach((q, i) => { for (const s of [-1, 1]) { const x = s * w * q, tall = h * (0.98 - i * 0.05), wide = w * (k < 6 ? 0.2 : 0.34); p.leaf(i ? "stone" : "back", x, y - 3.2, wide, tall, -s * w * 0.05); p.leaf(i ? "carved" : "stone", x, y - 3.6, wide * 0.42, tall * 0.6, -s * w * 0.03); } });
    p.leaf("stone", 0, y - 3.2, w * 0.44, h * 1.12); p.leaf("lit", 0, y - 3.2, w * 0.32, h * 0.86); p.leaf("carved", 0, y - 3.4, w * 0.17, h * 0.56); /* a niche in the middle */
    y -= h;
  }
  /* the crown: two rings of lotus petals, the bud and its point */
  for (const [w, h] of [[8.4, 6.4], [6.4, 5.4]]) { p.mid("stone", 0, y - 2, w, 2); p.mid("lit", 0, y - 2, w + 0.8, 0.8); for (const q of [-0.8, -0.4, 0, 0.4, 0.8]) { p.leaf("stone", q * w, y - 1.6, w * 0.56, h, q * 1.2); p.leaf("lit", q * w, y - 1.6, w * 0.24, h * 0.66, q * 0.8); } y -= h - 0.8; }
  p.leaf("stone", 0, y + 1, 7.4, 10); p.leaf("lit", 0, y + 0.6, 3, 7); p.leaf("stone", 0, y - 6, 2.6, 13); p.mid("lit", 0, y - 8, 1.9, 0.9);
  return p.svg();
}

/** A gate house: a small roof that steps up twice, gables, and its door. */
function gate(x: number, y: number, k: number): Part {
  const p = new Part(), m = (t: Tone, dy: number, half: number, h: number): void => p.mid(t, x, y - dy * k, half * k, h * k);
  m("stone", 6, 34, 6); m("lit", 6, 34, 1); m("stone", 30, 28, 24); for (const s of [-1, 1]) for (const q of [13, 18, 23]) { p.box("carved", x + s * q * k - 1.4 * k, y - 25 * k, 2.8 * k, 18 * k); p.box("lit", x + s * (q + 2.5) * k - 0.4 * k, y - 26 * k, 0.8 * k, 19 * k); }
  m("lit", 32, 30, 1.6); m("stone", 42, 23, 11); m("lit", 43, 24, 1.2); m("stone", 53, 15, 11); m("lit", 54, 16, 1.2); for (const [dy, half] of [[32, 28], [43, 22], [54, 13]]) for (let q = -half; q <= half + 0.1; q += half / 3) p.leaf("stone", x + q * k, y - dy * k, 5 * k, 6.5 * k);
  p.leaf("stone", x, y - 54 * k, 17 * k, 21 * k); p.leaf("lit", x, y - 55 * k, 8 * k, 14 * k); p.leaf("stone", x, y - 70 * k, 3 * k, 11 * k);
  m("stone", 29, 10, 25); m("carved", 24, 6, 18); m("door", 22, 4, 16); for (const s of [-1, 1]) p.box("lit", x + s * 8 * k - 0.8 * k, y - 26 * k, 1.6 * k, 20 * k); p.gable(x, y - 27 * k, 30 * k, 20 * k); return p;
}

/** A sugar palm: a bare, slightly bent trunk with the round head of fan leaves they have around Angkor. */
function palm(x: number, y: number, h: number, bend: number, seed: number): string {
  const tx = x + bend, ty = y - h, r = 13 + h * 0.05; let leaves = "", light = "";
  for (let i = 0; i < 15; i++) {
    const a = -Math.PI / 2 + (i - 7) * 0.4 + Math.sin(seed + i * 2.3) * 0.08, l = r * (0.86 + 0.16 * Math.sin(seed * 3 + i * 1.7)), cx = tx + Math.cos(a) * l * 0.34, cy = ty + Math.sin(a) * l * 0.34; /* a stalk, and a fan of points at its end */
    leaves += `M${n(tx)} ${n(ty)}L${n(cx)} ${n(cy)}`; for (let j = -4; j <= 4; j++) { const b = a + j * 0.19, q = l * (0.8 - Math.abs(j) * 0.055); leaves += `M${n(cx)} ${n(cy)}L${n(cx + Math.cos(b) * q)} ${n(cy + Math.sin(b) * q)}`; } if (i % 3 === 0) light += `M${n(tx)} ${n(ty)}L${n(cx)} ${n(cy)}`;
  }
  return `<path class="trunk" d="M${n(x - 1.8)} ${n(y)}Q${n(x + bend * 0.2 - 1)} ${n(y - h * 0.5)} ${n(tx - 1)} ${n(ty)}h2Q${n(x + bend * 0.2 + 1.4)} ${n(y - h * 0.5)} ${n(x + 1.8)} ${n(y)}z"/><path class="leaf" d="${leaves}"/><path class="stalk" d="${light}"/>`;
}

/** The trees behind: crowns of every size, each a few round clumps. */
function trees(y: number, from: number, to: number, high: number, seed: number): string {
  const rnd = (i: number): number => { const v = Math.sin(seed * 91.7 + i * 47.3) * 43758.5; return v - Math.floor(v); }; let d = `M${n(from)} ${H}V${n(y)}`, x = from, i = 0, at = 0;
  while (x < to) { const swell = 0.5 + 0.5 * Math.sin(x * 0.045 + seed) * Math.sin(x * 0.017 + seed * 2), w = 6 + 9 * rnd(i), next = -high * (0.25 + 0.75 * swell) * (0.7 + 0.3 * rnd(i + 0.5)), rise = next - at; d += `c${n(-w * 0.18)} ${n(rise - 5 - w * 0.28)} ${n(w * 1.12)} ${n(rise - 6 - w * 0.28)} ${n(w)} ${n(rise)}`; at = next; x += w; i++; }
  return `<path class="trees" d="${d}V${H}z"/>`;
}

function temple(): string {
  const put = (x: number, y: number, k: number): string => `<use href="#t" transform="translate(${x} ${y}) scale(${k})"/>`, out: string[] = [], add = (f: (p: Part) => void): void => { const p = new Part(); f(p); out.push(p.svg()); };
  const both = (f: (s: number) => void): void => { f(-1); f(1); }, c = W / 2;
  out.push(trees(206, -4, 330, 26, 1), trees(206, 880, 1204, 26, 4));
  /* the top ring: the great tower, and one at each corner */
  out.push(put(c, 128, 0.6));
  add((p) => { both((s) => p.gallery(s < 0 ? c - 118 : c + 16, s < 0 ? c - 16 : c + 118, 142, 0.72, 5.4)); p.mid("stone", c, 142, 128, 22); p.mid("lit", c, 142, 130, 1.2); for (const y of [147, 151, 156, 160]) p.mid(y % 2 ? "carved" : "lit", c, y, 128, 0.9); both((s) => p.stairs(c + s * 62, 164, 22, 5, 9)); });
  both((s) => out.push(put(c + s * 118, 146, 0.46))); add((p) => p.stairs(c, 164, 34, 7, 14));
  /* the second ring, lower and wider */
  add((p) => { both((s) => p.gallery(s < 0 ? c - 236 : c + 18, s < 0 ? c - 18 : c + 236, 188, 0.92, 6.4)); p.mid("stone", c, 188, 250, 12); p.mid("lit", c, 188, 252, 1.1); p.mid("carved", c, 193, 250, 0.9); p.mid("lit", c, 196, 250, 0.8); });
  both((s) => out.push(put(c + s * 236, 190, 0.4))); out.push(gate(c, 190, 0.92).svg()); both((s) => out.push(gate(c + s * 142, 190, 0.6).svg()));
  /* the outer ring, with the long wall of carvings, its corner houses, and the way in */
  add((p) => { both((s) => p.gallery(s < 0 ? c - 412 : c + 18, s < 0 ? c - 18 : c + 412, 217, 1, 7.4)); p.mid("stone", c, 217, 424, 20); p.mid("lit", c, 217, 426, 1.2); p.mid("carved", c, 222, 424, 1); p.mid("lit", c, 226, 424, 0.8); });
  both((s) => { out.push(gate(c + s * 412, 218, 0.78).svg(), gate(c + s * 300, 218, 0.62).svg()); }); out.push(gate(c, 218, 0.84).svg()); add((p) => { p.stairs(c, 236, 18, 13, 24); both((s) => p.stairs(c + s * 300, 236, 18, 6, 10)); });
  /* in front: the palms */
  for (const [x, y, h, b, s] of [[34, 238, 92, 8, 1], [84, 238, 128, -9, 2], [128, 238, 78, 7, 3], [1070, 238, 84, -7, 4], [1118, 238, 134, 10, 5], [1168, 238, 96, -6, 6]]) out.push(palm(x, y, h, b, s));
  out.push(trees(231, -4, 150, 12, 7), trees(231, 1056, 1204, 12, 9)); return out.join("");
}

/** The tones by day and at night, and how strong the temple is: on the home screen, and behind notes and lessons, where people read over it. */
const LOOKS: Record<string, { tones: Record<string, string>; home: number; page: number; door: string }> = {
  light: { tones: { back: "#b58a62", stone: "#cda57b", lit: "#f1d6af", carved: "#946540", door: "#7a4c2c", trees: "#c2a77f", trunk: "#a47c56", leaf: "#a98a5e", stalk: "#c9a878" }, home: 0.5, page: 0.24, door: "#8a5c38" },
  dark: { tones: { back: "#1f1420", stone: "#2f1f2b", lit: "#5d3b3c", carved: "#120b14", door: "#e79a45", trees: "#150d18", trunk: "#120b15", leaf: "#130c17", stalk: "#33212b" }, home: 0.92, page: 0.5, door: "#8f5d3a" },
};
const body = temple(), one = tower();
for (const [name, look] of Object.entries(LOOKS)) for (const where of ["home", "page"] as const) {
  const tones = where === "page" ? { ...look.tones, door: look.door } : look.tones; /* a lamp in a doorway would shine through the words */
  const css = Object.entries(tones).map(([t, c]) => (t === "leaf" || t === "stalk" ? `.${t}{fill:none;stroke:${c};stroke-width:${t === "leaf" ? 1.3 : 0.8};stroke-linecap:round}` : `.${t}{fill:${c}}`)).join("");
  const fade = `<linearGradient id="f"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".1" stop-color="#fff"/><stop offset=".9" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><path fill="url(#f)" d="M0 0h${W}v${H}H0z"/></mask>`; /* on a wide screen the picture ends before the window does */
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><style>${css}</style><defs>${fade}<g id="t">${one}</g></defs><g mask="url(#m)" opacity="${look[where]}">${body}</g></svg>\n`, file = `angkor-${name}${where === "page" ? "-page" : ""}.svg`;
  writeFileSync(path.join(import.meta.dirname, "..", "src", "frontend", "shared", "styles", file), svg); console.log(`${file}: ${Math.round(svg.length / 1024)} KB`);
}
