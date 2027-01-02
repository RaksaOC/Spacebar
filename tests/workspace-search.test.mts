/* What typing finds, in which order, and how it is shown (src/frontend/shared/core/workspace-search.ts). Run with: node --test tests/*.test.mts */
import assert from "node:assert/strict";
import { test } from "node:test";
import { load, page } from "./load.mts";

const S = load(page(), "shared/core/workspace-search.ts").WorkspaceSearch;
const plain = (x: unknown) => JSON.parse(JSON.stringify(x));
/** What is marked in a text, as it was written. */
const marked = (text: string, q: string): string[] => S.marks(text, S.ask(q)).map(([a, b]: number[]) => text.slice(a, b));
const KHMER = "សិស្សទាំងអស់ត្រូវរៀនច្បាប់ទីពីររបស់ញូតុនមុនពេលប្រឡង";

type Any = Record<string, any>;
const doc = (id: string, title: string, body: string | Any[] = "", more: Any = {}): Any => ({
  id, kind: "note", title, project: "", where: "", tags: "", updated: 1, v: 1,
  read: () => ({ cover: "full", entries: [{ key: "", parts: typeof body === "string" ? (body ? [{ t: body }] : []) : body }] }), ...more,
});
/** Everything that is found, once all of it was read. */
const found = (q: string, docs: Any[], more: Any = {}): Promise<Any> => new Promise((ok) => S.make({ list: () => docs, ...more }).find(q, (r: Any) => { if (r.done) ok(r); }));
const ids = async (q: string, docs: Any[]): Promise<string[]> => (await found(q, docs)).hits.map((h: Any) => h.id);

/* ---------- reading what was typed ---------- */
test("capitals and spaces make no difference", () => {
  assert.equal(S.fold("  Newton’s \n Second   LAW "), "newton's second law");
});
test("straight and curly apostrophes are the same", () => {
  for (const a of ["’", "‘", "ʼ", "′", "＇"]) assert.equal(S.fold(`Newton${a}s`), "newton's");
});
test("a letter and its accent match, however they were typed", () => {
  assert.equal(S.fold("Cafe\u0301"), S.fold("CAF\u00c9")); assert.notEqual(S.fold("café"), S.fold("cafe"));
});
test("the invisible breaks between Khmer words don't count", () => {
  assert.equal(S.fold("ច្បាប់\u200bទីពីរ"), S.fold("ច្បាប់ទីពីរ"));
});
test("punctuation stays as it was typed", () => {
  assert.equal(S.fold("C++ f(x) [a] .* ?"), "c++ f(x) [a] .* ?");
});

/* ---------- marks in the original words ---------- */
test("marks are in the words as they were written", () => {
  assert.deepEqual(marked("On  Newton’s   second law.", "newton's second"), ["Newton’s   second"]);
  assert.deepEqual(marked("The Cafe\u0301 and the café", "café"), ["Cafe\u0301", "café"]);
  assert.deepEqual(marked("the ﬁrst ﬂoor", "first"), ["ﬁrst"]);
});
test("a mark never splits what is one letter to the reader", () => {
  const seg = new Intl.Segmenter("km", { granularity: "grapheme" });
  for (const [text, q] of [[KHMER, "ច្បាប"], [KHMER, "ញូតុ"], ["a 👩‍👩‍👧 b", "👩"], ["go 👍🏽 on", "👍"], ["flag 🇰🇭!", "🇰🇭"]]) {
    const edges = new Set([...seg.segment(text)].map((x) => x.index).concat(text.length)), m = S.marks(text, S.ask(q));
    assert.ok(m.length, q); for (const [a, b] of m) assert.ok(edges.has(a) && edges.has(b), `${q} in ${text}`);
  }
});
test("every text folds the same with and without its places", () => {
  const bits = ["a", "É", "e\u0301", "ß", "İ", "ı", "Σ", "ς", "ﬁ", "½", "…", "’", " ", "  ", "\n", "\u200b", "\u00a0", "\u00ad", "ច្បា", "ប់", "ញូ", "កា", "\u17d2", "한", "\u1112\u1161\u11ab", "ｶﾞ", "👩‍👩‍👧", "👍🏽", "🇰🇭", "1️⃣", "+", "(", "[", "\\", "ᾳ", "´", "😀", "ว่า", "กำ"];
  let n = 7; const next = () => (n = (n * 16807) % 2147483647);
  for (let i = 0; i < 3000; i++) { let s = ""; for (let k = 0; k < 9; k++) s += bits[next() % bits.length]; assert.equal(S.places(s).t, S.fold(s), JSON.stringify(s)); }
});

/* ---------- a few words around it ---------- */
test("a short text is shown whole", () => {
  assert.deepEqual(plain(S.excerpt("Force is mass times acceleration.", S.ask("mass"), 90)), { t: "Force is mass times acceleration.", m: [[9, 13]] });
});
test("a long text is cut around what was found", () => {
  const text = "Before it there is much to read about motion. ".repeat(6) + "Newton’s second law says force is mass times acceleration. " + "After it there is more. ".repeat(9), x = S.excerpt(text, S.ask("newton's second law"), 90);
  assert.ok(x.t.startsWith("…") && x.t.endsWith("…") && x.t.length <= 92, x.t); assert.deepEqual(plain(x.m).map(([a, b]: number[]) => x.t.slice(a, b)), ["Newton’s second law"]);
});
test("a cut never takes a mark off a Khmer letter, or splits an emoji", () => {
  const seg = new Intl.Segmenter("km", { granularity: "grapheme" });
  for (const unit of [KHMER, "👩‍👩‍👧🇰🇭👍🏽"]) for (let max = 20; max < 60; max++) {
    const text = unit.repeat(5) + "ពាក្យ" + unit.repeat(5), x = S.excerpt(text, S.ask("ពាក្យ"), max), core = x.t.replace(/^…|…$/g, ""), at = text.indexOf(core);
    const edges = new Set([...seg.segment(text)].map((g) => g.index).concat(text.length)); assert.ok(at >= 0 && edges.has(at) && edges.has(at + core.length)); assert.ok(x.t.includes("ពាក្យ")); assert.notEqual(text[at + core.length - 1], "\u17d2");
  }
});

test("what was found is near the start of an excerpt, so that a narrow screen doesn't cut it off", () => {
  for (const t of ["Explain the first and the second of the three laws in your own words, then needle", `${"word ".repeat(60)}needle`, `${"word ".repeat(60)}needle${" word".repeat(60)}`]) { const x = S.excerpt(t, S.ask("needle"), 84, 12); assert.equal(x.t.slice(...x.m[0]), "needle"); assert.ok(x.m[0][1] <= 44, `${x.m[0][1]}: ${x.t}`); }
  assert.equal(S.excerpt("A short one with a needle", S.ask("needle"), 84, 28).t, "A short one with a needle");
});

