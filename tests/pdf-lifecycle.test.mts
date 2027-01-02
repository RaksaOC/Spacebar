/* What happens to the searchable copy of a PDF when the PDF changes, goes, comes back, or someone else signs in (src/frontend/features/pdf-search/pdf-lifecycle.ts). The files, the lock, the tabs and the worker are made up here;
   the database and the search are the real ones. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { esm, words } from "./esm.mts";
import { databases } from "./idb.mts";

words(); const S = await esm("features/pdf-search/pdf-storage.ts"), I = await esm("features/pdf-search/pdf-index.ts"), N = await esm("features/pdf-search/pdf-normalize.ts"), Q = await esm("features/pdf-search/pdf-query.ts"), L = await esm("features/pdf-search/pdf-lifecycle.ts");
type Any = Record<string, any>;
const ME = "one@test.example", NAME = "hub-pdf-search", wait = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
async function until(fn: () => any, what: string) { for (let i = 0; i < 400; i++) { if (await fn()) return; await wait(3); } assert.fail(`never: ${what}`); }

/** One browser: what is saved in it, and its tabs. */
function browser() {
  const D = databases(), rows = new Map<string, Any>(), ears = new Set<(id: string) => void>(), flag: { v: string | null } = { v: null }, tabs = new Set<(x: any) => void>(), locks: { held: any; line: (() => void)[] } = { held: null, line: [] }, read: string[] = [], made: Any[] = []; let who = ME, now = 1000;
  const W: Any = { D, rows, read, made, flag, /** how often the list of all files was read */ lists: 0, room: null as Any | null, online: true, slow: 0, /* a worker that says nothing */ stuck: false, /** what goes on in the middle of a PDF */ meanwhile: null as null | ((file: string, page: number) => any),
    get who() { return who; }, sign(x: string) { who = x; }, tell(id = "") { for (const f of [...ears]) f(id); },
    add(id: string, pages: string[], o: Any = {}) { rows.set(id, { id, name: `${id}.pdf`, type: "application/pdf", size: 1000, folder: "", created: ++now, updated: now, v: now, state: "here", own: who, pages, ...o }); W.tell(id); return rows.get(id); },
    set(id: string, o: Any) { Object.assign(rows.get(id)!, o); W.tell(id); }, edit(id: string, pages: string[]) { W.set(id, { pages, v: ++now, updated: now }); }, drop(id: string) { rows.delete(id); W.tell(id); }, tick: () => ++now,
  };
  const seen = (r: Any) => { const { pages, own, ...x } = r; return x; }, files = { who: () => who, heard: (f: any) => { ears.add(f); return () => ears.delete(f); }, shelf: async (ids?: string[]) => (ids || W.lists++, ids ? ids.map((i) => rows.get(i)) : [...rows.values()]).filter((r) => r && r.own === who && r.state !== "gone").map((r) => seen(r!)), peek: async (id: string) => { const r = rows.get(id); if (!r || r.own !== who) return { id, state: r ? "other" : "none" }; return { ...seen(r), ...(r.state === "here" ? { blob: { size: r.size, id, pages: r.pages, bad: r.bad } } : {}) }; } };
  const shelf = files.shelf;
  files.shelf = async (ids?: string[]) => {
    if (ids && W.beforeResults) {
      const before = W.beforeResults;
      W.beforeResults = null;
      await before();
    }
    return shelf(ids);
  };
  /** The worker: a PDF here is a list of pages. */
  const worker = () => {
    const B = S.open({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange }), E = Q.make(B); let over = false, chain = Promise.resolve(), stopped = new Set<number>(); const w: Any = { onmessage: null, onerror: null, terminate() { over = true; B.close(); w.dead = true; }, postMessage(m: Any) { if (m.do === "stop") { stopped.add(m.id); return; } if (m.do === "hold") return; chain = chain.then(() => run(m)).catch((e) => { if (!over) w.onerror?.({ message: String(e) }); }); } }; made.push(w);
    const say = (x: Any) => { if (!over) w.onmessage?.({ data: x }); };
    async function run(m: Any) {
      if (over) return; if (m.do === "join") { await B.join(m.who); return; } if (m.do === "clear") { E.clear(); return; } if (m.do === "care") { await B.join(m.who); const lost = [...(await B.sweep()), ...(m.tidy ? await B.tidy() : [])]; say({ say: "cared", lost }); return; }
      if (m.do === "find") { await wait(W.slow); try {
        const answer = await E.look(m.q, { ...m, stopped: () => over || stopped.has(m.id) });
        say({ say: "found", id: m.id, answer });
      } catch (e: any) { say({ say: "found", id: m.id, error: e.name }); } return; }
      read.push(m.job.file); if (W.stuck) return; const P: string[] = m.file.pages, bad = m.file.bad; if (bad === "crash") { w.onerror?.({ message: "gone" }); return; } if (bad === "offline" && !W.online) return say({ say: "offline" }); if (bad && bad !== "offline") return say({ say: "read", state: bad, of: 0, read: 0, left: {} }); if (P.length > m.pages) return say({ say: "read", state: "too-large", of: P.length, read: 0, left: {} }); await B.join(m.who);
      for (let i = m.job.at; i <= P.length; i++) { await W.meanwhile?.(m.job.file, i); await wait(1); if (over) return; const t = P[i - 1]; try { if (!(await B.stage(m.job, { pages: [{ page: i, data: await I.pack({ text: t, runs: [[0, 0, t.length]], right: false }), grams: I.grams(N.normal(t)) }], at: i + 1, of: P.length, read: i, left: {} }))) return say({ say: "over" }); } catch (e: any) { if (e.name === "PdfFull") return say({ say: "full", need: 5000, device: false }); throw e; } say({ say: "page", at: i + 1, of: P.length }); }
      say({ say: "read", state: P.some(Boolean) ? "indexed" : "no-text", of: P.length, read: P.length, left: {} });
    } return w;
  };
  W.tab = async () => {
    const hear = new Set<(x: any) => void>(), mine: Any = { open: true }, H = L.make({
      files, worker, store: () => S.open({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange, patience: 300 }), flag: { get: () => JSON.parse(flag.v || "null"), set: (x: any) => { flag.v = x && JSON.stringify(x); } }, folders: () => [{ id: "loose", parent: W.looseIn || "" }, { id: "proj1", p: 1, parent: "" }, { id: "f2", parent: W.parent || "proj1" }, { id: "proj2", p: 1, parent: "" }], ms: (n: number) => (n >= 10000 ? (W.stuck ? 20 : 1000) : Math.min(n, 400) / 100), now: () => W.tick(), online: () => W.online, estimate: async () => W.room,
      lock: (fn: () => Promise<void>) => { const go = () => { locks.held = mine; fn().finally(() => { locks.held = null; locks.line.shift()?.(); }); }; if (locks.held) locks.line.push(go); else go(); }, channel: { post: (x: any) => { for (const f of [...tabs]) if (!hear.has(f)) setTimeout(() => f(x)); }, on: (f: any) => { hear.add(f); tabs.add(f); } },
    }); mine.H = H; await H.start(); mine.shut = () => { H.stop(); for (const f of hear) tabs.delete(f); }; return H;
  };
  W.shut = async () => {}; return W;
}
const found = async (H: Any, q: string, o: Any = {}) => (await H.search(q, o)).hits.map((h: Any) => `${h.fileId}:${h.page}`), done = async (H: Any) => { let calm = 0; await until(async () => { const c = await H.getIndexCoverage(); calm = c.waiting || c.now ? 0 : calm + 1; return calm > 6; }, "everything is read"); }, state = async (H: Any, id: string) => (await H.getDocumentStatus(id)).state;
/** Nothing of these words is saved anywhere. */
const gone = async (W: Any, re: RegExp) => { let s = ""; for (const r of W.D.all(NAME, "pages")) s += (await I.unpack(r.value)).text + "\n"; for (const r of W.D.all(NAME, "grams")) for (const [g] of I.open(r.value)) s += `|${String.fromCharCode(Math.floor(g / 4294967296), Math.floor(g / 65536) % 65536, g % 65536)}`; return !re.test(s); };
async function on(W = browser(), H?: Any) { H ||= await W.tab(); await H!.enable(); return { W, H: H! }; }

