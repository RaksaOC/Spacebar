import type { Block, Run } from "./pdf-tools.ts";
import type { Ink } from "./pdf-look.ts";

interface Area { i: number; j: number; tall: number; wide: number; R: Run[]; V?: number[] }
interface Net { X: number[]; Y: number[]; areas: Area[]; loose?: boolean; open?: boolean; rims?: string[][]; /** the lines round each cell, when some are not there */ sides?: string[][]; at: (x: number, y: number) => Area | undefined }
type Joined = Pick<Block, "cells" | "spans" | "tall" | "bands" | "cols" | "ruled" | "open" | "laned" | "rims"> & { rows: string[][] };

const pieces = (ink: Ink) => ink.said.flatMap((e) => (e.parts ? e.parts.map((q) => ({ ...e, ...q })) : [e]));
const apart = (V: number[], gap: number) => V.sort((p, q) => p - q).filter((v, i, a) => !i || v - a[i - 1] > gap);
const said = (R: Run[]) => R.map((r) => r.s).join("").replace(/\s+/g, " ").trim();
const spot = (r: Run) => [r.x + Math.min(2, r.w / 2), r.y - r.z * .3] as const;

function wall(ink: Ink, x: number, y: number) {
  const S = ink.ups.filter((u) => Math.abs(u.x - x) <= 3).sort((p, q) => p.y - q.y); let t = NaN, b = NaN;
  for (const u of S) { if (!(u.y <= b + 5)) { if (t <= y && b >= y) break; t = u.y; b = u.y + u.h; } else b = Math.max(b, u.y + u.h); }
  return t <= y && b >= y ? { t, b } : null;
}

export function netIn(ink: Ink, x0: number, x1: number, t: number, b: number): Net | null {
  const U = ink.ups.filter((u) => u.x > x0 - 3 && u.x < x1 + 3 && Math.min(b, u.y + u.h) - Math.max(t, u.y) > 4), X = apart(U.map((u) => u.x), 3), flat = ink.flat.filter((f) => f.y > t - 3 && f.y < b + 3 && f.x < x1 + 3 && f.x + f.w > x0 - 3);
  /* a coloured row, such as a heading, ends without a line: the edge of its colour, over the whole width, is one */
  const tint = ink.fills.filter((f) => f.h > 6 && f.h < (b - t) * .6 && f.w > 6 && f.x < x1 - 3 && f.x + f.w > x0 + 3 && f.y > t - 4 && f.y + f.h < b + 4 && !/^#f{6}$/i.test(f.c)), rim: typeof flat = []; for (const y of apart(tint.flatMap((f) => [f.y, f.y + f.h]), 2)) {
    if (y < t + 6 || y > b - 6 || flat.some((f) => Math.abs(f.y - y) <= 4) || rim.some((f) => Math.abs(f.y - y) <= 6)) continue; let to = x0 + 3; for (const f of tint.filter((f) => Math.abs(f.y - y) < 2 || Math.abs(f.y + f.h - y) < 2).sort((p, q) => p.x - q.x)) if (f.x <= to + 3) to = Math.max(to, f.x + f.w); if (to > x1 - 4) rim.push({ x: x0, y, w: x1 - x0 }); }
  flat.push(...rim);
  const over = (y: number, j: number) => [.1, .3, .5, .7, .9].every((k) => { const x = X[j] + (X[j + 1] - X[j]) * k; return flat.some((f) => Math.abs(f.y - y) <= 3 && f.x <= x && f.x + f.w >= x); });
  const w = X.length - 1, Y = apart(flat.map((f) => f.y), 3).filter((y) => X.slice(1).some((_, j) => over(y, j))), n = Y.length - 1;
  if (w < 2 || n < 2 || w > 40 || n > 400) return null; for (const y of [Y[0], Y[n]]) if (!X.slice(1).every((_, j) => over(y, j))) return null;
  const areas: Area[] = [], map: (Area | undefined)[][] = Y.slice(1).map(() => Array(w).fill(undefined)), up = (i: number, j: number) => { const y = (Y[i] + Y[i + 1]) / 2; return U.some((u) => Math.abs(u.x - X[j]) <= 3 && u.y <= y && u.y + u.h >= y); };
  for (let i = 0; i < n; i++) for (let j = 0; j < w; j++) {
    if (map[i][j]) continue; let wide = 1, tall = 1; while (j + wide < w && !up(i, j + wide)) wide++; while (i + tall < n && !over(Y[i + tall], j)) tall++;
    const a: Area = { i, j, tall, wide, R: [] };
    for (let k = i; k < i + tall; k++) for (let m = j; m < j + wide; m++) { if (map[k][m] || (m > j && up(k, m)) || (k > i && over(Y[k], m))) return null; map[k][m] = a; }
    for (let k = i; k < i + tall; k++) if (!up(k, j) || !up(k, j + wide)) return null;
    for (let m = j; m < j + wide; m++) if (!over(Y[i], m) || !over(Y[i + tall], m)) return null;
    areas.push(a);
  }
  return { X, Y, areas, at: (x, y) => { const i = Y.findIndex((v, k) => k < n && y >= v && y < Y[k + 1]), j = X.findIndex((v, k) => k < w && x >= v - 1 && x < X[k + 1] - 1); return i < 0 || j < 0 ? undefined : map[i][j]; } };
}

