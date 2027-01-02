/* Which PDFs are read for the search, when, and what happens to what was read when a PDF changes, goes or comes back, or someone else signs in. It knows files by their id, never by what is in them.
     who may be found   is decided at the moment of each search, from the list of files (HubFiles.shelf), and what was found is compared with the files as they are then: a PDF that is in the trash, was changed, is newer in the account or belongs to someone else
                        isn't found from that moment on, whatever the searchable copy still has of it
     who reads          one tab, the one that has the lock. It goes through the line (pdf-storage.ts, jobs) with one worker, one PDF at a time, and looks at the file again before and after
     what stays         is swept up by the same tab: pages of versions that aren't there any more, of jobs that were stopped, of PDFs that were deleted
   Everything from outside comes in as World, so that the tests can have several tabs and people at once. pdf-search.ts makes the real one. Nothing here asks the network. */
import type { FileState, LocalFile } from "@/models/file.ts";
import type { Folder } from "@/models/note.ts";
import type { PdfCoverage, PdfDoc, PdfFlag, PdfHit, PdfJob, PdfOrder, PdfReply, PdfSearchOptions, PdfSearchResponse, PdfState, PdfStatus, PdfUsage } from "@/view-models/pdf-search.ts";
import { need } from "./pdf-normalize.js";
import type { Answer } from "./pdf-query.ts";
import { MADE, PdfNoStore, type Store, type Want } from "./pdf-storage.js";

export interface Helper { postMessage: (m: PdfOrder) => void; terminate: () => void; onmessage: ((e: MessageEvent<PdfReply>) => void) | null; onerror: ((e: ErrorEvent) => void) | null }
type Note = { t: "poke" | "on" | "off" | "clear" | "removed" } | { t: "now"; now: PdfCoverage["now"]; full: boolean; cannot: boolean };
export interface World {
  files: { who: () => string; shelf: (ids?: string[]) => Promise<LocalFile[] | null>; peek: (id: string) => Promise<LocalFile>; heard: (fn: (id: string) => void) => () => void };
  store: () => Store; worker: () => Helper; flag: { get: () => PdfFlag | null; set: (f: PdfFlag | null) => void };
  /** fn is run when no other tab has the lock, and the lock is free again when it ends. */
  lock: (fn: () => Promise<void>, failed: () => void) => void; channel: { post: (x: Note) => void; on: (fn: (x: Note) => void) => void };
  folders: () => Pick<Folder, "id" | "parent" | "p">[]; /** a time to wait, which tests make short */ ms: (n: number) => number; now: () => number; online: () => boolean; estimate: () => Promise<{ usage: number; quota: number } | null>;
}

const MB = 1048576;
/** What is read by itself, and what when someone asks for it. */
export const AUTO = { size: 20 * MB, pages: 300 }, ASKED = { size: 50 * MB, pages: 2000 };
/** As often as a page that brings the worker down is tried. */
const TRIES = 3;
/* room that the device has to have left for other things */
const SPARE = 50 * MB;
const isPdf = (f: LocalFile) => /\.pdf$/i.test(f.name || "") || f.type === "application/pdf", cut = () => new DOMException("Stopped", "AbortError");

