/* What is in a file and which version that is have to come from the same record (src/frontend/shared/core/file-store.ts), and a look at what is here never asks the network. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { databases } from "./idb.mts";
import { load, page } from "./load.mts";

type Any = Record<string, any>;
const ME = "one@test.example", OTHER = "two@test.example", wait = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
/** A tab. Two with the same databases are two tabs of one browser. */
function tab(D = databases(), o: { me?: string; local?: Record<string, string>; fetch?: (url: string) => Promise<Response>; lines?: Set<Any> } = {}) {
  const asked: string[] = [], lines = o.lines || new Set<Any>(), local = o.local || {}, events: Record<string, (e: Any) => void> = {};
  const w = page({ indexedDB: D.indexedDB, IDBKeyRange: D.IDBKeyRange, localStorage: { getItem: (k: string) => local[k] ?? null, key: () => null, length: 0 }, document: { addEventListener() {} }, navigator: {}, addEventListener(k: string, f: (e: Any) => void) { events[k] = f; }, StudyHubSync: { user: () => (o.me ? { email: o.me } : null) }, fetch: (u: string) => { asked.push(u); return o.fetch ? o.fetch(u) : Promise.reject(new Error("offline")); },
    BroadcastChannel: class { onmessage: ((e: unknown) => void) | null = null; constructor() { lines.add(this); } postMessage(data: unknown) { for (const x of lines) if (x !== this) setTimeout(() => x.onmessage?.({ data }), 0); } close() { lines.delete(this); } } });
  return { H: load(w, "shared/core/file-store.ts").HubFiles as Any, asked, D, lines, local, events };
}
const pdf = (s: string) => new Blob([s], { type: "application/pdf" }), put = (D: Any, r: Any) => new Promise<void>((ok, no) => { const q = D.indexedDB.open("hub-workspace", 1); q.onupgradeneeded = () => q.result.createObjectStore("files", { keyPath: "id" }); q.onsuccess = () => { const t = q.result.transaction("files", "readwrite"); t.objectStore("files").put(r); t.oncomplete = () => { q.result.close(); ok(); }; t.onabort = () => no(t.error); }; });
const rec = (more: Any = {}) => ({ id: "f1", name: "Physics.pdf", type: "application/pdf", size: 3, folder: "", created: 5, updated: 10, mu: 10, v: 10, up: 10, own: ME, ...more });
const answer = (body: string, v: number) => async () => new Response(body, { headers: { "x-v": String(v) } });

/* ---------- what came from the account ---------- */
test("a file that was fetched comes with the version of what is in it", async () => {
  const t = tab(undefined, { me: ME, fetch: answer("new bytes", 99) }); await put(t.D, rec({ away: 1 })); const r = await t.H.get("f1");
  assert.equal(await r.blob.text(), "new bytes"); assert.equal(r.v, 99); assert.equal(r.up, 99); assert.equal(r.size, 9); assert.equal("away" in r, false); const kept = await t.H.get("f1"); assert.equal(kept.v, 99); assert.equal(t.asked.length, 1, "and it is here now");
});
test("a name that changed while it was fetched comes along", async () => {
  let go = () => {}; const t = tab(undefined, { me: ME, fetch: () => new Promise((ok) => { go = () => ok(new Response("bytes", { headers: { "x-v": "99" } })); }) }); await put(t.D, rec({ away: 1 })); const got = t.H.get("f1"); await wait(20); await t.H.meta("f1", { name: "Renamed.pdf" }); go(); const r = await got; assert.equal(r.name, "Renamed.pdf"); assert.equal(r.v, 99);
});
test("what was written here meanwhile wins, with its own version", async () => {
  let go = () => {}; const t = tab(undefined, { me: ME, fetch: () => new Promise((ok) => { go = () => ok(new Response("theirs", { headers: { "x-v": "99" } })); }) }); await put(t.D, rec({ away: 1 })); const got = t.H.get("f1"); await wait(20); const mine = await t.H.write("f1", pdf("mine")); go(); const r = await got; assert.equal(await r.blob.text(), "mine"); assert.equal(r.v, mine.v);
});
test("an answer that is older than what the account is known to have isn't kept as the new one", async () => {
  const t = tab(undefined, { me: ME, fetch: answer("old bytes", 50) }); await put(t.D, rec({ v: 80, up: 80, away: 1 })); const r = await t.H.get("f1"); assert.equal(await r.blob.text(), "old bytes", "it still opens"); assert.equal(r.v, 50, "as what it is"); const p = await t.H.peek("f1"); assert.equal(p.state, "away"); assert.equal(p.blob, undefined);
});
test("with no room to keep it, it still says which version it is", async () => {
  const t = tab(undefined, { me: ME, fetch: answer("x".repeat(5000), 99) }); await put(t.D, rec({ away: 1 })); t.D.full(t.D.size() + 100); const r = await t.H.get("f1"); assert.equal(r.blob.size, 5000); assert.equal(r.v, 99);
});
test("a file that was deleted while it was fetched is gone", async () => {
  let go = () => {}; const t = tab(undefined, { me: ME, fetch: () => new Promise((ok) => { go = () => ok(new Response("bytes", { headers: { "x-v": "99" } })); }) }); await put(t.D, rec({ away: 1 })); const got = t.H.get("f1"); await wait(20); await t.H.del("f1"); go(); assert.equal(await got, undefined);
});