/** a table that runs on over the end of a page: its first or last row there has no line above or below it, only its sides */
function carried(ink: Ink, N: Net, x0: number, x1: number, t: number, b: number): Net | null {
  const reach = (y: number) => N.X.every((x) => { const w = ink.ups.filter((u) => Math.abs(u.x - x) <= 3); return w.some((u) => Math.abs(u.y - y) < 4 || Math.abs(u.y + u.h - y) < 4); }), text = (p: number, q: number) => ink.said.some((e) => e.s.trim() && !e.hid && e.x > x0 - 2 && e.x < x1 && e.y - e.z * .3 > p && e.y - e.z * .3 < q);
  const more = [[t, N.Y[0]], [N.Y[N.Y.length - 1], b]].flatMap(([p, q], i) => (q - p > 9 && reach(i ? q : p) && text(p, q) ? [{ x: x0, y: i ? q : p, w: x1 - x0 }] : [])); if (!more.length) return null;
  return netIn({ ...ink, flat: [...ink.flat, ...more] }, x0, x1, t, b);
}
export function net(ink: Ink, r: { x: number; x2: number; y: number; z: number }, page: { w: number; h: number }, plain?: boolean): Net | null {
  const y = r.y - r.z * .3, X = apart(ink.ups.filter((u) => u.y <= y && u.y + u.h >= y).map((u) => u.x), 3); if (X.length < 2) return null;
  for (const x0 of X.filter((x) => x <= r.x + 2)) for (const x1 of X.filter((x) => x >= r.x2 - 2).reverse()) {
    const a = wall(ink, x0, y), b = wall(ink, x1, y); if (!a || !b || Math.abs(a.t - b.t) > 4 || Math.abs(a.b - b.b) > 4 || (/* a line round the whole page */ X.length < 4 && x1 - x0 > page.w * .85 && a.b - a.t > page.h * .85)) continue;
    const N0 = netIn(ink, x0, x1, a.t, a.b), N = (N0 && carried(ink, N0, x0, x1, a.t, a.b)) || N0; if (N) return plain || N.areas.some((q) => q.tall > 1) ? N : null;
  }
  return null;
}

