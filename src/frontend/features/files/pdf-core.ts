/* A small PDF engine: reads a file into objects, lets the tools change them and writes it again. It is given files that pdf.ts has already put in order
   (viewers/pdf.js, tidy), so it needs no repairs of its own.
   load(bytes) -> doc { get(ref), add(obj), pages, ... }   save(doc, { password }) -> bytes
   Names are Nm, references Rf, strings St (bytes), streams Sm { d dictionary, s bytes }; dictionaries are plain objects, the rest is what it is in JavaScript. */
import type { ResState } from "/features/files/pdf-tools.ts";

import type { Folder } from "@/models/note.ts";

export interface PdfCoreData {
  Type?: Nm;
  Subtype?: Nm;
  Width?: number;
  Height?: number;
  ColorSpace?: Nm;
  BitsPerComponent?: number;
  Filter?: Nm;
  BBox?: number[];
  Resources?: unknown ;
  W?: any;
  Index?: any;
  Size?: string;
  N?: Folder;
  First?: Folder;
}

export interface PdfCoreData2 {
  Type?: Nm;
  Subtype?: Nm;
  Width?: number;
  Height?: number;
  ColorSpace?: Nm;
  BitsPerComponent?: number;
  Filter?: Nm;
  BBox?: number[];
  Resources?: unknown;
}

export interface AgainValues {
  Type?: Nm;
  Subtype?: Nm;
  Width?: number;
  Height?: number;
  ColorSpace?: Nm;
  BitsPerComponent?: number;
  Filter?: Nm;
  BBox?: number[];
  Resources?: any;
}

export interface DocState {
  objs: Map<any, any>;
  get: (x: Folder) => Folder;
  add: (o: any) => Rf;
  pages: any[];
  trailer: any;
  root: any;
  pagesRef: any;
}
export interface DState {
  Type: Nm;
  Subtype: Nm;
  Width: number;
  Height: number;
  ColorSpace: Nm;
  BitsPerComponent: number;
  Filter: Nm;
  SMask: Rf;
  W?: unknown;
  Index?: unknown;
  Size?: string;
  N?: Folder;
  First?: Folder;
}
export interface DocState2 {
  objs: Map<any, any>;
  pages: any[];
  get: (x: Folder) => Folder;
  add: (o: any) => Rf;
  trailer: { Root: Rf };
  pagesRef: Rf;
  root: { Type: Nm; Pages: Rf };
}

export class Nm {
  declare n: string;
  constructor(n: string) { this.n = n; } }
export class Rf {
  declare n: number;
  declare g: number;
  constructor(n: number, g = 0) { this.n = n; this.g = g; } }
export class St {
  declare b: Uint8Array<ArrayBuffer>;
  constructor(b: Uint8Array<ArrayBuffer>) { this.b = b; } }
export class Sm {
  declare d: PdfCoreData | DState;
  declare s: Uint8Array;
  constructor(d: PdfCoreData2 | DState, s: Uint8Array) { this.d = d; this.s = s; } }
export const nm = (n: string) => new Nm(n), is = (x: Folder, n: string) => x instanceof Nm && x.n === n;
const enc = new TextEncoder(), latin = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192) as unknown as number[]); return s; };
export const bytesOf = (s: string) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
/* words as a PDF keeps them: Latin letters as they are, the rest in UTF-16 */
export const words = (s: string) => new St(/^[\x20-\x7e]*$/.test(s) ? bytesOf(s) : Uint8Array.from([254, 255, ...[...Array(s.length).keys()].flatMap((i) => [s.charCodeAt(i) >> 8, s.charCodeAt(i) & 255])]));
export const say = (v: { b: unknown }) => { if (!(v instanceof St)) return ""; const b = v.b; if (b[0] === 254 && b[1] === 255) { let s = ""; for (let i = 2; i + 1 < b.length; i += 2) s += String.fromCharCode(b[i] * 256 + b[i + 1]); return s; } return latin(b); };
const through = async (bytes: any, T: CompressionStream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(T)).arrayBuffer());
export const deflate = (b: Uint8Array) => through(b, new CompressionStream("deflate"));
export const inflate = async (b: Uint8Array<ArrayBuffer>) => { try { return await through(b, new DecompressionStream("deflate")); } catch { return soft(b); } };
/* a stream that ends early or has bytes after its end still gives what is in it */
async function soft(b: Uint8Array<ArrayBuffer>) { const d = new DecompressionStream("deflate"), w = d.writable.getWriter(), r = d.readable.getReader(), out = []; w.write(b).catch(() => {}); w.close().catch(() => {}); try { for (;;) { const x = await r.read(); if (x.done) break; out.push(x.value); } } catch { /* what came is kept */ } return join(out); }
export function join(L: Uint8Array[]) { let n = 0; for (const x of L) n += x.length; const o = new Uint8Array(n); n = 0; for (const x of L) { o.set(x, n); n += x.length; } return o; }

/* ---------- reading ---------- */
const WS = new Uint8Array(256), DL = new Uint8Array(256); for (const c of [0, 9, 10, 12, 13, 32]) WS[c] = 1; for (const c of "()<>[]{}/%") DL[c.charCodeAt(0)] = 1;
class Read {
  declare b: Uint8Array;
  declare p: number;
 
