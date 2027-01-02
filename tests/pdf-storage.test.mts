/* Where the searchable copy of PDFs is kept (src/frontend/features/pdf-search/pdf-storage.ts): what is half done never counts, what was taken away leaves nothing, and a copy that is out of date can't come back. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { esm, words } from "./esm.mts";
import { databases } from "./idb.mts";

words(); const S = await esm("features/pdf-search/pdf-storage.ts"), I = await esm("features/pdf-search/pdf-index.ts"), N = await esm("features/pdf-search/pdf-normalize.ts");
type Any = Record<string, any>;
const NAME = "hub-pdf-search", ME = "one@test.example", MB = 1048576;
async function start(D = databases(), who = ME) { const B = S.open({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange }); await B.claim(who); return { B, D }; }
const pagesOf = (L: string[], first = 1) => Promise.all(L.map(async (text, i) => ({ page: first + i, data: await I.pack({ text, runs: [], right: false }), grams: I.grams(N.normal(text)) })));
/** Reads a made-up PDF, the way the worker does. */
async function read(B: Any, file: string, v: number, L: string[], o: Any = {}) { await B.queue([{ file, v, ...o }]); const j = (await B.jobs()).find((x: Any) => x.file === file); await B.stage(j, { pages: await pagesOf(L), at: L.length + 1, of: L.length, read: L.length, left: {} }); return B.publish(j, { state: "indexed" }); }
const at = async (B: Any, q: string) => { const V = await B.view(), out: string[] = []; for (const p of V.parts) { let L: number[][] = []; for (const g of I.wanted(N.normal(q))) { const i = I.blockOf(p.dir, g); L.push(i < 0 ? [] : I.within((await B.blocks([[p.id, i]]))[0], g)); } for (const n of I.every(L)) { const [gen, page] = S.pageAt(p, n); const d = V.docs.get(gen); if (d) out.push(`${d.file}:${page}`); } } return out.sort(); };
/** Everything that is saved, as one text: what must not be there isn't in it. */
const saved = async (D: Any) => { let s = ""; for (const st of ["meta", "docs", "jobs", "parts"]) s += JSON.stringify(D.all(NAME, st)); for (const r of D.all(NAME, "pages")) s += (await I.unpack(r.value)).text; for (const r of D.all(NAME, "grams")) for (const [g] of I.open(r.value)) s += `|${String.fromCharCode(Math.floor(g / 4294967296), Math.floor(g / 65536) % 65536, g % 65536)}`; return s; };

