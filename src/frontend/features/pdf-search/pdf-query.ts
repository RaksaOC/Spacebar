/* Finds words in the PDFs that were read. First the phrase as it was typed, then pages that have every word of it somewhere. The index says which pages may have it, by three letters at a time; only those are
   opened, in the order they are shown in, and only as many as are needed. A page counts when its own words say so, never because of the index alone.
   A search has a limit of time. When that is over, it gives what it has, says that it isn't done (partial) and where to go on (cursor): no result is never said before every page that may have it was looked at. */
import { BOUNDARY, blockOf, every, spans, unpack, wanted, within, type PageText } from "./pdf-index.js";
import { excerpt, known, normal, places } from "./pdf-normalize.js";
import { pageAt, type Store, type View } from "./pdf-storage.js";
import type { PdfDoc, PdfLocation, PdfPart } from "@/view-models/pdf-search.ts";

/** allowed: what may be shown, in which version, and when it was changed. stopped: nobody wants it any more. ms and most: as long as it may take, and as many pages as it may open. */
export interface Look { allowed: Map<string, { v: number; updated: number }>; limit?: number; cursor?: string; stopped?: () => boolean; ms?: number; most?: number }
export interface Found { file: string; v: number; page: number; excerpt: string; start: number; length: number; marks: [number, number][]; tier: number; score: number; location: PdfLocation }
/** hurt: PDFs with a page that can't be read; lost: parts of the index that can't. Both have to be made again. */
export interface Answer { clears: number; /** Store.stamp() when it was looked up */ stamp: string; hits: Found[]; hasMore: boolean; cursor?: string; partial: boolean; /** how many of the PDFs that may be shown were read */ docs: number; partialDocs: number; hurt: string[]; lost: number[]; seen: { candidates: number; opened: number; matched: number } }

/** What the viewer adds to a place in text whose Khmer was put right (src/frontend/bundles/viewers/pdf.ts). */
export const RIGHT = 1e6;
/* as much as stays in memory of blocks, and of pages: in bytes each */
const KEEP = 1048576, PAGES = 4 * KEEP; /* of pages more: while someone types on, the same ones are looked at again */
/* three letters that are looked up at a time: a few say most of it, the others only matter where many pages are left */
const ROUNDS = [4, 8, 12];
class Shelf<T> { M = new Map<string, [T, number]>(); size = 0; most: number; constructor(most: number) { this.most = most; } get(k: string) { const x = this.M.get(k); if (x) { this.M.delete(k); this.M.set(k, x); } return x?.[0]; } put(k: string, v: T, n: number) { if (n > this.most / 2 || this.M.has(k)) return; this.M.set(k, [v, n]); this.size += n; for (const [q, x] of this.M) { if (this.size <= this.most) break; this.M.delete(q); this.size -= x[1]; } } clear() { this.M.clear(); this.size = 0; } }
class Again extends Error {}
/** The words of a question, each by itself. */
export const parts = (q: string): string[] => [...new Set(q.split(/\s+/).map(normal).filter(Boolean))];
const sum = (s: string) => window.WorkspaceSearch.sum(s);
type Spot = { d: PdfDoc; page: number; updated: number };
type At = [phase: number, updated: number, file: string, page: number, skip: number];

