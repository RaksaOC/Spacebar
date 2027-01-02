/* The search in PDFs next to the search of the workspace (src/frontend/features/pdf-search/pdf-find.ts), with an engine that answers when the test says so. Run with: node --test tests/*.test.mts */
import assert from "node:assert/strict";
import { test } from "node:test";
import { load, page } from "./load.mts";

type Any = Record<string, any>;
const wait = (ms = 0) => new Promise((ok) => setTimeout(ok, ms));
/* the page's times are forty times shorter here */
const FAST = 40;
const cut = () => new DOMException("Stopped", "AbortError");

/** A page with both searches. Each question to the engine waits in asked until the test answers it, or is answered by auto. */
function world(o: Any = {}) {
  const files = new Map<string, Any>(), ears = new Set<(id: string) => void>(), subs = new Set<() => void>(), on: Record<string, Set<(e: Any) => void>> = {}, asked: Any[] = [], shown: Any[] = [], timers = new Set<unknown>();
  const W: Any = { files, asked, shown, on: o.on ?? true, who: "me", project: o.project, rev: "0.1", coverage: 0, checks: [] as string[], auto: null as null | ((q: string, o: Any, n: number) => Any), list: [] as Any[], folders: { "": "", f1: "p1", f2: "p2" } as Any, ears, subs, timers };
  W.file = (id: string, more: Any = {}) => { files.set(id, { id, name: `${id}.pdf`, type: "application/pdf", folder: "", updated: 10, v: 1, state: "here", ...more }); return files.get(id); };
  W.heard = (id = "") => { for (const f of [...ears]) f(id); }; W.told = () => { for (const f of [...subs]) f(); }; W.fire = (t: string, e: Any = {}) => { for (const f of [...(on[t] || [])]) f({ type: t, ...e }); };
  W.hooks = () => ears.size + subs.size + Object.values(on).reduce((n, s) => n + s.size, 0);
  const copy = (f: Any) => ({ ...f });
  const window = page({
    performance: { now: () => performance.now() * FAST },
    addEventListener: (t: string, f: any) => { (on[t] ||= new Set()).add(f); }, removeEventListener: (t: string, f: any) => { on[t]?.delete(f); }, navigator: { get onLine() { return !W.offline; } },
    setTimeout: (f: () => void, ms = 0) => { const t = setTimeout(() => { timers.delete(t); f(); }, ms / FAST); timers.add(t); return t; }, clearTimeout: (t: any) => { timers.delete(t); clearTimeout(t); },
    HubFiles: { who: () => W.who, heard: (f: any) => { ears.add(f); return () => ears.delete(f); }, shelf: async (ids?: string[]) => { W.shelves = (W.shelves || 0) + 1; const snapshot = (ids || [...files.keys()]).map((i) => files.get(i)).filter((f) => f && !/none|other|gone/.test(f.state)).map((f) => copy(f!)); await W.slowShelf?.(); return snapshot; }, peek: async (id: string) => { await W.slowPeek?.(); const f = files.get(id); return f ? { ...copy(f), ...(f.state === "here" ? { blob: { of: id, v: f.v } } : {}) } : { id, state: "none" }; } },
    ...(o.facade === false ? {} : { HubPdfSearch: {
      supported: o.supported ?? true, enabled: () => W.on, paused: () => W.cover === "paused", subscribe: (f: any) => { subs.add(f); return () => subs.delete(f); }, getRevision: async () => W.rev, getDocumentStatus: async (id: string) => { W.checks.push(id); return { state: W.status?.[id] || "indexed" }; }, getIndexCoverage: async () => { W.coverage++; return { state: W.cover || "ready", paused: W.cover === "paused" }; },
      search: (q: string, x: Any) => new Promise((ok, no) => { const a: Any = { q, o: x, over: false, ok: (r: Any) => { a.over = true; ok({ state: "ok", hits: [], hasMore: false, partial: false, indexedDocuments: 1, eligibleDocuments: 1, elapsedMs: 1, revision: W.rev, ...r }); }, no: (e: unknown) => { a.over = true; no(e); } }; x.signal?.addEventListener("abort", () => { if (!W.deaf) a.no(cut()); a.cut = true; }); asked.push(a); if (W.auto) { const r = W.auto(q, x, asked.length - 1); if (r) queueMicrotask(() => a.ok(r)); } }),
    } }),
  });
  load(window, "shared/core/workspace-search.ts"); load(window, "features/pdf-search/pdf-find.ts");
  const words = window.WorkspaceSearch.make({ list: () => W.list });
  W.warm = () => new Promise<void>((ok) => words.find("zzz", (r: Any) => { if (r.done) ok(); }));
  W.finds = 0; W.P = window.PdfFind.make({ words: { find: (v: string, fn: any) => { W.finds++; words.find(v, fn); }, stop: words.stop, clear: words.clear }, project: "project" in o ? () => W.project : undefined, scope: "project" in o ? () => Object.keys(W.folders).filter((f) => W.folders[f] === W.project).join() : undefined, place: (f: Any) => (W.hide?.has(f.id) || ("project" in o && W.folders[f.folder] !== W.project) ? null : { project: W.folders[f.folder] || "", where: `in ${f.folder || "home"}` }) });
  W.find = (v: string) => W.P.find(v, (r: Any) => shown.push({ ...r, v })); W.last = () => shown.at(-1); W.keys = () => (W.last()?.hits || []).map((h: Any) => (h.passage ? `${h.id}:${h.passage.at.page}` : h.id)); W.S = window.WorkspaceSearch;
  W.next = async (n: number) => { for (let i = 0; i < 400 && asked.length < n; i++) await wait(1); assert.ok(asked.length >= n, `${asked.length} questions, ${n} wanted`); return asked[n - 1]; };
  return W;
}
const hit = (fileId: string, page = 1, more: Any = {}): Any => ({ fileId, fileVersion: 1, page, excerpt: "the word is here", start: 4, length: 4, marks: [[4, 4]], tier: 4, score: 4, location: { page, spans: [[page * 10, 4]], sum: "abc" }, ...more });
const note = (id: string, body: string, more: Any = {}): Any => ({ id, kind: "note", title: id, project: "", where: "", tags: "", updated: 1, v: 1, read: () => ({ cover: "full", entries: [{ key: "", parts: [{ t: body }] }] }), ...more });
const until = async (fn: () => unknown, what: string) => { for (let i = 0; i < 500; i++) { if (fn()) return; await wait(2); } throw new Error(`never happened: ${what}`); };
const settled = (W: Any) => until(() => W.last()?.done, "it is done");