/* ---------- what is found, and in which order ---------- */
test("best first: title, its start, inside it, a heading, the words, then every word apart", async () => {
  const docs = [
    doc("terms", "Diary", "waves were seen and later sound was heard"), doc("body", "Diary", "a note on sound waves in air"), doc("head", "Diary", [{ t: "Sound waves", k: "head" }]),
    doc("in", "About sound waves"), doc("starts", "Sound waves in water"), doc("exact", "Sound Waves"), doc("none", "Light", "nothing here"),
  ];
  assert.deepEqual(await ids("sound waves", docs), ["exact", "starts", "in", "head", "body", "terms"]);
});
test("the title Mechanics comes before the word in a newer note", async () => {
  assert.deepEqual(await ids("Mechanics", [doc("b", "Week 3", "quantum mechanics", { updated: 99 }), doc("a", "Mechanics", "", { updated: 1 })]), ["a", "b"]);
});
test("equal ones: edited last first, then by id", async () => {
  assert.deepEqual(await ids("force", [doc("c", "Force", "", { updated: 1 }), doc("b", "Force", "", { updated: 5 }), doc("a", "Force", "", { updated: 1 })]), ["b", "a", "c"]);
});
test("only some of the words counts when nothing has them all", async () => {
  const some = doc("some", "Plants", "osmosis moves water"), all = doc("all", "Cells", "osmosis and diffusion");
  assert.deepEqual(await ids("osmosis diffusion", [some, all]), ["all"]); assert.deepEqual(await ids("osmosis diffusion", [some]), ["some"]);
});
test("a question still finds its subject, as a looser match", async () => {
  const r = await found("what is osmosis?", [doc("a", "Plants", "osmosis moves water")]); assert.deepEqual([r.hits[0].id, r.hits[0].loose], ["a", true]);
});
test("punctuation in what was typed is meant", async () => {
  assert.deepEqual(await ids("C++", [doc("c", "C notes", "plain c"), doc("cpp", "Languages", "we use C++ here")]), ["cpp"]);
  assert.deepEqual(await ids("f(x) = [a", [doc("m", "Maths", "let f(x) = [a, b]"), doc("n", "Other", "f x a")]), ["m"]);
});
test("the middle of a Khmer sentence is found", async () => {
  const r = await found("ច្បាប់ទីពីរ", [doc("k", "កំណត់ចំណាំ", KHMER), doc("o", "Other", "nothing")]); assert.deepEqual(r.hits.map((h: Any) => h.id), ["k"]);
  assert.deepEqual(await ids("law ច្បាប់", [doc("k", "Physics law", KHMER)]), ["k"]);
});
test("words of two blocks are not one phrase", async () => {
  const r = await found("law force", [doc("a", "T", [{ t: "second law" }, { t: "force is" }])]); assert.equal(r.hits[0].tier, 5);
});
test("what something is, where it is and when it was edited find it too", async () => {
  const d = doc("d", "Entropy", "", { kind: "slides", tags: "slides slide yesterday", where: "Physics", names: "Physics Week 2" });
  for (const q of ["yesterday", "entropy slides", "physics entropy", "week 2"]) assert.deepEqual(await ids(q, [d, doc("x", "Other")]), ["d"], q);
  assert.deepEqual(await ids("yester", [d]), []);
});
test("nothing typed finds nothing", async () => { assert.deepEqual(await ids("   ", [doc("a", "A")]), []); });

/* ---------- parts of something ---------- */
const deck = (): Any => doc("deck", "Thesis", "", { kind: "slides", read: () => ({ cover: "full", entries: [{ key: "", parts: [] }, { key: "s1", kind: "slide", where: "Slide 1", at: { slide: "s1" }, parts: [{ t: "Entropy", k: "head" }] }, { key: "s2", kind: "slide", where: "Slide 2", at: { slide: "s2" }, parts: [{ t: "the entropy of a gas" }] }] }) });
test("a page of something is found by itself, with the way to it", async () => {
  const r = await found("entropy", [deck()]); assert.deepEqual(r.hits.map((h: Any) => [h.id, h.key, h.title, h.inside, h.at.slide]), [["deck", "deck/s1", "Thesis", "Slide 1", "s1"], ["deck", "deck/s2", "Thesis", "Slide 2", "s2"]]);
});
test("the title of something doesn't repeat for each of its pages", async () => {
  assert.deepEqual((await found("thesis", [deck()])).hits.map((h: Any) => h.key), ["deck"]); assert.deepEqual((await found("thesis gas", [deck()])).hits.map((h: Any) => h.key), ["deck/s2"]);
});
const pages = (id: string, n: number, kind = "slide", more: Any = {}): Any => doc(id, "Optics", "", { kind: kind === "slide" ? "slides" : kind, read: () => ({ cover: "full", entries: [{ key: "", parts: [] }, ...Array.from({ length: n }, (_, i) => ({ key: "e" + (i + 1), kind, where: `Slide ${i + 1}`, at: { [kind === "task" ? "task" : kind === "lesson" ? "section" : "slide"]: "e" + (i + 1) }, parts: [{ t: "marker " + (i + 1) }] }))] }), ...more });
test("every page that fits is found, once, and so is every task and every section", async () => {
  for (const kind of ["slide", "task", "lesson"]) { const r = await found("marker", [pages("d", 9, kind)]); assert.deepEqual(r.hits.map((h: Any) => h.key), Array.from({ length: 9 }, (_, i) => `d/e${i + 1}`)); assert.equal(new Set(r.hits.map((h: Any) => S.href(h))).size, 9); assert.equal(S.say(r).count, "9 results."); }
});
const shown = (hits: Any[], open: Any = {}): string[] => S.some(hits, open).map((x: Any) => x.more ? `${x.n || "fewer"} of ${x.more}` : x.key);
test("three of each thing are shown, then the way to the rest, and back", async () => {
  const H = (await found("marker", [pages("six", 6)])).hits; assert.deepEqual(shown(H), ["six/e1", "six/e2", "six/e3", "3 of six"]); assert.deepEqual(shown(H, { six: 3 }), ["six/e1", "six/e2", "six/e3", "six/e4", "six/e5", "six/e6", "fewer of six"]);
  assert.deepEqual(shown((await found("marker", [pages("three", 3)])).hits), ["three/e1", "three/e2", "three/e3"]); assert.equal(shown((await found("marker", [pages("tasks", 9, "task")])).hits).length, 9);
  assert.deepEqual(S.some(H, {}).filter((x: Any) => x.more).map((x: Any) => [x.key, x.name, x.title]), [["more/six", "Show 3 more matches", "Optics"]]); assert.equal(S.some((await found("marker", [pages("four", 4)])).hits, {})[3].name, "Show 1 more match");
});
test("a very long thing is shown a part at a time", async () => {
  const H = (await found("marker", [pages("big", 200)])).hits; assert.deepEqual(shown(H).slice(3), ["24 of big"]); assert.equal(shown(H, { big: 24 }).length, 28); assert.equal(shown(H, { big: 24 }).at(-1), "24 of big"); assert.equal(shown(H, { big: 192 }).at(-1), "5 of big"); assert.equal(shown(H, { big: 197 }).at(-1), "fewer of big");
});
test("showing more of one thing leaves the order of everything as it was", async () => {
  const H = (await found("marker", [pages("a", 5), doc("n1", "One", "marker", { updated: 3 }), pages("b", 5, "slide", { updated: 2 }), doc("n2", "Two", "marker", { updated: 0 })])).hits, all = H.map((h: Any) => h.key), keys = (o: Any) => shown(H, o).filter((k) => !/ of /.test(k));
  assert.deepEqual(keys({ a: 2, b: 2 }), all); for (const o of [{}, { a: 2 }, { b: 2 }]) { const at = keys(o).map((k) => all.indexOf(k)); assert.deepEqual(at, [...at].sort((x, y) => x - y)); }
});
test("an entry with a name of its own is ranked by it", async () => {
  const board = doc("board", "Homework", "", { kind: "tasks", read: () => ({ cover: "full", entries: [{ key: "", parts: [] }, { key: "t1", kind: "task", name: "Mechanics", at: { task: "t1" }, updated: 7, parts: [{ t: "read chapter two" }] }] }) });
  const r = await found("mechanics", [doc("n", "Mechanics homework", "", { updated: 9 }), board]); assert.deepEqual(r.hits.map((h: Any) => [h.key, h.title, h.tier, h.updated]), [["board/t1", "Mechanics", 0, 7], ["n", "Mechanics homework", 1, 9]]);
});

