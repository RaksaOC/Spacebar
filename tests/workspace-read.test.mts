/* Which words of a saved thing can be found, and where they lead (src/frontend/shared/core/workspace-read.ts). What needs a page to read html is in browser-read.mts. */
import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { load, page } from "./load.mts";
import { grades, longCell, oldPreview, oldSlides, preview, SECRET, slidesKept, slidesText, talk, UNSEEN } from "./workspace.mts";

const W = load(load(load(load(page(), "features/sheet/sheet-core.ts"), "features/sheet/sheet-fns.ts"), "shared/core/workspace-search.ts"), "shared/core/workspace-read.ts"), R = W.WorkspaceRead;
type Any = Record<string, any>;
const words = (x: Any): string[] => x.entries.flatMap((e: Any) => [e.name, ...e.parts.map((p: Any) => p.t)]).filter(Boolean);
const plain = (x: unknown) => JSON.parse(JSON.stringify(x));
const rec = (k: string, f: Any, t = 1): Any => ({ k, f: { x: 0, ...f }, s: Object.fromEntries(Object.keys(f).map((n) => [n, t])) });

/* ---------- tasks ---------- */
test("a task is found by its title, what it says and its steps, done or not", () => {
  const x = R.tasks({ c1: rec("col", { n: "To do", pos: 1 }), t1: rec("task", { t: "Lab report", d: "Use Newton’s second law\nin part two", col: "c1" }, 5), t2: rec("task", { t: "Old one", col: "c1", done: 1 }, 9), s1: rec("sub", { task: "t1", t: "Draw the graph" }, 12) });
  assert.deepEqual(x.entries.slice(1).map((e: Any) => [e.key, e.kind, e.name, e.at.task, e.updated, e.parts.map((p: Any) => p.t)]), [["t1", "task", "Lab report", "t1", 12, ["Use Newton’s second law in part two", "Draw the graph"]], ["t2", "task", "Old one", "t2", 9, []]]);
  assert.deepEqual(words(x).includes("To do"), true); assert.equal(x.cover, "full");
});
test("a deleted task, step, file or label is not", () => {
  const x = R.tasks({ t1: rec("task", { t: "Here" }), t2: rec("task", { t: "Gone", d: "secret", x: 1 }), s1: rec("sub", { task: "t2", t: "step of a deleted task" }), s2: rec("sub", { task: "t1", t: "deleted step", x: 1 }), f1: rec("file", { task: "t1", n: "private.pdf" }) });
  assert.deepEqual(words(x), ["Here"]);
});
test("a board that isn't one is damaged, not empty", () => { assert.throws(() => R.tasks({ t1: { k: "task" } })); assert.throws(() => R.tasks("nonsense")); });

