/* Reads a PDF for the search, page by page: the words that can be seen (pdf-visibility.ts), in blocks that belong together, and where each letter is in the text of the viewer. The PDF is opened by the viewer's own
   pdf.js, and its Khmer put right by the same code as there (features/files/pdf-khmer.ts), so that both count letters in the same way. Nothing is kept: a page is read, handed over and let go.
   Whatever isn't certain is left out, and it is said that something was: text whose letters can't be matched with what is drawn, pages with a picture that can't be drawn, Khmer that doesn't read as Khmer.
   It needs a canvas and fonts, in a page or in a worker (pdf-worker.ts), and WorkspaceSearch on window. */
import type { PdfWhy } from "@/view-models/pdf-search.ts";
import { COLOR, judge, layers, settle, trace, type Glyph, type Trace } from "./pdf-visibility.js";
import { END } from "./pdf-normalize.js";

export interface PageRead { text: string; runs: [number, number, number][]; right: boolean; left: PdfWhy[] }
export interface Book { pages: number; page: (n: number) => Promise<PageRead>; /** lets go of the fonts and pictures of the pages before */ rest: () => Promise<void>; end: () => Promise<void> }
/** made: the letters come from the outlines of what is drawn, and not from what the PDF says about it. named: the PDF has a font for Khmer. lacks: what Khmer is read with isn't here */
type Reader = { made: boolean; named: boolean; lacks: boolean; text: (n: number, page: any) => Promise<{ items: any[] } | null>; end: () => void } | null;
/** V: the viewer's pdf.js (/viewers/pdf.js). khmer: what puts Khmer right (features/files/pdf-khmer.js). slow: how long one page may take, ms. */
export interface How { V: any; khmer?: { reader: (file: Blob) => Promise<Reader> }; slow?: number }
export class PdfPassword extends Error { override name = "PdfPassword"; }
export class PdfBroken extends Error { override name = "PdfBroken"; }
/** It can't be read at the moment: what is needed for it, or for Khmer, couldn't be loaded. */
export class PdfWait extends Error { override name = "PdfWait"; }

/** More letters than this on a page is no page to read. */
const LETTERS = 2e5, PIXELS = 3e6;
const KHMER = /[\u1780-\u17ff]/, JOIN = /[\u1780-\u17ff\p{M}]/u, LOST = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ue000-\uf8ff\ufffd]/, GONE = /[\s\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u2064\ufeff]/u;
const clean = (): PageRead => ({ text: "", runs: [], right: false, left: [] });

