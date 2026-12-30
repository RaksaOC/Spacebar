import type { Block, Run } from "./pdf-tools.ts";
import type { Ink } from "./pdf-look.ts";

interface Area { i: number; j: number; tall: number; wide: number; R: Run[] }
interface Net { X: number[]; Y: number[]; areas: Area[]; at: (x: number, y: number) => Area | undefined }
type Joined = Pick<Block, "cells" | "spans" | "tall" | "bands" | "cols" | "ruled"> & { rows: string[][] };

const apart = (V: number[], gap: number) => V.sort((p, q) => p - q).filter((v, i, a) => !i || v - a[i - 1] > gap);
const said = (R: Run[]) => R.map((r) => r.s).join("").replace(/\s+/g, " ").trim();
const spot = (r: Run) => [r.x + Math.min(2, r.w / 2), r.y - r.z * .3] as const;

function wall(ink: Ink, x: number, y: number) {
  const S = ink.ups.filter((u) => Math.abs(u.x - x) <= 3).sort((p, q) => p.y - q.y); let t = NaN, b = NaN;
  for (const u of S) { if (!(u.y <= b + 5)) { if (t <= y && b >= y) break; t = u.y; b = u.y + u.h; } else b = Math.max(b, u.y + u.h); }
  return t <= y && b >= y ? { t, b } : null;
}

function netIn(ink: Ink, x0: number, x1: number, t: number, b: number): Net | null {
  const U = ink.ups.filter((u) => u.x > x0 - 3 && u.x < x1 + 3 && Math.min(b, u.y + u.h) - Math.max(t, u.y) > 4), X = apart(U.map((u) => u.x), 3), flat = ink.flat.filter((f) => f.y > t - 6 && f.y < b + 6 && f.x < x1 + 3 && f.x + f.w > x0 - 3);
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

export function net(ink: Ink, r: { x: number; x2: number; y: number; z: number }, page: { w: number; h: number }): Net | null {
  const y = r.y - r.z * .3, X = apart(ink.ups.filter((u) => u.y <= y && u.y + u.h >= y).map((u) => u.x), 3); if (X.length < 2) return null;
  for (const x0 of X.filter((x) => x <= r.x + 2)) for (const x1 of X.filter((x) => x >= r.x2 - 2).reverse()) {
    const a = wall(ink, x0, y), b = wall(ink, x1, y); if (!a || !b || Math.abs(a.t - b.t) > 4 || Math.abs(a.b - b.b) > 4 || (x1 - x0 > page.w * .85 && a.b - a.t > page.h * .85)) continue;
    const N = netIn(ink, x0, x1, a.t, a.b); if (N) return N.areas.some((q) => q.tall > 1) ? N : null;
  }
  return null;
}

export function filled(N: Net, own: Run[][], alone: boolean): Joined | null {
  for (const R of own) {
    const T = R.filter((r) => r.s.trim()), a = T.length ? N.at(...spot(T[0])) : undefined; if (!T.length) continue;
    if (!a || T.some((r) => N.at(...spot(r)) !== a || r.x + r.w > N.X[a.j + a.wide] + 3) || (alone && a.R.length)) return null;
    a.R.push(...(a.R.length ? R.map((r, i) => (i ? r : { ...r, s: " " + r.s })) : R));
  }
  if (N.areas.filter((a) => a.R.length).length < 3) return null;
  const w = N.X.length - 1, blank = <T,>(v: () => T) => N.Y.slice(1).map(() => Array.from({ length: w }, v)), cells = blank<Run[]>(() => []), spans = blank(() => 0), tall = blank(() => 0), rows = blank(() => "");
  for (const a of N.areas) { cells[a.i][a.j] = a.R; rows[a.i][a.j] = said(a.R); tall[a.i][a.j] = a.tall; for (let k = a.i; k < a.i + a.tall; k++) spans[k][a.j] = a.wide; }
  return { cells, spans, tall, rows, cols: N.X, ruled: true, bands: N.Y.slice(1).map((y, i) => ({ y: N.Y[i], h: y - N.Y[i] })) };
}

export function stands(b: Block, i: number, j: number) {
  const t = b.tall?.[i]?.[j] || 1, T = b.cells![i][j].filter((r) => r.s.trim()), B = b.bands?.slice(i, i + t); if (t < 2 || !T.length || !B || B.some((q) => !q)) return "";
  const top = B[0]!.y, low = B[t - 1]!.y + B[t - 1]!.h, off = (Math.min(...T.map((r) => r.y - r.z * .75)) + Math.max(...T.map((r) => r.y))) / 2 - (top + low) / 2; return off < -5 ? "top" : off > 5 ? "bottom" : "";
}
