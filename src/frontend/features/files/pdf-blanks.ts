/* Lines to write on. A PDF only draws them: behind "Name:", under a question, above a signature. In Word they become rows of underscores (or dots) as wide as the drawn line,
   so an exam or a form can still be filled in, by hand or on the computer. */
import type { Ink } from "./pdf-look.js";
import type { Run } from "./pdf-tools.js";

/** a line to write on; z: the size of the text it belongs to; y: where that text stands */
export interface Blank { x: number; y: number; w: number; z: number; c?: string; dots?: boolean; /** a box to tick: the sign for it */ s?: string }
/** a small square or ring; full: filled with a colour */
export interface Tick { x: number; y: number; w: number; round: boolean; full: boolean; c: string }
type Line = { x: number; y: number; w: number; c?: string; dots?: boolean };
type Word = { a: number; b: number; y: number; z: number };

const words = (ink: Ink): Word[] => ink.said.filter((e) => e.s.trim() && Math.abs(e.z) > 3).map((e) => { const n = e.s.length, a = e.own ? e.own[0] : e.x + e.w * (n - e.s.trimStart().length) / n, b = e.own ? e.own[1] : e.x + e.w * e.s.trimEnd().length / n; return { a, b: Math.max(a, b), y: e.y, z: Math.abs(e.z) }; });

/** rows of small dots or dashes are one dotted line */
function dotted(ink: Ink): Line[] {
  const D = ink.art.filter((a) => a.k === "plain" && a.h < 1.6 && a.w < 8).map((a) => ({ x: a.x, y: a.y + a.h / 2, w: a.w })).sort((p, q) => Math.abs(p.y - q.y) > .4 ? p.y - q.y : p.x - q.x), O: Line[] = []; let n = 0, last: Line | null = null;
  const shut = () => { if (last && n > 11 && last.w > 24) O.push(last); last = null; n = 0; };
  for (const d of D) { if (last && Math.abs(last.y - d.y) < .5 && d.x - last.x - last.w > -1 && d.x - last.x - last.w < 5) { last.w = Math.max(last.w, d.x + d.w - last.x); n++; } else { shut(); last = { ...d, c: "#000000", dots: true }; n = 1; } } shut(); return O;
}