test("a PDF is found only when all of it was read", async () => {
  const { B } = await start(); await B.queue([{ file: "a", v: 1 }]); const [j] = await B.jobs(); await B.stage(j, { pages: await pagesOf(["the force of gravity"]), at: 2, of: 2, read: 1, left: {} }); assert.deepEqual(await at(B, "gravity"), []); await B.stage(j, { pages: await pagesOf(["and its mass"], 2), at: 3, of: 2, read: 2, left: {} });
  assert.equal(await B.publish(j, { state: "indexed" }), true); assert.deepEqual(await at(B, "gravity"), ["a:1"]); assert.deepEqual(await at(B, "its mass"), ["a:2"]); const [d] = await B.documents(); assert.equal(d.pages, 2); assert.equal(d.read, 2); assert.equal(d.v, 1); assert.ok(d.bytes > 0); assert.deepEqual(await B.jobs(), []);
});
test("the same PDF waits only once, a newer version takes the place of the older one, and what matters more goes first", async () => {
  const { B } = await start(); await B.queue([{ file: "a", v: 1 }, { file: "b", v: 1 }]); await B.queue([{ file: "a", v: 1 }, { file: "b", v: 1, first: 2 }]); assert.deepEqual((await B.jobs()).map((j: Any) => [j.file, j.v]), [["b", 1], ["a", 1]]); const was = (await B.jobs())[1].gen; await B.queue([{ file: "a", v: 2 }]); const j = (await B.jobs()).find((x: Any) => x.file === "a"); assert.equal(j.v, 2); assert.notEqual(j.gen, was); assert.equal(await B.queue([{ file: "a", v: 1 }]), 0, "an older one doesn't come back");
});
test("one that is read already isn't read again, unless it is asked for or the way to read has changed", async () => {
  const { B } = await start(); await read(B, "a", 1, ["words"]); assert.equal(await B.queue([{ file: "a", v: 1 }]), 0); assert.equal(await B.queue([{ file: "a", v: 1, again: true }]), 1); assert.deepEqual(await at(B, "words"), ["a:1"], "what is there stays until the new one is done"); const [j] = await B.jobs(); await B.stage(j, { pages: await pagesOf(["other words"]), at: 2, of: 1, read: 1, left: {} }); await B.publish(j, { state: "indexed" }); await B.sweep(); assert.deepEqual(await at(B, "words"), ["a:1"]); assert.equal((await B.usage()).pages, 1);
});
test("a job whose file changed, was taken away or isn't this person's any more saves nothing", async () => {
  for (const change of [(B: Any) => B.forget(["a"]), (B: Any) => B.clear(), (B: Any) => B.queue([{ file: "a", v: 2 }]), (B: Any) => B.claim("two@test.example")]) {
    const { B, D } = await start(); await B.queue([{ file: "a", v: 1 }]); const [j] = await B.jobs(), P = await pagesOf(["secret words"]); await B.stage(j, { pages: P, at: 2, of: 2, read: 1, left: {} }); await change(B); assert.equal(await B.stage(j, { pages: P, at: 3, of: 2, read: 2, left: {} }), false); assert.equal(await B.publish(j, { state: "indexed" }), false); assert.equal(await B.finish(j, { state: "failed" }), false); await B.sweep(); assert.doesNotMatch(await saved(D), /secret/); assert.deepEqual(await B.documents(), []);
  }
});
test("taken away, a PDF is gone from the results at once, and then from every list", async () => {
  const { B, D } = await start(); await read(B, "a", 1, ["zebra crossing", "quartz"]); await read(B, "b", 1, ["zebra and quagga"]); await B.tidy(); assert.equal((await B.view()).parts.length, 1, "they share one part"); await B.forget(["a"]); assert.deepEqual(await at(B, "zebra"), ["b:1"]); await B.sweep(); const s = await saved(D); assert.doesNotMatch(s, /quartz|crossing|\|qua.*\|rtz/); assert.doesNotMatch(s, /\|rtz|\|oss/); assert.match(s, /\|agg/); assert.deepEqual(await at(B, "zebra"), ["b:1"]); assert.deepEqual(await at(B, "quagga"), ["b:1"]); assert.equal((await B.usage()).pages, 1);
});
test("many small PDFs share a few parts, a big one has several, and all of it is found", async () => {
  const { B } = await start(); for (let i = 0; i < 40; i++) { await read(B, `f${i}`, 1, Array.from({ length: 10 }, (_, p) => `file ${i} page ${p} common word item${i}x${p}`)); await B.tidy(); } const V = await B.view(); assert.equal(V.parts.length, 2); assert.equal((await at(B, "common word")).length, 400); assert.deepEqual(await at(B, "item17x3"), ["f17:4"]);
  await B.queue([{ file: "big", v: 1 }]); const [j] = await B.jobs(); for (let a = 1; a <= 600; a += 64) { const L = Array.from({ length: Math.min(64, 601 - a) }, (_, i) => `big page number${a + i}z`); await B.stage(j, { pages: await pagesOf(L, a), at: a + L.length, of: 600, read: 600, left: {} }); } await B.publish(j, { state: "indexed" }); assert.deepEqual(await at(B, "number599z"), ["big:599"]); assert.deepEqual(await at(B, "number256z"), ["big:256"]); assert.deepEqual(await at(B, "number257z"), ["big:257"]); await B.tidy(); assert.ok((await B.view()).parts.every((p: Any) => p.n <= 256)); assert.equal((await B.view()).parts.length, 4, "1,000 pages are four parts"); assert.deepEqual(await at(B, "item39x9"), ["f39:10"]);
});
test("what was taken away counts until it is really gone: nothing else gets its room before that", async () => {
  const { B, D } = await start(), L = Array.from({ length: 40 }, (_, i) => `page ${i} ${Array.from({ length: 60 }, (_, k) => (i * 7919 + k * 104729).toString(36)).join(" ")}`); await read(B, "a", 1, L); const was = (await B.usage()).bytes; await B.forget(["a"]); const then = (await B.usage()).bytes; assert.ok(was - then <= 700, `${then} of ${was}, and its pages are still here: ${D.all(NAME, "pages").length}`); await B.setBudget(was + 3000);
  await B.queue([{ file: "b", v: 1 }]); const [j] = await B.jobs(), P = { pages: await pagesOf(L), at: 41, of: 40, read: 40, left: {} }; await assert.rejects(B.stage(j, P), (e: Any) => e.name === "PdfFull"); await B.sweep(); assert.ok((await B.usage()).bytes < 2000); assert.equal(await B.stage(j, P), true);
});
test("two that read the same job save each page only once", async () => {
  const { B, D } = await start(); await B.queue([{ file: "a", v: 1 }]); const [j] = await B.jobs(), one = { pages: await pagesOf(["alpha words"]), at: 2, of: 2, read: 1, left: {} }; assert.equal(await B.stage(j, one), true); assert.equal(await B.stage(j, one), false, "the one that is behind stops"); assert.equal(D.all(NAME, "parts").length, 1);
  await B.stage(j, { pages: await pagesOf(["beta words"], 2), at: 3, of: 2, read: 2, left: {} }); await B.publish(j, { state: "indexed" }); assert.deepEqual(await B.sweep(), []); assert.deepEqual(await at(B, "words"), ["a:1", "a:2"]);
});
test("a job that was cut off goes on where it was, with the letters of the pages that were read before", async () => {
  const { B, D } = await start(); await B.queue([{ file: "a", v: 1 }]); let [j] = await B.jobs(); await B.stage(j, { pages: await pagesOf(["first page alpha", "second page beta"]), at: 3, of: 4, read: 2, left: {} }); B.close();
  const C = (await start(D)).B; [j] = await C.jobs(); assert.equal(j.at, 3); assert.equal(j.pages, 4); await C.stage(j, { pages: await pagesOf(["third gamma", "fourth delta"], 3), at: 5, of: 4, read: 4, left: {} }); await C.publish(j, { state: "indexed" }); assert.deepEqual(await at(C, "alpha"), ["a:1"]); assert.deepEqual(await at(C, "delta"), ["a:4"]);
});
test("there is a limit, and when it is reached what was begun goes away again", async () => {
  const { B, D } = await start(); await read(B, "a", 1, ["some words here"]); const used = (await B.usage()).bytes; await B.setBudget(used + 2000); await B.queue([{ file: "b", v: 1 }]); const [j] = await B.jobs(), big = Array.from({ length: 30 }, (_, i) => Array.from({ length: 80 }, (_, k) => (i * 7919 + k * 104729).toString(36)).join(" "));
  await assert.rejects(B.stage(j, { pages: await pagesOf(big), at: 31, of: 60, read: 30, left: {} }), (e: Any) => e.name === "PdfFull"); assert.equal(await B.finish(j, { state: "storage-full", need: 9000 }), true); await B.sweep(); const u = await B.usage(); const left = (await B.documents()).find((d: Any) => d.file === "b").bytes; assert.ok(u.bytes - used - left > 0 && u.bytes - used - left <= 700, `${u.bytes} of ${used}: only the line that says what became of it may be left`); assert.equal(D.all(NAME, "jobs").length, 0); assert.equal(u.budget, used + 2000); assert.equal((await B.documents()).find((d: Any) => d.file === "b").state, "storage-full"); assert.deepEqual(await at(B, "some words"), ["a:1"], "what was there stays"); assert.equal(D.all(NAME, "pages").length, 1);
});
test("no room on the device: nothing is half saved", async () => { const { B, D } = await start(); await read(B, "a", 1, ["some words here"]); await B.queue([{ file: "b", v: 1 }]); const [j] = await B.jobs(); D.full(D.size() + 50); await assert.rejects(B.stage(j, { pages: await pagesOf(["x".repeat(50) + " more", "another page"]), at: 3, of: 2, read: 2, left: {} }), (e: Any) => e.name === "PdfFull"); D.full(Infinity); assert.equal(D.all(NAME, "pages").length, 1); assert.equal((await B.jobs())[0].at, 1); });
test("what belongs to someone else is never there: another person begins with nothing", async () => { const { B, D } = await start(); await read(B, "a", 1, ["private words"]); await B.setBudget(5 * MB); await B.claim("two@test.example"); assert.deepEqual(await B.documents(), []); assert.deepEqual(await at(B, "private"), []); assert.doesNotMatch(await saved(D), /private|one@/); assert.equal((await B.usage()).budget, 25 * MB); });
test("one person coming back finds theirs", async () => { const { B, D } = await start(); await read(B, "a", 1, ["my words"]); B.close(); const C = (await start(D)).B; assert.deepEqual(await at(C, "my words"), ["a:1"]); });
test("clearing takes everything but the settings, also what a job has begun", async () => { const { B, D } = await start(); await read(B, "a", 1, ["some words"]); await B.setBudget(9 * MB); await B.queue([{ file: "b", v: 1 }]); const [j] = await B.jobs(); await B.stage(j, { pages: await pagesOf(["other things"]), at: 2, of: 9, read: 1, left: {} }); await B.clear(); for (const s of ["docs", "jobs", "pages", "parts", "grams"]) assert.equal(D.all(NAME, s).length, 0, s); const u = await B.usage(); assert.equal(u.bytes, 0); assert.equal(u.budget, 9 * MB); });
test("two tabs: one sees what the other saved, and a search notices that its parts were put together meanwhile", async () => { const { B, D } = await start(), C = (await start(D)).B; await read(B, "a", 1, ["alpha words"]); await read(B, "b", 1, ["beta words"]); assert.deepEqual(await at(C, "words"), ["a:1", "b:1"]); const V = await C.view(), was = V.parts[0].id; await B.tidy(); assert.deepEqual(await C.blocks([[was, 0]]), [null], "it is gone, and that is said"); assert.deepEqual(await at(C, "words"), ["a:1", "b:1"]); });

