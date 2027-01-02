/* Khmer in a PDF, put right. Word, InDesign and others name Khmer letters wrongly in the PDFs they write ("កើត" is stored as "កកើត"), so copying,
   searching and converting gave gibberish. The outlines of the letters are still the font's own: each is looked up in a list made from the common
   Khmer fonts (tools/khmer/shapes.py), the letters are put from the order they are drawn into the order they are written, and a copy of the PDF gets
   them as "ActualText", the way Chrome and Google Docs do it. Everything that reads a PDF here already understands that. */
import type { DocState } from "./pdf-core.ts";
import * as C from "./pdf-core.js";
import { contains, content, fontOf, latin, spoken, type Font } from "./pdf-words.js";
import { OLD, oldFonts } from "./pdf-old.js";
import { cff, listed } from "./pdf-cff.js";

const KHMER = /[\u1780-\u17ff]/, NAMED = /khm|noto ?s(ans|erif)khmer|^kh[-_ ]|leelaw|daun|mool|nida|bayon|battamb|angkor|siemreap|moul|muol|bokor|hanuman|koulen|kantumruy|nokora|content|dangrek|suwanna|santepheap|sbbic|busra|mondul/i;

/* ---------- the list of outlines ---------- */
interface Row { at: Uint32Array; low: Uint8Array; high: Uint8Array }
/** exact: outlines, point by point. built: how an outline is made, which stays the same in another version of the font */
interface Shapes { names: string[]; exact: Row; built: Row }
let shapes: Promise<Shapes | null> | undefined;
async function list(): Promise<Shapes | null> {
  const r = await fetch("/assets/khmer-shapes.dat"); if (!r.ok) return null; const b = new Uint8Array(await r.arrayBuffer()), v = new DataView(b.buffer), text = v.getUint32(0, true); let p = 4 + text; const names = new TextDecoder().decode(b.subarray(4, p)).split("\n");
  const row = (): Row => { const n = v.getUint32(p, true), size = v.getUint32(p + 4, true), low = b.subarray(p + 8, p + 8 + n), high = b.subarray(p + 8 + n, p + 8 + n * 2), at = new Uint32Array(n); let q = p + 8 + n * 2; p = q + size; for (let i = 0, last = 0; i < n; i++) { let d = 0, k = 1; for (;;) { const c = b[q++]; d += (c & 127) * k; if (c < 128) break; k *= 128; } at[i] = last += d; } return { at, low, high }; };
  const exact = row(); return { names, exact, built: row() };
}
/** the letters of an outline: "" for a stroke that is no letter, undefined for one that isn't in the list */
function find(S: Shapes, R: Row, h: number): string | undefined { if (!h) return; let a = 0, z = R.at.length - 1; while (a <= z) { const m = (a + z) >> 1, x = R.at[m]; if (x === h) return S.names[R.low[m] | R.high[m] << 8]; if (x < h) a = m + 1; else z = m - 1; } }

/* ---------- the outlines of a TrueType font ---------- */
const fnv = (L: number[]) => { let h = 0x811c9dc5; for (const x of L) { h = Math.imul(h ^ (x & 255), 0x01000193); h = Math.imul(h ^ ((x >> 8) & 255), 0x01000193); } return h >>> 0; };
class Outlines {
  declare v: DataView; declare T: Record<string, [number, number]>; declare long: boolean; declare had: Map<number, number>; declare built: Map<number, number>; declare em: number; declare wide: number;
  constructor(b: Uint8Array) { const v = this.v = new DataView(b.buffer, b.byteOffset, b.byteLength); this.T = {}; this.had = new Map(); this.built = new Map(); for (let i = 0; i < v.getUint16(4); i++) { const p = 12 + i * 16; this.T[String.fromCharCode(b[p], b[p + 1], b[p + 2], b[p + 3])] = [v.getUint32(p + 8), v.getUint32(p + 12)]; } this.long = v.getInt16(this.T.head[0] + 50) !== 0; this.em = v.getUint16(this.T.head[0] + 18) || 1000; this.wide = this.T.hhea ? v.getUint16(this.T.hhea[0] + 34) : 0; }
  /** how far a glyph moves the pen, in thousandths */
  step(g: number) { const m = this.T.hmtx; if (!m || !this.wide) return -1; const p = m[0] + Math.min(g, this.wide - 1) * 4; return p + 2 > this.v.byteLength ? -1 : this.v.getUint16(p) * 1000 / this.em; }
  /** where the middle of what a glyph draws lies from the pen, in thousandths; 0 when unknown */
  mid(g: number) { try { const v = this.v, [o, size] = this.T.loca, w = this.long ? 4 : 2; if ((g + 2) * w > size) return 0; const at = (i: number) => (this.long ? v.getUint32(o + i * 4) : v.getUint16(o + i * 2) * 2) + this.T.glyf[0], a = at(g); return at(g + 1) <= a ? 0 : (v.getInt16(a + 2) + v.getInt16(a + 6)) * 500 / this.em; } catch { return 0; } }
  /** a number for the outline of a glyph, the same in every PDF; 0 for an empty one. The same sum as in tools/khmer/shapes.py */
  hash(g: number, deep = 0): number { const was = this.had.get(g); if (was !== undefined) return was; let h = 0; try { h = this.sum(g, deep); } catch { /* cut short */ } this.had.set(g, h); return h; }
  sum(g: number, deep: number) {
    const v = this.v, [o, size] = this.T.loca, w = this.long ? 4 : 2; if ((g + 2) * w > size || deep > 5) return 0; const at = (i: number) => (this.long ? v.getUint32(o + i * 4) : v.getUint16(o + i * 2) * 2) + this.T.glyf[0], a = at(g); if (at(g + 1) <= a) return 0;
    const n = v.getInt16(a); let p = a + 10; const L: number[] = [];
    if (n < 0) { L.push(0xffff); const made = [0xfffe]; for (;;) { const f = v.getUint16(p), k = v.getUint16(p + 2), h = this.hash(k, deep + 1), w = this.built.get(k) || 0; made.push(w & 0xffff, w >>> 16); p += 4; L.push(h & 0xffff, h >>> 16); if (f & 1) { L.push(v.getInt16(p), v.getInt16(p + 2)); p += 4; } else { L.push(v.getInt8(p), v.getInt8(p + 1)); p += 2; } for (let m = f & 8 ? 1 : f & 0x40 ? 2 : f & 0x80 ? 4 : 0; m--; p += 2) L.push(v.getInt16(p)); if (!(f & 0x20)) { this.built.set(g, fnv(made)); return fnv(L); } } }
    for (let i = 0; i < n; i++, p += 2) L.push(v.getUint16(p)); p += 2 + v.getUint16(p); const count = n ? L[n - 1] + 1 : 0, F: number[] = []; while (F.length < count) { const f = v.getUint8(p++); F.push(f); if (f & 8) for (let k = v.getUint8(p++); k--;) F.push(f); } F.length = count; if (count >= 12) this.built.set(g, fnv([...L, ...F.map((f) => f & 1)]));
    for (const [short, same] of [[2, 16], [4, 32]]) for (const f of F) { if (f & short) { const x = v.getUint8(p++); L.push(f & same ? x : -x); } else if (f & same) L.push(0); else { L.push(v.getInt16(p)); p += 2; } }
    for (const f of F) L.push(f & 1); return fnv(L);
  }
  /** which glyph a one-byte code draws */
  glyph(): (c: number) => number {
    const none = () => 0; if (!this.T.cmap) return none; const v = this.v, o = this.T.cmap[0], S: Record<string, number> = {}; for (let i = 0; i < v.getUint16(o + 2); i++) S[v.getUint16(o + 4 + i * 8) + "," + v.getUint16(o + 6 + i * 8)] = o + v.getUint32(o + 8 + i * 8);
    const read = (p: number) => (c: number): number => { try { const f = v.getUint16(p); if (f === 0) return c < 256 ? v.getUint8(p + 6 + c) : 0; if (f === 6) { const a = v.getUint16(p + 6); return c >= a && c < a + v.getUint16(p + 8) ? v.getUint16(p + 10 + (c - a) * 2) : 0; } if (f === 4) { const n = v.getUint16(p + 6); for (let i = 0; i < n; i += 2) if (c <= v.getUint16(p + 14 + i)) { const a = v.getUint16(p + 16 + n + i); if (c < a) return 0; const d = v.getUint16(p + 16 + n * 2 + i), q = p + 16 + n * 3 + i, r = v.getUint16(q); if (!r) return (c + d) & 0xffff; const g = v.getUint16(q + r + (c - a) * 2); return g ? (g + d) & 0xffff : 0; } } } catch { /* cut short */ } return 0; };
    const sym = S["3,0"] != null && read(S["3,0"]), mac = S["1,0"] != null && read(S["1,0"]), uni = S["3,1"] != null && read(S["3,1"]); return (c) => (sym && (sym(0xf000 + c) || sym(c))) || (mac && mac(c)) || (uni && uni(c)) || 0;
  }
}

