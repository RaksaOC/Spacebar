/* A poster from the AI's words (src/backend/ai/make.ts): laid out as a canvas of 1000 x 1414 (A4), so it can be opened and changed like any other canvas.
   Night and Sky put the parts on cards, Paper and Mint in a numbered list beside a column with the number and the formula. What doesn't fit gets smaller, all of it together. */

import type { CanvasItem, CanvasDoc } from "@/models/canvas.ts";
export interface AtState {
  doc: () => CanvasDoc;
  view: () => { x: number; y: number; z: number; };
  load: (d: CanvasDoc) => void;
  warm: (d: CanvasDoc) => Promise<unknown>;
  paint: (d: { items: CanvasItem[]; }, w: number) => HTMLCanvasElement;
  put: (list: { id: any; }[], first: any) => void;
  redraw: () => void;
  fit: (list?: any) => void;
  focus: () => void;
  exportPng: (kind: string | null, picked: boolean) => void | Promise<void>;
  size: (it: CanvasItem) => { w: number; h: number; pad: number; lines: string[]; };
  preview: (on: any) => void;
  ratio: () => number;
  respell: () => void;
  busy: () => boolean;
  setTitle: (t: string) => void;
  destroy: () => void;
}

import { LOOKS, fonts, icon, image } from "./parts.js";

export interface FootData {
  parts: { icon: string }[] | { h: string; points: string[] }[];
  title?: string;
  sub?: string;
  big?: { n: string; t: string };
  formula?: { f: string; t: string } ;
  end?: string;
}

export interface OnCardsItem {
  bg2: string | undefined;
  ink: string | undefined;
  mut: string | undefined;
  acc: string | undefined;
  line: string;
  card: string | undefined;
}

export interface InListData {
  title: string;
  sub: string;
  big: { n: string; t: string };
  formula: { f: string; t: string };
  parts: { h: string; points: string[] }[];
}

export interface InListItem {
  on: string | undefined;
  acc: string | undefined;
  ink: string | undefined;
  bg: string;
  two: string | undefined;
  line: string;
  card: string | undefined;
}


const W = 1000, H = 1414, M = 62;
let at: any = null;
const engine = () => at || (at = (() => { const h = document.createElement("div"); h.style.cssText = "position:fixed;left:-4000px;top:0;width:500px;height:707px;visibility:hidden"; document.body.appendChild(h); return NoteCanvas.mount(h, { v: 1, board: "white", grid: "none", bg: "#ffffff", items: [] }, { page: { w: W, h: H }, preview: true, readOnly: true, toast: () => {} }); })());
const text = (t: string, x: number, y: number, w: number, size: number, color: string | undefined, o?: CanvasItem) => Object.assign({ type: "text", x, y, w, h: size * 1.3, rot: 0, op: 1, text: t, font: "inter", size, bold: false, italic: false, align: "left", color, lh: 1.3, auto: false }, o || {});
const box = (x: number, y: number, w: number, h: number, fill: string | undefined, rad?: number, o?: { stroke: string; sw: number }) => Object.assign({ type: "rect", x, y, w, h, rot: 0, op: 1, fill, stroke: "none", sw: 0, rad: rad || 0, text: "", font: "inter", size: 20, align: "center", color: "#000000" }, o || {});
const round = (x: number, y: number, d: number, fill: string, o?: any) => Object.assign(box(x, y, d, d, fill), { type: "ellipse" }, o || {});
const tall = (it: CanvasItem) => engine().size(it).h, HEAD: CanvasItem = { font: "lexend", bold: true, lh: 1.08 } as CanvasItem;
/* the biggest size at which the words fit, and no word is cut in two */
function fit(it: any, most: number, least: number) {
  const c = document.createElement("canvas").getContext("2d"), long = it.text.split(/\s+/).filter((w: string) => !/[\u0e00-\u9fff]/.test(w)); let s = it.size;
  for (; s > least; s -= 2) { it.size = s; c!.font = `${it.bold ? 700 : 400} ${s}px ${NotesFonts.of(it.font).stack}`; if (tall(it) <= most && long.every((w: string) => c!.measureText(w).width <= it.w - 6)) break; } it.size = s; it.h = tall(it); return it;
}
async function picture(n: string, color: string) { const im: any = await image(icon(n, color)), c = document.createElement("canvas"); c.width = c.height = 192; c.getContext("2d")!.drawImage(im, 0, 0, 192, 192); return c.toDataURL("image/png"); }
const pic = (src: string, x: number, y: number, d: number) => ({ type: "image", x, y, w: d, h: d, rot: 0, op: 1, src, fill: "none", stroke: "none", sw: 0 });