/* ---------- only what is here ---------- */
test("a look says what there is, and never asks the network", async () => {
  const t = tab(undefined, { me: ME, fetch: answer("never", 1) }), D = t.D;
  for (const [id, more] of Object.entries({ here: { blob: pdf("abc") }, cloud: { away: 1 }, stale: { blob: pdf("old"), up: 20 }, behind: { blob: pdf("old"), away: 1 }, trashed: { blob: pdf("abc"), trashed: 5 }, gone: { gone: 1 }, theirs: { blob: pdf("abc"), own: OTHER }, guest: { blob: pdf("abc"), own: "guest" }, loose: { blob: pdf("abc"), own: undefined }, agent: { blob: pdf("abc"), agent: 1 }, note: { blob: pdf("abc"), att: true }, hurt: { blob: "not a file" }, lost: {} } as Record<string, Any>)) await put(D, rec({ id, ...more }));
  const state = async (id: string) => (await t.H.peek(id)).state; assert.deepEqual(await Promise.all(["here", "cloud", "stale", "behind", "trashed", "gone", "theirs", "guest", "loose", "agent", "note", "hurt", "lost", "nothing"].map(state)), ["here", "away", "stale", "stale", "trashed", "gone", "other", "here", "other", "other", "other", "broken", "broken", "none"]);
  const p = await t.H.peek("here"); assert.equal(await p.blob.text(), "abc"); assert.equal(p.v, 10); assert.equal(p.size, 3); for (const id of ["cloud", "stale", "trashed", "theirs", "hurt"]) assert.equal((await t.H.peek(id)).blob, undefined, id); assert.equal((await t.H.peek("theirs")).name, undefined, "nothing of someone else's file"); assert.deepEqual(t.asked, []);
});
test("the version of a record from before there were versions is the same one everywhere", async () => { const t = tab(undefined, { me: "" }); await put(t.D, rec({ own: "guest", v: undefined, up: undefined, updated: 7, created: 9, blob: pdf("abc") })); assert.equal((await t.H.peek("f1")).v, 9); assert.equal((await t.H.shelf())[0].v, 9); });
test("a damaged record, or no database at all, is said and not thrown", async () => {
  const t = tab(undefined, { me: ME }); await put(t.D, rec({ blob: pdf("abc") })); t.D.break("hub-workspace", "files", "f1"); assert.equal((await t.H.peek("f1")).state, "broken");
  const D = databases(); D.shut(); const u = tab(D, { me: ME }); assert.equal((await u.H.peek("f1")).state, "broken"); assert.equal(await u.H.shelf(), null, "no list, which isn't an empty one"); const none = tab({ ...databases(), indexedDB: undefined as any }, { me: ME }); assert.equal((await none.H.peek("f1")).state, "broken"); assert.deepEqual([...t.asked, ...u.asked, ...none.asked], []);
});
test("the shelf has every file of this person with its state, and nothing that is in them", async () => {
  const t = tab(undefined, { me: ME }); for (const r of [rec({ id: "a", blob: pdf("abc") }), rec({ id: "b", away: 1 }), rec({ id: "c", own: OTHER, blob: pdf("x") }), rec({ id: "d", trashed: 3, blob: pdf("x") }), rec({ id: "e", gone: 1 }), rec({ id: "f", att: true, blob: pdf("x") })]) await put(t.D, r);
  const L = await t.H.shelf(); assert.deepEqual(L.map((x: Any) => [x.id, x.state]), [["a", "here"], ["b", "away"], ["d", "trashed"]]); assert.ok(L.every((x: Any) => !("blob" in x))); const some = await t.H.shelf(["b", "c", "zz"]); assert.deepEqual(some.map((x: Any) => x.id), ["b"]); assert.deepEqual(t.asked, []);
});
test("one damaged record doesn't hide the other files", async () => { const t = tab(undefined, { me: ME }); await put(t.D, rec({ id: "a", blob: pdf("abc") })); await put(t.D, rec({ id: "b", blob: pdf("abc") })); t.D.break("hub-workspace", "files", "a"); assert.deepEqual((await t.H.shelf()).map((x: Any) => [x.id, x.state]), [["a", "broken"], ["b", "here"]]); });
test("whose files are shown here, also when the session ended by itself", () => { assert.equal(tab(undefined, { me: ME }).H.who(), ME); assert.equal(tab(undefined, { local: { "sync:was": ME } }).H.who(), ME); assert.equal(tab().H.who(), "guest"); });

