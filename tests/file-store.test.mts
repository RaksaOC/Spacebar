/* When the list of files is read and which one counts (HubFiles.watch in src/frontend/shared/core/file-store.ts): without a database, and with a clock that the test turns. Run with: node --test tests/*.test.mts */
import assert from "node:assert/strict";
import { test } from "node:test";
import { load, page } from "./load.mts";

type Any = Record<string, any>;
const calm = async () => { for (let i = 0; i < 20; i++) await Promise.resolve(); };
/** A page with the files in it. Every look at them waits until the test answers it: reads[i].ok(list) or .no(). */
function files() {
  let now = 1000, id = 0; const timers = new Map<number, [number, () => void]>(), reads: { ok: (names: string[]) => Promise<void>; no: () => Promise<void> }[] = [], shown: string[][] = [], on: Any = {}, tabs: Any[] = [], local: Record<string, string> = {};
  const w = page({ localStorage: { getItem: (k: string) => local[k] ?? null }, document: { addEventListener() {} }, navigator: {}, addEventListener: (n: string, f: unknown) => { on[n] = f; }, Date: { now: () => now }, setTimeout: (f: () => void, ms = 0) => { timers.set(++id, [now + ms, f]); return id; }, clearTimeout: (n: number) => { timers.delete(n); }, BroadcastChannel: class { onmessage: ((e: unknown) => void) | null = null; shut = false; said: unknown[] = []; constructor() { tabs.push(this); } postMessage(x: unknown) { this.said.push(x); } close() { this.shut = true; } } });
  const H = load(w, "shared/core/file-store.ts").HubFiles as Any; H.all = () => new Promise((ok, no) => { reads.push({ ok: (names) => { ok(names.map((name) => ({ id: name, name }))); return calm(); }, no: () => { no(new Error("the disk is busy")); return calm(); } }); });
  return {
    H, reads, shown, on, tabs, local, put: (L: Any[]) => { shown.push(L.map((f) => f.name)); }, /** Another tab says that it has changed this file, or only that it has changed something. */
    told: (file?: string) => { tabs.at(-1)!.onmessage({ data: file || 1 }); return calm(); }, left: () => timers.size,
    /** Turns the clock on, and lets go off what is due. */
    async go(ms: number) { const end = now + ms; for (;;) { const next = [...timers].filter(([, [t]]) => t <= end).sort((a, b) => a[1][0] - b[1][0])[0]; if (!next) break; timers.delete(next[0]); now = Math.max(now, next[1][0]); next[1][1](); await calm(); } now = end; await calm(); },
  };
}