/** The canvas of a poster. */
export async function lay(j: { parts: { icon: string }[] }, look: string) {
  await fonts(JSON.stringify(j), [["lexend", 700], ["inter", 400]]); const L = (LOOKS as Record<string, any>)[look], out = [box(0, 0, W, H, L.bg)], src: Record<string, string> = {}, K = j.parts.map((p, i) => p.icon || ["star", "bulb", "target", "bolt", "flag", "key"][i % 6]);
  for (const k of K) src[k] = src[k] || (await picture(k, L.on));
  const cards = look === "night" || look === "sky"; (cards ? onCards : inList)(j, L, out, K.map((k) => src[k])); return { v: 1, board: L.ink === "#ffffff" ? "dark" : "white", grid: "none", bg: L.bg, items: out.map((it, i) => Object.assign(it, { id: "p" + i + Date.now().toString(36) })) };
}
/* what stays at the foot: the formula and the one thing to remember. Returns where it begins */
function foot(j: FootData, L: any, out: (CanvasItem | null)[]) {
  let y = H - M; if (j.end) { const t = fit(text(j.end, M + 34, 0, W - 2 * M - 68, 31, L.on, { ...HEAD, lh: 1.22, align: "center" } as CanvasItem), 130, 20), h = t.h + 44; y -= h; t.y = y + 22; out.push(box(M, y, W - 2 * M, h, L.acc, 24) as (CanvasItem | null), t); y -= 24; } return y;
}
function onCards(j: any, L: OnCardsItem, out: any, P: string[]) {
  out.push(round(598, 40, 370, L.bg2!)); const big = j.big, tw = big ? 540 : W - 2 * M; let y = M + 6;
  const t = fit(text(j.title, M, y, tw, 96, L.ink, HEAD), 236, 40); out.push(t); y += t.h + 16; if (j.sub) { const s = fit(text(j.sub, M, y, tw, 27, L.mut), 116, 19); out.push(s); y += s.h; }
  if (big) { const n = fit(text(big.n, 628, 0, 310, 124, L.acc, { ...HEAD, align: "center" } as CanvasItem), 150, 44), c = fit(text(big.t, 663, 0, 240, 24, L.ink, { align: "center" } as CanvasItem), 96, 16); n.y = 40 + (370 - n.h - c.h - 6) / 2; c.y = n.y + n.h + 6; out.push(n, c); y = Math.max(y, 400); } else out.splice(1, 1);
  y += 30; let end = foot(j, L, out); const N = j.parts.length, gap = 20, cw = (W - 2 * M - gap) / 2, beside = j.formula && N % 2 === 1; /* with an odd number of parts the formula takes the empty place */
  if (j.formula && !beside) { const f = fit(text(j.formula.f, M + 30, 0, W - 2 * M - 60, 54, L.acc, { ...HEAD, align: "center" } as CanvasItem), 80, 24), n = j.formula.t ? fit(text(j.formula.t, M + 30, 0, W - 2 * M - 60, 23, L.mut, { align: "center" } as CanvasItem), 64, 17) : null, h = f.h + (n ? n.h + 6 : 0) + 40; end -= h; f.y = end + 20; out.push(box(M, end, W - 2 * M, h, "none", 24, { stroke: L.line, sw: 3 }) as CanvasItem, f); if (n) { n.y = f.y + f.h + 6; out.push(n); } end -= 24; }
  const room = end - y; let best = null;
  for (let k = 1.25; k > 0.5; k -= 0.05) {
    const made = j.parts.map((p: any, i: number) => { const wide = N % 2 && i === N - 1 && !beside, w = wide ? W - 2 * M : cw, d = 58 * k, h: CanvasItem = text(p.h, 0, 0, w - 56 - d - 16, 29 * k, L.ink, { ...HEAD, lh: 1.15 } as CanvasItem) as CanvasItem, b: CanvasItem = text(p.points.join("\n"), 0, 0, w - 56, 23 * k, L.ink, { list: "ul", mark: L.acc, lh: 1.36 } as CanvasItem) as CanvasItem; h.h = tall(h); b.h = tall(b); return { w, d, h, b, need: 22 + Math.max(d, h.h) + 12 + b.h + 22 }; });
    const rows = []; for (let i = 0; i < N; i += 2) rows.push(Math.max(...made.slice(i, i + 2).map((m: any) => m.need))); const all = rows.reduce((a, b) => a + b, 0) + gap * (rows.length - 1); best = { made, rows, all }; if (all <= room) break;
  }
  const more = Math.max(0, Math.min(60, (room - best!.all) / best!.rows.length)); y += Math.max(0, (room - best!.all - more * best!.rows.length) / 2);
  best!.rows.forEach((r, k) => { best!.made.slice(k * 2, k * 2 + 2).forEach((m: any, i: number) => { const x = M + i * (cw + gap), h = r + more, top = y + 22 + more / 3; out.push(box(x, y, m.w, h, L.card, 24) as CanvasItem, round(x + 28, top, m.d, L.acc!), pic(P[k * 2 + i], x + 28 + m.d * 0.2, top + m.d * 0.2, m.d * 0.6) as CanvasItem); m.h.x = x + 28 + m.d + 16; m.h.y = top + Math.max(0, (m.d - m.h.h) / 2); m.b.x = x + 28; m.b.y = top + Math.max(m.d, m.h.h) + 12; out.push(m.h, m.b); }); if (beside && k === best!.rows.length - 1) { const x = M + cw + gap, h = r + more, f = fit(text(j.formula.f, x + 24, 0, cw - 48, 58, L.acc, { ...HEAD, align: "center", lh: 1.15 } as CanvasItem), h * 0.46, 22), n = j.formula.t ? fit(text(j.formula.t, x + 28, 0, cw - 56, 23, L.mut, { align: "center" } as CanvasItem), h * 0.34, 15) : null, all = f.h + (n ? n.h + 10 : 0); f.y = y + (h - all) / 2; out.push(box(x, y, cw, h, "none", 24, { stroke: L.line, sw: 3 }) as CanvasItem, f); if (n) { n.y = f.y + f.h + 10; out.push(n); } } y += r + more + gap; });
}
function inList(j: InListData, L: InListItem, out: (CanvasItem | null)[], P: string[]) {
  const t = fit(text(j.title, M, 58, W - 2 * M, 112, L.on, HEAD), 250, 44), s = j.sub ? fit(text(j.sub, M, 58 + t.h + 14, W - 2 * M - 60, 30, L.on), 90, 20) : null, band = 58 + t.h + (s ? 14 + s.h : 0) + 46; out.push(box(0, 0, W, band, L.acc) as (CanvasItem | null), t); if (s) out.push(s);
  const end = foot(j, Object.assign({}, L, { acc: L.ink, on: L.bg }), out), side = j.big || j.formula ? 270 : 0, x = M, w = W - 2 * M - (side ? side + 44 : 0), top = band + 40, room = end - top; let best = null;
  for (let k = 1.3; k > 0.5; k -= 0.05) { const made = j.parts.map((p) => { const d = 60 * k, h: CanvasItem = text(p.h, x + d + 22, 0, w - d - 22, 32 * k, L.ink, { ...HEAD, lh: 1.15 } as CanvasItem) as CanvasItem, b: CanvasItem = text(p.points.join("\n"), x + d + 22, 0, w - d - 22, 23 * k, L.ink, { list: "ul", mark: L.acc, lh: 1.36 } as CanvasItem) as CanvasItem; h.h = tall(h); b.h = tall(b); return { d, h, b, need: Math.max(d, h.h + 6 + b.h) }; }), all = made.reduce((a, m) => a + m.need, 0) + 30 * (made.length - 1); best = { made, all }; if (all <= room) break; }
  const gap = 30 + Math.max(0, Math.min(34, (room - best!.all) / best!.made.length)); let y = top;
  best!.made.forEach((m, i) => { out.push(round(x, y, m.d, L.two!), pic(P[i], x + m.d * 0.2, y + m.d * 0.2, m.d * 0.6) as CanvasItem | null); m.h.y = y + 4; m.b.y = y + 4 + m.h.h + 6; out.push(m.h, m.b); y += m.need + gap; if (i < best!.made.length - 1) out.push({ type: "line", pts: [[x + m.d + 22, y - gap / 2], [x + w, y - gap / 2]], stroke: L.line, sw: 2, dash: "solid", start: "none", end: "none", route: "straight", cap: "round", op: 1 } as CanvasItem); });
  if (!side) return; const sx = W - M - side, H2 = []; if (j.big) H2.push([fit(text(j.big.n, sx + 16, 0, side - 32, 92, L.acc, { ...HEAD, align: "center" } as CanvasItem), 130, 34), fit(text(j.big.t, sx + 20, 0, side - 40, 23, L.ink, { align: "center" } as CanvasItem), 130, 16)]);
  if (j.formula) H2.push([fit(text(j.formula.f, sx + 14, 0, side - 28, 42, L.two, { ...HEAD, align: "center", lh: 1.2 } as CanvasItem), 170, 17), j.formula.t ? fit(text(j.formula.t, sx + 20, 0, side - 40, 21, L.ink, { align: "center" } as CanvasItem), 150, 15) : null]);
  let v = top; H2.forEach(([a, b]) => { const h = a.h + (b ? b.h + 10 : 0) + 56; out.push(box(sx, v, side, h, L.card, 22, { stroke: L.line, sw: 2 }) as (CanvasItem | null)); a.y = v + 28; out.push(a); if (b) { b.y = a.y + a.h + 10; out.push(b); } v += h + 26; });
}
/** The poster drawn, w pixels wide. */
export async function draw(doc: CanvasDoc, w: number) { const E = engine(); await E.warm(doc); return E.paint(doc, w); }