test("without it, or turned off, the search is what it was: nothing is asked, and nothing is loaded", async () => {
  for (const [o, state] of [[{ facade: false }, "none"], [{ supported: false }, "none"], [{ on: false }, "off"]] as const) {
    const W = world(o); W.list = [note("n", "a word")]; await W.warm(); W.find("word"); await wait(20); assert.deepEqual(W.keys(), ["n"]); assert.deepEqual([W.last().done, W.last().pdf.state, W.last().pdf.next], [true, state, ""]); assert.equal(W.asked.length, 0); assert.equal(W.coverage, 0); assert.ok(W.shown.every((r: Any) => r.hits.length === 1));
  }
});
test("what is found elsewhere is there at once, and passages of PDFs come to it in their place", async () => {
  const W = world(); W.file("book", { updated: 5 }); W.list = [note("new", "a word", { updated: 9 }), note("old", "a word", { updated: 1 }), note("word", "", { updated: 0 })]; await W.warm(); W.find("word"); assert.deepEqual(W.keys(), ["word", "new", "old"], "in the same moment"); assert.deepEqual([W.last().done, W.last().read, W.last().sure], [false, true, true], "a name that is the same can't be beaten by a page");
  const a = await W.next(1); assert.equal(a.q, "word"); assert.ok(!("projectId" in a.o)); a.ok({ hits: [hit("book", 42)] }); await settled(W); assert.deepEqual(W.keys(), ["word", "new", "book:42", "old"]);
  const h = W.last().hits[2]; assert.deepEqual([h.kind, h.title, h.where, h.text, h.updated, h.passage.at.page], ["pdf", "book.pdf", "in home", "the word is here", 5, 42]); assert.deepEqual(W.last().pdf, { state: "ok", next: "", part: "" });
});
test("what was typed goes to it as it is", async () => { for (const v of ["Newton\u2019s  2nd", "\u1785\u17d2\u1794\u17b6\u1794\u17cb", "E = mc\u00b2", "e\u0301"]) { const W = world(); W.find(v); assert.equal((await W.next(1)).q, v); } });
test("a folder that comes into the project: the same words are looked for again, and only then", async () => { const W = world({ project: "p1" }); W.file("in", { folder: "f1" }); W.file("out", { folder: "f2" }); W.auto = () => ({ hits: [...W.files.values()].filter((f: Any) => W.folders[f.folder] === "p1").map((f: Any) => hit(f.id)) }); W.find("word"); await until(() => W.last()?.done, "found"); assert.deepEqual(W.keys(), ["in:1"]); W.find("word"); W.find("word"); await wait(20); assert.equal(W.asked.length, 1); W.folders.f2 = "p1"; W.find("word"); await until(() => W.keys().length === 2, "the other one too"); assert.equal(W.asked.length, 2); W.P.stop(); });
test("PDFs that take long don't keep the first one of the rest from being the one to open", async () => { const W = world(); W.file("book"); W.list = [note("n", "a word")]; await W.warm(); W.find("word"); assert.equal(W.last().sure, false); await until(() => W.last().pdf.slow, "it says that it is busy"); assert.deepEqual([W.last().sure, W.last().done], [true, false]); });
test("the first isn't certain while a page may still come before it", async () => { const W = world(); W.file("book"); W.list = [note("n", "a word")]; await W.warm(); W.find("word"); assert.equal(W.last().sure, false); (await W.next(1)).ok({ hits: [] }); await settled(W); assert.equal(W.last().sure, true); });
test("the words that were found are marked where they are: from and to, not how long", async () => {
  const W = world(); W.file("b"); W.find("law of motion"); (await W.next(1)).ok({ hits: [hit("b", 1, { excerpt: "the second law says of motion", start: 11, length: 3, marks: [[11, 3], [20, 2], [23, 6]], tier: 5 }), hit("b", 2, { excerpt: "short", marks: [[2, 90], [-4, 2], [3, NaN], [1, 1], [9, 2]] }), hit("b", 3, { excerpt: "<b>law</b>", marks: [[3, 3]] })] }); await settled(W);
  const H = W.last().hits, cutOut = (h: Any) => h.passage.marks.map(([a, b]: number[]) => h.text.slice(a, b)); assert.deepEqual(H.map((h: Any) => h.passage.at.page), [2, 3, 1]); assert.deepEqual(cutOut(H[2]), ["law", "of", "motion"]); assert.deepEqual(cutOut(H[0]), ["h"], "what can't be right isn't marked"); assert.deepEqual(cutOut(H[1]), ["law"]);
});
test("asked again with the same words it goes on with what it has; other words end it", async () => {
  const W = world(); W.file("b"); W.find("word"); const a = await W.next(1); for (let i = 0; i < 5; i++) W.find("word"); await wait(20); assert.equal(W.asked.length, 1); a.ok({ hits: [hit("b")] }); await settled(W); for (let i = 0; i < 5; i++) W.find("word"); await wait(20); assert.equal(W.asked.length, 1); assert.deepEqual(W.keys(), ["b:1"], "and shows it at once"); assert.ok(W.last().done);
  W.find("words"); assert.deepEqual(W.keys(), []); await W.next(2); W.find("other"); assert.ok(W.asked[1].cut, "the one before is stopped"); assert.equal((await W.next(3)).q, "other");
});
test("while someone types, a question that is over before it began isn't asked", async () => { const W = world(); for (const v of ["w", "wo", "wor", "word"]) W.find(v); await wait(20); assert.deepEqual(W.asked.map((a: Any) => a.q), ["word"]); });
test("an answer that comes too late is never shown, also when the same words are typed again", async () => {
  const W = world(); W.deaf = true; W.file("x"); W.file("y"); W.find("alpha"); const a1 = await W.next(1); W.find("beta"); const b = await W.next(2); W.find("alpha"); const a2 = await W.next(3); a1.ok({ hits: [hit("x", 1)] }); b.ok({ hits: [hit("x", 2)] }); await wait(20); assert.deepEqual(W.keys(), []); assert.equal(W.last().done, false); a2.ok({ hits: [hit("y", 3)] }); await settled(W); assert.deepEqual(W.keys(), ["y:3"]); assert.ok(W.shown.every((r: Any) => r.hits.every((h: Any) => h.id === "y")));
});
test("no pages yet isn't nothing: it goes on by itself, one question at a time, until there is something", async () => {
  const W = world(); W.file("b"); W.find("word"); for (let i = 1; i <= 4; i++) { const a = await W.next(i); assert.equal(W.asked.filter((x: Any) => !x.over).length, 1); assert.equal(a.o.cursor, i > 1 ? `c${i - 1}` : undefined); assert.equal(W.last().done, false); a.ok({ hits: i === 4 ? [hit("b", 9)] : [], partial: i < 4, hasMore: i < 4, ...(i < 4 ? { nextCursor: `c${i}` } : {}) }); } await settled(W); assert.deepEqual(W.keys(), ["b:9"]); assert.equal(W.last().pdf.next, "");
});
test("it doesn't go through thousands of pages by itself; asked, it goes on, and every later place is reached once", async () => {
  const W = world(); W.file("long"); const all = 300, per = 20; let most = 0; W.auto = (_q: string, o: Any) => { most = Math.max(most, W.asked.filter((x: Any) => !x.over).length); const at = +(o.cursor || "0"), L = Array.from({ length: Math.min(per, all - at) }, (_, i) => hit("long", at + i + 1)); return { hits: L, hasMore: at + per < all, partial: false, ...(at + per < all ? { nextCursor: String(at + per) } : {}) }; };
  W.find("word"); await settled(W); const calls = W.asked.length; assert.ok(calls <= 12, `${calls} by itself`); assert.equal(W.last().pdf.next, "more"); await wait(30); assert.equal(W.asked.length, calls, "then it waits");
  for (let i = 0; i < 40 && W.last().pdf.next === "more"; i++) { W.P.more(); W.P.more(); await until(() => W.last().done, "more"); } assert.equal(W.last().pdf.next, ""); assert.equal(most, 1, "never two at once"); assert.equal(W.keys().length, all); assert.equal(new Set(W.keys()).size, all);
});
test("nothing anywhere: that is only said when every page was looked at", async () => {
  const W = world(); W.auto = (_q: string, o: Any) => { const n = +(o.cursor || "0") + 1; return n < 60 ? { partial: true, hasMore: true, nextCursor: String(n) } : {}; }; W.find("word"); await settled(W); assert.equal(W.last().pdf.next, "more"); assert.equal(W.S.say(W.last()).note.includes("No matches"), false); while (W.last().pdf.next) { W.P.more(); await settled(W); } assert.match(W.S.say(W.last()).note, /^No matches in saved workspace text or indexed PDFs/); assert.ok(W.shown.slice(0, -1).every((r: Any) => !/No matches/.test(W.S.say(r).note)));
});
test("a way on that leads nowhere ends, says so, and can be tried again", async () => {
  for (const way of [() => ({ nextCursor: "same" }), () => ({}), (n: number) => ({ nextCursor: n % 2 ? "b" : "a" })]) { const W = world(); W.file("b"); W.auto = (_q: string, _o: Any, n: number) => ({ hits: [hit("b", 1)], partial: true, hasMore: true, ...way(n) }); W.find("word"); await settled(W); await wait(20); assert.ok(W.asked.length < 6, `${W.asked.length}`); assert.deepEqual([W.last().pdf.state, W.last().pdf.next], ["ok", "again"]); assert.deepEqual(W.keys(), ["b:1"]); W.auto = () => ({ hits: [hit("b", 1), hit("b", 2)] }); W.P.more(); await until(() => W.last().done && W.last().pdf.next === "", "again"); assert.deepEqual(W.keys(), ["b:1", "b:2"]); }
});
test("when it breaks, or says nothing, the rest is there all the same, and it can be tried again", async () => {
  for (const how of ["breaks", "silent", "missing"]) { const W = world(); W.file("b"); W.list = [note("n", "a word")]; W.deaf = how === "silent"; W.offline = how === "missing"; W.find("word"); const a = await W.next(1); if (how !== "silent") a.no(how === "missing" ? new TypeError("Failed to fetch dynamically imported module") : new Error("The search didn't work")); await settled(W); assert.deepEqual(W.keys(), ["n"]); assert.deepEqual([W.last().pdf.state, W.last().pdf.next, !!W.last().pdf.offline], ["failed", "again", how === "missing"], how); assert.ok(a.cut || how !== "silent"); W.P.more(); assert.equal(W.last().done, false); (await W.next(2)).ok({ hits: [hit("b")] }); await settled(W); assert.deepEqual(W.keys(), ["b:1", "n"]); a.ok({ hits: [hit("b", 7)] }); await wait(10); assert.deepEqual(W.keys(), ["b:1", "n"]); }
  const W = world(); W.file("b"); W.find("bad"); (await W.next(1)).no(new Error("x")); await settled(W); W.find("good"); (await W.next(2)).ok({ hits: [hit("b")] }); await settled(W); assert.deepEqual(W.keys(), ["b:1"], "the next words are not hurt by it");
});
test("the index changed in the middle: it begins again, and not for ever", async () => { const W = world(); W.file("b"); W.find("word"); (await W.next(1)).no(cut()); (await W.next(2)).ok({ hits: [hit("b")] }); await settled(W); assert.deepEqual(W.keys(), ["b:1"]); const V = world(); V.find("word"); let n = 0; for (; n < 10 && !V.last().done; n++) { await until(() => V.asked.length > n || V.last().done, "asked or over"); V.asked[n]?.no(cut()); await wait(5); } await settled(V); assert.ok(V.asked.length <= 5); assert.equal(V.last().pdf.state, "failed"); });
test("too few letters: it says so, and the rest is searched", async () => { const W = world(); W.list = [note("n", "no")]; W.find("no"); (await W.next(1)).ok({ state: "too-short", indexedDocuments: 0, eligibleDocuments: 0 }); await settled(W); assert.deepEqual([W.keys(), W.last().pdf.state], [["n"], "short"]); });