test("it is off until someone turns it on: nothing is read, made or looked for", async () => { const W = browser(); W.add("a", ["zebra"]); const H = await W.tab(); W.add("b", ["zebra"]); await wait(20); assert.deepEqual(W.read, []); assert.deepEqual(W.made, []); assert.equal(W.D.has(NAME), false); const r = await H.search("zebra"); assert.equal(r.state, "disabled"); assert.deepEqual(r.hits, []); assert.equal((await H.getIndexCoverage()).state, "disabled"); assert.equal(await state(H, "a"), "disabled"); });
test("turned on, the PDFs that are there already wait for a word, and new ones are read by themselves", async () => {
  const W = browser(); W.add("old", ["old zebra"]); W.add("cloud", ["cloudy"], { state: "away", size: 5000 }); W.add("text", ["zebra"], { name: "x.txt", type: "text/plain" }); W.add("note", ["zebra"], { state: "other", own: "x" }); const { H } = await on(W); await wait(20); assert.deepEqual(W.read, []); let c = await H.getIndexCoverage(); assert.equal(c.state, "ready"); assert.equal(c.eligible, 2); assert.equal(c.local, 1); assert.deepEqual(c.cloud, { files: 1, bytes: 5000 }); assert.equal(await state(H, "old"), "not-indexed"); assert.equal(await state(H, "cloud"), "cloud-only"); assert.equal(await state(H, "text"), "unsupported");
  W.add("new", ["new zebra"]); await until(() => state(H, "new").then((s) => s === "indexed"), "new is read"); assert.deepEqual(W.read, ["new"]); assert.deepEqual(await found(H, "zebra"), ["new:1"]); await H.indexAvailable(); await done(H); assert.deepEqual(W.read, ["new", "old"]); assert.deepEqual((await found(H, "zebra")).sort(), ["new:1", "old:1"]); c = await H.getIndexCoverage(); assert.equal(c.indexed, 2); assert.equal(c.pages, 2); const r = await H.search("zebra"); assert.equal(r.indexedDocuments, 2); assert.equal(r.eligibleDocuments, 3); assert.ok(r.elapsedMs >= 0);
});
test("another name or folder: nothing is read again", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.set("a", { name: "other.pdf", folder: "f2", updated: W.tick() }); await wait(20); assert.deepEqual(W.read, ["a"]); assert.deepEqual(await found(H, "zebra"), ["a:1"]); assert.deepEqual(await found(H, "zebra", { projectId: "proj1" }), ["a:1"]); assert.deepEqual(await found(H, "zebra", { projectId: "proj2" }), []); assert.deepEqual(await found(H, "zebra", { fileId: "a" }), ["a:1"]); assert.deepEqual(await found(H, "zebra", { fileId: "b" }), []); });
test("another version: the old words are gone at once, and the new ones come", async () => { const { W, H } = await on(); W.add("a", ["zebra", "zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.edit("a", ["quagga"]); assert.deepEqual(await found(H, "zebra"), []); await until(async () => (await found(H, "quagga")).length, "the new one"); assert.deepEqual(await found(H, "zebra"), []); await until(() => gone(W, /zebra|\|zeb/), "nothing of it is left"); });
test("changed while it is read: what was read of the old one is never found", async () => { const { W, H } = await on(); let once = false; W.meanwhile = (f: string, p: number) => { if (p === 2 && !once) { once = true; W.edit("a", ["quagga"]); } }; W.add("a", ["zebra", "zebra", "zebra"]); await until(async () => (await found(H, "quagga")).length, "the new one"); assert.deepEqual(await found(H, "zebra"), []); await until(() => gone(W, /zebra/), "nothing of it is left"); });
test("in the trash it isn't found, out of it it is again, and deleted for good nothing is left", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.set("a", { trashed: 5, state: "trashed" }); assert.deepEqual(await found(H, "zebra"), []); W.set("a", { trashed: undefined, state: "here" }); assert.deepEqual(await found(H, "zebra"), ["a:1"]); assert.deepEqual(W.read, ["a"]); W.drop("a"); assert.deepEqual(await found(H, "zebra"), []); await until(() => gone(W, /zebra|\|zeb/), "nothing of it is left"); assert.equal((await H.getStorageUsage()).pages, 0); });
test("trashed or deleted while it waits or is read: it isn't read, or not kept", async () => { const { W, H } = await on(); W.meanwhile = (f: string, p: number) => { if (f === "a" && p === 2) { W.set("a", { trashed: 5, state: "trashed" }); W.drop("b"); } }; W.add("a", ["zebra", "zebra"]); W.add("b", ["zebra"]); await until(() => W.read.includes("a"), "a begins"); await done(H); assert.ok(!W.read.includes("b")); assert.deepEqual(await found(H, "zebra"), []); await until(() => gone(W, /zebra/), "nothing of it is left"); });
test("a newer one in the account: the copy here isn't searched, and nothing is downloaded", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.set("a", { state: "stale" }); assert.deepEqual(await found(H, "zebra"), []); assert.equal(await state(H, "a"), "cloud-only"); await wait(20); assert.deepEqual(W.read, ["a"]); });
test("someone else signs in: they find nothing of it, and it is off for them", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.sign("two@test.example"); assert.equal((await H.search("zebra")).state, "disabled"); const T = await W.tab(); assert.equal((await T.search("zebra")).state, "disabled"); await until(() => !W.D.has(NAME), "the copy is gone"); await T.enable(); assert.deepEqual(await found(T, "zebra"), []); });
test("someone else signs in while a PDF is read, or while a search is under way", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.slow = 15; const s = H.search("zebra"); await wait(3); W.sign("two@test.example"); assert.deepEqual((await s.catch(() => ({ hits: [] }))).hits, []); W.sign(ME); W.meanwhile = (f: string, p: number) => { if (p === 2) W.sign("two@test.example"); }; W.add("b", ["quagga", "quagga"]); await wait(60); W.sign(ME); assert.deepEqual(await found(H, "quagga").catch(() => []), []); });
test("turned off: the copy is deleted, what was going on stops, and turned on again it begins with nothing", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.meanwhile = () => wait(5); W.add("b", ["zebra", "zebra", "zebra"]); await until(() => W.read.includes("b"), "b begins"); await H.disable(); assert.equal(W.D.has(NAME), false); assert.equal((await H.search("zebra")).state, "disabled"); await wait(30); assert.equal(W.D.has(NAME), false, "and it stays so"); assert.ok(W.made.every((w: Any) => w.dead)); assert.ok(W.rows.has("a")); W.meanwhile = null; await H.enable(); assert.deepEqual(await found(H, "zebra"), []); });
test("paused it stops where it is, and goes on from that page", async () => { const { W, H } = await on(), seen: number[] = []; W.meanwhile = async (f: string, p: number) => { seen.push(p); if (p === 3) { await H.pauseIndexing(); await wait(5); } }; W.add("a", ["one zebra", "two", "three", "four"]); await until(async () => (await H.getIndexCoverage()).state === "paused", "paused"); await wait(20); assert.equal(await state(H, "a"), "paused"); assert.deepEqual(await found(H, "zebra"), []); W.meanwhile = (f: string, p: number) => { seen.push(p); }; await H.resumeIndexing(); await until(async () => (await state(H, "a")) === "indexed", "read"); assert.deepEqual(seen, [1, 2, 3, 3, 4]); assert.deepEqual(await found(H, "zebra"), ["a:1"]); });
test("cancelled, it isn't read by itself again, but when it is asked for", async () => { const { W, H } = await on(); W.meanwhile = (f: string, p: number) => p === 2 && H.cancelIndexing("a"); W.add("a", ["zebra", "zebra"]); await until(async () => (await state(H, "a")) === "cancelled", "cancelled"); W.meanwhile = null; W.tell(); await wait(20); assert.deepEqual(W.read, ["a"]); await H.rebuildDocumentIndex("a"); await until(async () => (await state(H, "a")) === "indexed", "read"); assert.deepEqual(await found(H, "zebra"), ["a:1", "a:2"]); });
test("one that is only too long to be read by itself can be asked for; one that is too big for that too is never begun", async () => {
  const { W, H } = await on(); W.add("long", Array.from({ length: 301 }, () => "zebra")); W.add("huge", ["zebra"], { size: 51 * 1048576 }); W.add("endless", Array.from({ length: 2001 }, () => "x")); await done(H); let c = await H.getIndexCoverage(); assert.deepEqual([c.large, c.skipped.size], [1, 2]); await H.indexAvailable(); await done(H); c = await H.getIndexCoverage(); assert.deepEqual([c.large, c.skipped.size, c.indexed], [0, 2, 1]); const n = W.read.length; await H.indexAvailable(); await done(H); assert.equal(W.read.length, n);
});
test("a password, no words, too long, broken: each says so, and isn't tried over and over", async () => { const { W, H } = await on(); W.add("p", ["x"], { bad: "password-protected" }); W.add("n", ["", ""]); W.add("l", Array.from({ length: 301 }, () => "zebra")); W.add("s", ["zebra"], { size: 21 * 1048576 }); W.add("f", ["x"], { bad: "failed" }); await done(H); for (const [id, s] of [["p", "password-protected"], ["n", "no-text"], ["l", "too-large"], ["s", "too-large"], ["f", "failed"]]) assert.equal(await state(H, id), s, id); const n = W.read.length; W.tell(); await wait(20); assert.equal(W.read.length, n); await H.rebuildDocumentIndex("l"); await until(async () => (await state(H, "l")) === "indexed", "asked for, a longer one is read"); });
test("a PDF that brings the worker down is given up after three times, and the next one is read", async () => { const { W, H } = await on(); W.add("bad", ["x"], { bad: "crash" }); W.add("good", ["zebra"]); await until(async () => (await state(H, "good")) === "indexed", "the good one"); await done(H); assert.equal(await state(H, "bad"), "failed"); assert.equal(W.read.filter((x: string) => x === "bad").length, 3); });
test("a worker that says nothing any more is stopped", async () => { const { W, H } = await on(); W.stuck = true; W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "failed", "given up"); assert.equal(W.read.length, 3); assert.ok(W.made.filter((w: Any) => !w.dead).length <= 1); });
test("no room: reading stops and says so, what is there stays, nothing goes round and round, and with more room it goes on", async () => {
  const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); const used = (await H.getStorageUsage()).bytes; await H.setStorageBudget(used + 200); W.add("b", ["zebra ".repeat(300) + "b"]); W.add("c", ["zebra c"]); await done(H); assert.equal(await state(H, "b"), "storage-full"); const c = await H.getIndexCoverage(); assert.equal(c.state, "storage-full"); assert.ok(c.skipped.storage >= 1); assert.deepEqual(await found(H, "zebra"), ["a:1"]); const n = W.read.length; W.tell(); await wait(30); assert.equal(W.read.length, n); assert.equal(W.rows.size, 3); await H.setStorageBudget(5e6); await until(async () => (await state(H, "b")) === "indexed" && (await state(H, "c")) === "indexed", "the rest"); assert.equal(await H.getStorageBudget(), 5e6);
});
test("no room, but something in the trash: that goes first", async () => { const { W, H } = await on(); W.add("a", ["zebra " + Array.from({ length: 300 }, (_, i) => `w${i * 7919}`).join(" ")]); await until(async () => (await state(H, "a")) === "indexed", "read"); await H.setStorageBudget((await H.getStorageUsage()).bytes + 200); W.set("a", { trashed: 5, state: "trashed" }); W.add("b", ["zebra b"]); await until(async () => (await state(H, "b")) === "indexed", "b has room"); W.set("a", { trashed: undefined, state: "here" }); assert.notEqual(await state(H, "a"), "indexed"); assert.deepEqual(await found(H, "zebra"), ["b:1"]); });
test("cleared: nothing is found and nothing is read again by itself, also when one is being read", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.meanwhile = () => wait(5); W.add("b", ["zebra", "zebra", "zebra"]); await until(() => W.read.includes("b"), "b begins"); await H.clearAllPdfIndexes(); assert.deepEqual(await found(H, "zebra"), []); await wait(40); assert.deepEqual(await found(H, "zebra"), []); assert.equal((await H.getStorageUsage()).pages, 0); assert.ok(await gone(W, /zebra/)); assert.deepEqual(W.read, ["a", "b"]); W.meanwhile = null; W.add("c", ["zebra c"]); await until(async () => (await found(H, "zebra")).length, "new ones are read"); await H.clearDocumentIndex("c"); assert.deepEqual(await found(H, "zebra"), []); W.tell(); await wait(20); assert.equal(await state(H, "c"), "not-indexed"); await until(() => gone(W, /zebra|\|zeb/), "nothing of it is left"); });
test("two tabs: one reads, the other sees it, and goes on when the first is closed", async () => { const W = browser(), A = await W.tab(), B = await W.tab(); await A.enable(); await wait(10); W.add("a", ["zebra"]); await until(async () => (await state(B, "a")) === "indexed", "read"); assert.deepEqual(W.read, ["a"]); assert.deepEqual(await found(B, "zebra"), ["a:1"]); let halted = false; W.meanwhile = async (f: string, p: number) => { if (p === 2 && !halted) { halted = true; A.stop(); await wait(5); } }; W.add("b", ["quagga", "okapi"]); await until(async () => (await state(B, "b")) === "indexed", "the other goes on"); assert.deepEqual(await found(B, "okapi"), ["b:2"]); await B.clearAllPdfIndexes(); assert.deepEqual(await found(B, "zebra"), []); });
test("turned off or cleared in one tab, it is so in the other", async () => { const W = browser(), A = await W.tab(), B = await W.tab(); await A.enable(); W.add("a", ["zebra"]); await until(async () => (await found(B, "zebra")).length, "read"); await A.clearAllPdfIndexes(); assert.deepEqual(await found(B, "zebra"), []); await B.disable(); assert.equal((await A.search("zebra")).state, "disabled"); await wait(20); assert.equal(W.D.has(NAME), false); });
test("after the browser was closed in the middle it goes on, and what was lost is read again", async () => { const { W, H } = await on(); W.meanwhile = async (f: string, p: number) => { if (p === 3) { H.stop(); await wait(3); } }; W.add("a", ["one", "two", "zebra"]); await until(() => W.made.every((w: Any) => w.dead) && W.read.length, "closed"); W.meanwhile = null; const T = await W.tab(); await until(async () => (await found(T, "zebra")).length, "it goes on"); assert.deepEqual(W.read, ["a", "a"]); assert.deepEqual(await found(T, "one"), ["a:1"]); });
test("a newer search ends the one before it, and a signal ends its own", async () => { const { W, H } = await on(); W.add("a", ["zebra quagga"]); await until(async () => (await state(H, "a")) === "indexed", "read"); W.slow = 10; const one = H.search("zebra"), two = H.search("quagga"); await assert.rejects(one, { name: "AbortError" }); assert.equal((await two).hits.length, 1); const C = new AbortController(), three = H.search("zebra", { signal: C.signal }); C.abort(); await assert.rejects(three, { name: "AbortError" }); await assert.rejects(H.search("zebra", { signal: C.signal }), { name: "AbortError" }); });
test("a file that changes between the search and the answer isn't in the answer", async () => { const { W, H } = await on(); W.add("a", ["zebra"]); W.add("b", ["zebra"]); await until(async () => (await found(H, "zebra")).length === 2, "read"); W.slow = 10; const s = H.search("zebra"); await wait(4); W.rows.get("a")!.v++; assert.deepEqual((await s).hits.map((h: Any) => h.fileId), ["b"]); });
test("made again many times, also while it is being made: it is there once, and takes no more room", async () => {
  const { W, H } = await on(); W.add("a", Array.from({ length: 12 }, (_, i) => `zebra ${i}`)); await until(async () => (await state(H, "a")) === "indexed", "read"); await done(H); const was = await H.getStorageUsage(); for (let i = 0; i < 6; i++) { await H.rebuildDocumentIndex("a"); await wait(i * 4); assert.equal((await found(H, "zebra")).length, 12, "it is found all the time"); }
  await done(H); const u = await H.getStorageUsage(); assert.equal(u.documents, 1); assert.equal(u.pages, 12); assert.ok(Math.abs(u.bytes - was.bytes) < 100, `${u.bytes}, ${was.bytes} before`); assert.equal(W.D.all(NAME, "pages").length, 12); assert.equal(W.D.all(NAME, "jobs").length, 0);
});
test("one search after another doesn't read the list of all files each time; after a change, and after a while, it is read again", async () => {
  const { W, H } = await on(); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); await done(H); await found(H, "zebra"); const was = W.lists; for (let i = 0; i < 10; i++) assert.deepEqual(await found(H, "zebra"), ["a:1"]); assert.equal(W.lists, was); W.set("a", { folder: "f2" }); assert.deepEqual(await found(H, "zebra", { projectId: "proj1" }), ["a:1"], "the new folder is known at once"); await done(H);
  await found(H, "zebra"); const then = W.lists; for (let i = 0; i < 5100; i++) W.tick(); await found(H, "zebra"); assert.equal(W.lists, then + 1, "a change that nobody told of is seen after a while");
});
test("what this tab hasn't heard of yet is not in the answer all the same: changed, in the trash, deleted", async () => {
  const { W, H } = await on(); for (const f of ["a", "b", "c", "d"]) W.add(f, ["zebra"]); await done(H); assert.equal((await found(H, "zebra")).length, 4); W.rows.get("a").v++; W.rows.get("b").state = "trashed"; W.rows.delete("c"); assert.deepEqual(await found(H, "zebra"), ["d:1"]);
});
test("too short to look for: it says so", async () => { const { H } = await on(); const r = await H.search("m"); assert.equal(r.state, "too-short"); assert.equal((await H.search("   ")).state, "too-short"); });
test("what is needed to read it isn't here and there is no network: it waits, and goes on when there is", async () => { const { W, H } = await on(); W.online = false; W.add("a", ["zebra"], { bad: "offline" }); W.add("b", ["zebra b"]); await until(async () => (await state(H, "b")) === "indexed", "the other one"); const s = await H.getDocumentStatus("a"); assert.equal(s.state, "queued"); assert.equal(s.offline, true); assert.equal(W.read.filter((x: string) => x === "a").length, 1); W.online = true; H.online(); await until(async () => (await state(H, "a")) === "indexed", "it goes on"); });
test("a browser without a database: it says so, and nothing breaks", async () => { const W = browser(); W.D.shut(); const H = await W.tab(); await assert.rejects(H.enable(), { name: "PdfNoStore" }); assert.equal((await H.search("zebra")).state, "disabled"); assert.equal(W.flag.v, null); });
test("opened: a PDF from before is read when someone opens it", async () => { const W = browser(); W.add("a", ["zebra"]); W.add("z", ["zebra"]); const { H } = await on(W); await H.opened("a"); await until(async () => (await state(H, "a")) === "indexed", "read"); assert.deepEqual(W.read, ["a"]); });
test("whoever asks hears of every change, and nothing of what is in a PDF", async () => { const { W, H } = await on(); let n = 0; const off = H.subscribe(() => n++); W.add("a", ["zebra"]); await until(async () => (await state(H, "a")) === "indexed", "read"); assert.ok(n > 1); off(); });