  constructor(b: Uint8Array, p = 0) { this.b = b; this.p = p; }
  gap() { const b = this.b; for (;;) { while (WS[b[this.p]] && this.p < b.length) this.p++; if (b[this.p] !== 37) return; while (this.p < b.length && b[this.p] !== 10 && b[this.p] !== 13) this.p++; } }
  word() { const s = this.p, b = this.b; while (this.p < b.length && !WS[b[this.p]] && !DL[b[this.p]]) this.p++; return latin(b.subarray(s, this.p)); }
  value(): any {
    this.gap(); const b = this.b, c = b[this.p];
    if (c === 47) { this.p++; return new Nm(this.word().replace(/#([0-9a-f]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))); }
    if (c === 91) { this.p++; const a = []; for (;;) { this.gap(); if (b[this.p] === 93 || this.p >= b.length) { this.p++; return a; } a.push(this.value()); } }
    if (c === 40) return this.str();
    if (c === 60) {
      if (b[this.p + 1] !== 60) { this.p++; let h = ""; while (b[this.p] !== 62 && this.p < b.length) { const x = b[this.p++]; if (!WS[x]) h += String.fromCharCode(x); } this.p++; if (h.length % 2) h += "0"; const o = new Uint8Array(h.length / 2); for (let i = 0; i < o.length; i++) o[i] = parseInt(h.substr(i * 2, 2), 16); return new St(o); }
      this.p += 2; const d: Record<string, any> = {}; for (;;) { this.gap(); if (b[this.p] === 62 || this.p >= b.length) { this.p += 2; return d; } const k = this.value(); if (!(k instanceof Nm)) continue; d[k.n] = this.value(); }
    }
    const w = this.word(); if (w === "true") return true; if (w === "false") return false; if (w === "null" || w === "") { if (!w) this.p++; return null; }
    const n = +w; if (Number.isNaN(n)) return parseFloat(w) || 0;
    if (/^\d+$/.test(w)) { const at = this.p; this.gap(); const g = this.word(); if (/^\d+$/.test(g)) { this.gap(); if (b[this.p] === 82 && (WS[b[this.p + 1]] || DL[b[this.p + 1]] || this.p + 1 >= b.length)) { this.p++; return new Rf(n, +g); } } this.p = at; }
    return n;
  }
  str() {
    const b = this.b, o = []; let deep = 1; this.p++; for (; this.p < b.length;) {
      let c = b[this.p++]; if (c === 40) deep++; else if (c === 41) { if (!--deep) break; }
      else if (c === 92) { c = b[this.p++]; const m = ({ 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 } as Record<string, number>)[c]; if (m) c = m; else if (c >= 48 && c <= 55) { let v = c - 48; for (let i = 0; i < 2 && b[this.p] >= 48 && b[this.p] <= 55; i++) v = v * 8 + b[this.p++] - 48; c = v & 255; } else if (c === 13) { if (b[this.p] === 10) this.p++; continue; } else if (c === 10) continue; }
      o.push(c);
    } return new St(Uint8Array.from(o));
  }
}
const seek = (b: Uint8Array, s: string, from: number, back?: boolean) => { const w = bytesOf(s); if (back) { for (let i = Math.min(from, b.length - w.length); i >= 0; i--) { let j = 0; while (j < w.length && b[i + j] === w[j]) j++; if (j === w.length) return i; } return -1; } for (let i = from; i <= b.length - w.length; i++) { let j = 0; while (j < w.length && b[i + j] === w[j]) j++; if (j === w.length) return i; } return -1; };
/** the bytes of a stream without what packs them; null when it is packed in a way that isn't read here (pictures) */
export async function open(doc: { get: (y: any) => any } | DocState, s: any) {
  let f = doc.get(s.d.Filter), p = doc.get(s.d.DecodeParms), b = s.s; f = f ? (Array.isArray(f) ? f.map((x) => doc.get(x)) : [f]) : []; p = Array.isArray(p) ? p : [p];
  for (let i = 0; i < f.length; i++) {
    const q = doc.get(p[i]) || {}; if (is(f[i], "FlateDecode") || is(f[i], "Fl")) { b = await inflate(b); if ((q.Predictor || 1) > 1) b = plain(b, q); }
    else if (is(f[i], "ASCIIHexDecode")) { const h = latin(b).replace(/[^0-9a-f]/gi, ""); b = Uint8Array.from({ length: h.length >> 1 }, (_, k) => parseInt(h.substr(k * 2, 2), 16)); } else return null;
  } return b;
}
function plain(b: Uint8Array<ArrayBuffer>, q: { Colors: any; BitsPerComponent: number; Columns: any; Predictor: number }) {
  const n = q.Colors || 1, bits = q.BitsPerComponent || 8, w = Math.ceil((q.Columns || 1) * n * bits / 8), px = Math.max(1, n * bits >> 3); if (q.Predictor === 2) { if (bits !== 8) return b; const o = b.slice(); for (let r = 0; r + w <= o.length; r += w) for (let i = px; i < w; i++) o[r + i] += o[r + i - px]; return o; }
  const rows = Math.floor(b.length / (w + 1)), o = new Uint8Array(rows * w); for (let r = 0; r < rows; r++) { const t = b[r * (w + 1)], s = r * (w + 1) + 1, d = r * w; for (let i = 0; i < w; i++) { const L = i >= px ? o[d + i - px] : 0, U = r ? o[d + i - w] : 0, C = r && i >= px ? o[d + i - w - px] : 0; let v = b[s + i]; if (t === 1) v += L; else if (t === 2) v += U; else if (t === 3) v += (L + U) >> 1; else if (t === 4) { const e = L + U - C, x = Math.abs(e - L), y = Math.abs(e - U), z = Math.abs(e - C); v += x <= y && x <= z ? L : y <= z ? U : C; } o[d + i] = v; } } return o;
}
export async function load(b: Uint8Array) {
  const at: Record<string, number> = {}, packed: Record<string, number[]> = {}, O = new Map(); let trailer = null, pos = seek(b, "startxref", b.length, true), next = pos < 0 ? -1 : +new Read(b, pos + 9).value(), hops = 0, after = -1; const doc: DocState = { objs: O, get, add, pages: [], trailer: null } as unknown as DocState;
  const raw = (p: number) => { const r = new Read(b, p); const n = r.value(); r.value(); r.gap(); r.word(); const v = r.value(); r.gap(); if (latin(b.subarray(r.p, r.p + 6)) !== "stream" || !v || v.constructor !== Object) return [n, v]; let s = r.p + 6; if (b[s] === 13) s++; if (b[s] === 10) s++; let len = v.Length; if (len instanceof Rf) len = at[len.n] != null ? raw(at[len.n])[1] : null; if (typeof len !== "number" || latin(b.subarray(s + len, s + len + 20)).trimStart().indexOf("endstream") !== 0) { len = seek(b, "endstream", s) - s; } return [n, new Sm(v, b.subarray(s, s + len))]; };
  while (next >= 0 && next < b.length && hops++ < 60) {
    const r = new Read(b, next); r.gap(); let d;
    if (latin(b.subarray(r.p, r.p + 4)) === "xref") { r.p += 4; for (;;) { r.gap(); if (b[r.p] === 116) break; const s = +r.word(); r.gap(); const n = +r.word(); if (!(n >= 0)) break; for (let i = 0; i < n; i++) { r.gap(); const o = +r.word(); r.gap(); r.word(); r.gap(); const t = r.word(); if (t === "n" && at[s + i] == null && !packed[s + i]) at[s + i] = o; } } r.p += 7; d = r.value(); }
    else { const x = raw(next)[1]; if (!(x instanceof Sm)) break; d = x.d; const v = await open({ get: (y: any) => y }, x), W = d.W, I = d.Index || [0, d.Size], w = W[0] + W[1] + W[2], num = (p: number, n: number) => { let q = 0; for (let i = 0; i < n; i++) q = q * 256 + v![p + i]; return q; }; let p = 0; for (let k = 0; k < I.length; k += 2) for (let i = 0; i < I[k + 1]; i++, p += w) { const id = I[k] + i, t = W[0] ? num(p, W[0]) : 1, y = num(p + W[0], W[1]), z = num(p + W[0] + W[1], W[2]); if (at[id] != null || packed[id]) continue; if (t === 1) at[id] = y; else if (t === 2) packed[id] = [y, z]; } }
    trailer = trailer || d; if (after >= 0) { next = after; after = -1; continue; } next = typeof d.Prev === "number" ? d.Prev : -1; /* Word keeps the tags of a page in a second list */ if (typeof d.XRefStm === "number") { after = next < 0 ? Infinity : next; next = d.XRefStm; }
  }
  if (!trailer) throw new Error("This PDF can’t be read.");
  for (const id in at) if (at[id] || at[id] === 0) { try { O.set(+id, raw(at[id])[1]); } catch { /* a lost object is empty */ } }
  const boxes = new Set(Object.values(packed).map((x) => x[0])); for (const id of boxes) { const s = O.get(id); if (!(s instanceof Sm)) continue; const v = await open(doc, s); if (!v) continue; const r = new Read(v), n: any = get(s.d.N!), L = []; for (let i = 0; i < n; i++) L.push([r.value(), r.value()]); for (const [k, o] of L) if (packed[k] && packed[k][0] === id) O.set(k, new Read(v, get(s.d.First!) + o).value()); O.delete(id); }
  let top = Math.max(0, ...O.keys()); function get(x: Folder) { let i = 0; while (x instanceof Rf && i++ < 20) x = O.get(x.n) ?? null; return x === undefined ? null : x; }
  function add(o: any) { O.set(++top, o); return new Rf(top); }
  doc.trailer = trailer; doc.root = get(trailer.Root); doc.pagesRef = doc.root.Pages; const had = new Set();
  (function walk(ref, up) { const n: any = get(ref); if (!n || had.has(n)) return; had.add(n); const g: Record<string, any> = { ...up }; for (const k of ["Resources", "MediaBox", "CropBox", "Rotate"]) if (n[k] != null) g[k] = (n as Record<string, any>)[k]; if (n.Kids) return (get(n.Kids) as any).forEach((k: any) => walk(k, g)); Object.assign(n, g); doc.pages.push(ref); })(doc.pagesRef, {});
  return doc;
}

/* ---------- pages ---------- */
/** the box a page shows: [x, y, width, height], and how it is turned */
export function size(doc: DocState, ref: Folder) { const p: any = doc.get(ref), n = (a: number[]) => { a = a && (doc.get(a as any) as any).map((x: Folder) => doc.get(x)); return a && a.length === 4 ? [Math.min(a[0], a[2]), Math.min(a[1], a[3]), Math.abs(a[2] - a[0]), Math.abs(a[3] - a[1])] : null; }, m = n(p.MediaBox) || [0, 0, 612, 792], c = n(p.CropBox); return { box: c && c[2] > 0 && c[3] > 0 ? c : m, media: m, turn: ((((doc.get(p.Rotate) || 0) as unknown as number) % 360) + 360) % 360 }; }
/** draws over a page (under: below what is on it). x and y are from the top left of the page as it is seen, w and h its size as seen: put() turns that into the page's own space */
export function over(doc: DocState | DocState2, ref: Folder, res: any, code: string, under?: string | boolean) {
  const p: any = doc.get(ref), R: any = p.Resources = { ...(doc.get(p.Resources) || {}) }, seen: Record<string, string> = {}; for (const k in res) { const had: any = R[k] = { ...(doc.get((R as Record<string, any>)[k]) || {}) }; for (const n in res[k]) { let m = n, i = 0; while (m in had) m = n + "z" + ++i; had[m] = res[k][n]; if (m !== n) seen[n] = m; } } for (const n in seen) code = code.replace(new RegExp("/" + n + "(?=\\s)", "g"), "/" + seen[n]);
  const s = (t: string) => doc.add(new Sm({}, bytesOf(t))), old = [].concat(p.Contents instanceof Rf && Array.isArray(doc.get(p.Contents)) ? doc.get(p.Contents) : p.Contents || []);
  p.Contents = under ? [s("q\n" + code + "\nQ\nq\n"), ...old, s("\nQ\n")] : [s("q\n"), ...old, s("\nQ\nq\n" + code + "\nQ\n")];
}
/** the matrix from the page as seen (points, y down) to its own space */
export function seen(doc: DocState, ref: Folder) { const { box: [x, y, w, h], turn } = size(doc, ref), f = (a: number[]) => a.map((v) => +v.toFixed(4)).join(" ") + " cm\n"; return turn === 90 ? { w: h, h: w, m: f([0, 1, 1, 0, x, y]) } : turn === 180 ? { w, h, m: f([-1, 0, 0, 1, x + w, y]) } : turn === 270 ? { w: h, h: w, m: f([0, -1, -1, 0, x + w, y + h]) } : { w, h, m: f([1, 0, 0, -1, x, y + h]) }; }
/** a picture for a page: a jpeg as it is, or a canvas, with its see-through parts */
/** a copy whose pages lie in the file as they are seen: a page that is only turned for the screen has all its letters standing on their side */
export async function level(b: Uint8Array) {
  const doc = await load(b), by = (p: number[], q: number[]) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3], p[4] * q[0] + p[5] * q[2] + q[4], p[4] * q[1] + p[5] * q[3] + q[5]], nums = (a: any): number[] | null => { const L = doc.get(a) as any; return Array.isArray(L) ? L.map((x) => doc.get(x) as any) : null; }, done = new Set<any>(); let turned = false;
  for (const ref of doc.pages) {
    const { box: [x, y, w, h], turn } = size(doc, ref as any), m = ({ 90: [0, -1, 1, 0, -y, x + w], 180: [-1, 0, 0, -1, x + w, y + h], 270: [0, 1, -1, 0, y + h, -x] } as Record<number, number[]>)[turn]; if (!m) continue; turned = true;
    const p: any = doc.get(ref as any), wide = turn !== 180, text = (t: string) => doc.add(new Sm({} as any, bytesOf(t))), old = [].concat(p.Contents instanceof Rf && Array.isArray(doc.get(p.Contents)) ? doc.get(p.Contents) as any : p.Contents || []); p.Contents = [text(`q ${m.map((v) => +v.toFixed(4)).join(" ")} cm\n`), ...old, text("\nQ\n")];
    p.MediaBox = [0, 0, wide ? h : w, wide ? w : h]; p.Rotate = 0; for (const k of ["CropBox", "TrimBox", "BleedBox", "ArtBox"]) delete p[k];
    /* a pattern counts from the corner of the page, whatever turns the page */ const P: any = doc.get((doc.get(p.Resources) as any)?.Pattern); for (const k in P || {}) { const q: any = doc.get(P[k]), d = q instanceof Sm ? q.d as any : q; if (!d || done.has(d)) continue; done.add(d); d.Matrix = by(nums(d.Matrix) || [1, 0, 0, 1, 0, 0], m); }
    for (const r of nums(p.Annots) || []) { const n: any = r, B = n && !done.has(n) && nums(n.Rect); if (!B) continue; done.add(n); const at = (a: number, b: number) => [m[0] * a + m[2] * b + m[4], m[1] * a + m[3] * b + m[5]], [u, v] = [at(B[0], B[1]), at(B[2], B[3])]; n.Rect = [Math.min(u[0], v[0]), Math.min(u[1], v[1]), Math.max(u[0], v[0]), Math.max(u[1], v[1])]; const Q = nums(n.QuadPoints); if (Q) n.QuadPoints = Q.flatMap((_, i) => (i % 2 ? [] : at(Q[i], Q[i + 1]))); const N: any = doc.get((doc.get(n.AP) as any)?.N); if (N instanceof Sm) (N.d as any).Matrix = by(nums((N.d as any).Matrix) || [1, 0, 0, 1, 0, 0], [m[0], m[1], m[2], m[3], 0, 0]); }
  }
  return turned ? await save(doc) : b;
}
/** a copy whose pages have their paper back: they were cut off right beside the text, and Word needs margins */
export async function roomy(b: Uint8Array) {
  const doc = await load(b), PAPER = [[612, 792], [595.3, 841.9]]; let any = false;
  for (const ref of doc.pages) {
    const { box: [u, v, w, h], media: [x, y, W, H] } = size(doc, ref as any), p: any = doc.get(ref as any); if (W < w + 40 || H < h + 40 || !PAPER.some(([a, c]) => (Math.abs(W - a) < 3 && Math.abs(H - c) < 3) || (Math.abs(W - c) < 3 && Math.abs(H - a) < 3))) continue;
    /* what was cut off stays away: it may be a name or a path nobody was to see */ const text = (t: string) => doc.add(new Sm({} as any, bytesOf(t))), old = [].concat(p.Contents instanceof Rf && Array.isArray(doc.get(p.Contents)) ? doc.get(p.Contents) as any : p.Contents || []); p.Contents = [text(`q ${[u, v, w, h].map((n) => +n.toFixed(3)).join(" ")} re W n\n`), ...old, text("\nQ\n")];
    any = true; p.MediaBox = [x, y, x + W, y + H]; for (const k of ["CropBox", "TrimBox", "BleedBox", "ArtBox"]) delete p[k];
  }
  return any ? await save(doc) : b;
}
/** a copy in which letters drawn in two halves are whole: some programs cut a letter where two coloured tiles meet and draw it once in each of them, which reads as two letters. The same bytes when there are none */
export async function whole(b: Uint8Array) {
  const doc = await load(b), N = "(-?\\d*\\.?\\d+(?:e-?\\d+)?)", piece = new RegExp(`\\bq\\s+${N} ${N} ${N} ${N} re\\s+W\\*? n\\s+BT\\s((?:(?!\\bET\\b|\\bBDC\\b|\\bBMC\\b|\\bEMC\\b)[^])*?)\\bET\\s+Q\\b`, "g"), place = new RegExp(`${N} ${N} Tm\\b`); let any = false;
  for (const ref of doc.pages) {
    const p: any = doc.get(ref as any), had: any[] = p.Contents instanceof Rf && Array.isArray(doc.get(p.Contents)) ? doc.get(p.Contents) as any : [].concat(p.Contents || []), L: Uint8Array[] = []; for (const c of had) { const s = await open(doc, doc.get(c) as any).catch(() => null); if (!s) { L.length = 0; break; } L.push(s, bytesOf("\n")); } if (!L.length) continue;
    let code = ""; const all = join(L); for (let i = 0; i < all.length; i += 32768) code += String.fromCharCode(...all.subarray(i, i + 32768)); if (!/ re\s+W\*? n\s+BT\s/.test(code)) continue;
    const cut: { from: number; to: number; s: string }[] = []; let last: { s: string; x: number; y: number; box: number[]; m: RegExpMatchArray } | null = null;
    for (const m of code.matchAll(piece)) {
      const box = m.slice(1, 5).map(Number), T = place.exec(m[5]), s = [...m[5].matchAll(/(\((?:\\[^]|[^\\)])*\)|<[^>]*>|\[[^\]]*\])\s*T[jJ]/g)].map((q) => q[1]).join(""); if (!T || !s || /^[\s()[\]]*$/.test(s)) { last = null; continue; } const x = +T[1], y = +T[2], a = last?.box;
      if (last && a && last.s === s && Math.abs(last.x - x) < 1 && Math.abs(last.y - y) < 1 && Math.abs(a[0] - box[0]) + Math.abs(a[1] - box[1]) > 1 && (Math.abs(a[0] + a[2] - box[0]) < 1 || Math.abs(box[0] + box[2] - a[0]) < 1 || Math.abs(a[1] + a[3] - box[1]) < 1 || Math.abs(box[1] + box[3] - a[1]) < 1)) {
        const l = Math.min(a[0], box[0]), t = Math.min(a[1], box[1]), all2 = [l, t, Math.max(a[0] + a[2], box[0] + box[2]) - l, Math.max(a[1] + a[3], box[1] + box[3]) - t], at = last.m.index!; cut.push({ from: at, to: at + last.m[0].indexOf(" re"), s: `q ${all2.map((v) => +v.toFixed(3)).join(" ")}` }, { from: m.index!, to: m.index! + m[0].length, s: "" }); last = null; continue;
      }
      last = { s, x, y, box, m };
    }
    if (!cut.length) continue; let out = "", i = 0; for (const c of cut) { out += code.slice(i, c.from) + c.s; i = c.to; } p.Contents = [doc.add(new Sm({} as any, bytesOf(out + code.slice(i))))]; any = true;
  }
  return any ? await save(doc) : b;
}
/** a copy in which what lies on a page (filled-in fields of a form, typed boxes, stamps, drawn lines) is part of the page; the same bytes when there is nothing like that. on: the pages (from 1) where something is written or drawn that way, which keep their look */
export async function settle(b: Uint8Array): Promise<{ b: Uint8Array; on: Set<number> }> {
  const on = new Set<number>(), doc = await load(b), list = (a: any): any[] => { const L = doc.get(a) as any; return Array.isArray(L) ? L : []; }, nums = (a: any, n: number): number[] | null => { const L = list(a).map((x) => doc.get(x) as any); return L.length === n && L.every((x) => typeof x === "number") ? L : null; }, f = (v: number) => +v.toFixed(4), form: any = doc.get((doc.root as any)?.AcroForm), shared: any = form && doc.get(form.DR); let any = 0;
  for (const [at, ref] of doc.pages.entries()) {
    const p: any = doc.get(ref as any), stay: any[] = [], X: Record<string, any> = {}; let code = "";
    for (const r of list(p.Annots)) {
      const a: any = doc.get(r); if (!a) continue; const kind = (doc.get(a.Subtype) as any)?.n, flags = Number(doc.get(a.F)) || 0; let ap: any = (doc.get(a.AP) as any)?.N, N: any = doc.get(ap); if (N && !(N instanceof Sm)) { const way = (doc.get(a.AS) as any)?.n; ap = way && N[way]; N = ap && doc.get(ap); }
      const B = nums(a.Rect, 4); if (!B || !(N instanceof Sm) || flags & 35 || /^(Link|Popup|Text|FileAttachment|Sound|Movie|Screen|RichMedia)$/.test(kind || "Link")) { stay.push(r); continue; }
      const d: any = N.d, box = nums(d.BBox, 4), m = nums(d.Matrix, 6) || [1, 0, 0, 1, 0, 0]; if (!box) { stay.push(r); continue; }
      /* the box of the drawing, turned as its matrix says, comes to lie on the place of the annotation */ const C4 = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]), x0 = Math.min(...C4.map((c) => c[0])), x1 = Math.max(...C4.map((c) => c[0])), y0 = Math.min(...C4.map((c) => c[1])), y1 = Math.max(...C4.map((c) => c[1])); if (x1 - x0 < .01 || y1 - y0 < .01) { stay.push(r); continue; }
      const l = Math.min(B[0], B[2]), t = Math.min(B[1], B[3]), sx = Math.abs(B[2] - B[0]) / (x1 - x0), sy = Math.abs(B[3] - B[1]) / (y1 - y0); d.Type = nm("XObject"); d.Subtype = nm("Form"); const own: any = doc.get(d.Resources); if (shared && !own?.Font) d.Resources = { ...(own || {}), ...(shared.Font ? { Font: shared.Font } : {}) };
      if (!/^(Highlight|Underline|StrikeOut|Squiggly)$/.test(kind)) { const s = await open(doc, N).catch(() => null); if (s && /(^|\s)(Tj|TJ|'|"|f\*?|F|S|s|B\*?|b\*?|Do|sh)(\s|$)/.test(new TextDecoder("latin1").decode(s))) on.add(at + 1); }
      const n = "An" + ++any; X[n] = ap instanceof Rf ? ap : doc.add(N as any); code += `q ${f(sx)} 0 0 ${f(sy)} ${f(l - x0 * sx)} ${f(t - y0 * sy)} cm /${n} Do Q\n`;
    }
    if (code) { p.Annots = stay; over(doc, ref as any, { XObject: X }, code); }
  }
  return any ? { b: await save(doc), on } : { b, on };
}
export async function picture(doc: DocState | DocState2, src: HTMLCanvasElement | Uint8Array<any>) {
  if (src instanceof Uint8Array) { let i = 2, w = 0, h = 0, n = 3; while (i < src.length) { if (src[i] !== 255) { i++; continue; } const m = src[i + 1]; if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) { h = src[i + 5] * 256 + src[i + 6]; w = src[i + 7] * 256 + src[i + 8]; n = src[i + 9]; break; } i += 2 + (src[i + 2] * 256 + src[i + 3]); } return doc.add(new Sm({ Type: nm("XObject"), Subtype: nm("Image"), Width: w, Height: h, ColorSpace: nm(n === 1 ? "DeviceGray" : n === 4 ? "DeviceCMYK" : "DeviceRGB"), BitsPerComponent: 8, Filter: nm("DCTDecode") }, src)); }
  const w = src.width, h = src.height, d = src.getContext("2d")!.getImageData(0, 0, w, h).data, rgb = new Uint8Array(w * h * 3), a = new Uint8Array(w * h); let clear = false; for (let i = 0, j = 0; i < a.length; i++, j += 3) { rgb[j] = d[i * 4]; rgb[j + 1] = d[i * 4 + 1]; rgb[j + 2] = d[i * 4 + 2]; a[i] = d[i * 4 + 3]; if (a[i] < 255) clear = true; }
  const D: DState = { Type: nm("XObject"), Subtype: nm("Image"), Width: w, Height: h, ColorSpace: nm("DeviceRGB"), BitsPerComponent: 8, Filter: nm("FlateDecode") } as DState; if (clear) D.SMask = doc.add(new Sm({ Type: nm("XObject"), Subtype: nm("Image"), Width: w, Height: h, ColorSpace: nm("DeviceGray"), BitsPerComponent: 8, Filter: nm("FlateDecode") }, await deflate(a))); return doc.add(new Sm(D, await deflate(rgb)));
}
/** a new file: pages of the sizes given, or empty */
export function fresh() { const O = new Map(), doc: DocState2 = { objs: O, pages: [], get(x: Folder) { let i = 0; while (x instanceof Rf && i++ < 20) x = O.get(x.n) ?? null; return x === undefined ? null : x; }, add(o: any) { O.set(O.size + 1, o); return new Rf(O.size); }, trailer: {} } as unknown as DocState2; doc.pagesRef = doc.add({ Type: nm("Pages"), Kids: [], Count: 0 }); doc.root = { Type: nm("Catalog"), Pages: doc.pagesRef }; doc.trailer.Root = doc.add(doc.root); return doc; }
export function page(doc: DocState2 | DocState, w: number, h: number) { const r = doc.add({ Type: nm("Page"), Parent: doc.pagesRef, MediaBox: [0, 0, w, h], Resources: {}, Contents: [] }); doc.pages.push(r); return r; }