export async function open(file: Blob, how: How): Promise<Book> {
  let task: any, doc: any; try { task = await how.V.open(file); doc = await task.promise; } catch (e: any) { try { await task?.destroy(); } catch { /* it never began */ } if (e?.name === "PasswordException") throw new PdfPassword("It has a password"); if (/fake worker/i.test(e?.message)) throw new PdfWait("A part of the viewer isn't here"); /* so says pdf.js when its own worker didn't load */ throw new PdfBroken("It can't be opened"); }
  const O = how.V.OPS, canvas = new OffscreenCanvas(1, 1); let reader: Promise<Reader> | undefined, over = false;

  // getImageData returns independent snapshots. Reuse the same drawing surface
  // for the three visibility passes and reset its state before each render.
  const pen = canvas.getContext("2d", { alpha: false, willReadFrequently: true })!;
  const imageOps = new Set<number>(Object.keys(O).filter((name) => /^paint.*Image/.test(name)).map((name) => O[name]));
  async function draw(page: any, view: any, late: number, filter?: (i: number, L: any) => boolean): Promise<void> {
    const w = Math.max(1, Math.round(view.width)), h = Math.max(1, Math.round(view.height));
    if (canvas.width !== w || canvas.height !== h || !pen.reset) {
      canvas.width = w;
      canvas.height = h;
    } else pen.reset();
    const r = page.render({ canvas, viewport: view, background: "#fff", ...(filter ? { operationsFilter: filter } : {}) }); let t: any; const stop = new Promise<never>((_, no) => { t = setTimeout(() => { r.cancel(); no(new Error("slow")); }, Math.max(1, late - performance.now())); });
    try { await Promise.race([r.promise, stop]); } finally { clearTimeout(t); r.promise.catch(() => {}); }
  }
  const pixels = () => pen.getImageData(0, 0, canvas.width, canvas.height).data;

  async function read(n: number): Promise<PageRead> {
    const out = clean(), late = performance.now() + (how.slow || 12000); let page: any; try { page = await doc.getPage(n); } catch { out.left.push("broken"); return out; }
    try {
      const { items: raw } = await page.getTextContent({ includeMarkedContent: true });
      const own = raw.filter((i: any) => i.str !== undefined), count = own.reduce((k: number, i: any) => k + i.str.length, 0); if (!own.some((i: any) => i.str.trim())) {
        // A blank page needs no OCR. An image without a text layer can still contain words.
        const ops = await page.getOperatorList();
        if (ops.fnArray.some((op: number) => imageOps.has(op))) out.left.push("image");
        return out;
      }
      if (count > LETTERS) { out.left.push("big"); return out; }
      /* small print is drawn bigger, so that its letters have something to look at */
      const sizes = own.filter((i: any) => i.str.trim()).map((i: any) => Math.hypot(i.transform[2], i.transform[3])).sort((a: number, b: number) => a - b), flat = page.getViewport({ scale: 1 }), most = Math.sqrt(PIXELS / Math.max(1, flat.width * flat.height)), scale = Math.min(most, Math.max(1.5, Math.min(3, 12 / (sizes[Math.floor(sizes.length * 0.05)] || 12)))), view = page.getViewport({ scale });
      let L: any = null; await draw(page, view, late, (_i, list) => { L = list; return true; }); const w = canvas.width, h = canvas.height, font = (id: string) => { try { return page.commonObjs.get(id); } catch { return null; } };
      if (!L) { out.left.push("broken"); return out; } const X = trace(L, O, view.transform, [w, h, scale], font);
      if (X.images.some((id) => { const at = id.startsWith("g_") ? page.commonObjs : page.objs; try { return !at.has(id) || !at.get(id); } catch { return true; } })) { out.left.push("unsure"); return out; }
      layers(X); const A = pixels(), KEEP = new Set([O.dependency, O.save, O.restore, O.transform, O.beginText, O.setLineWidth, O.setCharSpacing, O.setWordSpacing, O.setHScale, O.setLeading, O.setFont, O.setTextRenderingMode, O.setTextRise, O.moveText, O.setLeadingMoveText, O.setTextMatrix, O.nextLine, O.paintFormXObjectBegin, O.paintFormXObjectEnd]);
      for (let k = 0; k < X.layers; k++) {
        const ops = new Map<number, number>(); for (const g of X.glyphs) if (g.layer === k && !g.cut) ops.set(g.op, g.way);
        await draw(page, view, late, (i) => !ops.has(i));
        const B = pixels();
        await draw(page, view, late, (i) => { if (i >= X.end || X.skip[i]) return false; const way = ops.get(i); if (way !== undefined) { pen.fillStyle = pen.strokeStyle = COLOR[way]; return true; } if (X.air[i]) { pen.fillStyle = pen.strokeStyle = "#0000"; return true; } return KEEP.has(L.fnArray[i]); });
        judge(X, k, { A, B, C: pixels(), w, h });
      }
      settle(X);
      /* Khmer is often named wrongly in a PDF: then the viewer reads it from the shapes of the letters, and so does this */
      // Only untagged ASCII with no embedded font can bypass the full-file
      // repair pass. Marked content may name very different text.
      const plain = raw.length === own.length && own.every((i: any) => !/[^\x20-\x7e]/.test(i.str) && (!i.str.trim() || font(i.fontName)?.missingFile));
      if (!plain && how.khmer) reader ||= how.khmer.reader(file);
      const R = (await reader) ?? null; if (R?.lacks) throw new PdfWait("What Khmer is read with isn't here"); let items = own; const fix = await R?.text(n, page); if (fix) { out.right = true; items = fix.items.filter((i: any) => i.str !== undefined); }
      const why = new Set<PdfWhy>(); if (X.lost) why.add("unsure"); put(out, pieces(X, items, view.transform, why, R)); spell(out, why); out.left = [...why]; return out;
    } catch (e: any) { if (e instanceof PdfWait) throw e; const bad = clean(); bad.left.push(e?.message === "slow" ? "slow" : "broken"); return bad; } finally { try { page.cleanup(); } catch { /* it still draws */ } }
  }
  return { pages: doc.numPages, page: (n) => (over ? Promise.reject(new PdfBroken("closed")) : read(n)), async rest() { try { await doc.cleanup(); } catch { /* a page is still drawn */ } }, async end() { over = true; canvas.width = canvas.height = 1; reader?.then((r) => r?.end(), () => {}); await task.destroy(); } };
}

