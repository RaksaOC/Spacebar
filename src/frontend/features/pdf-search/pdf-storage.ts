/* Where the searchable copy of PDFs is kept: a database of its own in this browser, "hub-pdf-search". It can always be made again from the files, so whenever something is wrong with it, that part is thrown
   away; the files themselves are in another database, which this one never touches.
     meta    whose it is, how much room it may take, and a number that goes up with every change (epoch)
     docs    one row for each PDF that was read, or why it couldn't be. Only what has a row here is found
     jobs    PDFs that wait, and how far one is
     pages   [gen, page]: the words of a page, each page by itself (pdf-index.ts, pack)
     parts   which pages are in a part of the index, and the first letters of its blocks
     grams   [part, n]: a block of three letters and their pages
   gen is a number for one reading of one PDF. Its pages are written under it while it goes on, and count only when the row in docs has that number, which is one write. What no row in docs or jobs has is swept up.
   Every write looks first whether it still may: whether this is still the same person's, and whether the job is still the one that was begun. Both are in the same transaction, so nothing can come in between. */
import type { PdfDoc, PdfJob, PdfPart, PdfUsage } from "@/view-models/pdf-search.ts";
import { PART, build, merge, type Grams } from "./pdf-index.js";

export const NAME = "hub-pdf-search", SCHEMA = 2, BUDGET = 25 * 1048576;
/** The version of the code that reads PDFs (pdf-extract.ts). One that was read by another one is read again. */
export const MADE = 3;
const STORES = ["meta", "docs", "jobs", "pages", "parts", "grams"];
/* what the browser adds to each record: it was measured in Chrome 159, where a record takes a good part of a page of its database more than what is in it (tests/bench-pdf-search.mts compares the sum with what the browser says) */
const ROW = 600, PAGE = 800, BLOCK = 640;
/** There is no room: over the limit, or on the device. */
export class PdfFull extends Error { override name = "PdfFull"; }
/** There is no database here, or not one that can be used now. */
export class PdfNoStore extends Error { override name = "PdfNoStore"; }
export interface Env { indexedDB: IDBFactory | undefined; IDBKeyRange: typeof IDBKeyRange; /** how long to wait for a tab that keeps an old version open, ms */ patience?: number }
export interface Want { file: string; v: number; /** what goes before the others: more is earlier */ first?: number; /** also when it was read already */ again?: boolean; /** someone asked for this one: it may be bigger */ asked?: boolean }
export interface StagedPage { page: number; data: Uint8Array<ArrayBuffer>; grams: Grams }
/** pages: what was read since the last time; at: the page to go on with; of: how many there are. */
export interface Stage { pages: StagedPage[]; at: number; of: number; read: number; left: PdfDoc["left"] }
export interface View { epoch: number; clears: number; docs: Map<number, PdfDoc>; parts: PdfPart[] }

const got = <T>(r: IDBRequest<T>) => new Promise<T>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
/* a record that can't be read is undefined and hurts nothing else */
const maybe = <T>(r: IDBRequest<T>) => new Promise<T | undefined>((ok) => { r.onsuccess = () => ok(r.result); r.onerror = (e) => { e.preventDefault(); e.stopPropagation(); ok(undefined); }; });
/** The PDF and the page that page n of a part is. */
export function pageAt(p: PdfPart, n: number): [number, number] { for (const [gen, first, count] of p.refs) { if (n < count) return [gen, first + n]; n -= count; } return [0, 0]; }