/* ---------- reading in the background ---------- */
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
test("titles are there at once, the rest follows", async () => {
  const slow = doc("slow", "Notes", "", { read: () => wait(20).then(() => ({ cover: "full", entries: [{ key: "", parts: [{ t: "about gravity" }] }] })) }), seen: Any[] = [];
  await new Promise<void>((ok) => { S.make({ list: () => [doc("t", "Gravity"), slow] }).find("gravity", (r: Any) => { seen.push([r.done, r.hits.map((h: Any) => h.id)]); if (r.done) ok(); }); assert.deepEqual(seen, [[false, ["t"]]]); });
  assert.deepEqual(seen.at(-1), [true, ["t", "slow"]]);
});
test("the newest thing typed wins, whatever arrives late", async () => {
  const slow = (id: string, t: string, ms: number) => doc(id, id, "", { read: () => wait(ms).then(() => ({ cover: "full", entries: [{ key: "", parts: [{ t }] }] })) }), ix = S.make({ list: () => [slow("a", "alpha", 30), slow("b", "beta", 10)] }), old: unknown[] = [];
  ix.find("alpha", (r: Any) => old.push(r)); const n = old.length; await wait(2);
  const last: Any = await new Promise((ok) => ix.find("beta", (r: Any) => { if (r.done) ok(r); })); assert.deepEqual(last.hits.map((h: Any) => h.id), ["b"]); await wait(40); assert.equal(old.length, n);
});
test("one broken thing leaves the others, and is counted", async () => {
  const r = await found("gravity", [doc("bad", "Bad", "", { read: () => { throw new Error("damaged"); } }), doc("gone", "Gone", "", { read: () => Promise.reject(new Error("blocked")) }), doc("half", "Half", "", { read: () => ({ cover: "preview", entries: [{ key: "", parts: [{ t: "gravity" }] }] }) }), doc("ok", "Fine", "gravity")]);
  assert.deepEqual(r.hits.map((h: Any) => h.id), ["half", "ok"]); assert.deepEqual(plain(r.cover), { failed: 2, preview: 1 });
});
test("something is read once, and again only when it changed", async () => {
  let n = 0; const d = doc("a", "A", "", { read: () => { n++; return { cover: "full", entries: [{ key: "", parts: [{ t: n > 1 ? "new words" : "old words" }] }] }; } }), ix = S.make({ list: () => [d] }), go = (q: string) => new Promise<Any>((ok) => ix.find(q, (r: Any) => { if (r.done) ok(r); }));
  await go("old"); await go("words"); assert.equal(n, 1); d.v = 2; assert.equal((await go("old")).hits.length, 0); assert.equal(n, 2); assert.equal((await go("new")).hits.length, 1);
});
test("refresh reads what can change without a sign of it", async () => {
  let t = "first"; const d = doc("a", "A", "", { live: true, read: () => Promise.resolve({ cover: "full", entries: [{ key: "", parts: [{ t }] }] }) }), ix = S.make({ list: () => [d] }), go = (q: string) => new Promise<Any>((ok) => ix.find(q, (r: Any) => { if (r.done) ok(r); }));
  assert.equal((await go("first")).hits.length, 1); t = "second"; ix.refresh(); assert.equal((await go("second")).hits.length, 1); assert.equal((await go("first")).hits.length, 0);
});
test("refresh leaves alone what shows by itself that it changed", async () => {
  let n = 0; const d = doc("a", "A", "", { read: () => { n++; return { cover: "full", entries: [{ key: "", parts: [{ t: "words" }] }] }; } }), ix = S.make({ list: () => [d] }), go = () => new Promise<Any>((ok) => ix.find("words", (r: Any) => { if (r.done) ok(r); })); await go(); ix.refresh(); await go(); assert.equal(n, 1);
});
test("two ways to one place are one result", async () => {
  const d = doc("a", "Other", "", { read: () => ({ cover: "full", entries: [{ key: "", parts: [{ t: "x" }] }, { key: "1", at: { slide: "s" }, parts: [{ t: "gravity" }] }, { key: "2", at: { slide: "s" }, parts: [{ t: "gravity", k: "head" }] }] }) }); assert.deepEqual((await found("gravity", [d])).hits.map((h: Any) => h.key), ["a/2"]);
});
test("what is no longer in the list, or no longer allowed, isn't shown", async () => {
  let L = [doc("a", "Gravity"), doc("b", "Gravity")]; const no = new Set<string>(), ix = S.make({ list: () => L, ok: (id: string) => !no.has(id) }), go = () => new Promise<string[]>((ok) => ix.find("gravity", (r: Any) => { if (r.done) ok(r.hits.map((h: Any) => h.id)); }));
  assert.deepEqual(await go(), ["a", "b"]); L = [L[1]]; assert.deepEqual(await go(), ["b"]); no.add("b"); assert.deepEqual(await go(), []);
});
test("after clear nothing that was on its way is shown", async () => {
  const seen: unknown[] = [], ix = S.make({ list: () => [doc("a", "A", "", { read: () => wait(5).then(() => ({ cover: "full", entries: [{ key: "", parts: [{ t: "secret" }] }] })) })] });
  ix.find("secret", (r: Any) => seen.push(r)); const n = seen.length; ix.clear(); await wait(20); assert.equal(seen.length, n); assert.equal(ix.size(), 0);
});
test("it keeps no more than it may", async () => {
  const docs = Array.from({ length: 20 }, (_, i) => doc("d" + i, "D" + i, "gravity ".repeat(100))), ix = S.make({ list: () => docs, keep: 5000 }), r: Any = await new Promise((ok) => ix.find("gravity", (x: Any) => { if (x.done) ok(x); })); assert.equal(r.hits.length, 20); assert.ok(ix.size() <= 5000);
});

