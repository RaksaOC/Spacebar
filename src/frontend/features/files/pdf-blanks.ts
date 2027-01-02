/* Lines to write on. A PDF only draws them: behind "Name:", under a question, above a signature. In Word they become rows of underscores (or dots) as wide as the drawn line,
   so an exam or a form can still be filled in, by hand or on the computer. */
import { natural } from "./pdf-look.js";
import type { Ink } from "./pdf-look.js";
import type { Run } from "./pdf-tools.js";

/** a line to write on; z: the size of the text it belongs to; y: where that text stands */
export interface Blank { /** stands under another one: a column of its own */ col?: boolean; x: number; y: number; w: number; z: number; c?: string; dots?: boolean; /** a box to tick: the sign for it */ s?: string; /** how many boxes side by side */ n?: number; /** a fraction, as a formula */ tex?: string; top?: number; low?: number }
/** a drawn box or ring; full: filled with a colour */
export interface Tick { x: number; y: number; w: number; h: number; round: boolean; full: boolean; c: string }
type Line = { x: number; y: number; w: number; c?: string; dots?: boolean };
type Word = { a: number; b: number; y: number; z: number; s: string };

const words = (ink: Ink): Word[] => ink.said.filter((e) => e.s.trim() && Math.abs(e.z) > 3).map((e) => { const n = e.s.length, a = e.own ? e.own[0] : e.x + e.w * (n - e.s.trimStart().length) / n, b = e.own ? e.own[1] : e.x + e.w * e.s.trimEnd().length / n; return { a, b: Math.max(a, b), y: e.y, z: Math.abs(e.z), s: e.s.trim() }; });

/** rows of small dots or dashes are one dotted line */
function dotted(ink: Ink): Line[] {
  const D = ink.art.filter((a) => a.k === "plain" && a.h < 1.6 && a.w < 8).map((a) => ({ x: a.x, y: a.y + a.h / 2, w: a.w })).sort((p, q) => Math.abs(p.y - q.y) > .4 ? p.y - q.y : p.x - q.x), O: Line[] = []; let n = 0, last: Line | null = null;
  const shut = () => { if (last && n > 11 && last.w > 14) O.push(last); last = null; n = 0; };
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
  /* under a line of a row, as in a list of who signs: it belongs to its own row, though the name ends earlier */ for (const q of [...rest]) { const as = row.find((r) => r.w > 40 && Math.abs(r.x - q.x) < 3 && Math.abs(r.w - q.w) < 3 && Math.abs(r.y - q.y) < 60), e = as && W.filter((e) => q.y - e.y > -e.z * .3 && q.y - e.y < e.z * .45 && e.b < q.x && q.x - e.b < 150).sort((p, r) => r.b - p.b)[0]; if (e) { row.push({ ...q, y: e.y, z: e.z }); rest.splice(rest.indexOf(q), 1); } }
  for (const q of row) if (q.w > 40 && row.some((r) => Math.abs(r.x - q.x) < 3 && Math.abs(r.w - q.w) < 3 && Math.abs(r.y - q.y) > 8 && Math.abs(r.y - q.y) < 60)) q.col = true;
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
  for (const t of [...boxes(ink, W), ...fractions(ink, W)]) row.push(t);
  const gone = [...row, ...own]; ink.flat = ink.flat.filter((q) => !gone.some((b) => Math.abs(b.x - q.x) < 1.5 && Math.abs(b.w - q.w) < 1.5 && Math.abs(b.y - q.y) < b.z * .5)); return { row, own };
}

