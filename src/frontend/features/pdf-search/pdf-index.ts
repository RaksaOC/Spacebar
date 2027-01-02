/* The index itself, without a database: which pages have which three letters next to each other. A part of it (a segment) is for 256 pages at most, of one PDF or of several small ones, so a page is
   one byte. Three letters that are on few pages have a list of them; the ones on many have 32 bytes, a bit for each page. They are in order, in blocks of a few hundred: a search reads the one block
   that can have its letters, never the whole list. A page that has all the three letters of a phrase may have the phrase; whether it does is looked up in its words (pdf-query.ts). */
import { END } from "./pdf-normalize.js";

/** Pages in one part. */
export const PART = 256;
/** How many different three letters are in one block. */
const BLOCK = 256;
/* from this many pages on a bit for each page takes less room than a list of them */
const MANY = 32;
export type Grams = Float64Array;
/** dir: the first three letters of every block. */
export interface Segment { dir: Float64Array; blocks: Uint8Array<ArrayBuffer>[] }

/* three letters are one number, 16 bits for each: their order is the order of the letters */
const gram = (s: string, i: number) => s.charCodeAt(i) * 4294967296 + s.charCodeAt(i + 1) * 65536 + s.charCodeAt(i + 2);
// A trigram uses 48 bits. Use a disjoint range for a small Bloom filter over
// two characters on either side of a space. This rules out many pages where
// all the common words occur separately. A collision only adds a candidate.
export const BOUNDARY = 2 ** 48;
function boundaries(t: string): number[] {
  const keys: number[] = [];
  for (let i = t.indexOf(" ", 2); i >= 0 && i + 2 < t.length; i = t.indexOf(" ", i + 1)) {
    if (t[i - 2] === END || t[i - 1] === END || t[i + 1] === END || t[i + 2] === END) continue;
    let h = 17;
    for (let j = i - 2; j <= i + 2; j++) h = Math.imul(h ^ t.charCodeAt(j), 16777619);
    const step = (h >>> 16) | 1;
    for (let n = 0; n < 3; n++) keys.push(BOUNDARY + ((h + n * step) & 4095));
  }
  return keys;
}
/** All the different three letters and boundary keys of a page, in order. */
export function grams(t: string): Grams {
  const keys = boundaries(t), all = new Float64Array(Math.max(0, t.length - 2) + keys.length); all.set(keys); let n = keys.length; for (let i = 0, stop = t.indexOf(END); i + 2 < t.length; i++) { if (stop >= 0 && stop < i) stop = t.indexOf(END, i); if (stop >= 0 && stop < i + 3) { i = stop; continue; } all[n++] = gram(t, i); }
  const L = all.subarray(0, n).sort(); let k = 0; for (let i = 0; i < n; i++) if (!i || L[i] !== L[i - 1]) L[k++] = L[i]; return L.slice(0, k);
}
/** The three letters to look for a phrase by: all of them, or of a long one some from everywhere in it. */
export function wanted(t: string, most = 24): number[] { const L = [...grams(t)]; if (L.length <= most) return L; const out: number[] = []; for (let i = 0; i < most; i++) out.push(L[Math.floor(i * L.length / most)]); return out; }

/* ---------- bytes ---------- */
class Pen { b = new Uint8Array(4096); n = 0;
  room(k: number) { if (this.n + k > this.b.length) { const b = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); b.set(this.b); this.b = b; } }
  /** a number, 7 bits to a byte */ num(x: number) { this.room(8); while (x > 127) { this.b[this.n++] = (x % 128) | 128; x = Math.floor(x / 128); } this.b[this.n++] = x; }
  put(a: Uint8Array) { this.room(a.length); this.b.set(a, this.n); this.n += a.length; } done() { return this.b.slice(0, this.n); } }
class Eye { b: Uint8Array; n = 0; constructor(b: Uint8Array) { this.b = b; } get more() { return this.n < this.b.length; }
  num() { let x = 0, k = 1; for (;;) { if (this.n >= this.b.length) throw new RangeError("The index is damaged"); const c = this.b[this.n++]; x += (c & 127) * k; if (c < 128) return x; k *= 128; } }
  take(k: number) { if (this.n + k > this.b.length) throw new RangeError("The index is damaged"); return this.b.subarray(this.n, this.n += k); } }