test("the list is read once, shown, and whoever asked goes on", async () => {
  const f = files(), look = f.H.watch(f.put); assert.equal(f.reads.length, 0, "not before it is asked for"); let n = 0; look().then(() => n++); look().then(() => n++); assert.equal(f.reads.length, 1, "nothing changed in between: one look is enough"); await calm(); assert.equal(n, 0);
  await f.reads[0].ok(["one"]); assert.deepEqual(f.shown, [["one"]]); assert.equal(n, 2); await f.go(60000); assert.equal(f.reads.length, 1, "and not again by itself");
});
test("a list that was read before another tab changed something is never shown after the one from then", async () => {
  const f = files(), look = f.H.watch(f.put); let ready = 0; look().then(() => ready++); await f.told(); await f.go(60); assert.equal(f.reads.length, 2); await f.reads[1].ok(["new"]); assert.deepEqual(f.shown, [["new"]]); assert.equal(ready, 1, "the page doesn't wait for the old one"); await f.reads[0].ok(["old"]); assert.deepEqual(f.shown, [["new"]]); await f.go(60000); assert.equal(f.reads.length, 2);
});
test("nor is it shown for a moment, when it comes first", async () => {
  const f = files(), look = f.H.watch(f.put); let ready = 0; look().then(() => ready++); await f.told(); await f.reads[0].ok(["old"]); assert.deepEqual(f.shown, []); assert.equal(ready, 0); await f.go(60); await f.reads.at(-1)!.ok(["new"]); assert.deepEqual(f.shown, [["new"]]); assert.equal(ready, 1); await f.go(60000); assert.equal(f.reads.length, 2, "one look too many at most");
});
test("what this page writes itself counts as a change too, and without another tab", async () => {
  for (const write of [(H: Any) => H.meta("a", { name: "b" }), (H: Any) => H.put({ id: "a", name: "b" }), (H: Any) => H.write("a", { size: 1 }), (H: Any) => H.del("a")]) { const f = files(), look = f.H.watch(f.put); look(); write(f.H).catch(() => {}); await calm(); await f.reads[0].ok(["old"]); assert.deepEqual(f.shown, []); assert.equal(f.reads.length, 2); await f.reads[1].ok(["new"]); assert.deepEqual(f.shown, [["new"]]); }
});
test("a burst of changes is one look, and one that never ends doesn't keep the page waiting", async () => {
  const f = files(), look = f.H.watch(f.put); look(); await f.reads[0].ok(["first"]); for (let i = 0; i < 50; i++) await f.told(); await f.go(60); assert.equal(f.reads.length, 2); await f.reads[1].ok(["second"]); assert.deepEqual(f.shown, [["first"], ["second"]]);
  const g = files(), see = g.H.watch(g.put); let ready = 0; see().then(() => ready++); let i = 0, n = 0; for (; i < 200; i++) { await g.told(); await g.go(10); while (n < g.reads.length - 1) await g.reads[n++].ok([`list ${n}`]); } /* two seconds of it, with every look slower than what changes */
  assert.equal(ready, 1, "the page goes on meanwhile"); assert.deepEqual(g.shown, [], "and no list that is known to be an old one is shown for it"); assert.ok(g.reads.length > 2, "it is still looked for"); assert.ok(g.reads.length < 50, `${g.reads.length} looks`);
  await g.go(1000); while (n < g.reads.length) { await g.reads[n++].ok([`list ${n}`]); await g.go(1000); } assert.deepEqual(g.shown, [[`list ${g.reads.length}`]], "once it is over only the newest is, and by itself"); const at = g.reads.length; await g.go(60000); assert.equal(g.reads.length, at, "and then it is quiet"); assert.equal(g.left(), 0);
});
test("a look that fails keeps what there is, lets the page go on and is tried again three times, no more", async () => {
  const f = files(), look = f.H.watch(f.put); look(); await f.reads[0].ok(["one"]); await f.told(); await f.go(60); let went = 0; look().then(() => went++); for (let i = 1; i < f.reads.length; i++) { await f.reads[i].no(); await f.go(20000); } assert.equal(went, 1); assert.deepEqual(f.shown, [["one"]]); assert.equal(f.reads.length, 5); await f.go(3600000); assert.equal(f.reads.length, 5); assert.equal(f.left(), 0);
  await f.told(); await f.go(60); await f.reads[5].ok(["two"]); assert.deepEqual(f.shown.at(-1), ["two"], "the next change brings it back"); await f.told(); await f.go(60); await f.reads[6].no(); await f.go(1000); assert.equal(f.reads.length, 8, "and it may fail again");
});
test("the first look fails: the page goes on with no files, and gets them a moment later", async () => {
  const f = files(), look = f.H.watch(f.put); let went = 0; look().then(() => went++); await f.reads[0].no(); assert.equal(went, 1); assert.deepEqual(f.shown.flat(), []); await f.go(1000); await f.reads[1].ok(["one"]); assert.deepEqual(f.shown.at(-1), ["one"]); await f.go(60000); assert.equal(f.reads.length, 2);
});
test("someone else is signed in when the list comes: it isn't shown, and when theirs can't be read there is none", async () => {
  const f = files(); f.local["sync:was"] = "first@test.example"; const look = f.H.watch(f.put); look(); await f.reads[0].ok(["theirs"]); look(); f.local["sync:was"] = "other@test.example"; await f.reads[1].ok(["still theirs"]); assert.deepEqual(f.shown, [["theirs"]]); assert.equal(f.reads.length, 3); await f.reads[2].no(); assert.deepEqual(f.shown.at(-1), [], "nothing of the first one stays");
});
test("a page that comes back from the history looks again", async () => {
  const f = files(), look = f.H.watch(f.put); look(); await f.reads[0].ok(["one"]); f.on.pagehide(); assert.ok(f.tabs[0].shut); f.on.pageshow({ persisted: true }); assert.equal(f.tabs.length, 2); assert.equal(f.reads.length, 2); await f.reads[1].ok(["two"]); assert.deepEqual(f.shown.at(-1), ["two"]);
});
test("the page goes on after a second without a list, and one from before a change isn't shown then either", async () => {
  const f = files(), look = f.H.watch(f.put); let ready = 0; look().then(() => ready++); await f.told(); await f.go(60); assert.equal(f.reads.length, 2); await f.go(800); assert.equal(ready, 0); await f.go(200); assert.equal(ready, 1, "it doesn't wait for a slow disk"); await f.go(5000);
  await f.reads[0].ok(["old"]); assert.deepEqual(f.shown, [], "late, and still an old one"); let again = 0; look().then(() => again++); assert.equal(f.reads.length, 2, "the look for the new one is still under way"); await calm(); assert.equal(again, 0); await f.go(20000); await f.reads[1].ok(["new"]); assert.deepEqual(f.shown, [["new"]], "the new one is, whenever it comes"); assert.equal(again, 1); assert.equal(ready, 1); await f.go(60000); assert.equal(f.reads.length, 2); assert.equal(f.left(), 0);
});
test("a file that is renamed again and again while the list is read: only the last name is shown", async () => {
  const f = files(), look = f.H.watch(f.put); look(); for (const name of ["second", "third", "fourth"]) { await f.told("a"); await f.go(60); await f.reads[f.reads.length - 1].ok([name]); await f.told("a"); await f.go(5); } assert.deepEqual(f.shown, [["second"], ["third"], ["fourth"]], "each was the newest when it was read");
  const g = files(), see = g.H.watch(g.put); see(); await g.told("a"); await g.go(60); await g.told("a"); await g.go(60); await g.told("a"); await g.go(60); assert.equal(g.reads.length, 2, "never more than two looks at once"); await g.reads[0].ok(["first"]); await g.reads[1].ok(["second"]); assert.deepEqual(g.shown, []); await g.go(1000); assert.equal(g.reads.length, 3); await g.reads[2].ok(["last"]); assert.deepEqual(g.shown, [["last"]]); await g.go(60000); assert.equal(g.reads.length, 3);
});
test("someone else signs in while two slow looks are under way: theirs begins at once, and nothing of the first one is shown", async () => {
  const f = files(); f.local["sync:was"] = "first@test.example"; const look = f.H.watch(f.put); look(); await f.told(); await f.go(60); assert.equal(f.reads.length, 2); f.local["sync:was"] = "other@test.example"; let ready = 0; look().then(() => ready++); assert.equal(f.reads.length, 3, "it doesn't wait for them"); await f.reads[1].ok(["theirs"]); await f.reads[0].ok(["theirs, before"]); assert.deepEqual(f.shown, []); await f.reads[2].ok(["mine"]); assert.deepEqual(f.shown, [["mine"]]); assert.equal(ready, 1); await f.go(60000); assert.deepEqual(f.shown, [["mine"]]); assert.equal(f.reads.length, 3);
});
test("a file that another tab has changed is known to be an old one until the list is read again, and one that was changed here isn't", async () => {
  const f = files(), look = f.H.watch(f.put); look(); await f.reads[0].ok(["a", "b"]); assert.equal(f.H.old("a"), false); await f.told("a"); assert.equal(f.H.old("a"), true, "at once"); assert.equal(f.H.old("b"), false); await f.go(60); await f.told("b"); await f.reads[1].ok(["a", "b"]); assert.equal(f.H.old("b"), true, "that list was read before it changed"); await f.go(1000); await f.reads[2].ok(["a", "b"]); assert.equal(f.H.old("a"), false); assert.equal(f.H.old("b"), false);
  await f.told("a"); await f.go(60); for (let i = 3; i < 7; i++) { await f.reads[i].no(); await f.go(10000); } assert.equal(f.H.old("a"), true, "and as long as it can't be read"); f.H.meta("b", { name: "c" }).catch(() => {}); await calm(); assert.equal(f.H.old("b"), false, "this page knows it");
});
test("the look for the new list fails while the one from before is still under way: it is tried again", async () => {
  const f = files(), look = f.H.watch(f.put); let ready = 0; look().then(() => ready++); await f.told(); await f.go(60); await f.reads[1].no(); assert.equal(ready, 1); await f.go(1000); assert.equal(f.reads.length, 3); await f.reads[0].ok(["old"]); await f.reads[2].ok(["new"]); assert.deepEqual(f.shown.filter((x) => x.length), [["new"]]); await f.go(60000); assert.equal(f.reads.length, 3); assert.equal(f.left(), 0);
  const g = files(), see = g.H.watch(g.put); see(); await g.told(); await g.go(60); await g.reads[1].ok(["new"]); let again = 0; see().then(() => again++); assert.equal(g.reads.length, 3, "asked for again, it is read again, whatever is still under way"); await g.reads[2].ok(["newer"]); assert.equal(again, 1); await g.reads[0].ok(["old"]); assert.deepEqual(g.shown, [["new"], ["newer"]]);
});
