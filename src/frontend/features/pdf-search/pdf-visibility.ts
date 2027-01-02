/* Which letters of a page a reader can really see. A PDF can hold words that nobody sees: under a black bar, white on white, outside the page, on a layer that is off, drawn with no ink. Those must never
   be found, or show in a result. So a letter only counts when what it draws can be pointed at in the picture of the page:
     A   the page as it is shown
     B   the same without the letters in question
     C   these letters alone, with nothing over them: where their ink would be
   A letter is seen where C has its ink and A differs from B there. Whatever hides it (a bar, a picture, a clip, no opacity, a mask, a layer) makes A and B the same, so nothing has to be known about how
   it was hidden. Letters that are drawn over other letters are looked at in layers, each with its own B and C. What can't be told apart isn't seen. */

/** tx, ty: where the text of the viewer has it. pdf.js gives letters that are named like a sign no width there, also when they have one, so what follows is a little further on than it says. blank: a letter that draws nothing, such as the room that Khmer fonts leave after two joined letters.
    in: it stands inside the page and the piece of it that it belongs to, and is big enough to read. odd: it can't be judged. mark: it has no width of its own, like a sign over a letter. way: which colour it has in C. */
export interface Glyph { u: string; op: number; run: number; x: number; y: number; tx: number; ty: number; size: number; /** its box, turned as the text is: a corner, the way along it and the way up */ q: Quad; in: boolean; odd: boolean; blank: boolean; /** what comes after is cut by its shape: it can't be taken out */ cut: boolean; mark: boolean; layer: number; way: number; seen: boolean }
export interface Quad { x: number; y: number; ax: number; ay: number; ux: number; uy: number }
/** lost: letters of which nothing is known. end: where annotations begin. skip: steps that are no part of the page's own text. air: steps that write nothing but spaces, and so only move the next letters on. */
export interface Trace { glyphs: Glyph[]; lost: number; end: number; skip: Uint8Array; air: Uint8Array; images: string[]; layers: number }
export interface Pictures { A: Uint8ClampedArray; B: Uint8ClampedArray; C: Uint8ClampedArray; w: number; h: number }
interface Ops { fnArray: number[]; argsArray: any[] }

type M = number[]; const mul = (a: M, b: M): M => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
/* from under a letter's line to over it, in letter sizes: enough for the signs over and under a Khmer letter */
const LOW = -0.4, HIGH = 1.05;
/* the part of it that is always the letter's own: what overlaps there is drawn over it */
const TIGHT = { a: 0.1, z: 0.9, low: 0.05, high: 0.6 };
/** As many layers as are looked at. Text over text over text over text over text is no text to read. */
const LAYERS = 4;
/* letters that are drawn into each other: the parts of a Khmer one, and signs */
const JOINED = /^[\u1780-\u17ff\p{M}\ue000-\uf8ff\ufffd]+$/u;
/* what pdf.js gives no width: u has a sign that goes on a letter */
const SIGNS = /\p{Mn}/u;
/** How much of its ink has to be seen, and how much it has to differ from what is behind it: 36 of 255 is a light grey on white. */
const SEEN = 0.7, DIFFERS = 36;
/** Letters that are smaller than this, in points and either way, are too small to read: nobody sees them, whatever ink they have. */
const LEAST = 2;