/* ---------- writing ---------- */
const numb = (n: number) => (Number.isInteger(n) ? "" + n : (+n.toFixed(5)).toString().replace(/e.*/, ""));
function write(v: any, lock?: (b: Uint8Array<ArrayBuffer>) => any) {
  if (v === null || v === undefined) return "null"; if (typeof v === "number") return numb(v); if (typeof v === "boolean") return "" + v; if (v instanceof Nm) return "/" + v.n.replace(/[^\x21-\x7e]|[#()<>[\]{}/%]/g, (c) => "#" + (c.charCodeAt(0) & 255).toString(16).padStart(2, "0")); if (v instanceof Rf) return v.n + " " + v.g + " R";
  if (v instanceof St) { const b = lock ? lock(v.b) : v.b; let h = ""; for (const x of b) h += x.toString(16).padStart(2, "0"); return "<" + h + ">"; } if (Array.isArray(v)) return "[" + v.map((x): any => write(x, lock)).join(" ") + "]";
  let s = "<<"; for (const k in v) if (v[k] !== undefined && (v as Record<string, any>)[k] !== null) s += write(new Nm(k)) + " " + write((v as Record<string, any>)[k], lock) + " "; return s + ">>";
}
/** only what the pages use is written. info: { Title, Author… }, password: AES-256 */
/** the tags point at every page: takes out what they say about pages that are no longer in the file, or those pages would stay in it unseen */
function untagged(doc: DocState | DocState2, kept: Set<number>) {
  const lost = new Set<number>(), had = new Set<any>(), gone = (r: any) => r instanceof Rf && !kept.has(r.n), root: any = doc.root && doc.get((doc.root as any).StructTreeRoot);
  const trim = (v: any): boolean => {
    if (had.has(v)) return true; had.add(v); const away = gone(v.Pg), inner: any = doc.get(v.K), K: any[] = Array.isArray(inner) ? inner : v.K == null ? [] : [v.K];
    const own = K.filter((k) => { const d: any = doc.get(k); if (typeof d === "number") return !away; if (!d || d.constructor !== Object) return false; if (!d.S) return !gone(d.Pg); if (trim(d)) return true; if (k instanceof Rf) lost.add(k.n); return false; });
    if (own.length !== K.length) v.K = own; if (away) for (const k of ["Pg", "Alt", "ActualText", "E", "T"]) delete v[k]; return own.length > 0 || !(away || K.length);
  };
  if (root && root.constructor === Object) trim(root); return lost;
}
export async function save(doc: DocState | DocState2, o: { info?: Record<string, any>; password?: string; clean?: any } = {}) {
  const pr: any = doc.get(doc.pagesRef); pr.Type = nm("Pages"); pr.Kids = doc.pages; pr.Count = doc.pages.length; delete pr.Parent; for (const k of ["Resources", "MediaBox", "CropBox", "Rotate"]) delete (pr as Record<string, any>)[k]; doc.pages.forEach((r) => { (doc.get(r) as any).Parent = doc.pagesRef; });
  if (o.info) { const I = { ...(o.clean ? {} : doc.get(doc.trailer.Info) || {}) }; for (const k in o.info) if (o.info[k]) (I as Record<string, any>)[k] = o.info[k] instanceof St ? o.info[k] : words(o.info[k]); else delete (I as Record<string, any>)[k]; doc.trailer.Info = doc.add(I); }
  const kept = new Set(doc.pages.map((r: any) => r.n)), lost = untagged(doc, kept), out = (n: number, v: any) => lost.has(n) || (!!v && v.constructor === Object && v.Type instanceof Nm && is(v.Type, "Page") && !kept.has(n));
  const mark = new Map(), order = [], stack = [doc.trailer.Root, doc.trailer.Info].filter(Boolean); while (stack.length) { const x = stack.pop(); if (x instanceof Rf) { if (mark.has(x.n)) continue; const v = doc.objs.get(x.n); if (v === undefined || out(x.n, v)) continue; mark.set(x.n, 0); order.push(x.n); stack.push(v); } else if (x instanceof Sm) stack.push(x.d); else if (Array.isArray(x)) for (const y of x) { if (y && typeof y === "object") stack.push(y); } else if (x && x.constructor === Object) for (const k in x) if (x[k] && typeof x[k] === "object") stack.push(x[k]); }
  order.sort((a, b) => a - b); order.forEach((n, i) => mark.set(n, i + 1)); const again = (v: AgainValues | DState): any => v instanceof Rf ? (mark.has(v.n) ? new Rf(mark.get(v.n)) : null) : v instanceof Sm || v instanceof Nm || v instanceof St || !v || typeof v !== "object" ? v : Array.isArray(v) ? v.map(again) : Object.fromEntries(Object.entries(v).map(([k, x]) => [k, again(x)]));
  const parts: Uint8Array[] = [], off = []; let len = 0; const put = (x: string | Uint8Array) => { const b = typeof x === "string" ? bytesOf(x) : x; parts.push(b); len += b.length; }; put("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n");
  const key = o.password ? await locks(o.password) : null; let n = order.length, small = []; const id = crypto.getRandomValues(new Uint8Array(16));
  for (const k of order) {
    const v = doc.objs.get(k), m = mark.get(k); if (!(v instanceof Sm)) { if (!key) { small.push([m, write(again(v))]); continue; } off[m] = [1, len]; const S: any[] = []; write(again(v), (b) => { S.push(b); return b; }); const E: Uint8Array<ArrayBuffer>[] = []; for (const b of S) E.push(await key.lock(b)); let i = 0; put(m + " 0 obj\n" + write(again(v), () => E[i++]) + "\nendobj\n"); continue; }
    let d = again(v.d), s = v.s; if (!d.Filter && s.length > 60) { const z = await deflate(s); if (z.length < s.length) { s = z; d.Filter = nm("FlateDecode"); delete d.DecodeParms; } } if (key) s = await key.lock(s); d.Length = s.length; off[m] = [1, len]; put(m + " 0 obj\n" + write(d) + "\nstream\n"); put(s); put("\nendstream\nendobj\n");
  }
  for (let i = 0; i < small.length; i += 200) { const g = small.slice(i, i + 200), m = ++n; let h = "", t = ""; g.forEach(([a, s], j) => { h += a + " " + t.length + " "; t += s + "\n"; off[a] = [2, m, j]; }); const z = await deflate(bytesOf(h + t)); off[m] = [1, len]; put(m + " 0 obj\n" + write({ Type: nm("ObjStm"), N: g.length, First: h.length, Filter: nm("FlateDecode"), Length: z.length }) + "\nstream\n"); put(z); put("\nendstream\nendobj\n"); }
  const T = { Root: again(doc.trailer.Root), Info: doc.trailer.Info ? again(doc.trailer.Info) : undefined, ID: [new St(id), new St(id)] } as { Root: any; Info: any; ID: St[]; Encrypt: Rf }; if (key) { off[++n] = [1, len]; put(n + " 0 obj\n" + write(key.dict) + "\nendobj\n"); T.Encrypt = new Rf(n); }
  const start = len, x = ++n; off[x] = [1, start]; const R = new Uint8Array((x + 1) * 7); for (let i = 1; i <= x; i++) { const e = off[i] || [0, 0]; R[i * 7] = e[0]; for (let j = 0; j < 4; j++) R[i * 7 + 4 - j] = Math.floor(e[1] / 256 ** j) & 255; R[i * 7 + 5] = (e[2] || 0) >> 8; R[i * 7 + 6] = (e[2] || 0) & 255; } const z = await deflate(R);
  put(x + " 0 obj\n" + write({ Type: nm("XRef"), Size: x + 1, W: [1, 4, 2], ...T, Filter: nm("FlateDecode"), Length: z.length }) + "\nstream\n"); put(z); put("\nendstream\nendobj\nstartxref\n" + start + "\n%%EOF\n"); return join(parts);
}

/* ---------- a password: AES-256 as PDF 2.0 has it ---------- */
async function aes(key: Uint8Array<ArrayBuffer>, iv: Uint8Array<ArrayBuffer>, data: any, bare?: boolean) { const k = await crypto.subtle.importKey("raw", key, "AES-CBC", false, ["encrypt"]), c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-CBC", iv }, k, data)); return bare ? c.subarray(0, data.length) : c; }
const sha = async (n: number, b: Uint8Array<ArrayBuffer>) => new Uint8Array(await crypto.subtle.digest("SHA-" + n, b));
async function hash(pw: Uint8Array<ArrayBuffer>, salt: Uint8Array<ArrayBuffer>, u: Uint8Array<ArrayBuffer>) { let K = await sha(256, join([pw, salt, u])); for (let i = 0, last = 0; i < 64 || last > i - 32; i++) { const one = join([pw, K, u]), all = new Uint8Array(one.length * 64); for (let j = 0; j < 64; j++) all.set(one, j * one.length); const E = await aes(K.subarray(0, 16), K.subarray(16, 32), all, true); let m = 0; for (let j = 0; j < 16; j++) m += E[j]; K = await sha([256, 384, 512][m % 3], E); last = E[E.length - 1]; } return K.subarray(0, 32); }
async function locks(password: string) {
  const rnd = (n: number) => crypto.getRandomValues(new Uint8Array(n)), none = new Uint8Array(0), pw = enc.encode(password.normalize("NFKC")).subarray(0, 127), file = rnd(32), zero = new Uint8Array(16), own = rnd(24), us = rnd(16), os = rnd(16), op = enc.encode(String.fromCharCode(...own.map((x) => 33 + x % 90)));
  const U = join([await hash(pw, us.subarray(0, 8), none), us]), UE = await aes(await hash(pw, us.subarray(8), none), zero, file, true), O = join([await hash(op, os.subarray(0, 8), U), os]), OE = await aes(await hash(op, os.subarray(8), U), zero, file, true), P = -4, pm = new Uint8Array(16); pm.set([P & 255, (P >> 8) & 255, (P >> 16) & 255, (P >> 24) & 255, 255, 255, 255, 255, 84, 97, 100, 98]); pm.set(rnd(4), 12);
  return { lock: async (b: Uint8Array) => { const iv = rnd(16); return join([iv, await aes(file, iv, b)]); }, dict: { Filter: nm("Standard"), V: 5, R: 6, Length: 256, P, U: new St(U), O: new St(O), UE: new St(UE), OE: new St(OE), Perms: new St(await aes(file, zero, pm, true)), CF: { StdCF: { CFM: nm("AESV3"), AuthEvent: nm("DocOpen"), Length: 32 } }, StmF: nm("StdCF"), StrF: nm("StdCF") } };
}
/** pdf.js draws a page in steps and waits for the screen between them, and a browser gives a tab that nobody looks at no screen: the work would stand still until they come back. The steps of this page go on by themselves */
export function awake<T>(page: T): T {
  const p = page as any; if (p.awake) return page; p.awake = true; const render = p.render.bind(p);
  p.render = (o: unknown) => {
    const task = render(o), own = task._internalRenderTask; if (!own) return task; own._useRequestAnimationFrame = false;
    const ch = new MessageChannel(); let go: (() => void) | null = null; ch.port1.onmessage = () => { const f = go; go = null; f?.(); };
    task.onContinue = (next: () => void) => { go = next; ch.port2.postMessage(0); }; const end = () => ch.port1.close(); task.promise.then(end, end); return task;
  };
  return page;
}