/** a number, a line and a number under it, in a row of text */
function fractions(ink: Ink, W: Word[]): Blank[] {
  const O: Blank[] = [], sum = /^[\d\u17e0-\u17e9a-z+\-\u2212\u00d7.,() ]+$/i, seen = new Set<string>();
  for (const q of ink.flat) {
    if (q.w < 4 || q.w > 90) continue; const key = [q.x, q.y].map((v) => Math.round(v)).join(); if (seen.has(key)) continue; seen.add(key);
    const on = (e: Word) => e.a > q.x - 1.5 && e.b < q.x + q.w + 1.5, up = W.filter((e) => on(e) && q.y - e.y > -e.z * .05 && q.y - e.y < e.z * .9), low = W.filter((e) => on(e) && e.y - q.y > e.z * .5 && e.y - q.y < e.z * 1.5), flat = (L: Word[]) => L.length > 0 && L.every((e) => Math.abs(e.y - L[0].y) < 1), mid = (L: Word[]) => (Math.min(...L.map((e) => e.a)) + Math.max(...L.map((e) => e.b))) / 2;
    if (!flat(up) || !flat(low) || Math.abs(mid(up) - q.x - q.w / 2) > 2.5 || Math.abs(mid(low) - q.x - q.w / 2) > 2.5) continue;
    const say = (L: Word[]) => L.sort((p, r) => p.a - r.a).map((e) => e.s).join(""), a = say(up), b = say(low); if (!sum.test(a) || !sum.test(b) || a.length > 14 || b.length > 14) continue;
    /* the text it stands in is as high as its line */ const e = W.filter((e) => !up.includes(e) && !low.includes(e) && e.y - q.y > e.z * .05 && e.y - q.y < e.z * .6 && (Math.abs(e.b - q.x) < 30 || Math.abs(e.a - q.x - q.w) < 30)).sort((p, r) => Math.min(Math.abs(p.b - q.x), Math.abs(p.a - q.x - q.w)) - Math.min(Math.abs(r.b - q.x), Math.abs(r.a - q.x - q.w)))[0]; if (!e) continue;
    O.push({ x: q.x, y: e.y, w: q.w, z: e.z, tex: `\\frac{${a.replace(/[\u17e0-\u17e9]+/g, "\\text{$&}")}}{${b.replace(/[\u17e0-\u17e9]+/g, "\\text{$&}")}}`, top: up[0].y, low: low[0].y });
  }
  for (const f of O) ink.flat = ink.flat.filter((q) => !(Math.abs(q.x - f.x) < 1 && Math.abs(q.w - f.w) < 1 && q.y > f.top! - 2 && q.y < f.low!)); return O;
}

/** squares and rings beside a text, empty or ticked. Squares side by side are for the letters of a number, one in each: they stay as they are */
function boxes(ink: Ink, W: Word[]): Blank[] {
  const O: Blank[] = [], T = ink.ticks.filter((t) => t.w < 17 && Math.abs(t.w - t.h) < 1.2).filter((t, i, A) => A.findIndex((q) => Math.abs(q.x - t.x) < 1 && Math.abs(q.y - t.y) < 1 && Math.abs(q.w - t.w) < 2) === i), within = (a: { x: number; y: number; w: number }, t: Tick) => a.x > t.x + .4 && a.y > t.y + .4 && a.x + a.w < t.x + t.w - .4 && a.y < t.y + t.w;
  for (const t of T) {
    if (T.some((q) => q !== t && Math.abs(q.y - t.y) < 2 && Math.abs(q.x - t.x) < t.w + 1.5 && Math.abs(q.w - t.w) < 2) || T.some((q) => within(t, q)) || W.some((e) => e.a < t.x + t.w - 1 && e.b > t.x + 1 && e.y > t.y && e.y < t.y + t.w + 2)) continue;
    const on = ink.art.some((a) => a.k !== "img" && a.w > t.w * .25 && a.w < t.w * .9 && a.h > t.w * .2 && within(a, t)); if (t.full && !on) continue;
    const E = W.filter((e) => e.y > t.y + t.w * .5 && e.y < t.y + t.w + e.z * .35 && e.z < t.w * 3), right = E.filter((e) => e.a > t.x + t.w - 1 && e.a - t.x - t.w < e.z * 1.6).sort((p, q) => p.a - q.a)[0], left = E.filter((e) => e.b < t.x + 1 && t.x - e.b < e.z * 1.6).sort((p, q) => q.b - p.b)[0], e = right || left; if (!e) continue;
    if (t.full) for (const L of [ink.fills, ink.bars]) for (let i = L.length - 1; i >= 0; i--) if (Math.abs(L[i].x - t.x) < 2 && Math.abs(L[i].y - t.y) < 2 && Math.abs(L[i].w - t.w) < 3) L.splice(i, 1);
    O.push({ x: t.x, y: e.y, w: t.w, z: e.z, s: t.round ? (on ? "\u25c9" : "\u25cb") : on ? "\u2611" : "\u2610" });
  }
  return [...O, ...letterboxes(ink, W)];
}