/** the lines of a page that are there to be written on: those in a row of text, and those that stand by themselves. They leave the other lines, which are borders and rules */
export function blanksOf(ink: Ink, width: number): { row: Blank[]; own: Blank[] } {
  const row: Blank[] = [], own: Blank[] = [], W = words(ink), all: Line[] = ink.flat.filter((q, i, A) => q.w >= 12 && A.findIndex((p) => Math.abs(p.x - q.x) < 1 && Math.abs(p.y - q.y) < 1 && Math.abs(p.w - q.w) < 1) === i), dots = dotted(ink).filter((d) => !all.some((q) => Math.abs(q.y - d.y) < 1 && q.x < d.x + d.w && q.x + q.w > d.x));
  const over = (q: Line, e: Word, room = 1.5) => e.a < q.x + q.w - room && e.b > q.x + room, used = (q: Line) => W.some((e) => over(q, e) && e.y > q.y - e.z * .55 && e.y < q.y + e.z * .35);
  const held = (q: Line) => ink.ups.some((u) => (Math.abs(u.x - q.x) < 2 || Math.abs(u.x - q.x - q.w) < 2) && u.y < q.y + 1.5 && u.y + u.h > q.y - 1.5) || /* a piece of a longer line */ all.some((p) => p !== q && Math.abs(p.y - q.y) < .8 && (Math.abs(p.x + p.w - q.x) < 1.5 || Math.abs(q.x + q.w - p.x) < 1.5)) || (ink.figs || []).some((f) => q.x + q.w / 2 > f.x && q.x + q.w / 2 < f.x + f.w && q.y > f.y && q.y < f.y + f.h);
  const free = [...all, ...dots].filter((q) => !used(q) && !held(q)).sort((p, q) => p.y - q.y || p.x - q.x), rest: Line[] = [];
  for (const q of free) {
    const E = W.filter((e) => q.y - e.y > -e.z * .3 && q.y - e.y < e.z * .45), left = E.filter((e) => e.b < q.x + 3 && q.x - e.b < 40).sort((p, r) => r.b - p.b)[0], right = E.filter((e) => e.a > q.x + q.w - 3 && e.a - q.x - q.w < 40).sort((p, r) => p.a - r.a)[0], e = left || right;
    if (e) row.push({ ...q, y: e.y, z: e.z }); else rest.push(q);
  }
  const near = (q: Line) => W.filter((e) => e.y < q.y + 40).sort((p, r) => Math.abs(p.y - q.y) - Math.abs(r.y - q.y))[0]?.z || 11, put = (q: Line, z: number) => own.push({ ...q, z, y: q.y - z * .1 }), left = new Set(rest);
  /* rows of them under a question */
  for (const q of rest) {
    if (!left.has(q) || q.w < 60) continue; const G = [q]; for (;;) { const p = G[G.length - 1], n = rest.find((r) => left.has(r) && r.y - p.y > 11 && r.y - p.y < 48 && Math.abs(r.x - q.x) < 3 && Math.abs(r.w - q.w) < 6 && !W.some((e) => over(r, e) && e.y > p.y + 1 && e.y < r.y + e.z * .35)); if (!n) break; G.push(n); }
    if (G.length < 2 || (G.length === 2 && q.w < 120)) continue; const z = Math.min(near(q), 14, (G[1].y - q.y) * .6); for (const g of G) { left.delete(g); put(g, z); }
  }
  /* one above or under a name: on the right side, or two next to each other */
  for (const q of [...left]) {
    if (q.w < 50 || q.w > width * .5) continue; const pair = [...left].some((p) => p !== q && Math.abs(p.y - q.y) < 1 && p.w < width * .5 && (p.x > q.x + q.w + 15 || q.x > p.x + p.w + 15)); if (!pair && q.x < width * .45) continue;
    const up = Math.min(...W.filter((e) => over(q, e) && e.y < q.y).map((e) => (q.y - e.y) / e.z)), low = Math.min(...W.filter((e) => over(q, e) && e.y > q.y).map((e) => (e.y - q.y) / e.z)); if (up < 1.3 || (up > 8 && low > 2.4)) continue; put(q, Math.min(near(q), 14));
  }
  for (const t of boxes(ink, W)) row.push(t);
  const gone = [...row, ...own]; ink.flat = ink.flat.filter((q) => !gone.some((b) => Math.abs(b.x - q.x) < 1.5 && Math.abs(b.w - q.w) < 1.5 && Math.abs(b.y - q.y) < b.z * .5)); return { row, own };
}

/** squares and rings beside a text, empty or ticked. Squares side by side are for the letters of a number, one in each: they stay as they are */
function boxes(ink: Ink, W: Word[]): Blank[] {
  const O: Blank[] = [], T = ink.ticks.filter((t, i, A) => A.findIndex((q) => Math.abs(q.x - t.x) < 1 && Math.abs(q.y - t.y) < 1 && Math.abs(q.w - t.w) < 2) === i), within = (a: { x: number; y: number; w: number }, t: Tick) => a.x > t.x + .4 && a.y > t.y + .4 && a.x + a.w < t.x + t.w - .4 && a.y < t.y + t.w;
  for (const t of T) {
    if (T.some((q) => q !== t && Math.abs(q.y - t.y) < 2 && Math.abs(q.x - t.x) < t.w + 1.5 && Math.abs(q.w - t.w) < 2) || T.some((q) => within(t, q)) || W.some((e) => e.a < t.x + t.w - 1 && e.b > t.x + 1 && e.y > t.y && e.y < t.y + t.w + 2)) continue;
    const on = ink.art.some((a) => a.k !== "img" && a.w > t.w * .25 && a.w < t.w * .9 && a.h > t.w * .2 && within(a, t)); if (t.full && !on) continue;
    const E = W.filter((e) => e.y > t.y + t.w * .5 && e.y < t.y + t.w + e.z * .35 && e.z < t.w * 3), right = E.filter((e) => e.a > t.x + t.w - 1 && e.a - t.x - t.w < e.z * 1.6).sort((p, q) => p.a - q.a)[0], left = E.filter((e) => e.b < t.x + 1 && t.x - e.b < e.z * 1.6).sort((p, q) => q.b - p.b)[0], e = right || left; if (!e) continue;
    if (t.full) for (const L of [ink.fills, ink.bars]) for (let i = L.length - 1; i >= 0; i--) if (Math.abs(L[i].x - t.x) < 2 && Math.abs(L[i].y - t.y) < 2 && Math.abs(L[i].w - t.w) < 3) L.splice(i, 1);
    O.push({ x: t.x, y: e.y, w: t.w, z: e.z, s: t.round ? (on ? "\u25c9" : "\u25cb") : on ? "\u2611" : "\u2610" });
  }
  return O;
}