/** Where every letter of a page is drawn. It follows the steps of pdf.js the way its canvas does, so that both agree. view and [w, h]: the page on the picture, pt: how big a point is there. */
export function trace(L: Ops, O: Record<string, number>, view: M, [w, h, pt = 1]: number[], font: (id: string) => any): Trace {
  const out: Trace = { glyphs: [], lost: 0, end: L.fnArray.length, skip: new Uint8Array(L.fnArray.length), air: new Uint8Array(L.fnArray.length), images: [], layers: 0 }, zero = () => ({ m: view, t: null as M | null, x: 0, y: 0, lx: 0, ly: 0, lag: 0, lead: 0, cs: 0, ws: 0, hs: 1, rise: 0, size: 0, dir: 1, mode: 0, font: null as any, clips: [] as { m: M; b: number[] }[] });
  let s = zero(), run = 0, mask = 0, deep = 0; const kept: (typeof s)[] = [], save = () => { kept.push({ ...s }); }, back = () => { s = kept.pop() || s; }, line = (x: number, y: number) => { s.x = s.lx += x; s.y = s.ly += y; s.lag = 0; run++; };
  const inside = (q: Quad, clips: typeof s.clips) => { let n = 0; for (const i of [1 / 6, 0.5, 5 / 6]) for (const j of [0.15, 0.4, 0.65]) { const x = q.x + q.ax * i + q.ux * j, y = q.y + q.ay * i + q.uy * j; if (x >= 0 && y >= 0 && x <= w && y <= h && clips.every(({ m, b }) => { const d = m[0] * m[3] - m[1] * m[2]; if (!d) return false; const X = x - m[4], Y = y - m[5], u = (X * m[3] - Y * m[2]) / d, v = (Y * m[0] - X * m[1]) / d; return u >= Math.min(b[0], b[2]) && u <= Math.max(b[0], b[2]) && v >= Math.min(b[1], b[3]) && v <= Math.max(b[1], b[3]); })) n++; } return n >= 7; };
  for (let i = 0; i < L.fnArray.length; i++) {
    const f = L.fnArray[i], a = L.argsArray[i] || [];
    /* a mask made of text isn't text, and neither is anything that is drawn for it */
    if (f === O.beginGroup) { if (mask || a[0]?.smask) { mask++; out.skip[i] = 1; continue; } save(); deep++; if (a[0]?.bbox) s.clips = [...s.clips, { m: a[0].matrix ? mul(s.m, a[0].matrix) : s.m, b: a[0].bbox }]; continue; }
    if (f === O.endGroup) { if (mask) { mask--; out.skip[i] = 1; continue; } if (deep) { deep--; back(); } continue; }
    if (mask) { out.skip[i] = 1; continue; }
    if (f === O.beginAnnotation) { out.end = i; break; }
    switch (f) {
      case O.save: save(); break; case O.restore: back(); break; case O.transform: s.m = mul(s.m, a); break;
      case O.paintFormXObjectBegin: save(); if (a[0]) s.m = mul(s.m, a[0]); if (a[1]) s.clips = [...s.clips, { m: s.m, b: a[1] }]; break; case O.paintFormXObjectEnd: back(); break;
      case O.beginText: s.t = null; s.x = s.y = s.lx = s.ly = s.lag = 0; run++; break;
      case O.setCharSpacing: s.cs = a[0]; break; case O.setWordSpacing: s.ws = a[0]; break; case O.setHScale: s.hs = a[0] / 100; break; case O.setLeading: s.lead = -a[0]; break; case O.setTextRise: s.rise = a[0]; break; case O.setTextRenderingMode: s.mode = a[0]; break;
      case O.setFont: s.font = font(a[0]); s.dir = a[1] < 0 ? -1 : 1; s.size = Math.abs(a[1]); break;
      case O.setGState: if ((a[0] || []).some((x: any) => x[0] === "Font")) s.font = null; break;
      case O.moveText: line(a[0], a[1]); break; case O.setLeadingMoveText: s.lead = a[1]; line(a[0], a[1]); break; case O.nextLine: line(0, s.lead); break;
      case O.setTextMatrix: s.t = a[0].length ? [...a[0]] : a.slice(0, 6); s.x = s.y = s.lx = s.ly = s.lag = 0; run++; break;
      case O.paintImageXObject: case O.paintImageMaskXObject: case O.paintImageXObjectRepeat: { const id = typeof a[0] === "string" ? a[0] : typeof a[0]?.data === "string" ? a[0].data : ""; if (id) out.images.push(id); break; }
      case O.showText: {
        const F = s.font, L1: any[] = a[0] || []; if (!F || F.vertical || F.isInvalidPDFjsFont) { out.lost += L1.filter((g) => typeof g !== "number" && g.unicode?.trim()).length; break; } if (!s.size) break;
        const had = out.glyphs.length, fm = F.fontMatrix || [0.001, 0, 0, 0.001, 0, 0], wide = s.size * fm[0], hs = s.hs * s.dir, B = mul(mul(s.m, s.t || [1, 0, 0, 1, 0, 0]), [hs, 0, 0, s.dir, s.x, s.y + s.rise]), up = Math.hypot(B[2], B[3]) * s.size; let x = 0;
        let low = LOW, high = HIGH; if (F.isType3Font) { const b = F.bbox; if (b && b[3] !== b[1]) { low = Math.min(b[1] * fm[3], b[3] * fm[3], 0) - 0.05; high = Math.max(b[1] * fm[3], b[3] * fm[3]) + 0.05; } }
        const tall = F.isType3Font && (low !== LOW || high !== HIGH) ? up * (high - low - 0.1) : up, broad = tall * Math.hypot(B[0], B[1]) * Math.abs(fm[0]) / (Math.hypot(B[2], B[3]) * Math.abs(fm[3])), big = Math.min(tall, broad) >= LEAST * pt;
        for (const g of L1) {
          if (typeof g === "number") { x -= g * s.size / 1000; continue; } const adv = (g.width || 0) * wide, step = adv + ((g.isSpace ? s.ws : 0) + s.cs) * s.dir, u = g.unicode || ""; if (!u.trim()) { x += step; continue; }
          const mark = Math.abs(adv) < s.size * 0.02, x0 = mark ? x - s.size * 0.5 : x, len = mark ? s.size * 0.6 : adv, sx = B[0] * x + B[4], sy = B[1] * x + B[5], blank = g.isInFont === false && !F.missingFile, q: Quad = { x: B[0] * x0 + B[2] * low * s.size + B[4], y: B[1] * x0 + B[3] * low * s.size + B[5], ax: B[0] * len, ay: B[1] * len, ux: B[2] * (high - low) * s.size, uy: B[3] * (high - low) * s.size };
          out.glyphs.push({ u, op: i, run, x: sx, y: sy, tx: sx - B[0] * s.lag, ty: sy - B[1] * s.lag, size: up, q, in: big && inside(q, s.clips), odd: s.mode >= 4 || u.length > 6, blank, cut: s.mode >= 4, mark, layer: 0, way: 0, seen: false }); if (SIGNS.test(u)) s.lag += adv; x += step;
        }
        if (out.glyphs.length === had && !F.isType3Font) out.air[i] = 1; s.x += x * hs; break;
      }
    }
  }
  return out;
}