/** boxes side by side after a text, one for each letter or digit, with nothing in them yet */
function letterboxes(ink: Ink, W: Word[]): Blank[] {
  const O: Blank[] = [], T = ink.ticks.filter((t, i, A) => !t.full && !t.round && t.w > 8 && t.w < 30 && t.h > 8 && t.h < 32 && A.findIndex((q) => Math.abs(q.x - t.x) < 1 && Math.abs(q.y - t.y) < 1 && Math.abs(q.w - t.w) < 2) === i).sort((p, q) => Math.abs(p.y - q.y) > 1 ? p.y - q.y : p.x - q.x);
  for (let i = 0; i < T.length;) {
    let k = i + 1; while (k < T.length && Math.abs(T[k].y - T[i].y) < 1 && Math.abs(T[k].w - T[i].w) < 1.5 && Math.abs(T[k].h - T[i].h) < 1.5 && T[k].x - T[k - 1].x - T[k - 1].w < 6) k++;
    const G = T.slice(i, k), a = G[0].x, b = G[G.length - 1].x + G[0].w, t = G[0]; i = k; if (G.length < 2 || W.some((e) => e.a < b - 1 && e.b > a + 1 && e.y > t.y && e.y < t.y + t.h + 2) || T.some((q) => !G.includes(q) && q.x < b && q.x + q.w > a && Math.abs(q.y - t.y) < t.h + 1.5)) continue;
    const e = W.filter((e) => e.y > t.y + t.h * .4 && e.y < t.y + t.h + 2 && e.b < a + 2 && a - e.b < 60).sort((p, q) => q.b - p.b)[0]; if (e) O.push({ x: a, y: e.y, w: b - a, z: Math.min(t.h * 1.1, e.z * 1.5), s: "\u2610", n: G.length });
  }
  return O;
}