/* ---------- databases that aren't as they should be ---------- */
const make = (D: Any, version: number, more: (d: any) => void = () => {}) => new Promise<any>((ok) => { const r = D.indexedDB.open(NAME, version); r.onupgradeneeded = () => more(r.result); r.onsuccess = () => ok(r.result); });
test("one from an older version begins again, and a PDF is only read anew", async () => { const D = databases(); (await make(D, 1, (d) => { d.createObjectStore("old").put("old words", 1); })).close(); const { B } = await start(D); assert.ok(!(D as Any).all(NAME, "old").length); await read(B, "a", 1, ["new words"]); assert.deepEqual(await at(B, "new words"), ["a:1"]); });
test("one from a newer version is left alone, and that is said", async () => { const D = databases(); (await make(D, 99, (d) => { d.createObjectStore("later").put("x", 1); })).close(); const B = S.open({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange }); await assert.rejects(B.claim(ME), (e: Any) => e.name === "PdfNoStore"); assert.equal(D.all(NAME, "later").length, 1); });
test("an old tab that keeps the old one open doesn't hang this page", async () => { const D = databases(); await make(D, 1); const B = S.open({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange, patience: 30 }); await assert.rejects(B.claim(ME), (e: Any) => e.name === "PdfNoStore"); });
test("no database at all is said, not thrown at the page", async () => { const D = databases(); D.shut(); const B = S.open({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange }); await assert.rejects(B.claim(ME), (e: Any) => e.name === "PdfNoStore"); await assert.rejects(S.open({ indexedDB: undefined, IDBKeyRange: undefined }).claim(ME), (e: Any) => e.name === "PdfNoStore"); D.shut(false); await B.claim(ME); assert.deepEqual(await B.documents(), [], "and it is tried again the next time"); });
test("deleted under it by another tab, it closes, and says so", async () => { const { B, D } = await start(); let told = 0; B.gone(() => told++); await new Promise<void>((ok) => { const r = D.indexedDB.deleteDatabase(NAME); r.onsuccess = () => ok(); }); assert.equal(told, 1); assert.equal(D.has(NAME), false); });
test("a damaged record takes only its own PDF away", async () => {
  const { B, D } = await start(); await read(B, "a", 1, ["alpha words"]); await read(B, "b", 1, ["beta words"]); await B.tidy(); D.break(NAME, "docs", "a"); assert.deepEqual((await B.documents()).map((d: Any) => d.file), ["b"]); await B.sweep(); assert.deepEqual(await at(B, "words"), ["b:1"]); assert.equal(D.all(NAME, "docs").length, 1, "the damaged record is gone, and the PDF can be read again"); const [p] = D.all(NAME, "pages"); D.break(NAME, "pages", p.key); assert.deepEqual(await B.pages([p.key]), [null]);
});
test("a part that can't be read: its PDFs are read again, the others are still found", async () => {
  const { B, D } = await start(); await read(B, "a", 1, ["alpha words"]); await read(B, "b", 1, ["beta words"]); const V = await B.view(); D.break(NAME, "grams", [V.parts[0].id, 0]); const lost = await B.mend(V.parts[0].id); assert.deepEqual(lost, ["a"]); assert.deepEqual((await B.documents()).map((d: Any) => d.file), ["b"]); await B.sweep(); assert.deepEqual(await at(B, "words"), ["b:1"]);
});
test("a page that stops everything is counted, and one that was read starts the count again; what was asked for stays asked for", async () => {
  const { B } = await start(); await B.queue([{ file: "a", v: 1, asked: true }]); const [j] = await B.jobs(); assert.equal(j.asked, true); assert.equal(await B.tried(j), 1); assert.equal(await B.tried(j), 2); await B.stage(j, { pages: await pagesOf(["words"]), at: 2, of: 3, read: 1, left: {} }); assert.equal(await B.tried(j), 1); await B.queue([{ file: "a", v: 1 }]); assert.equal((await B.jobs())[0].asked, true); await B.queue([{ file: "b", v: 1 }]); assert.equal((await B.jobs()).find((x: Any) => x.file === "b").asked, false);
});
test("a PDF that someone took out of the search isn't put in the line again by itself", async () => { const { B } = await start(); await read(B, "a", 1, ["words"]); await B.mark([{ file: "a", v: 1 }], "not-indexed"); assert.deepEqual(await at(B, "words"), []); const [d] = await B.documents(); assert.equal(d.state, "not-indexed"); assert.equal(d.gen, 0); assert.equal(await B.queue([{ file: "a", v: 1 }]), 0); assert.equal(await B.queue([{ file: "a", v: 1, again: true }]), 1); });

test("a saved checkpoint from the previous extraction format starts again on page one", async () => {
  const { B, D } = await start();
  await B.queue([{ file: "older", v: 7, asked: true }]);
  const [j] = await B.jobs();
  await B.stage(j, { pages: await pagesOf(["previous format"]), at: 2, of: 3, read: 1, left: {} });
  D.all(NAME, "jobs")[0].value.made = S.MADE - 1;
  await B.sweep();
  const [fresh] = await B.jobs();
  assert.notEqual(fresh.gen, j.gen);
  assert.deepEqual([fresh.v, fresh.at, fresh.made, fresh.read, fresh.bytes, fresh.asked], [7, 1, S.MADE, 0, 0, true]);
  assert.equal(D.all(NAME, "pages").length, 0);
  assert.equal(await B.publish(j, { state: "indexed" }), false);
});
