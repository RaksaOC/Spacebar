/* Fonts for the PDF maker (features/notes/pdf-text.ts): reads a web font, says which shapes a word is written with, and makes a small font file with only
   those shapes to go in the PDF. The file is written here, from the outlines, so it works the same for fixed and variable fonts. */
import { create, type Font } from "fontkit";

/** wide: how wide the font file says it is, in thousandths of the letter size; adv: how far the next one is, after joining and kerning */
export interface Shape { id: number; adv: number; wide: number; dx: number; dy: number; text: string }
export interface Cut { upem: number; ascent: number; descent: number; name: string; has(code: number): boolean; /** even: digits that are all as wide, as in the numbers of a list; loose: letters aren't moved closer in pairs like "Te" (a Word file without kerning) */ shape(text: string, joined: boolean, o?: { even?: boolean; loose?: boolean }): Shape[]; file(ids: number[]): { bytes: Uint8Array; wide: number[]; box: number[] } }
export interface FontFile { /** the font at a weight, for letters of this size (some fonts are drawn differently when they are small) */ at(weight: number, size: number): Cut }

export function open(bytes: Uint8Array): FontFile {
  const base = create(bytes), axes = base.variationAxes || {}, had = new Map<string, Cut>();
  return {
    at(weight, size) {
      const want: Record<string, number> = {}; for (const [k, a] of Object.entries(axes)) want[k] = Math.max(a.min, Math.min(a.max, k === "wght" ? weight : k === "opsz" ? Math.round(size) : a.default));
      const key = JSON.stringify(want), was = had.get(key); if (was) return was; const made = cut(Object.keys(want).length ? base.getVariation(want) : base, want.wght); had.set(key, made); return made;
    }
  };
}
/* ---------- signs that are in no font, like the root sign of an equation, which KaTeX draws as long as it has to be: each gets a number in a font of their own ---------- */
export interface Outline { command: string; args: number[] }
export interface Signs { cut: Cut; /** the outline in thousandths of the letter size, up from the line */ add(path: Outline[], wide: number): number }
export function signs(): Signs {
  const all: { id: number; codePoints: number[]; advanceWidth: number; path: { commands: Outline[] } }[] = [], had = new Map<string, number>(), f = { unitsPerEm: 1000, ascent: 1000, descent: 0, getGlyph: (id: number) => all[id - 1] } as unknown as Font;
  return {
    cut: { upem: 1000, ascent: 1000, descent: 0, name: "KaTeX-Signs", has: () => false, shape: () => [], file: (ids) => write(f, ids) },
    add(path, wide) { const key = JSON.stringify([path, wide]); let id = had.get(key); if (!id) { id = all.push({ id: all.length + 1, codePoints: [], advanceWidth: wide, path: { commands: path } }); had.set(key, id); } return id; }
  };
}
const NAMES: Record<number, string> = { 1: "Thin", 2: "ExtraLight", 3: "Light", 4: "Regular", 5: "Medium", 6: "SemiBold", 7: "Bold", 8: "ExtraBold", 9: "Black" };
function cut(f: Font, weight?: number): Cut {
  /* a variable font has one name for all its weights: programs that read the PDF tell bold text by the name */
  const own = (f.postscriptName || "Font").replace(/[^A-Za-z0-9-]/g, "").slice(0, 40) || "Font", name = weight == null ? own : own.split("-")[0] + "-" + (NAMES[Math.round(weight / 100)] || "Regular") + (/Italic/.test(own) ? "Italic" : "");
  const said = new Map<string, Shape[]>();
  return {
    upem: f.unitsPerEm, ascent: f.ascent, descent: f.descent, name,
    has: (code) => f.hasGlyphForCodePoint(code),
    shape(text, joined, { even, loose } = {}) {
      const key = (joined ? "1" : "0") + (even ? "e" : "") + (loose ? "l" : "") + "|" + text, was = said.get(key); if (was) return was;
      const r = f.layout(text, joined && !even && !loose ? undefined : { ...(joined ? {} : { liga: false, clig: false }), ...(even ? { tnum: true } : {}), ...(loose ? { kern: false } : {}) }), out = r.glyphs.map((g, i) => { const p = r.positions[i]; return { id: g.id, adv: p.xAdvance, wide: Math.max(0, Math.round(g.advanceWidth)) / f.unitsPerEm * 1000, dx: p.xOffset, dy: p.yOffset, text: String.fromCodePoint(...g.codePoints) }; }); said.set(key, out); return out;
    },
    file: (ids) => write(f, ids)
  };
}

