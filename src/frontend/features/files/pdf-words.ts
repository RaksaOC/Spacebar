import type { DocState } from "./pdf-core.ts";
import * as C from "./pdf-core.js";
import { lineFor } from "./pdf-ink.js";

export const latin = (b: Uint8Array) => { let s = ""; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192) as unknown as number[]); return s; };
const words = (b: string) => { if (b.startsWith("\xfe\xff")) { let s = ""; for (let i = 2; i + 1 < b.length; i += 2) s += String.fromCharCode(b.charCodeAt(i) << 8 | b.charCodeAt(i + 1)); return s; } return b; };
const ESC: Record<string, string> = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f" };

type Mark = string | null;
/** the room of a marked piece, in the size of its letters, as pdf-khmer.ts measured it: how wide it is, how far in its first letter stands that pdf.js can see, how far to the left pdf.js sees it */
interface Room { SBWide: number; SBLead: number; SBLag: number }
export interface Said { marks: Mark[] | null; rooms?: (Room | null)[]; /** parts the file calls a header or footer */ rims?: boolean[]; text: string; skia?: boolean }
export interface Font { size: number; map: Map<number, string> | null }
interface Out { /** told every string that is drawn, with its font */ each?: (f: Font, s: string) => void; marks: Mark[]; rooms?: (Room | null)[]; rims?: boolean[]; text: string[]; fonts: Map<any, Font>; quiet: number }
const KHMER = /[\u1780-\u17ff]/;
export async function fontOf(doc: DocState, f: any, had: Map<any, Font>): Promise<Font> {
  if (!f) return { size: 1, map: null }; const was = had.get(f); if (was) return was;
  const wide = C.is(doc.get(f.Subtype)!, "Type0"), u: any = doc.get(f.ToUnicode), b = u instanceof C.Sm ? await C.open(doc, u) : null, o: Font = { size: wide ? 2 : 1, map: null };
  if (b) {
    const s = latin(b), map = o.map = new Map<number, string>(), txt = (h: string) => { let t = ""; for (let i = 0; i + 3 < h.length; i += 4) t += String.fromCharCode(parseInt(h.substr(i, 4), 16)); return t; }, cs = /begincodespacerange\s*<([0-9a-f]+)>/i.exec(s); /* a one-byte font stays one, whatever its list of letters claims (Acrobat) */ if (cs && wide) o.size = cs[1].length / 2;
    for (const m of s.matchAll(/beginbfchar([\s\S]*?)endbfchar/g)) for (const p of m[1].matchAll(/<([0-9a-f\s]+)>\s*<([0-9a-f\s]*)>/gi)) map.set(parseInt(p[1].replace(/\s/g, ""), 16), txt(p[2].replace(/\s/g, "")));
    for (const m of s.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) for (const p of m[1].matchAll(/<([0-9a-f]+)>\s*<([0-9a-f]+)>\s*(?:<([0-9a-f\s]*)>|\[([^\]]*)\])/gi)) { const a = parseInt(p[1], 16), z = Math.min(parseInt(p[2], 16), a + 65535); if (p[4] != null) { [...p[4].matchAll(/<([0-9a-f\s]*)>/gi)].forEach((q, i) => map.set(a + i, txt(q[1].replace(/\s/g, "")))); continue; } const t = txt(p[3].replace(/\s/g, "")); for (let c = a; c <= z; c++) map.set(c, t.slice(0, -1) + String.fromCharCode(t.charCodeAt(t.length - 1) + c - a)); }
  }
  had.set(f, o); return o;
}
const glyphs = (s: string, f: Font) => { let o = ""; for (let i = 0; i + f.size <= s.length; i += f.size) { let c = 0; for (let k = 0; k < f.size; k++) c = c << 8 | s.charCodeAt(i + k); o += f.map ? f.map.get(c) ?? "\ufffd" : f.size === 1 ? String.fromCharCode(c) : "\ufffd"; } return o; };
/** every marked piece of a content stream in order, with the text it stands for */
async function marks(doc: DocState, code: string, res: any, out: Out, deep: number) {
  let i = 0, name = "", last = "", said: Mark = null, room: Room | null = null, rim = false, depth = 0, font: Font = { size: 1, map: null }, held: string[] = []; const open: boolean[] = [], fonts: any = res && doc.get(res.Font), saved: Font[] = [];
  const text = () => {
    let s = "";
    if (code[i] === "(") {
      for (let open = 1, k = ++i; ; i++) { const c = code[i]; if (c === undefined) break; if (c === "\\") { const o = /^[0-7]{1,3}/.exec(code.substr(i + 1, 3)); if (o) { s += String.fromCharCode(parseInt(o[0], 8) & 255); i += o[0].length; } else { const e = code[++i]; if (e === "\r" && code[i + 1] === "\n") i++; else if (e !== "\n" && e !== "\r") s += ESC[e] || e; } continue; } if (c === "(") open++; if (c === ")" && !--open) { i++; break; } if (i >= k) s += c; }
      return s;
    }
    const z = code.indexOf(">", i), h = code.slice(i + 1, z < 0 ? code.length : z).replace(/[^0-9a-f]/gi, ""); i = z < 0 ? code.length : z + 1; for (let k = 0; k < h.length; k += 2) s += String.fromCharCode(parseInt((h.substr(k, 2) + "0").slice(0, 2), 16)); return s;
  };
  while (i < code.length) {
    const c = code[i];
    if (c === "%") { while (i < code.length && !/[\r\n]/.test(code[i])) i++; continue; }
    if (c === "<" && code[i + 1] === "<") { depth++; i += 2; continue; }
    if (c === ">" && code[i + 1] === ">") { depth--; i += 2; continue; }
    if (c === "(" || c === "<") { const t = text(); if (depth && last === "ActualText") said = words(t); else if (!depth) held.push(t); last = ""; continue; }
    if (c === "/") { const m = /^\/[^\s()<>[\]{}/%]*/.exec(code.substr(i, 200))!; name = last = m[0].slice(1); i += m[0].length; if (depth && (last === "Footer" || last === "Header")) rim = true; if (depth && (last === "SBWide" || last === "SBLead" || last === "SBLag")) (room ||= { SBWide: 0, SBLead: 0, SBLag: 0 })[last] = parseFloat(code.substr(i, 20)) || 0; continue; }
    if (!/[A-Za-z'"]/.test(c)) { i++; continue; }
    const op = /^[A-Za-z'"*0-9]+/.exec(code.substr(i, 40))![0]; i += op.length; if (depth) continue; const strings = held; held = [];
    if (op === "q") saved.push(font); else if (op === "Q") font = saved.pop() || font; else if (op === "Tf") font = await fontOf(doc, fonts && doc.get(fonts[name]), out.fonts); else if (/^(Tj|TJ|'|")$/.test(op) && (out.each || !out.quiet)) { if (out.each) for (const s of strings) out.each(font, s); else out.text.push(...strings.map((s) => glyphs(s, font))); }
    if (op === "BDC" || op === "BMC") { const p: any = op === "BDC" && said === null && res && doc.get(res.Properties), q: any = p && doc.get(p[name]), a = q && !(q instanceof C.Sm) && doc.get(q.ActualText); const say = a instanceof C.St ? words(latin(a.b)) : said; if (out.rims) { const t: any = q && !(q instanceof C.Sm) && doc.get(q.Subtype); out.rims[out.marks.length] = strings.length === 0 && (rim || /^(Footer|Header)$/.test(String(t?.n ?? ""))); } rim = false; if (out.rooms) out.rooms[out.marks.length] = say === null ? null : room; room = null; out.marks.push(say); said = null; if (say !== null && !out.quiet) out.text.push(say); open.push(say !== null); if (say !== null) out.quiet++; }
    else if (op === "EMC") { if (open.pop()) out.quiet--; }
    else if (op === "ID") { const z = /\sEI(?=\s|$)/g; z.lastIndex = i; const m = z.exec(code); i = m ? m.index + 3 : code.length; }
    else if (op === "Do" && deep < 6) { const X: any = res && doc.get(res.XObject), f: any = X && doc.get(X[name]); if (f instanceof C.Sm && C.is((f.d as any).Subtype, "Form")) { const b = await C.open(doc, f); if (b) await marks(doc, latin(b), doc.get((f.d as any).Resources) || res, out, deep + 1); } }
  }
}
/** the drawing steps of a page */
async function steps(doc: DocState, p: any) { const c: any = doc.get(p.Contents); let code = ""; for (const x of Array.isArray(c) ? c : [c]) { const s: any = doc.get(x), b = s && await C.open(doc, s); if (b) code += latin(b) + "\n"; } return code; }
/** every string a page draws, as the codes of its font */
export async function strings(doc: DocState, n: number, fonts: Map<any, Font>, each: (f: Font, s: string) => void) { const p: any = doc.get(doc.pages[n] as any); await marks(doc, await steps(doc, p), doc.get(p.Resources), { marks: [], text: [], fonts, quiet: 0, each }, 0); }
// Search bytes directly. Converting an image-heavy PDF to a Latin string
// here used several copies of the file just to test for two markers.
export function contains(bytes: Uint8Array, word: string) {
  const first = word.charCodeAt(0), end = bytes.length - word.length;
  for (let i = bytes.indexOf(first); i >= 0 && i <= end; i = bytes.indexOf(first, i + 1)) {
    let j = 1;
    while (j < word.length && bytes[i + j] === word.charCodeAt(j)) j++;
    if (j === word.length) return true;
  }
  return false;
}
/** The text a PDF says its glyphs stand for ("ActualText"). Chrome and Google Docs write Khmer, Arabic and other joined scripts this way: the glyphs alone lose letters. */
export async function spoken(bytes: Uint8Array): Promise<(page: number) => Promise<Said | null>> {
  const none = async () => null; if (!contains(bytes, "ActualText") && !contains(bytes, "FlateDecode")) return none; let doc: DocState; try { doc = await C.load(bytes); } catch { return none; } if ((doc.trailer as any).Encrypt) return none;
  const fonts = new Map<any, Font>(), info: any = doc.get((doc.trailer as any).Info), by: any = info && doc.get(info.Producer), skia = by instanceof C.St && /Skia/.test(words(latin(by.b))); return async (page) => { try { const p: any = doc.get(doc.pages[page] as any), out: Out = { marks: [], rooms: [], rims: [], text: [], fonts, quiet: 0 }; await marks(doc, await steps(doc, p), doc.get(p.Resources), out, 0); return { rooms: out.rooms, rims: out.rims, marks: out.marks.some((x) => x !== null) || out.rims!.some(Boolean) ? out.marks : null, text: out.text.join(""), skia }; } catch { return null; } };
}
const ACCENT: Record<string, string> = { "\u00b4": "\u0301", "`": "\u0300", "\u00a8": "\u0308", "\u02c6": "\u0302", "^": "\u0302", "\u02dc": "\u0303", "~": "\u0303", "\u02c7": "\u030c", "\u00b8": "\u0327", "\u02da": "\u030a", "\u00af": "\u0304", "\u02d8": "\u0306", "\u02dd": "\u030b", "\u02d9": "\u0307", "\u02db": "\u0328" };
export function accented(L: any[]): any[] {
  let last: any = null;
  for (const i of L) {
    if (i.type || !i.str) continue; const p = last; last = i; if (!p || !i.transform || Math.abs(i.transform[1]) > .01 || Math.abs(p.transform[5] - i.transform[5]) > .5) continue;
    const back = p.transform[4] + p.width - i.transform[4], z = Math.abs(i.transform[3]) || i.height; if (back < z * .15 || back > z * .8) continue;
    const mark = ACCENT[p.str.slice(-1)], under = ACCENT[i.str[0]], one = (c: string, m: string) => { const s = ((c === "\u0131" ? "i" : c === "\u0237" ? "j" : c) + m).normalize("NFC"); return [...s].length === 1 ? s : ""; };
    const a = mark && one(i.str[0], mark), b = !a && (i.str[0] === "\u00b8" || i.str[0] === "\u02db") && one(p.str.slice(-1), under);
    if (a) { p.str = p.str.slice(0, -1); p.width -= back; i.str = a + i.str.slice(1); } else if (b) { p.str = p.str.slice(0, -1) + b; i.str = i.str.slice(1); }
  }
  return L;
}
/** a letter cut off at the edge of an area and drawn again with the rest of it in the next one, as in files printed to PostScript: "TH", "HE" */
function halved(I: any[]) {
  let a: any = null; for (const b of I) { if (!b.str?.trim()) continue; const p = a; a = b; if (!p || p.fontName !== b.fontName || p.transform[1] || b.transform[1] || Math.abs(p.transform[5] - b.transform[5]) > .3) continue;
    const z = Math.abs(b.transform[0]), c = [...p.str].at(-1)!, lap = p.transform[4] + p.width - b.transform[4]; if (c !== [...b.str][0] || !/[^\s\p{M}]/u.test(c) || lap < z * .15 || lap > z * 1.05 || (b.transform[4] - p.transform[4] < z * .1)) continue; p.str = p.str.slice(0, -c.length); p.width = b.transform[4] - p.transform[4]; }
}
/** the text pieces of a pdf.js page, with what the PDF says put in place of its glyphs */
export async function content(page: any, said: Said | null) { const c = await put(page, said && said.marks, said?.rooms, said?.rims); halved(c.items); accented(c.items);
  /* a marked space can come twice: without a width, and as pdf.js saw it */
  if (said) loosened(c.items, said.text); c.items = c.items.filter((i: any, n: number, L: any[]) => { if (!i.str || i.str.trim() || i.width) return true; let a = n - 1, z = n + 1; while (a >= 0 && !L[a].str) a--; while (z < L.length && !L[z].str) z++; /* spaces left over where a line wraps: one is enough */ if (!L[z] || Math.abs(L[z].transform[5] - i.transform[5]) > Math.abs(i.transform[3] || i.height || 8) * .7) { const more = L[a] && /[\s\u00a0]$/.test(L[a].str); i.str = more ? "" : " "; return !more || i.hasEOL; } return i.hasEOL || !((L[z] && /^[\s\u00a0]/.test(L[z].str) && L[z].width) || (L[a] && /[\s\u00a0]$/.test(L[a].str) && L[a].width)); });
  return said && KHMER.test(said.text) && /[ \u00a0]/.test(said.text) ? { ...c, items: spaced(c.items, said.text) } : c; }
/** letters set wide apart look to pdf.js like words of one letter: such a line gets the spaces that are written in the PDF */
function loosened(L: any[], text: string) {
  let flat = "", at: number[] = [], from = 0; for (const i of L) {
    const T: string[] = (i.str || "").trim().split(/\s+/); if (T.length < 3 || KHMER.test(i.str) || T.filter((t) => t.length === 1).length < T.length * .6) continue;
    if (!at.length) for (let k = 0; k < text.length; k++) if (/\S/.test(text[k])) { flat += text[k]; at.push(k); }
    const own = T.join(""); let k = flat.indexOf(own, from); if (k < 0) k = flat.indexOf(own); if (k < 0) continue; from = k + own.length;
    const s = text.slice(at[k], at[k + own.length - 1] + 1).replace(/\s+/g, " "); if (s.length < i.str.trim().length) i.wide = true, i.str = (/^\s/.test(i.str) ? " " : "") + s + (/\s$/.test(i.str) ? " " : "");
  }
}
/** whether a piece starts exactly where the Khmer one before it ends: a space between them that the file writes without any width isn't seen on the page */
const closed = (out: any[], i: any) => { const p = out.findLast((x) => !x.type && x.str && x.str.trim()); if (!p || !p.transform || !i.transform || !KHMER.test(p.str.slice(-1)) || p.width < 1 || i.width < 1) return false; const z = Math.abs(i.transform[3]) || 10; return Math.abs(i.transform[1]) < .01 && Math.abs(p.transform[5] - i.transform[5]) < .1 && Math.abs(i.transform[4] - p.transform[4] - p.width) < z * .03; };
/** pdf.js guesses spaces from where letters stand, which breaks Khmer; between Khmer letters only the spaces written in the PDF count */
function spaced(L: any[], text: string) {
  const real: boolean[] = [], after: boolean[] = []; let want = "", gap = true, was = ""; for (const c of text) { if (/[\s\u00a0]/.test(c)) gap = true; else { if (KHMER.test(was)) after.push(gap); if (KHMER.test(c)) { want += c; real.push(gap && !/[\u17b6-\u17d3\u17dd]/.test(c) && was !== "\u17d2"); } gap = false; was = c; } }
  if ([...L.map((i) => i.str || "").join("")].filter((c) => KHMER.test(c)).join("") !== want) return L;
  const out: any[] = []; let k = 0, prev = "";
  for (const i of L) {
    if (!i.str || (!KHMER.test(i.str) && !(KHMER.test(prev) && i.str.trim()))) { out.push(i); if (i.str && i.str.trim()) prev = i.str.trim().slice(-1); continue; } let s = "", glue = false, first = true;
    for (const c of i.str) { const own = KHMER.test(c); if (own || (c.trim() && KHMER.test(prev))) { let sp = own ? real[k++] : after[k - 1]; if (sp && own && first && !s.trim() && !/^\s/.test(i.str) && closed(out, i)) sp = false; if (!s.trim() && first) { const p = out.findLast((x) => !x.type && x.str); glue = !sp; s = sp && p && !/\s$/.test(p.str) ? " " : ""; } else if (sp) { if (!/\s$/.test(s)) s += " "; } else s = s.replace(/\s+$/, ""); } s += c; if (c.trim()) { first = false; prev = c; } }
    if (glue) for (let j = out.length - 1; j >= 0 && (out[j].type || !out[j].str || !out[j].str.trim()); j--) if (!out[j].type) out.splice(j, 1);
    out.push({ ...i, str: s, glue });
  }
  return out;
}
let words1: Intl.Segmenter | undefined;
/** the lines of narrow columns that end because the next word had no room: the paragraph goes on after them */
export function running(L: { x: number; x2: number; y: number; z: number; s?: string }[], least = 4) {
  const on = new Set<(typeof L)[number]>(); if (typeof Intl === "undefined" || !Intl.Segmenter) return on; words1 ||= new Intl.Segmenter("km", { granularity: "word" });
  for (let i = 0; i < L.length;) {
    let e = i + 1; while (e < L.length && Math.abs(L[e].x - L[i].x) < 2 && Math.abs(L[e].z - L[i].z) < .6 && L[e].y > L[e - 1].y && L[e].y - L[e - 1].y < L[i].z * 4) e++;
    const G = L.slice(i, e), right = Math.max(...G.map((l) => l.x2)), step = Math.min(...G.slice(1).map((l, k) => l.y - G[k].y)), full: typeof L = []; let n = 0; i = e; if (G.length < least) continue;
    G.slice(1).forEach((l, k) => { const p = G[k]; if (l.y - p.y > step * 1.2) return; n++; const s = l.s!.trim(), word = KHMER.test(s.charAt(0)) ? [...words1!.segment(/^[^\s\u200b]+/.exec(s)![0])][0].segment : /^\S+/.exec(s)?.[0] || ""; if (p.x2 + (l.x2 - l.x) * word.length / Math.max(1, s.length) > right - 1) full.push(p); });
    if (n > least - 2 && full.length >= n * .6) for (const l of full) on.add(l);
  }
  return on;
}
/** on a page whose text stands in boxes, the lines of a paragraph share one: they keep their ends, and can be edited together */
export function flowing<T extends { x: number; y: number; w: number; h: number; al: string; runs: { s: string; x: number; y: number; w: number; z: number; pre?: string; up?: string; f?: string; b?: boolean; i?: boolean; rise?: number }[]; grid?: unknown; lh?: number }>(O: T[], flat?: { x: number; y: number; w: number }[]): T[] {
  const lines = O.flatMap((o) => { const R = o.runs.filter((r) => r.s.trim()); return o.grid || o.al || !R.length || R.some((r) => r.up) ? [] : [{ o, x: Math.min(...R.map((r) => r.x)), x2: Math.max(...R.map((r) => r.x + r.w)), y: R[0].y, z: R[0].z, b: !!R[0].b, s: o.runs.map((r) => r.s).join("") }]; }), cols: (typeof lines)[] = [];
  for (const l of lines.sort((p, q) => p.y - q.y)) { const c = cols.find((q) => Math.abs(q[0].x - l.x) < 2 && Math.abs(q[q.length - 1].z - l.z) < .6 && (!flat || q[q.length - 1].b === l.b)); if (c) c.push(l); else cols.push([l]); }
  const gone = new Set<T>(), made = new Map<T, T>(), /* in a PDF that Chrome did not make: nothing drawn between two lines, letters that fit, and no short labels of a table */ tied = (p: (typeof lines)[number], q: (typeof lines)[number], lh: number) => !flat || (lh < p.z * 2 && [p, q].every((l) => lineFor(l.o.runs, lh) < lh * 1.03) && !flat.some((f) => f.y > p.y - p.z * .3 && f.y < q.y - q.z * .3 && f.x < Math.min(p.x2, q.x2) && f.x + f.w > p.x)), beside = (l: (typeof lines)[number]) => O.some((o) => { const r = o.runs.find((r) => r.s.trim()); return o !== l.o && !!r && Math.abs(r.y - l.y) < l.z * .5; });
  for (const c of cols) {
    const on = running(c, flat ? 2 : 4); for (let i = 0; i < c.length;) {
      let e = i; while (e + 1 < c.length && on.has(c[e]) && (e === i || Math.abs(c[e + 1].y - c[e].y - (c[i + 1].y - c[i].y)) < (flat ? .5 : 1)) && tied(c[e], c[e + 1], c[i + 1].y - c[i].y)) e++; if (e === i || (flat && e - i < 3 && c.slice(i, e + 1).some(beside))) { i = e + 1; continue; }
      const G = c.slice(i, e + 1), lh = (G[G.length - 1].y - G[0].y) / (G.length - 1), runs = G.flatMap((l, k) => l.o.runs.map((r, j) => { if (k === G.length - 1 || j < l.o.runs.length - 1) return r; const t = l.s, n = G[k + 1].s, close = flat ? !/\s$/.test(t) && (/[-\u2010]$/.test(t) || (KHMER.test(t.slice(-1)) && KHMER.test(n.trimStart().charAt(0)))) : KHMER.test(t.trimEnd().slice(-1)) && KHMER.test(n.trimStart().charAt(0)) && !/\s$/.test(t) && !wrapped(t, n); return { ...r, s: r.s.trimEnd() + (close ? "" : " ") + "\n" }; }));
      made.set(G[0].o, { ...G[0].o, y: G[0].y - lh * .8, w: Math.max(...G.map((l) => l.o.w)), h: lh * G.length + 4, lh, runs }); G.slice(1).forEach((l) => gone.add(l.o)); i = e + 1;
    }
  }
  return O.flatMap((o) => (made.has(o) ? [made.get(o)!] : gone.has(o) ? [] : [o]));
}
/** Chrome leaves out the space where a line wraps. It was there after a sentence mark or a number, and most likely where the words around it are all spaced one by one */
export function wrapped(before: string, after: string) {
  if (/[។៕៖៘.!?,;:)\]»”]$/.test(before) || /[\d\u17e0-\u17e9%៛]$/.test(before) || /^[\d\u17e0-\u17e9៛([«“]/.test(after)) return true; if (typeof Intl === "undefined" || !Intl.Segmenter) return false;
  words1 ||= new Intl.Segmenter("km", { granularity: "word" }); /* Chrome wraps only between words: where the two would read as one, a space stood between them */ const tail = /[^\s\u200b]*$/.exec(before)![0], head = /^[^\s\u200b]*/.exec(after)![0]; if (KHMER.test(tail.slice(-1)) && KHMER.test(head.charAt(0)) && ![...words1.segment(tail + head)].some((q) => q.index === tail.length)) return true; const count = (s: string) => [...words1!.segment(s)].filter((q) => q.isWordLike).length, a = before.split(/\s+/).slice(-3), b = after.split(/\s+/).slice(0, 3), near = [...a.slice(0, -1), ...b.slice(1)].filter((s) => KHMER.test(s)); return near.length > 1 && [...near, a[a.length - 1], b[0]].every((s) => count(s) < 3) && near.reduce((n, s) => n + count(s), 0) / near.length < 1.6;
}
async function put(page: any, said: Mark[] | null, rooms: (Room | null)[] = [], rims: boolean[] = []) {
  const c = await page.getTextContent({ includeMarkedContent: true }), begins = c.items.filter((i: any) => /^begin/.test(i.type || "")).length; if (!said || said.length !== begins) return c;
  const items: any[] = []; let n = 0, last: any = null, bare: any = null, /* how wide pdf.js saw the last piece, when it was made wider */ room = -1, /* its width is the one on the page */ sure = false, hole: any = null; /* a mark that ends with a space, and then the space itself */ const e_ = (g: any[]) => g[g.length - 1].str, /* a space whose place lies within the piece before: it stands behind it, or it is none when the next letter starts right there */ after = (i: any) => {
      if (!last?.str || !i.str || i.transform[1] || Math.abs(last.transform[5] - i.transform[5]) >= 1) { hole = null; return; } const z = Math.abs(i.transform[3]), x = i.transform[4], end = last.transform[4] + last.width;
      if (i.str.trim()) { if (hole && x < hole.transform[4] + z * .1) hole.str = ""; hole = null; return; }
      if (sure && x > last.transform[4] && (x < end - z * .05 || (i.width < z * .1 && x < end + z * .05))) { i.width = Math.min(i.width, z * .35); i.transform = [...i.transform.slice(0, 4), end, i.transform[5]]; hole = i; } }, drawn = (i: any) => { after(i); /* and a piece ends where the next begins */ if (room >= 0 && i.str?.trim()) { const d = i.transform[4] - last.transform[4]; if (Math.abs(i.transform[5] - last.transform[5]) < 1 && d > Math.abs(i.transform[3]) * .3 && d < last.width) last.width = Math.max(room, d); room = -1; } if (!bare || !i.str) return; if (/^[\s\u00a0]/.test(i.str) && i.width) bare.str = bare.str.trimEnd(); bare = null; }, open: { say: Mark; got: any[]; room?: Room | null; rim?: boolean }[] = [], inside = () => open.find((o) => o.say !== null);
  for (const i of c.items) {
    if (/^begin/.test(i.type || "")) { const room = rooms[n], rim = rims[n], say = said[n++]; open.push({ say: inside() ? null : say, got: [], room, rim: rim || open.some((o) => o.rim) }); items.push(i); continue; }
    if (i.type) {
      const o = open.pop(); if (o && o.say) { const g = o.got.filter((x) => x.str); /* a letter that pdf.js took for a space */ if (o.room?.SBLead) while (g.length > 1 && !g[0].str.trim()) g.shift(); while (g.length > 1 && !g[0].str.trim() && !/^\s/.test(o.say)) { drawn(g[0]); items.push(g.shift()); }
        /* the letter of a label ("គ.") that pdf.js drops belongs to the dot after it, not to the line before */ const next = !g.length && /^\S{1,3}\s*$/.test(o.say) && c.items.slice(c.items.indexOf(i) + 1).find((x: any) => x.str?.trim()), z = next ? Math.abs(next.transform[3]) : 0, lead = next && /^\s*[.)]/.test(next.str) && (!last || Math.abs(last.transform[5] - next.transform[5]) > z * .6) ? z * (KHMER.test(o.say) ? 1 : .5) : 0;
        if (lead) { const one = { ...next, str: o.say, width: lead, hasEOL: false, transform: [...next.transform.slice(0, 4), next.transform[4] - lead, next.transform[5]] }; drawn(one); items.push(one); last = one; items.push(i); continue; }
        /* a Khmer word without any letter of its own, after a word of another script: it is drawn beside the page */ if (!g.length && last?.str && !KHMER.test(last.str) && (o.say.match(/[\u1780-\u17b3]/g) || []).length > 1) { items.push(i); continue; }
        const a = g[0] || last; if (a) { const e = g[g.length - 1], t = g.length ? a.transform : [...a.transform.slice(0, 4), a.transform[4] + a.width, a.transform[5]], face = a.str?.trim() ? a : /* a space in front may be in another font */ g.find((x) => x.str.trim()) || a, one = { ...a, fontName: face.fontName, str: o.say, transform: /* and of another size, as behind the small number of a footnote */ face !== a && !a.str?.trim() && !face.transform[1] && !t[1] ? [...face.transform.slice(0, 4), t[4], face.transform[5]] : t, width: g.length ? Math.max(a.width, e.transform[4] + e.width - a.transform[4]) : 0 }; let grew = -1; if (o.room && !one.transform[1] && g.length) { const em = Math.abs(one.transform[0]), { SBWide, SBLead, SBLag } = o.room; if (SBLead && a.str.trim()) { one.transform = [...one.transform.slice(0, 4), one.transform[4] - SBLead * em, one.transform[5]]; one.width += SBLead * em; } if (SBLag) one.transform = [...one.transform.slice(0, 4), one.transform[4] + SBLag * em, one.transform[5]]; const real = SBWide * em; if (SBLag && real > 0 && real < one.width) one.width = real; /* a start that lies within the piece before, and an end that is right */ const extra = one.width - real; if (!SBLag && real > 0 && extra > em * .3 && last?.str?.trim() && Math.abs(last.transform[5] - one.transform[5]) < 1 && one.transform[4] > last.transform[4] && last.transform[4] + last.width - one.transform[4] > em * .3) { one.transform = [...one.transform.slice(0, 4), one.transform[4] + extra, one.transform[5]]; one.width = real; } if (real > one.width && real - one.width < one.str.length * em * 1.2) { grew = one.width; one.width = real; } } drawn(one); items.push(one); last = one; room = grew; sure = !!o.room?.SBWide && !one.transform[1]; bare = g.length > 0 && /\S\s$/.test(o.say) && !/\s$/.test(e_(g)) ? one : null; } }
      items.push(i); continue;
    }
    if (i.str && open.some((q) => q.rim)) i.rim = true; const o = inside(); if (o) o.got.push(i); else { drawn(i); items.push(i); if (i.str && i !== hole) { last = i; sure = false; } }
  }
  /* nobody sees what lies beside the page, as the next page of a layout. pdf.js leaves out its letters, but not its signs */ const [x0, y0, x1, y1]: number[] = page.view || [-1e9, -1e9, 1e9, 1e9], beside = (i: any) => i.str && i.transform && (i.transform[4] > x1 + 1 || i.transform[5] > y1 + 1 || i.transform[5] < y0 - Math.abs(i.transform[3]) || (!i.transform[1] && i.transform[4] + i.width < x0 - 1)); return { ...c, items: items.filter((i) => !beside(i)) };
}