/** What is in a block: three letters, and the pages that have them. */
export function* open(b: Uint8Array): Generator<[number, number[]]> { const e = new Eye(b); let g = 0; while (e.more) { g += e.num(); yield [g, pages(e)]; } }
function pages(e: Eye): number[] { const n = e.take(1)[0]; if (n) return [...e.take(n)]; const bits = e.take(32), L: number[] = []; for (let p = 0; p < 256; p++) if (bits[p >> 3] & (1 << (p & 7))) L.push(p); return L; }
function write(rows: Iterable<[number, ArrayLike<number>]>): Segment {
  const dir: number[] = [], blocks: Uint8Array<ArrayBuffer>[] = []; let pen = new Pen(), n = 0, last = 0;
  for (const [g, L] of rows) { if (!n) { dir.push(g); last = 0; } pen.num(g - last); last = g; if (L.length < MANY) { pen.put(Uint8Array.of(L.length)); pen.put(Uint8Array.from(L)); } else { const bits = new Uint8Array(33); for (let i = 0; i < L.length; i++) bits[1 + (L[i] >> 3)] |= 1 << (L[i] & 7); pen.put(bits); } if (++n === BLOCK) { blocks.push(pen.done()); pen = new Pen(); n = 0; } }
  if (n) blocks.push(pen.done()); return { dir: Float64Array.from(dir), blocks };
}
function made(M: Map<number, number[]>): Segment { const keys = Float64Array.from(M.keys()).sort(); return write((function* () { for (const g of keys) yield [g, M.get(g)!] as [number, number[]]; })()); }
/** A part from its pages. at: the place of a page in it. */
export function build(L: { at: number; grams: Grams }[]): Segment { const M = new Map<number, number[]>(); for (const p of L) { if (p.at >= PART) throw new RangeError("Too many pages for one part"); for (const g of p.grams) { const had = M.get(g); if (had) had.push(p.at); else M.set(g, [p.at]); } } return made(M); }
/** One part from others. move: the new place of a page, or -1 for one that goes: then nothing of it stays. */
export function merge(L: { blocks: Uint8Array[]; move: (page: number) => number }[]): Segment { const M = new Map<number, number[]>(); for (const s of L) for (const b of s.blocks) for (const [g, P] of open(b)) for (const p of P) { const to = s.move(p); if (to < 0) continue; const had = M.get(g); if (had) had.push(to); else M.set(g, [to]); } for (const P of M.values()) P.sort((a, b) => a - b); return made(M); }

/* ---------- looking up ---------- */
/** The block that has these three letters if any has, or -1. */
export function blockOf(dir: Float64Array, g: number): number { let a = 0, z = dir.length; while (a < z) { const m = (a + z) >> 1; if (dir[m] <= g) a = m + 1; else z = m; } return a - 1; }
/** The pages in a block that have them. */
export function within(b: Uint8Array, g: number): number[] { const e = new Eye(b); let x = 0; while (e.more) { x += e.num(); if (x === g) return pages(e); if (x > g) break; const n = b[e.n++]; e.n += n || 32; if (e.n > b.length) throw new RangeError("The index is damaged"); } return []; }
export const lookup = (dir: Float64Array, blocks: Uint8Array[], g: number): number[] => { const i = blockOf(dir, g); return i < 0 ? [] : within(blocks[i], g); };
/** The pages that are in all of these lists. */
export function every(L: number[][]): number[] {
  if (!L.length) return [];
  // The posting lists are sorted. Intersect in place on a copy of the shortest.
  const [first, ...rest] = [...L].sort((x, y) => x.length - y.length), out = first.slice();
  for (const list of rest) {
    let n = 0, j = 0;
    for (const p of out) {
      while (j < list.length && list[j] < p) j++;
      if (list[j] === p) out[n++] = p;
    }
    out.length = n;
    if (!n) break;
  }
  return out;
}