/* ---------- spreadsheets ---------- */
const book = (more: Any = {}): Any => ({ aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 500, cols: 26 }), bbbbbbbb: rec("sheet", { n: "Plan", pos: 2, rows: 500, cols: 26 }), ...more });
test("a cell far below the preview is found, with its place", () => {
  const x = R.sheet(book({ aaaaaaaar300: rec("row", { v14: "needle in row 300" }) })), e = x.entries[1];
  assert.deepEqual(e.parts.map((p: Any) => [p.t, p.where, p.at]), [["Marks", undefined, { sheet: "aaaaaaaa" }], ["needle in row 300", "Marks N300", { sheet: "aaaaaaaa", row: "300", col: "14" }]]);
});
test("cells are found as they look", () => {
  const x = R.sheet(book({ aaaaaaaar1: rec("row", { v1: 0.25, s1: { nf: "0%" }, v2: "=2+3", v3: "'=text", v4: true }) })); assert.deepEqual(x.entries[1].parts.slice(1).map((p: Any) => p.t), ["25%", "5", "=text", "TRUE"]); assert.equal(x.cover, "full");
});
test("nothing hidden or deleted: sheets, rows, columns, filtered rows", () => {
  const x = R.sheet(book({ aaaaaaaar1: rec("row", { v1: "shown", v2: "hidden column" }), aaaaaaaac2: rec("col", { hide: 1 }), aaaaaaaar2: rec("row", { v1: "hidden row", hide: 1 }), aaaaaaaar3: rec("row", { v1: "deleted row", x: 1 }), bbbbbbbbr1: rec("row", { v1: "other sheet" }), cccccccc: rec("sheet", { n: "Secret", pos: 3, rows: 5, cols: 5, hide: 1 }), ccccccccr1: rec("row", { v1: "hidden sheet" }), dddddddd: rec("sheet", { n: "Gone", x: 1, rows: 5, cols: 5 }), ddddddddr1: rec("row", { v1: "deleted sheet" }) }));
  assert.deepEqual(words(x), ["Marks", "shown", "Plan", "other sheet"]);
  const f = R.sheet(book({ aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 9, cols: 3, flt: { r: "`1,1:1,4`", by: { 1: { no: ["out"] } } } }), aaaaaaaar1: rec("row", { v1: "Name" }), aaaaaaaar2: rec("row", { v1: "in" }), aaaaaaaar3: rec("row", { v1: "out", v2: "filtered away" }) })); assert.ok(!words(f).includes("filtered away"), words(f).join()); assert.ok(words(f).includes("in"));
});
test("the preview a note keeps has nothing in it that is hidden, filtered away or deleted", () => {
  const h = preview(grades()); for (const w of UNSEEN) assert.ok(!h.includes(w), w); for (const w of ["Name", "Score", "zzplaincell", "zzdeepcell marker"]) assert.ok(h.includes(w), w);
  assert.ok(!h.includes("<h3>"), "one sheet that can be seen needs no heading"); const two = grades(); delete two.bbbbbbbb.f.hide; assert.match(preview(two), /<h3>Marks<\/h3>.*<h3>zzhiddenname<\/h3>.*zzhiddensheet/);
});
test("the preview stays as short as it was, and the book as it is", () => {
  const rows: Any = { aaaaaaaac2: rec("col", { hide: 1 }) }; for (let r = 1; r <= 200; r++) rows["aaaaaaaar" + r] = rec("row", { ...Object.fromEntries(Array.from({ length: 20 }, (_, c) => ["v" + (c + 1), `r${r}c${c + 1}.`])), ...(r <= 50 ? { hide: 1 } : {}) }); const b = book(rows), was = JSON.stringify(b), h = preview(b);
  assert.equal(JSON.stringify(b), was); assert.equal(h.match(/<tr>/g)!.length, 60); assert.ok(h.startsWith("<table><tbody><tr><td>r51c1.</td><td>r51c3.</td>") || h.includes("<tr><td>r51c1.</td><td>r51c3.</td>")); assert.ok(h.split("</tr>")[0].match(/<td>/g)!.length <= 12);
  assert.ok(preview(book({ aaaaaaaar1: rec("row", { v1: "x".repeat(900) }) })).includes(`<td>${"x".repeat(200)}</td>`));
});
test("a book with everything hidden still has something to keep, so that its note isn't taken for an empty one", () => {
  const K = (r: Any) => new W.SheetCore.Book(r), all = book({ aaaaaaaar1: rec("row", { v1: "secret", hide: 1 }) }); assert.equal(K(all).html(), ""); assert.match(K(all).kept(), /^<table>/); assert.ok(!K(all).kept().includes("secret")); assert.equal(K({ aaaaaaaa: rec("sheet", { n: "Sheet 1", rows: 9, cols: 9 }) }).kept(), "");
});
test("with the whole book here, only what can be seen is found, in its cell", () => {
  const x = R.sheet(grades()), all = words(x).join(" "); for (const w of UNSEEN) assert.ok(!all.includes(w), w); const at = (w: string) => x.entries.flatMap((e: Any) => e.parts).find((p: Any) => p.t.includes(w)); assert.deepEqual([at("zzdeepcell").where, at("zzplaincell").at, x.cover], ["Marks C639", { sheet: "aaaaaaaa", row: "5", col: "1" }, "full"]);
});
test("without the book, a spreadsheet is found by its name alone, whatever its preview says", async () => {
  const from = (sheet: () => Promise<unknown>): Any => ({ tasks: () => Promise.resolve(null), sheet, lesson: () => Promise.resolve(null), deck: () => null, file: () => "" }), ways: [string, () => Promise<unknown>][] = [["nothing here", () => Promise.resolve(null)], ["blocked", () => Promise.reject(new Error("blocked"))], ["not a book", () => Promise.resolve("nonsense")], ["a damaged row", () => Promise.resolve({ ...grades(), aaaaaaaar2: "damaged" })]];
  for (const html of [preview(grades()), oldPreview(grades())]) for (const [name, sheet] of ways) { const x = await R.read({ id: "a", kind: "sheet", html }, from(sheet)); assert.deepEqual([x.cover, words(x)], ["preview", []], name); }
});
test("a row that a filter may hide, but there was no time to tell, is left out and that is said", () => {
  const B = W.SheetCore.Book.prototype, was = B.begin; B.begin = function () { this.end = 1; this.ops = 0; };
  try { const b = book({ aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 500, cols: 26, flt: { r: "`1,1:1,9`", by: { 1: { no: ["0"] } } } }), aaaaaaaar1: rec("row", { v1: "Head" }), aaaaaaaar2: rec("row", { v1: "=SUM(`3,1:26,500`+1)*0", v2: "zzmaybe" }), aaaaaaaar3: rec("row", { v1: "x", v2: "zzsurely" }) }), x = R.sheet(b); assert.ok(!words(x).includes("zzmaybe"), words(x).join()); assert.ok(words(x).includes("zzsurely")); assert.equal(x.cover, "preview"); assert.ok(!new W.SheetCore.Book(b).html().includes("zzmaybe")); } finally { B.begin = was; }
});
test("a formula that took too long isn't a word of the book, and is said to be missing", () => {
  const B = W.SheetCore.Book.prototype, was = B.begin; B.begin = function () { this.end = 1; this.ops = 0; }; try { const x = R.sheet(book({ aaaaaaaar1: rec("row", { v1: "=SUM(`3,1:26,500`+1)", v2: "fine" }) })); assert.deepEqual(words(x), ["Marks", "fine", "Plan"]); assert.equal(x.cover, "preview"); } finally { B.begin = was; }
});
test("a long cell is found to its very end", () => {
  const t = longCell(), x = R.sheet(book({ aaaaaaaar10: rec("row", { v2: t }), aaaaaaaar11: rec("row", { v2: longCell("zzhiddentail"), hide: 1 }) })), p = x.entries[1].parts[1]; assert.equal(t.length, 30000); assert.ok(t.indexOf("zzbefore") < 2000 && t.indexOf("zzafter") > 2000 && t.indexOf("zztailcell") > 29900);
  for (const w of ["zzbefore", "zzafter", "zztailcell"]) assert.ok(p.t.includes(w), w); assert.deepEqual([p.where, p.at, x.cover], ["Marks B10", { sheet: "aaaaaaaa", row: "10", col: "2" }, "full"]); assert.ok(!words(x).join().includes("zzhiddentail"));
});
test("what a formula puts in the cells beside it is found there", () => {
  const x = R.sheet(book({ aaaaaaaar1: rec("row", { v1: "pear", v3: "=SORT(`1,1:1,2`)" }), aaaaaaaar2: rec("row", { v1: "apple" }) })); assert.deepEqual(x.entries[1].parts.slice(1).map((p: Any) => [p.t, p.where]).sort(), [["apple", "Marks A2"], ["apple", "Marks C1"], ["pear", "Marks A1"], ["pear", "Marks C2"]]); assert.equal(x.cover, "full");
});
test("too many cells for one search are said to be too many", () => {
  const rows: Any = {}; for (let r = 1; r <= 400; r++) rows["aaaaaaaar" + r] = rec("row", Object.fromEntries(Array.from({ length: 80 }, (_, c) => ["v" + (c + 1), "w"]))); const b = book(rows); b.aaaaaaaa.f.cols = 100; const x = R.sheet(b); assert.equal(x.cover, "preview");
});
test("a book with too much to work out says that it isn't all of it", () => {
  const rows: Any = {}; for (let r = 1; r <= 450; r++) rows["aaaaaaaar" + r] = rec("row", { v1: "=ROW()", v2: "word" + r }); const x = R.sheet(book(rows)); assert.equal(x.cover, "preview"); assert.ok(words(x).includes("word450"));
});