/* ---------- from the order drawn to the order written ---------- */
/* a vowel or ្រ that stands before its letter gets a mark of its own, so it is not taken for one inside a joined glyph */
const AHEAD: Record<string, string> = { "\u17c1": "\ue001", "\u17c2": "\ue002", "\u17c3": "\ue003", "\u17d2\u179a": "\ue004" }, BACK: Record<string, string> = Object.fromEntries(Object.entries(AHEAD).map(([a, b]) => [b, a]));
const GROUP = /([\ue001-\ue004]*)([\u1780-\u17b3])((?:\u17d2[\u1780-\u17b3]|[\u17b6-\u17d1\u17d3\u17dd])*)/g;
export function written(L: string[]): { s: string; from: number; to: number }[] {
  let s = ""; const from: number[] = []; L.forEach((x, i) => { let t = x; for (let m; (m = /^([\ue001-\ue004]*)(\u17d2\u179a|[\u17c1-\u17c3])/.exec(t));) t = m[1] + AHEAD[m[2]] + t.slice(m[0].length); if (t === "\u179a" && s.endsWith("\u17d2")) { s = s.slice(0, -1); from.pop(); t = "\ue004"; } s += t; for (let k = 0; k < t.length; k++) from.push(i); });
  const O: { s: string; from: number; to: number }[] = [], rest = (a: number, z: number) => { for (let i = a; i < z; i++) O.push({ s: BACK[s[i]] || s[i], from: from[i], to: from[i] }); }; let end = 0;
  for (const m of s.matchAll(GROUP)) {
    rest(end, m.index); end = m.index + m[0].length; let base = m[2], shift = "", vowel = "", sign = ""; const below: string[] = []; for (const c of m[3].matchAll(/\u17d2.|./g)) { const x = c[0]; if (x[0] === "\u17d2") below.push(x); else /* a sign drawn twice at one letter is one sign */ if (/[\u17b7-\u17bd\u17c6\u17c9-\u17d1]/.test(x) && (shift + vowel + sign).includes(x)) continue; else if (/[\u17c9\u17ca]/.test(x)) shift += x; else if (/[\u17b6-\u17c5]/.test(x)) vowel += x; else sign += x; }
    const pre = [...m[1]].map((c) => BACK[c]); for (const p of pre) if (p[0] === "\u17d2") below.push(p); let v = pre.find((p) => p[0] !== "\u17d2") || ""; if (!v) { v = /[\u17c1-\u17c3]/.exec(vowel)?.[0] || ""; vowel = vowel.replace(v, ""); }
    below.sort((a, b) => +(a === "\u17d2\u179a") - +(b === "\u17d2\u179a"));
    /* ញ without its foot looks like ព, or ពា */
    if (base === "\u1796" && (/^\u17d2[\u1785-\u1789]/.test(below[0] || "") || (below[0] === "\u17d2\u17a0" && vowel.includes("\u17b6")))) { base = "\u1789"; vowel = vowel.replace("\u17b6", ""); }
    /* in old fonts ឬ, ឫ and ឭ are ប, រ and ល with the foot of ញ */
    if (below[0] === "\u17d2\u1789" && /[\u1794\u179a\u179b]/.test(base)) { base = base === "\u1794" ? "\u17ac" : base === "\u179a" ? "\u17ab" : "\u17ad"; below.shift(); }
    /* the lower half of ៉ and ៊ looks like ុ when a vowel is on top */
    if (vowel.length > 1 && vowel.includes("\u17bb") || (v && vowel === "\u17bb" && v !== "\u17c1")) { vowel = vowel.replace("\u17bb", ""); shift ||= /[\u179f\u17a0\u17a2]/.test(base + (below[0] || "")) ? "\u17ca" : "\u17c9"; }
    if (v === "\u17c1") vowel = vowel === "\u17b6" ? "\u17c4" : vowel === "\u17b8" ? "\u17be" : vowel || v; else if (v) vowel = v + vowel;
    if (base === "\u178e") below.forEach((b, i) => { if (b === "\u17d2\u178f") below[i] = "\u17d2\u178a"; });
    O.push({ s: base + below.join("") + shift + vowel + sign, from: from[m.index], to: from[end - 1] });
  }
  rest(end, s.length); return O;
}