/** the text of a line to write on: as many signs as it is wide, and the rest as room between them */
export function written(b: Blank, z = b.z): Run {
  if (b.s) return { x: b.x, y: b.y, w: b.w, z, s: b.s, b: false, i: false, m: false, u: false, k: false, f: "Segoe UI Symbol", blank: true };
  const one = Math.round(z * 2) / 2 * (b.dots ? .25 : .5), n = Math.max(3, Math.floor(b.w / one)); return { x: b.x, y: b.y, w: b.w, z, s: (b.dots ? "." : "_").repeat(n), b: false, i: false, m: false, u: false, k: false, f: "Times New Roman", c: b.c, snug: -Math.floor(Math.max(0, b.w - n * one) / n * 20) / 20, blank: true };
}

/** the pieces of text of a page with the lines of its rows put between them */
export function between(items: any[], row: Blank[], ink: Ink, v: any): any[] {
  const O = [...items], bare = (s: string) => s.replace(/\s/g, ""), at = (i: any) => { const [x, y] = v.convertToViewportPoint(i.transform[4], i.transform[5]); return { x, y, b: x + i.width }; };
  for (const b of [...row].sort((p, q) => p.y - q.y || p.x - q.x)) {
    const on = (i: any) => i.transform && i.str && Math.abs(i.transform[1]) < .01 && Math.abs(at(i).y - b.y) < b.z * .35; let left = -1, right = -1;
    for (let k = 0; k < O.length; k++) {
      const i = O[k]; if (!on(i)) continue; const p = at(i); if (!i.str.trim()) { if (!i.blank && p.x > b.x - 2 && p.b < b.x + b.w + 2) { O[k] = { ...i, str: "", width: 0 }; } continue; }
      if (p.x < b.x - 2 && p.b > b.x + b.w + 2) { /* one piece with the line in the middle of it */
        const S = ink.said.filter((e) => e.s.trim() && Math.abs(e.y - b.y) < b.z * .35 && e.x > p.x - 2 && e.x < p.b), all = S.reduce((n, e) => n + bare(e.s).length, 0), head = S.filter((e) => (e.own ? e.own[0] : e.x) < b.x).reduce((n, e) => n + bare(e.s).length, 0), want = bare(i.str).length * (all ? head / all : (b.x - p.x) / i.width); let c = 0, n = 0; while (c < i.str.length && n < want - .5) if (i.str[c++].trim()) n++;
        const gaps = [...i.str.matchAll(/\s+/g)].map((m) => m.index).sort((p, q) => Math.abs(p - c) - Math.abs(q - c)); if (gaps.length && Math.abs(gaps[0] - c) < 3) c = gaps[0]; if (!c || c >= i.str.length) continue;
        const T = [...i.transform]; T[4] += b.x + b.w - p.x; O.splice(k, 1, { ...i, str: i.str.slice(0, c), width: b.x - p.x, hasEOL: false }, { ...i, str: i.str.slice(c), transform: T, width: p.b - b.x - b.w }); left = k; right = k + 1; break;
      }
      if (p.b < b.x + 4 && (left < 0 || p.b > at(O[left]).b)) left = k; if (p.x > b.x + b.w - 4 && (right < 0 || p.x < at(O[right]).x)) right = k;
    }
    if (b.s && right >= 0) left = -1; const k = left >= 0 ? left : right; if (k < 0) continue; const say = b.s && left < 0 && !/^\s/.test(O[k].str) && at(O[k]).x - b.x - b.w > b.z * .1 ? { ...b, s: b.s + " " } : b; if (left >= 0 && b.x - at(O[k]).b > b.z * .12 && !/\s$/.test(O[k].str)) O[k] = { ...O[k], str: O[k].str + " " }; const T = [...O[k].transform]; T[4] += b.x - at(O[k]).x; O.splice(left >= 0 ? k + 1 : k, 0, { ...O[k], str: "___", transform: T, width: b.w, hasEOL: false, glue: undefined, pen: undefined, near: O[k].blank ? O[k].near : O[k], blank: say });
  }
  return O;
}