/* ---------- letters that were drawn, and letters that were read ---------- */
/** Some letters in a row that can be seen. at: where they are in the viewer's text; along the line from a to z, at height y, as big as h; cut: something before them can't be seen. */
interface Piece { s: string; at: number; a: number; z: number; y: number; h: number; turn: number; cut: boolean }
const bare = (s: string) => { const out: string[] = []; for (const c of s.normalize("NFKD")) if (!GONE.test(c)) out.push(c); return out; };
function pieces(X: Trace, items: any[], view: number[], why: Set<PdfWhy>, R: Reader): (Piece | { space: number })[] {
  const out: (Piece | { space: number })[] = [], G = X.glyphs, all: string[] = [], of: number[] = [], first: number[] = []; G.forEach((g, i) => { first.push(all.length); for (const c of bare(g.u)) { all.push(c); of.push(i); } }); let from = 0, at = 0, cut = false;
  /* where the letters of an item begin: as they were written, and where it says it stands */
  const fits = (k: number, want: string[], x: number, y: number, size: number) => { for (let i = 0; i < want.length; i++) if (all[k + i] !== want[i]) return false; const g = G[of[k]]; return Math.hypot(g.tx - x, g.ty - y) < size * 0.6; };
  for (const item of items) {
    const s: string = item.str, t = item.transform, off = at; at += s.length; if (!s.trim()) { if (s) out.push({ space: off }); continue; }
    const X0 = view[0] * t[4] + view[2] * t[5] + view[4], Y0 = view[1] * t[4] + view[3] * t[5] + view[5], dx = view[0] * t[0] + view[2] * t[1], dy = view[1] * t[0] + view[3] * t[1], turn = Math.atan2(dy, dx), cos = Math.cos(turn), sin = Math.sin(turn), scale = Math.hypot(view[0], view[1]), h = Math.hypot(view[0] * t[2] + view[2] * t[3], view[1] * t[2] + view[3] * t[3]) || Math.hypot(dx, dy), along = (x: number, y: number) => x * cos + y * sin, y = -X0 * sin + Y0 * cos, a0 = along(X0, Y0);
    const chars: { c: string; i: number; n: number }[] = []; for (let i = 0; i < s.length;) { const c = String.fromCodePoint(s.codePointAt(i)!); chars.push({ c, i, n: c.length }); i += c.length; } const want: string[] = [], owner: number[] = []; chars.forEach((x, i) => { for (const c of bare(x.c)) { want.push(c); owner.push(i); } });
    let k = -1; if (want.length) { for (let j = from, end = Math.min(all.length - want.length, from + 600); j <= end; j++) if (all[j] === want[0] && fits(j, want, X0, Y0, h)) { k = j; break; } if (k < 0) for (let j = 0, end = Math.min(from, all.length - want.length + 1); j < end; j++) if (all[j] === want[0] && fits(j, want, X0, Y0, h)) { k = j; break; } }
    const add = (i: number, j: number, a: number, z: number) => { while (i < j && GONE.test(chars[i].c)) i++; while (j > i && GONE.test(chars[j - 1].c)) j--; if (i < j) { out.push({ s: s.slice(chars[i].i, chars[j - 1].i + chars[j - 1].n), at: off + chars[i].i, a, z, y, h, turn, cut }); cut = false; } };
    if (k >= 0) {
      from = k + want.length; const see: (Glyph | null)[] = chars.map(() => null), ok = chars.map((x) => !LOST.test(x.c)); want.forEach((_, i) => { const g = G[of[k + i]], x = owner[i]; see[x] ||= g; if (!g.seen) ok[x] = false; }); let all1 = true;
      for (let i = 0; i < chars.length; i++) if (!ok[i]) { all1 = false; const g = see[i]; why.add(!g || LOST.test(chars[i].c) ? "unsure" : g.odd ? "unsure" : "hidden"); }
      const span = item.width * scale; if (all1) { add(0, chars.length, a0, a0 + span); continue; } const room = (g: Glyph): [number, number] => { const q = along(g.tx, g.ty); return [q, q + Math.hypot(g.q.ax, g.q.ay)]; };
      for (let i = 0; i < chars.length;) { if (!ok[i]) { cut = true; i++; continue; } let j = i; while (j < chars.length && ok[j]) j++; const L = see.slice(i, j).filter(Boolean) as Glyph[]; if (L.length) add(i, j, Math.min(...L.map((g) => room(g)[0])), Math.max(...L.map((g) => room(g)[1]))); i = j; } continue;
    }
    /* letters in another order than they are drawn in: text from right to left, and Khmer that was put right. All that is drawn where it stands has to be seen. Latin letters and numbers have to be among what is drawn;
       the parts of a Khmer letter often have no name, or a wrong one, so there it has to be about as much */
    const wide = item.width * scale, L = G.filter((g) => { if (g.blank) return false; const u = along(g.tx, g.ty) - a0, mid = g.mark ? u : u + Math.hypot(g.q.ax, g.q.ay) / 2; return Math.abs(-g.tx * sin + g.ty * cos - y) < h * 0.5 && mid > -h * 0.05 && mid < wide + h * 0.05; }), solid = L.filter((g) => !g.mark), letters = new Map<string, number>(); for (const g of L) for (const c of bare(g.u)) letters.set(c, (letters.get(c) || 0) + 1);
    const known = !!R?.made && KHMER.test(s), other = want.filter((c) => { if (JOIN.test(c)) return false; const q = letters.get(c) || 0; letters.set(c, q - 1); return q <= 0; }).length, joined = want.filter((c) => JOIN.test(c)).length, parts = known ? L.length : L.filter((g) => JOIN.test(g.u) || LOST.test(g.u) || (R?.named && joined === want.length)).length;
    const match = solid.length > 0 && !LOST.test(s) && want.length <= L.length * 3 + 2 && (known || !other) && (!joined || (parts > 0 && joined <= parts * 3 + 2)); if (match && solid.every((g) => g.seen)) { add(0, chars.length, a0, a0 + wide); continue; }
    cut = true; why.add(match && solid.some((g) => !g.seen && !g.odd) ? "hidden" : KHMER.test(s) ? "khmer" : "unsure");
  }
  return out;
}