/** empty frames beside the text, as for a photo: each as a picture to lie under the text */
export function framesOf(ink: Ink): { x: number; y: number; w: number; h: number; src: string }[] {
  const W = words(ink), T = ink.ticks.filter((t, i, A) => !t.full && !t.round && t.w > 45 && t.h > 40 && A.findIndex((q) => Math.abs(q.x - t.x) < 2 && Math.abs(q.y - t.y) < 2 && Math.abs(q.w - t.w) < 4) === i), on = (t: Tick, x: number, y: number) => x > t.x + 1 && x < t.x + t.w - 1 && y > t.y + 1 && y < t.y + t.h - 1;
  /* and a frame round text and a picture: four lines, nothing else that is drawn in between */ const round = ink.flat.filter((t) => t.w > 150).flatMap((t) => { const d = ink.flat.filter((d) => d.y > t.y + 80 && Math.abs(d.x - t.x) < 2 && Math.abs(d.w - t.w) < 3).sort((p, q) => p.y - q.y)[0], post = (x: number) => d && ink.ups.some((u) => Math.abs(u.x - x) < 2 && u.y < t.y + 3 && u.y + u.h > d.y - 3); if (!d || !post(t.x) || !post(t.x + t.w)) return []; const q = { x: t.x, y: t.y, w: t.w, h: d.y - t.y, c: t.c || "#000000" }, on = (x: number, y: number) => x > q.x + 3 && x < q.x + q.w - 3 && y > q.y + 3 && y < q.y + q.h - 3;
    return (ink.figs || []).some((f) => on(f.x, f.y) && on(f.x + f.w, f.y + f.h)) && new Set(W.filter((e) => on(e.a, e.y - 2)).map((e) => Math.round(e.y / 3))).size > 1 && !ink.ups.some((u) => on(u.x, u.y + u.h / 2) && u.h > q.h * .5) && !ink.flat.some((f) => on(f.x + f.w / 2, f.y) && f.w > q.w * .8) ? [q] : []; });
  return [...round, ...T.filter((t) => { const own = W.filter((e) => on(t, (e.a + e.b) / 2, e.y - 2)); return new Set(own.map((e) => Math.round(e.y / 3))).size < 4 && W.some((e) => !own.includes(e) && e.y > t.y && e.y < t.y + t.h && (e.b < t.x + 2 || e.a > t.x + t.w - 2)) && !ink.art.some((a) => on(t, a.x + a.w / 2, a.y + a.h / 2) && a.w < t.w - 3) && !T.some((q) => q !== t && q.x < t.x + t.w + 2 && q.x + q.w > t.x - 2 && q.y < t.y + t.h + 2 && q.y + q.h > t.y - 2) && !(ink.figs || []).some((f) => on({ ...t, x: f.x, y: f.y, w: f.w, h: f.h }, t.x + t.w / 2, t.y + t.h / 2)); })].map((t) => { const c = document.createElement("canvas"), g = c.getContext("2d")!; c.width = Math.round((t.w + 1) * 3); c.height = Math.round((t.h + 1) * 3); g.strokeStyle = t.c; g.lineWidth = 2; g.strokeRect(1.5, 1.5, c.width - 3, c.height - 3); return { x: t.x, y: t.y, w: t.w + 1, h: t.h + 1, src: c.toDataURL("image/png") }; });
}

/** the text of a line to write on: as many signs as it is wide, and the rest as room between them */
export function written(b: Blank, z = b.z): Run {
  if (b.tex) return { x: b.x, y: b.y, w: b.w, z, s: b.tex, b: false, i: false, m: false, u: false, k: false, tex: true, blank: true };
  if (b.n) { const r = { x: b.x, y: b.y, w: b.w, z: b.z, s: b.s!.repeat(b.n), b: false, i: false, m: false, u: false, k: false, f: "Segoe UI Symbol", blank: true }, w = natural([r]); return { ...r, ...(w != null ? { snug: Math.round((w - b.w) / b.n * 20) / 20 } : {}) }; }
  if (b.s) return { x: b.x, y: b.y, w: b.w, z, s: b.s, b: false, i: false, m: false, u: false, k: false, f: "Segoe UI Symbol", blank: true };
  const one = Math.round(z * 2) / 2 * (b.dots ? .25 : .5), n = Math.max(3, Math.floor(b.w / one)); return { x: b.x, y: b.y, w: b.w, z, s: (b.dots ? "." : "_").repeat(n), b: false, i: false, m: false, u: false, k: false, f: "Times New Roman", c: b.c, ...(b.col ? { col: true } : {}), snug: -Math.floor(Math.max(0, b.w - n * one) / n * 20) / 20, blank: true };
}

/** the pieces of text of a page with the lines of its rows put between them */
export function between(items: any[], row: Blank[], ink: Ink, v: any): any[] {
  const O = [...items], bare = (s: string) => s.replace(/\s/g, ""), at = (i: any) => { const [x, y] = v.convertToViewportPoint(i.transform[4], i.transform[5]); return { x, y, b: x + i.width }; };
  for (const b of row) if (b.tex) for (let k = 0; k < O.length; k++) { const i = O[k]; if (!i.transform || !i.str?.trim()) continue; const p = at(i), end = p.x + i.width * i.str.trimEnd().length / i.str.length; if (p.x > b.x - 2.5 && end < b.x + b.w + 2.5 && (Math.abs(p.y - b.top!) < 1.5 || Math.abs(p.y - b.low!) < 1.5)) O[k] = { ...i, str: "", width: 0 }; }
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
