/* The search as someone uses it, on Home and in Studio, with the made-up workspace of workspace.mts. Needs a test server of its own (see docs/DEVELOPING.md):
   node tests/browser-search.mts http://localhost:3199 [words of the tests to run]
   PART=1/3 runs the first of three parts, so that they can go side by side.
   OUTBOX=<the server's data folder>/outbox adds the tests with two accounts: their sign-up codes are read there */
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { chrome, wait, type Page } from "./chrome.mts";
import { box, emb, fill, grades, KHMER, note, oldPreview, oldSlides, preview, rec, SECRET, slidesText, talk, UNSEEN, workspace, type Fixture } from "./workspace.mts";

const BASE = process.argv[2] || "http://localhost:3199", ONLY = process.argv.slice(3).join(" "), B = await chrome(), T: [string, () => Promise<void>][] = [], test = (name: string, fn: () => Promise<void>) => { if (name.includes(ONLY)) T.push([name, fn]); };
type Any = Record<string, any>;
interface Row { name: string; text: string; key: string; marks: string[]; on: boolean }

const WHOSE = new WeakMap<Page, Awaited<ReturnType<typeof B.person>>>(), OPEN = new AsyncLocalStorage<Awaited<ReturnType<typeof B.person>>[]>(); /* who came in the test that is running: they leave with it, as Home goes on drawing as long as it is open */
async function visit(path: string, w: Fixture | null = workspace(), phone = false, first = ""): Promise<Page> { const who = await B.person(), p = await who.page(`${BASE}/robots.txt`); WHOSE.set(p, who); OPEN.getStore()?.push(who); if (first) await p.send("Page.addScriptToEvaluateOnNewDocument", { source: first }); if (w) await fill(p, w); await p.size(phone ? 390 : 1280, phone ? 844 : 820, phone); await p.send("Page.addScriptToEvaluateOnNewDocument", { source: PEEK }); await p.go(BASE + path); return p; }
/* lets a test look at what Studio has open (APP) and the words that came up and went (TOLD), without anything in the page for it */
const PEEK = 'Object.defineProperty(window, "NotesApp", { configurable: true, set(v) { const part = v.part; let first = true; v.part = (f) => part((App) => { if (first) { first = false; window.APP = App; } f(App); }); Object.defineProperty(window, "NotesApp", { value: v, writable: true }); } }); window.TOLD = []; new MutationObserver((L) => L.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains("toast")) window.TOLD.push(n.textContent); }))).observe(document, { childList: true, subtree: true })';
/** Another tab of the same person, on a page that has nothing to do with notes. */
const tab = (p: Page) => WHOSE.get(p)!.page(`${BASE}/robots.txt`);
const change = (t: Page, id: string, more: Any | null) => t.run((i: string, m: Any | null) => { const k = `hub-note-${i}`; if (m) localStorage.setItem(k, JSON.stringify({ ...JSON.parse(localStorage.getItem(k)!), ...m, updated: Date.now() })); else localStorage.removeItem(k); }, id, more);
/** What another tab wrote in localStorage is here too. Chrome hands it on when this tab has finished what it is doing, so on a slow computer it can come after what the test does next. */
const arrived = async (p: Page, t: Page) => { const all = () => JSON.stringify(Object.keys(localStorage).filter((k) => /^(hub-note-|hub-deck-|sheet:last:)/.test(k)).sort().map((k) => [k, localStorage.getItem(k)])), now = await t.run(all); await p.until(`(${all})() === ${JSON.stringify(now)}`, "what the other tab wrote is here"); };
/* ---------- Home ---------- */
const home = async (w?: Fixture, phone = false, first = "") => { const p = await visit("/projects", w, phone, first); await p.until(() => document.querySelector(".ob") && (window as any).HomeFind, "Home is there"); await p.run(() => document.querySelector<HTMLInputElement>("#q")!.focus()); return p; };
const words = async (p: Page, sel: string, v: string) => { await p.run((s: string) => { const q = document.querySelector<HTMLInputElement>(s)!; q.focus(); q.select(); }, sel); await p.type(v); };
/* the rows once they stand still and the page has read everything. Rows alone can stand still on a busy computer while more is to come */
const reads = (p: Page) => p.run(() => [...document.querySelectorAll("#say, .fd-say")].some((e) => /^Searching/.test(e.textContent!.trim())));
const settle = async (p: Page, fn: () => Promise<Row[]>) => { let was = "", same = 0, r: Row[] = []; for (let i = 0; i < 200 && same < 4; i++) { await wait(50); r = await fn(); const s = JSON.stringify(r); same = s === was && !(await reads(p)) ? same + 1 : 0; was = s; } return r; };
const rows = (p: Page, list: string): Promise<Row[]> => p.run((s: string) => [...document.querySelectorAll<HTMLElement>(`${s} [role=option]`)].map((e) => ({ name: e.querySelector("b")?.textContent || e.textContent!.trim(), text: e.textContent!, key: e.dataset.key || "", marks: [...e.querySelectorAll("mark")].map((m) => m.textContent!), on: e.getAttribute("aria-selected") === "true" })), list);
const found = async (p: Page, v: string) => { await words(p, "#q", v); return (await settle(p, () => rows(p, "#hits"))).filter((r) => !/^(Ask AI|New note)$/.test(r.name)); };
const names = (r: Row[]) => r.map((x) => x.name);
/* ---------- Studio ---------- */
const studio = async (path = "/notes?project=phys0001", w?: Fixture, phone = false) => { const p = await visit(path, w, phone); await p.until(() => (window as any).StudyHubNotes && (window as any).HubFind, "Studio is there"); return p; };
const finder = async (p: Page) => { await p.run(() => { if (!document.querySelector('#tree-head [data-th="more"]')!.getClientRects().length) document.querySelector<HTMLElement>("#side-btn")!.click(); document.querySelector<HTMLElement>('#tree-head [data-th="more"]')!.click(); }); await p.until(() => { const b = [...document.querySelectorAll<HTMLElement>(".mi")].find((e) => e.textContent === "Search"); if (b) b.click(); else if (!document.querySelector(".mi")) document.querySelector<HTMLElement>('#tree-head [data-th="more"]')!.click(); /* the first click can come before anyone listens */ return b; }, "Search in the menu"); await p.until(() => document.querySelector("dialog.fd"), "the finder is open"); };
const here = async (p: Page, v: string) => { if (!(await p.run(() => !!document.querySelector("dialog.fd")))) await finder(p); await words(p, "dialog.fd input", v); return (await settle(p, () => rows(p, "dialog.fd .fd-l"))).filter((r) => !/^New note/.test(r.name)); };
const choose = (p: Page, list: string, name: string) => p.run((s: string, n: string) => { const e = [...document.querySelectorAll<HTMLElement>(`${s} [role=option]`)].find((x) => (x.querySelector("b")?.textContent || "") === n); if (!e) throw new Error(`no row ${n}`); e.click(); }, list, name);
const seen = (p: Page, text: string) => p.until((t: string) => { const w = document.createTreeWalker(document.querySelector(".ed")!, NodeFilter.SHOW_TEXT); while (w.nextNode()) if (w.currentNode.nodeValue!.includes(t)) { const r = w.currentNode.parentElement!.getBoundingClientRect(); return r.height > 0 && r.top > 60 && r.bottom < innerHeight; } return false; }, `"${text}" is on the screen`, text);
const toast = (p: Page, t: RegExp) => p.until((s: string) => new RegExp(s).test((window as any).TOLD.join(" ")), `a toast ${t}`, t.source);
/* the thing at 4000, 3000 can be in view only after the canvas went there */
const far = () => { const cv = (window as any).APP.canvasNow(), v = cv?.view?.(); return !!v && v.x < -2000 && v.y < -1000; };
const stored = (p: Page) => p.run(() => JSON.stringify(Object.keys(localStorage).filter((k) => /^hub-(note|deck)-/.test(k)).sort().map((k) => [k, localStorage.getItem(k)])));

test("studio: finds in the open project only, with the place and the words", async () => {
  const p = await studio(), r = await here(p, "newton's second law"); assert.deepEqual(names(r).sort(), ["Lab report", "Reading notes", "Waves lesson"]); assert.ok(r.every((x) => x.marks.join("").includes("Newton’s second law")), JSON.stringify(r));
  const all = names(await here(p, "zzshared")); assert.deepEqual(all, ["Shared word"]); assert.deepEqual(names(await here(p, "zzhistory")), []); assert.deepEqual(names(await here(p, "syllabus")), []); assert.deepEqual(p.errors, []);
});
test("studio: every kind of work is found, nothing hidden or deleted is", async () => {
  const p = await studio(); for (const [v, n] of [["zzsticky", "Ideas wall"], ["zztable", "Ideas wall"], ["zzcanvas", "Whole canvas"], ["zzslide marker", "Entropy talk"], ["zzdeepcell", "Grade book"], ["zztaskdesc", "Lab report"], ["zztranscript", "Lecture recording"], ["zzlesson", "Waves lesson"], ["principia", "Newton Principia.pdf"], ["week 3", "Week 3"]]) assert.ok(names(await here(p, v)).includes(n), `${v} → ${n}: ${names(await here(p, v))}`);
  for (const v of ["zzhiddenitem", "zzhiddenslide", "zzhiddenrow", "zzhiddensheet", "zzdeletedtask", "zztrashed", "zzinsidefile"]) assert.deepEqual(names(await here(p, v)), [], v);
  assert.deepEqual(names(await here(p, "silence.webm")), ["Only audio"]); /* the note it is in, and no row for the hidden file */
});
test("studio: nothing typed shows the last notes; a question with nothing chosen goes to the AI and not before", async () => {
  const p = await studio(); await finder(p); const r = await rows(p, "dialog.fd .fd-l"); assert.equal(r.length, 6); assert.equal(r[0].name, "Lecture four"); assert.ok(r.every((x) => !x.on)); await here(p, "mechanics"); assert.ok((await rows(p, "dialog.fd .fd-l")).every((x) => !x.on)); assert.ok(!p.asked.some((u) => /notes-ai|ask/.test(u.split(" ")[1].split("?")[0]) && u.startsWith("POST")), "asked the AI");
  assert.equal((await rows(p, "dialog.fd .fd-l")).pop()!.name, "New note “mechanics”");
});
test("studio: a block far down is scrolled to, and the note stays as it was", async () => {
  const p = await studio(), was = await stored(p); await here(p, "zzanchor"); await choose(p, "dialog.fd .fd-l", "A long one"); await seen(p, "zzanchor"); await p.until(() => !document.querySelector("dialog.fd"), "the finder is closed"); await wait(1500); assert.equal(await stored(p), was); assert.equal(await p.run(() => document.querySelectorAll(".ed mark").length), 0);
});
test("studio: a canvas opens at the thing that was found", async () => {
  const p = await studio(); await here(p, "zzcanvas"); await choose(p, "dialog.fd .fd-l", "Whole canvas"); await p.until(far, "the far item is in view"); assert.deepEqual(p.errors, []);
});
test("studio: a canvas in a note is scrolled to", async () => { const p = await studio(); await here(p, "zztable"); await choose(p, "dialog.fd .fd-l", "Ideas wall"); await p.until(() => { const r = document.querySelector('.ed .emb[data-board="kbboard00001"]')?.getBoundingClientRect(); return r && r.top < innerHeight && r.bottom > 0; }, "the board is on the screen"); });
test("studio: slides open at the page", async () => { const p = await studio(); await here(p, "zzslide marker"); await choose(p, "dialog.fd .fd-l", "Entropy talk"); await p.until(() => (window as any).HubDeck.on() && (window as any).HubDeck.at() === 2, "the third page is open"); });
test("studio: a spreadsheet opens at the cell", async () => { const p = await studio(); await here(p, "zzdeepcell"); await choose(p, "dialog.fd .fd-l", "Grade book"); await p.until(() => { return document.querySelector<HTMLInputElement>(".sx-name")?.value === "C639"; }, "C640 is chosen"); });
test("studio: a task opens on its board", async () => { const p = await studio(); await here(p, "zztaskdesc"); await choose(p, "dialog.fd .fd-l", "Lab report"); await p.until(() => document.querySelector<HTMLInputElement>(".tk-tt")?.value === "Lab report", "the task is open"); });
test("studio: what was found has gone when it is opened", async () => {
  const p = await studio(); await here(p, "zzanchor"); await p.run(() => { const n = (window as any).StudyHubNotes.all().nlongn; n.trashed = Date.now(); }); await choose(p, "dialog.fd .fd-l", "A long one"); await toast(p, /isn.t here any more/); assert.notEqual(await p.run(() => document.querySelector<HTMLInputElement>("#title")?.value), "A long one");
});
test("studio: keys and the finder", async () => {
  const p = await studio(); await here(p, "zz"); await p.press("ArrowDown"); let r = await rows(p, "dialog.fd .fd-l"); assert.ok(r[0].on); assert.equal(await p.run(() => document.activeElement!.getAttribute("aria-activedescendant") === document.querySelector('.fd-l [aria-selected="true"]')!.id), true); await p.press("ArrowUp"); r = await rows(p, "dialog.fd .fd-l"); assert.ok(r.at(-1)!.on);
  await p.press("Escape"); assert.equal(await p.run(() => document.querySelector<HTMLInputElement>("dialog.fd input")!.value), ""); await p.press("Escape"); await p.until(() => !document.querySelector("dialog.fd"), "closed");
  await here(p, "zzanchor"); await p.press("ArrowDown"); await p.press("Enter"); await seen(p, "zzanchor");
});

/* ---------- from Home to the place ---------- */
const follow = async (p: Page, v: string, name: string) => { await found(p, v); await choose(p, "#hits", name); await p.until(() => location.pathname.startsWith("/notes") && (window as any).StudyHubNotes, "Studio opened"); };
test("home: a result opens its note at the block, and the address says nothing of it", async () => { const p = await home(); await follow(p, "zzanchor", "A long one"); await seen(p, "zzanchor"); assert.ok(!p.asked.some((u) => /zzanchor/.test(decodeURIComponent(u))), "the words went out"); assert.ok(!(await p.run(() => location.href)).includes("#at")); });
test("home: slides, cell, canvas, task and lesson open at their place", async () => {
  await Promise.all([
    (async () => { const p = await home(); await follow(p, "zzslide marker", "Entropy talk"); await p.until(() => (window as any).HubDeck.on() && (window as any).HubDeck.at() === 2, "third page"); })(),
    (async () => { const p = await home(); await follow(p, "zzdeepcell", "Grade book"); await p.until(() => document.querySelector<HTMLInputElement>(".sx-name")?.value === "C639", "C639"); })(),
    (async () => { const p = await home(); await follow(p, "zzcanvas", "Whole canvas"); await p.until(far, "the far item is in view"); })(),
    (async () => { const p = await home(); await follow(p, "zztaskdesc", "Lab report"); await p.until(() => document.querySelector<HTMLInputElement>(".tk-tt")?.value === "Lab report", "the task"); })(),
    (async () => { const p = await home(); await follow(p, "zzlesson", "Waves lesson"); await p.until(() => document.querySelector(".ls-room iframe"), "the lesson"); assert.equal(await p.run(() => document.querySelectorAll(".toast").length), 0); })(),
  ]);
});
test("home: a folder and a file open by what they already do", async () => {
  await Promise.all([(async () => { const p = await home(); await follow(p, "week 3", "Week 3"); await p.until(() => document.querySelector('.tr-row[data-id="week0003"]')?.getAttribute("aria-expanded") === "true" || document.activeElement?.getAttribute("data-id") === "week0003", "the folder is open"); })(), (async () => { const p = await home(); await follow(p, "principia", "Newton Principia.pdf"); await p.until(() => /Newton Principia/.test(document.body.innerText), "the file"); })()]);
});
test("a place that moved opens its note with a hint", async () => {
  const at = await studio("/notes?note=nlongn#at=block.61.nope"); await toast(at, /moved or was changed/); assert.equal(await at.run(() => document.querySelector<HTMLInputElement>("#title")!.value), "A long one");
  const gone = await studio("/notes?note=ndeck#at=slide.pghide"); await toast(gone, /moved or was changed/); const t = await studio("/notes?note=ntask&task=taskgone"); await toast(t, /moved or was changed/); const c = await studio("/notes?note=nsheet#at=cell.aaaaaaaa.2.1"); await toast(c, /moved or was changed/);
});
test("new note keeps the title that was typed, and it isn't in the request", async () => { const w = workspace(); Object.keys(w.local).filter((k) => /^hub-note-/.test(k) && !/ntitle$/.test(k)).forEach((k) => { delete w.local[k]; }); const p = await home(w); /* a guest has room for five */ await words(p, "#q", "zztitle of mine"); await settle(p, () => rows(p, "#hits")); await p.run(() => [...document.querySelectorAll<HTMLElement>("#hits .new")].find((e) => /New note/.test(e.textContent!))!.click()); await p.until(() => document.querySelector<HTMLInputElement>("#title")?.value === "zztitle of mine", "a note with that title"); assert.ok(!p.asked.some((u) => /zztitle/.test(u))); });

/* ---------- Home: what is found ---------- */
test("home: an exact title comes before one that starts with it, and before the words of a note", async () => { const r = await found(await home(), "mechanics"); assert.deepEqual(names(r), ["Mechanics", "Mechanics of trade", "Lecture four"]); assert.deepEqual(r[2].marks, ["Mechanics"]); });
test("home: a straight apostrophe finds a curly one, in a lesson, a task and a saved quote", async () => { const r = await found(await home(), "newton's second law"); assert.deepEqual(names(r).sort(), ["Lab report", "Reading notes", "Waves lesson"]); assert.ok(r.every((x) => x.marks[0] === "Newton’s second law"), JSON.stringify(r)); assert.match(r.find((x) => x.name === "Reading notes")!.text, /Newton Principia\.pdf, p\. 12/); });
test("home: both projects are searched, with their names", async () => { const r = await found(await home(), "zzshared"); assert.deepEqual(names(r).sort(), ["Mechanics of trade", "Shared word"]); assert.match(r.find((x) => x.name === "Shared word")!.text, /Physics/); assert.match(r.find((x) => x.name === "Mechanics of trade")!.text, /History/); });
test("home: markers in every kind of work, and none that is hidden, deleted or inside a file", async () => {
  const p = await home(); for (const [v, n] of [["zzsticky", "Ideas wall"], ["zztable", "Ideas wall"], ["zzcanvas", "Whole canvas"], ["zzslide marker", "Entropy talk"], ["zzdeepcell", "Grade book"], ["zztaskdesc", "Lab report"], ["zztranscript", "Lecture recording"], ["zzlesson", "Waves lesson"], ["principia.pdf", "Newton Principia.pdf"], ["syllabus", "zzoldfile syllabus.docx"]]) assert.ok(names(await found(p, v)).includes(n), `${v} → ${n}: ${names(await found(p, v))}`);
  for (const v of ["zzhiddenitem", "zzhiddenslide", "zzhiddenrow", "zzhiddensheet", "zzdeletedtask", "zztrashed", "zzinsidefile"]) assert.deepEqual(names(await found(p, v)), [], v); assert.deepEqual(names(await found(p, "silence.webm")), ["Only audio"]);
});
test("home: Khmer, signs and spaces are found as they are written", async () => {
  const p = await home(), mid = KHMER.slice(10, 24); for (const [v, n] of [[mid, "រូបវិទ្យា"], ["ទំនាញ", "មេរៀនវែង"], ["c++", "Mixed words"], ["arrays[0]", "Mixed words"], ["🚀", "Mixed words"], ["newton  law ទីពីរ", "Mixed words"]]) { const r = await found(p, v); assert.equal(names(r)[0], n, `${v}: ${names(r)}`); assert.ok(r[0].marks.length, v); }
  const x = (await found(p, "ទំនាញ"))[0]; assert.deepEqual(x.marks, ["ទំនាញ"]); assert.ok(!/…[\u17b6-\u17d3]/.test(x.text), "starts with a loose mark"); assert.deepEqual(names(await found(p, "c+")), ["Mixed words"]); assert.deepEqual(names(await found(p, "[1]")), []);
});
test("home: a letter that isn't finished doesn't search, the finished one does", async () => {
  const p = await home(); await found(p, "mechanics"); const was = await rows(p, "#hits"); await p.run(() => document.querySelector<HTMLInputElement>("#q")!.select()); await p.send("Input.imeSetComposition", { text: "zzst", selectionStart: 4, selectionEnd: 4 }); await wait(300); assert.deepEqual(names(await rows(p, "#hits")), names(was)); await p.send("Input.insertText", { text: "zzsticky" }); assert.ok(names(await settle(p, () => rows(p, "#hits"))).includes("Ideas wall")); await p.press("Enter", { windowsVirtualKeyCode: 229, text: undefined }); await wait(300); assert.equal(await p.run(() => location.pathname), "/projects"); /* the Enter that ends a word, as Safari sends it */
});
test("home: nothing typed shows the last ones, nothing found says so", async () => { const p = await home(); assert.ok((await rows(p, "#hits")).some((x) => x.name === "Lecture four")); await found(p, "qqqqq"); assert.match(await p.run(() => document.querySelector("#say")!.textContent!), /No matches in saved workspace text\. Search covers saved highlights and file names\. To search inside PDFs, turn on PDF search in Settings\./); await found(p, "qqqqqq"); });
test("home: a title that is html stays text, and nothing in a snippet is a link or a request", async () => { const p = await home(); await found(p, "zzliteral"); assert.equal(await p.run(() => document.querySelectorAll("#hits img, #hits script, #hits a[href*=evil]").length), 0); const s = await studio(); await here(s, "zzliteral"); assert.equal(await s.run(() => document.querySelectorAll(".fd-l img, .fd-l a").length), 0); assert.ok(![...p.asked, ...s.asked].some((u) => /evil|\/x$/.test(u))); });

test("home: a project, a kind or a day narrows it down", async () => { const p = await home(); assert.equal(names(await found(p, "slides entropy"))[0], "Entropy talk"); assert.equal(names(await found(p, "history mechanics"))[0], "Mechanics of trade"); assert.ok(!names(await found(p, "history mechanics")).includes("Mechanics")); const r = names(await found(p, "spreadsheet")); assert.ok(r.includes("Grade book"), r.join()); assert.ok(!r.includes("Mechanics")); });

/* ---------- keys, touch, and what was there before ---------- */
test("home: arrows, Enter and Escape", async () => {
  const p = await home(); await found(p, "zz"); const at = () => p.run(() => { const q = document.querySelector("#q")!, on = document.querySelector('#hits [aria-selected="true"]'); return [q.getAttribute("aria-activedescendant") === on?.id, on?.querySelector("b")?.textContent || on?.textContent]; }); const a = await at(); assert.equal(a[0], true); await p.press("ArrowDown"); const b = await at(); assert.equal(b[0], true); assert.notEqual(a[1], b[1]);
  await p.press("Escape"); assert.deepEqual(await p.run(() => [document.querySelector<HTMLInputElement>("#q")!.value, document.activeElement!.id]), ["", "q"]); await found(p, "zzanchor"); await p.press("Enter"); await p.until(() => location.pathname === "/notes", "Studio"); await seen(p, "zzanchor");
});
test("home: on a phone a result opens with a tap, and the rest is reached by More", async () => {
  const w = workspace(); for (let i = 0; i < 40; i++) w.local[`hub-note-many${i}`] = note(`many${i}`, `Many ${i}`, "<p>zzmany words</p>"); const p = await home(w, true), r = await found(p, "zzmany"), n = r.filter((x) => /^Many/.test(x.name)).length; assert.ok(n > 3 && n < 40, String(n)); await p.run(() => document.querySelector("#hits .more")!.scrollIntoView({ block: "center" })); await p.tap("#hits .more"); const m = (await settle(p, () => rows(p, "#hits"))).filter((x) => /^Many/.test(x.name)).length; assert.ok(m > n, `${m} > ${n}`);
  await found(p, "zzanchor"); await p.run(() => document.querySelector<HTMLElement>("#hits [data-key]:not(.ask,.new)")!.id = "tapme"); await p.tap("#tapme"); await p.until(() => location.pathname === "/notes", "Studio"); await seen(p, "zzanchor");
});