/* ---------- a TrueType file with these shapes only, numbered 1, 2, 3 … in the order they are given (0 is the empty one, and -1 asks for a space a quarter as wide as the letters are high) ---------- */
type Point = [x: number, y: number, on: boolean];
function outline(f: Font, id: number): Point[][] {
  const out: Point[][] = []; let c: Point[] = [], x = 0, y = 0; const R = Math.round, close = () => { if (c.length > 1) { const a = c[0], z = c[c.length - 1]; if (z[2] && a[0] === z[0] && a[1] === z[1]) c.pop(); } if (c.length > 2) out.push(c); c = []; };
  for (const { command, args: a } of f.getGlyph(id).path.commands) {
    if (command === "moveTo") { close(); c = [[R(a[0]), R(a[1]), true]]; [x, y] = a; }
    else if (command === "lineTo") { c.push([R(a[0]), R(a[1]), true]); [x, y] = a; }
    else if (command === "quadraticCurveTo") { c.push([R(a[0]), R(a[1]), false], [R(a[2]), R(a[3]), true]); x = a[2]; y = a[3]; }
    else if (command === "bezierCurveTo") { const n = 4, at = (p0: number, p1: number, p2: number, p3: number, t: number) => { const u = 1 - t; return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3; }, sl = (p0: number, p1: number, p2: number, p3: number, t: number) => { const u = 1 - t; return 3 * u * u * (p1 - p0) + 6 * u * t * (p2 - p1) + 3 * t * t * (p3 - p2); }; for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, h = 1 / n / 2, X = at(x, a[0], a[2], a[4], t1), Y = at(y, a[1], a[3], a[5], t1); c.push([R((at(x, a[0], a[2], a[4], t0) + h * sl(x, a[0], a[2], a[4], t0) + X - h * sl(x, a[0], a[2], a[4], t1)) / 2), R((at(y, a[1], a[3], a[5], t0) + h * sl(y, a[1], a[3], a[5], t0) + Y - h * sl(y, a[1], a[3], a[5], t1)) / 2), false], [R(X), R(Y), true]); } x = a[4]; y = a[5]; }
    else if (command === "closePath") close();
  }
  close(); return out;
}
function glyph(C: Point[][]): { bytes: number[]; box: number[]; n: number } {
  if (!C.length) return { bytes: [], box: [0, 0, 0, 0], n: 0 }; const P = C.flat(), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), box = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], o: number[] = [], w = (v: number) => o.push(v >> 8 & 255, v & 255), flags: number[] = [], X: number[] = [], Y: number[] = [];
  w(C.length); box.forEach(w); let n = -1; for (const c of C) w(n += c.length); w(0); let px = 0, py = 0;
  P.forEach(([x, y, on], i) => { let k = (on ? 1 : 0) | (i ? 0 : 64); const one = (d: number, L: number[], short: number, same: number) => { if (!d) k |= same; else if (Math.abs(d) < 256) { k |= short | (d > 0 ? same : 0); L.push(Math.abs(d)); } else L.push(d >> 8 & 255, d & 255); }; one(x - px, X, 2, 16); one(y - py, Y, 4, 32); flags.push(k); px = x; py = y; });
  o.push(...flags, ...X, ...Y); while (o.length % 4) o.push(0); return { bytes: o, box, n: P.length };
}
function write(f: Font, ids: number[]) {
  const G = [glyph([]), ...ids.map((id) => glyph(id < 0 ? [] : outline(f, id)))], wide = [0, ...ids.map((id) => id < 0 ? Math.round(f.unitsPerEm / 4) : Math.max(0, Math.round(f.getGlyph(id).advanceWidth)))], real = G.filter((g) => g.n), box = real.length ? [Math.min(...real.map((g) => g.box[0])), Math.min(...real.map((g) => g.box[1])), Math.max(...real.map((g) => g.box[2])), Math.max(...real.map((g) => g.box[3]))] : [0, 0, 0, 0];
  const b = () => { const o: number[] = [], w = (...v: number[]) => { v.forEach((x) => o.push(x >> 8 & 255, x & 255)); return q; }, l = (...v: number[]) => { v.forEach((x) => o.push(x >>> 24 & 255, x >> 16 & 255, x >> 8 & 255, x & 255)); return q; }, q = { o, w, l }; return q; };
  const loca = b(), body = new Uint8Array(G.reduce((n, g) => n + g.bytes.length, 0)); let at = 0; for (const g of G) { loca.l(at); body.set(g.bytes, at); at += g.bytes.length; } loca.l(at); const hmtx = b(); G.forEach((g, i) => hmtx.w(wide[i], g.box[0]));
  const T: [string, Uint8Array | number[]][] = [["glyf", body], ["head", b().l(0x10000, 0x10000, 0, 0x5f0f3cf5).w(0, f.unitsPerEm).l(0, 0, 0, 0).w(...box, 0, 8, 2, 1, 0).o], ["hhea", b().l(0x10000).w(f.ascent, f.descent, 0, Math.max(...wide), 0, 0, box[2], 1, 0, 0, 0, 0, 0, 0, 0, G.length).o], ["hmtx", hmtx.o], ["loca", loca.o], ["maxp", b().l(0x10000).w(G.length, Math.max(...G.map((g) => g.n)), 200, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0).o]];
  const four = (n: number) => n + 3 & ~3, sum = (u: Uint8Array) => { let s = 0; for (let i = 0; i < u.length; i += 4) s = s + ((u[i] << 24 | u[i + 1] << 16 | u[i + 2] << 8 | u[i + 3]) >>> 0) >>> 0; return s; }, out = new Uint8Array(12 + 16 * T.length + T.reduce((n, t) => n + four(t[1].length), 0)), top = b().l(0x10000).w(T.length, 64, 2, T.length * 16 - 64); let pos = 12 + 16 * T.length, head = 0;
  for (const [name, d] of T) { if (name === "head") head = pos; out.set(d, pos); top.o.push(...[...name].map((c) => c.charCodeAt(0))); top.l(sum(out.subarray(pos, pos + four(d.length))), pos, d.length); pos += four(d.length); }
  out.set(top.o); new DataView(out.buffer).setUint32(head + 8, 0xb1b0afba - sum(out) >>> 0); return { bytes: out, wide, box };
}