export function make(W: World) {
  let store: Store | null = null, joining: Promise<Store> | null = null, over = false, inside = false, awake = false, wake = () => {}, all = true, care = true, tidy = false, full = false, cannot = false, now: PdfCoverage["now"] = null, helper: Helper | null = null, rest: any = 0;
  let current: { job: PdfJob; end: (r: PdfReply | { say: "stopped" }) => void } | null = null; const dirty = new Set<string>(), later = new Set<string>(), eased = new Set<number>(), ears = new Set<(event?: "clear") => void>();
  /* ---------- whose it is ---------- */
  /** The switch, when it is on and belongs to who is here now. */
  const mine = () => { const f = W.flag.get(); return f && f.who === W.files.who() ? f : null; };
  const tell = (event?: "clear") => { for (const f of [...ears]) try { f(event); } catch (e) { console.error(e); } };
  const poke = () => { awake = true; wake(); }, call = (t: "poke" | "on" | "off" | "clear" | "removed") => { W.channel.post({ t }); tell(t === "clear" || t === "removed" ? "clear" : undefined); };
  function away() { current?.end({ say: "stopped" }); helper?.terminate(); helper = null; now = null; }
  function shut() { clearTimeout(rest); away(); invalidateSearch(); store?.close(); store = joining = null; kept = null; }
  /** The switch is someone else's: their copy goes, and it is off. */
  async function purge() { shut(); W.flag.set(null); await W.store().drop(); call("off"); }
  async function base(): Promise<Store | null> {
    const f = mine(); if (!f || over) return null; if (store) return store;
    joining ||= (async () => { const s = W.store(); s.gone(() => { if (store === s) { store = joining = null; away(); hush(); tell(); } }); await s.claim(f.who); return s; })();
    const was = joining; try { const s = await was; if (joining !== was && store !== s) { s.close(); return store; } if (mine()?.who !== f.who) { joining = null; await s.drop(); return null; } return (store = s); } catch (e) { if (joining === was) joining = null; throw e; }
  }

  /* ---------- the files ---------- */
  /** The project a folder is in: the folder above it that is one. */
  const project = (F: Map<string, Pick<Folder, "id" | "parent" | "p">>, id = "") => { for (let n = 0; id && n < 50; n++) { const f = F.get(id); if (!f) return ""; if (f.p) return id; id = f.parent; } return ""; };
  const pdfs = async (ids?: string[]) => (await W.files.shelf(ids))?.filter(isPdf) || null;
  /** More than is read even when someone asks for it. */
  const never = (d: PdfDoc, m: LocalFile) => d.state === "too-large" && ((m.size || 0) > ASKED.size || d.pages > ASKED.pages);
  /** Compares what was read with the files as they are now. */
  async function compare(s: Store, f: PdfFlag, ids?: string[]) {
    const L = await pdfs(ids); if (!L) { all = true; throw new PdfNoStore("files"); } const by = new Map(L.map((x) => [x.id, x])), docs = await s.documents(), jobs = await s.jobs(), had = new Set<string>(), go: string[] = [], want: Want[] = [], note: { file: string; v: number; state: PdfState }[] = [];
    for (const x of [...jobs, ...docs]) {
      if ((ids && !ids.includes(x.file)) || had.has(x.file)) { if (!ids || ids.includes(x.file)) had.add(x.file); continue; } had.add(x.file); const m = by.get(x.file), job = "at" in x; if (!m || (m.state !== "here" && m.state !== "trashed") || (job && m.state === "trashed")) { go.push(x.file); continue; } if (m.v === x.v || m.state === "trashed") continue;
      if (!job && /^(not-indexed|cancelled)$/.test((x as PdfDoc).state)) note.push({ file: x.file, v: m.v!, state: (x as PdfDoc).state }); else want.push({ file: x.file, v: m.v!, first: 1, asked: job ? (x as PdfJob).asked : (x as PdfDoc).pages > AUTO.pages });
    }
    for (const m of L) if (m.state === "here" && !had.has(m.id) && (m.created || 0) >= f.since) want.push({ file: m.id, v: m.v!, first: 1 });
    if (go.length) await s.forget(go); for (const n of note) await s.mark([n], n.state); if (want.length) await s.queue(want); if (go.length || want.length) care = true; const mine1 = current?.job; if (mine1 && (go.includes(mine1.file) || want.some((w) => w.file === mine1.file))) current!.end({ say: "stopped" }); if (go.length || want.length || note.length) tell();
  }
  /** PDFs that had no room are read when there is enough now. */
  async function again(s: Store) { const wait = (await s.documents()).filter((d) => d.state === "storage-full"); if (!wait.length) { return; } const u = await s.usage(); let room = u.budget - u.bytes; const L = wait.sort((a, b) => (a.need || 0) - (b.need || 0)).filter((d) => (d.need || 0) < room && ((room -= d.need || 0), true)); if (L.length) await s.queue(L.map((d) => ({ file: d.file, v: d.v, asked: d.pages > AUTO.pages, again: true }))); }

  /* ---------- reading ---------- */
  function hire(): Helper { clearTimeout(rest); return helper ||= W.worker(); }
  /** One thing for the worker to do. It is over when done says so; when it breaks or says nothing for a minute, it is stopped. */
  function ask(m: PdfOrder, done: (r: PdfReply) => boolean, job?: PdfJob): Promise<PdfReply | { say: "stopped" }> {
    return new Promise((ok) => { const w = hire(); let t: any = 0; const end = (r: PdfReply | { say: "stopped" }) => { clearTimeout(t); if (current === me) current = null; w.onmessage = w.onerror = null; if (r.say === "stopped" || r.say === "error") { w.terminate(); if (helper === w) helper = null; } ok(r); }, watch = () => { clearTimeout(t); t = setTimeout(() => end({ say: "error", name: "silent" }), W.ms(60000)); }, me = { job: job!, end }; if (job) current = me; else current = { job: null!, end };
      w.onmessage = (e) => { watch(); if (done(e.data) || e.data.say === "error") end(e.data); }; w.onerror = (e) => { e.preventDefault?.(); end({ say: "error", name: "worker" }); }; watch(); w.postMessage(m); });
  }
  async function tend(s: Store, who: string) { care = false; const r = await ask({ do: "care", who, tidy }, (x) => x.say === "cared"); if (r.say === "cared") { tidy = false; if (r.lost.length) await s.queue(r.lost.map((d) => ({ file: d.file, v: d.v, asked: d.pages > AUTO.pages }))); await again(s); tell(); } }
  const show = (n: PdfCoverage["now"]) => { now = n; W.channel.post({ t: "now", now, full, cannot }); tell(); };
  async function read(s: Store, f: PdfFlag, job: PdfJob) {
    const m = await W.files.peek(job.file); if (m.state !== "here" || !m.blob || !isPdf(m)) { await s.forget([job.file]); care = true; return; } if (m.v !== job.v) { await s.queue([{ file: job.file, v: m.v!, first: job.first, asked: job.asked }]); care = true; return; }
    const most = job.asked ? ASKED : AUTO; if ((m.size || 0) > most.size) { await s.finish(job, { state: "too-large" }); return tell(); }
    const device = await W.estimate(); if (device && device.quota - device.usage < SPARE + job.bytes) { full = true; return show(null); } const u = await s.usage(); if (u.bytes > u.budget * 0.98) return noRoom(s, f, job, 0);
    const active = mine();
    if (over || active?.who !== f.who || active.paused) return;
    show({ file: job.file, page: job.at, pages: job.pages }); const r = await ask({ do: "read", who: f.who, job, file: m.blob, pages: most.pages }, (x) => { if (x.say === "page") { if (now?.page !== x.at) show({ file: job.file, page: x.at, pages: x.of }); return false; } return true; }, job); show(null); if (over || mine()?.who !== f.who) return;
    // Only actual worker errors and watchdog timeouts consume retries. A pause,
    // offline wait or tab handoff before the first checkpoint costs nothing.
    if (r.say === "error") {
      if ((await s.tried(job)) >= TRIES) { await s.finish(job, { state: "failed" }); care = true; tell(); }
      return;
    }
    if (r.say === "read") {
      if (r.state !== "indexed" && r.state !== "partial") { await s.finish(job, { state: r.state, pages: r.of, read: r.read, left: r.left }); care = true; return tell(); }
      /* it took a while: the file may be another one now */
      const [n] = (await W.files.shelf([job.file])) || []; if (!n || n.state !== "here" || n.v !== job.v || mine()?.who !== f.who) { dirty.add(job.file); return; } if (await s.publish(job, { state: r.state })) { tidy = care = true; W.channel.post({ t: "poke" }); } return tell();
    }
    if (r.say === "full") { if (r.device) { full = true; return show(null); } return noRoom(s, f, job, r.need); } if (r.say === "offline") { later.add(job.file); /* a worker remembers what it couldn't load */ helper?.terminate(); helper = null; } else if (r.say === "unsupported") { cannot = true; show(null); }
  }
  /** First what nobody has any more goes, then what is in the trash. When that isn't enough, this PDF isn't read, and it is said why. */
  async function noRoom(s: Store, f: PdfFlag, job: PdfJob, more: number) {
    if (!eased.has(job.gen)) { eased.add(job.gen); await tend(s, f.who); const L = await pdfs(), bin = new Set((L || []).filter((m) => m.state === "trashed").map((m) => m.id)), trash = (await s.documents()).filter((d) => d.gen && bin.has(d.file)).map((d) => d.file); if (trash.length) { await s.forget(trash); await tend(s, f.who); } const u = await s.usage(); if (u.bytes + more <= u.budget && u.bytes <= u.budget * 0.98) return; }
    const u = await s.usage(); await s.finish(job, { state: "storage-full", pages: job.pages, need: 0 }); await tend0(s, f.who); const v = await s.usage(), room = v.budget - v.bytes; /* more than there was now: so it isn't tried again before something changed */
    await s.mark([{ file: job.file, v: job.v }], "storage-full"); await s.needs(job.file, Math.max(more + Math.max(0, v.bytes < u.bytes ? u.bytes - v.bytes : 0), room + 1)); tell();
  }
  const tend0 = async (s: Store, who: string) => { const r = await ask({ do: "care", who, tidy: false }, (x) => x.say === "cared"); if (r.say === "cared" && r.lost.length) await s.queue(r.lost.map((d) => ({ file: d.file, v: d.v }))); };
  const nap = (ms = 0) => new Promise<void>((ok) => { const t = ms ? setTimeout(() => wake(), ms) : 0; wake = () => { clearTimeout(t); wake = () => {}; ok(); }; if (awake) wake(); }).then(() => { awake = false; });
  /** The work of the tab that has the lock. */
  async function work() {
    all = care = true; let bad = 0;
    while (!over) {
      const f = mine(); if (!f) { if (W.flag.get()) await purge().catch(() => {}); return; }
      try {
        const s = await base(); if (!s) continue; if (all) { all = false; dirty.clear(); await compare(s, f); continue; } if (dirty.size) { const ids = [...dirty]; dirty.clear(); await compare(s, f, ids); continue; } if (care) { await tend(s, f.who); bad = 0; continue; }
        const job = f.paused || full || cannot ? null : (await s.jobs()).find((j) => !later.has(j.file)); if (job) { await read(s, f, job); bad = 0; continue; }
        if (over) return;
        clearTimeout(rest); rest = setTimeout(() => { helper?.terminate(); helper = null; }, W.ms(20000)); await nap(); if (all || dirty.size) await new Promise((ok) => setTimeout(ok, W.ms(150)));
      } catch (e) { if (over) return; if (!(e instanceof PdfNoStore)) console.warn("PDF search:", (e as Error)?.name); if (++bad > 5) { await nap(W.ms(60000) * bad); } else await nap(W.ms(300) * bad); }
    }
  }
  function enter() {
    if (inside || over || !mine()) return;
    inside = true;
    W.lock(async () => {
      try { if (!over) await work(); }
      finally { inside = false; away(); if (!over && mine()) setTimeout(enter); }
    }, () => {
      inside = false;
      if (!over) { cannot = true; tell(); }
    });
  }

  /* ---------- searching ---------- */
  let finder: Helper | null = null, nth = 0, idle: any = 0, last: { id: number; no: (e: unknown) => void } | null = null;
  function hush() { last?.no(cut()); clearTimeout(idle); last = null; finder?.terminate(); finder = null; }
  // A worker may have answered already while the page is still checking the files.
  function invalidateSearch() { nth++; hush(); }
  function look(m: Extract<PdfOrder, { do: "find" }>, who: string, signal?: AbortSignal): Promise<Answer> {
    clearTimeout(idle); if (!finder) { finder = W.worker(); finder.postMessage({ do: "join", who }); } const w = finder;
    return new Promise<Answer>((ok, no) => { const end = (fn: () => void) => { signal?.removeEventListener("abort", stop); if (last?.id === m.id) last = null; clearTimeout(idle); idle = setTimeout(() => { if (!last) { finder?.terminate(); finder = null; } }, W.ms(60000)); fn(); }, stop = () => { w.postMessage({ do: "stop", id: m.id }); end(() => no(cut())); }; last = { id: m.id, no: () => stop() }; signal?.addEventListener("abort", stop);
      w.onmessage = (e) => { const r = e.data; if (r.say !== "found" || r.id !== last?.id) return; end(() => (r.error ? no(r.error === "AbortError" ? cut() : Object.assign(new Error("The search didn't work"), { name: r.error })) : ok(r.answer as Answer))); }; w.onerror = (e) => { e.preventDefault?.(); w.terminate(); if (finder === w) finder = null; end(() => no(Object.assign(new Error("The search didn't work"), { name: "PdfWorker" }))); }; w.postMessage(m); });
  }
  /* the list of all files, kept between searches: with 500 of them each reading of it makes 500 handles of files, and the browser stands still for up to 0.7 s when it clears those away. It is an old one after any
     change that is heard of, and after 5 s. A file that changed and wasn't heard of does no harm: what was found is compared with the real records at the end of each search */
  let kept: { who: string; t: number; L: NonNullable<Awaited<ReturnType<typeof pdfs>>> } | null = null, changes = 0;
  async function list(who: string) { if (kept && kept.who === who && Math.abs(W.now() - kept.t) < 5000) return kept.L; const n = changes, L = await pdfs(); kept = L && n === changes ? { who, t: W.now(), L } : null; return L; }
  async function search(q: string, o: PdfSearchOptions = {}): Promise<PdfSearchResponse> {
    const begun = performance.now(), id = ++nth, none = (state: PdfSearchResponse["state"], more: Partial<PdfSearchResponse> = {}): PdfSearchResponse => ({ state, hits: [], hasMore: false, partial: false, indexedDocuments: 0, eligibleDocuments: 0, elapsedMs: performance.now() - begun, ...more }), stale = () => { if (o.signal?.aborted || id !== nth) throw cut(); };
    if (o.signal?.aborted) throw cut(); last?.no(cut()); const f = mine(); if (!f) return none("disabled"); if (!need(q)) return none("too-short"); let s: Store | null; try { s = await base(); } catch { return none("unsupported"); } stale(); if (!s) return none("disabled");
    helper?.postMessage({ do: "hold", ms: 400 }); const L = await list(f.who); stale(); if (!L) return none("unsupported"); /* "" is the first project. Only without an id it is all of them */ const inOne = o.projectId !== undefined, F = inOne ? new Map(W.folders().map((x) => [x.id, x])) : null, scope = L.filter((m) => m.state !== "trashed" && m.state !== "broken" && (!o.fileId || m.id === o.fileId) && (!F || project(F, m.folder) === o.projectId)), allowed = new Map(scope.filter((m) => m.state === "here").map((m) => [m.id, { v: m.v!, updated: m.updated || 0 }]));
    const order = { do: "find" as const, id, q, allowed, limit: o.limit, cursor: o.cursor }; let A: Answer; try { A = await look(order, f.who, o.signal); } catch (e) { if ((e as Error).name === "AbortError") throw e; stale(); A = await look(order, f.who, o.signal); } stale();
    if (A.hurt.length || A.lost.length) void mend(s, A).catch(() => {});
    /* the files as they are now: one of them may have changed or gone since */
    const files = [...new Set(A.hits.map((h) => h.file))];
    const fresh = new Map((files.length ? (await pdfs(files)) || [] : []).map((m) => [m.id, m]));
    stale();
    // A rebuild of the same bytes can replace a generation without changing its
    // results. A clear, even from another tab, must invalidate an older answer.
    const checked = changes;
    if ((files.length || A.hasMore) && (await s.clears()) !== A.clears) throw cut();
    stale();
    if (changes !== checked) throw cut();
    if (mine()?.who !== f.who) return none("disabled");
    const folders = inOne ? new Map(W.folders().map((x) => [x.id, x])) : null;
    const hits = A.hits.filter((h) => {
      const m = fresh.get(h.file);
      return m?.state === "here" && m.v === h.v &&
        (!folders || project(folders, m.folder) === o.projectId);
    }).map((h): PdfHit => ({ fileId: h.file, fileVersion: h.v, page: h.page, excerpt: h.excerpt, start: h.start, length: h.length, marks: h.marks, tier: h.tier, score: h.score, location: h.location }));
    return none("ok", { hits, hasMore: A.hasMore, ...(A.cursor ? { nextCursor: A.cursor } : {}), partial: A.partial, indexedDocuments: A.docs, partialDocuments: A.partialDocs, eligibleDocuments: scope.length, revision: A.stamp });
  }
  /** What couldn't be read goes, and its PDFs are read again. */
  async function mend(s: Store, A: Answer) { const files = new Set(A.hurt); for (const p of A.lost) for (const f of await s.mend(p)) files.add(f); const L = (await pdfs([...files])) || []; await s.forget([...files]); await s.queue(L.filter((m) => m.state === "here").map((m) => ({ file: m.id, v: m.v!, asked: true }))); care = true; poke(); call("poke"); }

  /* ---------- what can be asked ---------- */
  const on = async () => { const s = await base(); if (!s) throw new PdfNoStore("off"); return s; }, one = async (id: string) => (await pdfs([id]))?.[0];
  async function getIndexCoverage(): Promise<PdfCoverage> {
    const out: PdfCoverage = { state: "disabled", paused: false, eligible: 0, indexed: 0, partial: 0, waiting: 0, local: 0, large: 0, cloud: { files: 0, bytes: 0 }, skipped: { size: 0, storage: 0, password: 0, text: 0, unsupported: 0, failed: 0, cancelled: 0 }, pages: 0, now: null }, L = ((await pdfs()) || []).filter((m) => m.state !== "trashed"); for (const m of L) { out.eligible++; if (m.state === "here") out.local++; else if (m.state !== "broken") { out.cloud.files++; out.cloud.bytes += m.size || 0; } else out.skipped.failed++; }
    const f = mine(); if (!f) return out; let s: Store | null = null; try { s = await base(); } catch { /* said below */ } if (!s) return { ...out, state: "failed" }; const by = new Map(L.map((m) => [m.id, m])), jobs = await s.jobs(), KIND: Partial<Record<PdfState, keyof PdfCoverage["skipped"]>> = { "too-large": "size", "storage-full": "storage", "password-protected": "password", "no-text": "text", unsupported: "unsupported", failed: "failed", cancelled: "cancelled" };
    for (const d of await s.documents()) { const m = by.get(d.file); if (!m || m.state !== "here" || m.v !== d.v) continue; if (d.gen && d.made === MADE) { out[d.state === "partial" ? "partial" : "indexed"]++; out.pages += d.pages; } else if (KIND[d.state] && !jobs.some((j) => j.file === d.file)) { if (d.state === "too-large" && !never(d, m)) out.large++; else out.skipped[KIND[d.state]!]++; } }
    out.waiting = jobs.filter((j) => by.get(j.file)?.state === "here").length; out.now = now; out.paused = !!f.paused; out.state = cannot ? "unsupported" : f.paused && out.waiting ? "paused" : full || (out.skipped.storage && !out.waiting) ? "storage-full" : out.waiting && !jobs.every((j) => later.has(j.file)) ? "indexing" : f.paused ? "paused" : "ready"; return out;
  }
  /** To be compared with the one of an answer (PdfSearchResponse.revision): another one means that the same search may find something else now. "" when it is off. It reads two numbers, and can be asked as often as something is heard. */
  async function getRevision(): Promise<string> { try { const s = await base(); return s ? await s.stamp() : ""; } catch { return ""; } }
  async function getDocumentStatus(id: string): Promise<PdfStatus> {
    const say = (state: PdfState, more: Partial<PdfStatus> = {}): PdfStatus => ({ file: id, state, ...more }), f = mine(); if (!f) return say("disabled"); const m = ((await W.files.shelf([id])) || [])[0]; if (!m) return say("not-indexed", { local: "none" }); const local = m.state as FileState; if (!isPdf(m)) return say("unsupported", { local }); if (local === "away" || local === "stale") return say("cloud-only", { local }); if (local === "broken") return say("failed", { local }); if (local === "trashed") return say("not-indexed", { local });
    let s: Store | null = null; try { s = await base(); } catch { /* said below */ } if (!s) return say("failed", { local }); const d = (await s.documents()).find((x) => x.file === id && x.v === m.v && x.made === MADE), j = (await s.jobs()).find((x) => x.file === id && x.v === m.v);
    if (j && !d?.gen) return now?.file === id ? say("indexing", { local, page: now.page, pages: now.pages }) : say(cannot ? "unsupported" : full ? "storage-full" : f.paused ? "paused" : "queued", { local, page: j.at, pages: j.pages, ...(later.has(id) ? { offline: true } : {}) }); return d ? say(d.state, { local, pages: d.pages, read: d.read, left: d.left, tries: d.tries, ...(d.need ? { need: d.need } : {}) }) : say("not-indexed", { local });
  }
  const line = async (L: Want[]) => { const s = await on(); for (const w of L) later.delete(w.file); await s.queue(L); poke(); call("poke"); }, off = W.files.heard((id) => { changes++; kept = null; if (!W.flag.get()) return; if (id) dirty.add(id); else all = true; poke(); tell(); });
  W.channel.on((x) => { if (x.t === "now") { if (!current) { now = x.now; full = x.full; cannot = x.cannot; } } else if (x.t === "off") { if (!mine()) shut(); } else if (x.t === "clear" || x.t === "removed") { finder?.postMessage({ do: "clear" }); care = true; if (x.t === "clear") { away(); all = true; full = false; } } else if (x.t === "poke") { const f = mine(); if (current && f?.paused) away(); care = true; if (!f?.paused) full = false; } enter(); poke(); tell(x.t === "clear" || x.t === "removed" ? "clear" : undefined); });

  const H = {
    search, getIndexCoverage, getDocumentStatus, getRevision,
    /** After the page has loaded, when it is on. */
    async start() { if (mine()) enter(); else if (W.flag.get()) await purge(); },
    /** The page goes. */
    stop() { over = true; off(); ears.clear(); shut(); poke(); },
    enabled: () => !!mine(),
    async enable() { const who = W.files.who(); if (mine()) return; if (W.flag.get()) await purge(); const s = W.store(); try { await s.claim(who); } catch (e) { s.close(); throw e; } s.close(); W.flag.set({ who, since: W.now() }); full = cannot = false; all = true; await base(); call("on"); enter(); poke(); },
    /** The copy is deleted. The PDFs stay. */
    async disable() { W.flag.set(null); const s = store; shut(); call("off"); await (s || W.store()).drop(); poke(); tell(); },
    /** Every PDF that is in this browser and wasn't read yet. Nothing is downloaded. */
    async indexAvailable() { const s = await on(), L = ((await pdfs()) || []).filter((m) => m.state === "here"), docs = new Map((await s.documents()).map((d) => [d.file, d])); await line(L.filter((m) => { const d = docs.get(m.id); return !d || d.v !== m.v || (/^(not-indexed|cancelled|too-large)$/.test(d.state) && !never(d, m)); }).map((m) => ({ file: m.id, v: m.v!, asked: true, again: true }))); },
    /** Someone opened this PDF: it goes before the others. */
    async opened(id: string) { const f = mine(); if (!f) return; const m = await one(id), s = m?.state === "here" && (await base()); if (s && m) { await s.queue([{ file: id, v: m.v!, first: 5 }]); poke(); call("poke"); } },
    async rebuildDocumentIndex(id: string) { const m = await one(id); if (m?.state === "here") await line([{ file: id, v: m.v!, first: 9, asked: true, again: true }]); },
    async cancelIndexing(id?: string) { const s = await on(), L = id ? [id] : (await s.jobs()).map((j) => j.file); await s.halt(L, "cancelled"); if (current?.job && L.includes(current.job.file)) current.end({ say: "stopped" }); care = true; poke(); call("poke"); },
    async clearDocumentIndex(id: string) { invalidateSearch(); const s = await on(), m = await one(id); if (m) await s.mark([{ file: id, v: m.v! }], "not-indexed"); else await s.forget([id], true); if (current?.job?.file === id) current.end({ say: "stopped" }); invalidateSearch(); care = true; poke(); call("removed"); },
    async clearAllPdfIndexes() { invalidateSearch(); const s = await on(), f = mine()!; W.flag.set({ ...f, since: W.now() }); away(); await s.clear(); invalidateSearch(); full = false; later.clear(); eased.clear(); poke(); call("clear"); },
    async pauseIndexing() { const f = mine(); if (!f) return; W.flag.set({ ...f, paused: true }); if (current) away(); poke(); call("poke"); },
    async resumeIndexing() { const f = mine(); if (!f) return; const { paused, ...x } = f; W.flag.set(x); full = false; poke(); call("poke"); },
    async getStorageUsage(): Promise<PdfUsage> { const s = await on(); return { ...(await s.usage()), device: await W.estimate() }; },
    async getStorageBudget() { return (await (await on()).usage()).budget; },
    async setStorageBudget(bytes: number) { if (!Number.isFinite(bytes) || bytes < 0) throw new RangeError("Not a size"); const s = await on(); await s.setBudget(Math.floor(bytes)); eased.clear(); full = false; care = true; poke(); call("poke"); },
    online() { later.clear(); poke(); }, /** Someone uses the page: the worker waits a little. */ hold() { helper?.postMessage({ do: "hold", ms: 400 }); },
    subscribe(fn: (event?: "clear") => void) { ears.add(fn); return () => ears.delete(fn); },
  };
  return H;
}
export type Lifecycle = ReturnType<typeof make>;