export function open(env: Env) {
  let dbp: Promise<IDBDatabase> | null = null, who = "", may = false, seen: View | null = null; const ears: (() => void)[] = [], R = env.IDBKeyRange;
  function shut() { const was = dbp; dbp = null; seen = null; if (was) was.then((d) => d.close(), () => {}); }
  function connect(make: boolean): Promise<IDBDatabase> {
    return new Promise((ok, no) => {
      if (!env.indexedDB) return no(new PdfNoStore("No database")); let over = false; const end = (e: unknown) => { over = true; clearTimeout(t); no(new PdfNoStore(e instanceof Error ? e.name : String(e))); }, t = setTimeout(() => end("blocked"), env.patience ?? 8000); let r: IDBOpenDBRequest; try { r = env.indexedDB.open(NAME, SCHEMA); } catch (e) { return end(e); }
      r.onupgradeneeded = (e) => { if (!e.oldVersion && !make) { r.transaction!.abort(); return; } const d = r.result; for (const n of [...d.objectStoreNames]) d.deleteObjectStore(n); d.createObjectStore("meta", { keyPath: "k" }); d.createObjectStore("docs", { keyPath: "file" }); d.createObjectStore("jobs", { keyPath: "file" }); d.createObjectStore("pages"); d.createObjectStore("parts", { keyPath: "id", autoIncrement: true }); d.createObjectStore("grams"); };
      r.onerror = (e) => { e.preventDefault?.(); if (!over) end(r.error); };
      r.onsuccess = () => { clearTimeout(t); const d = r.result; if (over) { d.close(); return; } d.onversionchange = d.onclose = () => { d.close(); dbp = null; seen = null; may = false; ears.forEach((f) => f()); }; ok(d); };
    });
  }
  const db = (make = false) => { if (!may) return Promise.reject(new PdfNoStore("closed")); return dbp ||= connect(make).catch((e) => { dbp = null; throw e; }); };
  /* one transaction. What fn does in it either all happens or none of it */
  async function tx<T>(names: string[], mode: IDBTransactionMode, fn: (s: (n: string) => IDBObjectStore) => Promise<T>, make = false): Promise<T> {
    const d = await db(make); let t: IDBTransaction; try { t = d.transaction(names, mode); } catch { shut(); throw new PdfNoStore("closed"); }
    const end = new Promise<void>((ok, no) => { t.oncomplete = () => ok(); t.onabort = () => no(t.error || new Error("stopped")); }); end.catch(() => {});
    try { const out = await fn((n) => t.objectStore(n)); await end; return out; } catch (e) { try { t.abort(); } catch { /* it is over */ } if (/Quota/.test((e as Error)?.name) || /Quota/.test(t.error?.name || "")) throw new PdfFull("No room on this device"); throw e; }
  }
  const value = async (s: IDBObjectStore, k: string) => (await got(s.get(k)))?.v;
  const all = async <T>(s: IDBObjectStore): Promise<T[]> => { const L = await maybe(s.getAll()); if (L) return L; const out: T[] = []; for (const k of await got(s.getAllKeys())) { const x = await maybe(s.get(k)); if (x) out.push(x); } return out; };
  const changed = async (m: IDBObjectStore) => { m.put({ k: "epoch", v: ((await value(m, "epoch")) || 0) + 1 }); };
  const cleared = async (m: IDBObjectStore) => { m.put({ k: "clears", v: ((await value(m, "clears")) || 0) + 1 }); };
  const ours = async (m: IDBObjectStore) => (await value(m, "who")) === who;
  /** a write for a job: only when it is still the one that waits here */
  const still = async (s: (n: string) => IDBObjectStore, j: PdfJob) => { const now = (await ours(s("meta"))) && (await maybe<PdfJob>(s("jobs").get(j.file))); return now && now.gen === j.gen ? now : null; };
  /* pages are counted with the part that has their letters, and not with their PDF: so they count until they are really gone, also when the PDF isn't there any more */
  const weight = (docs: PdfDoc[], jobs: PdfJob[], parts: PdfPart[]) => (docs.length + jobs.length) * ROW + parts.reduce((n, p) => n + p.bytes + p.refs.reduce((k, r) => k + r[3], 0), 0);
  const newGen = async (m: IDBObjectStore) => { const g = Math.max(((await value(m, "gen")) || 0) + 1, Date.now()); m.put({ k: "gen", v: g }); return g; }; /* also after the database was deleted no number comes twice */
  const cutOff = (d: PdfDoc) => d.gen && d.made !== MADE;
  function put(s: (n: string) => IDBObjectStore, refs: PdfPart["refs"], seg: { dir: Float64Array; blocks: Uint8Array<ArrayBuffer>[] }) { const sizes = seg.blocks.map((b) => b.length), row = { refs, n: refs.reduce((n, r) => n + r[2], 0), dir: seg.dir, sizes, bytes: sizes.reduce((n, x) => n + x + BLOCK, ROW + seg.dir.byteLength) }; return got(s("parts").add(row)).then((id) => { seg.blocks.forEach((b, i) => s("grams").put(b, [id as number, i])); return id as number; }); }
  const range = (a: number) => R.bound([a], [a, []]);
  const blocksOf = (s: IDBObjectStore, p: PdfPart) => maybe<Uint8Array[]>(s.getAll(range(p.id))).then((L) => (L && L.length === p.sizes.length && L.every((b, i) => b.length === p.sizes[i]) ? L : null));
  /* parts put together or cut: read and worked out first, written only when they are still the same */
  async function remake(from: { part: PdfPart; keep: (gen: number) => boolean }[]): Promise<boolean | number> {
    const B = await tx(["grams"], "readonly", async (s) => Promise.all(from.map((x) => blocksOf(s("grams"), x.part)))), bad = B.findIndex((b) => !b); if (bad >= 0) return from[bad].part.id;
    const refs: PdfPart["refs"] = []; let to = 0; const L = from.map((x, i) => { const moves: [number, number, number][] = []; let at = 0; for (const r of x.part.refs) { if (x.keep(r[0])) { moves.push([at, to, r[2]]); refs.push(r); to += r[2]; } at += r[2]; } return { blocks: B[i]!, move: (p: number) => { const m = moves.find((y) => p >= y[0] && p < y[0] + y[2]); return m ? p - m[0] + m[1] : -1; } }; }); let seg; try { seg = merge(L); } catch { return from[0].part.id; }
    /* pages of one PDF that follow each other are one piece */
    const one: PdfPart["refs"] = []; for (const r of refs) { const was = one[one.length - 1]; if (was && was[0] === r[0] && was[1] + was[2] === r[1]) { was[2] += r[2]; was[3] += r[3]; } else one.push([...r]); }
    return tx(["meta", "parts", "grams"], "readwrite", async (s) => { if (!(await ours(s("meta")))) return false; for (const x of from) if ((await got(s("parts").getKey(x.part.id))) === undefined) return false; for (const x of from) { s("parts").delete(x.part.id); s("grams").delete(range(x.part.id)); } if (one.length) await put(s, one, seg); await changed(s("meta")); return true; });
  }

  const B = {
    /** Opens it for this person. What is there of someone else goes. */
    async claim(person: string) { who = person; may = true; seen = null; const go = () => tx(STORES, "readwrite", async (s) => { const m = s("meta"); if ((await value(m, "who")) === person) return; const gen = await value(m, "gen"); for (const n of STORES) s(n).clear(); m.put({ k: "who", v: person }); m.put({ k: "gen", v: gen || 0 }); await changed(m); }, true);
      try { await go(); } catch (e) { if (e instanceof PdfNoStore || e instanceof PdfFull) throw e; /* it opens, but can't be read: begin again */ await B.drop(); may = true; await go().catch((x) => { throw new PdfNoStore(x?.name); }); } },
    /** Opens what is there, as this person. Nothing is made, and nothing changed, when it isn't theirs. */
    async join(person: string) { who = person; may = true; seen = null; if (!(await tx(["meta"], "readonly", async (s) => ours(s("meta"))))) { shut(); may = false; throw new PdfNoStore("someone else's"); } },
    /** fn when it was deleted or is needed in another version: another tab signed out, or is newer. */
    gone(fn: () => void) { ears.push(fn); },
    close() { shut(); may = false; },
    /** Deletes all of it. */
    drop(): Promise<void> { shut(); may = false; return new Promise((ok) => { if (!env.indexedDB) return ok(); const t = setTimeout(ok, env.patience ?? 8000), r = env.indexedDB.deleteDatabase(NAME); r.onsuccess = r.onerror = () => { clearTimeout(t); ok(); }; }); },

    documents: () => tx(["docs"], "readonly", async (s) => all<PdfDoc>(s("docs"))),
    /** Clearing the index doesn't change the original file version. This revision
        also works across tabs before their notifications arrive. */
    clears: () => tx(["meta"], "readonly", async (s) => {
      const m = s("meta");
      if (!(await ours(m))) throw new PdfNoStore("someone else's");
      return (await value(m, "clears")) || 0;
    }),
    /** Another one whenever a search may find something else than before: not with each page that is read, only once a PDF can be found, or can't be any more. */
    stamp: () => tx(["meta"], "readonly", async (s) => { const m = s("meta"); return (await ours(m)) ? `${(await value(m, "clears")) || 0}.${(await value(m, "epoch")) || 0}` : ""; }),
    /** What waits, in the order it is read. */
    jobs: () => tx(["jobs"], "readonly", async (s) => (await all<PdfJob>(s("jobs"))).sort((a, b) => b.first - a.first || a.t - b.t || a.gen - b.gen)),
    /** Puts PDFs in the line: how many of them have to be read. */
    queue: (L: Want[]) => tx(["meta", "docs", "jobs"], "readwrite", async (s) => {
      if (!(await ours(s("meta")))) return 0; let n = 0; for (const w of L) {
        const first = w.first || 0, d = await maybe<PdfDoc>(s("docs").get(w.file)), j = await maybe<PdfJob>(s("jobs").get(w.file)); if ((d && d.v > w.v) || (j && j.v > w.v)) continue;
        if (j && j.v === w.v && j.made === MADE) { if (first > j.first || (w.asked && !j.asked)) s("jobs").put({ ...j, first: Math.max(first, j.first), asked: j.asked || !!w.asked }); n++; continue; } if (d && d.v === w.v && d.made === MADE && !w.again) continue;
        if (d && d.v !== w.v) s("docs").delete(w.file); const gen = await newGen(s("meta")); s("jobs").put({ file: w.file, v: w.v, gen, made: MADE, first, asked: !!(w.asked || j?.asked), t: Date.now(), at: 1, pages: 0, read: 0, left: {}, bytes: 0, tries: 0 } satisfies PdfJob); n++;
      } await changed(s("meta")); return n;
    }),
    /** Saves some pages of a job. They aren't found yet. false: the job isn't wanted any more. */
    stage: (j: PdfJob, x: Stage) => { const seg = x.pages.length ? build(x.pages.map((p, i) => ({ at: i, grams: p.grams }))) : null; return tx(["meta", "docs", "jobs", "pages", "parts", "grams"], "readwrite", async (s) => {
      const now = await still(s, j); if (!now || (x.pages.length && x.pages[0].page !== now.at)) return false; /* someone else went on with it */ const bytes = x.pages.reduce((n, p) => n + p.data.length + PAGE, 0), index = seg ? seg.blocks.reduce((n, b) => n + b.length + BLOCK, ROW + seg.dir.byteLength) : 0, budget = (await value(s("meta"), "budget")) ?? BUDGET;
      if (weight(await all(s("docs")), await all(s("jobs")), await all(s("parts"))) + bytes + index > budget) throw new PdfFull("The limit is reached");
      if (seg) { for (const p of x.pages) s("pages").put(p.data, [j.gen, p.page]); await put(s, [[j.gen, x.pages[0].page, x.pages.length, bytes]], seg); } s("jobs").put({ ...now, at: x.at, pages: x.of, read: x.read, left: x.left, bytes: now.bytes + bytes, tries: 0 } satisfies PdfJob); return true;
    }); },
    /** All of it was read: from now on it is found. false: it isn't wanted any more. */
    publish: (j: PdfJob, o: { state: "indexed" | "partial" }) => tx(["meta", "docs", "jobs"], "readwrite", async (s) => { const now = await still(s, j); if (!now) return false; s("docs").put({ file: j.file, v: j.v, gen: j.gen, made: j.made, state: o.state, pages: now.pages, read: now.read, left: now.left, bytes: now.bytes, tries: 0, t: Date.now() } satisfies PdfDoc); s("jobs").delete(j.file); await changed(s("meta")); return true; }),
    /** It ended in another way. What was there of the same version before stays. */
    finish: (j: PdfJob, o: Pick<PdfDoc, "state"> & Partial<PdfDoc>) => tx(["meta", "docs", "jobs"], "readwrite", async (s) => { const now = await still(s, j); if (!now) return false; const had = await maybe<PdfDoc>(s("docs").get(j.file)); s("jobs").delete(j.file); if (!had || !had.gen || had.v !== j.v) s("docs").put({ file: j.file, v: j.v, gen: 0, made: j.made, pages: now.pages, read: now.read, left: now.left, bytes: 0, tries: now.tries, t: Date.now(), ...o } satisfies PdfDoc); await changed(s("meta")); return true; }),
    /** Count worker failures at this checkpoint. Saving pages resets the count. */
    tried: (j: PdfJob) => tx(["meta", "jobs"], "readwrite", async (s) => { const now = await still(s, j); if (!now) return -1; s("jobs").put({ ...now, tries: now.tries + 1 }); return now.tries + 1; }),
    /** These aren't found from now on, and don't wait any more. */
    forget: (files: string[], explicit = false) => tx(["meta", "docs", "jobs"], "readwrite", async (s) => { if (!files.length || !(await ours(s("meta")))) return; for (const f of files) { s("docs").delete(f); s("jobs").delete(f); } if (explicit) await cleared(s("meta")); await changed(s("meta")); }),
    /** Takes them out as well, and keeps a note: they aren't read by themselves again. */
    mark: (L: { file: string; v: number }[], state: PdfDoc["state"]) => tx(["meta", "docs", "jobs"], "readwrite", async (s) => { if (!L.length || !(await ours(s("meta")))) return; for (const { file, v } of L) { s("jobs").delete(file); s("docs").put({ file, v, gen: 0, made: MADE, state, pages: 0, read: 0, left: {}, bytes: 0, tries: 0, t: Date.now() } satisfies PdfDoc); } if (state === "not-indexed") await cleared(s("meta")); await changed(s("meta")); }),
    /** How much room a PDF would need. */
    needs: (file: string, need: number) => tx(["meta", "docs"], "readwrite", async (s) => { const d = (await ours(s("meta"))) && (await maybe<PdfDoc>(s("docs").get(file))); if (d) s("docs").put({ ...d, need }); }),
    /** Takes PDFs out of the line and leaves a word why. */
    halt: (files: string[], state: PdfDoc["state"]) => tx(["meta", "docs", "jobs"], "readwrite", async (s) => { if (!(await ours(s("meta")))) return; for (const f of files) { const j = await maybe<PdfJob>(s("jobs").get(f)), d = await maybe<PdfDoc>(s("docs").get(f)); s("jobs").delete(f); if (j && !(d && d.gen)) s("docs").put({ file: f, v: j.v, gen: 0, made: MADE, state, pages: j.pages, read: 0, left: {}, bytes: 0, tries: j.tries, t: Date.now() } satisfies PdfDoc); } await changed(s("meta")); }),
    /** Everything goes but whose it is and how much room it may take. */
    clear: () => tx(STORES, "readwrite", async (s) => { if (!(await ours(s("meta")))) return; for (const n of STORES) if (n !== "meta") s(n).clear(); await cleared(s("meta")); await changed(s("meta")); }),

    /** Throws away what nobody has any more: pages of PDFs that were taken away, of jobs that were stopped, and their letters in the parts. Comes back with the PDFs that have to be read again because something of them was lost. */
    async sweep(): Promise<PdfDoc[]> {
      const X = await tx(["docs", "jobs", "parts"], "readonly", async (s) => ({ docs: await all<PdfDoc>(s("docs")), keys: (await got(s("docs").getAllKeys())) as string[], jobs: await all<PdfJob>(s("jobs")), jobKeys: (await got(s("jobs").getAllKeys())) as string[], parts: await all<PdfPart>(s("parts")), partKeys: (await got(s("parts").getAllKeys())) as number[] }));
      const have = new Map<number, number>(); for (const p of X.parts) for (const r of p.refs) have.set(r[0], (have.get(r[0]) || 0) + r[2]); const lost = X.docs.filter((d) => d.gen && (cutOff(d) || (have.get(d.gen) || 0) !== d.pages)), broken = X.jobs.filter((j) => j.made !== MADE || (have.get(j.gen) || 0) !== j.at - 1);
      const bad = X.keys.filter((k) => !X.docs.some((d) => d.file === k)), badJobs = X.jobKeys.filter((k) => !X.jobs.some((j) => j.file === k)), badParts = X.partKeys.filter((k) => !X.parts.some((p) => p.id === k));
      if (lost.length || broken.length || bad.length || badJobs.length || badParts.length) await tx(["meta", "docs", "jobs", "parts", "grams"], "readwrite", async (s) => { if (!(await ours(s("meta")))) return; for (const d of lost) if ((await maybe<PdfDoc>(s("docs").get(d.file)))?.gen === d.gen) s("docs").delete(d.file); for (const k of bad) s("docs").delete(k); for (const k of badJobs) s("jobs").delete(k); for (const k of badParts) { s("parts").delete(k); s("grams").delete(range(k)); } for (const j of broken) { const now = await maybe<PdfJob>(s("jobs").get(j.file)); if (now && now.gen === j.gen && now.at === j.at) s("jobs").put({ ...j, made: MADE, gen: await newGen(s("meta")), at: 1, pages: 0, read: 0, left: {}, bytes: 0, tries: 0 }); } await changed(s("meta")); });
      const live = new Set([...X.docs.filter((d) => !lost.includes(d)).map((d) => d.gen), ...X.jobs.filter((j) => !broken.includes(j)).map((j) => j.gen)]);
      /* a number that nobody has never comes back, so what is found here to be nobody's still is when it goes. One that was given since isn't in the list yet: those are newer than all that was seen */
      const top = Math.max(0, ...live, ...have.keys());
      await tx(["meta", "pages"], "readwrite", async (s) => { if (!(await ours(s("meta")))) return; for (let k = await got(s("pages").getKey(R.lowerBound([0]))) as [number, number] | undefined; k && k[0] <= top; k = await got(s("pages").getKey(R.lowerBound([k[0], []]))) as [number, number] | undefined) if (!live.has(k[0])) s("pages").delete(range(k[0])); });
      for (const p of X.parts) if (p.refs.some((r) => r[0] <= top && !live.has(r[0]))) { const r = await remake([{ part: p, keep: (g) => live.has(g) || g > top }]); if (typeof r === "number") lost.push(...(await B.lose(r))); }
      await tx(["meta", "parts", "grams"], "readwrite", async (s) => { if (!(await ours(s("meta")))) return; const ids = new Set((await got(s("parts").getAllKeys())) as number[]); for (let k = await got(s("grams").getKey(R.lowerBound([0]))) as [number, number] | undefined; k; k = await got(s("grams").getKey(R.lowerBound([k[0], []]))) as [number, number] | undefined) if (!ids.has(k[0])) s("grams").delete(range(k[0])); });
      return lost;
    },
    /** Puts small parts together, so that a search has few of them to look in. */
    async tidy(): Promise<PdfDoc[]> {
      const { parts, jobs } = await tx(["parts", "jobs"], "readonly", async (s) => ({ parts: await all<PdfPart>(s("parts")), jobs: new Set((await all<PdfJob>(s("jobs"))).map((j) => j.gen)) })), small = parts.filter((p) => p.n < PART && !p.refs.some((r) => jobs.has(r[0]))).sort((a, b) => b.n - a.n), bins: { n: number; L: PdfPart[] }[] = []; for (const p of small) { const b = bins.find((x) => x.n + p.n <= PART); if (b) { b.n += p.n; b.L.push(p); } else bins.push({ n: p.n, L: [p] }); }
      const lost: PdfDoc[] = []; for (const b of bins) if (b.L.length > 1) { b.L.sort((x, y) => x.refs[0][0] - y.refs[0][0] || x.refs[0][1] - y.refs[0][1]); const r = await remake(b.L.map((part) => ({ part, keep: () => true }))); if (typeof r === "number") lost.push(...(await B.lose(r))); } return lost;
    },
    /** A part that can't be read: its PDFs aren't there any more, and have to be read again. */
    lose: (id: number) => tx(["meta", "docs", "jobs", "parts", "grams"], "readwrite", async (s) => { if (!(await ours(s("meta")))) return []; const p = await maybe<PdfPart>(s("parts").get(id)), gens = new Set((p?.refs || []).map((r) => r[0])), docs = (await all<PdfDoc>(s("docs"))).filter((d) => gens.has(d.gen)); for (const d of docs) s("docs").delete(d.file); for (const j of (await all<PdfJob>(s("jobs"))).filter((x) => gens.has(x.gen))) s("jobs").put({ ...j, gen: await newGen(s("meta")), at: 1, read: 0, left: {}, bytes: 0 }); s("parts").delete(id); s("grams").delete(range(id)); await changed(s("meta")); return docs; }),
    mend: async (id: number) => (await B.lose(id)).map((d) => d.file),

    async usage(): Promise<PdfUsage> { return tx(["meta", "docs", "jobs", "parts"], "readonly", async (s) => { const docs = await all<PdfDoc>(s("docs")), jobs = await all<PdfJob>(s("jobs")), parts = await all<PdfPart>(s("parts")); return { bytes: weight(docs, jobs, parts), budget: (await value(s("meta"), "budget")) ?? BUDGET, pages: docs.reduce((n, d) => n + (d.gen ? d.pages : 0), 0), documents: docs.filter((d) => d.gen).length, parts: parts.length, device: null }; }); },
    setBudget: (v: number) => tx(["meta"], "readwrite", async (s) => { if (await ours(s("meta"))) s("meta").put({ k: "budget", v }); }),

    /** What can be found now. It is read again only when something changed. */
    async view(): Promise<View> { return tx(["meta", "docs", "parts"], "readonly", async (s) => { const m = s("meta"); if (!(await ours(m))) throw new PdfNoStore("someone else's"); const epoch = (await value(m, "epoch")) || 0; if (seen && seen.epoch === epoch) return seen; const docs = new Map((await all<PdfDoc>(s("docs"))).filter((d) => d.gen && !cutOff(d)).map((d) => [d.gen, d])), parts = (await all<PdfPart>(s("parts"))).filter((p) => p.refs.some((r) => docs.has(r[0]))); return (seen = { epoch, docs, parts, clears: (await value(m, "clears")) || 0 }); }); },
    /** Blocks of parts, or null for one that isn't there any more or can't be read. */
    blocks: (L: [number, number][]) => tx(["grams"], "readonly", async (s) => Promise.all(L.map((k) => maybe<Uint8Array>(s("grams").get(k)).then((b) => b || null)))),
    pages: (L: [number, number][]) => tx(["pages"], "readonly", async (s) => Promise.all(L.map((k) => maybe<Uint8Array>(s("pages").get(k)).then((b) => b || null)))),
  };
  return B;
}
export type Store = ReturnType<typeof open>;