/* ---------- slides and canvases ---------- */
const box = (id: string, more: Any): Any => ({ id, type: "text", x: 0, y: 0, w: 10, h: 10, text: "", ...more });
test("a shown slide is found by its words, a hidden one isn't", () => {
  const x = R.deck({ v: 1, pages: [{ id: "p1", doc: { items: [box("b", { y: 50, text: "the body" }), box("a", { text: "Entropy" }), box("n", { pn: 1, text: "1" }), box("h", { hidden: true, text: "hidden box" }), box("t", { y: 90, type: "table", cells: [["cell one", "cell two"]] })] } }, { id: "p2", hide: true, doc: { items: [box("c", { text: "hidden slide" })] } }, { id: "p3", doc: { items: [box("d", { text: "last one" })] } }, null] });
  assert.deepEqual(x.entries.slice(1).map((e: Any) => [e.key, e.kind, e.where, e.at.slide, e.parts.map((p: Any) => [p.t, p.k])]), [["p1", "slide", "Slide 1", "p1", [["Entropy", "head"], ["the body", "body"], ["cell one", "body"], ["cell two", "body"]]], ["p3", "slide", "Slide 2", "p3", [["last one", "head"]]]]);
  assert.throws(() => R.deck({ v: 1 }));
});
test("the words a note keeps of its slides have nothing in them that is hidden, and the rest is as it was", () => {
  const J = talk(), was = JSON.stringify(J), h = slidesText(J); for (const w of SECRET) assert.ok(!h.includes(w), w);
  assert.equal(h, "<h2>Opening</h2><table><tbody><tr><td>Year</td><td>zzshown cell</td></tr></tbody></table><h2>zzvisible marker here</h2><ol><li>First point</li><li>Second point</li><li>zzlast point</li></ol>"); assert.equal(JSON.stringify(J), was, "the slides themselves stay as they are");
  const bare = talk(); bare.pages.splice(1, 1); bare.pages.forEach((p: Any) => { p.doc.items = p.doc.items.filter((it: Any) => !it.hidden); }); assert.equal(slidesText(bare), h, "as if it had never been there"); J.pages[0].doc.items.push(null); assert.equal(slidesText(J), h);
});
test("a presentation whose words are all hidden still has something to keep, so that its note isn't taken for an empty one", () => {
  const J = talk(); assert.equal(slidesKept(J), slidesText(J)); J.pages.forEach((p: Any) => { p.hide = 1; }); assert.equal(slidesText(J), ""); assert.match(slidesKept(J), /^<table>/); for (const w of [...SECRET, "zzvisible", "Opening"]) assert.ok(!slidesKept(J).includes(w), w);
  const one = { v: 1, pages: [{ id: "a", doc: { v: 1, items: [box("h", { text: "zztopsecret", hidden: true })] } }] }; assert.match(slidesKept(one), /^<table>/); assert.equal(slidesKept({ v: 1, pages: [{ id: "a", doc: { v: 1, items: [box("n", { pn: 1, text: "1" })] } }] }), "", "an empty one stays empty");
});
test("with its slides here, a presentation is found by the words its note keeps, and by no others", () => {
  const J = talk(), x = R.deck(J), L = words(x).map((t) => t.replace(/\s+/g, " ")); assert.equal(x.cover, "full"); for (const w of SECRET) assert.ok(!L.join(" ").includes(w), w); assert.deepEqual(L.join(" "), slidesText(J).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()); assert.deepEqual(x.entries.slice(1).map((e: Any) => [e.at.slide, e.where]), [["tkone", "Slide 1"], ["tktwo", "Slide 2"]]);
});
test("without its slides, or with damaged ones, a presentation is found by its name alone, whatever its note says", async () => {
  const from = (deck: () => unknown): Any => ({ deck, tasks: () => Promise.resolve(null), sheet: () => Promise.resolve(null), lesson: () => Promise.resolve(null), file: () => "" }), half = talk(); half.pages[2].doc = {};
  const ways: [string, () => unknown][] = [["nothing here", () => null], ["not JSON", () => JSON.parse('{"v":1,')], ["not slides", () => "nonsense"], ["pages that aren't any", () => ({ v: 1, pages: "nonsense" })], ["one damaged page", () => half]];
  for (const html of [slidesText(talk()), oldSlides(talk())]) for (const [name, deck] of ways) { const x = await R.read({ id: "a", kind: "deck", html }, from(deck)); assert.deepEqual([x.cover, words(x)], ["preview", []], name); }
});
test("everything written on a canvas is found, and where it stands", () => {
  const p = R.canvas({ v: 1, items: [box("a", { type: "sticky", text: "a sticky\nnote" }), box("b", { type: "rect", text: "in a shape" }), box("c", { type: "table", cells: [["first", ""], ["", "last"]] }), box("d", { type: "chart", title: "Sales", labels: ["May"], series: [{ name: "Cars", values: [1] }] }), box("e", { type: "image", src: "data:x" }), box("f", { text: "hidden", hidden: true }), box("g", { type: "pen", pts: [] })] }, "k1");
  assert.deepEqual(p.map((x: Any) => x.t), ["a sticky note", "in a shape", "first", "last", "Sales", "May", "Cars"]); assert.deepEqual(p[2].at, { board: "k1", item: "c" });
});