export function make(store: Store) {
  const blocks = new Shelf<Uint8Array>(KEEP), pages = new Shelf<PageText & { t: string }>(PAGES); let epoch = -1, had: { key: string; of: Map<number, number[]>; lost: number[] }[] = [];
  const clear = () => { blocks.clear(); pages.clear(); had = []; epoch = -1; };
  const fresh = async () => { const V = await store.view(); if (V.epoch !== epoch) { clear(); epoch = V.epoch; } return V; };
  /** Throws when something changed since V: then what couldn't be read isn't damaged, but somewhere else. */
  const same = async (V: View) => { if ((await fresh()).epoch !== V.epoch) throw new Again(); };

  /** The pages of each part that have all of these three letters. */
  async function narrow(V: View, key: string, L: number[], stop: () => void) {
    const was = had.find((x) => x.key === key); if (was) return was; const of = new Map<number, number[]>(), lost: number[] = []; let left: PdfPart[] = V.parts, from = 0;
    for (const n of ROUNDS) {
      const G = L.slice(from, from += n); if (!G.length || !left.length) break; const want = new Map<string, [number, number]>(), at = left.map((p) => G.map((g) => { const i = blockOf(p.dir, g); if (i >= 0 && !blocks.get(`${p.id}/${i}`)) want.set(`${p.id}/${i}`, [p.id, i]); return i; })), got = new Map<string, Uint8Array | null>();
      if (want.size) { const keys = [...want.keys()], B = await store.blocks([...want.values()]); stop(); keys.forEach((k, i) => { got.set(k, B[i]); }); }
      const next: PdfPart[] = []; for (const [i, p] of left.entries()) {
        try { const lists = at[i].map((b, k) => { if (b < 0) return []; const key = `${p.id}/${b}`, z = got.has(key) ? got.get(key) : blocks.get(key); if (!z || z.length !== p.sizes[b]) throw new RangeError("The index is damaged"); blocks.put(key, z, z.length + 64); return within(z, G[k]); }), all = every(of.has(p.id) ? [of.get(p.id)!, ...lists] : lists); of.set(p.id, all); if (all.length > 2) next.push(p); }
        catch { await same(V); of.delete(p.id); lost.push(p.id); }
      } left = next;
    }
    const out = { key, of, lost }; had = [out, ...had].slice(0, 4); return out;
  }
  /** Which pages those are, in the order they are shown in. */
  function line(V: View, of: Map<number, number[]>, allowed: Look["allowed"]): Spot[] {
    const out: Spot[] = []; for (const p of V.parts) for (const n of of.get(p.id) || []) { const [gen, page] = pageAt(p, n), d = V.docs.get(gen), a = d && allowed.get(d.file); if (d && a && a.v === d.v) out.push({ d, page, updated: a.updated }); }
    return out.sort((a, b) => b.updated - a.updated || (a.d.file < b.d.file ? -1 : a.d.file > b.d.file ? 1 : a.page - b.page));
  }
  async function read(V: View, L: Spot[], hurt: Set<string>, stop: () => void): Promise<((PageText & { t: string }) | null)[]> {
    const need = L.filter((s) => !pages.get(`${s.d.gen}/${s.page}`)), got = new Map<Spot, PageText & { t: string }>(); if (need.length) {
      const B = await store.pages(need.map((s) => [s.d.gen, s.page])); stop(); const R = await Promise.all(B.map((b) => (b ? unpack(b).catch(() => null) : null))); stop(); if (R.some((x) => !x)) await same(V);
      R.forEach((x, i) => { const s = need[i]; if (!x) { hurt.add(s.d.file); return; } const p = { ...x, t: normal(x.text) }; got.set(s, p); pages.put(`${s.d.gen}/${s.page}`, p, (p.text.length + p.t.length) * 2 + p.runs.length * 48); });
    } return L.map((s) => got.get(s) || pages.get(`${s.d.gen}/${s.page}`) || null);
  }

  /** What is on one page: for a phrase every place that isn't in the view of the one before it, for words the place where most of them are together. skip: as many places were shown already. */
  function show(s: Spot, p: PageText, W: string[], tier: number, skip: number): { hit: Found; next: number }[] {
    const P = places(p.text), all: [number, number][] = []; for (const w of W) for (let i = P.t.indexOf(w); i >= 0 && all.length < 4000; i = P.t.indexOf(w, i + w.length)) all.push([i, i + w.length]); all.sort((a, b) => a[0] - b[0] || b[1] - a[1]); const out: { hit: Found; next: number }[] = [];
    const one = (n: number) => {
      const [a, z] = all[n], from = P.from[a], to = P.to[z - 1], E = excerpt(p.text, from, to), X = places(E.t), marks: [number, number][] = []; for (const w of W) for (let i = X.t.indexOf(w); i >= 0; i = X.t.indexOf(w, i + w.length)) marks.push([X.from[i], X.to[i + w.length - 1] - X.from[i]]);
      marks.sort((x, y) => x[0] - y[0] || y[1] - x[1]); const M = marks.filter((m, i) => !i || m[0] >= marks[i - 1][0] + marks[i - 1][1]); if (!M.some((m) => m[0] === E.a)) M.push([E.a, E.b - E.a]), M.sort((x, y) => x[0] - y[0]); const after = Math.max(1, M.filter((m) => m[0] >= E.a).length), mine = tier === 4 ? [all[n]] : all.slice(n, n + after);
      const pieces = mine.flatMap(([x, y]) => spans(p.runs, P.from[x], P.to[y - 1])), words = mine.map(([x, y]) => p.text.slice(P.from[x], P.to[y - 1])).join("");
      return { next: n + after, hit: { file: s.d.file, v: s.d.v, page: s.page, excerpt: E.t, start: E.a, length: E.b - E.a, marks: M, tier, score: 8 - tier, location: { page: s.page, spans: pieces.map(([x, n1]) => [x + (p.right ? RIGHT : 0), n1] as [number, number]), sum: known(words) } } as Found };
    };
    if (tier === 4) { for (let n = skip; n < all.length;) { const x = one(n); out.push(x); n = x.next; } return out; }
    if (skip || !all.length) return []; let best = 0, most = 0; for (let n = 0, e = 0; n < all.length; n++) { if (e < n) e = n; while (e < all.length && all[e][1] - all[n][0] < 110) e++; const k = new Set(all.slice(n, e).map(([a, z]) => P.t.slice(a, z))).size; if (k > most) { most = k; best = n; } } return [{ ...one(best), next: 1 }];
  }

  async function once(q: string, o: Look, t: string): Promise<Answer> {
    const begun = performance.now(), limit = Math.max(1, Math.min(5000, o.limit || 20)), ms = o.ms ?? 90, most = o.most ?? 1000, stop = () => { if (o.stopped?.()) throw new DOMException("Stopped", "AbortError"); }; stop();
    const V = await fresh(); stop(); const W = parts(q), long = W.filter((w) => w.length > 2), /* whether the words by themselves are another question */ loose = long.length > 0 && !(W.length === 1 && W[0] === t), key = sum(t), hurt = new Set<string>(), lost = new Set<number>(), out: { f: Found; at: At }[] = [], seen = { candidates: 0, opened: 0, matched: 0 }; let from = place(o.cursor, key), cursor: At | null = null, partial = false;
    // Start with word boundaries, then spread the first probes across the
    // trigrams. Ordinary space trigrams occur on many pages and go last.
    const order = (L: number[]) => {
      const boundary: number[] = [], letters: number[] = [], spaces: number[] = [];
      for (const g of L) {
        if (g >= BOUNDARY) boundary.push(g);
        else if (Math.floor(g / 4294967296) === 32 || Math.floor(g / 65536) % 65536 === 32 || g % 65536 === 32) spaces.push(g);
        else letters.push(g);
      }
      return [...boundary, ...letters.filter((_, i) => i % 3 === 0), ...letters.filter((_, i) => i % 3 === 1), ...letters.filter((_, i) => i % 3 === 2), ...spaces];
    };
    search: for (const phase of [1, 2]) {
      if (from && from[0] > phase) continue; if (phase === 2 && !loose) break; if (from && from[0] < phase) from = null;
      const G = phase === 1 ? order(wanted(t)) : [...new Set(long.flatMap((w) => order(wanted(w, 8))).map((g, i) => [g, i % 8] as const).sort((a, b) => a[1] - b[1]).map((x) => x[0]))], C = await narrow(V, `${phase}:${t}`, G, stop); C.lost.forEach((x) => lost.add(x)); let L = line(V, C.of, o.allowed); seen.candidates += L.length;
      if (from) { const [, u, f, pg] = from; L = L.filter((s) => s.updated < u || (s.updated === u && (s.d.file > f || (s.d.file === f && s.page >= pg)))); }
      for (let i = 0, step = 16; i < L.length;) {
        const some = L.slice(i, i + Math.min(step, Math.max(1, most - seen.opened))), R = await read(V, some, hurt, stop); seen.opened += some.length; step = Math.min(64, step * 2);
        for (const [k, p] of R.entries()) {
          if (!p) continue; const s = some[k], phrase = p.t.includes(t); if (phase === 1 ? !phrase : phrase || !W.every((w) => p.t.includes(w))) continue; seen.matched++; let skip = from && from[2] === s.d.file && from[3] === s.page && from[1] === s.updated ? from[4] : 0;
          for (const x of show(s, p, phase === 1 ? [t] : W, phase === 1 ? 4 : 5, skip)) { out.push({ f: x.hit, at: [phase, s.updated, s.d.file, s.page, skip] }); skip = x.next; if (out.length > limit) { cursor = out[limit].at; break search; } }
        }
        i += some.length; const time = performance.now() - begun, more = i < L.length || (phase === 1 && loose); if (more && (seen.opened >= most || time > ms || (out.length > 0 && time > ms / 3))) { partial = true; cursor = i < L.length ? [phase, L[i].updated, L[i].d.file, L[i].page, 0] : [2, Infinity, "", 0, 0]; break search; } stop();
      }
    }
    /* something may have been taken away since */
    const now = await fresh(); stop(); const hits = out.slice(0, limit).map((x) => x.f).filter((h) => now === V || [...now.docs.values()].some((d) => d.file === h.file && d.v === h.v));
    let docs = 0, partialDocs = 0;
    for (const d of V.docs.values()) {
      if (o.allowed.get(d.file)?.v !== d.v) continue;
      docs++;
      if (d.state === "partial") partialDocs++;
    }
    return { clears: V.clears, stamp: `${V.clears}.${V.epoch}`, hits, hasMore: !!cursor, ...(cursor ? { cursor: btoa(unescape(encodeURIComponent(JSON.stringify([key, ...cursor])))) } : {}), partial, docs, partialDocs, hurt: [...hurt], lost: [...lost], seen };
  }
  /** Where to go on, or null when this isn't from this question. */
  function place(c: string | undefined, key: string): At | null { if (!c) return null; try { const [k, ...at] = JSON.parse(decodeURIComponent(escape(atob(c)))); if (k !== key || at.length !== 5) return null; if (at[1] === null) at[1] = Infinity; return typeof at[0] === "number" && typeof at[1] === "number" && typeof at[2] === "string" && typeof at[3] === "number" && typeof at[4] === "number" ? (at as At) : null; } catch { return null; } }

  return {
    async look(q: string, o: Look): Promise<Answer> { const t = normal(q); for (let n = 0; ; n++) try { return await once(q, o, t); } catch (e) { if (!(e instanceof Again) || n > 5) throw e; } },
    clear, /** how much is in memory, in bytes */ held: () => blocks.size + pages.size,
  };
}
export type Engine = ReturnType<typeof make>;