/* ---------- hearing of changes ---------- */
test("whoever listens hears which file changed, here and in another tab, and the list's own listener still does", async () => {
  const a = tab(undefined, { me: ME }), b = tab(a.D, { me: ME, lines: a.lines }), here: string[] = [], there: string[] = []; const off = a.H.heard((id: string) => here.push(id)); b.H.heard((id: string) => there.push(id)); let lists = 0; b.H.on = () => lists++;
  await a.H.put({ id: "n1", name: "N.pdf", type: "application/pdf", size: 1, blob: pdf("x") }); await wait(90); assert.deepEqual(here, ["n1"]); assert.deepEqual(there, ["n1"]); assert.equal(lists, 1);
  await a.H.meta("n1", { name: "M.pdf" }); await a.H.write("n1", pdf("yy")); await a.H.del("n1"); await wait(20); assert.deepEqual(here, ["n1", "n1", "n1", "n1"]); off(); await a.H.put({ id: "n2", name: "N.pdf", blob: pdf("x") }); await wait(20); assert.equal(here.length, 4); assert.equal(there.length, 5);
});
test("a file that came from the account is told of too: it can be read here now", async () => { const t = tab(undefined, { me: ME, fetch: answer("new bytes", 99) }), L: string[] = []; await put(t.D, rec({ away: 1 })); t.H.heard((id: string) => L.push(id)); await t.H.get("f1"); await wait(5); assert.deepEqual(L, ["f1"]); });
test("a page that was put away and is shown again tells that any file can have changed meanwhile", async () => { const t = tab(undefined, { me: ME }), L: string[] = []; t.H.heard((id: string) => L.push(id)); t.events.pagehide({}); assert.equal(t.lines.size, 0); t.events.pageshow({ persisted: true }); assert.equal(t.lines.size, 1); assert.deepEqual(L, [""]); });
test("one listener that fails doesn't keep the others from hearing it, and what went wrong is said", async (c) => { const said = c.mock.method(console, "error", () => {}), t = tab(undefined, { me: ME }), L: string[] = []; t.H.heard(() => { throw new Error("no"); }); t.H.heard((id: string) => L.push(id)); await t.H.put({ id: "n1", name: "N.pdf", blob: pdf("x") }); assert.deepEqual(L, ["n1"]); assert.equal(said.mock.callCount(), 1); });