/* ---------- words into lines, and lines into blocks ---------- */
interface Line { a: number; z: number; y: number; h: number; parts: { s: string; at: number }[] }
interface Block { turn: number; lines: Line[]; a: number; z: number }
/** Puts pieces that go on from each other together. A wide gap, another size or direction, and something in between that can't be seen begin another block: nothing is found from one into the next. */
function put(out: PageRead, L: (Piece | { space: number })[]): void {
  const B: Block[] = []; let space = -1, last: Block | null = null;
  for (const p of L) {
    if ("space" in p) { space = p.space; continue; } const gapAt = space; space = -1; let to: Block | null = null, line: Line | null = null;
    const turned = (b: Block) => Math.abs(Math.atan2(Math.sin(b.turn - p.turn), Math.cos(b.turn - p.turn))) < 0.03, near: Block[] = [...(last ? [last] : []), ...B.slice(-14).reverse().filter((b) => b !== last)].filter(turned);
    if (!p.cut) { to = near.find((b) => { const l = b.lines[b.lines.length - 1], gap = p.a - l.z, size = Math.max(l.h, p.h); return Math.abs(p.y - l.y) < size * 0.5 && gap > -size * 0.6 && gap < size * 1.5; }) || null; if (to) line = to.lines[to.lines.length - 1]; }
    if (line) { const was = line.parts[line.parts.length - 1], gap = p.a - line.z; /* drawn twice to look bold */ if (was.s === p.s && Math.abs(p.a - p.z) > 0 && gap < -Math.abs(p.z - p.a) * 0.9) { continue; } if (!/\s$/.test(was.s) && !/^\s/.test(p.s) && (gapAt >= 0 || gap > Math.max(line.h, p.h) * 0.15)) line.parts.push({ s: " ", at: gapAt }); line.parts.push(p); line.z = Math.max(line.z, p.z); if (p.h > line.h) line.h = p.h; to!.a = Math.min(to!.a, p.a); to!.z = Math.max(to!.z, p.z); last = to; continue; }
    /* the same words again, a hair further: bold */
    if (near.some((b) => b.lines.slice(-2).some((l) => l.parts.length === 1 && l.parts[0].s === p.s && Math.abs(l.a - p.a) < p.h * 0.12 && Math.abs(l.y - p.y) < p.h * 0.12))) continue;
    let best = Infinity; if (!p.cut) for (const b of near) { const l = b.lines[b.lines.length - 1], down = p.y - l.y, size = Math.max(l.h, p.h), same = p.h / l.h; if (down > size * 0.5 && down <= size * 2.5 && same > 0.74 && same < 1.35 && Math.min(p.z, b.z) - Math.max(p.a, b.a) > Math.min(size * 0.5, (p.z - p.a) * 0.5) && down < best - 0.5) { best = down; to = b; } }
    const fresh: Line = { a: p.a, z: p.z, y: p.y, h: p.h, parts: [p] }; if (to) { to.lines.push(fresh); to.a = Math.min(to.a, p.a); to.z = Math.max(to.z, p.z); } else { to = { turn: p.turn, lines: [fresh], a: p.a, z: p.z }; B.push(to); } last = to;
  }
  B.forEach((b, i) => { if (i) out.text += END; b.lines.forEach((l, j) => { if (j) out.text += "\n"; for (const p of l.parts) { if (p.at >= 0) { const was = out.runs[out.runs.length - 1], here = out.text.length; if (was && was[0] + was[2] === here && was[1] + was[2] === p.at) was[2] += p.s.length; else out.runs.push([here, p.at, p.s.length]); } out.text += p.s; } }); });
}

/* signs that can't stand where they are: a foot with no letter under it, two vowels, a sign that begins a word */
const WRONG = /\u17d2(?![\u1780-\u17b3])|[\u17b6-\u17c5]{2}|(?:^|[\s\u001e])[\u17b6-\u17d3]/g;
/** Whether the Khmer of a page reads as Khmer. When too much of it can't be, none of it is kept: a search that finds half of it would say that the rest isn't there. */
function spell(out: PageRead, why: Set<PdfWhy>): void {
  const letters = out.text.match(/[\u1780-\u17b3]/g)?.length || 0; if (!letters) return; const wrong = out.text.match(WRONG)?.length || 0; if (wrong <= 2 + letters * 0.015) return; why.add("khmer");
  const keep: PageRead = { ...clean(), right: out.right }; let at = 0; for (const b of out.text.split(END)) { if (!KHMER.test(b)) { if (keep.text) keep.text += END; const to = keep.text.length; keep.text += b; for (const [a, v, n] of out.runs) if (a >= at && a < at + b.length) keep.runs.push([a - at + to, v, n]); } at += b.length + 1; } out.text = keep.text; out.runs = keep.runs;
}