test("only the open project is asked about, also the first one, and nothing else is shown even if it came", async () => {
  for (const [p, mine, other] of [["", "", "f1"], ["p1", "f1", ""]]) { const W = world({ project: p }); W.file("mine", { folder: mine }); W.file("other", { folder: other }); W.find("word"); const a = await W.next(1); assert.equal(a.o.projectId, p); a.ok({ hits: [hit("mine"), hit("other")] }); await settled(W); assert.deepEqual(W.keys(), ["mine:1"]); assert.ok(!JSON.stringify(W.shown).includes("other")); }
});
test("another project is open now: what was under way ends, and nothing of it stays", async () => {
  const W = world({ project: "p1" }); W.deaf = true; W.file("one", { folder: "f1" }); W.file("two", { folder: "f2" }); W.find("word"); const a = await W.next(1); W.project = "p2"; a.ok({ hits: [hit("one")] }); const b = await W.next(2); assert.equal(b.o.projectId, "p2"); b.ok({ hits: [hit("two")] }); await settled(W); assert.deepEqual(W.keys(), ["two:1"]); assert.ok(W.shown.every((r: Any) => r.hits.every((h: Any) => h.id !== "one")));
  W.project = "p1"; W.find("word"); assert.deepEqual(W.keys(), []); assert.equal((await W.next(3)).o.projectId, "p1");
});
test("only files that are here in the version that was read are shown, looked up together", async () => {
  const W = world(); for (const [id, more] of [["ok", {}], ["bin", { state: "trashed" }], ["cloud", { state: "away" }], ["newer", { v: 2 }], ["stale", { state: "stale" }], ["other", { state: "other" }]] as const) W.file(id, more); W.find("word"); (await W.next(1)).ok({ hits: ["ok", "bin", "cloud", "newer", "stale", "other", "gone"].map((f) => hit(f)).concat(hit("ok", 2, { fileVersion: 7 }), hit("ok", 3, { location: null })) }); await settled(W); assert.deepEqual(W.keys(), ["ok:1"]); assert.equal(W.shelves, 1);
});
test("a file is renamed, moved, put in the trash, replaced or deleted while it is shown", async () => {
  const W = world(), L = ["name", "bin", "new", "gone"]; L.forEach((f) => W.file(f)); W.auto = () => ({ hits: L.filter((f) => W.files.get(f)?.state === "here" && W.files.get(f).v === 1).map((f) => hit(f)) }); W.find("word"); await settled(W); assert.equal(W.keys().length, 4);
  W.files.get("name").name = "other.pdf"; W.files.get("name").folder = "f1"; W.heard("name"); await until(() => W.last().hits.some((h: Any) => h.title === "other.pdf" && h.where === "in f1" && h.project === "p1"), "its new name");
  W.files.get("bin").state = "trashed"; W.heard("bin"); await until(() => !W.keys().includes("bin:1"), "it went"); W.files.get("new").v = 2; W.heard("new"); await until(() => !W.keys().includes("new:1"), "another version"); W.files.delete("gone"); W.heard();
  assert.deepEqual(W.keys(), [], "hide all rows until an unscoped change is verified");
  await until(() => W.keys().includes("name:1"), "the unchanged file is verified");
  assert.deepEqual(W.keys(), ["name:1"]); W.files.get("bin").state = "here"; W.heard("bin"); await until(() => W.keys().includes("bin:1"), "restored, it is found again");
});
test("what may not be safe to show goes at once, also when the files can't be looked up", async () => { const W = world(); W.file("a"); W.find("word"); (await W.next(1)).ok({ hits: [hit("a")] }); await settled(W); W.slowShelf = () => new Promise(() => {}); W.files.get("a").state = "trashed"; W.heard("a"); await wait(15); assert.deepEqual(W.keys(), []); });
test("many changes of files are one new search", async () => { const W = world(); W.file("a"); W.auto = () => ({ hits: [hit("a")] }); W.find("word"); await settled(W); const n = W.asked.length; for (let i = 0; i < 50; i++) W.heard("a"); await wait(60); assert.ok(W.asked.length - n <= 2, `${W.asked.length - n}`); });
test("pages that are being read don't start the search again; a PDF that can be found now does, and what is there stays until then", async () => {
  const W = world(); W.file("a"); W.file("b"); W.auto = () => ({ hits: [hit("a")] }); W.find("word"); await settled(W); for (let i = 0; i < 100; i++) { W.told(); if (i % 10 === 0) await wait(1); } await wait(40); assert.equal(W.asked.length, 1); W.auto = null; W.rev = "0.2"; W.told(); const a = await W.next(2); const from = W.shown.length; assert.deepEqual(W.keys(), ["a:1"]); a.ok({ hits: [hit("a"), hit("b")] }); await until(() => W.keys().length === 2, "both"); assert.ok(W.shown.slice(from).every((r: Any) => r.hits.length), "never empty in between");
});
test("looked up again, as much is there as before", async () => { const W = world(); W.file("a"); W.auto = (_q: string, o: Any) => { const at = +(o.cursor || "0"); return { hits: Array.from({ length: 10 }, (_, i) => hit("a", at + i + 1)), hasMore: true, nextCursor: String(at + 10) }; }; W.find("word"); await settled(W); for (let i = 0; i < 3; i++) { W.P.more(); await settled(W); } const had = W.keys().length, from = W.shown.length; W.rev = "0.9"; W.told(); await wait(80); await settled(W); assert.ok(W.shown.length > from); assert.ok(W.shown.slice(from).every((r: Any) => r.hits.length >= had), "the list doesn't get shorter"); });
test("turned off, cleared or signed out: all of it goes at once", async () => {
  const W = world(); W.file("a"); W.list = [note("n", "a word")]; W.auto = () => ({ hits: [hit("a")] }); W.find("word"); await settled(W); assert.equal(W.keys().length, 2); W.on = false; W.told(); assert.deepEqual(W.keys(), ["n"], "in the same moment"); assert.equal(W.last().pdf.state, "off"); W.on = true; W.told(); await until(() => W.keys().length === 2, "on again, it searches");
  W.on = false; W.fire("storage", { key: "sync:pdf-search" }); assert.deepEqual(W.keys(), ["n"], "another tab turned it off"); W.on = true; W.fire("storage", { key: "sync:pdf-search" }); await until(() => W.keys().length === 2, "and on"); W.auto = () => ({ hits: [] }); W.rev = "1.5"; W.told(); await until(() => W.keys().length === 1, "cleared"); assert.ok(W.shown.at(-1).hits.every((h: Any) => h.kind !== "pdf"));
  W.auto = () => ({ hits: [hit("a")] }); W.rev = "1.6"; W.told(); await until(() => W.keys().length === 2, "there"); const n = W.shown.length; W.P.clear(); await wait(20); W.told(); W.heard(); await wait(20); assert.equal(W.shown.length, n); assert.equal(W.hooks(), 0);
});
test("someone else is here now: the answer for the one before is thrown away", async () => { const W = world(); W.deaf = true; W.file("a"); W.find("word"); const a = await W.next(1); W.who = "two"; a.ok({ hits: [hit("a")] }); const b = await W.next(2); b.ok({ hits: [] }); await settled(W); assert.ok(W.shown.every((r: Any) => !r.hits.length)); });
test("closed: it is stopped, nothing comes any more, and nothing is left behind, however often", async () => {
  const W = world(); W.file("a"); for (let i = 0; i < 30; i++) { W.find("word"); const a = await W.next(i + 1); if (i % 2) a.ok({ hits: [hit("a")] }); W.P.stop(); assert.ok(a.cut || a.over); const n = W.shown.length; await wait(3); assert.equal(W.shown.length, n); } assert.equal(W.hooks(), 0); await wait(20); assert.equal(W.timers.size, 0, "no clock runs on");
});
test("the page is put aside and comes back: it looks again", async () => { const W = world(); W.file("a"); W.find("word"); const a = await W.next(1); W.fire("pagehide"); assert.ok(a.cut); W.fire("pageshow", { persisted: true }); (await W.next(2)).ok({ hits: [hit("a")] }); await settled(W); assert.deepEqual(W.keys(), ["a:1"]); });