/* ---------- the names of the files in a note ---------- */
/** Notes that show a file by its name, as it is in F when they are read, and how often each was read. */
const shelf = (F: Record<string, string>, notes: Record<string, string>): { docs: Any[]; n: Record<string, number>; go: (q: string) => Promise<string[]>; ix: Any } => {
  const n: Record<string, number> = {}, docs = Object.entries(notes).map(([id, file]) => doc(id, "Note " + id, "", { read: () => { n[id] = (n[id] || 0) + 1; const t = file ? F[file] || "" : "gravity"; return { cover: "full", entries: [{ key: "", parts: t ? [{ t }] : [] }], ...(file ? { uses: { [file]: t } } : {}) }; } })), ix = S.make({ list: () => docs, file: (id: string) => F[id] || "" });
  return { docs, n, ix, go: (q) => new Promise((ok) => ix.find(q, (r: Any) => { if (r.done) ok(r.hits.map((h: Any) => h.id)); })) };
};
test("a file with a new name is found by that one only, in every note it is in, and no other note is read again", async () => {
  const F = { f: "zzoriginal.webm", g: "other.webm" }, s = shelf(F, { a: "f", b: "f", c: "g", d: "" }); assert.deepEqual(await s.go("zzoriginal"), ["a", "b"]); F.f = "zzrenamed.webm"; s.ix.refresh();
  assert.deepEqual(await s.go("zzrenamed"), ["a", "b"]); assert.deepEqual(await s.go("zzrenamed"), ["a", "b"]); assert.deepEqual(await s.go("zzoriginal"), []); assert.deepEqual(s.n, { a: 2, b: 2, c: 1, d: 1 }); s.ix.refresh(); await s.go("gravity"); assert.deepEqual(s.n, { a: 2, b: 2, c: 1, d: 1 }, "nothing changed, nothing is read");
});
test("a file that wasn't there when its note was read is found once it is, and goes again", async () => {
  const F: Record<string, string> = {}, s = shelf(F, { a: "f", d: "" }); assert.deepEqual(await s.go("zzlate"), []); F.f = "zzlate.webm"; s.ix.refresh(); assert.deepEqual(await s.go("zzlate"), ["a"]); delete F.f; s.ix.refresh(); assert.deepEqual(await s.go("zzlate"), []); F.f = "zzlate.webm"; s.ix.refresh(); assert.deepEqual(await s.go("zzlate"), ["a"]); assert.deepEqual(s.n, { a: 4, d: 1 });
});
test("a file gets a new name while a search is still reading something else: what it shows next has that one", async () => {
  const F = { f: "zzoriginal.webm" }, s = shelf(F, { a: "f" }), b = board(); b.d.id = "slow"; s.docs.push(b.d); const seen = look(s.ix, "zzoriginal"); await sure(() => seen.at(-1)?.ids.length); assert.deepEqual([seen.at(-1).done, seen.at(-1).ids], [false, ["a"]]); const n = seen.length; F.f = "zzrenamed.webm"; s.ix.refresh(); await sure(() => seen.length > n); assert.ok(seen.length > n); assert.deepEqual(seen.at(-1).ids, []); await sure(() => b.R[1]); b.R[1].ok("other words"); await sure(() => seen.at(-1).done); await turn(); assert.deepEqual([seen.at(-1).done, seen.at(-1).ids, seen.filter((x: Any) => x.done).length], [true, [], 1]);
});
test("what was read with a name that has changed since isn't kept, whenever it ends", async () => {
  const F = { f: "zzoriginal.webm" }, R: (() => void)[] = [], d = doc("a", "Note", "", { read: () => { const t = F.f; let go = () => {}; const p = new Promise((ok) => { go = () => ok({ cover: "full", entries: [{ key: "", parts: [{ t }] }], uses: { f: t } }); }); R.push(() => go()); return p; } }), ix = S.make({ list: () => [d], file: (id: string) => (F as Any)[id] || "" });
  const old = look(ix, "zzoriginal"); await turn(); F.f = "zzrenamed.webm"; ix.refresh(); const s = look(ix, "zzrenamed"); await turn(); R[0](); await turn(); assert.ok(old.concat(s).every((x: Any) => !x.ids.length), JSON.stringify([old, s])); assert.equal(R.length, 2, "it is read again"); R[1](); await turn(); assert.deepEqual(s.at(-1), { done: true, ids: ["a"], cover: { preview: 0, failed: 0 } }); assert.deepEqual(look(ix, "zzoriginal"), [{ done: true, ids: [], cover: { preview: 0, failed: 0 } }]);
});
test("the names a note was read with go with it: when it is deleted, when it changed, when there is no room, and for the next account", async () => {
  const F = { f: "zzoriginal.webm" }, s = shelf(F, { a: "f", b: "f" }), asked: string[] = [], ix = S.make({ list: () => s.docs, file: (id: string) => { asked.push(id); return (F as Any)[id] || ""; } }), go = (q: string) => new Promise<string[]>((ok) => ix.find(q, (r: Any) => { if (r.done) ok(r.hits.map((h: Any) => h.id)); })), none: string[] = [];
  await go("zzoriginal"); assert.deepEqual(asked, none, "typing doesn't look at the files"); await go("zzo"); assert.deepEqual(asked, none); ix.refresh(); assert.equal(asked.length, 2); asked.length = 0; s.docs.pop(); await go("zzoriginal"); ix.refresh(); assert.equal(asked.length, 1, "the deleted one isn't asked about any more"); asked.length = 0; ix.clear(); ix.refresh(); assert.deepEqual([asked, ix.size()], [[], 0]);
  const full = S.make({ list: () => s.docs, keep: 1, file: (id: string) => { asked.push(id); return ""; } }); await new Promise<void>((ok) => full.find("zzoriginal", (r: Any) => { if (r.done) ok(); })); full.refresh(); assert.deepEqual(asked, [], "what there was no room for isn't either");
});

