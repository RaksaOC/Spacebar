import type { Run, LL } from "./pdf-tools.js";
import type { Ink } from "./pdf-look.js";

export interface Area { x: number; y: number; w: number; h: number }
export interface Fixed { src: string; w: number; h: number; boxes: (Area & { al: string; runs: Run[] })[] }
const near = (a: Area, b: Area, d: number) => a.x < b.x + b.w + d && b.x < a.x + a.w + d && a.y < b.y + b.h + d && b.y < a.y + a.h + d;
export const inside = (F: Area[] | undefined, x: number, y: number) => !!F && F.some((f) => x > f.x - 1 && x < f.x + f.w + 1 && y > f.y - 1 && y < f.y + f.h + 3);

/** the pictures and drawings of a page, each as one area, and whether a picture fills the page behind the text */
export function artIn(ink: Ink, w: number, h: number, L: LL[]): { back: boolean; figs: (Area & { img: boolean })[] } {
  const on = ink.art.map((a) => { const x = Math.max(0, a.x), y = Math.max(0, a.y); return { ...a, x, y, w: Math.min(w, a.x + a.w) - x, h: Math.min(h, a.y + a.h) - y }; }).filter((a) => a.w > .1 && a.h > .1), big = (a: Area) => a.w * a.h > w * h * .5;
  const bare = (g: Area) => g.w > 20 && g.h > 14 && !L.some((l) => l.r.some((r) => r.s.trim() && inside([g], r.x + r.w / 2, r.y - r.z * .3)));
  type G = Area & { n: number; img: boolean }; const join = (L: G[], d: number) => { for (let more = true; more;) { more = false; const O: G[] = []; for (const a of L) { const g = O.find((q) => near(q, a, d)); if (!g) { O.push({ ...a }); continue; } const x = Math.min(g.x, a.x), y = Math.min(g.y, a.y); g.w = Math.max(g.x + g.w, a.x + a.w) - x; g.h = Math.max(g.y + g.h, a.y + a.h) - y; g.x = x; g.y = y; g.n += a.n; g.img ||= a.img; more = true; } L = O; } return L; };
  let G = join(on.filter((a) => a.k !== "plain" && !big(a)).map((a) => ({ x: a.x, y: a.y, w: a.w, h: a.h, n: 1, img: a.k === "img" })), 8).filter((g) => (g.img ? g.w > 8 && g.h > 8 : (g.n > 3 && g.w > 30 && g.h > 30) || bare(g)));
  G.push(...join(on.filter((a) => a.k !== "img" && !big(a)).map((a) => ({ x: a.x, y: a.y, w: a.w, h: a.h, n: a.k === "fancy" ? 1 : 0, img: false })), 4).filter((g) => g.n > 2 && g.w > 60 && g.h > 60).map((g) => ({ ...g, n: Math.max(4, g.n) })));
  const rest = on.filter((a) => a.k === "plain" && !big(a)); for (let n = 0; n < 6; n++) { let grew = false; for (const g of G) if (g.n > 3) for (const a of rest) { if (!near(g, a, 3)) continue; const x = Math.min(g.x, a.x), y = Math.min(g.y, a.y), x2 = Math.max(g.x + g.w, a.x + a.w), y2 = Math.max(g.y + g.h, a.y + a.h); if (x < g.x - .5 || y < g.y - .5 || x2 > g.x + g.w + .5 || y2 > g.y + g.h + .5) { Object.assign(g, { x, y, w: x2 - x, h: y2 - y }); grew = true; } } if (!grew) break; }
  G = join(G, 0); return { back: on.some((a) => a.k === "img" && big(a)), figs: G.filter((g) => !big(g) || g.n > 3) };
}
const KHMER = /[\u1780-\u17b3]/g, WRONG = /\u17d2(?![\u1780-\u17b3])|[\u17b6-\u17c5]{2}|(?:^|\s)[\u17b6-\u17d3]/g;
/** lines whose letters the PDF names wrongly: a Khmer font with a broken letter table reads as gibberish */
export function garbled(L: LL[]): Set<LL> {
  const F: Record<string, [number, number]> = {}, fonts = (l: LL) => new Set(l.r.filter((r) => /[\u1780-\u17ff]/.test(r.s)).map((r) => r.f || "")); for (const l of L) { const n = (l.s!.match(KHMER) || []).length, bad = (l.s!.match(WRONG) || []).length; for (const f of fonts(l)) { const q = (F[f] ||= [0, 0]); q[0] += n; q[1] += bad; } }
  return new Set(L.filter((l) => [...fonts(l)].some((f) => F[f][1] > 3 && F[f][1] > F[f][0] * .04)));
}
/** whether running text stands side by side, in columns */
function sided(L: LL[], ink: Ink, w: number) {
  const T = L.flatMap((l) => (l.cells && l.cells.length ? l.cells : [{ a: l.x, b: l.x2 }]).map((c) => ({ a: c.a, b: c.b, y: l.y }))), far = T.filter((t) => t.a > w * .35 && t.b - t.a > w * .2), G = far.map((t) => far.filter((q) => Math.abs(q.a - t.a) < 2)).sort((p, q) => q.length - p.length)[0] || []; if (G.length < 5) return false;
  const at = G[0].a, top = Math.min(...G.map((t) => t.y)) - 2, low = Math.max(...G.map((t) => t.y)) + 2, on = T.filter((t) => t.y > top && t.y < low); if (on.some((t) => t.a < at - 6 && t.b > at + 6) || ink.flat.filter((q) => q.y > top && q.y < low && q.w > 20).length > 2) return false; return on.filter((t) => t.b < at - 4 && t.b - t.a > w * .2).length > 4;
}
/** a page that is designed rather than written: text on a picture, pictures side by side, signatures, unreadable letters */
export function designed(L: LL[], art: ReturnType<typeof artIn>, ink: Ink, bad: Set<LL>, w: number) {
  const seen = ink.said.filter((e) => !e.hid).length; if (!seen || seen < ink.said.length / 2) return false; if (bad.size || (art.back && L.length) || sided(L, ink, w)) return true; const P = art.figs.filter((f) => f.img && f.w < w * .6);
  return P.some((a, i) => P.some((b, j) => j > i && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > Math.min(a.h, b.h) * .5) || (a.h > 14 && [1, 2, 3, 4].includes(L.filter((l) => l.y > a.y + 3 && l.y - l.z * .4 < a.y + a.h && !inside([a], (l.x + l.x2) / 2, l.y)).length)));
}
/** the text of a designed page as boxes, each where it stands */
export function boxesOf(L: LL[], w: number, ink: Ink): Fixed["boxes"] {
  const O: Fixed["boxes"] = []; for (const l of L) { const e = l.r.filter((r) => r.s.trim()).pop(), drawn = ink.said.filter((q) => Math.abs(q.y - l.y) < 1).sort((a, b) => b.x - a.x)[0]; if (e && drawn && /[-\u00ad\u2010]$/.test(drawn.s.trim()) && /[a-z]\s*$/.test(e.s)) e.s = e.s.trimEnd() + "-"; let end: number | null = null, box: Run[] = []; const put = () => { const T = box.filter((r) => r.s.trim()); if (!T.length) return; const x = Math.min(...T.map((r) => r.x)), x2 = Math.max(...T.map((r) => r.x + r.w)), z = Math.max(...T.map((r) => r.z)), y = T.find((r) => r.z === z)!.y, mid = Math.abs((x + x2) / 2 - w / 2) < 5, R = box.map((r, i) => ({ ...r, href: undefined, u: false, k: false, s: i ? (r.pre ? " " : "") + r.s.replace(/\u00ad/g, "-") : r.s.trimStart().replace(/\u00ad/g, "-") })); O.push(mid ? { x: x - 20, y: y - z * 1.6, w: x2 - x + 40, h: z * 2, al: "center", runs: R } : { x, y: y - z * 1.6, w: x2 - x + z, h: z * 2, al: "", runs: R }); };
    for (const [i, r] of l.r.entries()) { if (/^[ \u00a0]+$/.test(r.s) && r.w < .05 && /^[ \u00a0]+$/.test(l.r[i + 1]?.s || "")) continue; if (r.s.trim() && end != null && r.x - end > r.z * 1.3) { put(); box = []; } box.push(r); if (r.s.trim()) end = r.x + r.w; } put(); } return O;
}
/** whether the text of a line can be seen: some PDFs carry words that are cut off or covered */
export function shows(full: HTMLCanvasElement, bare: HTMLCanvasElement, l: LL) { const x = Math.max(0, Math.floor(l.x)), y = Math.max(0, Math.floor(l.y - l.z)), w = Math.min(full.width - x, Math.ceil(l.x2 - l.x)), h = Math.min(full.height - y, Math.ceil(l.z * 1.2)); if (w < 1 || h < 1) return false; const a = full.getContext("2d")!.getImageData(x, y, w, h).data, b = bare.getContext("2d")!.getImageData(x, y, w, h).data; let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n > w * h * .01; }
/** the drawing steps that write the text of these lines */
export const stepsOf = (ink: Ink, L: LL[], all: LL[]) => { const on = (l: LL, e: Ink["said"][number]) => Math.abs(e.y - l.y) < l.z * .5 && e.x > l.x - 2 && e.x < l.x2 + 2; return new Set(ink.said.filter((e) => L.some((l) => on(l, e) && !all.some((q) => !L.includes(q) && on(q, e) && Math.abs(e.y - q.y) < Math.abs(e.y - l.y)))).map((e) => e.i)); };
export const small = (c: HTMLCanvasElement) => { const j = c.toDataURL("image/jpeg", .92), p = c.width * c.height < 6e6 ? c.toDataURL("image/png") : j; return p.length < j.length * 1.4 ? p : j; };
export function crop(c: HTMLCanvasElement, a: Area, k: number) { const o = document.createElement("canvas"); o.width = Math.max(1, Math.round(a.w * k)); o.height = Math.max(1, Math.round(a.h * k)); const g = o.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, o.width, o.height); g.drawImage(c, -Math.round(a.x * k), -Math.round(a.y * k)); return small(o); }
