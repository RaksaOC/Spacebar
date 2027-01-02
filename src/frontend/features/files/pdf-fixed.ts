import { lineFor } from "./pdf-ink.js";
import type { Run, LL } from "./pdf-tools.js";
import type { Ink } from "./pdf-look.js";
import { natural, letters } from "./pdf-look.js";
import { netIn, whole } from "./pdf-grid.js";
import { awake } from "./pdf-core.js";

export interface Area { x: number; y: number; w: number; h: number }
export interface Fixed { /** a page without any text */ mute?: boolean; src: string; w: number; h: number; boxes: (Area & { al: string; runs: Run[]; grid?: Grid; /** the line height of a box with several lines */ lh?: number })[] }
interface Cell { al: string; from: number; to: number; runs: Run[]; wide?: number; /** 0: goes on from the row above */ high?: number; lines?: { gap: number; h: number; from: number; runs: Run[] }[] }
interface Grid { X: number[]; line: number; rows: { h: number; cells: Cell[] }[] }
interface Piece { a: number; b: number; y: number; z: number; n: number; num: boolean; words: number }
/** the sign or the number in front of a list item, with nothing else on its line yet */
export const MARK = /^\s*(?:[\u2022\u25cf\u25aa\u25e6\u2023\u25a0\u25cb\u2219\u00b7\u2756\u27a2\u2713\uf0b7\uf0a7\uf0d8\uf0fc\uf076\uf06c\uf06e-]|\(?[\d\u17e0-\u17e9]{1,3}[.)])[\s\u200b]*$/;
const near = (a: Area, b: Area, d: number) => a.x < b.x + b.w + d && b.x < a.x + a.w + d && a.y < b.y + b.h + d && b.y < a.y + a.h + d;
export const inside = (F: Area[] | undefined, x: number, y: number) => !!F && F.some((f) => x > f.x - 1 && x < f.x + f.w + 1 && y > f.y - 1 && y < f.y + f.h + 3);