/** level lines that are drawn in one piece for each column, as whole lines */
const long = new WeakMap<Ink, Ink["flat"]>();
export function whole(ink: Ink) {
  const old = long.get(ink); if (old) return old; const O: Ink["flat"] = []; for (const f of [...ink.flat].sort((p, q) => p.x - q.x)) { const e = O.find((q) => Math.abs(q.y - f.y) < .3 && f.x - q.x - q.w < 2 && f.x > q.x); if (e) e.w = Math.max(e.w, f.x + f.w - e.x); else O.push({ ...f }); }
  long.set(ink, O); return O;
}
export function belts(ink: Ink, r: { x: number; x2: number; y: number; z: number }): Net | null {
  const y = r.y - r.z * .3, flat = whole(ink), own = flat.filter((f) => f.x <= r.x + 2 && f.x + f.w >= r.x2 - 2);
  for (const f of own.filter((q) => q.y < y && y - q.y < r.z * 5)) {
    const x0 = f.x, x1 = f.x + f.w, all = apart(flat.filter((q) => Math.abs(q.x - x0) < 2 && Math.abs(q.x + q.w - x1) < 2).map((q) => q.y), 3), k = all.findIndex((v) => Math.abs(v - f.y) <= 3); let a = k, b = k;
    while (a > 0 && all[a] - all[a - 1] < r.z * 6) a--; while (b < all.length - 1 && all[b + 1] - all[b] < r.z * 6) b++;
    const Y = all.slice(a, b + 1), n = Y.length - 1; if (n < 3 || y > Y[n] || ink.ups.some((u) => u.x > x0 + 3 && u.x < x1 - 3 && u.y < Y[n] - 2 && u.y + u.h > Y[0] + 2)) continue;
    const row = (v: number) => Y.findIndex((q, i) => i < n && v >= q && v < Y[i + 1]), T = pieces(ink).map((e) => ({ a: e.x, b: e.x + e.w, y: e.y, i: row(e.y - r.z * .3) })).filter((e) => e.i >= 0 && e.b > x0 && e.a < x1).sort((p, q) => p.a - q.a); if (!T.length) continue;
    const X = [x0]; let end = T[0].b; for (const e of T) { if (e.a - end > r.z * .7) X.push((end + e.a) / 2); end = Math.max(end, e.b); } X.push(x1);
    const w = X.length - 1, wide = (E: typeof T) => new Set(E.map((e) => X.findIndex((v, j) => j < w && e.a >= v - 1 && e.a < X[j + 1] - 1))).size, full = Y.slice(1).map((_, i) => wide(T.filter((e) => e.i === i))), packed = Y.slice(1).some((_, i) => { const E = T.filter((e) => e.i === i); return apart(E.map((e) => e.y).filter((v) => wide(E.filter((e) => Math.abs(e.y - v) < 2)) >= Math.min(3, w)), r.z * .6).length > 1; }); if (w < 2 || packed || full.some((c) => !c) || full.filter((c) => c > 1).length < n * .8) continue;
    const map = Y.slice(1).map((_, i) => Array.from({ length: w }, (_, j): Area => ({ i, j, tall: 1, wide: 1, R: [] })));
    return { X, Y, areas: map.flat(), open: true, at: (x, v) => { const i = row(v), j = X.findIndex((q, k) => k < w && x >= q - 1 && x < X[k + 1] - 1); return i < 0 || j < 0 ? undefined : map[i][j]; } };
  }
  return null;
}