test("three pauses before a checkpoint do not exhaust the crash budget", async () => {
  const { W, H } = await on();
  let pauses = 0;
  W.meanwhile = async () => {
    if (pauses === 3) return;
    pauses++;
    await H.pauseIndexing();
    await H.resumeIndexing();
  };
  W.add("resume", ["healthy document"]);
  await done(H);
  assert.equal(pauses, 3);
  assert.equal(await state(H, "resume"), "indexed");
  assert.deepEqual(await found(H, "healthy"), ["resume:1"]);
});

test("a manual rebuild gets a fresh retry budget after three worker crashes", async () => {
  const { W, H } = await on();
  W.add("retry", ["recovered"], { bad: "crash" });
  await done(H);
  assert.equal(await state(H, "retry"), "failed");
  assert.equal(W.read.length, 3);
  W.set("retry", { bad: null });
  await H.rebuildDocumentIndex("retry");
  await done(H);
  assert.equal(W.read.length, 4);
  assert.deepEqual(await found(H, "recovered"), ["retry:1"]);
});

test("a project search rechecks both the current folder and its ancestors", async () => {
  for (const moveFolder of [false, true]) {
    const { W, H } = await on();
    W.add("a", ["private zebra"], { folder: "f2" });
    await done(H);
    W.beforeResults = () => {
      if (moveFolder) W.parent = "proj2";
      else W.set("a", { folder: "proj2" });
    };
    assert.deepEqual(await found(H, "zebra", { projectId: "proj1" }), []);
    assert.deepEqual(await found(H, "zebra", { projectId: "proj2" }), ["a:1"]);
    H.stop();
  }
});