/* ---------- the pages ---------- */
interface Face extends Font { old?: boolean; say: (c: number) => string; ours: boolean; step: (c: number) => number; /** a letter whose code stands for a tab or a space: pdf.js takes it for one */ blank?: (c: number) => boolean; /** a letter whose code stands for a sign */ thin?: (c: number) => boolean; mid?: (c: number) => number }
/** x: where each glyph starts, in letter sizes; y: how high; em: the letter size; turn: changes when the page is moved or turned; late: signs drawn after the letters they belong to; mid: where the middle of what is drawn lies, from x; wide: how far each glyph moves the pen */
interface Piece { code: string; glyphs: string[]; say?: string; end?: number; x: number[]; y: number; em: number; turn: number; late: boolean[]; mid?: number[]; wide?: number[]; /** letters that a reader takes for a space */ blank?: boolean[]; /** how far to the left pdf.js sees it */ lag?: number; /** what is needed to draw it anew: the codes, and how the pen stood */ raw?: number[]; pen?: Pen }
/** m: where the line starts, along: how far the text on it has come after this piece, font: its name, block: changes with every BT, ET, marked part and saved state; from, to: its place in the page's code */
interface Pen { m: number[]; along: number; before: number; font: string; face: Face; size: number; gap: number; block: number; /** how the page is moved there, and how many states are saved */ ctm: string; deep: number; /** colour and way of drawing */ tone: string; from: number; to: number; plain: boolean }
/** where a marked part of the page starts or ends. InDesign gives a whole syllable as the text of its first glyph only: such a part is left out when the letters in it are known */
interface Edge { edge: string; of?: Edge; says?: boolean; out?: boolean }
/* what a letter group is, and its place in the alphabet: ក, ្ក, កា, កេ, ក្រ or a sign */
const KIND = (t: string): [string, number] | null => { const m = /^(\u17d2?)([\u1780-\u17b3])([\u17b6\u17c1-\u17c3]|\u17d2\u179a|)$/.exec(t); return m ? [m[1] + "x" + m[3], m[2].charCodeAt(0)] : /^[\u17b6-\u17d1]$/.test(t) ? ["s", t.charCodeAt(0)] : null; }, ofKind = (k: string, c: number) => (k === "s" ? String.fromCharCode(c) : k.replace("x", String.fromCharCode(c)));
/** how far each letter of a font moves the pen, in thousandths, as the PDF says it */
function widths(doc: DocState, f: any, q: any, wide: boolean): (c: number) => number | undefined {
  const num = (x: unknown) => { const v = Number(doc.get(x as any)); return Number.isFinite(v) ? v : undefined; }, L: any = doc.get(wide ? q?.W : f.Widths), M = new Map<number, number>(); if (!Array.isArray(L)) return () => undefined;
  if (!wide) { const from = num(f.FirstChar) || 0; L.forEach((x, i) => { const v = num(x); if (v) M.set(from + i, v); }); return (c) => M.get(c); }
  for (let i = 0; i + 1 < L.length;) { const a = num(L[i])!, b: any = doc.get(L[i + 1]); if (Array.isArray(b)) { b.forEach((x, k) => { const v = num(x); if (v !== undefined) M.set(a + k, v); }); i += 2; } else { const z = Math.min(num(b) ?? a, a + 65535), v = num(L[i + 2]); if (v !== undefined) for (let c = a; c <= z; c++) M.set(c, v); i += 3; } }
  const rest = q.DW === undefined ? undefined : num(q.DW); return (c) => M.get(c) ?? rest;
}
/** some fonts draw a letter and its vowel as one (គោ, ដៅ). The list and the place in the font tell only the letter: the PDF's own name has both, and the glyph is as wide as the two */
const joined = (own: string, got: string) => (/^[\u1780-\u17a2][\u17be-\u17c0\u17c4\u17c5]$/.test(own) && (got === "\ufffd" || got === own[0]) ? own : got);
/** letters of outlines that aren't in the list. A font keeps its letters in the order of the alphabet, so what stands between ភ and យ is ម; and where the PDF's own letters are right for the outlines we know, they are taken for the others too */
function guesser(L: [number, string][], own: (g: number) => string | undefined) {
  const K = L.flatMap(([g, t]) => { const k = KIND(t); return k ? [{ g, k: k[0], c: k[1] }] : []; }), kinds = [...new Set(K.map((x) => x.k))], told = L.flatMap(([g, t]) => { const o = own(g); return o && KIND(o) ? [o === t] : []; }), honest = told.length > 7 && told.filter(Boolean).length > told.length * .8;
  /* and a letter drawn together with others has a name of several letters: believed where no single letter gets such a name */ const named = L.flatMap(([g, t]) => { const o = own(g); return o && KIND(t) && /[\u1780-\u17d3]/.test(o) ? [o === t] : []; }), sure = honest && named.filter(Boolean).length > named.length * .9;
  return (g: number): string | undefined => {
    const o = own(g); if (honest && o && (KIND(o) || (sure && /^[\u1780-\u17a2][\u1780-\u17d3]+$/.test(o)))) return o; const found = new Set<string>();
    for (const k of kinds) { const M = K.filter((x) => x.k === k && Math.abs(x.g - g) < 13), a = M.filter((x) => x.g < g).pop(), z = M.find((x) => x.g > g); if (!a || !z || z.c <= a.c) continue; const step = (z.g - a.g) / (z.c - a.c); if ((step === 1 || step === 2) && (g - a.g) % step === 0) found.add(ofKind(k, a.c + (g - a.g) / step)); }
    if (found.size) return found.size === 1 ? [...found][0] : undefined;
    /* a letter the PDF names, that no other outline is, next to others of its kind */
    const o2 = o ? KIND(o) : null; if (o2 && !K.some((x) => x.k === o2[0] && x.c === o2[1]) && K.some((x) => x.k === o2[0] && Math.abs(x.g - g) < 4)) return o;
    for (const k of kinds) { const M = K.filter((x) => x.k === k), near = M.filter((x) => Math.abs(x.g - g) < 21).sort((x, y) => Math.abs(x.g - g) - Math.abs(y.g - g))[0]; if (!near) continue; const c = near.c + g - near.g, last = k === "s" ? 0x17d1 : 0x17a2; /* or a row that begins with ក right after the signs */ const first = near.g - near.c + 0x1780, row = k !== "s" && g >= first && g <= first + 34 && K.some((x) => x.k === "s" && x.g < first && first - x.g < 4) && !K.some((x) => x.k !== k && x.g >= first && x.g <= Math.max(g, near.g)); if ((row || (Math.abs(near.g - g) < 13 && M.filter((x) => x.c - x.g === near.c - near.g).length > 3)) && c >= (k === "s" ? 0x17b6 : 0x1780) && c <= last && !M.some((x) => x.c === c)) found.add(ofKind(k, c)); }
    return found.size === 1 ? [...found][0] : undefined;
  };
}
/** the fonts of a PDF. named: one of them is made for Khmer; lacks: the list of outlines was needed and isn't here (offline, and never loaded) */
interface Faces extends Map<any, Face> { named?: boolean; lacks?: boolean }
async function faceOf(doc: DocState, f: any, had: Faces, words: Map<any, Font>): Promise<Face | null> {
  if (!f) return null; const was = had.get(f); if (was) return was;
  const own = await fontOf(doc, f, words), o: Face = { ...own, ours: false, step: () => -1, say: (c) => own.map?.get(c) ?? (own.size === 1 && !own.map ? String.fromCharCode(c) : "\ufffd") }; had.set(f, o);
  const wide = C.is(doc.get(f.Subtype)!, "Type0"), q: any = wide ? doc.get((doc.get(f.DescendantFonts) as any)?.[0]) : f, d: any = q && doc.get(q.FontDescriptor), file: any = d && doc.get(d.FontFile2), name = String((doc.get(f.BaseFont) as any)?.n || "").replace(/^[A-Z]{6}\+/, ""); if (NAMED.test(name)) had.named = true;
  const other: any = d && doc.get(d.FontFile3); if (other instanceof C.Sm && !(file instanceof C.Sm) && (!wide || C.is(doc.get(f.Encoding)!, "Identity-H")) && (NAMED.test(name) || !own.map || [...own.map.values()].some((s) => KHMER.test(s)))) {
    const b3 = await C.open(doc, other), e: any = doc.get(f.Encoding), D: any = e && !wide && doc.get(e.Differences), named = new Map<number, string>(); let at = 0; if (Array.isArray(D)) for (const x of D.map((v) => doc.get(v) as any)) if (typeof x === "number") at = x; else if (x?.n) named.set(at++, x.n);
    const T = b3 && await cff(b3, wide, named).catch(() => null); if (!T) { if (!listed()) had.lacks = true; return o; } const own0 = widths(doc, f, q, wide), text = (c: number) => own.map?.get(c) ?? ""; o.step = (c) => own0(c) ?? -1; o.mid = T.mid; o.blank = (c) => !!own.map && own.map.has(c) && !text(c).trim(); o.thin = (c) => /^(\p{Mn}+|\p{Cf}+)$/u.test(text(c));
    o.say = (c) => { const s = T.say(c), t = text(c); return s === "" && /^[\s\u00a0]*$/.test(t) ? " " : s || t || "\ufffd"; }; o.ours = true; return o;
  }
  if (!(file instanceof C.Sm) || (wide && !C.is(doc.get(f.Encoding)!, "Identity-H")) || !(NAMED.test(name) || (own.map && [...own.map.values()].some((s) => /[\u1780-\u17ff\ue000-\uf8ff]/.test(s))))) return o;
  const S = await (shapes ||= list().catch(() => null)), b = S && await C.open(doc, file); if (!S || !b) { if (!S) { shapes = undefined; had.lacks = true; } return o; }
  try {
    const T = new Outlines(b), to: any = wide && doc.get(q.CIDToGIDMap), map = to instanceof C.Sm ? await C.open(doc, to) : null, one = wide ? null : T.glyph(), glyph = (c: number) => (one ? one(c) : map ? (map[c * 2] << 8 | map[c * 2 + 1]) || 0 : c), known = new Map<number, string>();
    /* the page is set by the widths in the PDF; those in the font may differ */ const own0 = widths(doc, f, q, wide); o.step = (c) => own0(c) ?? T.step(glyph(c)); o.mid = (c) => T.mid(glyph(c)); const text = (c: number) => own.map?.get(c) ?? (own.size === 1 ? String.fromCharCode(c) : "x"); o.blank = (c) => !text(c).trim(); o.thin = (c) => /^(\p{Mn}+|\p{Cf}+)$/u.test(text(c));
    o.say = (c) => { let s = known.get(c); if (s === undefined) { const g = glyph(c), h = g ? T.hash(g) : 0, t = own.map?.get(c) ?? (own.size === 1 ? String.fromCharCode(c) : ""), plain = t.trim() && !/[\u1780-\u17ff\ue000-\uf8ff\ufffd\0-\x1f]/.test(t), /* a small font numbers its letters as they come: a number without a name is no "!" or "A" when the outline is a letter */ named = !own.map || own.map.has(c); /* no outline: a space, or a letter of a small font that has no list of its glyphs */ s = !h ? (plain && (!wide || !g) || /^[\s\u00a0]+$/.test(t) ? t : /* InDesign gives the space of some fonts no name, or that of the space without width; Word may give it that of a letter */ wide && g && /^([\u200b\ufffd]?|[\u1780-\u17b3])$/.test(t) && T.step(g) > 120 && T.step(g) < 800 ? " " : "") : find(S, S.exact, h) ?? (plain && named ? t : find(S, S.built, T.built.get(g) || 0) ?? guess(g) ?? (plain ? t : "\ufffd")); if (T.step(g) > 1000) s = joined(t, s); /* a closing bracket has the same outline as a sign that is hardly used, and that one stands above its letter */ if (s === "\u17dd" && g && T.step(g) > 100) s = ")"; if (s === "\u00a0") s = " "; known.set(c, s); } return s; };
    let maybe: ReturnType<typeof guesser> | undefined; const guess = (g: number) => (maybe ||= guesser(all(), (x) => (wide && !map ? own.map?.get(x) : undefined)))(g), all = () => { const L: [number, string][] = [], w = T.long ? 4 : 2; for (let g = 1; (g + 1) * w < T.T.loca[1]; g++) { const h = T.hash(g), t = h && (find(S, S.exact, h) || find(S, S.built, T.built.get(g) || 0)); if (t) L.push([g, t]); } return L; };
    let hits = 0; const n = 65535; for (let g = 1; g <= n && hits < 3; g++) { const p = T.T.loca; if (g * (T.long ? 4 : 2) >= p[1]) break; const h = T.hash(g); if (h && KHMER.test(find(S, S.exact, h) || find(S, S.built, T.built.get(g) || 0) || "")) hits++; } o.ours = hits > 2 || (hits > 0 && NAMED.test(name)); /* a program that can't join Khmer draws every letter as it was typed, \u17d2 too: such text is in order already */ if (o.ours && own.map && [...own.map].some(([c, t]) => t === "\u17d2" && T.hash(glyph(c))) && !all().some(([, t]) => /^\u17d2[\u1780-\u17b3]/.test(t))) o.ours = false;
  } catch { /* a font that can't be read stays as it is */ }
  return o;
}
/** the foot of ro, drawn in front of its letter */
const FOOT = "\u17d2\u179a";
const SIGN = /^(\u17d2[\u1780-\u17b3]|[\u17b6-\u17c0\u17c4-\u17d3\u17dd])+$/, hex = (s: string) => { let h = ""; for (let i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).padStart(2, "0"); return "<" + h + ">"; }, utf16 = (s: string) => { let h = "feff"; for (let i = 0; i < s.length; i++) h += s.charCodeAt(i).toString(16).padStart(4, "0"); return "<" + h + ">"; };
const ESC: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };
/** whether a page or form has a Khmer font from the list, so the drawing of all other pages needs no reading */
async function ours(doc: DocState, res: any, had: Faces, words: Map<any, Font>) { const F: any = res && doc.get(res.Font); for (const k in F || {}) if ((await faceOf(doc, doc.get(F[k]), had, words))?.ours) return true; return false; }
/** Acrobat's letter reader (and a page that was edited in Acrobat) writes the plain letters of a line first and then goes back for the others. Such lines are drawn anew from left to right, or no word in them could be read */
function inOrder(code: string, P: (string | Piece | Edge)[]): string | null {
  const rows: Piece[][] = []; for (const p of P) { if (typeof p === "string" || "edge" in p || !p.pen?.plain || p.raw?.length !== p.glyphs.length || !p.raw.length) continue; const row = rows.findLast((R) => R[0].pen!.ctm === p.pen!.ctm && R[0].pen!.tone === p.pen!.tone && Math.abs(R[0].em / p.em - 1) < .05 && Math.abs(R[0].y - p.y) < Math.abs(p.em) * .3); if (row) row.push(p); else rows.push([p]); }
  const cuts = new Map<Pen, string>(), n = (v: number) => String(+v.toFixed(4));
  for (const R of rows) {
    if (R.length < 2) continue; type G = { c: number; g: string; x: number; w: number; p: Piece; run: number; twice?: boolean }; let run = 0, end0 = NaN;
    const all: G[] = R.flatMap((p) => p.raw!.map((c, j) => { const x = p.x[j], w = p.pen!.face.step(c) / 1000; if (w > .1) { if (!(Math.abs(x - end0) < .25)) run++; end0 = x + w; } return { c, g: p.glyphs[j], x, w, p, run }; }));
    /* stretches of the line without a wide gap: the cells of a table stay by themselves */ const parts: G[][] = []; let far = -1e9; for (const q of [...all].sort((a, b) => a.x - (a.w < .05 ? .06 : 0) - b.x + (b.w < .05 ? .06 : 0))) { if (q.x > far + 1.5) parts.push([]); parts[parts.length - 1].push(q); far = Math.max(far, q.x + Math.max(0, q.w)); }
    for (const part of parts) {
      /* a letter cut off at an edge is drawn again with the rest of it */ for (let k = 1; k < part.length; k++) for (let j = k - 1; j >= 0 && part[k].x - part[j].x < .12; j--) if (part[j].c === part[k].c && !part[j].twice && part[j].p.pen!.font === part[k].p.pen!.font && part[j].p.pen!.block !== part[k].p.pen!.block && part[k].x - part[j].x < .06) { part[k].twice = true; break; }
      /* a letter that fills a hole next to letters that were there already */ const L = part.filter((q) => q.g && q.g !== " " && q.w > .1 && !q.twice), back = L.some((q, k) => L.some((o) => o.run < q.run && o.x > q.x + .2) && ((k > 0 && L[k - 1].run < q.run && Math.abs(L[k - 1].x + L[k - 1].w - q.x) < .25) || (!!L[k + 1] && L[k + 1].run < q.run && Math.abs(q.x + q.w - L[k + 1].x) < .25)));
      if (!back && !part.some((q) => q.twice && q.w > .1 && q.g && q.g !== " ")) continue; /* a line that is drawn twice as a whole, or two lines over each other, are no scattered line */ if (part.filter((q) => q.twice).length > part.length * .3 || L.filter((q, k) => k > 0 && L[k - 1].x + L[k - 1].w - q.x > .2).length > Math.max(1, L.length * .06)) continue; const pens = [...new Set(part.map((q) => q.p.pen!))], deep = Math.min(...pens.map((k) => k.deep)), last = pens.filter((k) => k.deep === deep).sort((a, b) => b.from - a.from)[0]; /* a string that also reaches into another stretch */ if (all.some((q) => !part.includes(q) && pens.includes(q.p.pen!))) continue; let s = "", was: G | null = null;
      for (const q of part) { if (q.twice) continue; const k = q.p.pen!, hex0 = `<${q.c.toString(16).padStart(k.face.size * 2, "0")}>`; if (was && was.p.pen!.font === k.font && was.p.pen!.size === k.size && Math.abs(was.p.y - q.p.y) < .01 && was.p.em === q.p.em) { const by = Math.round((was.x + was.w - q.x) * 10000) / 10; s += (Math.abs(by) > .5 ? ` ${by} ` : "") + hex0; } else s += `${was ? "] TJ " : ""}/${k.font} ${k.size} Tf ${n(k.m[0])} 0 0 ${n(k.m[3])} ${n(q.x * q.p.em)} ${n(q.p.y)} Tm [${hex0}`; was = q; }
      /* what was drawn there only moves the pen, and after the new line it stands where it stood */ for (const k of pens) cuts.set(k, ` [${n(k.before - k.along)}] TJ ` + (k === last ? ` 0 Tc ${s}] TJ /${last.font} ${last.size} Tf ${n(last.gap)} Tc ${last.m.map(n).join(" ")} Tm [${n(-last.along)}] TJ ` : ""));
    }
  }
  if (!cuts.size) return null; let o = "", at = 0; for (const [k, t] of [...cuts].sort((a, b) => a[0].from - b[0].from)) { o += code.slice(at, k.from) + t; at = k.to; } return o + code.slice(at);
}
/** a content stream with the right letters next to its Khmer glyphs, or null when there is nothing to put right */
async function mend(doc: DocState, code: string, res: any, had: Faces, words: Map<any, Font>, again0 = false): Promise<string | null> {
  let M0 = [1, 0, 0, 1, 0, 0], block = 0, squeezed = false, ctm = [1, 0, 0, 1, 0, 0], tone = "", mode = 0, hue = ""; const ctms: [number[], string, number][] = []; let fontName = ""; let i = 0, last = -1, out = "", kept = 0, start = 0, name = "", tag = "", depth = 0, font: Face | null = null, L: (string | number)[] = [], spoken = false, any = false; let gap = 0, size = 1, wide = 1, from0 = [0, 0], lead = 0, turn = 0, along = 0, /* how far behind pdf.js is on this line: it counts a letter whose text is a sign as no wider than one */ lag = 0; const saved: [Face | null, number, number, string][] = [], open: Edge[] = [], P: (string | Piece | Edge)[] = [], voids: { n: number; moved: boolean }[] = [], fonts: any = res && doc.get(res.Font);
  const text = () => {
    let s = ""; if (code[i] === "(") { for (let deep = (i++, 1); i < code.length; i++) { const c = code[i]; if (c === "\\") { const o = /^[0-7]{1,3}/.exec(code.substr(i + 1, 3)); if (o) { s += String.fromCharCode(parseInt(o[0], 8) & 255); i += o[0].length; } else { const e = code[++i]; if (e === "\r" && code[i + 1] === "\n") i++; else if (e !== "\n" && e !== "\r") s += ESC[e] || e; } continue; } if (c === "(") deep++; if (c === ")" && !--deep) { i++; break; } s += c; } return s; }
    const z = code.indexOf(">", i), h = code.slice(i + 1, z < 0 ? code.length : z).replace(/[^0-9a-f]/gi, ""); i = z < 0 ? code.length : z + 1; for (let k = 0; k < h.length; k += 2) s += String.fromCharCode(parseInt((h.substr(k, 2) + "0").slice(0, 2), 16)); return s;
  };
  while (i < code.length) {
    const c = code[i]; if (/[\s\0\[\]{}]/.test(c)) { i++; continue; }
    if (c === "%") { while (i < code.length && !/[\r\n]/.test(code[i])) i++; continue; }
    if (c === "<" && code[i + 1] === "<") { depth++; i += 2; continue; } if (c === ">" && code[i + 1] === ">") { depth--; i += 2; continue; }
    if (c === "(" || c === "<") { const t = text(); if (!depth) L.push(t); continue; } if (c === "/") { const m = /^\/[^\s()<>[\]{}/%]*/.exec(code.substr(i, 200))!; tag = m[0].slice(1); if (!depth) name = tag; else if (tag === "ActualText") spoken = true; i += m[0].length; continue; }
    if (/[-+.\d]/.test(c)) { const m = /^[-+.\d]+/.exec(code.substr(i, 40))!; i += m[0].length; if (!depth) L.push(parseFloat(m[0]) || 0); continue; }
    if (!/[A-Za-z'"]/.test(c)) { i++; continue; }
    const op = /^[A-Za-z'"*0-9]+/.exec(code.substr(i, 40))![0], from = start; i += op.length; if (depth) continue; const had1 = L; L = []; start = i;
    /* where the pen stands: a row starts at from0, along is how far the text on it has come */
    const go = (x: number, y: number) => { from0 = [from0[0] + x * wide, from0[1] + y * wide]; along = lag = 0; M0 = [M0[0], M0[1], M0[2], M0[3], M0[4] + x * M0[0] + y * M0[2], M0[5] + x * M0[1] + y * M0[3]]; }, num = (k: number) => Number(had1[had1.length - k]) || 0;
    if (/^(Td|TD|Tm|T\*)$/.test(op) && voids.length && voids[voids.length - 1].n === P.length - 1) voids[voids.length - 1].moved = true;
    if (/^(BT|ET|BDC|BMC|EMC|cm|q|Q)$/.test(op)) block++; if (op === "q") ctms.push([ctm, hue, mode]); else if (op === "Q") { if (ctms.length) [ctm, hue, mode] = ctms.pop()!; } else if (op === "Tr") mode = num(1); else if (/^(g|rg|k|sc|scn|cs)$/.test(op)) hue = op === "cs" ? name : had1.join(); tone = mode + " " + hue; if (op === "cm") { const [a, b, c1, d, e, f1] = [6, 5, 4, 3, 2, 1].map(num), m = ctm; ctm = [a * m[0] + b * m[2], a * m[1] + b * m[3], c1 * m[0] + d * m[2], c1 * m[1] + d * m[3], e * m[0] + f1 * m[2] + m[4], e * m[1] + f1 * m[3] + m[5]]; } if (op === "Tz") squeezed = num(1) !== 100; if (op === "Tm") M0 = [6, 5, 4, 3, 2, 1].map(num); else if (op === "BT") M0 = [1, 0, 0, 1, 0, 0]; if (op === "BT") { from0 = [0, 0]; wide = 1; along = lag = 0; } else if (op === "Tm") { wide = num(6) || 1; from0 = [num(2), num(1)]; along = lag = 0; } else if (op === "Td" || op === "TD") { if (op === "TD") lead = -num(1); go(num(2), num(1)); } else if (op === "T*") go(0, -lead); else if (op === "TL") lead = num(1); else if (op === "cm" || op === "Q") turn++;
    if (op === "q") saved.push([font, gap, size, fontName]); else if (op === "Q") { if (saved.length) [font, gap, size, fontName] = saved.pop()!; } else if (op === "Tc") gap = Number(had1[0]) || 0; else if (op === "Tf") { size = Number(had1[0]) || 1; fontName = name; font = await faceOf(doc, fonts && doc.get(fonts[name]), had, words); }
    else if (op === "BDC" || op === "BMC") { const p: any = op === "BDC" && !spoken && res && doc.get(res.Properties), q: any = p && doc.get(p[name]), on = spoken || !!(q && !(q instanceof C.Sm) && q.ActualText); const e: Edge = { edge: code.slice(from, i), says: on }; spoken = false; open.push(e); P.push(out + code.slice(kept, from), e); out = ""; kept = i; } else if (op === "EMC") { P.push(out + code.slice(kept, from), { edge: code.slice(from, i), of: open.pop() }); out = ""; kept = i; }
    else if (op === "ID") { const z = /\sEI(?=\s|$)/g; z.lastIndex = i; const m = z.exec(code); i = start = m ? m.index + 3 : code.length; }
    else if (op === "Tj" && !font?.ours && had1.length === 1 && had1[0] === " ") { P.push(out + code.slice(kept, from), code.slice(from, i)); out = ""; kept = i; voids.push({ n: P.length - 1, moved: false }); }
    else if (/^(Tj|TJ|'|")$/.test(op) && font && font.ours) {
      for (const e of open) if (e.says) e.out = true; const before = along, penOf = (): Pen => ({ m: M0, along, before, font: fontName, face: f, size, gap, block, ctm: ctm.map((v) => v.toFixed(3)).join(), deep: ctms.length, tone, from, to: i, plain: !squeezed && !f.old && /^(Tj|TJ)$/.test(op) && M0[1] === 0 && M0[2] === 0 && M0[0] > 0 });
      const f = font, mid = (c: number) => (f.mid?.(c) || 0) / 1000, step = (c: number) => Math.max(0, f.step(c)) / 1000, blank = (c: number) => !!f.blank?.(c), codes = (s: string) => { const C: number[] = []; for (let k = 0; k + f.size <= s.length; k += f.size) { let c = 0; for (let j = 0; j < f.size; j++) c = c << 8 | s.charCodeAt(k + j); C.push(c); } return C; }; P.push(out + code.slice(kept, from)); out = ""; kept = i; any = true;
      if (op !== "TJ") { const L1 = had1.flatMap((x) => (typeof x === "string" ? codes(x) : [])), em = wide * size || 1, x: number[] = [], at0 = from0[0] / em, lag0 = lag / em; let pen = along; for (const c of L1) { if (f.thin?.(c)) lag += step(c) * em; x.push(at0 + pen / 1000); pen += Math.max(0, f.step(c)) + gap / size * 1000; } const S1 = L1.map(f.say), late1 = S1.map((s, j) => j === 0 && f.step(L1[0]) === 0 && SIGN.test(s)); along = pen;
        /* a space as wide as a tab, as after a bullet: the words behind it start a marked part of their own, or they would be read from where the space starts */
        const cut = op === "Tj" && S1[0] === " " && S1.length > 1 && x[1] - x[0] > .9 ? 1 : 0, raw = L1.map((c) => c.toString(16).padStart(f.size * 2, "0"));
        const pen1 = penOf(); if (cut) { P.push({ code: ` <${raw[0]}> Tj `, glyphs: [" "], x: [x[0]], y: from0[1], em, turn, late: [false], raw: [L1[0]], pen: pen1 }, { code: ` <${raw.slice(1).join("")}> Tj `, glyphs: S1.slice(1), x: x.slice(1), y: from0[1], em, turn, late: late1.slice(1), mid: L1.slice(1).map(mid), wide: L1.slice(1).map(step), blank: L1.slice(1).map(blank), lag: lag0, raw: L1.slice(1), pen: pen1 }); continue; }
        P.push({ code: code.slice(from, i), glyphs: S1, x, ...(f.old ? { end: at0 + along / 1000 } : {}), y: from0[1], em, turn, late: late1, mid: L1.map(mid), wide: L1.map(step), blank: L1.map(blank), lag: lag0, raw: L1, pen: pen1 }); continue; }
      let part = { code: "", glyphs: [] as string[] }, far = 0, pen = 0, end = 0, X: number[] = [], late: boolean[] = [], M: number[] = [], W: number[] = [], B: boolean[] = [], N: number[] = [], lag0 = 0; const made: Piece[] = []; const em = wide * size || 1, x0 = from0[0] / em + along / 1000, y = from0[1], round = turn; const done = () => { if (part.code) { const q: Piece = { code: " [" + part.code + "] TJ", glyphs: part.glyphs, x: X.map((x) => x0 + x / 1000), ...(f.old ? { end: x0 + end / 1000 } : {}), y, em, turn: round, late, mid: M, wide: W, blank: B, lag: lag0, raw: N }; P.push(q); made.push(q); } part = { code: "", glyphs: [] }; far = 0; X = []; late = []; M = []; W = []; B = []; N = []; };
      /* Acrobat's old Word button sorts what it draws from left to right, so a sign can come after the next letter: it belongs before the letter that starts where the sign stands */
      const add = (c: number) => { if (!part.glyphs.length) lag0 = lag / em; if (f.thin?.(c)) lag += step(c) * em; let s = f.say(c); const w = f.step(c), G = part.glyphs, back = pen < end - 100; let k = G.length; if (back && s === " ") s = ""; if (back && w === 0 && SIGN.test(s)) { let q = -1; X.forEach((x, n) => { if (Math.abs(x - pen) < 130 && G[n] && (!SIGN.test(G[n]) || G[n] === FOOT) && G[n] !== " " && (q < 0 || Math.abs(x - pen) < Math.abs(X[q] - pen))) q = n; }); if (q > 0) k = q; } const lone = w === 0 && k === G.length && SIGN.test(s) && !X.some((x, n) => n < k && G[n] && !SIGN.test(G[n]) && G[n] !== " " && x < pen && pen - x < 1300); G.splice(k, 0, s); X.splice(k, 0, pen); late.splice(k, 0, lone); M.splice(k, 0, mid(c)); W.splice(k, 0, step(c)); B.splice(k, 0, blank(c)); N.splice(k, 0, c); pen += Math.max(0, w) + gap / size * 1000; end = Math.max(end, pen); };
      /* a space and a step back over it is no space; a wide step on starts a new piece */
      for (const x of had1) { if (typeof x === "string") { const L1 = codes(x), tab = !part.glyphs.length && L1.length > 1 && f.say(L1[0]) === " " && f.step(L1[0]) + gap / size * 1000 > 900 ? f.size : 0; if (tab) { part.code += hex(x.slice(0, tab)); add(L1.shift()!); done(); } part.code += hex(x.slice(tab)); L1.forEach(add); } else { if (x > 150 && part.glyphs[part.glyphs.length - 1] === " ") { part.glyphs.pop(); X.pop(); late.pop(); M.pop(); W.pop(); B.pop(); N.pop(); } far += x; pen -= x; if (far < -600 && part.glyphs.length) done(); part.code += " " + x + " "; } } done(); along += pen; const pen2 = penOf(); for (const q of made) q.pen = pen2;
    }
  }
  if (!any) return null; if (!again0) { const anew = inOrder(code, P); if (anew) return (await mend(doc, anew, res, had, words, true)) ?? anew; } const gone = (p: unknown) => typeof p === "object" && "edge" in p! && !!((p as Edge).out || (p as Edge).of?.out), G: string[] = [], at: number[] = []; const join = new Set<number>(), spot: { x: number; p: Piece; m: number; w: number }[] = [], letter = (i: number) => !!G[i] && G[i] !== " " && !SIGN.test(G[i]);
  /* on the same line, with letters of the same size (a sign may be drawn a little lower) */
  const level = (a: Piece, b: Piece) => Math.abs(a.em / b.em - 1) < .05 && Math.abs(a.y - b.y) < Math.abs(a.em) * .45, beside = (a: Piece, b: Piece) => a.turn === b.turn && level(a, b);
  /* Acrobat puts a space of another font between letters and then goes on as if it was not there: the next letter starts where the last one ended */
  for (const { n, moved } of voids) { if (!moved) continue; const piece = (q: unknown): q is Piece => typeof q === "object" && "glyphs" in q! && (q as Piece).glyphs.some((g) => g && g !== " "); let a = n - 1, z = n + 1; while (a >= 0 && n - a < 9 && !piece(P[a])) a--; while (z < P.length && z - n < 9 && !piece(P[z])) z++; const A = P[a], Z = P[z]; if (!piece(A) || !piece(Z) || !beside(A, Z)) continue; /* only within a word: between two Khmer letters, with nothing else written in between */ const text = (L: string[]) => L.join("").trim(), other = P.slice(a + 1, z).some((q, k) => a + 1 + k !== n && typeof q === "string" && /[)>\]]\s*(?:T[jJ]|'|")/.test(q)); if (other || !/[\u1780-\u17d3]$/.test(text(A.glyphs)) || !/^[\u1780-\u17d3]/.test(text(Z.glyphs))) continue; const end = Math.max(...A.x.map((x, j) => x + (A.wide?.[j] || 0))), free = Z.x[0] - end; if (free < .12 && free > -1) P[n] = " "; }
  /* a bold letter may be the same letter drawn a few times, each a hair beside the last */ const inked = new Map<string, { x: number; p: Piece }[]>();
  for (const p of P) if (typeof p === "object" && "glyphs" in p) p.glyphs.forEach((g, j) => { if (!g || g === " ") return; const x = p.x[j], L = inked.get(g) || []; if (((p.wide?.[j] ?? 1) > .1 || SIGN.test(g)) && L.some((q) => Math.abs(q.x - x) < .06 && q.p.turn === p.turn && Math.abs(q.p.em / p.em - 1) < .02 && Math.abs(q.p.y - p.y) < Math.abs(p.em) * .06)) p.glyphs[j] = ""; else { L.push({ x, p }); inked.set(g, L); } });
  /* signs whose letters are not there yet: some programs draw them first, and they wait for the letters */ const early: [Piece, number, number][] = [];
  const put = (p: Piece, n: number, j: number, again = false) => {
    let g = p.glyphs[j], k = G.length; const x = p.x[j];
    /* nor is a space that comes along with a sign drawn afterwards: it stands among the letters before it */
    if (g === " " && k && (!j ? p.late[0] : SIGN.test(p.glyphs[j - 1]) && p.late[j - 1]) && spot.slice(-12).some((s) => s.p !== p && beside(s.p, p) && s.x > x + .1)) g = "";
    /* nor one that lies on top of a wide letter */ if (g === " " && k && spot.slice(-12).some((s, i, L) => s.x < x - .05 && s.x + s.w > x + .2 && beside(s.p, p) && letter(k - L.length + i))) g = "";
    /* a space with the next letter drawn on top of it is no space, nor is one before a sign. InDesign does this within a word too */
    if (j && g && g !== " " && !SIGN.test(g)) for (let i = k - 1; i >= 0 && (G[i] === " " || !G[i]) && beside(spot[i].p, p) && Math.abs(x - spot[i].x) < .04; i--) G[i] = "";
    if (!j && k && G[k - 1] === " " && g && g !== " " && beside(spot[k - 1].p, p) && Math.abs(x - spot[k - 1].x) < (p.late[j] ? .4 : .06)) G[k - 1] = "";
    /* a sign drawn in a step of its own, after the letters: it is read before the letter that starts where it stands, or behind the last one. A letter after a space has nothing before it that could take the sign, so that one is its own */
    if (p.late[j]) {
      let q = -1, end = -1, near = -1, best = 9; const m = p.mid?.[j] || 0; for (let i = k - 1; i >= 0 && (again || i > k - 3000); i--) { if (!(letter(i) || G[i] === FOOT) || !beside(spot[i].p, p)) continue; const d = Math.abs(spot[i].x - x); if (d < .13 && (q < 0 || d < Math.abs(spot[q].x - x))) q = i; if (spot[i].x < x && (end < 0 || spot[i].x > spot[end].x)) end = i; if (m && spot[i].m && letter(i)) { const far = Math.abs(spot[i].x + spot[i].m - x - m); if (far < best) { best = far; near = i; } } }
      /* the last letter before the pen, or the one whose middle is nearest to the middle of the sign, when it stands right before that */ if (near >= 0 && end >= 0 && near !== end && spot[near].x < spot[end].x && x - spot[end].x < .25) end = near;
      if (q >= 0) { let b = q - 1; while (b >= 0 && !G[b]) b--; if (b < 0 || G[b] === " " || !beside(spot[b].p, p)) { end = q; q = -1; } /* never between a vowel in front and its letter */ else while (q > 1 && /^([\u17c1-\u17c3]|\u17d2\u179a)$/.test(G[q - 1])) q--; }
      if (q < 0 && end >= 0 && x - spot[end].x < Math.max(1.3, spot[end].w + .3)) { q = end + 1; while (q < k && SIGN.test(G[q]) && !(/^([\u17c1-\u17c3]|\u17d2\u179a)$/.test(G[q]) && Math.abs(spot[q].x - x) < .13)) q++; }
      if (q > 0 && q < k) k = q; else if (q <= 0) { if (!again && !(k && level(spot[k - 1].p, p) && Math.abs(x - spot[k - 1].x) < 2.5)) { early.push([p, n, j]); return; } if (again) { k = at.findIndex((a) => a > n); if (k < 0) k = G.length; } }
    }
    /* a gap as wide as a space, left by moving the pen, is a space */
    const q = !j && k === G.length && k ? spot[k - 1].p : null, till = q && q !== p && q.end != null && p.end != null ? Math.max(...spot.slice(-12).map((s) => (beside(s.p, p) && s.p !== p ? s.p.end ?? -1e9 : -1e9))) : NaN; if (q && g && g !== " " && (!SIGN.test(g) || (g === "\u17d2\u179a" && p.glyphs.length > 1)) && G[k - 1] !== " " && beside(q, p) && x - till > .28 && x - till < 1.3) { G.push(" "); at.push(n); spot.push({ x, p, m: 0, w: 0 }); k++; }
    G.splice(k, 0, g); at.splice(k, 0, k && k < at.length ? at[k - 1] : n); spot.splice(k, 0, { x, p, m: p.mid?.[j] || 0, w: p.wide?.[j] || 0 }); };
  P.forEach((p, n) => { if (typeof p === "string" || !("glyphs" in p)) return; p.say = ""; p.glyphs.forEach((_, j) => put(p, n, j)); }); for (const [p, n, j] of early) put(p, n, j, true);
  /* old fonts have one drawing for the two dots that end a word (\u179a\u1799\u17c8) and for those that open a list */
  for (let k = 1; k < G.length; k++) if (G[k] === "\u17d6" && spot[k].p.end != null) {
    let a = k - 1, z = k + 1, was = ""; while (z < G.length && !G[z]) z++; for (; a >= 0 && k - a < 9 && G[a] !== " "; a--) was = G[a] + was;
    const glued = z < G.length && /^[\u1780-\u17b3\u17c1-\u17c3]/.test(G[z]) && beside(spot[z].p, spot[k].p), bare = /[\u1780-\u17a2]$/.test(was) && !/[\u17be-\u17c5][\u1780-\u17a2](\u17d2[\u1780-\u17a2])*$/.test(was); if (bare && (glued || /(\u179a\u17d2?\u1799|\u1781\u178e|\u1782\u178e|\u17b6\u179a\u178e|\u179f\u17b6\u179a|\u179c\u17b6\u179a|\u1797\u17b6\u179a|\u1792\u17bb\u179a|\u1787\u17b8\u179c|\u17bb\u1798\u17d2\u1797)$/.test(was))) G[k] = "\u17c8";
  }
  /* a quotation mark with the drawing of a sign: after a space or the end of a sentence there is no letter that could carry one */
  for (let k = 1; k < G.length; k++) if (G[k] === "\u17c9") { let a = k - 1; while (a >= 0 && !G[a]) a--; if (a >= 0 && (/[\u17d4\u17d5\u17cb]$/.test(G[a]) || (!spot[k].p.late[0] && (/[ ?!.,]$/.test(G[a]) || !beside(spot[a].p, spot[k].p))))) G[k] = '"'; }
  /* a syllable drawn in several steps joins them into one marked part, as long as no other marked part starts or ends in between */
  for (const w of written(G)) { const a = at[w.from], z = at[w.to]; (P[a] as Piece).say += w.s; for (let n = a; n < z; n++) join.add(n); }
  let o = "", inside = false; P.forEach((p, n) => { if (typeof p === "string") { o += p; return; } if ("edge" in p) { o += gone(p) ? " " : " " + p.edge + " "; return; }
    if (!inside) { let say = p.say!, k = n; while (join.has(k)) { let q = k + 1; while (q < P.length && (typeof P[q] === "string" || gone(P[q]))) q++; if (q >= P.length || "edge" in (P[q] as object) || (P[k] as Piece).y - (P[q] as Piece).y > Math.abs((P[k] as Piece).em) * .9 || /* or up, to the head of the next column */ (P[q] as Piece).y - (P[k] as Piece).y > Math.abs((P[k] as Piece).em) * 1.6) break;
      /* a reader ends a marked part where a block of text ends (ET); "ET BT" only takes the pen back to the corner, which can be said without ending the block */
      const flat = P.slice(k + 1, q).map((x) => (typeof x === "string" ? x.replace(/(^|\s)ET\s+BT(?=\s|$)/g, " 1 0 0 1 0 0 Tm") : x)); if (flat.some((x) => typeof x === "string" && /\(|(^|\s)(ET|BT|q|Q|Do|cm)(\s|$)/.test(x))) break; P.splice(k + 1, q - k - 1, ...flat); for (let j = k; j < q; j++) join.add(j); k = q; say += (P[k] as Piece).say; } /* and how wide it is, in the size of its letters: a reader leaves out letters it has no name for, with their room */ let end = 0, seen = 1e9; /* a space that was taken out is no start */ const j0 = Math.max(0, p.glyphs.findIndex((g, j) => g || !p.blank?.[j])), x0 = p.x[j0]; for (const q of P.slice(n, k + 1)) if (typeof q === "object" && "glyphs" in q && beside(p, q)) q.glyphs.forEach((g, j) => { if (g === " ") return; if (!g && q.blank?.[j]) return; /* a sign without a width hangs to the left of its place */ if (q.wide?.[j]) end = Math.max(end, q.x[j] + q.wide[j] - x0); if (!q.blank?.[j]) seen = Math.min(seen, q.x[j] - x0); }); const lead = p.blank?.[j0] && p.glyphs[j0] !== " " && seen > 0 && seen < 9 ? seen : 0; o += ` /Span <</ActualText ${utf16(say)}${end < 400 && (end > 0 || lead || p.lag! > .01) ? ` /SBWide ${end.toFixed(3)}${lead ? ` /SBLead ${lead.toFixed(3)}` : ""}${p.lag! > .01 ? ` /SBLag ${p.lag!.toFixed(3)}` : ""}` : ""}>> BDC ${p.code}`; last = k; inside = true; } else o += p.code; if (n === last) { o += " EMC "; inside = false; } });
  return o + code.slice(kept);
}
/** bullets of Wingdings that a PDF only knows by the number of their drawing: that number, and the code the font has for it */
const DINGS: Record<number, number> = { 57: 0xfc, 58: 0xfd, 59: 0xfe, 120: 0x9e, 121: 0x9f, 122: 0x6c, 131: 0xa7, 132: 0x6e, 133: 0xa8, 134: 0x6f, 137: 0x71, 153: 0x76, 190: 0xd8, 198: 0xe0 };
function dings(doc: DocState) {
  let n = 0; const seen = new Set<any>(); for (const p of doc.pages) { const F: any = doc.get((doc.get((doc.get(p as any) as any).Resources) as any)?.Font); for (const k in F || {}) { const f: any = doc.get(F[k]); if (!f || seen.has(f)) continue; seen.add(f); const name: any = doc.get(f.BaseFont); if (f.ToUnicode || !C.is(f.Subtype, "Type0") || !/(^|\+)Wingdings(-Regular)?$/.test(name?.n || "") || !C.is(doc.get(f.Encoding) as any, "Identity-H")) continue; const hex = (v: number) => v.toString(16).padStart(4, "0"), L = Object.entries(DINGS).map(([g, c]) => `<${hex(+g)}> <f0${c.toString(16).padStart(2, "0")}>`);
    f.ToUnicode = doc.add(new C.Sm({} as any, C.bytesOf(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /D def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange ${L.length} beginbfchar ${L.join(" ")} endbfchar endcmap end end`))); n++; } } return n > 0;
}
/** the first pages' drawing steps, to see how the PDF was written */
async function sample(doc: DocState) { let s = ""; for (const p of doc.pages.slice(0, 3)) { const c: any = doc.get((doc.get(p as any) as any).Contents); for (const x of Array.isArray(c) ? c : [c]) { const q: any = doc.get(x), b = q && await C.open(doc, q); if (b) s += latin(b); } } return s; }
/** a copy of the PDF whose Khmer reads as it looks; the same bytes when it has none, or when it already does */
export async function readable(bytes: Uint8Array, had: Faces = new Map()): Promise<Uint8Array> {
  let doc: DocState; try { doc = await C.load(bytes); } catch { return bytes; } if ((doc.trailer as any).Encrypt) return bytes;
  const info: any = doc.get((doc.trailer as any).Info), by: any = info && doc.get(info.Producer); const good = by instanceof C.St && /Skia|Google|LibreOffice|Spacebar/.test(latin(by.b).replace(/\0/g, "")) && /ActualText/.test(await sample(doc));
  const words = new Map<any, Font>(), forms = new Set<any>(), mixed = new Map<any, string>(); let changed = false;
  const inner = async (res: any, deep: number): Promise<void> => { const X: any = res && doc.get(res.XObject); for (const k in X || {}) { const f: any = doc.get(X[k]); if (!(f instanceof C.Sm) || forms.has(f) || !C.is((f.d as any).Subtype, "Form")) continue; forms.add(f); const r: any = doc.get((f.d as any).Resources) || res, own: any = doc.get(r.Font) || {}, around: any = doc.get(res.Font) || {}, same = Object.keys(own).find((n) => /^[\w.+-]+$/.test(n) && around[n] && doc.get(around[n]) !== doc.get(own[n])); if (same) mixed.set(f, same); const b = await ours(doc, r, had, words) && await C.open(doc, f), t = b && await mend(doc, latin(b), r, had, words); if (t) { f.s = C.bytesOf(t); delete (f.d as any).Filter; delete (f.d as any).DecodeParms; changed = true; } if (deep < 6) await inner(r, deep + 1); } };
  try {
    if (!good && dings(doc)) changed = true; const old = await oldFonts(doc, words, written); /* Unicode Khmer that is right already stays */ if (good) { if (!old.size) return bytes; for (const [f, own] of words) had.set(f, { ...own, ours: false, step: () => -1, say: () => "" }); }
    for (const [f, o] of old) { had.set(f, { ...(await fontOf(doc, f, words)), ours: true, say: o.say, step: o.step, old: true }); OLD.mark(doc, f, o); }
    for (const p of doc.pages) { const g: any = doc.get(p as any), c: any = doc.get(g.Contents), res = doc.get(g.Resources); await inner(res, 0); if (!await ours(doc, res, had, words)) continue; let code = ""; for (const x of Array.isArray(c) ? c : [c]) { const s: any = doc.get(x), b = s && await C.open(doc, s); if (b) code += latin(b) + "\n"; } const t = await mend(doc, code, res, had, words); if (t) { g.Contents = doc.add(new C.Sm({} as any, C.bytesOf(t))); changed = true; } }
    /* pdf.js leaves out a font step that says the same name and size as the one before, also where a drawing on the page has another font by that name: its letters
       then get the widths of the page's font, and spaces between them ("D ep art m en t"). Another size first makes it look */
    if (changed) for (const [f, name] of mixed) { const b = await C.open(doc, f); if (b) { f.s = C.bytesOf(`/${name} .999 Tf\n${latin(b)}`); delete (f.d as any).Filter; delete (f.d as any).DecodeParms; } }
    return changed ? await C.save(doc) : bytes;
  } catch (e) { console.warn(e); return bytes; }
}
export interface PageText { items: any[]; styles: Record<string, any> }
/** for reading a PDF on screen: the text of a page with its Khmer put right, or null when the page's own text is good. made: letters were found from their outlines; named and lacks: see Faces. end: when the PDF is closed */
export async function reader(file: Blob): Promise<{ text: (n: number, page: any) => Promise<PageText | null>; made: boolean; named: boolean; lacks: boolean; end: () => void } | null> {
  if (file.size > 8e7) return null; const had: Faces = new Map(), own = new Uint8Array(await file.arrayBuffer()); let open = own; /* a file that only limits copying or printing opens without a password, but its fonts can be read only in a copy without the lock */ if (contains(own, "/Encrypt")) try { open = await (await import("/viewers/pdf.js")).gather([{ data: own.slice() }]); } catch { return null; } const good = await readable(open, had), said = await spoken(good); let copy: Promise<any> | null = null, over = false;
  return {
    made: good !== open, named: !!had.named, lacks: !!had.lacks,
    async text(n, page) { const s = await said(n - 1); if (over || !s || !s.marks || !KHMER.test(s.text)) return null; if (good !== own) { copy ||= import("/viewers/pdf.js").then((v) => v.read(good.slice())); page = await (await copy).getPage(n); } return content(page, s); },
    end() { over = true; copy?.then((d) => d.destroy()).catch(() => {}); },
  };
}