/* ---------- what was read too late ---------- */
/** A read that ends when the test says so. */
function later(): Any { const d: Any = {}; d.p = new Promise((ok, no) => { d.ok = (t: string) => ok({ cover: "full", entries: [{ key: "", parts: [{ t }] }] }); d.no = () => no(new Error("timeout")); }); return d; }
/* turn(): what the engine put off has happened. Counted in turns and not in time, as a busy computer can stand still between two of them. sure(): this has happened, however long it took */
const turn = async () => { for (let i = 0; i < 10; i++) await wait(1); }, sure = async (ok: () => unknown) => { for (let i = 0; i < 1000 && !ok(); i++) await wait(5); }, look = (ix: Any, q: string): Any => { const seen: Any[] = []; ix.find(q, (r: Any) => seen.push({ done: r.done, ids: r.hits.map((h: Any) => h.id), cover: plain(r.cover) })); return seen; };
/** One thing in a database, whose reads are in R, in the order they began. */
const board = (more: Any = {}): { d: Any; R: Any[] } => { const R: Any[] = []; return { R, d: doc("a", "Board", "", { kind: "tasks", live: true, read: () => { const x = later(); R.push(x); return x.p; }, ...more }) }; };
for (const bad of [false, true]) test(`an old read that ${bad ? "fails" : "ends"} last changes nothing`, async () => {
  const { d, R } = board(), ix = S.make({ list: () => [d] }); look(ix, "older"); await turn(); assert.equal(R.length, 1); /* A */
  ix.refresh(); const b = look(ix, "newer"); await turn(); assert.equal(R.length, 2); R[1].ok("the newer words"); await turn(); assert.deepEqual(b.at(-1), { done: true, ids: ["a"], cover: { preview: 0, failed: 0 } }); const size = ix.size();
  if (bad) R[0].no(); else R[0].ok("the older words, and quite a few more of them"); await turn(); assert.equal(b.filter((x: Any) => x.done).length, 1); assert.equal(ix.size(), size);
  for (const [q, ids] of [["older", []], ["newer", ["a"]], ["newer", ["a"]]] as const) { const s = look(ix, q); assert.deepEqual(s, [{ done: true, ids, cover: { preview: 0, failed: 0 } }], q); } assert.equal(R.length, 2);
});
test("an old read that ends first changes nothing either", async () => {
  const { d, R } = board(), ix = S.make({ list: () => [d] }); look(ix, "older"); await turn(); ix.refresh(); const s = look(ix, "older"); await turn(); R[0].ok("the older words"); await turn(); assert.ok(s.every((x: Any) => !x.done && !x.ids.length), JSON.stringify(s)); assert.equal(ix.size(), 0); R[1].no(); await turn(); assert.deepEqual(s.at(-1), { done: true, ids: [], cover: { preview: 0, failed: 1 } });
});
test("a change while a search is still reading: it reads that again, and ends once", async () => {
  const { d, R } = board(), ix = S.make({ list: () => [d, doc("n", "Note", "older and newer words")] }), s = look(ix, "newer"); await turn(); ix.refresh(); await turn(); assert.equal(R.length, 2); R[1].ok("newer"); await turn(); R[0].ok("older"); await turn(); ix.refresh(); await turn(); assert.equal(s.filter((x: Any) => x.done).length, 1); assert.deepEqual(s.at(-1).ids, ["a", "n"]);
});
test("what was found in something that changed isn't shown until it was read again", async () => {
  const { d, R } = board(); let notes = 0; const n = doc("n", "Note", "", { read: () => { notes++; return { cover: "full", entries: [{ key: "", parts: [{ t: "gravity" }] }] }; } }), ix = S.make({ list: () => [d, n] }); const a = look(ix, "gravity"); await turn(); R[0].ok("gravity"); await turn(); assert.deepEqual(a.at(-1).ids, ["a", "n"]);
  ix.refresh(); const b = look(ix, "gravity"); await turn(); await wait(80); assert.ok(b.length && b.every((x: Any) => !x.done && x.ids.join() === "n"), JSON.stringify(b)); R[1].ok("nothing of that"); await turn(); assert.deepEqual([b.at(-1).done, b.at(-1).ids], [true, ["n"]]); assert.equal(notes, 1);
});
test("a change while something else is still being read takes away what it found at once", async () => {
  const a = board(), b = board(); b.d.id = "b"; const ix = S.make({ list: () => [a.d, b.d] }), s = look(ix, "gravity"); await sure(() => a.R[0]); a.R[0].ok("gravity"); await sure(() => s.at(-1)?.ids.length); assert.deepEqual([s.at(-1).done, s.at(-1).ids], [false, ["a"]]); const n = s.length; ix.refresh(); await sure(() => s.length > n); await wait(80); assert.ok(s.length > n && s.slice(n).every((x: Any) => !x.ids.length && !x.done), JSON.stringify(s.slice(n)));
  a.R[1].ok("other words"); b.R[1].ok("gravity"); await sure(() => s.at(-1).done); assert.deepEqual([s.at(-1).done, s.at(-1).ids], [true, ["b"]]);
});
test("what was on the screen is read again before the rest", async () => {
  const order: string[] = [], docs = Array.from({ length: 20 }, (_, i) => doc("d" + i, "D" + i, "", { live: true, read: () => { order.push("d" + i); return wait(1).then(() => ({ cover: "full", entries: [{ key: "", parts: [{ t: i === 17 ? "gravity" : "words" }] }] })); } })), ix = S.make({ list: () => docs }), go = () => new Promise<Any>((ok) => ix.find("gravity", (r: Any) => { if (r.done) ok(r); }));
  await go(); assert.equal(order.length, 20); order.length = 0; ix.refresh(); assert.equal((await go()).hits[0].id, "d17"); assert.equal(order[0], "d17"); assert.equal(order.length, 20);
});
test("typing on doesn't read again what is being read", async () => {
  const { d, R } = board(), ix = S.make({ list: () => [d] }), all = ["g", "gr", "gra"].map((q) => look(ix, q)); await turn(); all.push(look(ix, "grav")); await turn(); assert.equal(R.length, 1); R[0].ok("gravity"); await turn(); assert.deepEqual(all.map((s) => s.filter((x: Any) => x.done).length), [0, 0, 0, 1]); assert.deepEqual(all[3].at(-1).ids, ["a"]);
});
test("no more than six are read at a time, however often it changes", async () => {
  let now = 0, most = 0; const R: Any[] = [], docs = Array.from({ length: 20 }, (_, i) => doc("d" + i, "D" + i, "", { live: true, read: () => { most = Math.max(most, ++now); const x = later(); R.push(x); const end = () => { now--; }; x.p.then(end, end); return x.p; } })), ix = S.make({ list: () => docs }); let s: Any;
  for (const q of ["w", "wo", "wor", "word"]) { s = look(ix, q); await turn(); ix.refresh(); } s = look(ix, "words"); for (let i = 0; i < 200 && !s.at(-1)?.done; i++) { R.splice(0).forEach((x, n) => (n % 5 ? x.ok("words") : x.no())); await turn(); } assert.equal(s.filter((x: Any) => x.done).length, 1); assert.ok(most <= 6, String(most)); assert.equal(now, 0); assert.ok(ix.size() > 0);
});
test("something that was deleted or moved away while it was read isn't kept", async () => {
  const { d, R } = board(); let L = [d]; const ix = S.make({ list: () => L }); look(ix, "gravity"); await turn(); L = []; const s = look(ix, "gravity"); R[0].ok("gravity"); await turn(); assert.deepEqual(s, [{ done: true, ids: [], cover: { preview: 0, failed: 0 } }]); assert.equal(ix.size(), 0);
});
test("another account while something is read: nothing of the first one is kept, and the second isn't held up", async () => {
  const one = Array.from({ length: 9 }, (_, i) => { const x = board(); x.d.id = "one" + i; return x; }), two = board(); two.d.id = "two"; let L = one.map((x) => x.d); const ix = S.make({ list: () => L }), was = look(ix, "secret"); await turn(); const n = was.length; ix.clear(); L = [two.d]; const s = look(ix, "secret"); await turn(); assert.equal(two.R.length, 1);
  one.forEach((x) => x.R.forEach((r: Any) => r.ok("secret"))); await turn(); assert.equal(was.length, n); assert.equal(ix.size(), 0); assert.ok(s.every((x: Any) => !x.ids.length && !x.done)); two.R[0].ok("mine"); await turn(); assert.deepEqual([s.at(-1).done, s.at(-1).ids], [true, []]); assert.equal(ix.size(), 8);
});

test("what the first account was still reading doesn't let the second read more than six at a time", async () => {
  const one = Array.from({ length: 6 }, (_, i) => { const x = board(); x.d.id = "one" + i; return x; }), R: Any[] = []; let L = one.map((x) => x.d); const ix = S.make({ list: () => L }); look(ix, "a"); await turn(); ix.clear();
  L = Array.from({ length: 20 }, (_, i) => doc("two" + i, "T", "", { live: true, read: () => { const x = later(); R.push(x); return x.p; } })); look(ix, "a"); await turn(); one.forEach((x) => x.R[0].ok("secret")); await wait(30); assert.equal(R.length, 6);
});