/** the pictures and drawings of a page, each as one area, and whether a picture fills the page behind the text */
function charts(bars: Ink["bars"], art: Area[], page: number) {
  const O: Area[] = [], fits = (a: number, b: number) => Math.abs(a - b) < 1; let left = bars.slice(0, 3000);
  while (left.length > 2) {
    const a = left[0], same = left.filter((b) => b.c === a.c), row = same.filter((b) => fits(b.x, a.x) && fits(b.h, a.h)), col = same.filter((b) => fits(b.y + b.h, a.y + a.h) && fits(b.w, a.w)), up = col.length > row.length, at = (b: Area) => (up ? b.x : b.y), all = (up ? col : row).sort((p, q) => at(p) - at(q)), wide = up ? a.w : a.h; left = left.filter((b) => b !== a && !all.includes(b));
    const step = all.slice(1).map((b, i) => at(b) - at(all[i])), mid = [...step].sort((p, q) => p - q)[step.length >> 1], sets: Area[][] = [[]]; all.forEach((b, i) => { if (i && step[i - 1] > mid * 3.5) sets.push([]); sets[sets.length - 1].push(b); });
    for (const S of sets) {
      const long = S.map((b) => (up ? b.h : b.w)).sort((p, q) => p - q); if (S.length < 3 || wide < 2.5 || long[long.length - 1] < 25 || long[long.length - 1] < long[0] * 1.3 || S.some((b, i) => i && at(b) - at(S[i - 1]) < wide + 1)) continue;
      const x = Math.min(...S.map((b) => b.x)), y = Math.min(...S.map((b) => b.y)), x2 = Math.max(...S.map((b) => b.x + b.w)), y2 = Math.max(...S.map((b) => b.y + b.h)), F = art.filter((f) => f.x < x - 8 && f.y < y - 3 && f.x + f.w > x2 + 3 && f.y + f.h > y2 + 3 && f.w * f.h < page * .7).sort((p, q) => p.w * p.h - q.w * q.h)[0]; if (F && !O.some((o) => o.x === F.x && o.y === F.y)) O.push({ x: F.x, y: F.y, w: F.w, h: F.h });
    }
  }
  return O;
}
export function artIn(ink: Ink, w: number, h: number, L: LL[]): { back: boolean; /** photos and the words around them touch: the page keeps its places */ mixed?: boolean; figs: (Area & { img: boolean })[] } {
  const letter = (a: Area & { k: string }) => a.k === "fancy" && L.some((l) => a.h < l.z * 1.4 && a.w < l.z * 1.6 && a.x > l.x - 2 && a.x + a.w < l.x2 + 2 && a.y > l.y - l.z * 1.1 && a.y + a.h < l.y + l.z * .4);
  const on = ink.art.map((a) => { const x = Math.max(0, a.x), y = Math.max(0, a.y); return { ...a, x, y, w: Math.min(w, a.x + a.w) - x, h: Math.min(h, a.y + a.h) - y }; }).filter((a) => a.w > .1 && a.h > .1 && !letter(a)), big = (a: Area) => a.w * a.h > w * h * .5;
  const bare = (g: Area) => g.w > 20 && g.h > 14 && !L.some((l) => l.r.some((r) => r.s.trim() && inside([g], r.x + r.w / 2, r.y - r.z * .3)));
  type G = Area & { n: number; img: boolean }; const join = (L: G[], d: number) => { for (let more = true; more;) { more = false; const O: G[] = []; for (const a of L) { const g = O.find((q) => near(q, a, d)); if (!g) { O.push({ ...a }); continue; } const x = Math.min(g.x, a.x), y = Math.min(g.y, a.y); g.w = Math.max(g.x + g.w, a.x + a.w) - x; g.h = Math.max(g.y + g.h, a.y + a.h) - y; g.x = x; g.y = y; g.n += a.n; g.img ||= a.img; more = true; } L = O; } return L; };
  let G = join(on.filter((a) => a.k !== "plain" && !big(a)).map((a) => ({ x: a.x, y: a.y, w: a.w, h: a.h, n: 1, img: a.k === "img" })), 8).filter((g) => (g.img ? g.w > 8 && g.h > 8 : (g.n > 3 && g.w > 30 && g.h > 30) || bare(g)));
  G.push(...join(on.filter((a) => a.k !== "img" && !big(a)).map((a) => ({ x: a.x, y: a.y, w: a.w, h: a.h, n: a.k === "fancy" ? 1 : 0, img: false })), 4).filter((g) => g.n > 2 && g.w > 60 && g.h > 60).map((g) => ({ ...g, n: Math.max(4, g.n) })));
  const rest = on.filter((a) => a.k === "plain" && !big(a)); for (let n = 0; n < 6; n++) { let grew = false; for (const g of G) if (g.n > 3) for (const a of rest) { if (!near(g, a, 3)) continue; const x = Math.min(g.x, a.x), y = Math.min(g.y, a.y), x2 = Math.max(g.x + g.w, a.x + a.w), y2 = Math.max(g.y + g.h, a.y + a.h); if (x < g.x - .5 || y < g.y - .5 || x2 > g.x + g.w + .5 || y2 > g.y + g.h + .5) { Object.assign(g, { x, y, w: x2 - x, h: y2 - y }); grew = true; } } if (!grew) break; }
  for (const g of G) if (!g.img && g.w > 30 && Math.abs(g.w - g.h) < g.w * .25) { const F = on.filter((f) => f.k === "plain" && f.x < g.x - 3 && f.y < g.y - 3 && f.x + f.w > g.x + g.w + 3 && f.y + f.h > g.y + g.h + 3 && f.w * f.h < w * h * .4).sort((p, q) => p.w * p.h - q.w * q.h)[0]; if (F && L.reduce((n, l) => n + l.r.reduce((m, r) => m + (inside([F], r.x + r.w / 2, r.y - r.z * .3) ? r.s.trim().length : 0), 0), 0) < 90) Object.assign(g, { x: F.x, y: F.y, w: F.w, h: F.h, n: 9 }); }
  /* a tall tab with nothing but the number of a chapter on it */
  for (const a of on) if (a.k === "fancy" && a.w > 20 && a.w < 90 && a.h > a.w * 1.3 && a.h < 200) { const g = { x: a.x, y: a.y, w: a.w, h: a.h, n: 9, img: false }; for (let n = 0; n < 4; n++) for (const q of rest) if (q.w > a.w * .5 && q.w < a.w * 1.3 && q.h > 8 && q.h < 200 && near(g, q, 1)) { const x = Math.min(g.x, q.x), y = Math.min(g.y, q.y); g.w = Math.max(g.x + g.w, q.x + q.w) - x; g.h = Math.max(g.y + g.h, q.y + q.h) - y; g.x = x; g.y = y; } const on1 = L.flatMap((l) => l.r).filter((r) => r.s.trim() && r.x + r.w > g.x && r.x < g.x + g.w && r.y > g.y && r.y - r.z * .7 < g.y + g.h); if (on1.length && g.h > g.w * 1.5 && g.h < 260 && /^[\d\u17e0-\u17e9]{1,2}$/.test(on1.map((r) => r.s.trim()).join("")) && on1.every((r) => inside([g], r.x + r.w / 2, r.y - r.z * .3))) G.push(g); }
  for (const g of charts(ink.bars, on, w * h)) G.push({ ...g, n: 9, img: false });
  /* a frame drawn round a picture comes along with it */ for (const g of G) if (g.img) { const F = on.filter((f) => f.k === "plain" && f.c && !/^#f{6}$/i.test(f.c) && f.x < g.x + 1 && f.y < g.y + 1 && f.x + f.w > g.x + g.w - 1 && f.y + f.h > g.y + g.h - 1 && f.w - g.w < 64 && f.h - g.h < 64 && f.w > 40 && f.h > 40).sort((p, q) => p.w * p.h - q.w * q.h)[0]; if (!F || big(F) || L.some((l) => l.r.some((r) => r.s.trim() && inside([F], r.x + r.w / 2, r.y - r.z * .3) && !inside([g], r.x + r.w / 2, r.y - r.z * .3))) || on.some((a) => a !== F && a.k === "plain" && a.c && near(F, a, 1) && (a.x < F.x - 3 || a.y < F.y - 3 || a.x + a.w > F.x + F.w + 3 || a.y + a.h > F.y + F.h + 3))) continue; Object.assign(g, { x: F.x - 1, y: F.y - 1, w: F.w + 2, h: F.h + 2 }); }
  const words = (g: Area) => L.reduce((n, l) => n + l.r.reduce((m, r) => m + (inside([g], r.x + r.w / 2, r.y - r.z * .3) ? r.s.trim().length : 0), 0), 0);
  G = join(G, 0); return { back: on.some((a) => a.k === "img" && big(a)), mixed: G.some((g) => big(g) && g.img && g.n > 3 && words(g) >= 200), figs: G.flatMap((g) => { if (!big(g)) return [g]; if (!g.img) return g.n > 3 ? [g] : []; if (words(g) < 200) return [g];
    /* a page of words in balloons that touch its photos: only the photos are pictures */ return join(on.filter((a) => a.k === "img" && !big(a) && near(g, a, 0)).map((a) => ({ x: a.x, y: a.y, w: a.w, h: a.h, n: 1, img: true })), 0).filter((q) => q.w > 8 && q.h > 8 && !big(q)); }) };
}
const KHMER = /[\u1780-\u17b3]/g, WRONG = /\u17d2(?![\u1780-\u17b3])|[\u17b6-\u17c5]{2}|(?:^|\s)[\u17b6-\u17d3]/g;
/** letters and signs that never stand inside a Khmer word: where they do, the file names its letters wrongly */
const JUNK = /[\u1780-\u17d3][A-Za-z\u00a1-\u00aa\u00ac-\u00ba\u00bc-\u024f\u2460-\u27bf^{}[\]\\|<>=~_]+(?=[\u1780-\u17d3])/g, junk = (l: LL) => { const n = (l.s!.match(JUNK) || []).length; return n > 1 && n > (l.s!.match(KHMER) || []).length * .03; };
const fontsOf = (l: LL) => new Set(l.r.filter((r) => /[\u1780-\u17ff]/.test(r.s)).map((r) => r.f || ""));
/** the Khmer fonts of a PDF whose letters it names wrongly: Word, InDesign and others write a table that reads as gibberish. Good Khmer has next to no impossible pairs,
    and a letter below in about one of six. A font with only a few words, like a title's, goes with the others */
export function sick(L: LL[]): Set<string> {
  const F: Record<string, { n: number; bad: number; low: number }> = {}; for (const l of L) { const n = (l.s!.match(KHMER) || []).length, bad = (l.s!.match(WRONG) || []).length, low = (l.s!.match(/\u17d2/g) || []).length; for (const f of fontsOf(l)) { const q = (F[f] ||= { n: 0, bad: 0, low: 0 }); q.n += n; q.bad += bad; q.low += low; } }
  const all = Object.keys(F), ill = all.filter((f) => { const q = F[f]; return q.bad > 3 && (q.bad > q.n * .015 || (q.bad > q.n * .004 && q.low < q.n * .09)); }); return new Set(ill.length ? [...ill, ...all.filter((f) => F[f].n < 150)] : []);
}
/** the room between a number and its heading, as wide as it was: one space would pull them together */
export const roomy = (l: LL): LL => { const k = l.r.findIndex((r) => r.s.trim()), q = l.r.slice(k + 1).find((r) => r.s.trim()), p = l.r[k]; if (!p || !q || /^\s/.test(q.s) || !/^\s*([\d\u17e0-\u17e9]{1,2}([.)]|(\.[\d\u17e0-\u17e9]{1,2})+\.?)?|[\u1780-\u17a2][\d\u17e0-\u17e9]{1,2}|\([\d\u17e0-\u17e9]{1,2}\))\s*$/.test(p.s)) return l; const free = q.x - p.x - p.w, one = natural([{ ...q, s: "\u00a0" }]) || q.z * .28; return free > q.z * .7 && free < q.z * 6 ? { ...l, r: l.r.map((r) => (r === q ? { ...r, s: "\u00a0".repeat(Math.max(1, Math.round(free / one) - (r.pre ? 1 : 0))) + r.s } : r)) } : l; };
/** fonts that read wrong in a quarter of their lines or more, also after their letters were put right */
export function shaky(L: LL[]): Set<string> {
  const F: Record<string, { n: number; bad: number }> = {}; for (const l of L) { const wrong = junk(l) || /[\ufffd\ue000-\uf8ff]/.test(told(l)) || (l.s!.match(WRONG) || []).length > 0; for (const f of fontsOf(l)) { const q = (F[f] ||= { n: 0, bad: 0 }); q.n++; if (wrong) q.bad++; } }
  return new Set(Object.keys(F).filter((f) => F[f].bad > 2 && F[f].bad > F[f].n * .25));
}
/** fonts that don't say which letters they draw: their text has codes that no writing has. Nothing of them can be read, also where it looks like plain letters */
export function mute(inks: Ink[]): Set<string> {
  /* one with Khmer letters is judged by how they read, and those put right here are known */ const F: Record<string, { n: number; bad: number; km?: boolean }> = {}; for (const k of inks) for (const e of k.said) { if (!e.f || /wingding|symbol|dingbat|webding|-Kh(Old|Auto)/i.test(e.f)) continue; const q = (F[e.f] ||= { n: 0, bad: 0 }); if (/[\u1780-\u17ff]/.test(e.s)) q.km = true; q.n += e.s.replace(/\s/g, "").length; q.bad += (e.s.match(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f]/g) || []).length; }
  return new Set(Object.keys(F).filter((f) => !F[f].km && F[f].bad > 5 && F[f].bad > F[f].n * .05));
}
/** the lines with words in such a font */
export const muted = (L: LL[], ink: Ink, fonts: Set<string>) => (fonts.size ? L.filter((l) => ink.said.some((e) => !!e.f && fonts.has(e.f) && e.s.trim() && Math.abs(e.y - l.y) < l.z * .4 && e.x < l.x2 && e.x + e.w > l.x)) : []);
/** the lines written in those fonts, and pieces of them whose letters have no name at all; in a file whose Khmer was put right (pdf-khmer.ts) only the lines that still read wrong */
/** a line without the bullets of a font of signs: their codes are private ones, and Word knows them by the font */
const SIGNS = /wingding|webding|^!?symbol/i, told = (l: LL) => l.r.map((r) => (SIGNS.test(r.f || "") ? r.s.replace(/[\ue000-\uf8ff]/g, "") : r.s)).join("");
export const garbled = (L: LL[], ill: Set<string>, mended?: boolean): Set<LL> => beside(L, mended ? L.filter((l) => junk(l) || /[\ufffd\ue000-\uf8ff]/.test(told(l)) || (l.s!.match(WRONG) || []).length > 0) : L.filter((l) => junk(l) || (ill.size > 0 && ([...fontsOf(l)].some((f) => ill.has(f)) || l.r.some((r) => !SIGNS.test(r.f || "") && /[\ufffd\ue000-\uf8ff\u0000-\u0008]/.test(r.s) || (ill.has(r.f || "\0") && /[^\u0000-\u007f\u2010-\u2022\u00a0]/.test(r.s)))))));
/** and the pieces that stand on the same line, close by: half a heading in another font looks broken */
function beside(L: LL[], bad: LL[]): Set<LL> { const O = new Set(bad); for (let more = true; more;) { more = false; for (const l of L) if (!O.has(l) && /[\u1780-\u17ff]/.test(l.s!) && [...O].some((q) => Math.abs(q.y - l.y) < l.z * .3 && Math.abs(q.z - l.z) < l.z * .2 && Math.max(q.x - l.x2, l.x - q.x2) < l.z * 2)) { O.add(l); more = true; } } return O; }
/** whether running text stands side by side, in columns */
function sided(L: LL[], ink: Ink, w: number) {
  const T = L.filter((l) => !l.r.some((r) => r.side)).flatMap((l) => (l.cells && l.cells.length ? l.cells : [{ a: l.x, b: l.x2 }]).map((c) => ({ a: c.a, b: c.b, y: l.y, z: l.z }))), far = T.filter((t) => t.a > w * .35 && t.b - t.a > w * .2), starts = far.map((t) => t.a).filter((a, i, A) => A.findIndex((q) => Math.abs(q - a) < 2) === i);
  return starts.map((a) => far.filter((q) => Math.abs(q.a - a) < 2)).some((G) => { if (G.length < 5) return false; const at = G[0].a, top = Math.min(...G.map((t) => t.y)) - 2, low = Math.max(...G.map((t) => t.y)) + 2, on = T.filter((t) => t.y > top && t.y < low); const own = (t: { a: number }) => /* a list in the right column: the lines around it start a little before it */ t.a > at - 30 && t.a > w * .45 && on.filter((q) => Math.abs(q.a - t.a) < 2).length > 1; if (on.some((t) => t.a < at - 6 && t.b > at + 6 && !own(t)) || /* rules of a table reach the middle; a rule under the heading of one column doesn't */ ink.flat.filter((q) => q.y > top && q.y < low && q.w > 20 && q.x < at - 2.5 && q.x + q.w > at - 9).length > 2) return false; return on.filter((t) => t.b < at - 4 && t.b - t.a > w * .2).reduce((n, t) => n + Math.max(1, t.z / G[0].z), 0) > 4; });
}
/** a page that is designed rather than written: text on a picture, pictures side by side, signatures, unreadable letters */
/** a picture as big as the page, with its title written up the side */
const titled = (L: LL[], figs: { w: number; h: number }[], w: number) => { const side = L.filter((l) => l.r.some((r) => r.side)); return side.length > 0 && L.length - side.length < 3 && figs.some((f) => f.w * f.h > w * w * .3); };
/** boxes with words in them that stand apart, joined by lines that aren't level: an organisation chart */
function charted(L: LL[], ink: Ink, w: number) {
  const O: Area[] = []; for (const a of ink.art) if (a.k !== "img" && a.w > 40 && a.h > 20 && a.w < w * .6 && a.h < 160 && !O.some((q) => Math.abs(q.x - a.x) < 3 && Math.abs(q.y - a.y) < 3 && Math.abs(q.w - a.w) < 4 && Math.abs(q.h - a.h) < 4)) O.push(a);
  const own = O.filter((a) => !O.some((q) => q !== a && near(q, a, 3)) && L.some((l) => l.r.some((r) => r.s.trim() && inside([a], r.x + r.w / 2, r.y - r.z * .3)))); return own.length > 3;
}
function opening(L: LL[], figs: (Area & { img: boolean })[], w: number) {
  return figs.some((f) => f.img && f.w > w * .97 && f.h > 100) && L.some((l) => l.z > 48 && L.filter((q) => q.z < l.z / 3 && q.x > l.x2 - 4 && q.y > l.y - l.z && q.y < l.y + l.z * .3).length > 1);
}
/** a slide: lying, with a big coloured area that runs to the edge of the page */
const slide = (ink: Ink, w: number, h: number) => w > h * 1.15 && ink.fills.some((f) => { const x = Math.max(0, f.x), y = Math.max(0, f.y), x2 = Math.min(w, f.x + f.w), y2 = Math.min(h, f.y + f.h); return (x2 - x) * (y2 - y) > w * h * .06 && [x < 2, y < 2, x2 > w - 2, y2 > h - 2].filter(Boolean).length > 1; });
/** a page of a program for layouts, with pictures or coloured areas on it: its text stands where it was put, not in the order of a letter */
export function laid(ink: Ink, w: number, h: number) {
  const part = (f: Area) => Math.max(0, Math.min(w, f.x + f.w) - Math.max(0, f.x)) * Math.max(0, Math.min(h, f.y + f.h) - Math.max(0, f.y)) / (w * h);
  return ink.fills.some((f) => f.h > 8 && f.w > 8 && !/^#f{6}$/i.test(f.c || "") && part(f) > .002) || ink.art.some((a) => a.k !== "plain" && part(a) > .0005);
}
/** coloured shapes that are no boxes, with pale words on them. A small tag round a number is left out: its colour goes with the number */
export function shapesOf(ink: Ink, L: LL[], w: number, h: number): Area[] {
  const O: Area[] = []; for (const a of ink.art) {
    if (a.k !== "fancy" || a.w < 60 || a.h < 12 || a.w * a.h > w * h * .2 || O.some((o) => near(o, a, 0)) || (ink.figs || []).some((g) => near(g, a, 0)) || !ink.fills.some((f) => Math.abs(f.x - a.x) < 2 && Math.abs(f.y - a.y) < 2 && Math.abs(f.w - a.w) < 3 && Math.abs(f.h - a.h) < 3 && !/^#[d-f].[d-f].[d-f].$/i.test(f.c || ""))) continue;
    const on = L.flatMap((l) => l.r).filter((r) => r.s.trim() && inside([a], r.x + r.w / 2, r.y - r.z * .3)); if (on.length && on.every((r) => /^#[e-f].[e-f].[e-f].$/i.test(r.c || "") && r.x > a.x - 2 && r.x + r.w < a.x + a.w + 4)) O.push({ x: a.x, y: a.y, w: a.w, h: a.h });
  }
  return O;
}
/** a large coloured block with nothing written on it, as on a back cover */
const block = (ink: Ink, w: number, h: number) => ink.art.some((a) => a.k === "plain" && a.w * a.h > w * h * .2 && a.w * a.h < w * h * .95 && !ink.said.some((e) => e.s.trim() && e.x + e.w > a.x && e.x < a.x + a.w && e.y > a.y && e.y - e.z * .5 < a.y + a.h));
/** a drawing with sentences in it, as a dashed box with a small sign at its corner: as a picture its text couldn't be changed or found */
const worded = (L: LL[], figs: Area[]) => figs.some((g) => L.filter((l) => l.s!.trim().length > 14 && l.x2 - l.x > g.w * .4 && !l.r.some((r) => r.side) && inside([g], (l.x + l.x2) / 2, l.y - l.z * .3)).length > 1);
/** two lists of names side by side that don't keep to the same rows */
function paired(L: LL[], ink: Ink, w: number) {
  const T = L.filter((l) => !l.r.some((r) => r.side) && l.s!.trim()).flatMap((l) => { const O: { a: number; b: number; y: number; z: number }[] = []; for (const r of l.r.filter((r) => r.s.trim()).sort((p, q) => p.x - q.x)) { const e = O[O.length - 1]; if (e && r.x - e.b < l.z * 2.2) e.b = Math.max(e.b, r.x + r.w); else O.push({ a: r.x, b: r.x + r.w, y: l.y, z: l.z }); } return O; }), R = T.filter((t) => t.a > w * .4);
  return R.some((t) => { const G = R.filter((q) => Math.abs(q.a - t.a) < 1); if (G.length < 5 || G.reduce((n, q) => n + q.b - q.a, 0) / G.length < w * .1) return false; const top = Math.min(...G.map((q) => q.y)) - 3, low = Math.max(...G.map((q) => q.y)) + 3, on = T.filter((q) => q.y > top && q.y < low), K = on.filter((q) => q.a < t.a - 6);
    return on.length === G.length + K.length && K.length > 4 && K.every((q) => q.b < t.a - 12 && Math.abs(q.a - K[0].a) < 14) && G.filter((g) => !K.some((q) => Math.abs(q.y - g.y) < 2)).length > 1 && !ink.flat.some((q) => q.y > top && q.y < low && q.w > w * .25); });
}
/** balloons with words in them that point at a picture */
const spoken = (L: LL[], figs: (Area & { img: boolean })[], ink: Ink, w: number, h: number) => { const O = ink.art.filter((a) => a.k === "fancy" && a.w > w * .08 && a.h > 40 && a.w * a.h < w * h * .4 && L.some((l) => l.s!.trim().length > 8 && inside([a], (l.x + l.x2) / 2, l.y - l.z * .3))); return O.length > 1 && figs.some((g) => g.img && g.w * g.h > w * h * .08 && O.some((a) => near(g, a, 4) && !inside([g], a.x + a.w / 2, a.y + a.h / 2))); };
/** a page that can be written anew as headings, paragraphs, lists and ruled tables without a guess: everything on it stands under each other.
    All other pages keep their places. It asks what a page is, not which of the known layouts it has, so that a layout nobody saw before keeps its places too */
export interface Pair { x: number; y: number; x2: number; y2: number }
export function plain(L: LL[], art: ReturnType<typeof artIn>, ink: Ink, w: number, h: number, pairs: Pair[]) {
  const T = L.filter((l) => l.s!.trim()), body = T.filter((l) => l.y > h * .07 && l.y < h * .94), ruled = (l: LL) => ink.ups.some((u) => u.h > 10 && u.y < l.y - l.z * .3 && u.y + u.h > l.y - l.z * .3), within = (a: Area) => a.y + a.h > h * .1 && a.y < h * .9, pale = (c?: string) => !c || /^#f[a-f]f[a-f]f[a-f]$/i.test(c);
  if (T.some((l) => l.turn || l.r.some((r) => (r.side && r.s.trim()) || /* a sign without a letter would get lost */ /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(r.s)))) return false;
  /* colours and shapes that are not the cells of a ruled table */ for (const f of ink.fills) if (!pale(f.c) && f.w > 12 && f.h > 6 && within(f) && !ink.ups.some((u) => Math.abs(u.x - f.x) < 4 || Math.abs(u.x - f.x - f.w) < 4)) pairs.push({ x: f.x + 4, y: f.y + f.h / 2, x2: f.x + f.w - 4, y2: f.y + f.h / 2 }); if (ink.art.some((a) => a.k === "fancy" && a.w > 8 && a.h > 8 && within(a))) return false;
  /* words beside words, when no table holds them */ for (const [i, a] of body.entries()) { for (const b of body.slice(i + 1)) if (Math.abs(a.y - b.y) < Math.min(a.z, b.z) * .6 && (a.x > b.x2 + 2 || b.x > a.x2 + 2) && !/* two cells of one row */ ink.ups.some((u) => u.y < a.y - a.z * .3 && u.y + u.h > a.y - a.z * .3 && u.x > Math.min(a.x2, b.x2) - 2 && u.x < Math.max(a.x, b.x) + 2)) pairs.push({ x: a.x + 1, y: a.y, x2: b.x + 1, y2: b.y }); const c = [...(a.cells || [])].sort((p, q) => p.a - q.a); if (!ruled(a) && c.length > 1 && c[0].s.trim().length > 6 && c[c.length - 1].s.trim().length > 6 && c.some((q, j) => j > 0 && q.a - c[j - 1].b > a.z * 2.2)) pairs.push({ x: c[0].a + 1, y: a.y, x2: c[c.length - 1].a + 1, y2: a.y }); }
  /* words or another picture beside a picture */ const pics = art.figs.filter((g) => g.w > 20 && g.h > 20); return !pics.some((g, i) => body.some((l) => l.y > g.y + 3 && l.y - l.z * .5 < g.y + g.h) || pics.slice(i + 1).some((q) => g.y < q.y + q.h - 3 && q.y < g.y + g.h - 3));
}
export function designed(L: LL[], art: ReturnType<typeof artIn>, ink: Ink, bad: Set<LL>, w: number, h: number) {
  const seen = ink.said.filter((e) => !e.hid).length; if (!seen || seen < ink.said.length / 2) return false; /* letters drawn as shapes, by the hundred, and hardly any as text */ if (L.length > 0 && ink.art.filter((a) => a.k !== "img" && a.w < 16 && a.h < 16).length > Math.max(300, L.reduce((n, l) => n + l.s!.trim().length, 0) * 4)) return true; if (bad.size || (art.back && L.length) || (L.length > 0 && block(ink, w, h)) || sided(L, ink, w) || paired(L, ink, w) || charted(L, ink, w) || (art.mixed && L.length > 0) || titled(L, art.figs, w) || spoken(L, art.figs, ink, w, h) || worded(L, art.figs) || (L.length > 0 && slide(ink, w, h)) || opening(L, art.figs, w)) return true; const P = art.figs.filter((f) => f.img && f.w < w * .6);
  /* a coloured box with text in it, beside a picture */ if (ink.fills.some((f) => f.w < w * .6 && f.h > 60 && f.w > 40 && !/^#f{6}$/i.test(f.c || "") && P.some((a) => (a.x > f.x + f.w - 4 || a.x + a.w < f.x + 4) && Math.min(a.y + a.h, f.y + f.h) - Math.max(a.y, f.y) > Math.min(a.h, f.h) * .5) && L.filter((l) => l.x > f.x - 2 && l.x2 < f.x + f.w + 2 && l.y > f.y && l.y < f.y + f.h).length > 2)) return true;
  /* a page in a dark colour, and a big coloured box with sentences and pictures in it */ if (L.length > 0 && ink.fills.some((f) => f.w > w * .95 && f.h > h * .95 && /^#/.test(f.c || "") && [1, 3, 5].reduce((n, k) => n + parseInt(f.c!.slice(k, k + 2), 16), 0) < (/* a cover, or the first page of a chapter */ L.length < 12 ? 750 : 510))) return true;
  if (ink.fills.some((f) => f.h > h * .2 && f.w > w * .4 && f.w < w * .95 && !/^#f{6}$/i.test(f.c || "") && art.figs.some((a) => inside([f], a.x + a.w / 2, a.y + a.h / 2) && a.w * a.h > 2000) && L.filter((l) => l.s!.trim().length > 14 && inside([f], (l.x + l.x2) / 2, l.y)).length > 3)) return true;
  return P.some((a, i) => P.some((b, j) => j > i && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > Math.min(a.h, b.h) * .5) || (a.h > 14 && [1, 2, 3, 4].includes(L.filter((l) => l.y > a.y + 3 && l.y - l.z * .4 < a.y + a.h && !inside([a], (l.x + l.x2) / 2, l.y)).length)));
}
/** the text of a designed page as boxes, each where it stands */
/** bullets of the old Symbol and Wingdings fonts, as signs that every font has */
const BULLET: Record<string, string> = { "\uf0b7": "\u2022", "\uf0a7": "\u25aa", "\uf0d8": "\u27a2", "\uf0fc": "\u2713", "\uf076": "\u2756" };
let pen: CanvasRenderingContext2D | null = null;
/** how much smaller a Khmer run has to be when its font isn't on this computer: the one Word takes instead (docx.ts, standIn) is wider */
function spread(R: Run[], width: number) {
  const all = R.map((r) => r.s).join("").trim(), n = all.length; if (n < 12 || /[\u1780-\u17ff\t]|\.{6}|(\. ){6}/.test(all)) return 0;
  let sum = 0, sure = 0; for (const [i, r] of R.entries()) { const s = i ? (r.pre ? " " : "") + r.s : r.s.trimStart(), w = natural([{ ...r, s: i === R.length - 1 ? s.trimEnd() : s }]); sum += w ?? r.w; if (w != null) sure += r.w; }
  const off = sum - width; return sure < width * .5 || off > width * .12 || off < -width * .5 ? 0 : Math.round(off / n * 20) / 20;
}
/** a font that isn't on this computer: the room between its letters is what the PDF says */
function loose(T: Run[], ink: Ink, x: number, x2: number, y: number) {
  if (T.some((r) => /[\u1780-\u17ff\t]/.test(r.s))) return 0; const E = ink.said.filter((e) => e.s.trim().length > 1 && Math.abs(e.y - y) < 1 && e.x > x - 2 && e.x < x2), n = E.reduce((m, e) => m + e.s.length, 0), gap = n ? E.reduce((m, e) => m + (e.gap || 0) * e.s.length, 0) / n : 0;
  return gap > .3 && gap < T[0].z * .4 ? -Math.round(gap * 20) / 20 : 0;
}
function fits(R: Run[], width: number) {
  const K = R.filter((r) => /[\u1780-\u17ff]/.test(r.s) && r.f && !/^!?Khmer (OS|UI)/.test(r.f)); if (!K.length && width >= 30 && R.some((r) => r.old && /[\u1780-\u17ff]/.test(r.s))) { /* an old font gets one of Khmer OS in its place, which can be wider */ const w = natural(R.map((r, i) => ({ ...r, s: i ? (r.pre ? " " : "") + r.s : r.s.trimStart() }))); return w != null && w > width * 1.02 ? Math.max(.85, width / w) : 1; } if (!K.length || width < 30) return 1; pen ||= document.createElement("canvas").getContext("2d")!; const wide = (f: string, r: Run) => { pen!.font = `${r.b ? "bold " : ""}100px ${f}`; return pen!.measureText(r.s).width * r.z / 100; };
  let own = 0, other = 0; for (const r of K) { const old = /^(moul|muol|angkor|kh(mer)? ?m(uo|ou)l)\b/i.test(r.f!) ? '"Khmer OS Muol Light","Leelawadee UI"' : '"Leelawadee UI"', a = wide(`"${r.f}",${old}`, r), b = wide(old, r); if (Math.abs(a - b) > .5 && !/^Noto Sans Khmer/.test(r.f!)) return 1; own += r.w; other += b; } return own > 0 ? Math.max(.75, Math.min(1, own / other)) : 1;
}
/** how narrow the letters of a line in a condensed font have to be: the font that Word takes in its place has the normal width */
function slimmed(T: Run[], ink: Ink, x: number, x2: number, y: number) {
  const E = ink.said.filter((e) => e.s.trim() && Math.abs(e.y - y) < 1 && e.x > x - 2 && e.x < x2), all = E.reduce((n, e) => n + e.w, 0); if (!all || E.reduce((n, e) => n + (/cond|compress|narrow/i.test(e.f || "") ? e.w : 0), 0) < all * .5) return 0;
  pen ||= document.createElement("canvas").getContext("2d")!; let w = 0; for (const [i, r] of T.entries()) { const khmer = /khmer/i.test(r.f || "") || /[\u1780-\u17ff]/.test(r.s), q = T[i + 1]; pen.font = `${r.i ? "italic " : ""}${r.b ? "bold " : ""}100px "${r.f || "Arial"}",${khmer ? '"Leelawadee UI",Arial' : "Arial"}`; w += pen.measureText((i && r.pre ? " " : "") + (q ? r.s : r.s.trimEnd())).width * r.z / 100; }
  const k = (x2 - x) / w * .98; return w > 0 && k < .97 ? Math.max(.55, Math.round(k * 100) / 100) : 0;
}
const apart = (r: Run): Run[] => (/^\s*[\d.]+( +[\d.]+)+\s*$/.test(r.s) ? [...r.s.matchAll(/\S+/g)].map((m) => ({ ...r, s: m[0], x: r.x + r.w * m.index / r.s.length, w: r.w * m[0].length / r.s.length, pre: undefined })) : [r]);
function gridded(O: Fixed["boxes"], T: Piece[], w: number): Fixed["boxes"] {
  const rows: Piece[][] = []; for (const t of T.filter((q) => q.b - q.a < w * .28 && q.words < 7).sort((p, q) => p.y - q.y)) { const r = rows[rows.length - 1]; if (r && t.y - r[0].y < 1.5) r.push(t); else rows.push([t]); }
  const meet = (p: Piece, q: Piece) => p.a < q.b && q.a < p.b, gone = new Set<number>(), made = new Map<number, Fixed["boxes"][number]>();
  for (let i = 0; i < rows.length; i++) {
    if (rows[i].some((t) => gone.has(t.n))) rows[i] = rows[i].filter((t) => !gone.has(t.n)); if (rows[i].length < 2) continue; const G = [rows[i]]; for (let k = i + 1; k < rows.length; k++) { if (rows[k].some((t) => gone.has(t.n))) rows[k] = rows[k].filter((t) => !gone.has(t.n)); if (!rows[k].length) continue; const up = G[G.length - 1], z = Math.max(...up.map((t) => t.z)), d = rows[k][0].y - up[0].y; if (d > z * 2.6) break; if (rows[k].filter((t) => up.some((q) => meet(t, q))).length < 2) continue; G.push(rows[k]); }
    if (G.length < 3 || G.some((r, k) => k && r[0].y - G[k - 1][0].y < r[0].z * .8)) continue;
    const cols: { a: number; b: number; C: (Piece | undefined)[] }[] = [];
    for (const t of G.flat().filter((q) => q.num)) { const on = cols.filter((c) => t.a < c.b && t.b > c.a); if (!on.length) cols.push({ a: t.a, b: t.b, C: [] }); else { on[0].a = Math.min(on[0].a, t.a, ...on.map((c) => c.a)); on[0].b = Math.max(on[0].b, t.b, ...on.map((c) => c.b)); for (const c of on.slice(1)) cols.splice(cols.indexOf(c), 1); } }
    for (const t of G.flat().filter((q) => !q.num)) { const on = cols.filter((c) => t.a < c.b && t.b > c.a); if (!on.length) cols.push({ a: t.a, b: t.b, C: [] }); else if (on.length === 1 && !cols.some((c) => c !== on[0] && Math.min(on[0].a, t.a) < c.b && Math.max(on[0].b, t.b) > c.a)) { on[0].a = Math.min(on[0].a, t.a); on[0].b = Math.max(on[0].b, t.b); } }
    cols.sort((p, q) => p.a - q.a); G.forEach((r, k) => { for (const t of r) { const on = cols.filter((c) => t.a >= c.a && t.b <= c.b); if (on.length === 1 && !on[0].C[k]) on[0].C[k] = t; } });
    const C = cols.filter((c) => c.C.filter(Boolean).length >= Math.max(2, G.length * (c.C.filter((t) => t?.num).length > 1 ? .25 : .5))), used = G.map((_, k) => C.filter((c) => c.C[k]).length); while (used.length && used[used.length - 1] < 2) { used.pop(); G.pop(); } while (used.length && used[0] < 2) { used.shift(); G.shift(); C.forEach((c) => c.C.shift()); } const n = G.length;
    if (n < 3 || C.length < 2 || used.some((u) => !u) || !C.some((c) => c.C.slice(0, n).filter((t) => t?.num).length >= n * .5) || C.some((c, j) => j && c.a - C[j - 1].b < 2)) continue;
    const z = Math.max(...C.flatMap((c) => c.C.slice(0, n).map((t) => t?.z || 0))), steps = G.slice(1).map((r, k) => r[0].y - G[k][0].y), line = Math.min(z * 2, ...steps); /* a row too low for its letters would cut them off */ if (C.some((c) => c.C.slice(0, n).some((t) => t && lineFor(O[t.n].runs, line) > line))) continue; const room = z * 2, X = [C[0].a - 4, ...C.slice(1).map((c, j) => (c.a + C[j].b) / 2), C[C.length - 1].b + room], own = C.flatMap((c) => c.C.slice(0, n)).filter((t) => !!t);
    const mid = C.map((c) => { const Q = c.C.slice(0, n).filter((t) => !!t), off = Q.map((t) => t.a + t.b); return Math.max(...off) - Math.min(...off) < 4 && Math.max(...Q.map((t) => t.a)) - Math.min(...Q.map((t) => t.a)) > 1; });
    const box = { x: X[0], y: G[0][0].y - line * .8, w: X[X.length - 1] - X[0], h: G[n - 1][0].y - G[0][0].y + line + 2, al: "", runs: own.sort((p, q) => p.y - q.y || p.a - q.a).flatMap((t) => O[t.n].runs), grid: { X, line, rows: G.map((_, k) => ({ h: steps[k] ?? line, cells: C.map((c, j) => { const t = c.C[k], c0 = (c.a + c.b) / 2, half = Math.min(c0 - X[j], X[j + 1] - c0); return !t ? { al: "", from: 0, to: 0, runs: [] } : mid[j] ? { al: "center", from: c0 - half - X[j], to: X[j + 1] - c0 - half, runs: O[t.n].runs } : { al: "", from: t.a - X[j], to: 0, runs: O[t.n].runs }; }) })) } };
    made.set(Math.min(...own.map((t) => t.n)), box); own.forEach((t) => gone.add(t.n));
  }
  return O.flatMap((b, i) => (made.has(i) ? [made.get(i)!] : gone.has(i) ? [] : [b]));
}
function framed(G: Fixed["boxes"], O: Fixed["boxes"], T: Piece[], ink: Ink): Fixed["boxes"] {
  const long = whole(ink).filter((f) => f.w > 120).sort((p, q) => p.y - q.y), tried: typeof long = []; let out = G;
  for (const f of long) {
    if (tried.includes(f)) continue; const E = [f]; for (const q of long) if (q.y > E[E.length - 1].y + 3 && q.y - E[E.length - 1].y < 90 && Math.abs(q.x - f.x) < 3 && Math.abs(q.w - f.w) < 4) E.push(q); tried.push(...E); if (E.length < 3) continue;
    const x0 = f.x, x1 = f.x + f.w, t = f.y, b = E[E.length - 1].y; if (out.some((q) => q.grid && q.x < x1 && q.x + q.w > x0 && q.y < b && q.y + q.h > t)) continue;
    const drawn = { ...ink, ups: [...ink.ups, { x: x0, y: t, h: b - t, c: "" }, { x: x1, y: t, h: b - t, c: "" }] }; let N = netIn(drawn, x0, x1, t, b); if (!N || N.X.length < 4) continue;
    const free = T.filter((p) => out.includes(O[p.n]) && p.y > t && p.y - p.z * .3 < b && p.b > x0 && p.a < x1), share = (M: typeof N) => { const own = new Map(M!.areas.map((a) => [a, [] as Piece[]])); for (const p of free) { const a = M!.at((p.a + p.b) / 2, p.y - p.z * .3); if (!a || p.a < M!.X[a.j] - 2 || p.b > M!.X[a.j + a.wide] + 2) return null; own.get(a)!.push(p); } return own; };
    let own = share(N), bad = false; if (!own) continue;
    const more: Ink["flat"] = []; for (let i = 0; i < N.Y.length - 1; i++) { const S = N.areas.filter((a) => a.i <= i && a.i + a.tall > i), H = S.map((a) => own!.get(a)!.map((p) => p.y).sort((p, q) => p - q)); if (S.every((a) => a.tall === 1) && H[0].length > 1 && H.every((q) => q.length === H[0].length && q.every((v, k) => Math.abs(v - H[0][k]) < 1.5))) H[0].slice(1).forEach((v, k) => more.push({ x: x0, y: (v + H[0][k]) / 2 - 2.5, w: x1 - x0, c: "" })); }
    if (more.length) { const M = netIn({ ...drawn, flat: [...ink.flat, ...more] }, x0, x1, t, b), had = M && share(M); if (M && had) { N = M; own = had; } }
    if (N.areas.length < 9 || [...own.values()].filter((P) => P.length).length < N.areas.length * .7) continue;
    const last = (P: Piece[]) => P.find((p) => P.length > 1 && P.every((q) => q === p || q.b < p.a)), X = [N.X[0]], first: number[] = [0], cut: (number | null)[] = [];
    for (let j = 1; j < N.X.length; j++) { const S = N.areas.filter((a) => a.j === j - 1 && a.wide === 1).map((a) => own.get(a)!).filter(last), l = Math.max(...S.flatMap((P) => P.filter((p) => p !== last(P)).map((p) => p.b))), r = Math.min(...S.map((P) => last(P)!.a)), at = S.length > 1 && l < r ? (l + r) / 2 : null; cut.push(at); if (at != null) X.push(at); X.push(N.X[j]); first.push(X.length - 1); }
    const cell = (P: Piece[], c0: number, c1: number, top: number, wide: number): Cell | null => {
      const R = [...P].sort((p, q) => p.y - q.y); if (R.some((p, k) => k && p.y - R[k - 1].y < p.z * .8)) return null; const h = R.length > 1 ? Math.min(...R.slice(1).map((p, k) => p.y - R[k].y)) : (R[0]?.z || 8) * 1.25, mid = R.length > 0 && R.every((p) => Math.abs((p.a + p.b - c0 - c1) / 2) < 3);
      /* each line as high as its letters need, out of the room above it */ const H = R.map((p) => lineFor(O[p.n].runs, h)), gaps = R.map((p, k) => p.y - H[k] * .8 - (k ? R[k - 1].y + H[k - 1] * .2 : top)); if (gaps.some((g, k) => g < -.5 && H[k] + (H[k - 1] || 0) > h * (k ? 2 : 1))) return null;
      return { al: mid ? "center" : "", from: 0, to: -6, wide, runs: [], lines: R.map((p, k) => ({ gap: Math.max(0, gaps[k]), h: H[k], from: mid ? -6 : p.a - c0, runs: O[p.n].runs })) };
    };
    const rows: Grid["rows"] = []; for (let i = 0; i < N.Y.length - 1 && !bad; i++) { const C: Cell[] = []; for (const a of N.areas.filter((q) => q.i <= i && q.i + q.tall > i).sort((p, q) => p.j - q.j)) {
      const P = own.get(a)!, c = cut[a.j], tail = a.wide === 1 && c != null ? last(P) : undefined, x = N.X[a.j], x2 = N.X[a.j + a.wide], parts = tail ? [cell(P.filter((p) => p !== tail), x, c!, N.Y[a.i], 1), cell([tail], c!, x2, N.Y[a.i], 1)] : [cell(P, x, x2, N.Y[a.i], first[a.j + a.wide] - first[a.j])];
      for (const q of parts) { if (!q) { bad = true; break; } C.push(a.tall === 1 ? q : a.i === i ? { ...q, high: a.tall } : { ...q, high: 0, lines: [] }); } } rows.push({ h: N.Y[i + 1] - N.Y[i], cells: C }); }
    if (bad) continue; const used = new Set(free.map((p) => O[p.n])), at = out.findIndex((q) => used.has(q)), made: Fixed["boxes"][number] = { x: X[0], y: t, w: x1 - x0, h: b - t + 4, al: "", runs: free.flatMap((p) => O[p.n].runs), grid: { X, line: 8, rows } }; out = out.flatMap((q, k) => (k === at ? [made] : used.has(q) ? [] : [q]));
  }
  return out;
}
export function unframed(l: LL): LL[] {
  const frame = (r: Run) => /^CMEX/i.test(r.f || ""); if (!l.r.some(frame)) return [l]; const O: Run[][] = [[]]; for (const r of l.r) { if (frame(r)) O.push([]); else O[O.length - 1].push(r); }
  return O.filter((R) => R.some((r) => r.s.trim())).map((R) => { const T = R.filter((r) => r.s.trim()); return { ...l, r: R, s: R.map((r) => r.s).join(""), x: Math.min(...T.map((r) => r.x)), x2: Math.max(...T.map((r) => r.x + r.w)), cells: [], gaps: 0 }; });
}
/** a Khmer line as wide as it is in the PDF: in an even block the spaces are wider, and a letter of Word's own bold is wider than one of the real bold font */
function filling(R: Run[], width: number): Run[] {
  if (width < 60 || R.some((r) => r.up || r.rise || /\t/.test(r.s)) || !R.some((r) => /[\u1780-\u17ff]/.test(r.s))) return R;
  const last = R.findLastIndex((r) => r.s.trim()), has = (s: string) => (s.match(/[ \u00a0]/g) || []).length, T = R.slice(0, last + 1).map((r, i) => (i === last ? { ...r, s: r.s.trimEnd() } : r)), sum = natural(T), gaps = T.reduce((n, r) => n + has(r.s), 0); if (sum == null) return R; const end = T[last], /* some PDFs give a letter no width: what is drawn last is at least as wide as its letters are */ off = sum - Math.max(width, end.x + (natural([{ ...end, b: false, s: end.s.trimStart() }]) || 0) - Math.min(...T.filter((r) => r.s.trim()).map((r) => r.x)));
  if (off < -1 && gaps && off > -width * .3 && -off / gaps < T[0].z * 1.2) { const pad = -Math.round(-off / gaps * 20) / 20; return T.flatMap((r) => r.s.split(/([ \u00a0]+)/).filter(Boolean).map((s) => ({ ...r, s, pre: undefined, ...(/^[ \u00a0]/.test(s) ? { snug: pad } : {}) }))); }
  const n = T.reduce((q, r) => q + letters(r.s), 0); if (off > 1 && off < width * .08 && n > 8) { const snug = Math.ceil(off / n * 20) / 20; return T.map((r) => ({ ...r, snug })); } return R;
}
export function boxesOf(L: LL[], w: number, ink: Ink, running?: boolean): Fixed["boxes"] {
  const nums = (l: LL) => (l.cells || []).filter((c) => /^\d+(\.\d+)?$/.test(c.s.trim())).length, even = (l: LL) => nums(l) > 3 && nums(l) > l.cells!.length * .6;
  const O: Fixed["boxes"] = [], pieces: Piece[] = []; for (const l of L) { const near = even(l) ? undefined : L.filter((q) => q !== l && even(q) && Math.abs(q.y - l.y) < l.z * 8 && q.x < l.x2 && q.x2 > l.x).sort((p, q) => Math.abs(p.y - l.y) - Math.abs(q.y - l.y))[0], under = near ? near.r.flatMap(apart).filter((r) => /^\s*[\d.]+\s*$/.test(r.s)) : [], over = (a: number, b: number) => { const H = under.flatMap((q, i) => (q.x < b && q.x + q.w > a ? [i] : [])); return H.length === 1 ? H[0] : -1; }; const e = l.r.filter((r) => r.s.trim()).pop(), drawn = ink.said.filter((q) => Math.abs(q.y - l.y) < 1 && q.x < l.x2 + 2 && q.x + q.w > l.x).sort((a, b) => b.x - a.x)[0]; if (e && drawn && /[-\u00ad\u2010]$/.test(drawn.s.trim()) && /[a-z]\s*$/.test(e.s)) e.s = e.s.trimEnd() + "-"; const N = (l.cells || []).filter((c) => /^\d+(\.\d+)?$/.test(c.s.trim())).length, tight = N > 3 && N > l.cells!.length * .6; let end: number | null = null, box: Run[] = [], led = false; const put = () => { const T = box.filter((r) => r.s.replace(/\u200b/g, "").trim()); if (!T.length) return; const x = Math.min(...T.map((r) => r.x)), x2 = Math.max(...T.map((r) => r.x + r.w)), z = Math.max(...T.map((r) => r.z)), y = T.find((r) => r.z === z)!.y, slim = slimmed(T, ink, x, x2, y), fit = slim ? 1 : fits(T, x2 - x), led0 = !slim && T.some((r) => /^[\s.]{6,}$/.test(r.s)), /* a row of dots is drawn wider than the words before it */ own = new Map(led0 ? T.map((r) => [r, loose([r], ink, r.x, r.x + r.w, y)] as const) : []), snug = slim || led0 ? 0 : spread(box.slice(box.indexOf(T[0]), box.indexOf(T[T.length - 1]) + 1), x2 - x) || loose(T, ink, x, x2, y), mid = Math.abs((x + x2) / 2 - w / 2) < 5 && !(x2 - x > w * .5 && L.some((q) => q !== l && q.s!.trim() && (Math.abs(q.x - x) < 1.5) !== (Math.abs(q.x2 - x2) < 1.5))), R = filling(box.map((r, i) => ({ ...r, ...(BULLET[r.s.trim()] || (/^(symbol|wingdings)/i.test(r.f || "") && /^\s*[\u2022\u25a0-\u25ff\u27a2\u2713\u2756]\s*$/.test(r.s)) ? { f: "Arial" } : {}), z: r.z * fit, ...(snug || own.get(r) ? { snug: snug || own.get(r) } : {}), ...(slim ? { slim } : {}), ...(T.every((q) => q.up) ? { up: undefined, ...(Math.abs(y - r.y) > .4 ? { rise: y - r.y } : {}) } : !r.up && r.z < z * .8 && r.s.trim() && Math.abs(y - r.y) > .4 && Math.abs(y - r.y) < z * .7 ? { rise: y - r.y } : {}), href: undefined, u: false, k: false, s: ((i ? (r.pre ? " " : "") + r.s : r.s.trimStart()).replace(/\u00ad/g, "-")).replace(/[\uf076-\uf0fc]/g, (c) => BULLET[c] || c) })), slim || snug || running || [...own.values()].some((v) => v) ? 0 : x2 - x); pieces.push({ a: x, b: x2, y, z, n: O.length, words: T.map((r) => r.s).join("").trim().split(/\s+/).length, num: /^[-–—(\u2212]?[$]?[\d\u17e0-\u17e9][\d\u17e0-\u17e9.,]*%?[)†‡*]*$|^[-–—]$/.test(T.map((r) => r.s).join("").trim()) }); O.push(mid ? { x: x - 20, y: y - z * 1.6, w: x2 - x + 40, h: z * 2, al: "center", runs: R } : { x, y: y - z * 1.6, /* room for a font that is a bit wider: Word would put the last words on a second line, out of sight */ w: (x2 - x) * 1.5 + z * 2, h: z * 2, al: "", runs: R }); };
    const R = tight ? l.r.flatMap(apart) : l.r; for (const [i, r] of R.entries()) { if (/^[ \u00a0]+$/.test(r.s) && r.w < .05 && /^[ \u00a0]+$/.test(R[i + 1]?.s || "")) continue; const said = box.map((q) => q.s).join(""); if (r.s.trim() && !/^\s*\./.test(r.s) && /(?:\.\s*){6,}$/.test(said)) led = true; if (r.s.trim() && end != null && ((under.length > 3 && r.x - end > r.z * .5 && over(r.x, r.x + r.w) >= 0 && over(Math.max(...box.filter((q) => q.s.trim()).map((q) => q.x)), end) >= 0 && over(r.x, r.x + r.w) !== over(Math.max(...box.filter((q) => q.s.trim()).map((q) => q.x)), end)) || /* the page number behind a row of dots stands where it stands, however wide the dots come out */ (led && /^\s*[\d\u17e0-\u17e9]{1,4}\s*$/.test(r.s)) || r.x - end > r.z * (tight ? .35 : led || MARK.test(said) || /^\s*\d{1,2}[a-z]\s*$/.test(said) ? .5 : 1.3) || ink.ups.some((u) => u.x > end! - 1 && u.x < r.x + 1 && u.y < l.y - r.z * .2 && u.y + u.h > l.y - r.z * .4))) { put(); box = []; } box.push(r); if (r.s.trim()) end = r.x + r.w; } put(); } return framed(gridded(O, pieces, w), O, pieces, ink);
}
/** how high the line stands at x: one written at a slant climbs */
export const heightOf = (l: LL, x: number) => (l.turn ? l.y - (x - l.x) * Math.tan(l.turn * Math.PI / 180) : l.y);
/** whether the text of a line can be seen: some PDFs carry words that are cut off or covered */
export function shows(full: HTMLCanvasElement, bare: HTMLCanvasElement, l: LL) { const x = Math.max(0, Math.floor(l.x)), y = Math.max(0, Math.floor(l.y - l.z)), w = Math.min(full.width - x, Math.ceil(l.x2 - l.x)), h = Math.min(full.height - y, Math.ceil(l.z * 1.2)); if (w < 1 || h < 1) return false; const a = full.getContext("2d")!.getImageData(x, y, w, h).data, b = bare.getContext("2d")!.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n > w * h * .01; }
/** the drawing steps that write the text of these lines */
export const stepsOf = (ink: Ink, L: LL[], all: LL[]) => { const left = new Map(all.map((l) => [l, Math.min(l.x, ...l.r.filter((r) => r.s.trim()).map((r) => r.x))])), from = (l: LL) => left.get(l) ?? l.x; const on = (l: LL, e: Ink["said"][number]) => Math.abs(e.y - heightOf(l, e.x)) < l.z * .5 && e.x < l.x2 + 2 && (e.x > from(l) - 2 || Math.min(e.x + e.w, l.x2) - from(l) > e.w * .5), /* pieces that touch: a step belongs to the one it lies on most */ over = (l: LL, e: Ink["said"][number]) => (e.w < 1 ? Math.min(e.x - from(l), l.x2 - e.x) : Math.min(e.x + e.w, l.x2) - Math.max(e.x, from(l))); return new Set(ink.said.filter((e) => L.some((l) => on(l, e) && !all.some((q) => { if (q === l || L.includes(q) || !on(q, e)) return false; const d = Math.abs(e.y - heightOf(q, e.x)) - Math.abs(e.y - heightOf(l, e.x)); return Math.abs(d) < 1 ? over(q, e) > over(l, e) : d < 0; }))).map((e) => e.i)); };
/** letters that are drawn a second time, as lines around each of them: they go away with the text */
export function outlined(ink: Ink, l: LL) {
  /* Khmer letters are wider, and have others above and below them */ const km = /[\u1780-\u17ff]/.test(l.s!), x = Math.min(l.x, ...l.r.filter((r) => r.s.trim()).map((r) => r.x)), A = ink.art.filter((a) => a.i != null && a.k !== "img" && a.x > x - 2 && a.x + a.w < l.x2 + 2 && a.w < l.z * (km ? 2.4 : 1.3) && a.y > l.y - l.z * (km ? 1.6 : 1.1) && a.y + a.h < l.y + l.z * (km ? .95 : .4) && /* not words of another language, drawn in the empty room between the letters */ l.r.some((r) => r.s.trim() && a.x + a.w / 2 > r.x - 1.5 && a.x + a.w / 2 < r.x + r.w + 1.5));
  return A.length > 3 && A.length >= (km ? l.s!.replace(/\u17d2[\u1780-\u17b3]|[\u17b4-\u17d3\u200b\s]/g, "").length * .6 : l.s!.replace(/\s/g, "").length * .8) ? A.map((a) => a.i!) : [];
}
export async function shoot(page: any, scale: number, o: { bare?: boolean; keep?: (i: number) => boolean } = {}, again = 0): Promise<HTMLCanvasElement> {
  const v = page.getViewport({ scale }), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(v.width)); c.height = Math.max(1, Math.round(v.height)); c.getContext("2d", { willReadFrequently: true }); /* taken before pdf.js takes it: on its solid canvas, letters get coloured edges. Kept out of the graphics card: when that resets, the picture comes out black or empty */
  await awake(page).render({ canvas: c, viewport: v, background: "#fff", annotationMode: o.bare ? 0 : 1, ...(o.keep ? { operationsFilter: o.keep } : {}) }).promise;
  /* a browser that is short of memory gives an empty picture and no error: the page would come out black, without its text. Every page has a white ground, so a corner that lets through means it was not drawn */
  const g = c.getContext("2d"), drawn = !!g && [[0, 0], [c.width - 1, c.height - 1]].every(([x, y]) => g.getImageData(x, y, 1, 1).data[3] > 0); if (drawn) return c;
  c.width = c.height = 0; if (again > 3) throw new Error("There is not enough memory to draw this PDF. Close some other tabs and try again."); await new Promise((r) => setTimeout(r, 300 * 2 ** again)); return shoot(page, scale, o, again + 1);
}
export const small = (c: HTMLCanvasElement) => { const j = c.toDataURL("image/jpeg", .92), p = c.width * c.height < 6e6 ? c.toDataURL("image/png") : j; return p.length < j.length * 1.4 ? p : j; };
export function crop(c: HTMLCanvasElement, a: Area, k: number) { const o = document.createElement("canvas"); o.width = Math.max(1, Math.round(a.w * k)); o.height = Math.max(1, Math.round(a.h * k)); const g = o.getContext("2d", { willReadFrequently: true })!; g.fillStyle = "#fff"; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, -Math.round(a.x * k), -Math.round(a.y * k)); return small(o); }