/** a table with lines between its columns and rows, but none at its left and right side */
export function bays(ink: Ink, r: { x: number; x2: number; y: number; z: number }): Net | null {
  const y = r.y - r.z * .3, rows: { y: number; a: number; b: number; c?: string }[] = []; for (const f of [...ink.flat].sort((p, q) => p.x - q.x)) { const e = rows.findLast((q) => Math.abs(q.y - f.y) < 1.5 && f.x <= q.b + 3 && f.x + f.w >= q.a - 3); if (e) e.b = Math.max(e.b, f.x + f.w); else rows.push({ y: f.y, a: f.x, b: f.x + f.w, c: f.c }); }
  for (const f of rows.filter((q) => q.a <= r.x + 2 && q.b >= r.x2 - 2 && q.y < y).sort((p, q) => q.y - p.y).slice(0, 4)) {
    const all = rows.filter((q) => Math.abs(q.a - f.a) < 3 && Math.abs(q.b - f.b) < 3).sort((p, q) => p.y - q.y).filter((q, i, L) => !i || q.y - L[i - 1].y > 3), k = all.findIndex((q) => Math.abs(q.y - f.y) <= 3), post = (i: number) => ink.ups.some((u) => { if (u.x < f.a + 6 || u.x > f.b - 6 || u.y > all[i].y + 4 || u.y + u.h < all[i].y) return false; /* it may be drawn in pieces, one for each small row */ const W = wall(ink, u.x, (all[i].y + all[i + 1].y) / 2) || wall(ink, u.x, (all[i].y + all[i + 1].y) / 2 - 3); return !!W && W.t < all[i].y + 4 && W.b > all[i + 1].y - 4; });
    let a = k, b = k; while (b + 1 < all.length && post(b)) b++; while (a > 0 && post(a - 1)) a--; if (b - a < 2 || y > all[b].y) continue; const t = all[a].y, low = all[b].y;
    if (ink.ups.some((u) => (Math.abs(u.x - f.a) <= 4 || Math.abs(u.x - f.b) <= 4) && Math.min(low, u.y + u.h) - Math.max(t, u.y) > 4)) continue;
    const N = netIn({ ...ink, ups: [...ink.ups, { x: f.a, y: t, h: low - t }, { x: f.b, y: t, h: low - t }] }, f.a, f.b, t, low); if (!N) continue; const w = N.X.length - 1, hue = (c?: string) => (/^#[\da-f]{6}$/i.test(c || "") ? c!.slice(1).toUpperCase() : ""), c0 = hue(f.c);
    const sides = N.Y.slice(1).map(() => Array(w).fill("")); for (const q of N.areas) for (let i = q.i; i < q.i + q.tall; i++) sides[i][q.j] = (i === q.i ? "t" + c0 : "") + (i === q.i + q.tall - 1 ? "b" + c0 : "") + (q.j ? "l" + c0 : "") + (q.j + q.wide < w ? "r" + c0 : ""); return { ...N, sides };
  }
  return null;
}
/** two coloured cells side by side without any lines, one taller than the other: a heading band with a box of text beside it. What stands under the short one is in the table too */
export function slabs(ink: Ink, r: { x: number; x2: number; y: number; z: number }): Net | null {
  const y = r.y - r.z * .3, F = ink.fills.filter((f) => f.w > r.z * 6 && f.h > r.z * 1.4), T = pieces(ink);
  for (const a of F) for (const b of F) {
    if (a === b || Math.abs(a.x + a.w - b.x) > 4 || Math.abs(a.y - b.y) > 5 || Math.abs(a.h - b.h) < r.z * 2.5) continue; const top = Math.min(a.y, b.y), low = Math.max(a.y + a.h, b.y + b.h), mid = Math.min(a.y + a.h, b.y + b.h), x0 = a.x, x1 = b.x, x2 = b.x + b.w, right = b.h > a.h, big = right ? b : a;
    if (y < top || y > mid || r.x < x0 - 1 || r.x > x2) continue; const In = T.filter((e) => e.y - r.z * .3 > top && e.y - r.z * .3 < low && e.x + e.w > x0 && e.x < x2); if (In.some((e) => e.x < x1 - 2 && e.x + e.w > x1 + 2) || apart(In.filter((e) => e.x >= big.x - 1 && e.x < big.x + big.w).map((e) => e.y), 3).length < 3 || F.some((f) => f !== a && f !== b && f.x < x2 - 2 && f.x + f.w > x0 + 2 && f.y < low - 2 && f.y + f.h > top + 2)) continue;
    const tall: Area = { i: 0, j: right ? 1 : 0, tall: 2, wide: 1, R: [] }, one: Area = { i: 0, j: right ? 0 : 1, tall: 1, wide: 1, R: [] }, two: Area = { ...one, i: 1, R: [] }, X = [x0, x1, x2], Y = [top, mid, low];
    return { X, Y, areas: [one, tall, two], open: true, loose: true, at: (x, v) => (v < top || v >= low || x < x0 - 1 || x >= x2 ? undefined : (x >= x1 - 1) === right ? tall : v < mid ? one : two) };
  }
  return null;
}

export function striped(ink: Ink, r: { x: number; x2: number; y: number; z: number }, least = 4): { t: number; b: number } | null {
  const rows: { y: number; a: number; b: number }[] = []; for (const f of [...ink.flat].sort((p, q) => p.x - q.x)) { const e = rows.find((q) => Math.abs(q.y - f.y) < 1.5 && f.x <= q.b + 3 && f.x + f.w >= q.a - 3); if (e) e.b = Math.max(e.b, f.x + f.w); else rows.push({ y: f.y, a: f.x, b: f.x + f.w }); }
  for (const f of rows.filter((q) => q.a <= r.x + 2 && q.b >= r.x2 - 2 && q.y < r.y && r.y - q.y < r.z * 5)) {
    const Y = apart(rows.filter((q) => Math.abs(q.a - f.a) < 3 && Math.abs(q.b - f.b) < 3).map((q) => q.y), 3), t = Y[0], b = Y[Y.length - 1];
    if (Y.length >= least && Math.abs(t - f.y) < 3 && !ink.ups.some((u) => u.x > f.a + 3 && u.x < f.b - 3 && u.y < b - 2 && u.y + u.h > t + 2)) return { t, b };
  }
  return null;
}

function between(T: ReturnType<typeof pieces>, posts: number[], z: number): number[] | null {
  const rows = apart(T.map((e) => e.y), z * .45), few = rows.length > 8 ? 1 : 0, cover = (x: number) => rows.filter((y) => T.some((e) => Math.abs(e.y - y) <= z * .45 && e.x < x && e.x + e.w > x)).length, E = [...new Set(T.flatMap((e) => [e.x, e.x + e.w]))].sort((p, q) => p - q), free: { a: number; b: number }[] = [];
  if (rows.length < 4) return null; for (let i = 1; i < E.length; i++) if (cover((E[i - 1] + E[i]) / 2) <= few) { const f = free[free.length - 1]; if (f && f.b === E[i - 1]) f.b = E[i]; else free.push({ a: E[i - 1], b: E[i] }); }
  const O = free.filter((f) => f.b - f.a > z * .6 || posts.some((x) => x >= f.a && x <= f.b)).map((f) => posts.find((x) => x >= f.a - 1 && x <= f.b + 1) ?? (f.a + f.b) / 2); return posts.every((x) => O.includes(x)) ? O : null;
}

export function seams(ink: Ink, r: { x: number; x2: number; y: number; z: number }): Net | null {
  const z = r.z, lines: { y: number; S: { a: number; b: number }[] }[] = []; for (const f of [...ink.flat].sort((p, q) => p.x - q.x)) { const s = { a: f.x, b: f.x + f.w }, e = lines.find((q) => Math.abs(q.y - f.y) < 1.5 && s.a <= Math.max(...q.S.map((k) => k.b)) + 3); if (e) e.S.push(s); else lines.push({ y: f.y, S: [s] }); }
  const ends = (q: (typeof lines)[0]) => [q.S[0].a, Math.max(...q.S.map((s) => s.b))], f = lines.filter((q) => { const [a, b] = ends(q); return a <= r.x + 2 && b >= r.x2 - 2 && q.y < r.y - z * .3 && r.y - q.y < z * 5; }).sort((p, q) => q.y - p.y)[0]; if (!f) return null;
  const [x0, x1] = ends(f), all = lines.filter((q) => { const [a, b] = ends(q); return q.y >= f.y && Math.abs(a - x0) < 3 && Math.abs(b - x1) < 3; }).sort((p, q) => p.y - q.y), T = pieces(ink).filter((e) => e.s.trim() && e.x + e.w > x0 && e.x < x1);
  const within = (i: number) => T.filter((e) => e.y - z * .3 > all[i].y && e.y - z * .3 < all[i + 1].y); const parted = (E: typeof T) => E.some((e) => { const on = E.filter((q) => Math.abs(q.y - e.y) < z * .45 && q.x > e.x + 1); return on.length > 0 && Math.min(...on.map((q) => q.x)) - e.x - e.w > z * .6; }); let n = 0; while (n + 1 < all.length && parted(within(n))) n++;
  const inner = all.slice(0, n + 1).map((q) => apart(q.S.flatMap((s) => (s.b - s.a > 3 ? [s.a, s.b] : [])).filter((x) => x > x0 + 4 && x < x1 - 4), 3)), inside = ink.ups.filter((u) => u.x > x0 + 3 && u.x < x1 - 3 && u.y < all[n].y - 2 && u.y + u.h > all[0].y + 2), posts = apart(inside.map((u) => u.x), 3), lane = posts.length && n > 2 ? between(T.filter((e) => e.y > all[0].y && e.y - z * .3 < all[n].y), posts, z) : null, has = (i: number, x: number) => !!lane || inner[i].some((v) => Math.abs(v - x) <= 3); if (posts.length && (!lane || posts.some((x) => { const w = wall(ink, x, (all[0].y + all[1].y) / 2); return !w || w.t > all[0].y + 4 || w.b < all[n].y - 4; }))) return null; const cuts = lane || apart(inner.flat(), 3).filter((x) => inner.filter((_, i) => has(i, x)).length >= (n + 1) * .6);
  let open = false, foot = all[n].y; if (n === all.length - 1 && !lane) for (;;) { const next = T.filter((e) => e.y - z * .3 > foot + 1 && e.y < foot + z * 2.4), y = Math.min(...next.map((e) => e.y)), row = T.filter((e) => Math.abs(e.y - y) < z * .45), low = Math.max(...row.map((e) => e.y)); if (!row.length || row.some((e) => cuts.some((x) => e.x < x - 2 && e.x + e.w > x + 2)) || new Set(row.map((e) => cuts.filter((x) => x < e.x + e.w / 2).length)).size < 3) break; foot = low + z * .5; open = true; }
  if (open) { all.splice(n + 1, 0, { y: foot, S: [] }); inner.push([...cuts]); n++; }
  if (n < 3 || cuts.length < 2) return null;
  const X = [x0, ...cuts, x1], w = X.length - 1, Y: number[] = [], areas: Area[] = [], map: Area[][] = [], rims: string[][] = [];
  for (let i = 0; i < n; i++) {
    const E = within(i), lanes: { j: number; wide: number; V: number[] }[] = [], at = Y.length; for (let j = 0; j < w; j++) { const joint = j > 0 && (!has(i, X[j]) || !has(i + 1, X[j]) || E.some((e) => e.x < X[j] - 2 && e.x + e.w > X[j] + 2)); if (joint) lanes[lanes.length - 1].wide++; else lanes.push({ j, wide: 1, V: [] }); }
    for (const l of lanes) { const own = E.filter((e) => e.x + e.w / 2 >= X[l.j] && e.x + e.w / 2 < X[l.j + l.wide]); l.V = apart(own.map((e) => e.y), z * .45); for (const y of l.V) { let end = Infinity; if (!lane) for (const e of own.filter((q) => q.y >= y - 1 && q.y < y + z * .45 + 1).sort((p, q) => p.x - q.x)) { if (e.x - end > z * 2.5) return null; end = Math.max(end === Infinity ? 0 : end, e.x + e.w); } } }
    const most = Math.max(...lanes.map((l) => l.V.length)), full = lanes.filter((l) => l.V.length === most), base = full[0].V, fits = (V: number[]) => V.every((y) => base.some((b) => Math.abs(b - y) < z * .45)), rows = most > 1 && full.filter((l) => fits(l.V)).length > 1 && (base.slice(1).every((y, k) => y - base[k] > z * 1.35) || (!!lane && i > 0 && full.length > 2) || (!!lane && full.some((l) => E.filter((e) => e.x + e.w / 2 >= X[l.j] && e.x + e.w / 2 < X[l.j + l.wide]).every((e) => /^[\d.,%\s-]+$/.test(e.s))))) ? most : 1, post = (x: number) => posts.some((p) => Math.abs(p - x) < 1);
    Y.push(all[i].y, ...base.slice(1, rows).map((y, k) => base[k] + (y - base[k]) * .3)); for (let k = 0; k < rows; k++) { map.push([]); rims.push(Array(w).fill("")); }
    for (const l of lanes) { const single = rows > 1 && fits(l.V); for (let k = 0; k < rows; k += single ? 1 : rows) { const a: Area = { i: at + k, j: l.j, tall: single ? 1 : rows, wide: l.wide, R: [], ...(single ? {} : { V: l.V }) }; areas.push(a); rims[a.i][a.j] = (k ? "" : "t") + (k + a.tall === rows && !(open && i === n - 1) ? "b" : "") + (post(X[l.j]) ? "l" : "") + (post(X[l.j + l.wide]) ? "r" : ""); for (let m = 0; m < a.tall; m++) for (let j = 0; j < a.wide; j++) map[a.i + m][a.j + j] = a; } }
  }
  Y.push(all[n].y); return { X, Y, areas, rims, at: (x, v) => { const i = Y.findIndex((q, k) => k < Y.length - 1 && v >= q && v < Y[k + 1]), j = X.findIndex((q, k) => k < w && x >= q - 1 && x < X[k + 1] - 1); return i < 0 || j < 0 ? undefined : map[i][j]; } };
}

export function posted(ink: Ink, r: { x: number; x2: number; y: number; z: number }): Net | null {
  const a = bays(ink, r), b = seams(ink, r); if (!a || !b || b.X.length <= a.X.length) return a || b;
  const rows = new Map<string, { a: number; b: number }[]>(); for (const e of pieces(ink)) { const q = e.s.trim() ? a.at(e.x + 1, e.y - r.z * .3) : undefined; if (!q) continue; const k = `${q.i},${q.j},${Math.round(e.y)}`; rows.set(k, [...(rows.get(k) || []), { a: e.x, b: e.x + e.w }]); }
  const torn = [...rows.values()].filter((L) => L.sort((p, q) => p.a - q.a).filter((e, i) => i && e.a - L[i - 1].b > r.z * .6).length > 1).length; return torn > 2 ? b : a;
}

const bare = (s: string) => s.replace(/\s/g, "").length;
function split(r: Run, X: number[], ink: Ink): Run[] {
  for (const x of X) {
    if (x < r.x + 2 || x > r.x + r.w - 2) continue;
    const on = pieces(ink).filter((e) => Math.abs(e.y - r.y) < 1 && e.x > r.x - 1 && e.x < r.x + r.w), after = on.filter((e) => e.x >= x - 1), n = after.reduce((k, e) => k + bare(e.s), 0);
    if (!n || on.some((e) => e.x < x - 1 && e.x + e.w > x + 1) || on.reduce((k, e) => k + bare(e.s), 0) !== bare(r.s)) continue;
    let at = r.s.length; while (at > 0 && bare(r.s.slice(at)) < n) at--;
    const from = Math.min(...after.map((e) => e.x)), end = Math.max(...on.filter((e) => e.x < x - 1).map((e) => e.x + e.w)); return [{ ...r, s: r.s.slice(0, at).trimEnd(), w: end - r.x }, ...split({ ...r, s: r.s.slice(at), x: from, w: r.x + r.w - from }, X, ink)];
  }
  return [r];
}
export function tiers(N: Net, R: Run[]): Run[][] {
  const O: Run[][] = []; let last: Area | undefined;
  for (const r of R) { const a = r.s.trim() ? N.at(...spot(r)) : last; if (O.length && (!a || !last || a === last || a.j !== last.j)) O[O.length - 1].push(r); else O.push([{ ...r, s: r.s.trimStart() }]); last = a; }
  return O;
}
export function walled(N: Net, own: Run[][], ink: Ink): Run[][] {
  return own.flatMap((R) => { const O: Run[][] = []; let last: Area | undefined; for (const r of R.flatMap((q) => split(q, N.X, ink))) { const a = r.s.trim() ? N.at(...spot(r)) : last; if (!O.length || a !== last) O.push([]); O[O.length - 1].push(r); last = a; } return O; });
}
export function filled(N: Net, own: Run[][], alone: boolean): Joined | null {
  for (const R of own) {
    const T = R.filter((r) => r.s.trim()), a = T.length ? N.at(...spot(T[0])) : undefined; if (!T.length) continue;
    if (!a || T.some((r) => N.at(...spot(r)) !== a || r.x + r.w > N.X[a.j + a.wide] + 3) || (alone && a.R.length)) return null;
    a.R.push(...(a.R.length ? R.map((r, i) => (i ? r : { ...r, s: " " + r.s })) : R));
  }
  if (N.areas.filter((a) => a.R.length).length < 3) return null;
  if (N.rims) for (const a of N.areas) {
    while (a.R.length && !a.R[0].s.trim()) a.R.shift(); if (!a.R.length) continue; a.R[0] = { ...a.R[0], s: a.R[0].s.trimStart() };
    const Y = apart(a.R.filter((r) => r.s.trim()).map((r) => r.y), 2); if (a.tall < 2 || Y.length !== a.V?.length) continue;
    let last = 0; a.R = a.R.map((r) => { const k = r.s.trim() ? Y.reduce((m, y, i) => (Math.abs(y - r.y) < Math.abs(Y[m] - r.y) ? i : m), 0) : last, s = k > last ? "\n" + r.s.trimStart() : r.s; last = k; return { ...r, s, y: a.V![k] }; });
  }
  const w = N.X.length - 1, blank = <T,>(v: () => T) => N.Y.slice(1).map(() => Array.from({ length: w }, v)), cells = blank<Run[]>(() => []), spans = blank(() => 0), tall = blank(() => 0), rows = blank(() => "");
  for (const a of N.areas) { cells[a.i][a.j] = a.R; rows[a.i][a.j] = said(a.R); tall[a.i][a.j] = a.tall; for (let k = a.i; k < a.i + a.tall; k++) spans[k][a.j] = a.wide; }
  return { cells, spans, tall, rows, cols: N.X, ...(N.rims ? { ruled: false, laned: true, rims: N.rims } : { ruled: true, open: N.open, ...(N.sides ? { rims: N.sides } : {}) }), bands: N.Y.slice(1).map((y, i) => ({ y: N.Y[i], h: y - N.Y[i] })) };
}

export function stands(b: Block, i: number, j: number) {
  const t = b.tall?.[i]?.[j] || 1, T = b.cells![i][j].filter((r) => r.s.trim()), own = t === 1 && !b.bands ? b.cells![i].flatMap((R, k) => ((b.tall?.[i]?.[k] ?? 1) === 1 ? R.filter((r) => r.s.trim()) : [])) : [], y0 = Math.min(...own.map((r) => r.y - r.z * .75)), B = own.length ? [{ y: y0, h: Math.max(...own.map((r) => r.y)) - y0 }] : b.bands?.slice(i, i + t); if (!T.length || !B?.length || B.some((q) => !q)) return "";
  const top = B[0]!.y, low = B[t - 1]!.y + B[t - 1]!.h, off = (Math.min(...T.map((r) => r.y - r.z * .75)) + Math.max(...T.map((r) => r.y))) / 2 - (top + low) / 2; return off < -5 ? "top" : off > 5 ? "bottom" : "";
}