/* ---------- tags ---------- */
const tagged = (id: string, labels: string[], more: Any = {}): Any => doc(id, "Untitled " + id, more.body || "", { labels, ...more });
test("a tag finds its note, typed with # or without, in any case", async () => {
  for (const [tag, qs] of [["exam", ["exam", "#exam", "EXAM", "#Exam"]], ["Final Exam", ["final exam", "#final exam"]], ["ប្រឡង", ["ប្រឡង", "#ប្រឡង", "ប្រ\u200bឡង"]], ["Cafe\u0301", ["café", "#CAFÉ"]], ["c#", ["c#", "#c#"]], ["c++", ["c++", "#C++"]]] as const) for (const q of qs) { const r = await found(q, [tagged("a", [tag]), doc("b", "Other", "nothing")]); assert.deepEqual(r.hits.map((h: Any) => [h.id, h.text, h.loose]), [["a", "#" + tag, false]], `${q} → ${tag}`); assert.ok(S.marks(r.hits[0].text, r.q).length, q); }
  for (const q of ["exa", "#exa", "exams", "#"]) assert.deepEqual(await ids(q, [tagged("a", ["exam"])]), [], q);
});
test("a tag comes after a title and before the words of a note", async () => {
  assert.deepEqual(await ids("exam", [doc("body", "Diary", "the exam is near", { updated: 99 }), doc("head", "Diary", [{ t: "Exam", k: "head" }], { updated: 50 }), tagged("tag", ["exam"]), doc("title", "My exam")]), ["title", "tag", "head", "body"]);
});
test("a note that is found by its title, a tag and its words is found once", async () => {
  const r = await found("exam", [tagged("a", ["exam"], { title: "Exam", body: "about the exam" })]); assert.equal(r.hits.length, 1); assert.equal(r.hits[0].tier, 0); const t = await found("exam", [tagged("a", ["exam"], { body: "about the exam" })]); assert.deepEqual(t.hits.map((h: Any) => h.text), ["#exam \u00b7 about the exam"]);
});
test("a word of a longer tag counts next to other words, and a title needs no tag to explain it", async () => {
  const d = tagged("a", ["Final Exam"], { title: "Entropy", body: "heat flows one way" }); assert.deepEqual((await found("exam heat", [d])).hits.map((h: Any) => [h.id, h.text]), [["a", "#Final Exam \u00b7 heat flows one way"]]); assert.equal((await found("entropy", [tagged("a", ["entropy"], { title: "Entropy" })])).hits[0].text, ""); assert.deepEqual((await found("exam ships", [d])).hits.map((h: Any) => h.loose), [true]);
});
test("a tag, a project, a kind and words go together", async () => {
  const d = tagged("a", ["exam", "week-3"], { kind: "slides", tags: "slides slide today", names: "Physics", title: "Entropy", body: "heat flows one way" }), o = tagged("b", ["exam"], { names: "History", title: "Trade", body: "ships" }); for (const q of ["#exam physics", "exam slides", "heat #exam", "#week-3 entropy", "physics slides heat exam"]) assert.deepEqual(await ids(q, [d, o]), ["a"], q); assert.match((await found("heat #exam", [d, o])).hits[0].text, /^#exam \u00b7 heat flows/);
});
test("the name of the project that is open counts next to other words, and finds nothing by itself", async () => {
  const L = [tagged("a", ["exam"], { scope: "Physics II" }), doc("b", "Waves", "physics of sound", { scope: "Physics II" }), doc("c", "Trade", "ships", { scope: "Physics II" })]; assert.deepEqual(await ids("#exam physics", L), ["a"]); assert.deepEqual(await ids("physics", L), ["b"]); assert.deepEqual(await ids("ships physics ii", L), ["c"]); const part = await found("hysics ships", L); assert.deepEqual(part.hits.map((h: Any) => [h.id, h.loose]), [["c", true]]);
});
test("when nothing has all the words, a tag is one of them, and it is said", async () => {
  const r = await found("exam volcano", [tagged("a", ["exam"]), doc("b", "Other", "nothing")]); assert.deepEqual(r.hits.map((h: Any) => [h.id, h.text, h.loose]), [["a", "#exam", true]]); assert.equal(S.say(r).note, "Nothing has all of these words."); assert.equal(S.say({ hits: [], cover: { preview: 0, failed: 0 }, done: false }).note, "Searching\u2026");
});
test("# is still a sign like any other", async () => {
  const docs = [doc("cs", "Languages", "we use C# here"), doc("inc", "Code", "#include <stdio.h>"), doc("c", "Plain", "we use C here"), doc("word", "Words", "include it")]; assert.deepEqual(await ids("c#", docs), ["cs"]); assert.deepEqual(await ids("#include", docs), ["inc"]);
});
test("a tag that is taken off no longer finds its note, and nothing is read again for it", async () => {
  let n = 0; const d = tagged("a", ["exam"], { read: () => { n++; return { cover: "full", entries: [{ key: "", parts: [{ t: "words" }] }] }; } }), ix = S.make({ list: () => [d] }), go = () => new Promise<Any>((ok) => ix.find("exam", (r: Any) => { if (r.done) ok(r.hits.length); })); assert.equal(await go(), 1); d.labels = []; assert.equal(await go(), 0); assert.equal(n, 1);
});

/* ---------- how much stays in memory ---------- */
test("size() is two bytes for each UTF-16 unit of the compared text, whatever happens to it", async () => {
  let t = "ABC de", L: Any[] = []; const d = doc("a", "A", "", { live: true, read: () => ({ cover: "full", entries: [{ key: "", parts: [{ t }] }] }) }), e = doc("e", "E", "ខ្មែរ 😀"), ix = S.make({ list: () => L, keep: 1000 }), go = (q: string) => new Promise<Any>((ok) => ix.find(q, (r: Any) => { if (r.done) ok(r.hits.length); })), is = (s: string) => S.fold(s).length * 2;
  L = [d, e]; await go("abc"); assert.equal(ix.size(), is(t) + is("ខ្មែរ 😀")); for (const x of ["longer than it was before", "x", "", "ញូតុន ".repeat(9), "x"]) { t = x; ix.refresh(); await go("x"); assert.equal(ix.size(), is(t) + is("ខ្មែរ 😀")); }
  L = [e]; await go("x"); assert.equal(ix.size(), is("ខ្មែរ 😀")); ix.refresh(); ix.refresh(); assert.equal(ix.size(), is("ខ្មែរ 😀")); ix.clear(); ix.clear(); ix.refresh(); assert.equal(ix.size(), 0); await go("x"); assert.ok(ix.size() > 0);
});
test("something bigger than all there is room for is found each time, and not kept", async () => {
  let t = "gravity ".repeat(400) + "first"; const big = doc("big", "Big", "", { live: true, read: () => Promise.resolve({ cover: "full", entries: [{ key: "", parts: [{ t }] }] }) }), small = doc("small", "Small", "gravity"), ix = S.make({ list: () => [big, small], keep: 100 }), go = (q: string) => new Promise<Any>((ok) => ix.find(q, (r: Any) => { if (r.done) ok(r.hits.map((h: Any) => h.id)); }));
  for (let i = 0; i < 5; i++) { assert.deepEqual(await go("gravity"), ["big", "small"]); assert.equal(ix.size(), 14); } assert.deepEqual(await go("first"), ["big"]); t = "gravity second"; assert.deepEqual(await go("first"), []); assert.deepEqual(await go("second"), ["big"]); assert.ok(ix.size() <= 100 && ix.size() >= 14);
});
test("the places of letters that are kept for showing stay few, and short", () => {
  const all = new Set<Map<unknown, Any>>(); class Spy extends Map<unknown, Any> { constructor(x?: any) { super(x); all.add(this); } } const T = load(page({ Map: Spy }), "shared/core/workspace-search.ts").WorkspaceSearch, held = () => Math.max(0, ...[...all].map((m) => [...m.keys()].reduce((n: number, k) => n + String(k).length, 0))), q = T.ask("ទំនាញ");
  for (let i = 0; i < 300; i++) { const t = `${i} ${"ការសិក្សារូបវិទ្យា".repeat(i % 7 ? 20 : 900)} ទំនាញ ${"words ".repeat(50)}`, x = T.excerpt(t, q); assert.equal(x.t.slice(...x.m[0]), "ទំនាញ"); } assert.ok(held() <= 120000, String(held())); const n = Math.max(0, ...[...all].map((m) => m.size)); assert.ok(n <= 81, String(n)); T.make({ list: () => [] }).clear(); assert.equal(held(), 0);
});
test("the end of a very long text is shown like that of a short one", () => {
  const seg = new Intl.Segmenter("km", { granularity: "grapheme" }); for (const unit of ["filler words ", "e\u0301a\u0308", "ការសិក្សារូបវិទ្យា", "👩‍👩‍👧🇰🇭👍🏽 "]) for (const end of ["", ` ${unit.repeat(9)}`]) { const t = unit.repeat(Math.ceil(30000 / unit.length)) + "zzTail" + end, x = S.excerpt(t, S.ask("zztail"), 96, 28), core = x.t.replace(/^…|…$/g, ""), at = t.lastIndexOf(core); assert.ok(at > 0); assert.deepEqual(plain(x.m).map(([a, b]: number[]) => x.t.slice(a, b)), ["zzTail"]); assert.ok(x.t.length <= 110 && x.t.startsWith("…"), x.t); const from = Math.max(0, at - 600), near = new Set([...seg.segment(t.slice(from))].map((g) => g.index + from)); if (!/🇰🇭/.test(unit)) assert.ok(near.has(at), JSON.stringify(x.t)); }
});

/* ---------- the way to what was found ---------- */
test("an address only says where, never what", () => {
  const go = (h: Any) => S.href({ id: "n 1", kind: "note", at: null, ...h });
  assert.equal(go({}), "notes?note=n%201"); assert.equal(go({ at: { task: "t1" } }), "notes?note=n%201&task=t1"); assert.equal(go({ at: { section: "s-2" } }), "notes?note=n%201#s-2");
  assert.equal(go({ kind: "file", id: "f1" }), "notes?file=f1"); assert.equal(go({ kind: "project", id: "" }), "notes?project=home"); assert.equal(go({ kind: "folder", id: "f2", project: "p1" }), "notes?project=p1#at=folder.f2");
  for (const at of [{ block: 4, sum: "k3f9" }, { slide: "p7" }, { sheet: "abcdefgh", row: "12", col: "3" }, { sheet: "abcdefgh" }, { board: "b1", item: "i9" }]) { const u = go({ at }); assert.match(u, /^notes\?note=n%201#at=[\w.%-]+$/); assert.deepEqual(plain(S.spot(u.slice(u.indexOf("#")))), at); }
});
test("an address someone made up leads nowhere", () => {
  for (const h of ["", "#", "#at=", "#at=block.x.1", "#at=slide.<img>", "#at=javascript.1", "#at=cell.a", "#section", "#at=%E0%A4%A"]) assert.equal(S.spot(h), null, h);
});

/* ---------- what is said about it ---------- */
test("each result says what it is and where in it", () => {
  const what = (kind: string, more: Any = {}) => S.what({ kind, inside: "", quote: null, ...more });
  assert.deepEqual([what("note"), what("task", { inside: "Homework" }), what("slide", { inside: "Slide 3" }), what("sheet", { inside: "Marks N300" }), what("lesson", { inside: "Speed" }), what("quote", { quote: { file: "f", name: "Newton.pdf", page: "12" } }), what("canvas", { inside: "Canvas" }), what("group")],
    ["Note", "Task in Homework", "Slide 3", "Spreadsheet \u00b7 Marks N300", "Lesson \u00b7 Speed", "Highlight \u00b7 Newton.pdf, p. 12", "Canvas", "Folder"]);
});
test("no match, only previews and something unreadable are told apart", () => {
  const say = (n: number, cover: Any, first = false) => S.say({ hits: Array(n).fill({}), cover: { preview: 0, failed: 0, ...cover } }, first);
  assert.deepEqual(say(0, {}), { count: "", note: "No matches in saved workspace text." }); assert.deepEqual(say(1, {}), { count: "1 result.", note: "" }); assert.deepEqual(say(12, { preview: 2 }), { count: "12 results.", note: "Some items are only available as previews." });
  assert.deepEqual(say(0, { preview: 1 }), { count: "", note: "No matches found. Some items are only available as previews." }); assert.match(say(3, { failed: 1 }).note, /^Some items couldn\u2019t be read\.$/); assert.match(say(3, {}, true).note, /saved highlights and file names, not what is inside files\.$/);
});
test("there is room for the match even when little fits", () => { const x = S.excerpt("It was a long time before anyone wrote down that force is mass times acceleration, in Latin.", S.ask("force"), 50, 12); assert.ok(x.m[0][0] <= 14, x.t); });
test("what is in a database waits for what can be read at once", async () => {
  const order: string[] = [], doc = (id: string, live: boolean): Any => ({ id, kind: live ? "tasks" : "note", title: id, project: "", where: "", tags: "", updated: 1, v: 1, live, read: () => { order.push(id); return live ? new Promise(() => {}) : { cover: "full", entries: [{ key: "", parts: [{ t: "needle" }] }] }; } });
  const ix = S.make({ list: () => [...Array.from({ length: 8 }, (_, i) => doc(`board${i}`, true)), doc("note1", false)] }); let last: Any | null = null; ix.find("needle", (r: Any) => { last = r; }); await new Promise((ok) => setTimeout(ok, 120)); ix.stop(); assert.equal(order[0], "note1"); assert.deepEqual(last!.hits.map((h: Any) => h.id), ["note1"]);
});

/* ---------- with what is said in PDFs (features/pdf-search/pdf-find.ts puts them in) ---------- */
const hit = (id: string, tier: number, more: Any = {}): Any => ({ id, key: id, kind: "note", project: "", title: id, where: "", inside: "", text: "", at: null, quote: null, tier, loose: tier > 5, score: 0, updated: 1, n: 0, ...more });
const passage = (id: string, page: number, from: number, tier = 4, more: Any = {}): Any => hit(id, tier, { kind: "pdf", key: `${id}/${page}/${from}`, title: `${id}.pdf`, text: "a few words", n: page * 1e7 + from, passage: { v: 5, at: { page, spans: [[from, 4]], sum: "k3x" }, marks: [[2, 5]] }, ...more });
const order = (L: Any[]) => L.map((h) => `${h.kind}:${h.key}`);
test("passages of PDFs take their place among the rest, whichever of them was there first", () => {
  const rest = [hit("title", 0), hit("old", 4, { updated: 3 }), hit("words", 5, { updated: 99 })], P = [passage("b", 2, 10, 4, { updated: 7 }), passage("b", 2, 90, 4, { updated: 7 }), passage("a", 9, 1, 4, { updated: 2 }), passage("a", 1, 1, 5, { updated: 200 })], want = ["note:title", "pdf:b/2/10", "pdf:b/2/90", "note:old", "pdf:a/9/1", "pdf:a/1/1", "note:words"];
  assert.deepEqual(order(S.merge(rest, P)), want); assert.deepEqual(order(S.merge([...rest], [...P].reverse())), want); assert.deepEqual(order(S.merge(S.merge(rest, P.slice(2)), P.slice(0, 2))), want, "also when they come bit by bit");
});
test("the same passage is there once, and two on one page are two", () => {
  const P = [passage("a", 1, 1), passage("a", 1, 50)]; assert.equal(S.merge([], [...P, ...P]).length, 2); assert.equal(S.merge([hit("a", 1, { kind: "file" })], P).length, 3, "the file itself is something else than a place in it");
});
test("with something that fits, what has only some of the words goes", () => {
  assert.deepEqual(order(S.merge([hit("weak", 7)], [passage("a", 1, 1, 5)])), ["pdf:a/1/1"]); assert.deepEqual(order(S.merge([hit("weak", 7)], [])), ["note:weak"]);
});
test("a PDF shows three passages at first, like everything else", () => {
  const L = S.some(S.merge([hit("n", 4)], Array.from({ length: 9 }, (_, i) => passage("long", i + 1, 1, 4, { updated: 9 }))), {}); assert.deepEqual(L.map((x: Any) => x.name || x.kind), ["pdf", "pdf", "pdf", "Show 6 more matches", "note"]);
});
test("where a passage is can be written in an address and read again: numbers and a sum, no words", () => {
  const h = passage("f1", 42, 1000120, 4, { title: "secret name.pdf", text: "secret words" }), to = S.href(h); assert.equal(to, "notes?file=f1#pdf=5.42.k3x.1000120-4"); assert.deepEqual(plain(S.passage(to.slice(to.indexOf("#")))), { v: 5, at: { page: 42, spans: [[1000120, 4]], sum: "k3x" } }); assert.equal(S.spot(to.slice(to.indexOf("#"))), null);
  assert.notEqual(S.href(passage("f1", 42, 10)), S.href(passage("f1", 42, 11)), "each has its own"); assert.equal(S.href(hit("f1", 1, { kind: "file" })), "notes?file=f1");
});
test("an address that isn't right points at nothing", () => {
  for (const s of ["", "#pdf=", "#pdf=5", "#pdf=5.0.k3x.1-4", "#pdf=5.-1.k3x.1-4", "#pdf=5.1e9.k3x.1-4", "#pdf=5.999999.k3x.1-4", "#pdf=5.4.k3x.1-0", "#pdf=5.4.k3x.1-999999", "#pdf=5.4.k3x.99999999-4", "#pdf=5.4.k3x.1", "#pdf=5.4.K3X!.1-4", "#pdf=99999999999999999999.4.k3x.1-4", "#pdf=5.4.k3x.1-4x", "#pdf=5.4.k3x.1-4&q=words", "#at=block.1.x", "#pdf=5.4.k3x" + ".1-4".repeat(5000), "#pdf=NaN.4.k3x.1-4", "#pdf=5.4.%00.1-4"]) assert.equal(S.passage(s), null, s.slice(0, 60));
  assert.deepEqual(plain(S.passage("#pdf=5.4.k3x")), { v: 5, at: { page: 4, spans: [], sum: "k3x" } }, "without a place it is the page");
});
test("a passage says that it is from a PDF, and its page", () => { assert.equal(S.what(passage("a", 42, 1)), "PDF \u00b7 p. 42"); });

const told = (pdf: Any | null, more: Any = {}, first = false): Any => plain(S.say({ hits: [], cover: { preview: 0, failed: 0 }, done: true, read: true, ...(pdf ? { pdf: { state: "ok", next: "", part: "", ...pdf } } : {}), ...more }, first)), one = { hits: [hit("a", 4)] };
test("nothing is called nothing while PDFs are still looked through, and how many there are is only said when it is known", () => {
  assert.deepEqual(told({ state: "busy" }, { done: false }), { count: "", note: "" }); assert.deepEqual(told({ state: "busy", slow: true }, { done: false, ...one }), { count: "", note: "Searching PDFs\u2026" }); assert.deepEqual(told({ state: "busy" }, { done: false, read: false }), { count: "", note: "Searching\u2026" });
  assert.equal(told({ next: "more" }, one).count, "1 result so far."); assert.match(told({ next: "more" }).note, /^Nothing found so far\./); assert.match(told({ next: "more" }, one).note, /More pages of PDFs can be searched/);
  assert.equal(told({}, one).count, "1 result."); assert.equal(told({}).note, "No matches in saved workspace text or indexed PDFs.");
});
test("what was not looked through in PDFs is said, and no more than that", () => {
  assert.equal(told({ state: "off" }).note, "No matches in saved workspace text."); assert.match(told({ state: "off" }, one, true).note, /saved highlights and file names.*turn on PDF search in Settings/); assert.match(told({ state: "none" }, one, true).note, /This browser can\u2019t search inside PDFs/); assert.equal(told(null, one).note, "");
  assert.match(told({ state: "short" }, one).note, /3 characters or more/); assert.match(told({ part: "some" }, one).note, /Some PDFs aren\u2019t indexed.*Settings/); assert.match(told({ part: "paused" }, one).note, /paused/); assert.match(told({ part: "full" }, one).note, /full/);
  assert.match(told({ state: "failed", next: "again" }, one).note, /PDFs couldn\u2019t be searched/); assert.match(told({ state: "failed", next: "again", offline: true }).note, /^No matches found\. .*offline/); assert.doesNotMatch(told({ state: "failed", next: "again" }).note, /indexed PDFs/);
  assert.match(told({}, one, true).note, /only searched in indexed PDFs/);
});
test("the one that is chosen isn't folded away when better ones of the same thing come in before it", () => {
  const H = S.merge([], Array.from({ length: 9 }, (_, i) => passage("long", i + 1, 1, 4, { updated: 9 }))), at = (n: number) => (h: Any) => h === H[n], open: Any = {}; assert.deepEqual(S.some(H, open, at(1)).length, 4); assert.deepEqual(open, {}, "it is there already"); const L = S.some(H, open, at(5)); assert.ok(L.includes(H[5])); assert.deepEqual(open, { long: 3 }); assert.equal(L.at(-1).name, "Show 3 more matches"); assert.deepEqual(S.some(H, open, () => false).length, 7);
});
test("an excerpt of a PDF with a lot in front of the words: that is cut, between words or whole letters, and the same words stay marked", () => {
  const cut = (t: string, M: [number, number][], n: number) => { const r = S.near(t, M, n); return { t: r.t, m: r.m.map(([a, b]: number[]) => r.t.slice(a, b)) }; }, s = "…about something else. On the next page we see that the law of motion holds for every law";
  const a = s.indexOf("law"), b = s.lastIndexOf("law"); assert.deepEqual(cut(s, [[a, a + 3], [b, b + 3]], 12), { t: "…that the law of motion holds for every law", m: ["law", "law"] }); assert.deepEqual(cut("the law", [[4, 7]], 12), { t: "the law", m: ["law"] }, "short already"); assert.deepEqual(cut(s, [], 12), { t: s, m: [] });
  const k = "ការសិក្សារូបវិទ្យាជួយឱ្យយើងយល់អំពីធម្មជាតិ", at = k.indexOf("ធម្មជាតិ"), r = cut(k, [[at, k.length]], 8); assert.deepEqual(r.m, ["ធម្មជាតិ"]); assert.ok(r.t.length < k.length); assert.doesNotMatch(r.t.slice(1), /^\p{M}/u, "no letter is cut in half"); assert.ok(k.endsWith(r.t.slice(1)));
});