/* ---------- the words of a page ---------- */
/** text: the words; runs: where they are in the text of the viewer, [place in text, place there, how many]; right: the viewer puts the Khmer of this page right first (pdf-khmer.ts), and counts in that. */
export interface PageText { text: string; runs: [number, number, number][]; right: boolean }
/* written and read by hand: by way of a Blob and a Response it takes almost three times as long, and a search may open hundreds of pages */
async function through(b: Uint8Array<ArrayBuffer>, s: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  const w = s.writable.getWriter(), r = s.readable.getReader(), L: Uint8Array<ArrayBuffer>[] = [], no = () => { /* the reader hears of it too */ }; let n = 0; w.write(b).catch(no); w.close().catch(no); for (;;) { const x = await r.read(); if (x.done) break; L.push(x.value as Uint8Array<ArrayBuffer>); n += x.value.length; } if (L.length === 1) return L[0];
  const out = new Uint8Array(n); let at = 0; for (const x of L) { out.set(x, at); at += x.length; } return out;
}
const RAW = 0, DEFLATED = 1;
// Some browsers expose the stream APIs without supporting raw deflate.
// Probe the decoder once per implementation before writing compressed pages.
let decoder: typeof DecompressionStream | undefined;
async function compress(plain: Uint8Array<ArrayBuffer>) {
  try {
    if (typeof CompressionStream !== "function" || typeof DecompressionStream !== "function") return null;
    if (decoder !== DecompressionStream) {
      new DecompressionStream("deflate-raw");
      decoder = DecompressionStream;
    }
    return await through(plain, new CompressionStream("deflate-raw"));
  } catch { return null; }
}
/** A page as it is saved: each by itself, so that reading one reads only that one, and a damaged one hurts no other. */
export async function pack(p: PageText): Promise<Uint8Array<ArrayBuffer>> {
  const pen = new Pen(), text = new TextEncoder().encode(p.text); pen.num(p.right ? 1 : 0); pen.num(text.length); pen.put(text); pen.num(p.runs.length); let a = 0, v = 0; for (const [at, to, n] of p.runs) { pen.num(at - a); pen.num(to < v ? (v - to) * 2 + 1 : (to - v) * 2); pen.num(n); a = at + n; v = to + n; }
  const plain = pen.done(), small = await compress(plain), b = small && small.length < plain.length ? small : plain, out = new Uint8Array(b.length + 5); out[0] = b === plain ? RAW : DEFLATED; new DataView(out.buffer).setUint32(1, sum(b)); out.set(b, 5); return out;
}
/* notices a damaged record before anything of it is shown */
function sum(b: Uint8Array): number { let h = 2166136261; for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619); return h >>> 0; }
export async function unpack(z: Uint8Array): Promise<PageText> {
  const body = z.slice(5); if (z.length < 5 || sum(body) !== new DataView(z.buffer, z.byteOffset).getUint32(1)) throw new RangeError("The index is damaged"); const e = new Eye(z[0] === DEFLATED ? await through(body, new DecompressionStream("deflate-raw")) : body);
  const right = e.num() === 1, text = new TextDecoder().decode(e.take(e.num())), runs: [number, number, number][] = []; let a = 0, v = 0; for (let n = e.num(); n > 0; n--) { const at = a + e.num(), d = e.num(), to = d % 2 ? v - (d - 1) / 2 : v + d / 2, len = e.num(); runs.push([at, to, len]); a = at + len; v = to + len; } return { text, runs, right };
}
/** Where text[a] to text[b] is in the viewer's text: one piece, or several when something else stands in between. */
export function spans(runs: [number, number, number][], a: number, b: number): [number, number][] { const out: [number, number][] = []; for (const [at, to, n] of runs) { const x = Math.max(a, at), z = Math.min(b, at + n); if (x >= z) continue; const from = to + x - at, was = out[out.length - 1]; if (was && was[0] + was[1] === from) was[1] += z - x; else out.push([from, z - x]); } return out; }