/* ---------- Enter, and the AI. Its answers are made up here in the browser: no key, no server, no credits ---------- */
const ANSWER = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: "<p>A made-up answer [1]</p>" }] } }] })}\n\n`, stub = (p: Page) => p.stub("/api/ask-all", ANSWER), LAW = "newton's second law";
/** Holds back what a store says until the test lets it go. */
const hold = async (p: Page, store: string) => { await p.until((s: string) => (window as any)[s], store, store); await p.run((s: string) => { const S = (window as any)[s], was = S.local; let go = () => {}; const gate = new Promise<void>((ok) => { go = ok; }); (window as any).LET_GO = () => { S.local = was; go(); }; S.local = (id: string) => gate.then(() => was.call(S, id)); }, store); return () => p.run(() => { (window as any).LET_GO(); }); };
const paste = async (p: Page, sel: string, v: string) => { await p.run((s: string) => { const q = document.querySelector<HTMLInputElement>(s)!; q.focus(); q.select(); }, sel); await p.send("Input.insertText", { text: v }); };
const field = (p: Page, sel: string) => p.run((s: string) => [document.querySelector<HTMLInputElement>(s)!.value, document.activeElement === document.querySelector(s)], sel), said = (p: Page, sel: string) => p.run((s: string) => document.querySelector(s)!.textContent!.trim(), sel), on = async (p: Page, list: string) => (await rows(p, list)).filter((r) => r.on).map((r) => r.name);
test("home: Enter while a match is still being read waits for the person, and the AI isn't asked", async () => {
  const p = await home(), sent = await stub(p), go = await hold(p, "TaskStore"); await paste(p, "#q", "zztaskdesc"); await p.press("Enter"); await wait(300); assert.deepEqual(await on(p, "#hits"), []); assert.match(await said(p, "#say"), /Searching/); assert.deepEqual(await field(p, "#q"), ["zztaskdesc", true]);
  await go(); await p.until(() => document.querySelector('#hits [aria-selected="true"] b')?.textContent === "Lab report", "the task is chosen"); await wait(300); assert.equal(await p.run(() => location.pathname), "/projects"); assert.deepEqual(sent, []); assert.ok(!p.asked.some((u) => /ask-all$|notes-ai/.test(u))); await p.press("Enter"); await p.until(() => location.pathname === "/notes", "the best match opens once it is there");
});
test("home: nothing found, a long question, Escape and other words: Enter never asks the AI", async () => {
  const p = await home(), sent = await stub(p); for (const v of ["qqqqq", "newton qqqqq", "what did newton say about force and motion in his second law of them all?", "how are waves made", "is osmosis"]) { await paste(p, "#q", v); await p.press("Enter"); await settle(p, () => rows(p, "#hits")); await p.press("Enter"); await wait(150); assert.deepEqual(await field(p, "#q"), [v, true], v); assert.equal(await p.run(() => location.pathname), "/projects", v); assert.ok(!(await on(p, "#hits")).includes("Ask AI"), v); }
  await paste(p, "#q", "qqqqq"); await settle(p, () => rows(p, "#hits")); assert.match(await said(p, "#say"), /No matches/); await p.press("Enter"); await p.press("Escape"); await p.press("Enter"); await wait(200); assert.equal(await p.run(() => location.pathname), "/projects", "Escape leaves nothing chosen"); await paste(p, "#q", "qq"); await p.press("Enter"); await paste(p, "#q", "qqq"); await p.press("Enter"); await wait(300); assert.deepEqual(sent, []); assert.ok(await p.run(() => document.querySelector<HTMLElement>("#ans")!.hidden)); assert.ok(names(await rows(p, "#hits")).includes("Ask AI"));
});
test("home: a question whose words are all in a note opens the note", async () => { const p = await home(), sent = await stub(p); await paste(p, "#q", LAW); await settle(p, () => rows(p, "#hits")); assert.notDeepEqual(await on(p, "#hits"), ["Ask AI"]); await p.press("Enter"); await p.until(() => location.pathname === "/notes", "a note"); assert.deepEqual(sent, []); });
test("home: the AI is asked once for each way of asking: a click, the arrows and Enter, a tap, AI mode", async () => {
  const ask = (e: string) => `#hits .${e}`, answered = (p: Page) => p.until(() => /made-up answer/.test(document.querySelector("#ans")!.textContent!), "an answer");
  await Promise.all([
    (async () => { const p = await home(), sent = await stub(p); await found(p, LAW); await p.run((s: string) => document.querySelector<HTMLElement>(s)!.click(), ask("ask")); await answered(p); assert.equal(sent.length, 1); assert.match(sent[0], /newton's second law/); })(),
    (async () => { const p = await home(), sent = await stub(p); await found(p, LAW); await p.press("ArrowUp"); assert.deepEqual(await on(p, "#hits"), ["Ask AI"]); await p.press("Enter"); await answered(p); assert.equal(sent.length, 1);
      /* the answer is closed: an ordinary search again, where Enter is for what was found */
      await p.press("Escape"); await p.until(() => document.querySelector<HTMLElement>("#ans")!.hidden, "the answer is closed"); await paste(p, "#q", "newton qqqqq"); await settle(p, () => rows(p, "#hits")); await p.press("Enter"); await wait(300); assert.equal(sent.length, 1); })(),
    (async () => { const p = await home(workspace(), true), sent = await stub(p); await found(p, LAW); await p.tap(ask("ask")); await answered(p); assert.equal(sent.length, 1); })(),
    (async () => { const p = await home(), sent = await stub(p); await p.run(() => document.querySelector<HTMLElement>("#ai")!.click()); await paste(p, "#q", LAW); await p.press("Enter"); await answered(p); assert.equal(sent.length, 1); await paste(p, "#q", "and newton's first law"); await p.press("Enter"); for (let i = 0; i < 40 && sent.length < 2; i++) await wait(50); assert.equal(sent.length, 2); })(),
  ]);
});
test("home: what was chosen is opened while the rest is read; when it goes, Enter doesn't take something else", async () => {
  const p = await home(), sent = await stub(p), t = await tab(p), go = await hold(p, "SheetStore"), there = (x: Page, yes: boolean) => x.until((y: boolean) => [...document.querySelectorAll("#hits b")].some((b) => b.textContent === "Mechanics") === y, yes ? "the note is found" : "it has gone", yes); await paste(p, "#q", "mechanics"); await there(p, true); await p.press("ArrowDown"); assert.deepEqual(await on(p, "#hits"), ["Mechanics"]); await change(t, "ntitle", { trashed: Date.now() }); await there(p, false); assert.deepEqual(await on(p, "#hits"), []); await p.press("Enter"); await go(); await settle(p, () => rows(p, "#hits")); await p.press("Enter"); await wait(200); assert.equal(await p.run(() => location.pathname), "/projects"); assert.deepEqual(sent, []); assert.match(await said(p, "#say"), /isn.t here any more/);
  const s = await home(); await hold(s, "SheetStore"); await paste(s, "#q", "mechanics"); await there(s, true); await s.press("ArrowDown"); await s.press("Enter"); await s.until(() => document.querySelector<HTMLInputElement>("#title")?.value === "Mechanics", "opened while the rest was read");
});
test("studio: Enter waits while it reads, asks once when that is done, and never for something that has gone", async () => {
  const p = await studio(), sent = await stub(p), t = await tab(p), go = await hold(p, "TaskStore"), F = "dialog.fd input", L = "dialog.fd .fd-l"; await finder(p); await paste(p, F, "zztaskdesc"); await p.press("Enter"); await wait(300); assert.match(await said(p, ".fd-say"), /Searching/); assert.deepEqual(await field(p, F), ["zztaskdesc", true]); await go(); await settle(p, () => rows(p, L)); assert.deepEqual(sent, []); assert.ok(names(await rows(p, L)).includes("Lab report"));
  await paste(p, F, "zzshared"); await settle(p, () => rows(p, L)); await p.press("ArrowDown"); assert.deepEqual(await on(p, L), ["Shared word"]); await change(t, "nphys", { trashed: Date.now() }); await p.until(() => !/Shared word/.test(document.querySelector(".fd-l")!.textContent!), "it has gone"); await settle(p, () => rows(p, L)); await p.press("Enter"); await p.press("Enter"); await wait(300); assert.deepEqual(sent, []); assert.match(await said(p, ".fd-say"), /isn.t here any more/);
  await paste(p, F, LAW); await settle(p, () => rows(p, L)); await p.press("Enter"); await p.until(() => /made-up answer/.test(document.querySelector("dialog.fd")!.textContent!), "an answer"); assert.equal(sent.length, 1);
});
test("studio: the Ask button asks at once, whatever is still being read", async () => { const p = await studio(), sent = await stub(p); await hold(p, "TaskStore"); await finder(p); await paste(p, "dialog.fd input", LAW); await p.run(() => document.querySelector<HTMLElement>("dialog.fd form button")!.click()); await p.until(() => /made-up answer/.test(document.querySelector("dialog.fd")!.textContent!), "an answer"); assert.equal(sent.length, 1); });
test("home: nothing goes out while typing", async () => { const p = await home(); await found(p, "warm up"); await wait(400); const n = p.asked.length; await found(p, "what is newton's second law"); await wait(300); assert.deepEqual(p.asked.slice(n).filter((u) => !u.startsWith("GET data:")), []); /* a picture inside the styles isn't asked of anyone */ });

test("studio: the editor's own Find and the command palette are as they were", async () => {
  const p = await studio("/notes?note=nbody"); await p.run(() => document.querySelector<HTMLElement>(".ed")!.focus()); await p.press("f", { modifiers: 4, code: "KeyF" }); await p.until(() => !document.querySelector<HTMLElement>("#find")!.hidden, "Find is open"); await p.press("Escape"); await p.run(() => document.querySelector<HTMLElement>(".ed")!.focus()); await p.press("p", { modifiers: 12, code: "KeyP", key: "P" }); await p.until(() => document.querySelector<HTMLInputElement>("dialog.fd input")?.placeholder === "Commands, headings and notes", "the palette is open");
  await p.type("overview"); await wait(200); const r = await rows(p, "dialog.fd .fd-l"); assert.equal(r[0].name, "Overview"); assert.ok(r[0].on); await p.press("Enter"); await p.until(() => !document.querySelector("dialog.fd"), "closed");
});

/* ---------- what changes while it is open ---------- */
test("home: an edit, a new name, a move, the trash and back, from another tab", async () => {
  const p = await home(), t = await tab(p), gone = async (v: string, want: string[]) => { await until(p, SCREENS[0], want, v); assert.deepEqual(names(real(await settle(p, () => rows(p, "#hits")))), want, v); }; await found(p, "zzfresh"); await gone("before", []);
  await change(t, "nphys", { html: "<p>zzfresh words</p>" }); await wait(300); await gone("edit", ["Shared word"]); await change(t, "nphys", { title: "Renamed" }); await wait(300); await gone("rename", ["Renamed"]); await change(t, "nphys", { folder: "hist0001" }); await wait(300); assert.match((await rows(p, "#hits")).find((r) => r.name === "Renamed")!.text, /History/); await change(t, "nphys", { trashed: Date.now() }); await wait(300); await gone("trash", []); await change(t, "nphys", { trashed: 0 }); await wait(300); await gone("restore", ["Renamed"]); await change(t, "nphys", null); await wait(300); await gone("deleted", []);
});
test("studio: the same with its finder open, and a task that changed in another tab", async () => {
  const p = await studio(), t = await tab(p), now = async (want: string[]) => { await until(p, SCREENS[1], want, "now"); assert.deepEqual(names(real(await settle(p, () => rows(p, "dialog.fd .fd-l")))), want); }; await here(p, "zzfresh"); await now([]); await change(t, "nphys", { html: "<p>zzfresh words</p>" }); await now(["Shared word"]); await change(t, "nphys", { folder: "hist0001" }); await now([]);
  await t.run(() => new Promise<void>((ok) => { const r = indexedDB.open("hub-tasks", 1); r.onsuccess = () => { const s = r.result.transaction("boards", "readwrite").objectStore("boards"), g = s.get("ntask"); g.onsuccess = () => { g.result.recs.taskone1.f.d = "zzfresh description"; s.put(g.result); }; s.transaction.oncomplete = () => { r.result.close(); ok(); }; }; })); await p.run(() => { dispatchEvent(new Event("focus")); }); await now(["Lab report"]);
});
test("home: the newest search wins when reading is slow", async () => {
  const p = await home(); await p.until(() => (window as any).TaskStore && (window as any).SheetStore, "the stores"); await p.run(() => { for (const n of ["TaskStore", "SheetStore"]) { const s = (window as any)[n], was = s.local; s.local = (id: string) => new Promise((ok) => setTimeout(() => ok(was(id)), 500)); } }); await p.run(() => { const seen: string[] = ((window as any).SEEN = []); new MutationObserver(() => seen.push(`${document.querySelector<HTMLInputElement>("#q")!.value}|${[...document.querySelectorAll("#hits mark")].map((m) => m.textContent).join(",")}`)).observe(document.querySelector("#hits")!, { childList: true }); });
  for (const v of ["zzstick", "zztaskdesc", "zzdeepcell"]) { await p.run(() => document.querySelector<HTMLInputElement>("#q")!.select()); await p.type(v); } await wait(1400); assert.deepEqual(names((await rows(p, "#hits")).filter((r) => !/^(Ask AI|New note)$/.test(r.name))), ["Grade book"]); const wrong = (await p.run(() => (window as any).SEEN as string[])).filter((x) => { const [v, m] = x.split("|"); return m && v.length > 2 && !m.split(",").every((y) => y === v); }); assert.deepEqual(wrong, []);
});

/* the same search on both screens: where it is typed, where the rows are, and what is said about them */
const SCREENS = [{ name: "home", open: (w?: Fixture, phone = false, first = "") => home(w, phone, first), q: "#q", list: "#hits", say: "#say" }, { name: "studio", open: async (w?: Fixture, phone = false, first = "") => { const p = await visit("/notes?project=phys0001", w, phone, first); await p.until(() => (window as any).StudyHubNotes && (window as any).HubFind, "Studio is there"); await finder(p); return p; }, q: "dialog.fd input", list: "dialog.fd .fd-l", say: ".fd-say" }];
type Screen = (typeof SCREENS)[number];
const real = (r: Row[]) => r.filter((x) => !/^(Ask AI|New note.*)$/.test(x.name)), got = async (p: Page, s: Screen, v = "") => { if (v) await words(p, s.q, v); return real(await settle(p, () => rows(p, s.list))); };
const back = (p: Page) => p.run(() => { dispatchEvent(new Event("focus")); }), until = async (p: Page, s: Screen, n: string[], what: string) => { let r: string[] = []; for (let i = 0; i < 120; i++) { r = names(real(await rows(p, s.list))); if (r.join() === n.join()) return; await wait(50); } assert.deepEqual(r, n, `${s.name}: ${what}`); };
/** Every row that is ever shown in this list, also for a moment. */
const watch = (p: Page, s: Screen) => p.run((l: string) => { const e = document.querySelector(l)!, S: string[] = ((window as any).EVER = []); new MutationObserver(() => S.push(e.textContent!)).observe(e, { childList: true, subtree: true, characterData: true }); }, s.list), ever = (p: Page) => p.run(() => ((window as any).EVER as string[]).join(" ").replace(/New note “[^”]*”/g, "")); /* what was typed stands there */
/** The first answer of a store is what it has now, and comes only when the test says so. The next ones are as always. */
const lag = async (p: Page, store: string) => { await p.until((s: string) => (window as any)[s], store, store); await p.run((s: string) => { const S = (window as any)[s], was = S.local; let n = 0, go = () => {}; const gate = new Promise<void>((ok) => { go = ok; }); (window as any).LET_GO = go; S.local = (id: string) => { const x = was.call(S, id); return n++ ? x : gate.then(() => x); }; }, store); return () => p.run(() => { (window as any).LET_GO(); }); };
/** Studio in another tab, with the spreadsheet open and its page within reach (SHEET): what its menus do can be done there. */
const sheetTab = async (p: Page) => { const t = await tab(p); await t.send("Page.addScriptToEvaluateOnNewDocument", { source: 'Object.defineProperty(window, "SheetPage", { configurable: true, set(v) { const was = v.mount; v.mount = (...a) => { const i = was(...a); window.SHEET = i.S; return i; }; Object.defineProperty(window, "SheetPage", { value: v, writable: true }); } });' }); await t.go(`${BASE}/notes?note=nsheet`); await t.until(() => (window as any).SHEET?.sh, "the spreadsheet is open"); return t; };
const cell = (t: Page, row: string, col: string, fn: string) => t.run((r: string, c: string, f: string) => { const S = (window as any).SHEET, L = S.K.lay("aaaaaaaa"), i = L.ri[r], k = L.ci[c]; S.goto("aaaaaaaa", { r1: i, c1: k, r2: i, c2: k }); new Function("S", f)(S); S.words(); S.B.leave(); /* as when someone goes to another tab */ }, row, col, fn);

for (const s of SCREENS) test(`${s.name}: a row, a column and a filter that hide something while the search is open, and back`, async () => {
  const p = await s.open(), t = await sheetTab(p); for (const [v, row, col, hide, show] of [["zzplaincell", "5", "1", 'S.hideLines("r", true)', 'S.hideLines("r", false)'], ["zzplaincell", "5", "1", 'S.hideLines("c", true)', 'S.hideLines("c", false)'], ["zzplaincell", "5", "1", 'S.K.put("aaaaaaaa", "sheet", { flt: { r: "`4,1:4,9`", by: { 4: { no: ["out", "in"] } } } })', 'S.K.put("aaaaaaaa", "sheet", { flt: { r: "`4,1:4,9`", by: { 4: { no: ["out"] } } } })'], ["zztailcell", "10", "2", 'S.hideLines("r", true)', 'S.hideLines("r", false)']]) {
    assert.deepEqual(names(await got(p, s, v)), ["Grade book"], `${v} at first`); await cell(t, row, col, hide); if (v !== "zztailcell") await back(p); /* and without it, for a window that stands beside this one */ await until(p, s, [], `${v} after ${hide}`); await p.press("Enter", s.name === "studio" ? { key: "Tab", code: "Tab", text: undefined, windowsVirtualKeyCode: 9 } : {}); await wait(100); assert.match(await p.run(() => location.pathname), s.name === "home" ? /projects/ : /notes/); assert.ok(!(await said(p, s.say)).includes(v)); await p.run((q: string) => document.querySelector<HTMLElement>(q)!.focus(), s.q); await cell(t, row, col, show); if (v !== "zztailcell") await back(p); await until(p, s, ["Grade book"], `${v} after ${show}`);
  }
  assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a cell too far down for the preview goes too when it is hidden in a window beside this one`, async () => {
  const w = workspace(); for (let r = 20; r < 100; r++) w.sheets[0].recs[`aaaaaaaar${r}`] = { k: "row", f: { x: 0, v1: r === 99 ? "zzfarcell" : `filler ${r}` }, s: { v1: 1 } }; w.local["hub-note-nsheet"] = { ...(w.local["hub-note-nsheet"] as Any), html: preview(w.sheets[0].recs) };
  const p = await s.open(w), t = await sheetTab(p), html = () => t.run(() => JSON.parse(localStorage.getItem("hub-note-nsheet")!).html), was = await html(); assert.ok(!was.includes("zzfarcell")); assert.deepEqual(names(await got(p, s, "zzfarcell")), ["Grade book"]); await cell(t, "99", "1", 'S.hideLines("r", true)'); await until(p, s, [], "hidden"); assert.equal(await html(), was); await cell(t, "99", "1", 'S.hideLines("r", false)'); await until(p, s, ["Grade book"], "shown again");
});
for (const s of SCREENS) test(`${s.name}: a spreadsheet that isn't here, is damaged or can't be read is found by its name alone, and nothing of its old preview is ever shown`, async () => {
  const old = (more: (w: Fixture) => void) => { const w = workspace(); w.local["hub-note-nsheet"] = { ...(w.local["hub-note-nsheet"] as Any), html: oldPreview(grades()), tags: ["zzbooktag"] }; more(w); return w; }, stuck = (how: string) => `const was = indexedDB.open.bind(indexedDB); IDBFactory.prototype.open = function (n, v) { if (n === "hub-sheets") ${how}; return was(n, v); };`;
  await Promise.all(([["not here", old((w) => { w.sheets = []; }), ""], ["damaged", old((w) => { w.sheets[0].recs.aaaaaaaar2 = "damaged"; }), ""], ["blocked", old(() => {}), stuck('throw new DOMException("blocked", "SecurityError")')], ["never answers", old(() => {}), stuck("return {}")]] as const).map(async ([what, w, first]) => {
    const p = await s.open(w, false, first); await watch(p, s); for (const v of [...UNSEEN.slice(0, 1), "zzhiddenrow", "zzhiddencol", "zzfilteredrow", "zzplaincell"]) assert.deepEqual(names(await got(p, s, v)), [], `${what}: ${v}`); await p.until((x: string) => /No matches found\. Some items are only available as previews\./.test(document.querySelector(x)!.textContent!), `${what}: that it isn't all is said`, s.say);
    for (const v of ["grade book", "zzbooktag"]) assert.deepEqual(names(await got(p, s, v)), ["Grade book"], `${what}: ${v}`); const all = await ever(p); for (const v of [...UNSEEN, "zzplaincell"]) assert.ok(!all.includes(v), `${what}: ${v} was shown`); assert.ok(!UNSEEN.some((v) => s.say && p.errors.join().includes(v)));
  }));
});
for (const s of SCREENS) test(`${s.name}: what was read before a task was edited in another tab is thrown away when it comes late`, async () => {
  const p = await s.open(), t = await WHOSE.get(p)!.page(`${BASE}/notes?note=ntask`); await t.until(() => (window as any).TaskStore && (window as any).StudyHubNotes, "the board in another tab"); const go = await lag(p, "TaskStore"); await back(p); await paste(p, s.q, "zztaskdesc"); await wait(150); assert.match(await said(p, s.say), /Searching/);
  await t.run(async () => { const b = await (window as any).TaskStore.open({ id: "ntask" }); b.set("taskone1", { d: "zznewdesc instead" }, "task"); await b.flush(); await new Promise((ok) => setTimeout(ok, 400)); b.close(); }); await back(p); await until(p, s, [], "the old words"); await go(); await wait(200); assert.deepEqual(names(await got(p, s)), []); assert.deepEqual(names(await got(p, s, "zznewdesc")), ["Lab report"]); assert.deepEqual(names(await got(p, s, "zztaskdesc")), []);
});
for (const s of SCREENS) test(`${s.name}: a slide that is hidden in another tab goes, and comes back`, async () => {
  const p = await s.open(), t = await tab(p), hide = (on: boolean) => t.run((x: boolean) => { const d = JSON.parse(localStorage.getItem("hub-deck-ndeck")!); d.pages[2].hide = x; localStorage.setItem("hub-deck-ndeck", JSON.stringify(d)); }, on); assert.deepEqual(names(await got(p, s, "zzslide")), ["Entropy talk"]); await hide(true); await until(p, s, [], "hidden"); await hide(false); await until(p, s, ["Entropy talk"], "shown again");
});