interface Box { x0: number; y0: number; x1: number; y1: number }
const bounds = (q: Quad, a = 0, z = 1, low = 0, high = 1): Box => { const X = [q.x + q.ax * a + q.ux * low, q.x + q.ax * z + q.ux * low, q.x + q.ax * a + q.ux * high, q.x + q.ax * z + q.ux * high], Y = [q.y + q.ay * a + q.uy * low, q.y + q.ay * z + q.uy * low, q.y + q.ay * a + q.uy * high, q.y + q.ay * z + q.uy * high]; return { x0: Math.min(...X), y0: Math.min(...Y), x1: Math.max(...X), y1: Math.max(...Y) }; };
const both = (a: Box, b: Box) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)), area = (a: Box) => (a.x1 - a.x0) * (a.y1 - a.y0);
/** Puts letters that are drawn over others in another layer, and gives text that is near other text another colour for C, so that the ink of each is its own. */
export function layers(T: Trace): void {
  const G = T.glyphs, tight = G.map((g) => bounds(g.q, TIGHT.a, TIGHT.z, (TIGHT.low - LOW) / (HIGH - LOW), (TIGHT.high - LOW) / (HIGH - LOW))), wide = G.map((g) => bounds(g.q)), size = 24, grid = new Map<number, number[]>(), over = new Map<number, Set<number>>(), next = new Map<number, Set<number>>(), pair = (m: Map<number, Set<number>>, a: number, b: number) => { if (!m.has(a)) m.set(a, new Set()); m.get(a)!.add(b); };
  G.forEach((g, i) => {
    const b = wide[i]; if (!(area(b) < 4e6)) { g.odd = true; return; } const had = new Set<number>(); for (let y = Math.floor(b.y0 / size); y <= b.y1 / size; y++) for (let x = Math.floor(b.x0 / size); x <= b.x1 / size; x++) { const k = y * 100003 + x, c = grid.get(k); if (!c) { grid.set(k, [i]); continue; } for (const j of c) if (!had.has(j)) { had.add(j); meet(i, j); } c.push(i); }
  });
  function meet(i: number, j: number) {
    const g = G[i], o = G[j]; if (g.blank || o.blank) return; if (g.mark || o.mark) { if (g.run !== o.run && both(wide[i], wide[j])) pair(next, g.run, o.run); return; } const n = both(tight[i], tight[j]), part = n / (Math.min(area(tight[i]), area(tight[j])) || 1), same = g.u === o.u && Math.hypot(g.x - o.x, g.y - o.y) < g.size * 0.12;
    if (g.run === o.run) { if (part > 0.5 && !same && !(JOINED.test(g.u) && JOINED.test(o.u))) g.odd = o.odd = true; return; } if (part > 0.2 && !same) pair(over, g.run, o.run); if (both(wide[i], wide[j])) pair(next, g.run, o.run);
  }
  /* text that what comes after is cut by stays where it is, and so does all before it: without it, the cut would be somewhere else */
  const cuts = new Set(G.filter((g) => g.cut).map((g) => g.run)); if (cuts.size) for (const g of G) if (cuts.has(g.run)) g.cut = g.odd = true;
  /* a run is text that goes on without a new place being said: taking out a part of it would move the rest. Runs come in order, and each only has to look at those before it */
  const layer = new Map<number, number>(), way = new Map<number, number>(), runs = [...new Set(G.map((g) => g.run))].sort((a, b) => a - b), mine = (m: Map<number, Set<number>>, r: number) => m.get(r) || new Set<number>(); for (const [m] of [[over], [next]]) for (const [r, S] of [...m]) for (const o of S) pair(m, o, r);
  for (const r of runs) { const no = new Set([...mine(over, r)].map((o) => layer.get(o))); let k = 0; while (no.has(k)) k++; layer.set(r, k); const used = [0, 0, 0]; for (const o of mine(next, r)) if (way.has(o) && layer.get(o) === k) used[way.get(o)!]++; way.set(r, used.indexOf(Math.min(...used))); }
  T.layers = 0; for (const g of G) { g.layer = layer.get(g.run)!; g.way = way.get(g.run)!; if (g.layer >= LAYERS) { g.odd = true; g.layer = -1; } T.layers = Math.max(T.layers, g.layer + 1); }
}
/** The colour that text of this way has in C: it takes one of red, green and blue away from white. */
export const COLOR = ["#00ffff", "#ff00ff", "#ffff00"];