test("the first project is a project too: an empty id is only that one, and no id is all of them", async () => {
  const { W, H } = await on(), sorted = async (o?: Any) => (await found(H, "zebra", o)).sort();
  for (const [id, folder] of [["first", ""], ["inside", "loose"], ["one", "proj1"], ["deep", "f2"], ["two", "proj2"]]) W.add(id, ["zebra"], { folder });
  await done(H);
  assert.deepEqual(await sorted({ projectId: "" }), ["first:1", "inside:1"]);
  assert.deepEqual(await sorted({ projectId: "proj1" }), ["deep:1", "one:1"]);
  for (const all of [undefined, {}, { projectId: undefined }]) assert.equal((await sorted(all)).length, 5);
  const r = await H.search("zebra", { projectId: "" });
  assert.deepEqual([r.indexedDocuments, r.eligibleDocuments], [2, 2], "nothing is said of other projects, not even how many there are");
  /* one at a time: going on stays in the same project */
  const got: string[] = []; let cursor: string | undefined, n = 0;
  do { const x = await H.search("zebra", { projectId: "", limit: 1, cursor }); got.push(...x.hits.map((h: Any) => h.fileId)); cursor = x.nextCursor; } while (cursor && ++n < 20);
  assert.deepEqual(got.sort(), ["first", "inside"]);
});