test("not all PDFs are in the index: it says so for what is searched here, and why, without asking each time", async () => {
  const W = world(); W.cover = "paused"; W.auto = () => ({ indexedDocuments: 1, eligibleDocuments: 3 }); W.find("word"); await until(() => W.last()?.pdf.part === "paused", "why"); for (const v of ["words", "wor", "worth"]) { W.find(v); await settled(W); } assert.ok(W.coverage <= 1); assert.equal(W.last().pdf.part, "paused"); W.cover = "storage-full"; W.rev = "0.7"; W.told(); await until(() => W.last().pdf.part === "full", "it is full"); W.auto = () => ({ indexedDocuments: 3, eligibleDocuments: 3 }); W.find("done"); await settled(W); assert.equal(W.last().pdf.part, "");
});
test("busy is only said after a moment", async () => { const W = world(); W.find("word"); await W.next(1); assert.ok(!W.last().pdf.slow); await until(() => W.last().pdf.slow, "it takes long"); assert.equal(W.S.say(W.last()).note, "Searching PDFs\u2026"); });

/* ---------- before it is opened ---------- */
test("before a passage opens, the file is looked at again: here, the same version, still in the index, still allowed", async () => {
  const W = world(); W.file("a"); const ok = () => W.P.check("a", 1); const r = await ok(); assert.deepEqual([r.id, r.v, r.blob], ["a", 1, { of: "a", v: 1 }]);
  assert.equal(await W.P.check("a", 2), null); W.status = { a: "not-indexed" }; assert.equal(await ok(), null); W.status = { a: "partial" }; assert.ok(await ok()); W.on = false; assert.equal(await ok(), null); W.on = true; for (const s of ["away", "stale", "trashed", "other", "broken"]) { W.files.get("a").state = s; assert.equal(await ok(), null, s); } W.files.get("a").state = "here"; W.hide = new Set(["a"]); assert.equal(await ok(), null); W.hide = null; assert.equal(await W.P.check("nope", 1), null);
  W.slowPeek = async () => { W.who = "two"; }; assert.equal(await ok(), null, "someone else came in between"); W.who = "me"; W.slowPeek = () => new Promise(() => {}); assert.equal(await ok(), null, "a database that says nothing");
  const V = world({ facade: false }); V.file("a"); assert.equal(await V.P.check("a", 1), null);
});
test("a list that takes long to draw isn't drawn for every bit that comes in", async () => {
  const W = world(); for (let i = 0; i < 30; i++) W.file(`b${i}`); let drawn = 0; W.auto = (_q: string, _o: Any, n: number) => ({ hits: [hit(`b${n}`)], hasMore: true, partial: true, nextCursor: `c${n}` });
  W.P.find("word", (r: Any) => { W.shown.push(r); if (r.done || !r.hits.length) return; drawn++; for (const t = performance.now(); performance.now() - t < 400 / FAST;); /* 0.4 seconds of the page */ }); await settled(W); assert.ok(W.asked.length > 3, `${W.asked.length} steps`); assert.ok(drawn <= 2, `drawn ${drawn} times in ${W.asked.length} steps`); assert.equal(W.last().hits.length, W.asked.length, "all of it is there at the end");
});