/** Looks at the letters of one layer. Without ink of its own to look at (a full stop in small print, or a sign on a letter) a letter is as visible as the ones beside it: settle does those. */
export function judge(T: Trace, layer: number, P: Pictures): void {
  for (const g of T.glyphs) {
    if (g.layer !== layer) continue; g.seen = false; if (g.odd || !g.in) continue; const q = g.q, b = bounds(q), d = q.ax * q.uy - q.ay * q.ux, straight = (Math.abs(q.ay) < 0.01 && Math.abs(q.ux) < 0.01) || (Math.abs(q.ax) < 0.01 && Math.abs(q.uy) < 0.01); let own = 0, seen = 0;
    for (let y = Math.max(0, Math.floor(b.y0)), y1 = Math.min(P.h, Math.ceil(b.y1)); y < y1; y++) for (let x = Math.max(0, Math.floor(b.x0)), x1 = Math.min(P.w, Math.ceil(b.x1)); x < x1; x++) {
      const i = (y * P.w + x) * 4, k = 255 - P.C[i + g.way]; if (k < 64) continue; if (!straight) { const X = x + 0.5 - q.x, Y = y + 0.5 - q.y, s = (X * q.uy - Y * q.ux) / d, t = (Y * q.ax - X * q.ay) / d; if (s < -0.05 || s > 1.05 || t < 0 || t > 1) continue; }
      own += k; if (Math.max(Math.abs(P.A[i] - P.B[i]), Math.abs(P.A[i + 1] - P.B[i + 1]), Math.abs(P.A[i + 2] - P.B[i + 2])) >= Math.max(9, k * DIFFERS / 255)) seen += k;
    }
    (g as Glyph & { ink?: number }).ink = own / 255; g.seen = own > 0 && seen >= own * SEEN; if (!own) g.blank = true;
  }
}
/** What has too little ink to be judged, such as a full stop, a small sign or a vowel that is part of the letter before it, goes with what is next to it. */
export function settle(T: Trace): void {
  const G = T.glyphs as (Glyph & { ink?: number })[], small = (g: Glyph & { ink?: number }) => !g.odd && g.in && (g.blank || (g.ink || 0) < (g.mark ? 6 : 1.2)), was = G.map((g) => g.seen);
  G.forEach((g, i) => {
    if (was[i] || !small(g)) return; let a = i - 1, z = i + 1; while (a >= 0 && i - a < 5 && small(G[a])) a--; while (z < G.length && z - i < 5 && small(G[z])) z++;
    const by = (k: number) => !!G[k] && Math.hypot(G[k].x - g.x, G[k].y - g.y) < g.size * 3, one = by(a), two = by(z), ok = (!one || was[a]) && (!two || was[z]) && (one || two);
    g.seen = g.blank ? /^[\u17b6-\u17d3]+$/.test(g.u) && one && was[a] : g.mark ? /^[\p{M}\u1780-\u17ff]+$/u.test(g.u) && ((one && was[a]) || (two && was[z])) : (g.ink || 0) > 0 && ok;
  });
}