test("a search in the first project looks at the folders again before it answers", async () => {
  for (const moveFolder of [false, true]) {
    const { W, H } = await on();
    W.add("a", ["private zebra"], { folder: "loose" });
    await done(H);
    W.beforeResults = () => { if (moveFolder) W.looseIn = "proj2"; else W.set("a", { folder: "proj2" }); };
    assert.deepEqual(await found(H, "zebra", { projectId: "" }), []);
    assert.deepEqual(await found(H, "zebra", { projectId: "proj2" }), ["a:1"]);
    H.stop();
  }
});

test("clearing one PDF or the whole index invalidates answers during the final read, even across tabs", async () => {
  for (const otherTab of [false, true]) for (const all of [false, true]) {
    const { W, H } = await on(), T = otherTab ? await W.tab() : H;
    W.add("a", ["private zebra"]);
    W.add("b", ["other words"]);
    await done(H);
    W.beforeResults = () => all ? T.clearAllPdfIndexes() : T.clearDocumentIndex("a");
    await assert.rejects(H.search("zebra"), { name: "AbortError" });
    assert.deepEqual(await found(H, "zebra"), []);
    assert.deepEqual(await found(H, "other"), all ? [] : ["b:1"]);
    H.stop();
    if (otherTab) T.stop();
  }
});

test("whether an answer may be another one now can be asked without searching: it isn't while pages are read, and is once they can be found, or are gone", async () => {
  const { W, H } = await on(); W.add("a", ["zebra one"]); await done(H);
  const first = await H.search("zebra"), now = () => H.getRevision(); assert.ok(first.revision); assert.equal(await now(), first.revision); assert.equal((await H.search("other")).revision, first.revision, "the same whatever is looked for");
  const seen = new Set<string>(); let told = 0; const off = H.subscribe(() => { told++; }); W.meanwhile = async (_f: string, page: number) => { if (page > 2) seen.add(await now()); }; W.add("b", Array.from({ length: 12 }, () => "zebra two")); await done(H); off();
  assert.ok(told > 10, "it hears of every page"); assert.equal(seen.size, 1, "and none of them changes an answer"); const after = await now(); assert.ok(!seen.has(after)); assert.equal((await H.search("zebra")).revision, after);
  await H.clearDocumentIndex("a"); const less = await now(); assert.notEqual(less, after); await H.clearAllPdfIndexes(); assert.notEqual(await now(), less); await H.disable(); assert.equal(await now(), "");
});