test("first batch and cursor pages cannot reintroduce an excerpt cleared before display, even if the notification is late", async () => {
  for (const continuation of [false, true]) {
    const W = world();
    W.file("book");
    W.find("word");
    if (continuation) {
      (await W.next(1)).ok({ hits: [hit("book", 1)], hasMore: true, nextCursor: "more" });
    }
    const a = await W.next(continuation ? 2 : 1);
    const old = W.rev;
    W.rev = "1.2";
    W.shown.length = 0;
    a.ok({ hits: [hit("book", 2)], revision: old });
    const retry = await W.next(continuation ? 3 : 2);
    assert.equal(retry.o.cursor, undefined);
    retry.ok({ hits: [] });
    await settled(W);
    assert.equal(W.shown.some((r: Any) => r.hits.length), false);
    W.P.stop();
  }
});

test("two notifications for the same file supersede an earlier verification snapshot", async () => {
  const W = world({ project: "p1" });
  W.file("book", { folder: "f1" });
  W.auto = () => ({ hits: [hit("book")] });
  W.find("word");
  await settled(W);
  let release!: () => void;
  W.slowShelf = () => new Promise<void>((resolve) => { release = resolve; });
  W.heard("book");
  W.shown.length = 0;
  W.files.get("book").folder = "f2";
  W.heard("book");
  W.slowShelf = null;
  release();
  await until(() => W.asked.length >= 2, "updated scope read");
  await settled(W);
  assert.equal(W.shown.some((r: Any) => r.hits.length), false);
  W.P.stop();
});

test("a file change during local opening cancels the passage and removes temporary listeners", async () => {
  const W = world();
  W.file("a");
  W.slowPeek = async () => W.heard("a");
  assert.equal(await W.P.check("a", 1), null);
  assert.equal(W.hooks(), 0);
});

test("an indexed PDF with skipped pages warns even with no matches and no continuation", async () => {
  const W = world();
  W.find("word");
  (await W.next(1)).ok({ partialDocuments: 1 });
  await settled(W);
  assert.match(W.S.say(W.last()).note, /Some PDF text or pages/);
  assert.equal(W.last().pdf.next, "");
  assert.equal(W.coverage, 0);
  W.P.stop();
});