/* ---------- tags ---------- */
const tags = (): Fixture => { const w = workspace(); delete w.local["hub-note-nhtml"]; /* "example" has "exam" in it */ for (const [id, title, folder, t] of [["tone", "First of them", "phys0001", ["exam", "ប្រឡង"]], ["ttwo", "Second of them", "hist0001", ["Exam"]], ["tcs", "Third of them", "phys0001", ["#C#", "Week plan"]]] as const) w.local[`hub-note-${id}`] = note(id, title, "<p>nothing else</p>", { folder, tags: t }); return w; };
for (const s of SCREENS) test(`${s.name}: a tag finds its notes, with # or without, and says why`, async () => {
  const p = await s.open(tags()), both = s.name === "home"; for (const [v, n, t] of [["exam", both ? ["First of them", "Second of them"] : ["First of them"], /#exam/i], ["#EXAM", both ? ["First of them", "Second of them"] : ["First of them"], /#exam/i], ["#ប្រឡង", ["First of them"], /#ប្រឡង/], ["c#", ["Third of them"], /#C#/], ["#week plan", ["Third of them"], /#Week plan/], ["#exam physics", ["First of them"], /#exam/], ["nothing exam first", ["First of them"], /#exam/]] as const) { const r = await got(p, s, v); assert.deepEqual(names(r).sort(), [...n], v); assert.ok(r.every((x) => t.test(x.text) && x.marks.length), `${v}: ${JSON.stringify(r)}`); } assert.deepEqual(names(await got(p, s, "#exa")), []);
  await got(p, s, "#exam"); const t = await tab(p); await change(t, "tone", { tags: [] }); await until(p, s, both ? ["Second of them"] : [], "the tag is taken off"); await change(t, "tone", { tags: ["exam"] }); await until(p, s, both ? ["First of them", "Second of them"] : ["First of them"], "and put back");
});

/* ---------- more of one thing ---------- */
const many = (notes = 0): Fixture => { const w = workspace(); w.local["hub-note-nsix"] = note("nsix", "Six slides", "", { kind: "deck" }); w.local["hub-deck-nsix"] = { v: 1, pages: Array.from({ length: 6 }, (_, i) => ({ id: `six${i + 1}`, doc: { v: 1, items: [box("a", { text: `zzsix marker ${i + 1}`, w: 900, x: 100, y: 100 })] } })) }; w.local["hub-note-nfive"] = note("nfive", "Five chapters", "", { kind: "lesson" }); w.lessons.push({ id: "nfive", lesson: { format: "spacebar-lesson", v: 1, title: "Five chapters", course: "", label: "", intro: [], chapters: Array.from({ length: 5 }, (_, i) => ({ id: `ch${i + 1}`, num: `Chapter ${i + 1}`, title: `Part ${i + 1}`, blocks: [{ type: "paragraph", id: `p${i}`, text: `zzfive words ${i + 1}.` }] })), quiz: {} }, rev: 0, t: Date.now() }); for (let i = 0; i < notes; i++) w.local[`hub-note-mix${i}`] = note(`mix${i}`, `Mixed ${String(i).padStart(2, "0")}`, "<p>zzsix marker too</p>", { updated: Date.now() - i * 6e4 }); return w; };
const MORE = "Show 3 more matches", FEWER = "Show fewer matches", nth = (r: Row[]) => r.filter((x) => x.name === "Six slides").map((x) => +/marker (\d)/.exec(x.text)![1]), opened = (p: Page, i: number) => p.until((n: number) => (window as any).HubDeck?.on() && (window as any).HubDeck.at() === n, `slide ${i + 1} is open`, i);
for (const s of SCREENS) test(`${s.name}: the fourth, fifth and sixth slide are reached with the keys, and the last one opens`, async () => {
  const p = await s.open(many()), at = async () => (await rows(p, s.list)).find((r) => r.on), down = async (n: string) => { for (let i = 0; i < 12 && (await at())?.name !== n; i++) await p.press("ArrowDown"); assert.equal((await at())?.name, n); };
  let r = await got(p, s, "zzsix marker"); assert.deepEqual([names(r), nth(r)], [["Six slides", "Six slides", "Six slides", MORE], [1, 2, 3]]); assert.match(await said(p, s.say), /6 results\./); assert.match(r[3].text, /Six slides/);
  await down(MORE); await p.press("Enter"); r = await got(p, s); assert.deepEqual([nth(r), names(r).at(-1)], [[1, 2, 3, 4, 5, 6], FEWER]); assert.match((await at())!.text, /marker 4/); assert.deepEqual(await field(p, s.q), ["zzsix marker", true]); assert.match(await said(p, s.say), /6 results\./); assert.equal(new Set(r.map((x) => x.key)).size, 7);
  await down(FEWER); await p.press("Enter"); r = await got(p, s); assert.deepEqual(nth(r), [1, 2, 3]); assert.equal((await at())?.name, MORE); await p.press("Enter"); await got(p, s); /* other words: as it was */ r = await got(p, s, "zzsix"); assert.deepEqual([nth(r), names(r).at(-1)], [[1, 2, 3], MORE]);
  await down(MORE); await p.press("Enter"); await got(p, s); for (let i = 0; i < 4 && !/marker 6/.test((await at())!.text); i++) await p.press("ArrowDown"); await p.press("Enter"); await opened(p, 5); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: the same with a finger, on a phone, with nothing wider than the screen`, async () => {
  const p = await s.open(many(), true), tap = async (find: string) => { await p.run((l: string, f: string) => { document.querySelector("#tapme")?.removeAttribute("id"); const e = [...document.querySelectorAll<HTMLElement>(`${l} [role=option]`)].find((x) => x.textContent!.includes(f))!; e.id = "tapme"; }, s.list, find); await p.tap("#tapme"); }; const high = (f: string) => p.run((l: string, x: string) => [...document.querySelectorAll<HTMLElement>(`${l} [role=option]`)].find((e) => e.textContent!.includes(x))!.getBoundingClientRect().top, s.list, f); assert.deepEqual(nth(await got(p, s, "zzsix marker")), [1, 2, 3]);
  await p.run((l: string, f: string) => [...document.querySelectorAll<HTMLElement>(`${l} [role=option]`)].find((e) => e.textContent!.includes(f))!.scrollIntoView({ block: "nearest" }), s.list, MORE); await wait(500); const was = await high(MORE); await tap(MORE); let r = await got(p, s); await wait(300); assert.ok(Math.abs((await high("marker 4")) - was) < 12, `it jumped: ${was} → ${await high("marker 4")}`); assert.deepEqual(nth(r), [1, 2, 3, 4, 5, 6]); assert.ok(await p.run(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll<HTMLElement>("[role=option]")].every((e) => e.getBoundingClientRect().right <= innerWidth + 1))); await tap(FEWER); r = await got(p, s); assert.deepEqual(nth(r), [1, 2, 3]); await tap(MORE); await got(p, s); await tap("marker 6"); await opened(p, 5);
});
for (const s of SCREENS) test(`${s.name}: every chapter of a lesson is reached, and the last one opens`, async () => {
  const p = await s.open(many()); assert.deepEqual(names(await got(p, s, "zzfive")), ["Five chapters", "Five chapters", "Five chapters", "Show 2 more matches"]); await choose(p, s.list, "Show 2 more matches"); const r = await got(p, s); assert.deepEqual(r.map((x) => /Part (\d)/.exec(x.text)?.[1]), ["1", "2", "3", "4", "5", undefined]); await p.run((l: string) => [...document.querySelectorAll<HTMLElement>(`${l} [role=option]`)].find((e) => /Part 5/.test(e.textContent!))!.click(), s.list); await p.until(() => document.querySelector(".ls-room iframe"), "the lesson"); assert.deepEqual(p.errors, []);
});
for (const phone of [false, true]) for (const s of SCREENS) test(`${s.name}: more of one thing and more of everything go together${phone ? ", on a phone" : ""}`, async () => {
  const p = await s.open(many(40), phone), all = new Set<string>(), add = async (r: Row[]) => r.forEach((x) => { if (!/more|fewer|^Back to/i.test(x.name)) all.add(x.key); }); const pages = s.name === "home" && !phone; /* the next ones come in the place of these */ let r = await got(p, s, "zzsix marker"); assert.match(await said(p, s.say), /46 results\./); await add(r);
  for (let i = 0; i < 24 && all.size < 46; i++) { const m = r.find((x) => /^Show \d+ more/.test(x.name)) || r.find((x) => /^(\d+ more|More)$/.test(x.name)); assert.ok(m, `stuck at ${all.size}: ${names(r)}`); const hits = () => r.filter((x) => !/more|fewer|^Back to/i.test(x.name)).length, was = pages ? 0 : hits(); await choose(p, s.list, m!.name); r = await got(p, s); await add(r); if (/^\d+ more$/.test(m!.name)) assert.equal(hits() - was, parseInt(m!.name), `${m!.name} of ${hits()}`); assert.equal(new Set(r.map((x) => x.key)).size, r.length, "no row twice"); assert.equal(r.filter((x) => x.on).length, 1, "one is chosen"); }
  assert.equal(all.size, 46); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a cell is found to the end of it, and opens`, async () => {
  const p = await s.open(); for (const v of ["zzbefore", "zzafter", "zztailcell"]) { const r = await got(p, s, v); assert.deepEqual([names(r), r[0].marks], [["Grade book"], [v]], v); assert.match(r[0].text, /Marks B9/); assert.ok(r[0].text.length < 260, String(r[0].text.length)); } assert.deepEqual(names(await got(p, s, "zzhiddentail")), []); await got(p, s, "zztailcell"); await choose(p, s.list, "Grade book"); await p.until(() => document.querySelector<HTMLInputElement>(".sx-name")?.value === "B9", "B9 is chosen");
});
for (const s of SCREENS) test(`${s.name}: a book with too much to work out says that it isn't all of it`, async () => {
  const w = workspace(); for (let r = 20; r < 420; r++) w.sheets[0].recs[`aaaaaaaar${r}`] = { k: "row", f: { x: 0, v1: "=ROW()" }, s: { v1: 1 } }; const p = await s.open(w); assert.deepEqual(names(await got(p, s, "zzplaincell")), ["Grade book"]); assert.match(await said(p, s.say), /Some items are only available as previews\./);
});

/* ---------- what is hidden, and the AI ---------- */
const answers = (s: Screen) => (s.name === "home" ? "#ans" : "dialog.fd .aa"), asks = (s: Screen) => (s.name === "home" ? "#hits .ask" : "dialog.fd form button");
/** Puts a question to the AI and waits for no answer. */
const askOnly = async (p: Page, s: Screen, v: string) => { await shutAnswer(p, s); await paste(p, s.q, v); await p.until((b: string) => { const e = document.querySelector<HTMLElement>(b); if (e) e.click(); return e; }, "the button that asks", asks(s)); await p.until((a: string) => { const e = document.querySelector<HTMLElement>(a); return e && !e.hidden && e.querySelector(".aa-a"); }, "the question is there", answers(s)); };
/** Closes the answer, for the list to come back. */
const shutAnswer = (p: Page, s: Screen) => p.until((a: string) => { const e = document.querySelector<HTMLElement>(a); if (e && !e.hidden) e.querySelector<HTMLElement>(".aa-x")!.click(); return !e || e.hidden; }, "the answer is closed", answers(s));
const answered = (p: Page, s: Screen) => p.until((a: string) => { const L = [...document.querySelectorAll(`${a} .aa-a`)], t = L.at(-1)?.textContent || ""; return /made-up answer|Nothing about|Stopped|No connection/.test(t) && t; }, "an answer, or why there is none", answers(s)).catch(async (e) => { throw new Error(`${e.message}. The box says: ${await p.run((a: string) => document.querySelector(a)?.textContent, answers(s))}`); }) as Promise<string>;
/** The same in a conversation of its own, and every passage that was sent for it: none when nothing was. */
const askAi = async (p: Page, s: Screen, sent: string[], v: string): Promise<Any[]> => { const n = sent.length; await askOnly(p, s, v); const t = await answered(p, s); assert.ok(sent.length - n <= 1, "asked once"); assert.equal(sent.length - n, /made-up answer/.test(t) ? 1 : 0, t); assert.deepEqual(sent[n] ? JSON.parse(sent[n]).history : [], []); return sent.slice(n).flatMap((x) => JSON.parse(x).sources as Any[]); };
const none = (L: Any[], W: string[], what: string) => { for (const x of L) for (const w of W) assert.ok(!JSON.stringify(x).includes(w), `${what}: ${w} was sent, in ${x.title}`); }, titles = (L: Any[]) => [...new Set(L.map((x) => x.title as string))];
/** What a tab on another page writes in a store, as if someone had edited it there. The note stays as it is. */
const inBook = (t: Page, id: string, row: string, f: Any) => t.run((i: string, r: string, x: Any) => new Promise<void>((ok, no) => { const o = indexedDB.open("hub-sheets", 1); o.onerror = () => no(o.error); o.onsuccess = () => { const s = o.result.transaction("books", "readwrite").objectStore("books"), g = s.get(i); g.onsuccess = () => { Object.assign(g.result.recs[r].f, x); s.put(g.result); }; s.transaction.oncomplete = () => { o.result.close(); ok(); }; }; }), id, row, f);
const HID = "hiddenMarker123", OLDHTML = `<table><tbody><tr><td>Score</td></tr><tr><td>${HID}</td></tr></tbody></table>`;
/** A spreadsheet whose note still has a hidden row in it, one with everything hidden there is, and a note that may be used. */
const marks = (): Fixture => { const w = workspace(); w.local["hub-note-grades"] = note("grades", "Grades", OLDHTML, { kind: "sheet", updated: Date.now() - 2e7 }); /* not the last one: Studio opens that by itself */ w.sheets.push({ id: "grades", recs: { aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 50, cols: 9 }), aaaaaaaar1: rec("row", { v1: "Score", v2: "zzopen cell" }), aaaaaaaar2: rec("row", { v1: HID, hide: 1 }) }, rev: 0, pend: {}, t: Date.now() }); w.local["hub-note-nsheet"] = { ...(w.local["hub-note-nsheet"] as Any), html: oldPreview(grades()) }; w.local["hub-note-nsafe"] = note("nsafe", "How grades are given", "<p>zzsafe words about the score</p>"); return w; };
const stuckSheets = (how: string) => `const was = indexedDB.open.bind(indexedDB); IDBFactory.prototype.open = function (n, v) { if (n === "hub-sheets") ${how}; return was(n, v); };`;
for (const s of SCREENS) test(`${s.name}: the AI is never given what is hidden in a spreadsheet, whatever this browser has of it`, async () => {
  const old = (more: (w: Fixture) => void) => { const w = marks(); more(w); return w; };
  await Promise.all(([["here", marks(), ""], ["not here", old((w) => { w.sheets = []; }), ""], ["damaged", old((w) => { w.sheets.forEach((x) => { x.recs.aaaaaaaar2 = "damaged"; }); }), ""], ["blocked", marks(), stuckSheets('throw new DOMException("blocked", "SecurityError")')], ["never answers", marks(), stuckSheets("return {}")]] as const).map(async ([what, w, first]) => {
    const p = await s.open(w, false, first), sent = await stub(p); let L = await askAi(p, s, sent, "Grades"); none(L, [...UNSEEN, HID], what); assert.ok(titles(L).includes("How grades are given"), `${what}: ${titles(L)}`); assert.equal(titles(L).includes("Grades"), what === "here", what); if (what === "here") assert.ok(L.some((x) => x.title === "Grades" && x.kind === "note" && /zzopen cell/.test(x.text)), JSON.stringify(L));
    for (const v of [HID, "grade book zzhiddenrow zzhiddencol zzfilteredrow", "zzhiddensheet zzdeletedrow score"]) { L = await askAi(p, s, sent, v); none(L, [...UNSEEN, HID], `${what}, ${v}`); } const n = sent.length; assert.deepEqual(await askAi(p, s, sent, HID), []); assert.match(await answered(p, s), /^Nothing about that in /); assert.equal(sent.length, n, "nothing to answer from: nobody is asked");
    assert.ok(!(await p.run((a: string) => [...document.querySelectorAll(`${a} .aa-a`)].map((e) => e.innerHTML).join(), answers(s))).includes(HID)); assert.deepEqual(p.errors, [], what);
  }));
});
for (const s of SCREENS) test(`${s.name}: a cell the AI was given isn't given again once it is hidden, with the same note, and is when it can be seen`, async () => {
  const p = await s.open(marks()), sent = await stub(p), t = await tab(p), has = async (v: string) => (await askAi(p, s, sent, v)).some((x) => /zzopen cell/.test(x.text)), was = await stored(p); assert.ok(await has("zzopen grades")); await inBook(t, "grades", "aaaaaaaar1", { hide: 1 }); assert.ok(!(await has("zzopen grades"))); assert.ok(!(await has("Grades"))); await inBook(t, "grades", "aaaaaaaar1", { hide: 0 }); assert.ok(await has("zzopen grades")); assert.equal(await stored(p), was);
});
/** The book with this id is only read when the test says so. waits(): the AI asked for it. */
const holdBook = async (p: Page, id: string) => { await p.until("!!window.HubFiles", "the page"); await p.run((i: string) => { const w = window as any, was = w.setTimeout; w.WAITS = 0; w.setTimeout = (f: () => void, ms: number, ...a: any[]) => was(f, ms === 3000 || ms === 4000 ? 6e4 : ms, ...a); /* on a busy computer the search would give up on it before the test is done */ const gate = new Promise<void>((ok) => { w.LET_GO = ok; }), put = (S: any) => { const was = S.local; S.local = (x: string) => (x === i ? (w.WAITS += document.querySelector(".aa:not([hidden]) .aa-a") ? 1 : 0, gate.then(() => was.call(S, x))) : was.call(S, x)); }; if (w.SheetStore) put(w.SheetStore); else { let v: any; Object.defineProperty(w, "SheetStore", { configurable: true, get: () => v, set(x) { v = x; put(x); } }); } }, id); return { waits: () => p.until(() => (window as any).WAITS, "it is being read"), go: () => p.run(() => { (window as any).LET_GO(); }) }; };
for (const s of SCREENS) test(`${s.name}: what is hidden while another spreadsheet is still being read isn't sent either`, async () => {
  const w = marks(); w.local["hub-note-nslow"] = note("nslow", "Slow grades", "", { kind: "sheet", updated: Date.now() - 9e8 }); w.sheets.push({ id: "nslow", recs: { aaaaaaaa: rec("sheet", { n: "Slow", pos: 1, rows: 9, cols: 9 }), aaaaaaaar1: rec("row", { v1: "zzslow cell" }) }, rev: 0, pend: {}, t: 1 });
  const p = await s.open(w), sent = await stub(p), t = await tab(p), b = await holdBook(p, "nslow"); await askOnly(p, s, "zzopen zzslow grades"); await b.waits(); await wait(150); assert.deepEqual(sent, [], "it waits for the cells"); await inBook(t, "grades", "aaaaaaaar1", { hide: 1 }); await b.go(); assert.match(await answered(p, s), /made-up/); const L = JSON.parse(sent[0]).sources as Any[]; none(L, ["zzopen", HID], "hidden meanwhile"); assert.ok(L.some((x) => /zzslow cell/.test(x.text)), JSON.stringify(L));
});
for (const s of SCREENS) test(`${s.name}: an answer doesn't wait for long for a spreadsheet that is read slowly and goes on changing, and gets nothing old of it`, async () => {
  const p = await s.open(marks()), sent = await stub(p), t = await tab(p); await p.until("!!window.HubFiles", "the page"); await p.run(() => { const w = window as any, put = (S: any) => { const was = S.local; S.local = (x: string) => new Promise((ok) => setTimeout(ok, x === "grades" ? 2000 : 0)).then(() => was.call(S, x)); }; if (w.SheetStore) put(w.SheetStore); else { let v: any; Object.defineProperty(w, "SheetStore", { configurable: true, get: () => v, set(x) { v = x; put(x); } }); } });
  let n = 0, on = true; await p.run(() => { const w = window as any, ask = w.fetch; w.fetch = (...a: any[]) => { if (String(a[0]).includes("/api/ask-all")) w.ASKED = Date.now(); return ask(...a); }; }); const done: number[] = [], typing = (async () => { while (on) { await inBook(t, "grades", "aaaaaaaar1", { v2: `zzopen cell ${++n}.` }); done.push(Date.now()); await wait(200); } })(), at = Date.now(); try { await askOnly(p, s, "zzopen grades"); assert.match(await answered(p, s), /made-up/); } finally { on = false; await typing; } const took = Date.now() - at; assert.ok(took < 9000, `${took} ms`); none(JSON.parse(sent[0]).sources, [HID], "hidden all along"); const asked = await p.run(() => (window as any).ASKED as number), had = /zzopen cell (?:(\d+)\.)?/.exec(JSON.stringify(JSON.parse(sent[0]).sources)), saved = done.filter((x) => x < asked).length; assert.ok(saved > 1, "it was written in"); if (had) assert.ok(+(had[1] || 0) >= saved, `${had[0]} was sent, when ${saved} was there`); assert.equal(sent.length, 1);
});
for (const s of SCREENS) test(`${s.name}: someone else signs in while a spreadsheet is read for an answer: nothing is sent, and no answer stays`, async () => {
  const p = await s.open(marks()), sent = await stub(p), t = await tab(p), b = await holdBook(p, "grades"); await askOnly(p, s, "Grades"); await b.waits(); await t.run(() => localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" }))); await p.until((a: string) => { const e = document.querySelector<HTMLElement>(a); return !e || e.hidden; }, "the question is gone", answers(s)); await b.go(); await wait(400); assert.deepEqual(sent, []); assert.ok(!(await p.run((a: string) => document.querySelector(a)?.textContent || "", answers(s))).includes("grades"));
});
test("studio: another project opens while a spreadsheet is read for an answer: nothing is sent", async () => {
  const s = SCREENS[1], p = await s.open(marks()), sent = await stub(p), b = await holdBook(p, "grades"); await askOnly(p, s, "Grades"); await b.waits(); await p.run(() => (window as any).APP.openProject("hist0001")); await b.go(); assert.match(await answered(p, s), /Stopped/); await wait(200); assert.deepEqual(sent, []); assert.equal(await p.run((a: string) => document.querySelectorAll(`${a} .aa-s a`).length, answers(s)), 0);
});

/* ---------- what changes while the last look is taken: nothing that was changed before the question goes out may be in it ---------- */
const HIDE = { hide: 1 }, TWO = "zzopen zzslow zzsafe";
/** Two spreadsheets and a note that fit the question. What can be seen of the first one is in a row that a filter can hide too. */
const pair = (): Fixture => { const w = marks(); w.sheets.find((x) => x.id === "grades")!.recs = { aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 50, cols: 9 }), aaaaaaaar1: rec("row", { v1: "Score", v2: "Group" }), aaaaaaaar2: rec("row", { v1: HID, hide: 1 }), aaaaaaaar3: rec("row", { v1: "zzopen cell", v2: "in" }), aaaaaaaar4: rec("row", { v1: "zzstays near zzslow", v2: "on" }) }; w.local["hub-note-nslow"] = note("nslow", "Slow grades", "", { kind: "sheet", updated: Date.now() - 9e8 }); w.sheets.push({ id: "nslow", recs: { aaaaaaaa: rec("sheet", { n: "Slow", pos: 1, rows: 9, cols: 9 }), aaaaaaaar1: rec("row", { v1: "zzslow cell" }) }, rev: 0, pend: {}, t: 1 }); return w; };
/** Puts a whole book in the store, or takes it away, from a tab on another page. */
const putBook = (t: Page, id: string, recs: Any | null, rev = 0) => t.run((i: string, R: Any | null, v: number) => new Promise<void>((ok, no) => { const o = indexedDB.open("hub-sheets", 1); o.onerror = () => no(o.error); o.onsuccess = () => { const x = o.result.transaction("books", "readwrite"), s = x.objectStore("books"); if (R) s.put({ id: i, recs: R, rev: v, pend: {}, t: Date.now() }); else s.delete(i); x.oncomplete = () => { o.result.close(); ok(); }; }; }), id, recs, rev);
/** Stops the AI right before it looks at spreadsheets for the n-th time, at one (SheetStore.local) or at all it chose at once (SheetStore.still). there(): it got so far; false when it asked without. Nothing gives up on it meanwhile, unless hurry. */
const looks = async (p: Page, sent: string[], hurry = false) => {
  await p.until("!!window.HubFiles", "the page"); await p.run((fast: boolean) => {
    const w = window as any, was = w.setTimeout; w.LOOKS = w.STOP = 0; if (!fast) w.setTimeout = (f: () => void, ms: number, ...a: any[]) => was(f, ms > 1000 && ms <= 6000 ? 6e4 : ms, ...a);
    const put = (S: any) => { for (const k of ["local", "still"]) { const fn = S[k]; if (fn) S[k] = (...a: any[]) => { if (!document.querySelector(".aa:not([hidden]) .aa-a") || ++w.LOOKS !== w.STOP) return fn.apply(S, a); w.THERE = true; return w.GATE.then(() => fn.apply(S, a)); }; } };
    if (w.SheetStore) put(w.SheetStore); else { let v: any; Object.defineProperty(w, "SheetStore", { configurable: true, get: () => v, set(x) { v = x; put(x); } }); }
  }, hurry); let n0 = 0;
  const arm = (n: number) => { n0 = sent.length; return p.run((i: number) => { const w = window as any; w.LOOKS = 0; w.STOP = i; w.THERE = false; w.GATE = new Promise<void>((ok) => { w.LET_GO = ok; }); }, n); };
  return { arm, count: () => p.run(() => (window as any).LOOKS as number), go: () => p.run(() => { (window as any).LET_GO(); }), there: async () => { for (let i = 0; i < 200; i++) { if (await p.run(() => (window as any).THERE)) { assert.equal(sent.length, n0, "nothing was sent before"); return true; } if (sent.length > n0) return false; await wait(50); } throw new Error("never happened: the AI looks at spreadsheets"); } };
};
/** How many looks an answer takes when nothing changes, and that it gets all it may have then. */
const lastLook = async (p: Page, s: Screen, sent: string[], b: Awaited<ReturnType<typeof looks>>) => { await b.arm(0); await askTwo(p, s); assert.match(await answered(p, s), /made-up/); const L = JSON.parse(sent.at(-1)!).sources as Any[]; for (const v of ["zzopen cell", "zzslow cell", "zzsafe"]) assert.ok(JSON.stringify(L).includes(v), `${v} is missing, with nothing changed`); none(L, [HID], "nothing changed"); const n = await b.count(); assert.ok(n >= 3, `${n} looks`); return n; };
/** Puts the question once the search has read all it wants to read for these words: then every look is the AI's. */
const askTwo = async (p: Page, s: Screen) => { await shutAnswer(p, s); await got(p, s, TWO); await p.run((b: string) => document.querySelector<HTMLElement>(b)!.click(), asks(s)); await p.until((a: string) => document.querySelector(`${a}:not([hidden]) .aa-a`), "the question is there", answers(s)); };
const shownIn = (p: Page, s: Screen) => p.run((a: string) => document.querySelector(a)?.outerHTML || "", answers(s));

for (const s of SCREENS) test(`${s.name}: a row that is hidden at any moment before the question goes out isn't in it, and the rest is`, async () => {
  const p = await s.open(pair()), sent = await stub(p), t = await tab(p), b = await looks(p, sent); let n = 1;
  for (; ; n++) { await b.arm(n); await askTwo(p, s); if (!(await b.there())) break; await inBook(t, "grades", "aaaaaaaar3", HIDE); await b.go(); assert.match(await answered(p, s), /made-up/); const L = JSON.parse(sent.at(-1)!).sources as Any[], what = `hidden before look ${n}`; none(L, ["zzopen cell", HID], what); for (const v of ["zzslow cell", "zzsafe"]) assert.ok(JSON.stringify(L).includes(v), `${what}: ${v} is missing`); assert.ok(!/zzopen cell/.test(await shownIn(p, s)), what); await inBook(t, "grades", "aaaaaaaar3", { hide: 0 }); }
  assert.ok(n > 3, `${n - 1} looks`); await answered(p, s); assert.ok(JSON.stringify(JSON.parse(sent.at(-1)!).sources).includes("zzopen cell"), "nothing was hidden the last time"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: whatever takes a cell away right before the last look, it isn't sent, and the rest is`, async () => {
  const w = pair(), R = w.sheets.find((x) => x.id === "grades")!.recs as Any, N = w.local["hub-note-grades"], p = await s.open(w), sent = await stub(p), t = await tab(p), b = await looks(p, sent), last = await lastLook(p, s, sent, b), local = (k: string, v: unknown) => t.run((x: string, y: unknown) => { if (y === null) localStorage.removeItem(x); else localStorage.setItem(x, JSON.stringify(y)); }, k, v);
  for (const [what, go] of [
    ["its column is hidden", () => putBook(t, "grades", { ...R, aaaaaaaac1: rec("col", HIDE) })], ["its sheet is hidden", () => putBook(t, "grades", { ...R, aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 50, cols: 9, hide: 1 }) })], ["its row is filtered away", () => putBook(t, "grades", { ...R, aaaaaaaa: rec("sheet", { n: "Marks", pos: 1, rows: 50, cols: 9, flt: { r: "`2,1:2,9`", by: { 2: { no: ["in"] } } } }) })],
    ["its row is deleted", () => putBook(t, "grades", { ...R, aaaaaaaar3: rec("row", { v1: "zzopen cell", x: 1 }) })], ["something else is written in it", () => putBook(t, "grades", { ...R, aaaaaaaar3: rec("row", { v1: "zzother cell" }) })], ["the book is damaged", () => putBook(t, "grades", { ...R, aaaaaaaar2: "damaged" })], ["the book isn't here any more", () => putBook(t, "grades", null)],
    ["a page that closed left word of it", () => local("sheet:last:grades", { aaaaaaaar3: { k: "row", f: { hide: 1 }, s: { hide: Date.now() } } })], ["its note is in the trash", () => change(t, "grades", { trashed: Date.now() })], ["its note is deleted", () => change(t, "grades", null)],
  ] as [string, () => Promise<unknown>][]) {
    await b.arm(last); await askTwo(p, s); assert.ok(await b.there(), what); await go(); await arrived(p, t); await b.go(); assert.match(await answered(p, s), /made-up/, what); const L = JSON.parse(sent.at(-1)!).sources as Any[]; none(L, ["zzopen cell", HID], what); for (const v of ["zzslow cell", "zzsafe"]) assert.ok(JSON.stringify(L).includes(v), `${what}: ${v} is missing`); assert.ok(!/zzopen cell/.test(await shownIn(p, s)), what);
    await putBook(t, "grades", R); await local("sheet:last:grades", null); await local("hub-note-grades", N);
  }
  await b.arm(0); assert.ok(JSON.stringify(await askAi(p, s, sent, TWO)).includes("zzopen cell"), "all is as it was"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: what is being written in a spreadsheet while the last look is taken waits until the question is out`, async () => {
  const p = await s.open(pair()), sent = await stub(p), t = await tab(p); await p.run((id: string) => { /* the second time the AI reads this book, the answer of the store comes only once the other tab wants to write in it */
    const w = window as any, get = IDBObjectStore.prototype.get, ask = w.fetch; let n = 0; w.fetch = (...a: any[]) => { if (String(a[0]).includes("/api/ask-all")) w.ASKED = performance.timeOrigin + performance.now(); return ask(...a); };
    IDBObjectStore.prototype.get = function (k: any) { const r = get.call(this, k); if (this.name !== "books" || k !== id || !document.querySelector(".aa:not([hidden]) .aa-a") || ++n !== 2) return r; const out: any = { result: undefined, onsuccess: null }, more = () => { const q = get.call(this, k); q.onsuccess = () => { if (!localStorage.getItem("zz-wants")) return more(); out.result = q.result; out.onsuccess?.({ target: out }); }; }; r.onsuccess = more; w.LOOKING = true; return out; };
  }, "grades");
  await askTwo(p, s); await p.until("window.LOOKING", "the last look"); const done = await t.run(() => new Promise<number>((ok) => { const o = indexedDB.open("hub-sheets", 1); o.onsuccess = () => { const x = o.result.transaction("books", "readwrite"), B = x.objectStore("books"), g = B.get("grades"); g.onsuccess = () => { g.result.recs.aaaaaaaar3.f.hide = 1; B.put(g.result); }; localStorage.setItem("zz-wants", "1"); x.oncomplete = () => { ok(performance.timeOrigin + performance.now()); o.result.close(); }; }; }));
  assert.match(await answered(p, s), /made-up/); const asked = await p.run(() => (window as any).ASKED as number), L = JSON.stringify(JSON.parse(sent[0]).sources); assert.ok(!L.includes(HID)); assert.ok(!(L.includes("zzopen cell") && done < asked), `hidden ${Math.round(asked - done)} ms before it was sent`); assert.ok(L.includes("zzopen cell") && L.includes("zzslow cell"), "it could be seen at that moment"); none(await askAi(p, s, sent, TWO), ["zzopen cell"], "the next time");
});
for (const s of SCREENS) test(`${s.name}: of a spreadsheet that never stops changing only what is there at that moment is sent`, async () => {
  const p = await s.open(pair()), sent = await stub(p), t = await tab(p); await p.run(() => { const w = window as any, ask = w.fetch; w.ASKED = []; w.fetch = (...a: any[]) => { if (String(a[0]).includes("/api/ask-all")) w.ASKED.push(performance.timeOrigin + performance.now()); return ask(...a); }; });
  await t.run(() => { const w = window as any, o = indexedDB.open("hub-sheets", 1); w.WROTE = []; o.onsuccess = () => { const on = (n: number) => { const x = o.result.transaction("books", "readwrite"), B = x.objectStore("books"), g = B.get("grades"); g.onsuccess = () => { Object.assign(g.result.recs.aaaaaaaar3.f, { v1: `zzopen cell ${n}.`, hide: n % 2 }); B.put(g.result); }; x.oncomplete = () => { w.WROTE.push(performance.timeOrigin + performance.now()); if (!w.ENOUGH) setTimeout(on, n % 7, n + 1); }; }; on(1); }; });
  for (let i = 0; i < 8; i++) { const at = Date.now(); await askTwo(p, s); assert.match(await answered(p, s), /made-up/); assert.ok(Date.now() - at < 9000, "in time"); } await t.run(() => { (window as any).ENOUGH = true; });
  const asked = await p.run(() => (window as any).ASKED as number[]), wrote = await t.run(() => (window as any).WROTE as number[]); assert.equal(sent.length, 8); sent.forEach((x, i) => { const L = JSON.stringify(JSON.parse(x).sources), n = /zzopen cell (\d+)\./.exec(L), last = wrote.filter((a) => a < asked[i] - 5).length; assert.ok(!L.includes(HID) && L.includes("zzslow cell")); if (n) { assert.equal(+n[1] % 2, 0, `${n[0]} was hidden`); assert.ok(+n[1] >= last, `${n[0]} was sent when ${last} was there`); } });
});
for (const s of SCREENS) test(`${s.name}: what another tab has hidden and not saved yet isn't sent, and the rest is once it is saved`, async () => {
  const p = await s.open(pair()), sent = await stub(p), t = await WHOSE.get(p)!.page(`${BASE}/notes?project=hist0001`); await t.until("!!window.SheetStore && !!window.SheetCore", "its spreadsheets").catch(() => t.run(() => (window as any).SheetStore.core())); await t.run(async () => { (window as any).BOOK = await (window as any).SheetStore.open({ id: "grades" }); });
  const set = (f: Any) => t.run((x: Any) => { (window as any).BOOK.set("aaaaaaaar3", "row", x); }, f), now = async (what: string) => { const at = Date.now(), L = await askAi(p, s, sent, TWO); assert.ok(Date.now() - at < 9000, `${what}: ${Date.now() - at} ms`); none(L, [HID], what); for (const v of ["zzslow cell", "zzsafe"]) assert.ok(JSON.stringify(L).includes(v), `${what}: ${v} is missing`); return JSON.stringify(L); };
  assert.ok((await now("before")).includes("zzopen cell")); await set(HIDE); let L = await now("a moment after"); assert.ok(!L.includes("zzopen cell"), "a moment after"); assert.ok(L.includes("zzstays"), "the rest of it, once it is saved"); await set({ hide: 0 }); await wait(600); assert.ok((await now("shown again")).includes("zzopen cell"));
  await t.run(() => { const w = window as any; let n = 0; w.BOOK.set("aaaaaaaar3", "row", { hide: 1 }); w.TYPING = setInterval(() => w.BOOK.set("aaaaaaaar5", "row", { v1: `typing ${++n}` }), 60); }); L = await now("while someone goes on typing"); assert.ok(!L.includes("zzopen cell"), "while someone goes on typing"); await t.run(() => clearInterval((window as any).TYPING)); await wait(600); L = await now("after that"); assert.ok(/typing \d/.test(L) && !L.includes("zzopen cell"), L); assert.deepEqual([...p.errors, ...t.errors], []);
});
test("studio: what is hidden in a spreadsheet of this page itself right before the last look isn't sent", async () => {
  const s = SCREENS[1], p = await s.open(pair()), sent = await stub(p); await p.run(async () => { await (window as any).SheetStore.core(); (window as any).BOOK = await (window as any).SheetStore.open({ id: "grades" }); }); const b = await looks(p, sent), last = await lastLook(p, s, sent, b); await b.arm(last); await askTwo(p, s); assert.ok(await b.there()); await p.run(() => { (window as any).BOOK.set("aaaaaaaar3", "row", { hide: 1 }); }); await b.go(); assert.match(await answered(p, s), /made-up/); const L = JSON.parse(sent.at(-1)!).sources as Any[]; none(L, ["zzopen cell", HID], "hidden here"); assert.ok(JSON.stringify(L).includes("zzslow cell"));
});
test("studio: what another tab has hidden and saved isn't sent, though the spreadsheet is open in this page as it was before", async () => {
  const s = SCREENS[1], w = pair(), R = w.sheets.find((x) => x.id === "grades")!.recs as Any, p = await s.open(w), sent = await stub(p), t = await tab(p); await p.run(async () => { await (window as any).SheetStore.core(); (window as any).BOOK = await (window as any).SheetStore.open({ id: "grades" }); }); const now = async () => JSON.stringify(await askAi(p, s, sent, TWO)); assert.ok((await now()).includes("zzopen cell"));
  await putBook(t, "grades", { ...R, aaaaaaaar3: { k: "row", f: { ...R.aaaaaaaar3.f, hide: 1 }, s: { ...R.aaaaaaaar3.s, hide: Date.now() } } }); let L = await now(); assert.ok(!L.includes("zzopen cell") && L.includes("zzstays"), L); await p.run(() => { (window as any).BOOK.set("aaaaaaaar3", "row", { hide: 0 }); }); assert.ok((await now()).includes("zzopen cell"), "shown again here, and newer");
});
for (const s of SCREENS) test(`${s.name}: a spreadsheet that only fits once others have gone is looked at again as well before it is sent`, async () => {
  const w = pair(), ids = Array.from({ length: 14 }, (_, i) => `many${i}`); ids.forEach((id, i) => { w.local[`hub-note-${id}`] = note(id, `Many ${i}`, "", { kind: "sheet", updated: Date.now() - 1e9 - i }); w.sheets.push({ id, recs: { aaaaaaaa: rec("sheet", { n: "Many", pos: 1, rows: 9, cols: 9 }), aaaaaaaar1: rec("row", { v1: `zzmany ${i}` }), aaaaaaaar2: rec("row", { v1: "zzgoes" }) }, rev: 0, pend: {}, t: 1 }); });
  const p = await s.open(w), sent = await stub(p), t = await tab(p), b = await looks(p, sent), v = "zzmany zzgoes", ask = async () => { await shutAnswer(p, s); await got(p, s, v); await p.run((x: string) => document.querySelector<HTMLElement>(x)!.click(), asks(s)); }; await b.arm(0); await ask(); assert.match(await answered(p, s), /made-up/); const before = JSON.parse(sent.at(-1)!).sources as Any[], last = await b.count(); assert.equal(before.length, 10); assert.ok(before.every((x) => /zzgoes/.test(x.text)));
  await b.arm(last); await ask(); assert.ok(await b.there()); for (const id of ids) await inBook(t, id, "aaaaaaaar2", HIDE); await b.go(); assert.match(await answered(p, s), /made-up/); const L = JSON.parse(sent.at(-1)!).sources as Any[]; none(L, ["zzgoes"], "hidden in all of them"); assert.equal(L.length, 10); assert.ok(L.every((x) => /zzmany/.test(x.text))); assert.deepEqual(p.errors, []);
});
test("studio: a spreadsheet the account is known to have a newer version of isn't given to the AI until it is here", async () => {
  const s = SCREENS[1], w = pair(), p = await s.open(w), sent = await stub(p), t = await tab(p), has = async () => { const L = JSON.stringify(await askAi(p, s, sent, TWO)); assert.ok(L.includes("zzslow cell")); return L.includes("zzopen cell"); }; assert.ok(await has()); await p.run(() => { (window as any).SheetStore.heard({ t: "sheet", id: "grades", rev: 7, by: "someone" }, "me"); }); assert.ok(!(await has()), "someone changed it elsewhere"); await putBook(t, "grades", w.sheets.find((x) => x.id === "grades")!.recs, 7); assert.ok(await has(), "it is here");
});
for (const s of SCREENS) test(`${s.name}: a store that stops answering before the last look leaves its spreadsheets out, in time, and the rest is used`, async () => {
  const p = await s.open(pair()), sent = await stub(p), b = await looks(p, sent, true), last = await lastLook(p, s, sent, b); await b.arm(last); const at = Date.now(); await askTwo(p, s); assert.match(await answered(p, s), /made-up/); assert.ok(Date.now() - at < 9000, `${Date.now() - at} ms`); const L = JSON.parse(sent.at(-1)!).sources as Any[]; none(L, ["zzopen cell", HID], "no answer"); assert.ok(JSON.stringify(L).includes("zzsafe")); const n = sent.length; await b.go(); await wait(300); assert.equal(sent.length, n, "and it isn't asked again when the store does answer"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: an earlier answer goes along with the next question only as long as what it came from can be seen`, async () => {
  const p = await s.open(pair()), sent = await stub(p), t = await tab(p), more = async (v: string) => { const n = sent.length; await paste(p, s.q, v); if (s.name === "home") await p.press("Enter"); /* it asks as long as an answer is open */ else await p.run((b: string) => document.querySelector<HTMLElement>(b)!.click(), asks(s)); for (let i = 0; i < 200 && sent.length === n; i++) await wait(50); assert.equal(sent.length, n + 1, v); await answered(p, s); await p.until((a: string) => ![...document.querySelectorAll(`${a} .aa-a`)].some((e) => e.classList.contains("wait")), "it is done", answers(s)); return JSON.parse(sent[n]); };
  await askAi(p, s, sent, TWO); let j = await more("and zzslow?"); assert.deepEqual(j.history.map((x: Any) => x.q), [TWO]); await inBook(t, "grades", "aaaaaaaar3", HIDE); j = await more("and the grades?"); none(j.sources, ["zzopen cell"], "hidden"); assert.ok(!j.history.some((x: Any) => x.q === TWO), "the answer that had it"); await shutAnswer(p, s); await askAi(p, s, sent, TWO); await inBook(t, "nslow", "aaaaaaaar1", { v2: "zzadded" }); j = await more("and now?"); assert.deepEqual(j.history.map((x: Any) => x.q), [TWO], "nothing of it was taken away");
});
for (const s of SCREENS) test(`${s.name}: someone else signs in right before the last look: nothing is sent, and no answer stays`, async () => {
  const p = await s.open(pair()), sent = await stub(p), t = await tab(p), b = await looks(p, sent), last = await lastLook(p, s, sent, b), n = sent.length; await b.arm(last); await askTwo(p, s); assert.ok(await b.there()); await t.run(() => localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" }))); await p.until((a: string) => { const e = document.querySelector<HTMLElement>(a); return !e || e.hidden; }, "the question is gone", answers(s)); await b.go(); await wait(400); assert.equal(sent.length, n); assert.ok(!/zz(open|slow|safe)/.test(await shownIn(p, s)));
});
test("studio: another project opens right before the last look: nothing is sent", async () => {
  const s = SCREENS[1], p = await s.open(pair()), sent = await stub(p), b = await looks(p, sent), last = await lastLook(p, s, sent, b), n = sent.length; await b.arm(last); await askTwo(p, s); assert.ok(await b.there()); await p.run(() => (window as any).APP.openProject("hist0001")); await b.go(); assert.match(await answered(p, s), /Stopped/); await wait(200); assert.equal(sent.length, n); assert.equal(await p.run((a: string) => document.querySelectorAll(`${a} .aa-s a`).length, answers(s)), 0);
});

/* ---------- what is left of an answer once its bar is closed ---------- */
/** The garbage is taken out, twice, as some of it only shows then. */
const sweep = async (p: Page) => { for (let i = 0; i < 3; i++) { await p.send("HeapProfiler.collectGarbage"); await wait(100); } };
/** Keeps a weak hold of the bar that is open, and of what is in it. Then it is closed. */
const shutBar = async (p: Page) => { await p.run(() => { const w = window as any, d = document.querySelector<HTMLDialogElement>("dialog.fd")!; (w.REFS ??= []).push(new WeakRef(d), new WeakRef(d.querySelector(".aa") || d)); d.close(); }); await p.until(() => !document.querySelector("dialog.fd"), "the bar is closed"); };
const kept = (p: Page) => p.run(() => ((window as any).REFS as WeakRef<object>[]).filter((x) => x.deref()).length), boxes = (p: Page) => p.run(() => ((window as any).AskAll ? (window as any).AskAll.count() : 0) as number);
/** An answer that only goes as far as the test lets it: the request hangs (say nothing), its words come bit by bit (say), or it breaks (fail). STOPPED counts the requests that were given up. */
const talk1 = async (p: Page) => { await p.run(() => { const w = window as any, was = w.fetch; w.STOPPED = 0; w.LIVE = []; w.fetch = (u: any, o: any) => { if (!String(u.url || u).includes("/api/ask-all")) return was.call(w, u, o); return new Promise((ok, no) => { const t: any = { words: 0 }; w.LIVE.push(t); o.signal.addEventListener("abort", () => { w.STOPPED++; no(o.signal.reason); t.c?.error(o.signal.reason); }); t.say = (x: string) => { if (!t.c) ok(new Response(new ReadableStream({ start(c) { t.c = c; } }))); setTimeout(() => t.c.enqueue(new TextEncoder().encode(`data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: x }] } }] })}\n`))); }; t.end = () => setTimeout(() => t.c.close()); t.fail = () => ok(new Response('{"error":{"message":"The AI is resting."}}', { status: 503 })); }); }; }); };
const asked1 = (p: Page, n: number) => p.until((i: number) => (window as any).LIVE.length === i, `request ${n}`, n), last1 = (p: Page, what: string, x = "") => p.run((w: string, y: string) => { (window as any).LIVE.at(-1)[w](y); }, what, x), saidIn = (p: Page, s: Screen, t: RegExp) => p.until((a: string, r: string) => new RegExp(r).test([...document.querySelectorAll(`${a} .aa-a`)].at(-1)?.textContent || ""), `the box says ${t}`, answers(s), t.source);

test("studio: a bar that was closed leaves nothing behind, however often and whether the AI was asked or not", async () => {
  const s = SCREENS[1], p = await s.open(pair()), sent = await stub(p); for (let i = 0; i < 24; i++) { if (i) await finder(p); if (i % 2) { await askOnly(p, s, "zzsafe"); await answered(p, s); assert.equal(await boxes(p), 1, `bar ${i}: only its own`); } else await words(p, s.q, "zzs"); await shutBar(p); assert.equal(await boxes(p), 0, `bar ${i}`); } assert.equal(sent.length, 12);
  await sweep(p); assert.equal(await kept(p), 0, "of 24 bars and 12 answers"); assert.deepEqual(p.errors, []);
});
for (const [when, until1] of [["while spreadsheets are still being read for the answer", null], ["while the AI hasn't said anything yet", ""], ["while the AI is talking", "say"], ["after the AI couldn't answer", "fail"]] as const) test(`studio: a bar that is closed ${when} leaves nothing behind, and what comes late changes nothing`, async () => {
  const s = SCREENS[1], p = await s.open(pair()); await talk1(p); const b = until1 === null ? await holdBook(p, "grades") : null; if (!b) await got(p, s, "zzopen"); await askOnly(p, s, "zzopen"); if (b) await b.waits(); else await asked1(p, 1); if (until1 === "say") { await last1(p, "say", "<p>Half an ans"); await saidIn(p, s, /Half an ans/); } if (until1 === "fail") { await last1(p, "fail"); await saidIn(p, s, /resting/); }
  await shutBar(p); assert.equal(await boxes(p), 0); if (until1 === "" || until1 === "say") await p.until("window.STOPPED === 1", "the request is given up"); if (b) await b.go(); await wait(400); assert.equal(await p.run("window.LIVE.length"), b ? 0 : 1, "nothing more is asked"); await p.run("window.LIVE = []"); await sweep(p); assert.equal(await kept(p), 0); assert.equal(await p.run(() => document.querySelectorAll(".aa").length), 0);
  await finder(p); await got(p, s, "zzsafe"); await askOnly(p, s, "zzsafe"); await asked1(p, 1); await last1(p, "say", "<p>Another one.</p>"); await last1(p, "end"); await saidIn(p, s, /Another one/); assert.equal(await boxes(p), 1); assert.equal(await p.run(() => document.querySelectorAll(".aa-q").length), 1, "nothing of the one before"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: an answer that is closed can be asked again in the same box, as often as one likes`, async () => {
  const p = await s.open(pair()), sent = await stub(p); await askAi(p, s, sent, "zzsafe"); await p.run((a: string) => { (window as any).SAME = document.querySelector(a); }, answers(s)); for (let i = 0; i < 20; i++) { await askAi(p, s, sent, i % 2 ? "zzsafe" : "zzslow"); assert.equal(await p.run((a: string) => document.querySelectorAll(`${a} .aa-q`).length, answers(s)), 1); } assert.ok(await p.run((a: string) => (window as any).SAME === document.querySelector(a), answers(s)), "the same box"); assert.equal(await boxes(p), 1); assert.equal(sent.length, 21); await shutAnswer(p, s); assert.equal(await p.run((a: string) => document.querySelector(a)!.querySelectorAll(".aa-q, .aa-a").length, answers(s)), 0, "closed, it keeps no words"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: someone else signs in while the AI is talking: it is stopped, and after that the box works for them`, async () => {
  const p = await s.open(pair()), t = await tab(p); await talk1(p); await got(p, s, "zzsafe"); await askOnly(p, s, "zzsafe"); await asked1(p, 1); await last1(p, "say", "<p>Half an ans"); await saidIn(p, s, /Half an ans/); await t.run(() => localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" }))); await p.until("window.STOPPED === 1", "the request is given up"); await p.until((a: string) => { const e = document.querySelector<HTMLElement>(a); return !e || (e.hidden && !e.querySelector(".aa-a")); }, "the answer is gone", answers(s)); await askOnly(p, s, "zzsafe"); await asked1(p, 2); await last1(p, "say", "<p>For them.</p>"); await last1(p, "end"); await saidIn(p, s, /For them/); assert.equal(await boxes(p), 1); assert.deepEqual(p.errors, []);
});

/* ---------- what is hidden on a slide ---------- */
const TALK = "Opening talk", AGAIN = "Opening talk again", show = (J: unknown = talk()): Fixture => { const w = workspace(); [[TALK, oldSlides(talk())], [AGAIN, slidesText(talk())]].forEach(([title, html], i) => { w.local[`hub-note-ntalk${i}`] = note(`ntalk${i}`, title, html, { kind: "deck", tags: ["zztalktag"], updated: Date.now() - 2e7 - i * 6e4 }); if (J !== null) w.local[`hub-deck-ntalk${i}`] = J; }); w.local["hub-note-nsafe"] = note("nsafe", "How an opening goes", "<p>zzsafe words about a talk</p>"); return w; };
const putDecks = (t: Page, J: unknown) => t.run((x: string) => { for (const i of [0, 1]) localStorage.setItem(`hub-deck-ntalk${i}`, x); }, JSON.stringify(J));
for (const s of SCREENS) test(`${s.name}: what is hidden on a slide is never found, shown, counted or given to the AI, and what can be seen opens its slide`, async () => {
  const p = await s.open(show()), sent = await stub(p); await watch(p, s); for (const v of SECRET) { assert.deepEqual(names(await got(p, s, v)), [], v); assert.match(await said(p, s.say), /^No matches/); } const all = await ever(p); for (const v of SECRET) assert.ok(!all.includes(v), `${v} was shown`);
  for (const v of ["opening talk", "zzvisible", `talk ${SECRET.join(" ")}`]) { const L = await askAi(p, s, sent, v); none(L, SECRET, v); if (v === "zzvisible") for (const t of [TALK, AGAIN]) assert.ok(L.some((x) => x.title === t && /zzvisible marker/.test(x.text)), JSON.stringify(L)); }
  await shutAnswer(p, s); const r = await got(p, s, "zzvisible marker"); assert.deepEqual([names(r), r[0].marks], [[TALK, AGAIN], ["zzvisible marker"]]); assert.match(r[0].text, /Slide 2/); assert.match(await said(p, s.say), /2 results\./); await choose(p, s.list, TALK); await opened(p, 2); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a presentation that isn't here or is damaged is found by its name, tags and place, the AI gets nothing of it, and it is found again once it is back`, async () => {
  await Promise.all(([["not here", null], ["not JSON", '{"v":1,"pages":['], ["damaged pages", { v: 1, pages: [{ id: "tkone", doc: { v: 1 } }] }]] as const).map(async ([what, J]) => {
    const p = await s.open(show(J)), sent = await stub(p), t = await tab(p); await watch(p, s);
    for (const v of [...SECRET, "zzvisible", "zzshown"]) { assert.deepEqual(names(await got(p, s, v)), [], `${what}: ${v}`); assert.match(await said(p, s.say), /No matches found\. Some items are only available as previews\./, what); } for (const v of ["opening talk", "zztalktag", "slides opening"]) { const n = names(await got(p, s, v)); assert.ok(n.includes(TALK) && n.includes(AGAIN), `${what}: ${v}`); } const all = await ever(p); for (const v of [...SECRET, "zzvisible"]) assert.ok(!all.includes(v), `${what}: ${v} was shown`);
    const L = [...(await askAi(p, s, sent, "opening talk")), ...(await askAi(p, s, sent, "zzvisible talk"))]; none(L, [...SECRET, "zzvisible", TALK], what); assert.ok(titles(L).includes("How an opening goes"));
    await shutAnswer(p, s); await got(p, s, "zzvisible"); await putDecks(t, talk()); await until(p, s, [TALK, AGAIN], `${what}: they are back`); assert.deepEqual(titles(await askAi(p, s, sent, "zzvisible")).sort(), [TALK, AGAIN]); assert.deepEqual(p.errors, [], what);
  }));
});
for (const s of SCREENS) test(`${s.name}: something on a slide, and then the slide, is hidden in the editor while the search is open, and shown again`, async () => {
  const w = show(); delete w.local["hub-note-ntalk1"]; const p = await s.open(w), sent = await stub(p), t = await WHOSE.get(p)!.page(`${BASE}/notes?note=ntalk0`); await t.size(1280, 820); await t.until(() => (window as any).HubDeck?.on() && document.querySelector('.dck-l button[data-i="2"]'), "the editor"); await t.run(() => document.querySelector<HTMLElement>('.dck-l button[data-i="2"]')!.click()); await t.until(() => { if (!document.querySelector(".cv-lr")) document.querySelector<HTMLElement>('.dck-c [data-b="layers"]')!.click(); return document.querySelector('.cv-lr[data-lid="vis"] [data-lv]'); }, "its layers");
  const item = () => t.run(() => document.querySelector<HTMLElement>('.cv-lr[data-lid="vis"] [data-lv]')!.click()), page = () => t.run(() => document.querySelector<HTMLElement>('.dck-a button[data-h="2"]')!.click()), kept = () => t.run(() => JSON.parse(localStorage.getItem("hub-note-ntalk0")!).html as string); let r = await got(p, s, "zzvisible"); assert.deepEqual(names(r), [TALK]); await p.press("ArrowDown"); await p.press("ArrowUp"); await p.press("ArrowDown");
  for (const [what, turn] of [["the words", item], ["the slide", page]] as const) {
    await got(p, s, "zzvisible"); await until(p, s, [TALK], `${what}: before`); while (!(await on(p, s.list)).includes(TALK)) await p.press("ArrowDown"); await watch(p, s); await turn(); await until(p, s, [], `${what} hidden`); assert.deepEqual(await on(p, s.list), [], "nothing takes its place"); assert.ok(!(await kept()).includes("zzvisible"), `${what}: still in its note`); for (const v of [...SECRET, "zzvisible"]) assert.deepEqual(names(await got(p, s, v)), [], `${what}: ${v}`);
    none(await askAi(p, s, sent, "zzvisible opening talk"), [...SECRET, "zzvisible"], what); await shutAnswer(p, s); await got(p, s, "zzvisible"); await turn(); await until(p, s, [TALK], `${what} shown again`); assert.ok((await kept()).includes("zzvisible"));
  }
  for (const w of SECRET) assert.ok(!(await kept()).includes(w), w); assert.deepEqual(await t.run(() => JSON.parse(localStorage.getItem("hub-deck-ntalk0")!).pages.flatMap((x: any) => x.doc.items.filter((i: any) => i.hidden).map((i: any) => i.id))), ["sec", "tab", "lst"], "what was hidden still is, and is still there"); assert.deepEqual([...p.errors, ...t.errors], []);
});
test("studio: an untitled presentation with everything on it hidden is still there when Studio opens again", async () => {
  const w = workspace(); w.local["hub-note-ntalk"] = note("ntalk", "", "<h2>zzonly words</h2>", { kind: "deck" }); w.local["hub-deck-ntalk"] = { v: 1, pages: [{ id: "a", doc: { v: 1, items: [box("vis", { text: "zzonly words", w: 900, x: 100, y: 100 })] } }] }; const p = await studio("/notes?note=ntalk", w); await p.until(() => { if (!document.querySelector(".cv-lr")) document.querySelector<HTMLElement>('.dck-c [data-b="layers"]')?.click(); return document.querySelector('.cv-lr[data-lid="vis"] [data-lv]'); }, "its layers"); await p.run(() => document.querySelector<HTMLElement>('.cv-lr[data-lid="vis"] [data-lv]')!.click());
  await p.until(() => JSON.parse(localStorage.getItem("hub-deck-ntalk")!).pages[0].doc.items[0].hidden && !JSON.parse(localStorage.getItem("hub-note-ntalk")!).html.includes("zzonly"), "hidden in its note too"); await p.go(`${BASE}/robots.txt`); await p.run(() => { const k = "hub-note-ntalk", v = localStorage.getItem(k); if (!v) throw new Error("gone on the way out"); localStorage.setItem(k, JSON.stringify({ ...JSON.parse(v), updated: Date.now() - 36e5 })); }); await p.go(`${BASE}/notes?note=ntitle`); await p.until(() => (window as any).StudyHubNotes && (window as any).HubFind, "Studio"); await wait(500); assert.deepEqual(await p.run(() => [!!localStorage.getItem("hub-note-ntalk"), !!localStorage.getItem("hub-deck-ntalk")]), [true, true]);
});

/* ---------- going through everything that was found, and back ---------- */
const isHit = (n: string) => !/^(Show \d+ more match|Show fewer|\d+ more$|More$|Back to the first$|Ask AI$|New note)/.test(n), all = async (p: Page, s: Screen) => settle(p, () => rows(p, s.list)), hitsOf = (r: Row[]) => r.filter((x) => isHit(x.name)), chosenOf = (r: Row[]) => r.filter((x) => x.on);
const press = async (p: Page, s: Screen, how: "keys" | "touch" | "click", name: string) => { if (how === "click") return choose(p, s.list, name); if (how === "keys") { for (let i = 0; i < 80 && (await on(p, s.list))[0] !== name; i++) await p.press("ArrowDown"); assert.deepEqual(await on(p, s.list), [name]); return p.press("Enter"); } await p.run((l: string, n: string) => { document.querySelector("#tapme")?.removeAttribute("id"); const e = [...document.querySelectorAll<HTMLElement>(`${l} [role=option]`)].find((x) => x.querySelector("b")!.textContent === n)!; e.id = "tapme"; e.scrollIntoView({ block: "nearest" }); }, s.list, name); await p.tap("#tapme"); };
/** The chosen row is one that was found, is on the screen with nothing over it, and is the one the field speaks of. */
const chosenSeen = (p: Page, s: Screen) => p.until((l: string, f: string) => { const e = document.querySelector<HTMLElement>(`${l} [aria-selected="true"]`); if (!e) return false; const r = e.getBoundingClientRect(), list = e.parentElement!.getBoundingClientRect(), clear = [.1, .5, .9].every((a) => [.15, .5, .85].every((b) => { const x = document.elementFromPoint(r.x + r.width * a, r.y + r.height * b); return !x || !x.closest("header, .hm-top, form"); })); return r.top >= 0 && r.bottom <= innerHeight && clear && (!e.closest("dialog") || (r.top >= list.top - 1 && r.bottom <= list.bottom + 1)) && document.querySelector(f)!.getAttribute("aria-activedescendant") === e.id; }, "the chosen one is on the screen", s.list, s.q);
/** Goes on to the end, and says what was seen on the way. Each time the first one that is new is chosen. */
const through = async (p: Page, s: Screen, how: "keys" | "touch" | "click", seenBefore: Row[]): Promise<Set<string>> => {
  const had = new Set(hitsOf(seenBefore).map((x) => x.key)); let r = seenBefore; for (let i = 0; i < 12; i++) { const m = r.find((x) => /^(\d+ more|More)$/.test(x.name)); if (!m) return had; await press(p, s, how, m.name); r = await all(p, s); assert.equal(new Set(r.map((x) => x.key)).size, r.length, "no row twice"); const fresh = hitsOf(r).filter((x) => !had.has(x.key)), c = chosenOf(r); if (fresh.length) { assert.deepEqual(c.map((x) => x.key), [fresh[0].key], `after ${m.name}: ${names(c)}`); await chosenSeen(p, s); } else assert.deepEqual(names(c), [], "nothing new: nothing is chosen"); hitsOf(r).forEach((x) => had.add(x.key)); } throw new Error("it never ends");
};
for (const n of [23, 24, 25, 26, 27]) test(`home: on a phone, six slides and ${n} notes: everything is reached, and back to the first one`, async () => {
  await Promise.all((["touch", "keys"] as const).map(async (how) => {
    const s = SCREENS[0], p = await s.open(many(n), true), sent = await stub(p), t0 = await stored(p); let r = await got(p, s, "zzsix marker"); assert.deepEqual(nth(r), [1, 2, 3]);
    for (let round = 0; round < 2; round++) {
      await press(p, s, how, MORE); r = await all(p, s); assert.deepEqual(nth(r), [1, 2, 3, 4, 5, 6]); assert.match(chosenOf(r)[0].text, /marker 4/); const had = await through(p, s, how, r); assert.equal(had.size, 6 + n, `${how}: everything`); r = await all(p, s); assert.ok(names(r).includes("Back to the first"), names(r).join()); await press(p, s, how, "Back to the first"); r = await all(p, s);
      const first = hitsOf(r)[0]; assert.match(first.text, /marker 1/); assert.deepEqual(chosenOf(r).map((x) => x.key), [first.key], `${how}, ${n}: ${names(chosenOf(r))}`); await chosenSeen(p, s); assert.ok(names(r).some((x) => /more$|^More$/.test(x)), "and on again"); if (!round) { await press(p, s, how, FEWER); r = await all(p, s); assert.deepEqual(nth(r), [1, 2, 3]); assert.deepEqual(names(chosenOf(r)), [MORE]); }
    }
    await p.press("Enter"); await opened(p, 0); assert.deepEqual(p.errors, []); assert.deepEqual(sent, []); assert.equal(await stored(p), t0, "no note was made"); assert.ok(!p.asked.some((u) => /notes-ai|ask-all$/.test(u)));
  }));
});
/** Notes that come before the slides, so that the row that shows more of them stands where the next part begins. */
const ahead = (before: number, after: number): Fixture => { const w = many(after); for (let i = 0; i < before; i++) w.local[`hub-note-pre${i}`] = note(`pre${i}`, `Before ${String(i).padStart(2, "0")}`, "<h2>zzsix marker too</h2>", { updated: Date.now() - i * 6e4 }); return w; };
for (const phone of [false, true]) for (const s of SCREENS) test(`${s.name}: a row that shows more or fewer is never what is chosen after going on${phone ? ", on a phone" : ""}`, async () => {
  const q = await s.open(many(), phone), first = s.name === "studio" ? 12 : await q.run(() => (window as any).HomeOrbit.seats() as number); await q.close();
  await Promise.all([0, 9].map(async (after) => {
    const p = await s.open(ahead(first - 3, after), phone), sent = await stub(p); let r = await got(p, s, "zzsix marker"); assert.deepEqual(nth(r), [1, 2, 3]); let had = await through(p, s, "click", r); assert.equal(had.size, first + after); r = await all(p, s); assert.ok(!chosenOf(r).some((x) => !isHit(x.name)), names(chosenOf(r)).join()); await p.press("Enter", s.name === "studio" || !chosenOf(r).length ? {} : { key: "Shift", code: "Shift", text: undefined }); await wait(150); if (!chosenOf(r).length && s.name === "home") assert.equal(await p.run(() => location.pathname), "/projects"); assert.deepEqual(p.errors, []); if (s.name === "home") assert.deepEqual(sent, []);
  }));
});
for (const s of SCREENS) test(`${s.name}: what goes away while someone is further down leaves nothing wrong chosen, and other words start at the top`, async () => {
  const p = await s.open(many(26), true), t = await tab(p); let r = await got(p, s, "zzsix marker"); await choose(p, s.list, MORE); await through(p, s, "click", await all(p, s)); await p.press("ArrowUp"); await p.press("ArrowDown"); r = await all(p, s); while (!isHit((await on(p, s.list))[0] || "")) await p.press("ArrowUp"); const c = chosenOf(await all(p, s))[0], id = /note=(\w+)/.exec(c.key)?.[1] || c.key.split(/[:/]/)[0]; await change(t, id, { trashed: Date.now() }); await p.until((l: string, k: string) => ![...document.querySelectorAll<HTMLElement>(`${l} [role=option]`)].some((e) => e.dataset.key === k), "it has gone", s.list, c.key); r = await all(p, s); assert.deepEqual(chosenOf(r), []); await p.press("Enter"); await wait(150); assert.match(await said(p, s.say), /isn.t here any more/);
  for (let i = 0; i < 24; i++) await change(t, `mix${i}`, { trashed: Date.now() }); await p.until((l: string) => document.querySelectorAll(`${l} [role=option]`).length < 14, "most of it has gone", s.list); r = await all(p, s); assert.ok(hitsOf(r).length >= 6, names(r).join()); assert.equal(new Set(r.map((x) => x.key)).size, r.length); assert.deepEqual(nth(await got(p, s, "zzsix")), [1, 2, 3]); if (s.name === "home") assert.match(chosenOf(await all(p, s))[0].text, /marker 1/); assert.deepEqual(p.errors, []);
});

/* ---------- the names of the files in a note ---------- */
const REC = { f: "filevid1", was: "zzoriginal.webm" }, film = (): Fixture => { const w = workspace(); for (const [id, title] of [["nvid", "Board meeting"], ["nvid2", "Second minutes"]]) w.local[`hub-note-${id}`] = note(id, title, `<p>Minutes of it.</p>${emb("file", REC.f)}`); w.files.push({ ...w.files[1], id: REC.f, name: REC.was, note: "nvid", body: "zzinsidefile" }); return w; }, BOTH = ["Board meeting", "Second minutes"];
/** What a page does when a file gets another name or goes to the trash and back: the same as the app's own menus. */
const refile = (t: Page, id: string, m: Any | null) => t.run((i: string, x: Any | null) => (x ? (window as any).HubFiles.meta(i, x) : (window as any).HubFiles.del(i)), id, m);
/** Counts the saved notes the search reads from now on: those with this file in them, and the others. Lessons aren't counted: they are in a store that doesn't say when it changed. */
const reading = async (p: Page) => { await p.run((f: string) => { const w = window as any; if (!w.READ) { const was = DOMParser.prototype.parseFromString; DOMParser.prototype.parseFromString = function (h: any, t: any) { if (String(h).startsWith("<!doctype html><body>") && !/<section[^>]*class="(chapter|sub)/.test(h)) w.READ[String(h).includes(f) ? 0 : 1]++; return was.call(this, h, t); }; } w.READ = [0, 0]; }, REC.f); return () => p.run(() => (window as any).READ as number[]); };
const sorted = async (p: Page, s: Screen, want: string[], what: string) => { let r: string[] = []; for (let i = 0; i < 120; i++) { r = names(real(await rows(p, s.list))).sort(); if (r.join() === want.join()) return; await wait(50); } assert.deepEqual(r, want, `${s.name}: ${what}`); };
for (const way of ["in this page", "in another tab"]) for (const s of SCREENS) test(`${s.name}: a file in two notes gets a new name ${way}, goes to the trash, comes back and is deleted, and no other note is read again`, async () => {
  const p = await s.open(film()), t = way === "in this page" ? p : await WHOSE.get(p)!.page(`${BASE}/projects`); await t.until("!!window.HubFiles && !!HubFiles.on", "its files"); const was = await stored(p), set = async (m: Any | null) => { await refile(t, REC.f, m); if (t === p) await p.run(() => (window as any).HubFiles.on()); }; await got(p, s, "zzoriginal"); await sorted(p, s, BOTH, "the old name"); const read = await reading(p);
  await set({ name: "zzrenamed.webm" }); await sorted(p, s, [], "the old name is gone, and nobody typed"); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); let r = await got(p, s, "zzrenamed"); assert.deepEqual(names(r).sort(), BOTH); assert.ok(r.every((x) => /zzrenamed\.webm/.test(x.text) && !/zzoriginal/.test(x.text)), JSON.stringify(r)); assert.ok(r.some((x) => /nvid\b/.test(x.key))); assert.deepEqual(names(await got(p, s, "zzrenamed")).sort(), BOTH); assert.deepEqual(await read(), [2, 0], "only the two notes it is in");
  await got(p, s, "zzrenamed"); await set({ trashed: Date.now() }); await sorted(p, s, [], "in the trash"); assert.deepEqual(names(await got(p, s, "zzrenamed")), []); await set({ trashed: 0 }); await sorted(p, s, BOTH, "back again"); assert.deepEqual(await read(), [6, 0]); await set(null); await sorted(p, s, [], "deleted"); assert.deepEqual(names(await got(p, s, "zzrenamed")), []); assert.deepEqual(await read(), [8, 0]); assert.deepEqual(names(await got(p, s, "minutes of it")).sort(), BOTH); assert.equal(await stored(p), was, "the notes stay as they are"); assert.ok(!p.asked.some((u) => /my-files\?id=/.test(u)), "no file is opened for it"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: the files come after the search: a note is found by theirs as soon as they are known`, async () => {
  const p = await s.open(film(), false, 'Object.defineProperty(window, "HubFiles", { configurable: true, set(v) { const was = v.all, gate = new Promise((ok) => { window.FILES_GO = ok; }); v.all = () => gate.then(() => was.call(v)); Object.defineProperty(window, "HubFiles", { value: v, writable: true }); } })'); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); await p.run(() => { (window as any).FILES_GO(); }); await sorted(p, s, BOTH, "the files are known"); assert.deepEqual(names(await got(p, s, "zzoriginal")).sort(), BOTH);
});
for (const s of SCREENS) test(`${s.name}: a saved highlight says the file it is from by the name it has now, and its words stay as they are`, async () => {
  const p = await s.open(), t = await WHOSE.get(p)!.page(`${BASE}/projects`), was = await stored(p); await t.until("!!window.HubFiles && !!HubFiles.on", "its files"); assert.match((await got(p, s, "relates force"))[0].text, /Newton Principia\.pdf, p\. 12/); await refile(t, "filenewt", { name: "zzopticks.pdf" }); await p.until((l: string) => /zzopticks\.pdf, p\. 12/.test(document.querySelector(l)!.textContent!), "the new name", s.list); const r = await got(p, s, "relates force"); assert.deepEqual(names(r), ["Reading notes"]); assert.match(r[0].text, /second law relates force and motion p\. 12/); assert.ok(!/Principia/.test(r[0].text)); await refile(t, "filenewt", null); await p.until((l: string) => !/zzopticks/.test(document.querySelector(l)!.textContent!), "the file is gone", s.list); assert.deepEqual(names(await got(p, s, "relates force")), ["Reading notes"]); assert.equal(await stored(p), was);
  await got(p, s, "relates force"); await p.press("ArrowDown"); while (!(await on(p, s.list)).includes("Reading notes")) await p.press("ArrowDown"); await p.press("Enter"); await seen(p, "relates force");
});
test("studio: what changes before the search bar has loaded breaks nothing, and is found once it has", async () => {
  const p = await visit("/robots.txt"); await p.send("Fetch.enable", { patterns: [{ urlPattern: "*/features/notes/find.js*" }] }); /* its script doesn't come */ await p.go(`${BASE}/notes?project=phys0001`); await p.until(() => (window as any).APP?.filesReady, "the files");
  await p.run(() => { dispatchEvent(new Event("focus")); dispatchEvent(new Event("hub-sync")); (window as any).APP.findChanged(); document.documentElement.toggleAttribute("data-signed-in"); }); await wait(300); assert.equal(await p.run(() => typeof (window as any).HubFind), "undefined"); assert.deepEqual(p.errors, []);
  await p.send("Fetch.disable"); await p.run(() => new Promise((ok, no) => { const e = document.createElement("script"); e.src = "/features/notes/find.js"; e.onload = ok; e.onerror = no; document.body.append(e); })); await finder(p); await paste(p, "dialog.fd input", LAW); assert.ok(names(await settle(p, () => rows(p, "dialog.fd"))).some((n) => /second law/i.test(n))); assert.deepEqual(p.errors, []);
});
test("studio: a file that gets a new name in Studio itself, and its note in another project", async () => {
  const s = SCREENS[1], p = await s.open(film()), t = await tab(p), shut = async () => { await p.press("Escape"); await p.press("Escape"); await p.until(() => !document.querySelector("dialog.fd"), "closed"); }; await got(p, s, "zzoriginal"); await sorted(p, s, BOTH, "at first"); await shut(); await p.run((f: string) => { const A = (window as any).APP, m = A.FILES[f]; m.name = "zzrenamed.webm"; return A.fileMeta(m); }, REC.f); assert.deepEqual(names(await here(p, "zzoriginal")), []); assert.deepEqual(names(await here(p, "zzrenamed")).sort(), BOTH); await change(t, "nvid", { folder: "hist0001" }); await sorted(p, s, BOTH.slice(1), "moved away"); await shut(); await p.run(() => (window as any).APP.openProject("hist0001")); assert.deepEqual(names(await here(p, "zzrenamed")), BOTH.slice(0, 1)); assert.deepEqual(names(await here(p, "zzoriginal")), []);
});
/* The first list of files is read at once, and only handed over when the test says so (READY). What was in it is in SNAP, how many were read in READS, and that another tab had something to say in HEARD.
   nth: another one than the first. fail: it breaks in place of that. HF is what Home knows of them */
const late = (nth = 1, fail = false) => `Object.defineProperty(window, "HubFiles", { configurable: true, set(v) { const was = v.all, gate = new Promise((ok) => { window.READY = ok; }); window.READS = 0; window.HEARD = 0; v.all = () => { const n = ++window.READS, r = was.call(v); return n !== ${nth} ? r : r.then((x) => { window.SNAP = x.map((f) => f.name); return gate.then(() => { if (${fail}) throw new Error("the disk is busy"); return x; }); }); };
  let on = null; Object.defineProperty(v, "on", { configurable: true, get: () => on && (() => { window.HEARD++; return on(); }), set(f) { on = f; } }); Object.defineProperty(window, "HubFiles", { value: v, writable: true }); } }); Object.defineProperty(window, "HomeFind", { configurable: true, set(v) { const make = v.make; v.make = (o) => { window.HF = o; return make(o); }; Object.defineProperty(window, "HomeFind", { value: v, writable: true }); } });`;
/** The name the page itself has for a file, null when it has none or it is in the trash. */
const nameOf = (p: Page, id: string) => p.run((i: string) => { const w = window as any, f = (w.HF ? w.HF.files() : Object.values(w.APP.FILES)).find((x: any) => x.id === i); return f && !f.trashed ? (f.name as string) : null; }, id);
const OTHER = `${BASE}/projects`, files = async (p: Page) => { const t = await WHOSE.get(p)!.page(OTHER); await t.until("!!window.HubFiles && !!HubFiles.on", "its files"); return t; };
for (const s of SCREENS) for (const [what, first, steps, now] of [
  ["gets a new name", {}, [{ name: "zzrenamed.webm" }], "zzrenamed"], ["gets one new name after the other", {}, [1, 2, 3, 4, 5].map((i) => ({ name: `zzname${i}.webm` })), "zzname5"], ["goes to the trash", {}, [{ trashed: Date.now() }], ""], ["comes back from the trash", { trashed: Date.now() }, [{ trashed: 0 }], "zzoriginal"], ["is deleted", {}, [null], ""],
] as [string, Any, (Any | null)[], string][]) test(`${s.name}: a file that ${what} while the files are looked up for the first time is known as it is now`, async () => {
  const w = film(); Object.assign(w.files.at(-1)!, first); const p = await s.open(w, false, late()), t = await files(p); await p.until("window.SNAP", "the first list was read"); await got(p, s, "minutes of it"); const read = await reading(p), old = now === "zzoriginal" ? "zzrenamed" : "zzoriginal"; await words(p, s.q, old); await settle(p, () => rows(p, s.list)); await watch(p, s); const was = await p.run("window.READS");
  for (const m of steps) await refile(t, REC.f, m); await p.until("window.HEARD", "it was told"); await p.run("READY()"); if (s.name === "studio") await p.until("window.APP.filesReady", "the files are there"); await wait(300); assert.ok(!/Board meeting|Second minutes/.test(await ever(p)), `${old} was found for a moment`);
  assert.equal(await nameOf(p, REC.f), now ? `${now}.webm` : null); assert.deepEqual(names(await got(p, s, old)), []); if (now) { const r = await got(p, s, now); assert.deepEqual(names(r).sort(), BOTH); assert.ok(r.every((x) => x.text.includes(`${now}.webm`)), JSON.stringify(r)); }
  const others = Object.values(w.local).filter((n: any) => /data-file=|#file=/.test(n?.html) && !n.html.includes(REC.f)).length; assert.ok((await read())[1] <= others, `${(await read())[1]} other notes were read again, and ${others} have a file in them`); assert.ok((await p.run("window.READS")) - was <= steps.length + 2, "looked up again and again"); assert.ok(!p.asked.some((u) => /my-files\?id=/.test(u)), "no file is opened for it"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a list of files that comes at the very moment something changes doesn't stay`, async () => {
  const p = await s.open(film(), false, late()), t = await files(p); await p.until("window.SNAP", "the first list was read"); await Promise.all([refile(t, REC.f, { name: "zzrenamed.webm" }), p.run("READY()")]); await got(p, s, "zzrenamed"); await sorted(p, s, BOTH, "the new name"); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); assert.equal(await nameOf(p, REC.f), "zzrenamed.webm");
});
for (const s of SCREENS) test(`${s.name}: what this page itself writes while the files are looked up again isn't undone by it`, async () => {
  const p = await s.open(film(), false, late(2)), t = await files(p); await got(p, s, "zzoriginal"); await sorted(p, s, BOTH, "at first"); await refile(t, "filenewt", { name: "zzopticks.pdf" }); await p.until("window.SNAP", "the second list was read");
  await p.run((f: string) => { const w = window as any, A = w.APP; if (!A?.FILES) return w.HubFiles.meta(f, { name: "zzrenamed.webm" }); A.FILES[f].name = "zzrenamed.webm"; return A.fileMeta(A.FILES[f]); }, REC.f); await p.run("READY()"); await got(p, s, "zzrenamed"); await sorted(p, s, BOTH, "the new name"); await wait(300); assert.equal(await nameOf(p, REC.f), "zzrenamed.webm"); assert.equal(await nameOf(p, "filenewt"), "zzopticks.pdf"); assert.deepEqual(names(await got(p, s, "zzoriginal")), []);
});
for (const s of SCREENS) test(`${s.name}: someone else is here when the first list of files comes: nothing of it is theirs`, async () => {
  const w = film(); w.local["sync:was"] = "first@test.example"; /* their session has ended */ w.files.at(-1)!.own = "first@test.example"; const p = await s.open(w, false, late()), t = await tab(p); await p.until("window.SNAP", "the first list was read"); assert.ok((await p.run("window.SNAP")).includes(REC.was), "it is the first one's");
  await t.run(() => { localStorage.setItem("sync:was", "other@test.example"); localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" })); }); await wait(300); await p.run("READY()"); await wait(400); assert.equal(await nameOf(p, REC.f), null); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); assert.ok(!(await reads(p)), "it doesn't go on searching"); assert.ok(names(await got(p, s, "minutes of it")).length >= 1);
});
for (const s of SCREENS) test(`${s.name}: when the files can't be looked up at first the search goes on without them, and has them a moment later`, async () => {
  const p = await s.open(film(), false, late(1, true)); await p.until("window.SNAP", "the first list was read"); await p.run("READY()"); if (s.name === "studio") await p.until("window.APP.filesReady", "the page goes on"); assert.deepEqual(names(await got(p, s, "minutes of it")).sort(), BOTH); assert.ok(!(await reads(p))); await got(p, s, "zzoriginal"); await sorted(p, s, BOTH, "nobody had to do anything"); assert.equal(await nameOf(p, REC.f), REC.was); await wait(1200); assert.ok((await p.run("window.READS")) <= 3, "it isn't looked up again and again"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a saved highlight says the new name of a file that was renamed while the files were looked up for the first time, and its page`, async () => {
  const p = await s.open(workspace(), false, late()), t = await files(p); await p.until("window.SNAP", "the first list was read"); await refile(t, "filenewt", { name: "zzopticks.pdf" }); await p.until("window.HEARD", "it was told"); await p.run("READY()"); await got(p, s, "relates force"); await p.until((l: string) => /zzopticks\.pdf, p\. 12/.test(document.querySelector(l)!.textContent!), "the new name", s.list); assert.ok(!/Principia/.test((await got(p, s, "relates force"))[0].text));
});

/* ---------- a file opened by its address, or as the last thing in its project ---------- */
/* Whoever is signed in is only said when the test says so (ACCOUNT), and how often the page heard of it is in FIRST. The files wait for READY. So either can come first.
   down: nothing of the account answers. Were it only that one question, the next one would be told that nobody is signed in, and this would be a guest */
const held = (down = false) => `${late()} { const was = window.fetch, gate = new Promise((ok) => { window.ACCOUNT = ok; }); window.fetch = (u, o) => { const at = String(u.url || u), go = () => (${down} && /\\/api\\//.test(at) ? Promise.resolve(new Response("", { status: 503 })) : was.call(window, u, o)); return /\\/auth\\/me/.test(at) ? gate.then(go) : go(); }; window.FIRST = 0; addEventListener("hub-first", () => { window.FIRST++; }); }`;
const ORDERS = [["the account is known before the files", ["account", "files"]], ["the files are known before the account", ["files", "account"]]] as const, NEAR = [["in a project without notes", false], ["beside a note", true]] as const;
const come = async (p: Page, what: "account" | "files") => { if (what === "account") { await p.run("ACCOUNT()"); await p.until("window.FIRST", "the page heard of the account"); } else { await p.run("READY()"); await p.until("window.APP.filesReady", "the files are there"); } };
const asking = async (path: string, w: Fixture, down = false) => { const p = await visit(path, w, false, held(down)); await p.until("window.SNAP && window.APP && window.StudyHubNotes", "Studio is there, without the files"); return p; };
/** What the page shows: a file by its name, a note by its title, or what the empty page says. */
const shown = (p: Page) => p.run(() => { const A = (window as any).APP, v = document.querySelector<HTMLElement>("#viewer")!, b = document.querySelector<HTMLElement>("#blank")!; return !v.hidden ? `file: ${v.querySelector("h2")!.textContent}` : !b.hidden ? `empty: ${/Choose a template/.test(b.textContent!) && !b.hasAttribute("aria-busy") ? "templates" : b.textContent!.trim()}` : `note: ${A.cur?.title}`; });
const atHome = (beside: boolean, more: Any = {}) => { const w = workspace(); Object.assign(w.files[0], { folder: "" }, more); if (beside) w.local["hub-note-nhome"] = note("nhome", "Groceries", "<p>Milk.</p>", { folder: "" }); return w; };
for (const [when, order] of ORDERS) for (const [where, beside] of NEAR) {
  test(`studio: a file opened by its address ${where} opens when ${when}`, async () => {
    const p = await asking("/notes?file=filenewt", atHome(beside)); for (const o of order) await come(p, o); await wait(300); assert.equal(await shown(p), "file: Newton Principia.pdf"); assert.deepEqual(p.errors, []);
  });
  test(`studio: a file opened by its address ${where} that isn't there or is in the trash ends on the empty page when ${when}`, async () => {
    for (const [what, id, more] of [["isn't there", "filenone", {}], ["is in the trash", "filenewt", { trashed: Date.now() }]] as const) { const p = await asking(`/notes?file=${id}`, atHome(beside, more)); for (const o of order) await come(p, o); await wait(300); assert.equal(await shown(p), "empty: templates", what); assert.deepEqual(p.errors, []); }
  });
}
test("studio: a file opened by its address opens when the account can't be read, and one that isn't there doesn't go on loading", async () => {
  for (const [id, want] of [["filenewt", /^file: Newton Principia\.pdf$/], ["filenone", /^empty: .*Try again/]] as const) { const w = atHome(false); w.local["sync:user"] = { email: "first@test.example", name: "First" }; const p = await asking(`/notes?file=${id}`, w, true); await come(p, "account"); assert.equal(await p.run("StudyHubSync.first()"), "failed"); await come(p, "files"); await wait(300); assert.match(await shown(p), want); }
});
test("studio: a project without notes comes back at its last file when the account is known before the files, and at a note that has come when the file has gone", async () => {
  for (const [more, want] of [[{}, "file: Newton Principia.pdf"], [{ trashed: Date.now() }, "note: Came later"]] as const) {
    const w = workspace(); for (const k of Object.keys(w.local)) if (/^hub-(note|deck)-/.test(k)) delete w.local[k]; Object.assign(w.files[0], more); w.local["hub-notes-ui"] = { last: { phys0001: "file:filenewt" } }; const p = await asking("/notes?project=phys0001", w), t = await tab(p);
    await t.run((n: string) => { localStorage.setItem("hub-note-nlater", n); }, JSON.stringify(note("nlater", "Came later", "<p>From the account.</p>"))); await p.until("window.APP.N.nlater", "the note came"); for (const o of ORDERS[0][1]) await come(p, o); await wait(300); assert.equal(await shown(p), want); assert.deepEqual(p.errors, []);
  }
});

/* ---------- when something is broken ---------- */
const BROKEN = 'const was = indexedDB.open.bind(indexedDB); IDBFactory.prototype.open = function (n, v) { if (n === "hub-tasks") throw new DOMException("blocked", "SecurityError"); return was(n, v); };';
test("home: a blocked store and a damaged record leave the rest, and it is said", async () => {
  const w = workspace(); w.local["hub-note-nbad"] = '{"id":"nbad","title":"Broken'; w.local["hub-deck-ndeck"] = { v: 1, pages: "nonsense" }; w.sheets[0].recs.aaaaaaaar2 = "damaged"; const p = await home(w, false, BROKEN); assert.ok(names(await found(p, "zzsticky")).includes("Ideas wall")); assert.ok(names(await found(p, "lab report")).includes("Physics board")); assert.match(await p.run(() => document.querySelector("#say")!.textContent!), /Some items are only available as previews\./); assert.ok(names(await found(p, "zzlesson")).includes("Waves lesson")); assert.deepEqual(p.errors, []);
  const s = await studio("/notes?project=phys0001", w); await here(s, "zzsticky"); assert.match(await s.run(() => document.querySelector(".fd-say")!.textContent!), /previews/);
});

/* ---------- two accounts in one browser ---------- */
if (process.env.OUTBOX) {
  const post = (p: Page, b: Any): Promise<Any> => p.run((x: Any) => fetch("/api/auth/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }).then(async (r) => ({ status: r.status, ...(await r.json()) })), b);
  /* one after another: a mail doesn't say who it is for, so the newest one has to be theirs */
  let turn: Promise<unknown> = Promise.resolve(); const signIn = (p: Page, who: string): Promise<void> => { const mine = turn.then(() => enter(p, who)); turn = mine.catch(() => 0); return mine; };
  const enter = async (p: Page, who: string) => { const email = `${who}@test.example`, password = "a long test password 42"; if ((await post(p, { do: "in", email, password })).status === 200) return; const up = await post(p, { do: "up", email, name: who, password }); assert.ok(up.id, JSON.stringify(up)); const d = process.env.OUTBOX!, L = await Promise.all((await readdir(d)).filter((f) => f.endsWith(".html")).map(async (f) => ({ f, t: (await stat(path.join(d, f))).mtimeMs }))), code = /\b(\d{6})\b/.exec((await readFile(path.join(d, L.sort((a, b) => b.t - a.t)[0].f), "utf8")).replace(/<style[^]*?<\/style>|#\d{6}/g, ""))![1]; assert.equal((await post(p, { do: "code", id: up.id, code })).status, 200); };
  /* a new account is welcomed first */
  const welcomed = async (p: Page) => { await wait(2000); await p.run(() => { document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close()); document.querySelector<HTMLInputElement>("#q")!.focus(); }); await wait(200); };
  test("accounts: signing out and in as someone else leaves nothing of the first one, in this tab and the next", async () => {
    const p = await visit("/robots.txt", null); await signIn(p, "first"); await fill(p, workspace()); await p.go(`${BASE}/projects`); await p.until(() => document.documentElement.hasAttribute("data-signed-in"), "signed in"); await welcomed(p); assert.ok((await found(p, "zzshared")).length); await p.run(() => (window as any).StudyHubSync.now());
    const t = await WHOSE.get(p)!.page(`${BASE}/notes?project=phys0001`); await t.until(() => (window as any).HubFind && (window as any).StudyHubNotes, "Studio"); await here(t, "zztaskdesc"); assert.ok((await rows(t, "dialog.fd .fd-l")).some((r) => r.name === "Lab report"));
    await newerSheet(t, "nsheet");
    assert.equal(await t.run(() => (window as any).SheetStore.local("nsheet")), null);
    await t.run(() => localStorage.setItem("sync:sheet-rev:other", "11"));
    await p.run(() => { (window as any).StudyHubSync.signOut(); }); await t.until(() => !document.documentElement.hasAttribute("data-signed-in"), "signed out in the other tab"); await wait(500); assert.ok(!(await t.run(() => document.querySelector(".fd-l")?.textContent || "")).includes("zztaskdesc "), "still shown"); assert.deepEqual(names(await here(t, "zztaskdesc")), []);
    await p.until(() => !document.documentElement.hasAttribute("data-signed-in") && (window as any).HomeFind, "signed out"); await wait(400); await p.run(() => document.querySelector<HTMLInputElement>("#q")!.focus()); for (const v of ["zzshared", "zztaskdesc", "zzdeepcell", "principia"]) assert.deepEqual(names(await found(p, v)), [], v);
    assert.deepEqual(await p.run(() => Object.keys(localStorage).filter(k => k.startsWith("sync:sheet-rev:"))), []);
    await signIn(p, "second"); await p.go(`${BASE}/projects`); await p.until(() => document.documentElement.hasAttribute("data-signed-in"), "the second one"); await welcomed(p); for (const v of ["zzshared", "zztaskdesc", "zzsticky"]) assert.deepEqual(names(await found(p, v)), [], v);
    /* Let the app initialize the new account's database after sign-out deleted it. */
    assert.equal(await t.run(() => (window as any).SheetStore.local("nsheet")), null);
    await putBook(t, "nsheet", grades(), 1);
    assert.ok(await t.run(() => (window as any).SheetStore.local("nsheet")), "a different account can use the same ID at an earlier revision");
    await p.run(() => (window as any).StudyHubSync.signOut());
  });
  test("accounts: someone signs out while tasks and cells are still being read: nothing of it is shown or kept, here or for the next one", async () => {
    const p = await visit("/robots.txt", null); await signIn(p, "fifth"); await fill(p, workspace()); await p.go(`${BASE}/projects`); await p.until(() => document.documentElement.hasAttribute("data-signed-in"), "signed in"); await welcomed(p); await p.run(() => (window as any).StudyHubSync.now()); const t = await WHOSE.get(p)!.page(`${BASE}/notes?project=phys0001`); await t.until(() => (window as any).HubFind && (window as any).StudyHubNotes, "Studio"); await wait(800); await t.run(() => document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close()));
    const go = await lag(t, "TaskStore"); await finder(t); await watch(t, SCREENS[1]); await paste(t, "dialog.fd input", "zztaskdesc"); await wait(150); assert.match(await said(t, ".fd-say"), /Searching/); await p.run(() => { (window as any).StudyHubSync.signOut(); }); await t.until(() => !document.documentElement.hasAttribute("data-signed-in"), "signed out in the other tab"); await go(); await wait(600); assert.ok(!(await ever(t)).includes("Lab report"), "shown after signing out"); assert.deepEqual(real(await rows(t, "dialog.fd .fd-l")), []); assert.equal(await t.run(() => document.querySelectorAll(".fd-l mark").length), 0); for (const v of ["zztaskdesc", "zzsticky", "zzplaincell"]) assert.deepEqual(names(await here(t, v)), [], v);
  });
  test("accounts: someone else writes in a shared spreadsheet: the server keeps nothing hidden in its note, and it is never in their own search, shared or taken back", async () => {
    const call = (p: Page, url: string, b?: Any): Promise<Any> => p.run((u: string, x: Any) => fetch(u, x ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) } : {}).then(async (r) => ({ status: r.status, ...(await r.json().catch(() => ({}))) })), url, b), person = async (who: string, w: Fixture | null) => { const p = await visit("/robots.txt", null); await signIn(p, who); if (w) await fill(p, w); await p.go(`${BASE}/projects`); await p.until(() => document.documentElement.hasAttribute("data-signed-in") && (window as any).HomeFind, "signed in"); await welcomed(p); return p; };
    const w = workspace(); w.local["hub-note-nsheet"] = { ...(w.local["hub-note-nsheet"] as Any), html: oldPreview(grades()) }; const one = await person("sixth", w), two = await person("seventh", null); await one.run(() => (window as any).StudyHubSync.now()); assert.equal((await call(one, "/api/sheets?id=nsheet", { c: "", rev: 0, recs: grades() })).status, 200);
    const s = await call(one, "/api/share/people", { item: "nsheet", kind: "note", do: "invite", emails: ["seventh@test.example"], edit: true }); assert.ok(s.id, JSON.stringify(s)); assert.ok((await call(two, "/api/share/people?mine")).shared.some((x: Any) => x.id === s.id)); assert.equal((await call(two, `/api/sheets?share=${s.id}`, { c: "", rev: 1, recs: { aaaaaaaar20: { k: "row", f: { v1: "zzcollab" }, s: { v1: Date.now() } } } })).status, 200);
    const html = () => one.run(async () => { await (window as any).StudyHubSync.now(); return JSON.parse(localStorage.getItem("hub-note-nsheet")!).html as string; }); let h = ""; for (let i = 0; i < 40 && !h.includes("zzcollab"); i++) { await wait(250); h = await html(); } assert.ok(h.includes("zzcollab") && h.includes("zzplaincell"), h.slice(0, 200)); for (const v of UNSEEN) assert.ok(!h.includes(v), v);
    const never = async (V: string[]) => { for (const v of V) assert.ok(!names(await found(two, v)).includes("Grade book"), v); }; /* a new account has notes to start with */ await never(["grade book", "zzplaincell", "zzcollab"]); await call(one, "/api/share/people", { item: "nsheet", kind: "note", do: "role", email: "seventh@test.example", edit: null }); assert.notEqual((await call(two, `/api/sheets?share=${s.id}`)).status, 200); await back(two); await never(["grade book", "zzplaincell"]);
  });
  test("accounts: someone signs out while the AI's passages are being looked for: nothing is sent, the answer goes, and no name of a file stays", async () => {
    const p = await visit("/robots.txt", null); await signIn(p, "eighth"); await fill(p, marks()); await p.go(`${BASE}/projects`); await p.until(() => document.documentElement.hasAttribute("data-signed-in"), "signed in"); await welcomed(p); await p.run(() => (window as any).StudyHubSync.now()); const t = await WHOSE.get(p)!.page(`${BASE}/notes?project=phys0001`), s = SCREENS[1]; await t.until(() => (window as any).HubFind && (window as any).StudyHubNotes, "Studio"); await wait(800); await t.run(() => document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close())); const sent = await stub(t); await finder(t);
    for (const v of ["lecture.webm", "principia.pdf"]) assert.equal(names(await got(t, s, v)).length, 1, v); assert.ok((await askAi(t, s, sent, "zzopen grades")).some((x) => /zzopen cell/.test(x.text))); const b = await holdBook(t, "grades"); await askOnly(t, s, "Grades"); await b.waits(); const n = sent.length; await p.run(() => { (window as any).StudyHubSync.signOut(); }); await t.until(() => !document.documentElement.hasAttribute("data-signed-in"), "signed out in the other tab"); await b.go(); await wait(600); assert.equal(sent.length, n); assert.ok(await t.run((a: string) => { const e = document.querySelector<HTMLElement>(a); return !e || (e.hidden && !e.querySelector(".aa-a")); }, answers(s)), "the answer is gone"); for (const v of ["lecture.webm", "principia.pdf", "zzopen"]) assert.deepEqual(names(await got(t, s, v)), [], v); const m = sent.length; await askAi(t, s, sent, "zzopen grades"); assert.equal(sent.length, m);
  });
  test("accounts: v15-review after a real row hide and reload", async () => {
    const s = SCREENS[1], p = await visit("/robots.txt", null), other = await visit("/robots.txt", null);
    const user = "revisions" + Date.now().toString(36);
    await signIn(p, user);
    await signIn(other, user);
    const write = (recs: Any, rev: number) => other.run(async (recs: Any, rev: number) => {
      const r = await fetch("/api/sheets?id=grades", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ c: "secondDevice", rev, recs }) });
      if (!r.ok) throw Error("write failed " + r.status);
      return (await r.json()).rev;
    }, recs, rev);
    const w = pair(), b = w.sheets.find(x => x.id === "grades")!;
    b.rev = await write(b.recs, 0);
    assert.ok(b.rev > 0);
    await fill(p, w);
    const go = async () => {
      await p.go(BASE + "/notes?project=phys0001");
      await p.until(() => (window as any).HubFind && document.documentElement.hasAttribute("data-signed-in"), "signed in");
      await wait(1500);
      await p.run(() => { document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach(d => d.close()); });
      await finder(p);
    };
    await go();
    assert.ok(names(await got(p, s, "zzopen")).includes("Grades"), "visible at first");
    await p.run(() => addEventListener("hub-sheet-revision", e => { (window as any).NOTICED = (e as CustomEvent).detail; }));
    const latest = await write({ aaaaaaaar3: rec("row", { hide: 1 }, Date.now()) }, b.rev);
    assert.ok(latest > b.rev);
    const hide = await other.run(async () => (await (await fetch("/api/sheets?id=grades")).json()).recs.aaaaaaaar3.f.hide);
    assert.equal(hide, 1);
    await p.until('window.NOTICED === "grades"', "Studio received a live revision");
    await until(p, s, [], "hidden after notification");
    await go();
    const sent = await stub(p), matches = names(await got(p, s, "zzopen"));
    const sources = JSON.stringify(await askAi(p, s, sent, TWO));
    assert.ok(sources.includes("zzsafe"));
    assert.deepEqual({matches, hiddenInAi: sources.includes("zzopen cell")}, {matches: [], hiddenInAi: false});
  });
  test("accounts: a single reconnect syncs both offline tabs and clears their saved queue", async () => {
    const { p, t } = await twoOfflineBooks();
    await t.run(() => { (window as any).REVIEW_BOOK.set("aaaaaaaar4", "row", { v1: "zzfromclosedtab" }); });
    await savedGradeChange(p, v => v.recs.aaaaaaaar4.f.v1 === "zzfromclosedtab");
    await t.close();
    await p.offline(false);
    const session = await tab(p);
    await signIn(session, "offlinebooks");
    const book = await p.run(async () => {
      const b = (window as any).REVIEW_BOOK;
      b.online = true;
      await b.pull();
      return (await fetch("/api/sheets?id=grades")).json();
    });
    assert.equal(book.recs.aaaaaaaar3.f.hide, 1);
    assert.equal(book.recs.aaaaaaaar4.f.v1, "zzfromclosedtab");
    await savedGradeChange(p, v => v.rev === book.rev && !Object.keys(v.pend).length);
  });
  test("accounts: a full download recovers a missing book with its pending edit and hidden row", async () => {
    const { p, t, hid } = await oldOpen();
    await putBook(t, "grades", null);
    await p.run(async () => {
      const b = (window as any).OPEN;
      b.set("aaaaaaaar4", "row", { v1: "zzrecovered" });
      await b.close();
    });
    await savedGradeChange(p, v => v?.incomplete && v.pend.aaaaaaaar4?.f.v1 === "zzrecovered");
    await signIn(t, "recovery");
    const status = await t.run(async (recs: Any) => (await fetch("/api/sheets?id=grades", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recs, rev: 0 })
    })).status, hid());
    assert.equal(status, 200);
    await p.go(BASE + "/notes?project=phys0001");
    await p.until(() => (window as any).SheetStore && document.documentElement.hasAttribute("data-signed-in"), "signed in");
    await p.run(async () => { await (window as any).SheetStore.open({ id: "grades" }); });
    await savedGradeChange(p, v => !v.incomplete && !Object.keys(v.pend).length);
    const recovered = await p.run(async () => {
      const store = (window as any).SheetStore, local = await store.local("grades");
      const remote = await (await fetch("/api/sheets?id=grades")).json();
      return [local, remote.recs].map(r => [r.aaaaaaaar3.f.hide, r.aaaaaaaar4.f.v1]);
    });
    assert.deepEqual(recovered, [[1, "zzrecovered"], [1, "zzrecovered"]]);
  });
  test("accounts: what is taken away in one browser goes from the search in the other", async () => {
    const mark = `zzgone${Date.now().toString(36)}`, w: Fixture = { local: { "hub-news": '"9999"', "hub-notes-folders": workspace().local["hub-notes-folders"], [`hub-note-${mark}`]: note(mark, "Taken away", `<p>${mark} words</p>`) }, tasks: [], sheets: [], lessons: [], files: [] };
    const one = await visit("/robots.txt", null), two = await visit("/robots.txt", null); await signIn(one, "third"); await signIn(two, "third"); await fill(one, w); await one.go(`${BASE}/projects`); await one.until(() => document.documentElement.hasAttribute("data-signed-in"), "signed in"); await wait(1500); await one.run(() => (window as any).StudyHubSync.now());
    await two.go(`${BASE}/notes?project=phys0001`); await two.until((k: string) => localStorage.getItem(`hub-note-${k}`) && (window as any).HubFind, "it came here too", mark); await two.go(`${BASE}/notes?project=phys0001`); await two.until(() => (window as any).HubFind && document.querySelector('#tree-head [data-th="more"]'), "Studio"); await wait(1800); await two.run(() => document.querySelectorAll<HTMLDialogElement>("dialog[open]").forEach((d) => d.close())); assert.deepEqual(names(await here(two, mark)), ["Taken away"]);
    await one.run((k: string) => { localStorage.removeItem(`hub-note-${k}`); return (window as any).StudyHubSync.now(); }, mark); await two.run(() => (window as any).StudyHubSync.now()); await wait(300); assert.deepEqual(names((await settle(two, () => rows(two, "dialog.fd .fd-l"))).filter((r) => !/^New note/.test(r.name))), []);
  });
} else console.log("– without OUTBOX the tests with two accounts are left out");

/* ---------- lists of files that are slow: what was read before a change never comes up, however long the next one takes, and the page doesn't wait for it ---------- */
/* Every list is read at once and only handed over when the test says so: LISTS has them, each with go(). With OPENED they come by themselves */
const slow = `${late(0)} { const d = Object.getOwnPropertyDescriptor(window, "HubFiles"); window.LISTS = []; Object.defineProperty(window, "HubFiles", { configurable: true, set(v) { const was = v.all; v.all = () => { const r = was.call(v), L = { done: false }; r.then(() => { L.done = true; }, () => {}); L.came = window.OPENED ? r : new Promise((ok) => { L.go = () => ok(r); }); window.LISTS.push(L); return L.came; }; d.set(v); } }); }`;
const letGo = (p: Page) => p.run(() => { const w = window as any; w.OPENED = true; w.LISTS.forEach((l: any) => l.go && l.go()); }), lists = (p: Page) => p.run(() => (window as any).LISTS.length as number), wasRead = (p: Page, n: number) => p.until((i: number) => (window as any).LISTS[i - 1]?.done, `list ${n} was read`, n);
/** Five files, each in two notes: what its name was, what is done to it, and what it is then. */
const FIVE: [string, string, Any, (Any | null)[], string][] = [["fliren", "zzheldrename", {}, [{ name: "zznowrenamed.webm" }], "zznowrenamed"], ["flithr", "zzheldthrice", {}, [1, 2, 3].map((i) => ({ name: `zznowthrice${i}.webm` })), "zznowthrice3"], ["flitra", "zzheldtrash", {}, [{ trashed: Date.now() }], ""], ["flibac", "zzheldback", { trashed: Date.now() }, [{ trashed: 0, name: "zznowback.webm" }], "zznowback"], ["flidel", "zzhelddelete", {}, [null], ""]];
const five = (): Fixture => { const w = workspace(); for (const [id, name, more] of FIVE) { for (const x of ["A", "B"]) w.local[`hub-note-n${id}${x}`] = note(`n${id}${x}`, `Held ${id} ${x}`, `<p>Minutes of it.</p>${emb("file", id)}`); w.files.push({ ...w.files[1], id, name: `${name}.webm`, note: `n${id}A`, ...more }); } return w; }, two = (id: string) => [`Held ${id} A`, `Held ${id} B`];
for (const s of SCREENS) test(`${s.name}: files that change while two lists of them are late: no name from before is found for a moment, the page goes on, and what is so now comes by itself`, async () => {
  const p = await s.open(five(), false, slow), t = await files(p); await wasRead(p, 1); for (const [id, , , steps] of FIVE) for (const m of steps) await refile(t, id, m); await wasRead(p, 2); await p.until("window.HEARD", "it was told"); await words(p, s.q, "zzheld"); await settle(p, () => rows(p, s.list)); await watch(p, s); await wait(1200);
  await p.run("LISTS[0].go()"); await wait(400); assert.ok(!/Held/.test(await ever(p)), `an old name was found: ${(await ever(p)).slice(0, 200)}`); for (const [id, name] of FIVE) { assert.deepEqual(names(await got(p, s, name)), [], name); assert.ok(!(await nameOf(p, id) || "").includes(name), name); } assert.ok(names(await got(p, s, "zzshared")).includes("Shared word"), "the rest is found meanwhile"); assert.ok(!(await reads(p)), "and nothing goes on searching"); if (s.name === "studio") assert.ok(await p.run(() => document.querySelectorAll("#tree .tr-note").length), "the list on the left is there");
  await words(p, s.q, "zznow"); await settle(p, () => rows(p, s.list)); await wait(1500); await letGo(p); const all = FIVE.filter((x) => x[4]).flatMap((x) => two(x[0])).sort(); await sorted(p, s, all, "nobody typed for it"); assert.ok(!/zzheld|zznowthrice[12]/.test(await ever(p)), "only what is so now"); for (const again of [1, 2]) for (const [id, name, , , now] of FIVE) { assert.deepEqual(names(await got(p, s, name)), [], `${name}, ${again}`); if (now) assert.deepEqual(names(await got(p, s, now)).sort(), two(id), `${now}, ${again}`); assert.equal(await nameOf(p, id), now ? `${now}.webm` : null); }
  assert.ok((await lists(p)) <= 5, `${await lists(p)} looks`); assert.ok(!p.asked.some((u) => /my-files\?id=/.test(u)), "no file is opened for it"); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a file that another tab renamed isn't found by its old name any more while the new list is late, and nothing else is missing`, async () => {
  const p = await s.open(film(), false, `${slow} window.OPENED = true;`), t = await files(p); await got(p, s, "zzoriginal"); await sorted(p, s, BOTH, "at first"); assert.ok((await got(p, s, "principia")).some((r) => /^Newton Principia/.test(r.name))); await got(p, s, "minutes of it"); await p.run("window.OPENED = false"); const was = await lists(p); await refile(t, REC.f, { name: "zzrenamed.webm" }); await refile(t, "filenewt", { name: "zzopticks.pdf" }); await wasRead(p, was + 1); await wait(1200);
  assert.deepEqual(names(await got(p, s, "zzoriginal")), []); assert.ok(!(await got(p, s, "principia")).some((r) => /^Newton Principia/.test(r.name)), "nor has it a row of its own"); assert.deepEqual(names(await got(p, s, "minutes of it")).sort(), BOTH); assert.ok((await got(p, s, "zzshared")).length); await words(p, s.q, "zzrenamed"); await settle(p, () => rows(p, s.list)); await letGo(p); await sorted(p, s, BOTH, "the new name"); assert.ok(names(await got(p, s, "zzopticks")).includes("zzopticks.pdf")); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: someone else signs in and their list of files is late: nothing of the first one is found, however long it takes`, async () => {
  const w = film(); w.local["sync:was"] = "first@test.example"; w.files.at(-1)!.own = "first@test.example"; const p = await s.open(w, false, `${slow} window.OPENED = true;`), t = await tab(p); await got(p, s, "zzoriginal"); await sorted(p, s, BOTH, "it is theirs"); await p.run("window.OPENED = false"); const was = await lists(p);
  await t.run(() => { localStorage.setItem("sync:was", "other@test.example"); localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" })); }); await wasRead(p, was + 1); await wait(1300); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); await wait(1000); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); await letGo(p); await wait(300); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); assert.equal(await nameOf(p, REC.f), null); assert.ok(names(await got(p, s, "minutes of it")).length);
});
for (const s of SCREENS) test(`${s.name}: a file that gets new names all the time: the page is there and finds the rest, looks them up now and then, and never goes back to an older one`, async () => {
  const p = await s.open(film(), false, slow), t = await files(p); await wasRead(p, 1); await p.run((l: string) => { const w = window as any, e = document.querySelector(l)!; w.NUMS = []; new MutationObserver(() => { for (const m of e.textContent!.matchAll(/zzmoving (\d+)\.webm/g)) w.NUMS.push(+m[1]); }).observe(e, { childList: true, subtree: true, characterData: true }); }, s.list);
  await t.run((f: string) => { const w = window as any; w.N1 = 0; w.ON = true; (async () => { while (w.ON) { await w.HubFiles.meta(f, { name: `zzmoving ${++w.N1}.webm` }); await new Promise((ok) => setTimeout(ok, 12)); } w.OVER = true; })(); }, REC.f); await wait(1200); const from = Date.now(); assert.ok(names(await got(p, s, "zzshared")).includes("Shared word")); assert.ok(Date.now() - from < 2500, "the search waits for it"); assert.deepEqual(names(await got(p, s, "zzoriginal")), []); const was = await lists(p); await letGo(p); await words(p, s.q, "zzmoving"); await wait(1500); assert.deepEqual(await p.run(() => [...document.querySelectorAll(".sk, [aria-busy=true]")].filter((e) => e.getClientRects().length).length), 0, "nothing goes on loading"); const many1 = (await lists(p)) - was;
  await t.run(() => { (window as any).ON = false; }); await t.until("window.OVER", "it is quiet"); const end = await t.run(() => (window as any).N1 as number); assert.ok(end > 40, `${end} names`); assert.ok(many1 <= 30, `${many1} looks in two seconds`); await p.until((l: string, n: number) => document.querySelector(l)!.textContent!.includes(`zzmoving ${n}.webm`), "the last name", s.list, end); await sorted(p, s, BOTH, "by the last one"); const N1 = await p.run(() => (window as any).NUMS as number[]); assert.deepEqual(N1, [...N1].sort((a, b) => a - b), "never back"); const at = await lists(p); await wait(700); assert.equal(await lists(p), at, "and then it is quiet"); assert.deepEqual(p.errors, []);
});
test("studio: a file opened by its address while the files are late: the page is there, it opens once they have come, and not over a note that was opened meanwhile", async () => {
  for (const other of [false, true]) { const p = await visit("/notes?file=filenewt", atHome(true), false, slow); await wasRead(p, 1); await p.until(() => (window as any).StudyHubNotes, "Studio"); await wait(1300); assert.match(await shown(p), /^empty: /); assert.ok(await p.run(() => document.querySelectorAll("#tree .tr-note").length), "the notes are there"); if (other) await p.run(() => (window as any).StudyHubNotes.open("nhome")); await wait(300); await letGo(p); await p.until("window.APP.filesReady", "the files have come"); await wait(300); assert.equal(await shown(p), other ? "note: Groceries" : "file: Newton Principia.pdf"); assert.deepEqual(p.errors, []); }
});
test("studio: a file in a note and one in the split view while the files are late: neither goes on loading, neither is lost, and both are shown once they have come", async () => {
  const w = film(); w.local["hub-notes-ui"] = { split: true, panes: [{ k: "pone", t: "file", id: "filenewt" }, { k: "ptwo", t: "note", id: "nbody" }] }; const p = await visit("/notes?note=nvid", w, false, slow); await wasRead(p, 1); await p.until("window.APP && APP.cur && APP.cur.id === 'nvid'", "the note is open"); const body = () => p.run(() => document.querySelector(".ed .emb")!.textContent!), pane = () => p.run(() => [...document.querySelectorAll("#split .sp-card")].map((e) => e.getAttribute("data-sig")));
  await p.until(() => document.querySelector("#split"), "the split view is there without them"); assert.deepEqual(await p.run(() => JSON.parse(localStorage.getItem("hub-notes-ui")!).panes.map((x: any) => x.t)), ["file", "note"], "what is in it is kept"); await p.until(() => /isn\u2019t here yet/.test(document.querySelector(".ed .emb")!.textContent!), "it says so and doesn't go on loading"); await letGo(p); await p.until("window.APP.filesReady", "the files have come"); await p.until(() => /zzoriginal/.test(document.querySelector(".ed .emb")!.textContent!) && !/isn\u2019t here yet/.test(document.querySelector(".ed .emb .emb-body")!.textContent!), "the file in the note"); assert.match(await body(), /zzoriginal\.webm/); await p.until(() => document.querySelector('#split .sp-card[data-sig="file:filenewt"]'), "the file in the split view"); assert.deepEqual(await pane(), ["file:filenewt", "note:nbody"]); assert.deepEqual(p.errors, []);
});

/* ---------- six failures of V1.3 that a review found. Run alone with: review-extra ---------- */
for (const s of SCREENS) test("review-extra " + s.name + " a later answer can repeat a value from earlier history", async () => {
  const w = pair(), secret = "zzprivate493";
  w.sheets.find(x=>x.id==="grades")!.recs.aaaaaaaar3.f.v2 = secret;
  w.local["hub-note-nformat"] = note("nformat","Formatting report","<p>zzformat zzbrief zzreport zzformatting zzstyle</p>");
  const p = await s.open(w), t = await tab(p);
  // The stub repeats the value it learned from the first answer. Only use fake data.
  const sent = await p.stub("/api/ask-all", ANSWER.replace("made-up answer","made-up answer "+secret));
  const follow = async (v:string) => {
    const n = sent.length;
    await paste(p,s.q,v);
    if (s.name === "home") await p.press("Enter");
    else await p.run((b:string)=>document.querySelector<HTMLElement>(b)!.click(),asks(s));
    for(let i=0;i<200 && sent.length===n;i++) await wait(50);
    assert.equal(sent.length,n+1);
    await answered(p,s);
    await p.until((a:string)=>!document.querySelector(a+" .aa-a.wait"),"answer settled",answers(s));
    return JSON.parse(sent[n]);
  };
  const first=await askAi(p,s,sent,"zzopen");
  assert.ok(JSON.stringify(first).includes(secret));
  const second=await follow("Repeat that using zzformat zzbrief zzreport zzformatting zzstyle");
  assert.ok(JSON.stringify(second.history).includes(secret));
  assert.ok(!JSON.stringify(second.sources).includes(secret));
  await inBook(t,"grades","aaaaaaaar3",HIDE);
  const third=await follow("zzsafe");
  assert.ok(JSON.stringify(third.sources).includes("zzsafe"));
  assert.ok(!JSON.stringify(third.sources).includes(secret));
  assert.ok(!third.history.some((x:Any)=>x.q==="zzopen"),"the original answer is already gone");
  assert.ok(!JSON.stringify(third.history).includes(secret),"hidden cell repeated by a subsequent answer reached history");
});
for (const s of SCREENS) test("review-extra "+s.name+" delayed initial and replacement file lists", async () => {
  const p = await s.open(film(),false,late());
  await p.until("window.SNAP","initial list ready but held");
  const t=await files(p);
  await p.run(()=>{
    const w=window as any, old=w.HubFiles.all, hold=new Promise<void>(ok=>w.releaseSecond=ok);
    w.HubFiles.all=()=>old().then(async (x:any)=>{w.heldSecond=true; await hold;return x});
  });
  await got(p,s,"zzoriginal");
  await refile(t,REC.f,{name:"zzrenamed.webm"});
  await p.until("window.heldSecond","the new snapshot is delayed too");
  await wait(1100);
  await p.run("READY()");
  await wait(400);
  const old=names(await got(p,s,"zzoriginal"));
  await p.run("releaseSecond()");
  await sorted(p,s,[],"stale results removed");
  assert.deepEqual(names(await got(p,s,"zzrenamed")).sort(),BOTH);
  assert.deepEqual(old,[],"an obsolete file list was displayed after its invalidation");
});
for (const fault of ["unavailable", "missing"]) test("review-extra Studio cannot verify the open workbook when the saved copy is "+fault,async()=>{
  const s=SCREENS[1],p=await s.open(pair()),sent=await stub(p),t=await tab(p);
  await p.run(async()=>{const w=window as any;await w.SheetStore.core();w.openReviewBook=await w.SheetStore.open({id:"grades"})});
  const before=await askAi(p,s,sent,TWO);
  assert.ok(JSON.stringify(before).includes("zzopen cell"));
  const R=pair().sheets.find(x=>x.id==="grades")!.recs;
  R.aaaaaaaar3.f.hide=1; R.aaaaaaaar3.s.hide=Date.now();
  await putBook(t,"grades",R);
  const valid=await askAi(p,s,sent,TWO);
  none(valid,["zzopen cell"],"control: healthy database");
  if(fault==="missing") await putBook(t,"grades",null);
  else await p.run(()=>{
    const original=IDBDatabase.prototype.transaction;
    IDBDatabase.prototype.transaction=function(...args:any[]){
      if(this.name==="hub-sheets" && args[0]==="books" && args[1]==="readonly") throw new DOMException("unavailable","InvalidStateError");
      return original.apply(this,args as any);
    };
  });
  const after=await askAi(p,s,sent,TWO);
  assert.ok(JSON.stringify(after).includes("zzsafe"));
  none(after,["zzopen cell"],"failed validation used the old open copy");
});
/* ---------- a spreadsheet that is open here, in an older state than the saved one: it is never what the AI gets ---------- */
/** Studio with Grades open as it was before another tab hid a row of it, and that hidden row saved. */
const oldOpen = async (w = pair()) => { const s = SCREENS[1], p = await s.open(w), sent = await stub(p), t = await tab(p), R = pair().sheets.find((x) => x.id === "grades")!.recs as Any, hid = () => { const H = structuredClone(R); H.aaaaaaaar3.f.hide = 1; H.aaaaaaaar3.s.hide = Date.now(); return H; }; await p.run(async () => { const w1 = window as any; await w1.SheetStore.core(); w1.OPEN = await w1.SheetStore.open({ id: "grades" }); }); assert.ok(JSON.stringify(await askAi(p, s, sent, TWO)).includes("zzopen cell"), "it is sent while it can be seen"); await putBook(t, "grades", hid()); return { s, p, sent, t, R, hid }; };
const breakGet = (p: Page, id: string) => p.run((i: string) => { const w = window as any, get = IDBObjectStore.prototype.get; w.MEND = () => { IDBObjectStore.prototype.get = get; }; IDBObjectStore.prototype.get = function (k: any) { const r = get.call(this, k); if (this.name !== "books" || k !== i) return r; const no: any = { result: undefined, error: new DOMException("disk", "UnknownError") }; r.onsuccess = () => no.onerror?.({ preventDefault() {}, target: no }); return no; }; }, id);
test("studio: whatever becomes of the saved copy, a spreadsheet that is open here in an older state isn't sent, the rest is, and it is again once it can be told", async () => {
  const { s, p, sent, t, hid } = await oldOpen(), safe = async (what: string, alone = false) => { const L = await askAi(p, s, sent, TWO); none(L, ["zzopen cell", HID], what); for (const v of ["zzsafe", "zzslow cell"]) assert.equal(JSON.stringify(L).includes(v), v === "zzsafe" || !alone, `${what}: ${v}`); return L; }; assert.ok(JSON.stringify(await safe("the row is hidden")).includes("zzstays near"), "the rest of the book");
  for (const [what, go, mend] of [
    ["the saved one has gone", () => putBook(t, "grades", null), null], ["it was deleted in a tab of the app", async () => { const q = await WHOSE.get(p)!.page(`${BASE}/projects`); await q.run(async () => { await new Promise((ok, no) => { const e = document.createElement("script"); e.src = "/features/sheet/sheet-store.js"; e.onload = ok; e.onerror = no; document.head.append(e); }); (window as any).SheetStore.drop("grades"); }); await wait(200); await q.close(); }, null],
    ["it can't be read", () => breakGet(p, "grades"), () => p.run(() => (window as any).MEND())], ["it is damaged", () => putBook(t, "grades", { ...hid(), aaaaaaaar3: "damaged" }), null], ["it is empty", () => putBook(t, "grades", {}), null],
    ["the transaction fails", () => p.run(() => { const w = window as any, was = IDBDatabase.prototype.transaction; w.MEND = () => { IDBDatabase.prototype.transaction = was; }; IDBDatabase.prototype.transaction = function (...a: any[]) { const x = was.apply(this, a as any); if (this.name === "hub-sheets") setTimeout(() => { try { x.abort(); } catch { /* it has ended */ } }); if (this.name === "hub-sheets" && a[1] !== "readwrite") x.abort(); return x; }; }), () => p.run(() => (window as any).MEND())],
  ] as [string, () => Promise<unknown>, (() => Promise<unknown>) | null][]) { await go(); const L = await safe(what, what === "the transaction fails" /* then no spreadsheet can be told of */); assert.ok(!titles(L).includes("Grades"), `${what}: ${titles(L)}`); if (mend) await mend(); await putBook(t, "grades", hid()); assert.ok(JSON.stringify(await safe(`${what}, and is back`)).includes("zzstays near"), `${what}: what can be seen is back`); }
  await inBook(t, "grades", "aaaaaaaar3", { hide: 0 }); await t.run(() => new Promise<void>((ok) => { const o = indexedDB.open("hub-sheets", 1); o.onsuccess = () => { const x = o.result.transaction("books", "readwrite"), B1 = x.objectStore("books"), g = B1.get("grades"); g.onsuccess = () => { g.result.recs.aaaaaaaar3.s.hide = Date.now(); B1.put(g.result); }; x.oncomplete = () => { o.result.close(); ok(); }; }; })); assert.ok(JSON.stringify(await askAi(p, s, sent, TWO)).includes("zzopen cell"), "the row is shown again"); assert.deepEqual(p.errors, []);
});
test("studio: a spreadsheet that is open here while the account has a newer one isn't sent until that is here", async () => {
  const { s, p, sent, t, R } = await oldOpen(); await putBook(t, "grades", R); assert.ok(JSON.stringify(await askAi(p, s, sent, TWO)).includes("zzopen cell")); await p.run(() => (window as any).SheetStore.heard({ id: "grades", rev: 7, by: "another device" }, "me")); const L = await askAi(p, s, sent, TWO); none(L, ["zzopen cell", "zzstays near", HID], "a newer one is known"); assert.ok(JSON.stringify(L).includes("zzsafe")); const H = structuredClone(R); H.aaaaaaaar3.f.hide = 1; H.aaaaaaaar3.s.hide = Date.now(); await putBook(t, "grades", H, 7); const M = await askAi(p, s, sent, TWO); none(M, ["zzopen cell"], "it is here"); assert.ok(JSON.stringify(M).includes("zzstays near"));
});
test("studio: what was written in an open spreadsheet a moment ago is sent, next to what another tab hid, and stays hidden when that is saved", async () => {
  const { s, p, sent, t } = await oldOpen(); await p.run(() => { const w = window as any; w.OPEN.set("aaaaaaaar4", "row", { v1: "zzwritten near zzslow" }); }); let L = await askAi(p, s, sent, TWO); none(L, ["zzopen cell", "zzstays near"], "not saved yet, or just now"); assert.ok(JSON.stringify(L).includes("zzwritten near"), "what was written"); await p.until("!window.OPEN.busy()", "it is saved"); L = await askAi(p, s, sent, TWO); none(L, ["zzopen cell"], "the older page has saved"); assert.ok(JSON.stringify(L).includes("zzwritten near"));
  assert.equal(await t.run(() => new Promise((ok) => { const o = indexedDB.open("hub-sheets", 1); o.onsuccess = () => { const g = o.result.transaction("books").objectStore("books").get("grades"); g.onsuccess = () => { ok(g.result.recs.aaaaaaaar3.f.hide); o.result.close(); }; }; })), 1, "what the other tab hid is still hidden where it is saved"); assert.deepEqual(p.errors, []);
});
test("studio: a spreadsheet that was made a moment ago and isn't saved yet is sent as it is here", async () => {
  const w = pair(); w.local["hub-note-nnew"] = note("nnew", "New one", "", { kind: "sheet", updated: Date.now() - 3e7 }); const s = SCREENS[1], p = await s.open(w), sent = await stub(p); await p.run(async () => { const w1 = window as any; await w1.SheetStore.core(); const put = IDBObjectStore.prototype.put; IDBObjectStore.prototype.put = function (...a: any[]) { if (this.name === "books") throw new DOMException("full", "QuotaExceededError"); return put.apply(this, a as any); }; w1.OPEN = await w1.SheetStore.open({ id: "nnew" }, { aaaaaaaa: { k: "sheet", f: { n: "First", pos: 1, rows: 9, cols: 9, x: 0 }, s: { n: 1 } }, aaaaaaaar1: { k: "row", f: { v1: "zzbrandnew cell" }, s: { v1: 1 } }, aaaaaaaar2: { k: "row", f: { v1: "zzneverseen", hide: 1 }, s: { v1: 1, hide: 1 } } }); });
  const L = await askAi(p, s, sent, "zzbrandnew zzsafe"); assert.ok(JSON.stringify(L).includes("zzbrandnew cell"), JSON.stringify(titles(L))); none(L, ["zzneverseen"], "hidden in it"); await p.run(() => { (window as any).OPEN.rev = 2; }); none(await askAi(p, s, sent, "zzbrandnew zzsafe"), ["zzbrandnew"], "the account has it too, and nothing is saved here");
});
for (const how of ["someone else signs in", "another project opens"]) test(`studio: ${how} while the last look at the spreadsheets is taken: nothing is sent`, async () => {
  const { s, p, sent, t } = await oldOpen(), b = await looks(p, sent); await b.arm(0); await askTwo(p, s); await answered(p, s); const last = await b.count(), n = sent.length; assert.ok(last >= 2); await b.arm(last); await askTwo(p, s); assert.ok(await b.there()); if (how === "another project opens") await p.run(() => (window as any).APP.openProject("hist0001")); else { await t.run(() => localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" }))); await p.until((a: string) => { const e = document.querySelector<HTMLElement>(a); return !e || e.hidden; }, "the question is gone", answers(s)); } await b.go(); await wait(500); assert.equal(sent.length, n, "it was sent");
});

/* ---------- what an answer says can come from an answer before it: it goes along with the next question only while all of that can still be seen ---------- */
const TOLD = "zzprivate493", CHAT = ["zzformat zzbrief", "zzmanual zzguide", "zzletter zzstamp", "zzgarden zzfence", "zzwinter zzcoat"];
/** One of every kind of thing with the same private words in it, and five notes that have nothing to do with them. Each thing is found by a word of its own. */
const private1 = (): Fixture => {
  const w = pair(), sheet = (id: string, title: string, recs: Any) => { w.local[`hub-note-${id}`] = note(id, title, "", { kind: "sheet", updated: Date.now() - 2e7 }); w.sheets.push({ id, recs: { aaaaaaaa: rec("sheet", { n: "One", pos: 1, rows: 99, cols: 9 }), ...recs }, rev: 0, pend: {}, t: 1 }); }, deck = (id: string, title: string, items: Any[], more: Any[] = []) => { w.local[`hub-note-${id}`] = note(id, title, "", { kind: "deck", updated: Date.now() - 2e7 }); w.local[`hub-deck-${id}`] = { v: 1, pages: [{ id: "pvone", doc: { v: 1, items: [box("ttl", { text: `${title} first page`, w: 900 })] } }, { id: "pvtwo", doc: { v: 1, items } }, ...more] }; };
  sheet("srow", "zzqrow", { aaaaaaaar1: rec("row", { v1: "Code" }), aaaaaaaar2: rec("row", { v1: TOLD }) }); sheet("scol", "zzqcol", { aaaaaaaar1: rec("row", { v1: "Code", v2: TOLD }) }); sheet("sgone", "zzqgone", { aaaaaaaar1: rec("row", { v1: TOLD }) }); sheet("sfail", "zzqfail", { aaaaaaaar1: rec("row", { v1: TOLD }) }); sheet("stwin", "zzqtwin", { aaaaaaaar1: rec("row", { v1: "95", v2: TOLD }), aaaaaaaar2: rec("row", { v1: "95", v2: TOLD }) }); sheet("sedit", "zzqedit", { aaaaaaaar1: rec("row", { v1: TOLD }) });
  deck("dpage", "zzqpage", [box("a", { text: TOLD, w: 900 })]); deck("dbox", "zzqbox", [box("a", { text: TOLD, w: 900, y: 300 })]); deck("dtwin", "zzqsame", [box("a", { text: TOLD, w: 900 }), box("b", { text: TOLD, w: 900, y: 300 })]);
  for (const [id, title] of [["pedit", "zzqnote"], ["ptwin", "zzqpair"], ["ptrash", "zzqtrash"], ["pgone", "zzqdelete"], ["pmove", "zzqmove"], ["pname", "zzqname"]]) w.local[`hub-note-${id}`] = note(id, title, `<p>Before it.</p><p>${TOLD}</p>${id === "ptwin" ? `<p>Between.</p><p>${TOLD}</p>` : ""}<p>After it.</p>`);
  for (const [id, title] of [["lsame", "zzqlesson"], ["ltrash", "zzqcourse"]]) { w.local[`hub-note-${id}`] = note(id, title, `<p>${title}</p>`, { kind: "lesson" }); w.lessons.push({ id, lesson: { format: "spacebar-lesson", v: 1, title, course: "", label: "", intro: [], chapters: [{ id: "c1", num: "Chapter 1", title: "Only", blocks: [{ type: "section", id: "b2", anchor: "part", title: "Part", blocks: [{ type: "paragraph", id: "b3", text: `${title} says ${TOLD}.` }] }] }], quiz: {} }, rev: 0, t: 1 }); }
  CHAT.forEach((v, i) => { w.local[`hub-note-chat${i}`] = note(`chat${i}`, `About ${v.split(" ")[0]}`, `<p>${v}, and nothing else.</p>`); }); return w;
};
/** What the AI answers from now on: words it was given before, as it does. */
const SAYS = ANSWER.replace("made-up answer", `made-up answer ${TOLD}`);
interface Sent { ask: string; sources: Any[]; history: { q: string; a: string }[] }
/** Goes on in the conversation that is open, or starts one, and gives what was sent for it. */
const goOn = async (p: Page, s: Screen, sent: string[], v: string): Promise<Sent> => { const n = sent.length; await paste(p, s.q, v); await p.until((b: string, a: string) => { const e = document.querySelector<HTMLElement>(b), x = document.querySelector<HTMLElement>(a); if (x && !x.hidden && [...x.querySelectorAll(".aa-a")].at(-1)?.matches(".wait")) return false; if (e && e.getClientRects().length) { e.click(); return true; } const f = document.activeElement?.closest("form"); if (f) f.requestSubmit(); return !!f; }, `the button that asks ${v}`, asks(s), answers(s)); for (let i = 0; i < 200 && sent.length === n; i++) await wait(50); assert.equal(sent.length, n + 1, `${v}: asked once`); await answered(p, s); await p.until((a: string) => ![...document.querySelectorAll(`${a} .aa-a`)].at(-1)!.matches(".wait") && !document.querySelector(`${a} .aa-a[aria-busy]`), "the answer is all there", answers(s)); await wait(60); return JSON.parse(sent[n]) as Sent; };
const before = (x: Sent) => x.history.map((h) => h.q), secretIn = (x: unknown) => JSON.stringify(x).includes(TOLD);

for (const s of SCREENS) test(`${s.name}: a conversation goes on with what was said, as long as all of it can be seen, the last three turns of it`, async () => {
  const p = await s.open(private1()), sent = await p.stub("/api/ask-all", SAYS), t = await tab(p); let x = await goOn(p, s, sent, "zzqrow"); assert.ok(secretIn(x.sources), "the cell is sent"); assert.deepEqual(before(x), []); x = await goOn(p, s, sent, CHAT[0]); assert.deepEqual(before(x), ["zzqrow"]); assert.ok(secretIn(x.history) && !secretIn(x.sources));
  await shutAnswer(p, s);
  const said2 = ["zzqbox", CHAT[0], CHAT[1], CHAT[2], CHAT[3]]; for (let i = 0; i < said2.length; i++) { x = await goOn(p, s, sent, said2[i]); assert.deepEqual(before(x), said2.slice(Math.max(0, i - 3), i), `turn ${i + 1}`); } await change(t, "nlongn", { html: "<p>Short now.</p>" }); await p.run(() => dispatchEvent(new Event("focus"))); x = await goOn(p, s, sent, "zzletter"); assert.deepEqual(before(x), said2.slice(-3), "an edit somewhere else changes nothing"); assert.deepEqual(p.errors, []);
});
const inLesson = (t: Page, id: string, text: string) => t.run((i: string, x: string) => new Promise<void>((ok) => { const o = indexedDB.open("hub-lessons", 1); o.onsuccess = () => { const q = o.result.transaction("docs", "readwrite"), B1 = q.objectStore("docs"), g = B1.get(i); g.onsuccess = () => { g.result.lesson.chapters[0].blocks[0].blocks[0].text = x; B1.put(g.result); }; q.oncomplete = () => { o.result.close(); ok(); }; }; }), id, text);
const inDeck = (t: Page, id: string, fn: string) => t.run((k: string, f: string) => { const J = JSON.parse(localStorage.getItem(k)!); new Function("P", f)(J.pages); localStorage.setItem(k, JSON.stringify(J)); }, `hub-deck-${id}`, fn);
/** By the word it is found by: what takes the private words away, in another tab. */
const TAKEN: [string, string, (t: Page, p: Page) => Promise<unknown>, boolean?][] = [
  ["a row is hidden", "zzqrow", (t) => inBook(t, "srow", "aaaaaaaar2", HIDE)], ["a column is hidden", "zzqcol", (t) => t.run(() => new Promise<void>((ok) => { const o = indexedDB.open("hub-sheets", 1); o.onsuccess = () => { const q = o.result.transaction("books", "readwrite"), B1 = q.objectStore("books"), g = B1.get("scol"); g.onsuccess = () => { g.result.recs.aaaaaaaac2 = { k: "col", f: { hide: 1, x: 0 }, s: { hide: 2 } }; B1.put(g.result); }; q.oncomplete = () => { o.result.close(); ok(); }; }; }))], ["the saved spreadsheet has gone", "zzqgone", (t) => putBook(t, "sgone", null)], ["the spreadsheet can't be read", "zzqfail", (_t, p) => breakGet(p, "sfail")], ["a row is hidden, and another one says the same", "zzqtwin", (t) => inBook(t, "stwin", "aaaaaaaar1", HIDE)], ["something else is written in the cell", "zzqedit", (t) => inBook(t, "sedit", "aaaaaaaar1", { v1: "harmless" })],
  ["a slide is hidden", "zzqpage", (t) => inDeck(t, "dpage", "P[1].hide = true")], ["a box on a slide is hidden", "zzqbox", (t) => inDeck(t, "dbox", "P[1].doc.items[0].hidden = true")], ["a box on a slide is hidden, and another one on it says the same", "zzqsame", (t) => inDeck(t, "dtwin", "P[1].doc.items[0].hidden = true")],
  ["the words are taken out of a note", "zzqnote", (t) => change(t, "pedit", { html: "<p>Before it.</p><p>After it.</p>" })], ["they are taken out of a note that still has them in another place", "zzqpair", (t) => change(t, "ptwin", { html: `<p>Before it.</p><p>Between.</p><p>${TOLD}</p><p>After it.</p>` })], ["a note goes in the trash", "zzqtrash", (t) => change(t, "ptrash", { trashed: Date.now() })], ["a note is deleted", "zzqdelete", (t) => change(t, "pgone", null)], ["a note gets another name", "zzqname", (t) => change(t, "pname", { title: "Renamed" })], ["a note moves to another project", "zzqmove", (t) => change(t, "pmove", { folder: "hist0001" }), true],
  ["the words are taken out of a lesson, and its note doesn't say so yet", "zzqlesson", (t) => inLesson(t, "lsame", "zzqlesson says less.")], ["a lesson goes in the trash", "zzqcourse", (t) => change(t, "ltrash", { trashed: Date.now() })],
];
for (const s of SCREENS) for (const part1 of [0, 1]) test(`${s.name}: an answer that came from something that can't be seen any more isn't sent again, nor one that came from that answer (${part1 + 1} of 2)`, async () => {
  const p = await s.open(private1()), sent = await p.stub("/api/ask-all", SAYS), t = await tab(p);
  for (const [what, word, go, onlyHere] of TAKEN.filter((_x, i) => i % 2 === part1)) {
    await shutAnswer(p, s); const a = await goOn(p, s, sent, word); assert.ok(secretIn(a.sources), `${what}: it was sent at first`); assert.deepEqual(a.history, []); const b = await goOn(p, s, sent, CHAT[0]); assert.ok(secretIn(b.history) && !secretIn(b.sources), `${what}: the second answer only has it from the first`); await go(t, p); await back(p);
    const c = await goOn(p, s, sent, CHAT[1]); assert.ok(JSON.stringify(c.sources).includes("zzmanual"), `${what}: the rest is sent`); if (onlyHere && s.name === "home") { assert.deepEqual(before(c), [word, CHAT[0]], `${what}: it can still be seen on Home`); continue; } assert.ok(!secretIn(c), `${what}: ${JSON.stringify(c.history)}`); assert.deepEqual(c.history, [], what); const d = await goOn(p, s, sent, CHAT[2]); assert.deepEqual(before(d), [CHAT[1]], `${what}: it goes on from there`); if (what.includes("can't be read")) await p.run(() => (window as any).MEND());
  } assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: what an answer came from still counts when that turn is too long ago to be sent itself`, async () => {
  const p = await s.open(private1()), sent = await p.stub("/api/ask-all", SAYS), t = await tab(p); await goOn(p, s, sent, "zzqrow"); let x: Sent = null!; for (const v of CHAT) x = await goOn(p, s, sent, v); assert.deepEqual(before(x), CHAT.slice(1, 4), "the first one isn't sent any more"); assert.ok(secretIn(x.history), "but its words still are"); await inBook(t, "srow", "aaaaaaaar2", HIDE);
  x = await goOn(p, s, sent, CHAT[0]); assert.ok(!secretIn(x), JSON.stringify(x.history)); assert.deepEqual(x.history, []); x = await goOn(p, s, sent, CHAT[1]); assert.deepEqual(before(x), [CHAT[0]]); assert.ok((await p.run((a: string) => document.querySelectorAll(`${a} .aa-a`).length, answers(s))) === 8, "what was answered stays on the screen"); assert.ok((await shownIn(p, s)).includes(TOLD));
  await inBook(t, "srow", "aaaaaaaar2", { hide: 0 }); x = await goOn(p, s, sent, CHAT[2]); assert.ok(before(x).every((q) => q !== "zzqrow"), "a turn that was left out isn't among the last three");
});
for (const s of SCREENS) test(`${s.name}: a conversation goes on after an edit in another part of the same spreadsheet or note, and not after one in the part that was sent`, async () => {
  const w = private1(), row = (i: number) => `line ${i} of a long spreadsheet with enough in it for many passages`; w.local["hub-note-stall"] = note("stall", "zzqtall", "", { kind: "sheet", updated: Date.now() - 2e7 }); w.sheets.push({ id: "stall", recs: { aaaaaaaa: rec("sheet", { n: "Long", pos: 1, rows: 300, cols: 3 }), ...Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`aaaaaaaar${i + 1}`, rec("row", { v1: i === 1 ? `zzqtall ${TOLD}` : row(i) })])) }, rev: 0, pend: {}, t: 1 });
  const p = await s.open(w), sent = await p.stub("/api/ask-all", SAYS), t = await tab(p); let x: Sent = null!; for (const [word, far, near] of [["zzqtall", () => { const i = Array.from({ length: 199 }, (_, k) => k + 1).find((k) => !JSON.stringify(x.sources).includes(row(k)) && k !== 1)!; assert.ok(i > 5, "some of it wasn't sent"); return inBook(t, "stall", `aaaaaaaar${i + 1}`, { v1: "zzelsewhere" }); }, () => inBook(t, "stall", "aaaaaaaar5", { v1: "zzelsewhere" })], ["zzqnote", () => change(t, "pedit", { html: `<p>A line that is new.</p><p>Before it.</p><p>${TOLD}</p><p>After it.</p><p>And one more.</p>` }), () => change(t, "pedit", { html: `<p>A line that is new.</p><p>${TOLD}</p><p>After it.</p><p>And one more.</p>` })]] as [string, () => Promise<unknown>, () => Promise<unknown>][]) {
    await shutAnswer(p, s); x = await goOn(p, s, sent, word); assert.ok(secretIn(x.sources), word); await far(); await goOn(p, s, sent, CHAT[0]); await back(p); x = await goOn(p, s, sent, CHAT[1]); assert.deepEqual(before(x), [word, CHAT[0]], `${word}: changed somewhere else`); await near(); await back(p); x = await goOn(p, s, sent, CHAT[2]); assert.deepEqual(before(x), [], `${word}: changed where it is from`);
  } assert.deepEqual(p.errors, []);
});
/* ten new things for every question. Once there are too many of them, the oldest answers aren't sent: of spreadsheets and slides sooner, as those have to be read again each time */
for (const s of SCREENS) test(`${s.name}: once there is an answer, what was read of the spreadsheets for it is let go of, however long the conversation is`, async () => {
  const p = await s.open(private1()), sent = await p.stub("/api/ask-all", SAYS); await p.until(() => (window as any).WorkspaceRead, "what reads them"); await p.run(() => { const w = window as any, was = w.WorkspaceRead.sheet; w.READ1 = []; w.WorkspaceRead.sheet = (R: any) => { const x = was(R); w.READ1.push(new WeakRef(x)); return x; }; });
  await goOn(p, s, sent, "zzqrow"); for (let i = 0; i < 4; i++) assert.ok((await goOn(p, s, sent, `${CHAT[0]} ${i}`)).history.length, "it goes on"); for (let i = 0; i < 4; i++) { await p.send("HeapProfiler.collectGarbage"); await wait(80); } const r = await p.run(() => { const L = (window as any).READ1 as WeakRef<object>[]; return [L.length, L.filter((x) => x.deref()).length]; }); assert.ok(r[0] >= 4, `${r[0]} were read`); assert.equal(r[1], 0, `${r[1]} of the ${r[0]} that were read are still there`);
});
for (const s of SCREENS) for (const [kind, asks1, full] of [["spreadsheets", 7, 4], ["notes", 23, 20]] as const) test(`${s.name}: what an answer came from doesn't pile up: with too many ${kind} in it the oldest turns aren't sent, and the conversation goes on`, async () => {
  const w = private1(); for (let g = 0; g < asks1; g++) for (let i = 0; i < 10; i++) { const id = `pile${g}x${i}`, name = `zzpile${g}q thing ${i}`; w.local[`hub-note-${id}`] = note(id, name, kind === "notes" ? `<p>${name} says so.</p>` : "", kind === "notes" ? {} : { kind: "sheet", updated: Date.now() - 3e7 }); if (kind !== "notes") w.sheets.push({ id, recs: { aaaaaaaa: rec("sheet", { n: "One", pos: 1, rows: 9, cols: 3 }), aaaaaaaar1: rec("row", { v1: `${name} says so.` }) }, rev: 0, pend: {}, t: 1 }); }
  const p = await s.open(w), sent = await p.stub("/api/ask-all", SAYS), n: number[] = []; for (let g = 0; g < asks1; g++) { const x = await goOn(p, s, sent, `zzpile${g}q`); assert.equal(x.sources.length, 10); n.push(x.history.length); }
  assert.deepEqual(n.slice(0, full), n.slice(0, full).map((_x, i) => Math.min(i, 3)), `${n}`); assert.ok(n[full] < 3, `all of it was kept: ${n}`); assert.deepEqual(n.slice(full + 1), n.slice(full + 1).map((_x, i) => Math.min(n[full] + i + 1, 3)), `it goes on: ${n}`); assert.deepEqual(p.errors, []);
});
for (const s of SCREENS) test(`${s.name}: a lesson that is changed or goes in the trash while spreadsheets are read for an answer isn't sent as it was`, async () => {
  const p = await s.open(private1()), sent = await stub(p), t = await tab(p), b = await looks(p, sent), ask = async () => { await shutAnswer(p, s); await got(p, s, "zzqcourse zzqrow"); await p.run((x: string) => document.querySelector<HTMLElement>(x)!.click(), asks(s)); }; await b.arm(0); await ask(); await answered(p, s); assert.ok(JSON.parse(sent.at(-1)!).sources.some((x: Any) => x.kind === "lesson" && secretIn(x)), "the lesson is sent"); const last = await b.count(); await b.arm(last); await ask(); assert.ok(await b.there()); await change(t, "ltrash", { trashed: Date.now() }); await arrived(p, t); await b.go(); await answered(p, s); const L = JSON.parse(sent.at(-1)!).sources as Any[]; assert.ok(!L.some((x) => /zzqcourse/.test(JSON.stringify(x))), JSON.stringify(L)); assert.ok(titles(L).includes("zzqrow"));
});

/* ---------- the filter above Studio's list: it finds what can be seen, like the search, and never what a note still keeps of a spreadsheet or of slides ---------- */
const GONE = ["zzsidebarhiddenrow", "zzsidebarhiddencolumn", "zzsidebarhiddensheet", "zzsidebarfilteredcell", "zzsidebardeletedrow", "zzsidebarhiddenslide", "zzsidebarhiddenbox", "zzsidebarhiddentable", "zzsidebarlegacy", "zzsidebarpagenumber"], SEEN = "zzsidebarvisible";
const plan = (): Any => ({ aaaaaaaa: rec("sheet", { n: "Costs", pos: 1, rows: 50, cols: 9, flt: { r: "`3,1:3,9`", by: { 3: { no: ["out"] } } } }), aaaaaaaac4: rec("col", { hide: 1 }), bbbbbbbb: rec("sheet", { n: "Notes", pos: 2, rows: 9, cols: 9, hide: 1 }), bbbbbbbbr1: rec("row", { v1: GONE[2] }), aaaaaaaar1: rec("row", { v1: "Item", v2: "Price", v3: "State", v4: GONE[1] }), aaaaaaaar2: rec("row", { v1: GONE[0], v3: "in", hide: 1 }), aaaaaaaar3: rec("row", { v1: GONE[3], v3: "out" }), aaaaaaaar4: rec("row", { v1: GONE[4], v3: "in", x: 1 }), aaaaaaaar5: rec("row", { v1: `${SEEN} desk`, v2: "120", v3: "in" }) });
const launch = (): Any => ({ v: 1, pages: [{ id: "lnone", doc: { v: 1, items: [box("no", { pn: 1, text: GONE[9], x: 1200, y: 690 }), box("sec", { text: GONE[6], hidden: true, x: 100, y: 20, w: 900 }), box("ttl", { text: `Launch ${SEEN}`, size: 60, x: 100, y: 100, w: 900 }), box("tab", { type: "table", x: 100, y: 200, w: 400, h: 100, cells: [["Year", GONE[7]]], hidden: true })] } }, { id: "lnhide", hide: true, doc: { v: 1, items: [box("slq", { text: GONE[5], w: 900 })] } }] });
/** A spreadsheet and slides with something hidden in every way, each with a note from before hidden things were left out of it, and the same once more in another project and in the trash. */
const costs = (): Fixture => {
  const w = workspace(), put = (id: string, title: string, kind: string, html: string, more: Any = {}) => { w.local[`hub-note-${id}`] = note(id, title, `<p>zzsidebarlegacy</p>${html}`, { kind, updated: Date.now() - 2e7, ...more }); };
  for (const [n, more] of [["", {}], ["far", { folder: "hist0001" }], ["old", { trashed: Date.now() - 1e6 }]] as [string, Any][]) { put(`ncost${n}`, `Budget plan${n && ` ${n}`}`, "sheet", oldPreview(plan()), more); w.sheets.push({ id: `ncost${n}`, recs: plan(), rev: 0, pend: {}, t: Date.now() }); put(`nlaunch${n}`, `Launch deck${n && ` ${n}`}`, "deck", oldSlides(launch()), more); w.local[`hub-deck-nlaunch${n}`] = launch(); } return w;
};
const bar = async (w: Fixture | null = costs(), first = "", phone = false) => { const p = await visit("/notes?project=phys0001", w, phone, first); await p.until(() => (window as any).StudyHubNotes && (window as any).HubFind && document.querySelector("#tree .tr-row"), "Studio is there"); if (phone) await p.run(() => { if (!document.querySelector("#q")!.getClientRects().length || document.querySelector("#q")!.getBoundingClientRect().right <= 0) document.querySelector<HTMLElement>("#side-btn")!.click(); }); return p; };
interface Line { name: string; snip: string; id: string }
const lines = (p: Page): Promise<Line[]> => p.run(() => [...document.querySelectorAll<HTMLElement>("#tree .tr-row")].map((e) => ({ name: e.querySelector(".nm")!.textContent!, snip: e.querySelector(".s")?.textContent || "", id: e.dataset.id! })));
/** Types it in the field, and gives the list once it has stood still for a while. */
const sift = async (p: Page, v: string) => { await words(p, "#q", v); if (!v) { await p.send("Input.dispatchKeyEvent", { type: "keyDown", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 }); await p.send("Input.dispatchKeyEvent", { type: "keyUp", key: "Backspace", code: "Backspace", windowsVirtualKeyCode: 8 }); } await wait(200); return still(p); };
const still = async (p: Page) => { let was = "", same = 0, r: Line[] = []; for (let i = 0; i < 200 && same < 7; i++) { await wait(50); r = await lines(p); const s = JSON.stringify(r); same = s === was ? same + 1 : 0; was = s; } return r; };
/** Everything the list has in it from now on, for a moment too: words, tips and all. What was typed is said back when nothing is found: that isn't from a note. */
const tape = (p: Page) => p.run(() => { const e = document.querySelector("#tree")!, S: string[] = ((window as any).TAPE = []); (window as any).TAPED?.disconnect(); const m = ((window as any).TAPED = new MutationObserver(() => S.push(e.innerHTML))); m.observe(e, { childList: true, subtree: true, characterData: true, attributes: true }); }), taped = (p: Page) => p.run(() => ((window as any).TAPE as string[]).join(" ").replace(/Nothing matches “[^”]*”/g, ""));
const hides = (t: string, what: string, W = GONE) => { for (const w of W) assert.ok(!t.includes(w), `${what}: the list showed ${w}`); };

test("Tidy on Home sorts projects by what can be seen in a spreadsheet and on slides, not by what is hidden", async () => {
  const w = costs(); for (const k of Object.keys(w.local)) if (k.startsWith("hub-note-")) { const n = w.local[k] as Any; if (n.kind === "sheet" || n.kind === "deck") n.title = ""; else delete w.local[k]; } const p = await home(w);
  await p.run(() => { const w = window as any, S = w.NoteSort, open = S.open; w.GIVEN = []; S.open = (o: any) => { w.GIVEN.push(JSON.stringify(o.notes)); return open(o); }; }); await p.until(() => { const b = document.querySelector<HTMLElement>(".hm-tidy"), s = document.querySelector<HTMLElement>('#ph [aria-label="Sort projects"]')!; if (!b) s.scrollIntoView({ block: "center", behavior: "instant" }); (b || s).click(); return !!b; }, "Tidy in the menu");
  const given = await p.until(() => (window as any).GIVEN[0], "the projects to sort") as string; assert.ok(given.includes(`${SEEN} desk`), "what can be seen"); assert.ok(given.includes(`Launch ${SEEN}`), "on slides too"); hides(given, "what Tidy goes by"); await p.until(() => document.querySelector("dialog.ns-dlg"), "the plan"); await wait(300); hides(await p.run(() => document.querySelector("dialog.ns-dlg")!.outerHTML), "the plan"); assert.deepEqual(p.errors, []);
});
test("the AI panel isn't sent what a note kept of the spreadsheet that is open", async () => {
  const p = await bar(); await p.run(() => { const w = window as any, was = w.fetch; w.SENT = []; w.fetch = (u: any, o: any) => { if (!/\/api\/notes-ai/.test(String(u))) return was(u, o); w.SENT.push(String(o.body)); return Promise.resolve(new Response("<p>made up</p>")); }; w.APP.openNote("ncost"); });
  await p.until(() => (window as any).APP.isSheet() && document.querySelector("#deck > .sx, #deck canvas, #deck [class^=sx]"), "the spreadsheet is open"); await p.run(() => { const A = (window as any).APP; A.togglePane("ai", true); A.aiRun("summary"); A.aiRun("custom", { ask: "What is in here?" }); }); await wait(500); assert.deepEqual(await p.run(() => (window as any).SENT), []); assert.deepEqual(p.errors, []);
  await p.run(() => { const A = (window as any).APP; A.openNote("nbody"); }); await p.until(() => !(window as any).APP.isSheet(), "a note"); await p.run(() => { (window as any).APP.aiRun("summary"); }); await p.until(() => (window as any).SENT.length === 1, "a note is still sent"); hides((await p.run(() => (window as any).SENT))[0], "the note");
});
test("sidebar: nothing that is hidden in a spreadsheet or on slides is found, nor shown for a moment, and what can be seen is", async () => {
  const p = await bar(); await tape(p); for (const v of GONE) assert.deepEqual(await sift(p, v), [], v); hides(await taped(p), "while searching");
  const r = await sift(p, SEEN); assert.deepEqual(r.map((x) => x.name).sort(), ["Budget plan", "Budget plan far", "Launch deck", "Launch deck far"]); for (const x of r) assert.ok(x.snip.includes(SEEN), `${x.name}: ${x.snip}`);
  for (const v of ["budget", "launch", "plan", "zzsidebarvisible desk", "budget 120"]) { const L = await sift(p, v); assert.ok(L.some((x) => /^(Budget plan|Launch deck)$/.test(x.name)), `${v}: ${JSON.stringify(L)}`); } hides(await taped(p), "while searching"); assert.deepEqual(p.errors, []);
});
test("sidebar: nor in the trash", async () => {
  const p = await bar(); await p.run(() => { const A = (window as any).APP; A.U.folder = "trash"; A.renderSide(); }); await tape(p); for (const v of GONE) assert.deepEqual(await sift(p, v), [], v); assert.deepEqual((await sift(p, SEEN)).map((x) => x.name).sort(), ["Budget plan old", "Launch deck old"]); hides(await taped(p), "in the trash");
});
for (const [what, more, first] of [["isn't here", (w: Fixture) => { w.sheets = []; for (const k of Object.keys(w.local)) if (k.startsWith("hub-deck-")) delete w.local[k]; }, ""], ["is damaged", (w: Fixture) => { w.sheets.forEach((x) => { x.recs.aaaaaaaar5 = "damaged"; }); for (const k of Object.keys(w.local)) if (k.startsWith("hub-deck-nlaunch")) w.local[k] = '{"v":1,"pages":[{"id"'; }, ""], ["can't be read", () => {}, stuckSheets('throw new DOMException("blocked", "SecurityError")')], ["never comes", () => {}, stuckSheets("return {}")]] as [string, (w: Fixture) => void, string][]) test(`sidebar: a spreadsheet or slides that ${what}: the name finds it, and nothing its note kept does`, async () => {
  const w = costs(); more(w); const p = await bar(w, first), decks = !first; await tape(p); for (const v of GONE) assert.deepEqual(await sift(p, v), [], v); assert.deepEqual((await sift(p, SEEN)).map((x) => x.name).sort(), decks ? [] : ["Launch deck", "Launch deck far"]); const r = await sift(p, "budget plan"); assert.deepEqual(r.map((x) => [x.name, x.snip]), [["Budget plan", ""], ["Budget plan far", ""]]); assert.ok((await sift(p, "launch deck")).some((x) => x.name === "Launch deck"));
  assert.ok((await sift(p, "zztranscript")).some((x) => x.name === "Lecture recording"), "the rest is found"); hides(await taped(p), what); assert.deepEqual(p.errors, []);
});
test("sidebar: notes, lessons, tasks, canvases and transcripts are found as before, by their names and their words", async () => {
  const p = await bar(); for (const [v, n, s] of [["describes how things", "Lecture four", "describes"], ["zztranscript", "Lecture recording", "zztranscript"], ["preview of the lesson", "Waves lesson", "preview"], ["lab report", "Physics board", "Lab report"], ["zzcanvas", "Whole canvas", "zzcanvas"], ["zzanchor", "A long one", "zzanchor"], ["រូបវិទ្យា", "រូបវិទ្យា", ""], ["ចលនារបស់", "រូបវិទ្យា", "ចលនា"], ["mechanics", "Mechanics", ""], ["zzhistory", "Mechanics of trade", "zzhistory"]]) { const r = (await sift(p, v)).filter((x) => x.name === n)[0]; assert.ok(r, `${v} → ${n}`); assert.ok(r.snip.includes(s), `${v}: ${r.snip}`); }
  const r = await sift(p, "week 3"); assert.ok(r.some((x) => x.id === "week0003"), "a folder"); assert.ok((await sift(p, "principia")).some((x) => x.name === "Newton Principia.pdf"), "a file"); assert.equal((await sift(p, "")).length > 8, true, "the whole list is back"); assert.deepEqual(p.errors, []);
});
const costRow = (t: Page, f: Any) => inBook(t, "ncost", "aaaaaaaar5", f), deckNow = (t: Page, hidden: boolean) => t.run((h: boolean) => { const k = "hub-deck-nlaunch", J = JSON.parse(localStorage.getItem(k)!); J.pages[0].doc.items[2].hidden = h; localStorage.setItem(k, JSON.stringify(J)); }, hidden);
const listed = async (p: Page, want: string[], what: string) => { let r: string[] = []; for (let i = 0; i < 160; i++) { r = (await lines(p)).map((x) => x.name).sort(); if (r.join() === want.join()) return; await wait(50); } assert.deepEqual(r, want, what); };
test("sidebar: something is hidden in another tab while the list is filtered, and shown again", async () => {
  const p = await bar(), t = await tab(p), all = ["Budget plan", "Budget plan far", "Launch deck", "Launch deck far"]; await sift(p, SEEN); await listed(p, all, "at first");
  await costRow(t, { hide: 1 }); await deckNow(t, true); await back(p); await listed(p, ["Budget plan far", "Launch deck far"], "both are hidden"); await tape(p); await back(p); await sift(p, `${SEEN} desk`); await sift(p, SEEN); assert.ok(!/data-id="(ncost|nlaunch)"/.test(await taped(p)), "one of them came back for a moment"); await costRow(t, { hide: 0 }); await deckNow(t, false); await back(p); await listed(p, all, "both can be seen"); assert.deepEqual(p.errors, []);
});
test("sidebar: a row is hidden in the spreadsheet that is open here while the list is filtered", async () => {
  const p = await bar(); await sift(p, `${SEEN} desk`); await listed(p, ["Budget plan", "Budget plan far"], "at first"); await p.run(async () => { const w = window as any; await w.SheetStore.core(); w.BOOK = await w.SheetStore.open({ id: "ncost" }); w.BOOK.set("aaaaaaaar5", "row", { hide: 1 }); }); await listed(p, ["Budget plan far"], "it is hidden"); await p.run(() => (window as any).BOOK.set("aaaaaaaar5", "row", { hide: 0 })); await listed(p, ["Budget plan", "Budget plan far"], "and shown again");
});
/** From now on a spreadsheet is only read when the test says so. */
const slowSheets = (p: Page) => p.run(async () => { const w = window as any; await w.SheetStore.core(); const S = w.SheetStore, was = S.local; w.CALLS = 0; w.GATE = new Promise<void>((ok) => { w.LET_GO = ok; }); S.local = (id: string) => { w.CALLS++; const x = was.call(S, id); return w.GATE.then(() => x); }; });
test("sidebar: what was being read when something was hidden, or the words or the project changed, is thrown away", async () => {
  const p = await bar(), t = await tab(p); await slowSheets(p); await tape(p); await sift(p, `${SEEN} desk`); assert.deepEqual((await lines(p)).map((x) => x.name), [], "nothing is read yet"); await costRow(t, { hide: 1 }); await back(p); await p.run(() => (window as any).LET_GO()); await listed(p, ["Budget plan far"], "what is there now"); assert.ok(!/data-id="ncost"/.test(await taped(p)), "the old one came in");
  const q = await bar(); await slowSheets(q); await tape(q); await sift(q, `${SEEN} desk`); await q.run(() => { const e = document.querySelector<HTMLInputElement>("#q")!; e.value = ""; (window as any).APP.openProject("hist0001"); }); await q.run(() => (window as any).LET_GO()); await still(q); assert.ok((await lines(q)).every((x) => !x.snip)); assert.ok(!(await taped(q)).includes(SEEN), "results of the words before");
  assert.deepEqual((await sift(q, `${SEEN} desk`)).map((x) => x.name), ["Budget plan far", "Budget plan"]); hides(await taped(q), "another project"); assert.deepEqual([...p.errors, ...q.errors], []);
});
test("sidebar: someone else signs in, in another tab: nothing that was read stays, and nothing of it is found", async () => {
  const p = await bar(), t = await tab(p); await sift(p, SEEN); await listed(p, ["Budget plan", "Budget plan far", "Launch deck", "Launch deck far"], "at first"); await t.run(() => { Object.keys(localStorage).forEach((k) => { if (/^hub-(note|deck)-/.test(k)) localStorage.removeItem(k); }); localStorage.setItem("sync:user", JSON.stringify({ email: "other@test.example", name: "Other" })); }); await wait(400); await tape(p); await sift(p, SEEN); assert.ok(!(await taped(p)).includes(SEEN), "words of the one before"); assert.ok((await lines(p)).every((x) => !x.snip.includes(SEEN)));
});
test("sidebar: spreadsheets are read when something is typed and not before, once for all of it, and never from the account", async () => {
  const p = await bar(); await p.until("window.SheetStore && window.SheetStore.core()", "the store"); await p.run(() => { const w = window as any, get = IDBObjectStore.prototype.get; w.GOT = []; IDBObjectStore.prototype.get = function (k: any) { if (this.name === "books" && typeof k === "string") w.GOT.push(k); /* workbook reads, excluding the tiny [id] revision records */ return get.call(this, k); }; }); const got1 = () => p.run(() => ((window as any).GOT as string[]).splice(0)); await p.run(() => { const A = (window as any).APP; for (let i = 0; i < 5; i++) A.renderSide(); A.openFolder("week0003"); }); await wait(300); assert.deepEqual(await got1(), [], "nobody looks for anything");
  const asked = p.asked.length; await p.run(() => { const q = document.querySelector<HTMLInputElement>("#q")!; q.focus(); q.select(); }); for (const c of SEEN) { await p.type(c); await wait(40); } await listed(p, ["Budget plan", "Budget plan far", "Launch deck", "Launch deck far"], "found"); const n = await got1(); assert.deepEqual([...n].sort(), ["ncost", "ncostfar", "nsheet"], "each once"); await sift(p, "budget"); await sift(p, "zztranscript"); assert.deepEqual(await got1(), [], "what was read does for the next words"); assert.deepEqual(p.asked.slice(asked).filter((u) => /\/api\//.test(u)), [], "nothing was asked for");
  await sift(p, ""); await sift(p, SEEN); assert.equal((await got1()).length, 3, "a new search reads what is there then"); assert.deepEqual(p.errors, []);
});
test("sidebar: with many spreadsheets the list is there at once and is drawn again a few times, not with every one that is read", async () => {
  const w = costs(); for (let i = 0; i < 50; i++) { w.local[`hub-note-nmany${i}`] = note(`nmany${i}`, `Many ${i}`, "", { kind: "sheet", updated: Date.now() - 1e9 - i }); w.sheets.push({ id: `nmany${i}`, recs: plan(), rev: 0, pend: {}, t: Date.now() }); } const p = await bar(w); await p.until("window.SheetStore && window.SheetStore.core()", "the store");
  const r = await p.run(async (v: string) => { const w = window as any, S = w.SheetStore, was = S.local, L = document.querySelector("#tree")!, q = document.querySelector<HTMLInputElement>("#q")!, n = () => L.querySelectorAll(".tr-row").length; S.local = (id: string) => was.call(S, id).then((x: unknown) => new Promise((ok) => setTimeout(ok, 40, x))); let draws = 0, first = 0; const t = performance.now(); new MutationObserver(() => { draws++; if (!first && n() && L.querySelector("mark, .s")) first = performance.now() - t; }).observe(L, { childList: true }); q.value = v; q.dispatchEvent(new Event("input", { bubbles: true })); while (performance.now() - t < 15000 && (!first || w.APP.seenBusy())) await new Promise((ok) => setTimeout(ok, 10)); await new Promise((ok) => setTimeout(ok, 300)); return { draws, first, rows: n() }; }, `${SEEN} desk`);
  assert.equal(r.rows, 52, "all of them in the end"); assert.ok(r.first < 1000, `the first after ${r.first} ms`); assert.ok(r.draws <= 9, `drawn ${r.draws} times`);
});
test("sidebar: Enter opens the first one that was found, also when it is typed at once", async () => {
  const p = await bar(); await paste(p, "#q", `${SEEN} desk`); await p.press("Enter"); await p.until(() => (window as any).APP.cur?.title === "Budget plan", "the spreadsheet is open"); const q = await bar(), was = await q.run(() => (window as any).APP.cur?.id); await paste(q, "#q", GONE[0]); await q.press("Enter"); await wait(700); assert.equal(await q.run(() => (window as any).APP.cur?.id), was, "a hidden row opened it");
});
test("sidebar: without a connection it finds the same", async () => {
  const p = await bar(); await sift(p, SEEN); await sift(p, ""); await p.send("Network.enable"); await p.send("Network.emulateNetworkConditions", { offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); await sift(p, SEEN); await listed(p, ["Budget plan", "Budget plan far", "Launch deck", "Launch deck far"], "offline"); for (const v of GONE) assert.deepEqual(await sift(p, v), [], v);
});
test("sidebar: the list to open beside a note, and Tidy, don't use what a note kept of a spreadsheet either", async () => {
  const w = costs(); w.local["hub-note-ncost"] = { ...(w.local["hub-note-ncost"] as Any), title: "" }; const p = await bar(w); await p.run(() => { (window as any).APP.setSplit(true); }); await p.until(() => { const b = document.querySelector<HTMLElement>('#split [data-sp="pick"]'); if (b) b.click(); return b; }, "the button of the split view"); await p.until(() => document.querySelector("dialog.sp-pk input"), "the list");
  const picks = async (v: string) => { await paste(p, "dialog.sp-pk input", v); let was = "", same = 0, L: string[] = []; for (let i = 0; i < 100 && same < 6; i++) { await wait(50); L = await p.run(() => [...document.querySelectorAll("dialog.sp-pk .pk-l b")].map((e) => e.textContent!)); const s = L.join(); same = s === was ? same + 1 : 0; was = s; } return L; }; for (const v of GONE) assert.deepEqual(await picks(v), [], v); assert.deepEqual((await picks(SEEN)).sort(), ["Budget plan far", "Launch deck", "Launch deck far", "Untitled"]); assert.deepEqual(await picks("zztranscript"), ["Lecture recording"]); await p.run(() => document.querySelector<HTMLDialogElement>("dialog.sp-pk")!.close());
  await p.run(() => { document.querySelector<HTMLElement>('#tree-head [data-th="more"]')!.click(); }); await p.until(() => { const b = document.querySelector<HTMLElement>(".m-tidy"); if (b) b.click(); return b; }, "Tidy"); await p.until(() => { const d = [...document.querySelectorAll("dialog")].at(-1); return d && /Tidy|folder|note/i.test(d.textContent!) && d.textContent!.length > 40; }, "the plan"); await wait(300); const said1 = await p.run(() => [...document.querySelectorAll("dialog")].at(-1)!.outerHTML); hides(said1, "Tidy"); assert.deepEqual(p.errors, []);
});

/* Independent V1.4 checks. Run with the independent-v14 filter. */
const newerSheet = (p: Page, id: string) => p.run((id: string) => {
  (window as any).SheetStore.heard({ t: "sheet", id, rev: 7, by: "another device" }, "me");
}, id);
test("independent-v14 Studio rejects outdated cells in search just as Ask AI does", async () => {
  const s = SCREENS[1], p = await s.open(pair()), sent = await stub(p);
  await newerSheet(p, "grades");
  const r = await got(p, s, "zzopen");
  const L = await askAi(p, s, sent, TWO);
  none(L, ["zzopen cell"], "a newer copy is known");
  assert.ok(JSON.stringify(L).includes("zzsafe"));
  assert.deepEqual(names(r), [], "search still finds the old cell");
});
test("independent-v14 sidebar excludes cells from a known outdated workbook", async () => {
  const p = await bar();
  await newerSheet(p, "ncost");
  const r = (await sift(p, SEEN)).map(x => x.name);
  assert.ok(r.includes("Budget plan far"), "the other workbook still matches");
  assert.ok(!r.includes("Budget plan"), JSON.stringify(r));
});

const savedGrades = (p: Page) => p.run(() => new Promise<any>((ok, no) => {
  const op = indexedDB.open("hub-sheets", 1);
  op.onsuccess = () => {
    const d = op.result, g = d.transaction("books").objectStore("books").get("grades");
    g.onsuccess = () => { ok(g.result); d.close(); };
    g.onerror = () => no(g.error);
  };
  op.onerror = () => no(op.error);
}));
const savedGradeChange = async (p: Page, changed: (v: any) => boolean) => {
  for (let i = 0; i < 120; i++) {
    const v = await savedGrades(p);
    if (changed(v)) return v;
    await wait(50);
  }
  throw Error("the changed row never reached IndexedDB");
};
const twoOfflineBooks = async () => {
  const p = await SCREENS[1].open(pair()), t = await WHOSE.get(p)!.page(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore && !!window.StudyHubNotes", "the second tab");
  for (const a of [p, t]) {
    await a.run(async () => {
      const w = window as any;
      await w.SheetStore.core();
      w.REVIEW_BOOK = await w.SheetStore.open({ id: "grades" });
    });
    await a.offline(true);
  }
  await p.run(() => { (window as any).REVIEW_BOOK.set("aaaaaaaar3", "row", { hide: 1 }); });
  const saved = await savedGradeChange(p, v => v.recs.aaaaaaaar3.f.hide === 1);
  assert.equal(saved.pend.aaaaaaaar3.f.hide, 1);
  return { p, t };
};
test("independent-v14 both offline edits stay queued for sync", async () => {
  const { p, t } = await twoOfflineBooks();
  await t.run(() => { (window as any).REVIEW_BOOK.set("aaaaaaaar4", "row", { v1: "zzsecondtab" }); });
  const v = await savedGradeChange(p, v => v.recs.aaaaaaaar4.f.v1 === "zzsecondtab");
  assert.equal(v.recs.aaaaaaaar3.f.hide, 1, "the row is hidden in the saved book");
  assert.equal(v.pend.aaaaaaaar4.f.v1, "zzsecondtab");
  assert.equal(v.pend.aaaaaaaar3?.f.hide, 1, "the hide is still queued for sync");
});
test("independent-v14 a stale tab leaving with full localStorage keeps the hidden row hidden", async () => {
  const { s, p, sent } = await oldOpen();
  none(await askAi(p, s, sent, TWO), ["zzopen cell"], "after the other tab hid the row");
  await p.run(() => {
    const b = (window as any).OPEN, original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "sheet:last:grades") throw new DOMException("full", "QuotaExceededError");
      return original.call(this, k, v);
    };
    try {
      b.set("aaaaaaaar4", "row", { v1: "zzsecondtab" });
      b.leave();
    } finally { Storage.prototype.setItem = original; }
  });
  const v = await savedGradeChange(p, v => v.recs.aaaaaaaar4.f.v1 === "zzsecondtab");
  const L = await askAi(p, s, sent, TWO);
  assert.ok(JSON.stringify(L).includes("zzsafe"));
  none(L, ["zzopen cell"], "after the fallback save");
  assert.equal(v.recs.aaaaaaaar3.f.hide, 1, "the newer hide was overwritten");
});
for (const state of ["missing", "damaged"]) test("independent-v14 unrelated autosave after the stored workbook is " + state, async () => {
  const { s, p, sent, t, hid } = await oldOpen();
  none(await askAi(p, s, sent, TWO), ["zzopen cell"], "after the other tab hid the row");
  await putBook(t, "grades", state === "missing" ? null : { ...hid(), aaaaaaaar3: "damaged" });
  none(await askAi(p, s, sent, TWO), ["zzopen cell"], state);
  await p.run(() => { (window as any).OPEN.set("aaaaaaaar4", "row", { v1: "zznewvalue" }); });
  await p.until("!window.OPEN.busy()", "autosave finished");
  const L = await askAi(p, s, sent, TWO);
  assert.ok(JSON.stringify(L).includes("zzsafe"));
  none(L, ["zzopen cell"], state + " followed by an edit on a different row");
  const draft = await savedGrades(p);
  assert.equal(draft.pend.aaaaaaaar4.f.v1, "zznewvalue", "retain the unrelated edit for sync");
  assert.equal(await p.run(() => (window as any).SheetStore.local("grades")), null);
});

test("v15 Studio clears a warm result on a revision notice and restores it on a current save", async () => {
  const s = SCREENS[1], p = await s.open(pair());
  assert.deepEqual(names(await got(p, s, "zzopen")), ["Grades"]);
  await newerSheet(p, "grades");
  await until(p, s, [], "the old match disappears without typing");
  assert.ok(names(await got(p, s, "grades")).includes("Grades"), "the title remains searchable");
  assert.deepEqual(names(await got(p, s, "zzopen")), []);
  await p.run(async () => {
    const w = window as any, b = await w.SheetStore.open({ id: "grades" });
    b.rev = 7;
    b.set("aaaaaaaar3", "row", { v1: "zzopen updated" });
  });
  await until(p, s, ["Grades"], "the current workbook is searchable again");
  assert.ok((await got(p, s))[0].text.includes("updated"));
});
test("v15 a revision notice removes a warm sidebar result without changing the filter", async () => {
  const p = await bar();
  await sift(p, SEEN + " desk");
  await listed(p, ["Budget plan", "Budget plan far"], "before the notice");
  await newerSheet(p, "ncost");
  await listed(p, ["Budget plan far"], "after the notice");
  await putBook(p, "ncost", plan(), 7);
  await back(p);
  await listed(p, ["Budget plan", "Budget plan far"], "after the new copy arrives");
});
test("v15 a late upload reply cannot erase newer fields from a different tab", async () => {
  const { p, t } = await twoOfflineBooks();
  await p.run(() => {
    const w = window as any, b = w.REVIEW_BOOK, original = window.fetch;
    window.fetch = (url, o) => String(url).startsWith("/api/sheets?") && o?.method === "POST"
      ? new Promise<Response>(ok => { w.REPLY = () => ok(Response.json({ rev: 1 })); })
      : original(url, o);
    b.online = true;
    w.UPLOADING = b.flush();
  });
  await p.until("!!window.REPLY", "the upload started");
  await t.run(() => { (window as any).REVIEW_BOOK.set("aaaaaaaar3", "row", { hide: 0, v2: "zzlate" }); });
  await savedGradeChange(p, v => v.pend.aaaaaaaar3?.f.v2 === "zzlate");
  await p.run(async () => { const w = window as any; w.REPLY(); await w.UPLOADING; });
  const saved = await savedGradeChange(p, v => v.rev === 1);
  assert.deepEqual(saved.pend.aaaaaaaar3.f, { hide: 0, v2: "zzlate" });
  assert.equal(saved.recs.aaaaaaaar3.f.hide, 0);
});

/* A device has told Studio that the account has a newer workbook.
   The stored revision hasn't caught up. No real AI request is sent. */
for (const where of ["reload", "new Studio tab", "Home"]) test("v15-review remembered revision after " + where, async () => {
  const studio = SCREENS[1], p = await studio.open(pair());
  assert.deepEqual(names(await got(p, studio, "zzopen")), ["Grades"]);
  await newerSheet(p, "grades");
  await until(p, studio, [], "the current tab excludes the outdated workbook");
  const s = where === "Home" ? SCREENS[0] : studio;
  const url = BASE + (s === studio ? "/notes?project=phys0001" : "/projects");
  const q = where === "reload" ? p : await WHOSE.get(p)!.page(url);
  if (q === p) await q.go(url);
  if (s === studio) {
    await q.until("!!window.StudyHubNotes && !!window.HubFind", "Studio startup");
    await finder(q);
  } else await q.until("!!window.HomeFind", "Home startup");
  const sent = await stub(q), matches = names(await got(q, s, "zzopen"));
  const sources = JSON.stringify(await askAi(q, s, sent, TWO));
  assert.ok(sources.includes("zzsafe"), "the safe note was sent");
  assert.deepEqual({matches, staleInAi: sources.includes("zzopen cell")}, {matches: [], staleInAi:false});
});

/* Revision notices must reach currently displayed results, including changes
   that don't update a note preview. No focus, typing or reload between checks. */
for (const s of SCREENS) test("v16 " + s.name + " drops a warm result when another tab hears a newer revision", async () => {
  const p = await s.open(pair()), t = await WHOSE.get(p)!.page(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore", "second tab");
  assert.deepEqual(names(await got(p, s, "zzopen")), ["Grades"]);
  await newerSheet(t, "grades");
  await until(p, s, [], "an outdated result disappeared");
  await t.run(async () => {
    const w = window as any, b = await w.SheetStore.open({ id: "grades" });
    b.rev = 7;
    b.set("aaaaaaaar3", "row", { v1: "zzopen current" });
  });
  await until(p, s, ["Grades"], "a newly saved result appeared");
  assert.ok((await got(p, s))[0].text.includes("current"));
  assert.deepEqual(p.errors, []);
});
test("v16 sidebar drops a hidden row after an offline save in another tab", async () => {
  const p = await bar(pair()), t = await WHOSE.get(p)!.page(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore", "second tab");
  await sift(p, "zzopen");
  await listed(p, ["Grades"], "before the hide");
  await t.offline(true);
  await t.run(async () => {
    const b = await (window as any).SheetStore.open({ id: "grades" });
    b.set("aaaaaaaar3", "row", { hide: 1 });
  });
  await savedGradeChange(p, v => v.recs.aaaaaaaar3.f.hide === 1);
  await listed(p, [], "the hidden row disappears without refocusing");
});
test("v16 delayed notices and full localStorage cannot lower the required revision", async () => {
  const s = SCREENS[1], p = await s.open(pair()), t = await tab(p);
  const R = pair().sheets.find(x => x.id === "grades")!.recs;
  await p.run(() => {
    const S = (window as any).SheetStore, old = Storage.prototype.setItem;
    Storage.prototype.setItem = () => { throw new DOMException("full", "QuotaExceededError"); };
    try {
      for (const rev of [7, 12, 9]) S.heard({ id: "grades", rev, by: "other" }, "me");
    } finally { Storage.prototype.setItem = old; }
  });
  assert.deepEqual(names(await got(p, s, "zzopen")), []);
  await putBook(t, "grades", R, 9);
  await p.go(BASE + "/notes?project=phys0001");
  await p.until("!!window.SheetStore && !!window.HubFind", "Studio returned");
  assert.equal(await p.run(() => (window as any).SheetStore.local("grades")), null);
  await putBook(t, "grades", R, 12);
  assert.ok(await p.run(() => (window as any).SheetStore.local("grades")));
});

test("v16 a newer revision learned during the final AI check excludes that workbook", async () => {
  const s = SCREENS[1], p = await s.open(pair()), sent = await stub(p), gate = await looks(p, sent);
  const t = await WHOSE.get(p)!.page(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore", "second tab");
  const n = await lastLook(p, s, sent, gate);
  await gate.arm(n);
  await askTwo(p, s);
  assert.ok(await gate.there());
  await newerSheet(t, "grades");
  await gate.go();
  await answered(p, s);
  const L = JSON.parse(sent.at(-1)!).sources;
  none(L, ["zzopen cell"], "a newer revision arrived before sending");
  assert.ok(JSON.stringify(L).includes("zzsafe"));
});
test("v16 deleting the workbook removes its revision requirement in both tabs", async () => {
  const s = SCREENS[1], p = await s.open(pair()), t = await WHOSE.get(p)!.page(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore", "second tab");
  await newerSheet(p, "grades");
  assert.deepEqual(names(await got(p, s, "zzopen")), []);
  await t.run(() => (window as any).SheetStore.drop("grades"));
  await savedGradeChange(p, v => !v);
  await putBook(t, "grades", pair().sheets.find(x => x.id === "grades")!.recs, 1);
  for (const tab of [p, t]) await tab.until(async () => !!(await (window as any).SheetStore.local("grades")), "a replacement can start at revision one");
});
test("v16 a revision learned by downloading a sheet protects readers before autosave", async () => {
  const s = SCREENS[1], p = await s.open(pair()), t = await WHOSE.get(p)!.page(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore", "second tab");
  assert.deepEqual(names(await got(p, s, "zzopen")), ["Grades"]);
  await t.run(async () => {
    const w = window as any, b = await w.SheetStore.open({ id: "grades" }), f = window.fetch;
    window.fetch = (url, opt) => String(url).startsWith("/api/sheets?")
      ? Promise.resolve(Response.json({ rev: 3, recs: { aaaaaaaar3: { k: "row", f: { hide: 1 }, s: { hide: Date.now() } } } })) : f(url, opt);
    const set = window.setTimeout;
    w.setTimeout = (fn: TimerHandler, ms: number, ...args: any[]) => set(fn, ms === 350 ? 30000 : ms, ...args);
    b.online = true;
    await b.pull();
  });
  await until(p, s, [], "another tab downloaded a newer version");
  assert.equal((await savedGrades(p)).rev, 0, "the local workbook has not been saved yet");
  assert.equal(await p.run(() => (window as any).SheetStore.local("grades")), null);
});
test("v16 without BroadcastChannel a saved offline change still invalidates another tab", async () => {
  const s = SCREENS[1], off = "window.BroadcastChannel = undefined;";
  const p = await s.open(pair(), false, off), t = await tab(p);
  await t.send("Page.addScriptToEvaluateOnNewDocument", { source: off });
  await t.go(BASE + "/notes?project=hist0001");
  await t.until("!!window.SheetStore", "second tab");
  assert.deepEqual(names(await got(p, s, "zzopen")), ["Grades"]);
  await t.run(async () => {
    const b = await (window as any).SheetStore.open({ id: "grades" });
    b.set("aaaaaaaar3", "row", { hide: 1 });
  });
  await savedGradeChange(p, v => v.recs.aaaaaaaar3.f.hide === 1);
  await until(p, s, [], "a committed change invalidates the other tab");
});

/* ---------- running them: a few at a time, each in a browser profile of its own. Never more than eight over all parts: with more they only wait for each other ---------- */
const [part, of] = (process.env.PART || "1/1").split("/").map(Number); T.splice(0, T.length, ...T.filter((t, i) => (t[0].startsWith("accounts") ? 0 : i % of) === part - 1)); /* those with accounts stay together: they read the same outbox */
let bad = 0; const left = [...T.filter((t) => t[0].startsWith("accounts")), ...T.filter((t) => !t[0].startsWith("accounts"))] /* the long ones first */, out: string[] = [];
await Promise.all(Array.from({ length: Math.max(1, Math.min(6, Math.floor(8 / of))) }, async () => { for (let t = left.shift(); t; t = left.shift()) { const [name, fn] = t, t0 = Date.now(), took = () => `(${((Date.now() - t0) / 1000).toFixed(1)} s)`; const who: Awaited<ReturnType<typeof B.person>>[] = []; try { await OPEN.run(who, fn); out.push(`✔ ${name} ${took()}`); } catch (e) { bad++; out.push(`✖ ${name} ${took()}\n  ${e instanceof Error ? e.message.slice(0, 600) : e}`); } await Promise.all(who.map((x) => x.close())); } }));
console.log(out.sort((a, b) => a.slice(2) < b.slice(2) ? -1 : 1).join("\n")); console.log(bad ? `${bad} of ${T.length} failed` : `all ${T.length} passed (${B.version})`); await B.close(); process.exit(bad ? 1 : 0);