/* ---------- what something is and when it was edited ---------- */
test("a note is also found by its kind and its day", () => {
  const now = new Date(2027, 0, 14, 12).getTime(), day = 864e5, t = (kind: string, d: number) => R.tags({ kind, updated: now - d * day }, now);
  assert.match(t("deck", 0), /\bslides\b.*\btoday\b/); assert.match(t("sheet", 1), /\bspreadsheet\b.*\byesterday\b/); assert.match(t("tasks", 3), /\btodo\b.*\bthis week\b/); assert.match(t("", 9), /\blast week\b/); assert.equal(t("", 30).trim(), "");
});

/* ---------- what it belongs to ---------- */
test("a note brings the tags someone gave it, as they were written", () => {
  const d = (tags: unknown) => plain(R.doc({ id: "a", title: "T", html: "", tags, updated: 1 }, {}, { project: "", where: "", names: "" }).labels); assert.deepEqual(d(["exam", "#Week  3", " ", 7]), ["exam", "Week 3", "7"]); assert.deepEqual(d(undefined), []); assert.deepEqual(d("exam"), []);
});

/* ---------- a database that doesn't answer ---------- */
test("a store that never answers gives way to the preview, and the next one waits less", async () => {
  mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1e12 }); W.DOMParser = class { parseFromString() { return { body: { firstChild: null } }; } };
  try { const never = () => new Promise(() => {}), from: Any = { tasks: never, sheet: never, lesson: never, deck: () => null, file: () => "" }; let got: Any | null = null, next: Any | null = null; R.read({ id: "a", kind: "tasks", html: "" }, from).then((x: Any) => { got = x; }); mock.timers.tick(3900); await Promise.resolve(); assert.equal(got, null); mock.timers.tick(200); for (let i = 0; i < 9; i++) await Promise.resolve(); assert.equal(got!.cover, "preview");
    R.read({ id: "b", kind: "sheet", html: "" }, from).then((x: Any) => { next = x; }); mock.timers.tick(400); for (let i = 0; i < 9; i++) await Promise.resolve(); assert.equal(next!.cover, "preview"); } finally { mock.timers.reset(); delete W.DOMParser; }
});
