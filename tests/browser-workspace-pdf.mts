/* What is inside PDFs, in the search on Home and in Studio, as someone uses it: real PDFs, the real index, both pages and the real viewer. Needs a server with a production build and a data folder of its own (docs/DEVELOPING.md):
     OUTBOX=<its data folder>/outbox node tests/browser-workspace-pdf.mts http://localhost:3199 [words of the tests to run]
   PART=1/3 runs the first of three parts, so that they can go side by side. Without OUTBOX the tests with accounts are left out: their sign-up codes are read there. SHOTS=<folder> keeps pictures of both pages.
   Everything goes through a door that writes down what each page asks for, and can be shut. What the AI would get is caught in the browser (Page.stub), and Chrome itself knows no address but this computer (chrome.mts).
   zzonlypdf is a word that is in PDFs and nowhere else, and never typed: wherever it turns up, the words of a PDF have gone there */
import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { readdir, readFile, stat } from "node:fs/promises";
import http from "node:http";
import type { AddressInfo, Socket } from "node:net";
import path from "node:path";
import { chrome, wait, type Page } from "./chrome.mts";
import { fonts, quartz, word } from "./khmer-pdf.mts";
import { T, pdf, picture, type Made } from "./pdf-make.mts";
import { box as item, fill, note, workspace, type Fixture } from "./workspace.mts";

type Any = Record<string, any>;
declare const HubFiles: any, HubPdfSearch: any; /* of the page */
const TO = new URL(process.argv[2] || "http://localhost:3199"), ONLY = process.argv.slice(3).join(" "), OUT = process.env.OUTBOX, SHOTS = process.env.SHOTS, B = await chrome(), L: [string, () => Promise<void>][] = [];
const test = (name: string, fn: () => Promise<void>) => { if (name.includes(ONLY)) L.push([name, fn]); };

/* ---------- a door for each test, and who came through it ---------- */
type Who = Awaited<ReturnType<typeof B.person>>;
interface Door { asked: { what: string; body: string }[]; base: string; shut: boolean; no: RegExp | null; people: Who[]; end: () => void }
const AT = new AsyncLocalStorage<Door>(), here = () => AT.getStore()!, WHOSE = new Map<Page, Who>();
async function door(): Promise<Door> {
  const open = new Set<Socket>(), D: Door = { asked: [], base: "", shut: false, no: null, people: [], end: () => { server.close(); open.forEach((s) => s.destroy()); } };
  const server = http.createServer((q, r) => { const body: Buffer[] = []; q.on("data", (b) => body.push(b)); q.on("end", () => { const b = Buffer.concat(body); D.asked.push({ what: `${q.method} ${q.url}`, body: b.toString("latin1") }); if (D.shut || D.no?.test(q.url!)) return void q.socket.destroy(); const out = http.request({ host: TO.hostname, port: TO.port, path: q.url, method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode!, a.headers); a.pipe(r); }); out.on("error", () => r.destroy()); out.end(b); }); });
  server.on("connection", (s) => { open.add(s); s.on("close", () => open.delete(s)); }); await new Promise<void>((ok) => server.listen(0, ok)); D.base = `http://localhost:${(server.address() as AddressInfo).port}`; return D;
}
/* what a test can look at without anything in the page for it: what Studio has open (APP), the words that came up and went (TOLD), and every text the search has shown, if only for a moment (SEEN) */
const PEEK = `Object.defineProperty(window, "NotesApp", { configurable: true, set(v) { const part = v.part; let first = true; v.part = (f) => part((App) => { if (first) { first = false; window.APP = App; } f(App); }); Object.defineProperty(window, "NotesApp", { value: v, writable: true }); } });
  try { localStorage.setItem("hub-welcomed", "1"); localStorage.setItem("hub-news", '"9999"'); } catch (e) { /* a page without storage */ } window.TOLD = []; window.SEEN = new Set(); new MutationObserver((L) => { L.forEach((m) => m.addedNodes.forEach((n) => { if (n.classList && n.classList.contains("toast")) TOLD.push(n.textContent); })); document.querySelectorAll("#hits [role=option], #say, .fd-l [role=option], .fd-say").forEach((e) => { if (e.textContent.trim()) SEEN.add(e.textContent); }); }).observe(document, { childList: true, subtree: true, characterData: true });`;
/* the engine of a page, with a hand on it: RIG.how answers in its place, and RIG.calls says what it was asked */
const RIG = `addEventListener("DOMContentLoaded", () => { const real = HubPdfSearch.search; window.RIG = { how: null, calls: [], real }; HubPdfSearch.search = (q, o) => { o = o || {}; RIG.calls.push({ q, project: o.projectId, cursor: o.cursor || "", signal: o.signal }); return RIG.how ? RIG.how(q, o, real) : real(q, o); }; });`;
interface Open { who?: Who; w?: Fixture | null; phone?: boolean; first?: string; size?: [number, number]; look?: { dark?: boolean; calm?: boolean } }
async function open(at: string, o: Open = {}): Promise<Page> {
  const who = o.who || (await B.person()), p = await who.page(`${here().base}/robots.txt`); WHOSE.set(p, who); if (!o.who) { here().people.push(who); if (o.w !== null) await fill(p, o.w || workspace()); }
  await p.size(...(o.size || (o.phone ? [390, 844] : [1280, 820]) as [number, number]), !!o.phone); if (o.look) await p.look(o.look); for (const source of [PEEK, RIG, o.first || ""]) if (source) await p.send("Page.addScriptToEvaluateOnNewDocument", { source });
  await p.go(here().base + at); await ready(p); return p;
}
const ready = (p: Page) => p.until("!!(window.HubPdfSearch && window.HubFiles && document.readyState === 'complete' && (!/notes/.test(location.pathname) || (window.StudyHubNotes && window.HubFind)) && (!/projects/.test(location.pathname) || (window.HomeFind && document.querySelector('.ob'))))", "the page is there");
const until = async <R extends unknown>(fn: () => Promise<R>, good: (v: R) => boolean, what: string, ms = 20000): Promise<R> => { let v!: R; for (const t = Date.now(); Date.now() - t < ms;) { v = await fn(); if (good(v)) return v; await wait(50); } throw new Error(`never happened: ${what}; last: ${JSON.stringify(v)?.slice(0, 1500)}`); };

/* ---------- PDFs ---------- */
const plain = (...pages: string[]) => pdf(pages.map((s) => ({ c: s.split("\n").map((l, i) => T(60, 720 - i * 20, l)).join("") })));
const LAW = "Newton's second law", many = (n: number, f: (i: number) => string) => plain(...Array.from({ length: n }, (_, i) => f(i + 1)));
/** A textbook: the law is on page 42, far down, and zzonlypdf next to it. */
const textbook = () => many(45, (i) => (i === 42 ? `${"A line about something else.\n".repeat(24)}On zzonlypdf we see that ${LAW} gives the net force.\nAnd one more line.` : `Page number ${i} is about kinematics.`));
interface File { id: string; name?: string; data: Buffer; folder?: string; created?: number }
const put = (p: Page, ...F: File[]) => p.run(async (F: { id: string; name: string; data: string; folder: string; created: number }[]) => { for (const f of F) { const b = Uint8Array.from(atob(f.data), (c) => c.charCodeAt(0)), now = Date.now(); await HubFiles.put({ id: f.id, name: f.name, type: "application/pdf", size: b.length, folder: f.folder, created: f.created || now, updated: now, trashed: 0, blob: new Blob([b], { type: "application/pdf" }) }); } HubFiles.on?.(); /* the page lists its files again, as it does after an upload */ }, F.map((f) => ({ id: f.id, name: f.name || `${f.id}.pdf`, data: f.data.toString("base64"), folder: f.folder ?? "phys0001", created: f.created || 0 })));
const api = <R extends unknown = any>(p: Page, fn: string, ...a: unknown[]): Promise<R> => p.run(async (fn: string, a: unknown[]) => (await (HubPdfSearch as any)[fn](...a)) ?? null, fn, a);
const is = (p: Page, id: string, want: string) => until(async () => (await api(p, "getDocumentStatus", id)).state, (s) => s === want, `${id} is ${want}`);
const meta = (p: Page, id: string, m: Any) => p.run((id: string, m: Any) => HubFiles.meta(id, { ...m, updated: Date.now() }), id, m);
/** A page with the index on and these PDFs in it. */
async function shelf(at: string, F: File[], o: Open = {}): Promise<Page> { const p = await open(at, o); await api(p, "enable"); await put(p, ...F); for (const f of F) await is(p, f.id, "indexed"); return p; }
const tab = async (p: Page, at = "/projects") => open(at, { who: WHOSE.get(p)! });

/* ---------- the search, the same for both pages ---------- */
interface Row { name: string; text: string; side: string; key: string; marks: string[]; on: boolean }
const rows = (p: Page): Promise<Row[]> => p.run(() => { const home = !!document.querySelector("#hits"); return [...document.querySelectorAll<HTMLElement>("#hits:not([hidden]) [role=option], dialog.fd .fd-l:not([hidden]) [role=option]")].map((e) => { const s = e.querySelector(home ? "small" : ".fd-x")?.cloneNode(true) as HTMLElement | undefined; s?.querySelector("i")?.remove(); return { name: (e.querySelector("b")?.textContent || "").trim(), text: e.textContent!.replace(/\s+/g, " "), side: s?.textContent || "", key: e.dataset.key || "", marks: [...(s?.querySelectorAll("mark") || [])].map((m) => m.textContent!), on: e.getAttribute("aria-selected") === "true" }; }); });
const say = (p: Page): Promise<string> => p.run(() => (document.querySelector("#say, .fd-say")?.textContent || "").replace(/\s+/g, " ").trim());
const pdfs = (R: Row[]) => R.filter((r) => r.key.startsWith("pdf/")), others = (R: Row[]) => R.filter((r) => !r.key.startsWith("pdf/") && !/^(Ask AI$|New note|Search more PDFs|Searching PDFs|Show |Try PDFs)/.test(r.name));
const BAR = "#find #q, dialog.fd input";
async function finder(p: Page) { /* one that was just closed is there for a moment */ await p.until(() => { const d = document.querySelector<HTMLDialogElement>("dialog.fd"); return !d || d.open; }, "the closed search is gone"); if (!(await p.run(() => /notes/.test(location.pathname))) || (await p.run(() => !!document.querySelector("dialog.fd")))) return; await p.run(() => (window as any).APP.findHere()); await p.until(() => document.querySelector("dialog.fd"), "the search is open"); }
async function type(p: Page, v: string) { await finder(p); await p.run((s: string) => { const q = document.querySelector<HTMLInputElement>(s)!; q.focus(); q.select(); }, BAR); await p.type(v); }
/** What is shown once nothing goes on any more, and once it stands still. */
async function settle(p: Page) { let was = "", same = 0, R: Row[] = []; for (let i = 0; i < 300 && same < 4; i++) { await wait(50); R = await rows(p); const s = await say(p), now = JSON.stringify(R); same = now === was && /\bresults?\b|No matches|Nothing found/.test(s) && !/Searching/.test(s) ? same + 1 : 0; was = now; } if (same < 4) assert.fail(`the search never came to an end: ${await say(p)}; ${await p.run(() => JSON.stringify({ at: location.href, focus: document.activeElement?.outerHTML.slice(0, 120), q: [...document.querySelectorAll<HTMLInputElement>("#find #q, dialog.fd input")].map((e) => e.value), dialogs: [...document.querySelectorAll("dialog[open]")].map((d) => d.className) }))}`); return R; }
const search = async (p: Page, v: string) => { await type(p, v); return settle(p); };
const click = (p: Page, key: string) => p.run((k: string) => { const e = [...document.querySelectorAll<HTMLElement>("#hits [role=option], .fd-l [role=option]")].find((x) => x.dataset.key === k); if (!e) throw new Error(`no row ${k}`); e.click(); }, key);
const named = (R: Row[], s: string | RegExp) => { const r = R.find((x) => (typeof s === "string" ? x.name === s : s.test(x.name))); assert.ok(r, `no row ${s}: ${R.map((x) => x.name).join(", ")}`); return r; };
/** Can the first marked words of a row be read, or are they cut off? */
const readable = (p: Page, key: string): Promise<boolean> => p.run((k: string) => { const e = [...document.querySelectorAll<HTMLElement>("#hits [role=option], .fd-l [role=option]")].find((x) => x.dataset.key === k)!, s = e.querySelector("small:has(mark), .fd-x:has(mark)")!, m = s.querySelector("mark")!.getClientRects()[0], r = s.getBoundingClientRect(); return !!m && m.height > 0 && m.top >= r.top - 1 && m.bottom <= r.bottom + 1 && m.left >= r.left - 1 && m.right <= r.right + 1; }, key);
/** What someone who can't see the rows hears of them. */
const spoken = async (p: Page): Promise<string[]> => ((await p.send("Accessibility.getFullAXTree")).nodes as Any[]).filter((n) => n.role?.value === "option" && !n.ignored).map((n) => n.name?.value || "");
const toast = (p: Page, t: RegExp) => p.until((s: string) => new RegExp(s).test((window as any).TOLD.join(" ")), `a toast ${t}`, t.source);
const seen = (p: Page): Promise<string> => p.run(() => [...(window as any).SEEN].join("\n"));

/* ---------- the viewer ---------- */
interface Shown { file: string; page: number; marked: string; seen: boolean; open: boolean; address: string }
const shown = (p: Page): Promise<Shown> => p.run(() => { const H = [...((CSS as any).highlights.get("pv-q-y") || [])] as Range[], r = H[0]?.getBoundingClientRect(), b = document.querySelector("#viewer .pv-sc")?.getBoundingClientRect(); return { file: document.querySelector('#viewer [data-fv="name"]')?.textContent || "", page: +(document.querySelector<HTMLInputElement>("#viewer .pv-pg input")?.value || 0), marked: H.map((x) => x.toString()).join("|").replace(/\s+/g, " "), seen: !!r && !!b && r.height > 0 && r.top >= b.top && r.bottom <= b.bottom, open: !document.querySelector<HTMLElement>("#viewer")?.hidden, address: location.href }; });
/** It is open on this page, and these words are marked and can be seen. */
const lands = (p: Page, page: number, words: string) => until(() => shown(p), (s) => s.page === page && s.marked.replace(/\|/g, "") === words && s.seen, `page ${page} with "${words}"`);
const studio = (p: Page) => p.until("location.pathname === '/notes' && !!window.APP && !!window.StudyHubNotes", "Studio is there");
const AI = /\/api\/(ask|notes-ai|ai)/, STUB = 'data: {"t":"An answer."}\n\n';
/** The law, in everything there is: a note, a highlight, a task and a slide next to the PDF. */
const lawful = (): Fixture => { const w = workspace(); w.local["hub-note-nlaw"] = note("nlaw", "Week notes", `<p>Remember ${LAW} for the test.</p>`); const d = w.local["hub-deck-ndeck"] as Any; d.pages[2].doc.items.push(item("law", { text: `${LAW} on a slide`, x: 100, y: 500, w: 900 })); return w; };

/* ---------- one list ---------- */
for (const [at, where] of [["/projects", "home"], ["/notes?project=phys0001", "studio"]] as const) {
  test(`${where}: one list with a note, an unfinished task, a slide and page 42 of a PDF, and it opens there`, async () => {
    const p = await shelf(at, [{ id: "book", name: "Physics for scientists.pdf", data: textbook(), folder: "week0003" }], { w: lawful() }), R = await search(p, LAW), N = others(R).map((r) => r.name);
    for (const n of ["Week notes", "Lab report", "Entropy talk", "Reading notes", "Waves lesson"]) assert.ok(N.includes(n), `${n} in ${N}`); const [x, ...more] = pdfs(R); assert.equal(more.length, 0); assert.equal(x.name, "Physics for scientists.pdf"); assert.match(x.text, /PDF · p\. 42/); assert.match(x.text, /Week 3/); if (where === "home") assert.match(x.text, /Physics \/ Week 3/); assert.deepEqual(x.marks, [LAW]); assert.match(x.side, /see that Newton's second law gives/); assert.ok(await readable(p, x.key), "the marked words aren't cut off"); assert.match(await say(p), /^\d+ results\./);
    const heard = (await spoken(p)).find((s) => s.startsWith("Physics for scientists.pdf")); assert.match(heard || "", /^Physics for scientists\.pdf .*PDF · p\. 42( |$)/, `what is read out: ${heard}`); assert.ok(heard!.includes(`see that ${LAW}`));
    if (SHOTS) await p.shot(`${SHOTS}/${where}.png`); await click(p, x.key); if (where === "home") await studio(p); const s = await lands(p, 42, LAW); assert.equal(s.file, "Physics for scientists.pdf"); assert.equal(s.address, `${here().base}/notes`, "nothing of it stays in the address"); if (SHOTS) await p.shot(`${SHOTS}/${where}-passage.png`);
    await p.press("Shift"); assert.equal((await shown(p)).marked, LAW); await p.run(() => document.querySelector("#viewer .pv-sc")!.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }))); await until(() => shown(p), (s) => !s.marked, "the mark goes at the next click"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: names and titles come first, then whole phrases before scattered words, and it doesn't depend on who answers first`, async () => {
    const F = [{ id: "phrase", data: plain("we study angular momentum here") }, { id: "words", data: plain("momentum can be angular sometimes") }, { id: "named", name: "angular momentum.pdf", data: plain("nothing about it") }], w = workspace(); w.local["hub-note-nt"] = note("nt", "Angular momentum", "<p>Empty</p>"); w.local["hub-note-nb"] = note("nb", "Spinning", "<p>about angular momentum too</p>"); w.local["hub-note-nw"] = note("nw", "Apart", "<p>momentum that is angular</p>");
    const p = await shelf(at, F, { w }), order = (R: Row[]) => R.filter((r) => !/^(Ask|New note)/.test(r.name)).map((r) => (r.key.startsWith("pdf/") ? `pdf:${r.key.split("/")[1]}` : r.name)), one = order(await search(p, "angular momentum")); assert.deepEqual(one.slice(0, 2).sort(), ["Angular momentum", "angular momentum.pdf"]); assert.deepEqual(one.slice(2, 4).sort(), ["Spinning", "pdf:phrase"]); assert.deepEqual(one.slice(4).sort(), ["Apart", "pdf:words"]);
    await p.run(() => { (window as any).RIG.how = async (q: string, o: any, real: any) => { const r = await real(q, o); await new Promise((ok) => setTimeout(ok, 400)); return r; }; }); await search(p, "xx"); assert.deepEqual(order(await search(p, "angular momentum")), one, "PDFs last"); assert.equal(new Set((await rows(p)).map((r) => r.key)).size, (await rows(p)).length, "no row twice"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: a PDF takes three rows, the others come when asked for, each once, and the last one opens`, async () => {
    const p = await shelf(at, [{ id: "long", data: many(40, (i) => `the quokka eats on page ${i}\n${"It is a small animal of the west.\n".repeat(25)}and a quokka sleeps there`) }, { id: "short", data: plain("one quokka only") }]), R = await search(p, "quokka"); assert.equal(pdfs(R).filter((r) => r.key.includes("/long/")).length, 3); assert.equal(pdfs(R).filter((r) => r.key.includes("/short/")).length, 1, "the short one isn't crowded out"); const more = named(R, /^Show \d+ more matches$/);
    await click(p, more.key); const S = await settle(p), at3 = pdfs(R).filter((r) => r.key.includes("/long/"))[2].key; assert.ok(pdfs(S).length > 6, `${pdfs(S).length}`); assert.equal(new Set(S.map((r) => r.key)).size, S.length, "no row twice"); const on = S.find((r) => r.on); assert.ok(on && on.key.startsWith("pdf/long/") && on.key !== at3, `the first new one is chosen: ${on?.key}`);
    /* to the very last one: whatever row leads on */
    const had = new Set<string>(); for (let i = 0; i < 60; i++) { const R = await settle(p); pdfs(R).forEach((r) => had.add(r.key)); const go = R.find((r) => /^Show \d+ more match|^\d+ more$|^More$|^Search more PDFs$/.test(r.name)); if (!go) break; await click(p, go.key); } assert.equal([...had].filter((k) => k.includes("/long/")).length, 80, "each passage once");
    const T = await rows(p), last = pdfs(T).filter((r) => /p\. 40(?!\d)/.test(r.text)).at(-1); if (!last) return assert.fail("the last page can't be seen"); await click(p, last.key); if (where === "home") await studio(p); await lands(p, 40, "quokka"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: off, it searches what it did before, and loads and keeps nothing of PDFs`, async () => {
    const p = await open(at); await put(p, { id: "secret", name: "Optics.pdf", data: plain("zzonlypdf refraction") }); const R = await search(p, "optics"); assert.deepEqual(others(R).map((r) => r.name), ["Optics.pdf"]); assert.ok(R.every((r) => !r.key.startsWith("pdf/"))); assert.match(await say(p), /To search inside PDFs, turn on PDF search in Settings/); assert.deepEqual(pdfs(await search(p, "refraction")), []); assert.ok(others(await search(p, LAW)).some((r) => r.name === "Reading notes"), "a saved highlight");
    assert.equal(await p.run(() => (window as any).RIG.calls.length), 0); assert.equal(await p.run(async () => (await indexedDB.databases()).some((d) => d.name === "hub-pdf-search")), false); assert.deepEqual(await p.run(() => performance.getEntriesByType("resource").map((e) => new URL(e.name).pathname).filter((u) => /pdf-(?!make)|viewers\/pdf/.test(u)).sort()), ["/features/pdf-search/pdf-find.js", "/features/pdf-search/pdf-search.js"]); assert.deepEqual(p.errors, []);
  });
  test(`${where}: turned on, paused, cleared, read again and turned off in another tab, while the search is open`, async () => {
    const p = await open(at), t = await tab(p); await put(t, { id: "old", data: plain("the marmot whistles"), created: Date.now() - 1e7 }); assert.deepEqual(pdfs(await search(p, "marmot")), []);
    await api(t, "enable"); await until(() => say(p), (s) => /Some PDFs aren.t indexed/.test(s), "it says that some are missing"); assert.deepEqual(pdfs(await rows(p)), []); await api(t, "indexAvailable"); await until(() => rows(p), (R) => pdfs(R).length === 1, "an older one is found once it was read");
    await api(t, "pauseIndexing"); await put(t, { id: "new", data: plain("another marmot") }); await until(() => say(p), (s) => /paused/.test(s), "paused, and one is missing"); assert.equal(pdfs(await rows(p)).length, 1, "what was read can still be found"); await api(t, "resumeIndexing"); await until(() => rows(p), (R) => pdfs(R).length === 2, "the new one too");
    await api(t, "clearDocumentIndex", "old"); await until(() => rows(p), (R) => pdfs(R).length === 1 && pdfs(R)[0].key.includes("/new/"), "one is cleared"); await api(t, "clearAllPdfIndexes"); await until(() => rows(p), (R) => pdfs(R).length === 0, "all are cleared"); await wait(700); assert.deepEqual(pdfs(await settle(p)), []); await api(t, "indexAvailable"); await until(() => rows(p), (R) => pdfs(R).length === 2, "read again");
    await api(t, "disable"); await until(() => rows(p), (R) => pdfs(R).length === 0, "off"); await until(() => say(p), (s) => !/indexed/.test(s), "and it says no more of it"); await api(t, "enable"); await api(t, "indexAvailable"); await until(() => rows(p), (R) => pdfs(R).length === 2, "on again"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: a file that is renamed, replaced, moved, thrown away, brought back and deleted while it is shown`, async () => {
    const p = await shelf(at, [{ id: "f", name: "Before.pdf", data: plain("first page", "the ocelot is here") }]), t = await tab(p), one = async () => pdfs(await rows(p))[0]; await search(p, "ocelot"); assert.equal((await one()).name, "Before.pdf");
    await meta(t, "f", { name: "After.pdf" }); await until(one, (r) => r?.name === "After.pdf", "its new name"); await meta(t, "f", { folder: "week0003" }); await until(one, (r) => !!r && /Week 3/.test(r.text), "its new folder");
    await p.run(() => { const S = (window as any).SEEN; S.clear(); }); await t.run(async (d: string) => { await HubFiles.write("f", new Blob([Uint8Array.from(atob(d), (c) => c.charCodeAt(0))], { type: "application/pdf" })); }, plain("now the", "only", "ocelot on three").toString("base64")); await until(one, (r) => !!r && /p\. 3/.test(r.text), "what it says now"); assert.match((await one()).side, /ocelot on three/);
    await meta(t, "f", { trashed: Date.now() }); await until(one, (r) => !r, "gone with the trash", 3000); await meta(t, "f", { trashed: 0 }); await until(one, (r) => !!r, "back"); await t.run(() => HubFiles.del("f")); await until(one, (r) => !r, "deleted", 3000); assert.deepEqual(p.errors, []);
  });
  test(`${where}: keys: the arrows reach it, Enter opens it, and what is chosen stays chosen while more comes in`, async () => {
    const p = await shelf(at, [{ id: "k", data: plain("nothing", "the wombat digs") }], { w: (() => { const w = workspace(); w.local["hub-note-nz"] = note("nz", "Digging", "<p>a wombat in a note</p>"); w.local["hub-note-ny"] = note("ny", "Wombat", "<p>its own</p>"); return w; })() });
    await p.run(() => { (window as any).RIG.how = async (q: string, o: any, real: any) => { await new Promise<void>((ok) => { (window as any).RIG.go = ok; }); return real(q, o); }; }); await type(p, "wombat"); await until(() => rows(p), (R) => R.some((r) => r.name === "Digging"), "notes don't wait for PDFs"); for (let i = 0; i < 9 && !(await rows(p)).find((r) => r.name === "Digging")!.on; i++) await p.press("ArrowDown"); assert.ok((await rows(p)).find((r) => r.name === "Digging")!.on);
    await p.until("!!RIG.go", "the engine was asked"); await p.run(() => { (window as any).RIG.how = null; (window as any).RIG.go(); }); const R = await settle(p); assert.equal(pdfs(R).length, 1); assert.deepEqual(R.filter((r) => r.on).map((r) => r.name), ["Digging"]); for (let i = 0; i < 9 && !pdfs(await rows(p))[0].on; i++) await p.press("ArrowDown"); assert.ok(pdfs(await rows(p))[0].on); assert.ok(await p.run((s: string) => { const q = document.querySelector(s)!, e = document.getElementById(q.getAttribute("aria-activedescendant") || "-"); return document.activeElement === q && e?.getAttribute("aria-selected") === "true" && /k\.pdf/.test(e.textContent || ""); }, BAR), "it is said to who can't see it");
    await p.press("Enter"); if (where === "home") await studio(p); await lands(p, 2, "wombat"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: the AI is never asked by a search, and gets nothing of a PDF when it is asked`, async () => {
    const p = await shelf(at, [{ id: "ai", name: "harmless name.pdf", data: plain("zzonlypdf says the xylophone is loud") }], { w: (() => { const w = workspace(); w.local["hub-note-nx"] = note("nx", "Instruments", "<p>A xylophone has bars.</p>"); return w; })() }), sent = await p.stub("/api/(ask|notes-ai|ai)", STUB); await p.run(() => { (window as any).RIG.how = async (q: string, o: any, real: any) => { await new Promise<void>((ok) => { (window as any).RIG.go = ok; }); return real(q, o); }; });
    await type(p, "the xylophone"); await p.until("!!RIG.go", "the engine was asked"); for (let i = 0; i < 3; i++) { await p.press("Enter"); await wait(60); } assert.equal(sent.length, 0, "Enter while it searches"); assert.ok(await p.run(() => !document.querySelector(".aa-q")), "nothing waits to be asked either"); await p.run(() => { (window as any).RIG.how = null; (window as any).RIG.go(); }); assert.equal(pdfs(await settle(p)).length, 1); await wait(300); assert.equal(sent.length, 0, "and not afterwards");
    if (where === "home") await click(p, "ask"); else await p.run(() => document.querySelector<HTMLElement>("dialog.fd form button")!.click()); await until(async () => sent.length, (n) => n > 0, "the AI was asked"); await wait(500); assert.ok(sent.join().includes("xylophone")); for (const s of sent) assert.ok(!/zzonlypdf|harmless|is loud/.test(s), s.slice(0, 600));
    const kept = await p.run(async () => { const out: Record<string, string> = { local: JSON.stringify({ ...localStorage }), session: JSON.stringify({ ...sessionStorage }), address: location.href, state: JSON.stringify(history.state) }, done = (r: IDBRequest) => new Promise<any>((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }); for (const { name } of await indexedDB.databases()) { if (name === "hub-pdf-search") continue; const d = await done(indexedDB.open(name!)); for (const s of d.objectStoreNames) out[`${name}/${s}`] = JSON.stringify(await done(d.transaction(s).objectStore(s).getAll())); d.close(); } return out; }); for (const k in kept) assert.ok(!/zzonlypdf/.test(kept[k]), k); assert.deepEqual(here().asked.filter((a) => /zzonlypdf|xylophone/.test(a.what + a.body)).map((a) => a.what), [], "nothing of it went to the server"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: searching and opening ask the network for nothing but scripts`, async () => {
    const p = await shelf(at, [{ id: "n", data: plain("zzonlypdf near the capybara") }]); await wait(2500); const n = here().asked.length; await search(p, "capybara"); await search(p, "near the"); const r = pdfs(await search(p, "capybara"))[0]; await wait(300); const A = here().asked.slice(n).map((a) => a.what); assert.deepEqual(A.filter((a) => !/^GET \/(features|shared|viewers|_next|fonts)\/[\w./-]+$/.test(a)), []); await click(p, r.key); if (where === "home") await studio(p); await lands(p, 1, "capybara"); assert.deepEqual(here().asked.slice(n).filter((a) => /^POST|\/api\/files|zzonlypdf|capybara|pdf=/.test(`${a.what} ${a.body}`)).map((a) => a.what), []);
  });
  test(`${where}: short words, punctuation, a formula, a line end and something that looks like HTML`, async () => {
    const p = await shelf(at, [{ id: "t", data: plain("The force F = ma holds (always).\nIt is a well known re-\nsult of <b>bold</b> mechanics, e.g. co-operation.\nA line that ends\nin the middle of a phrase.") }]), ask = async (q: string) => pdfs(await search(p, q)); assert.deepEqual(await ask("ma"), []); assert.match(await say(p), /type 3 characters or more/); assert.ok(others(await search(p, "we")).length > 0, "the rest finds two letters as before");
    for (const [q, want] of [["F = ma", "F = ma"], ["(always)", "(always)"], ["<b>bold</b>", "<b>bold</b>"], ["ends in the middle", "ends in the middle"], ["co-operation", "co-operation"], ["known result of", "known result of"]]) { const L = await ask(q); assert.equal(L.length, 1, q); assert.equal(L[0].marks.join("").replace(/\s+/g, " "), want, q); } assert.equal(await p.run(() => document.querySelectorAll("#hits b b, .fd-l b b, .fd-x b, #hits small b").length), 0, "it is text"); const two = (await ask("mechanics force"))[0]; assert.deepEqual(two.marks.map((m) => m.toLowerCase()), ["force", "mechanics"]);
  });
  test(`${where}: letters that aren't finished search nothing, and Enter asks nobody`, async () => {
    const p = await shelf(at, [{ id: "c", data: plain("the platypus") }]), sent = await p.stub("/api/(ask|notes-ai|ai)", STUB); await search(p, "zzz"); const n = await p.run(() => (window as any).RIG.calls.length); await p.run((s: string) => { const q = document.querySelector<HTMLInputElement>(s)!; q.value = "platy"; q.dispatchEvent(new InputEvent("input", { bubbles: true, isComposing: true })); q.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true, isComposing: true })); }, BAR); await wait(300); assert.equal(await p.run(() => (window as any).RIG.calls.length), n); assert.deepEqual(sent, []); await p.run((s: string) => { const q = document.querySelector<HTMLInputElement>(s)!; q.value = "platypus"; q.dispatchEvent(new CompositionEvent("compositionend", { bubbles: true })); }, BAR); assert.equal(pdfs(await settle(p)).length, 1);
  });
  test(`${where}: an engine that fails, never answers, or runs in circles: the rest is there, it says so, and the next words work`, async () => {
    const w = workspace(); w.local["hub-note-nq"] = note("nq", "Birds", "<p>a toucan in a note</p>"); const p = await shelf(at, [{ id: "r", data: plain("the toucan", "a toucan again") }], { w }), rig = (how: string) => p.run(`RIG.how = ${how}`);
    await rig("() => Promise.reject(new Error('broken'))"); let R = await search(p, "toucan"); assert.deepEqual([others(R).map((r) => r.name), pdfs(R).length], [["Birds"], 0]); assert.match(await say(p), /PDFs couldn.t be searched right now/); await rig("null"); await click(p, named(R, "Try PDFs again").key); await until(() => rows(p), (R) => pdfs(R).length === 2, "another try");
    await search(p, "zzz"); await rig("() => new Promise(() => {})"); await type(p, "toucan"); await until(() => rows(p), (R) => others(R).length === 1, "the note is there at once", 1500); await until(() => say(p), (s) => /Searching PDFs/.test(s), "it says that it is busy"); await until(() => say(p), (s) => /couldn.t be searched/.test(s), "and not for ever", 9000); await rig("null"); assert.equal(pdfs(await search(p, "the toucan")).length, 1);
    await search(p, "zzz"); await rig("async (q, o, real) => ({ ...(await real(q, o)), hasMore: true, partial: true, nextCursor: 'same' })"); R = await search(p, "toucan"); assert.equal(pdfs(R).length, 2); assert.match(await say(p), /Not all pages of PDFs were searched/); assert.ok((await p.run(() => (window as any).RIG.calls.filter((c: any) => c.q === "toucan" && c.cursor === "same").length)) <= 2); await rig("(q, o, real) => real(q, o).then((r) => (o.cursor ? r : { ...r, hasMore: true, nextCursor: 'no cursor of yours' }))"); await search(p, "zzz"); R = await search(p, "toucan"); assert.equal(pdfs(R).length, 2, "a cursor that is no good"); await rig("null"); await search(p, "zzz"); assert.equal(pdfs(await search(p, "toucan")).length, 2); assert.doesNotMatch(await say(p), /Not all/); assert.deepEqual(p.errors, []);
  });
  test(`${where}: pages that bring nothing at first: no final zero, and more when asked, with the keyboard`, async () => {
    const p = await shelf(at, [{ id: "late", data: plain("x", "the axolotl") }]), sent = await p.stub("/api/(ask|notes-ai|ai)", STUB); await p.run(() => { let n = 0; (window as any).RIG.how = async (q: string, o: any, real: any) => { const r = await real(q, { ...o, cursor: undefined }); return q !== "axolotl" || n >= 14 ? r : { ...r, hits: [], partial: true, hasMore: false, nextCursor: `c${++n}` }; }; });
    const R = await search(p, "axolotl"); assert.deepEqual(pdfs(R), []); assert.match(await say(p), /Nothing found so far/); named(R, "Search more PDFs"); for (let i = 0; i < 9 && (await rows(p)).find((r) => r.on)?.name !== "Search more PDFs"; i++) await p.press("ArrowDown"); await p.press("Enter"); const S = await until(() => rows(p), (R) => pdfs(R).length === 1, "what comes later is found"); assert.ok(pdfs(S)[0].on, "and it is the one that is chosen"); assert.deepEqual(sent, []); await p.press("Enter"); if (where === "home") await studio(p); await lands(p, 2, "axolotl");
  });
  test(`${where}: the way on to more PDFs is there at once, also with much else to show, and so is another try`, async () => {
    const w = workspace(); for (let i = 0; i < 60; i++) w.local[`hub-note-many${i}`] = note(`many${i}`, `Something ${i}`, `<p>A quokka, number ${i}.</p>`); const p = await shelf(at, Array.from({ length: 12 }, (_, d) => ({ id: `q${d}`, name: `Book ${d}.pdf`, data: many(12, (i) => `The quokka of page ${i}`) })), { w });
    const names = async () => (await rows(p)).map((r) => r.name || r.text.trim()), R = await search(p, "quokka"), had = new Set(pdfs(R).map((r) => r.key)), before = (await p.run(() => (window as any).RIG.calls.length)) as number; assert.ok((await names()).some((n) => /^\d+ more$/.test(n)), "there is more of everything"); assert.ok((await names()).includes("Search more PDFs"), (await names()).join(", ")); await wait(300); assert.equal(await p.run(() => (window as any).RIG.calls.length), before, "it waits until someone asks");
    for (let i = 0; i < 40 && !(await rows(p)).some((r) => r.on && /^Search more PDFs/.test(r.name || r.text.trim())); i++) await p.press("ArrowUp"); await p.press("Enter"); const now = await settle(p), on = now.find((r) => r.on); assert.ok(on?.key.startsWith("pdf/") && !had.has(on.key), `a new one is chosen: ${on?.key}`); assert.ok(await p.run((k: string) => { const r = [...document.querySelectorAll<HTMLElement>("#hits [role=option], .fd-l [role=option]")].find((e) => e.dataset.key === k)!.getBoundingClientRect(); return r.height > 0 && r.top >= 0 && r.bottom <= innerHeight; }, on!.key), "and can be seen");
    await p.run(() => { (window as any).RIG.how = () => Promise.reject(new Error("no")); }); await type(p, "a quokka"); await until(names, (n) => n.includes("Try PDFs again"), "another try is offered at once"); assert.ok((await names()).some((n) => /^\d+ more$/.test(n))); await p.run(() => { (window as any).RIG.how = null; }); await p.run(() => [...document.querySelectorAll<HTMLElement>("#hits [role=option], .fd-l [role=option]")].find((e) => /Try PDFs again/.test(e.textContent!))!.click()); await until(() => rows(p), (r) => pdfs(r).length > 0, "and it works"); assert.deepEqual(p.errors, []);
  });
  test(`${where}: more pages that bring nothing: it says so, and Enter neither opens something else nor asks the AI`, async () => {
    const p = await shelf(at, [{ id: "one", data: plain("the okapi") }]), sent = await p.stub("/api/(ask|notes-ai|ai)", STUB); await p.run(() => { let n = 0; (window as any).RIG.how = async (q: string, o: any, real: any) => { const r = await real(q, { ...o, cursor: undefined }); return q !== "okapi" ? r : { ...r, hits: o.cursor ? [] : r.hits, partial: n < 14, hasMore: false, nextCursor: n < 14 ? `c${++n}` : undefined }; }; });
    const R = await search(p, "okapi"); assert.equal(pdfs(R).length, 1); assert.match(await say(p), /1 result so far/); for (let i = 0; i < 9 && (await rows(p)).find((r) => r.on)?.name !== "Search more PDFs"; i++) await p.press("ArrowDown"); await p.press("Enter"); await until(() => say(p), (s) => /^1 result\./.test(s), "that was all"); assert.ok((await rows(p)).every((r) => !r.on), "nothing takes its place"); await p.press("Enter"); await wait(300); assert.match(await say(p), /Nothing more was found in PDFs/); assert.deepEqual(sent, []); assert.ok(await p.run(() => !document.querySelector(".aa-q") && !/notes/.test(location.hash)));
  });
  test(`${where}: the chosen one is thrown away in another tab: nothing else is opened or asked in its place`, async () => {
    const p = await shelf(at, [{ id: "gone", data: plain("the numbat") }, { id: "stay", data: plain("a numbat too") }]), t = await tab(p), sent = await p.stub("/api/(ask|notes-ai|ai)", STUB); await search(p, "numbat"); for (let i = 0; i < 9 && !(await rows(p)).find((r) => r.on)?.key.startsWith("pdf/gone/"); i++) await p.press("ArrowDown"); await meta(t, "gone", { trashed: Date.now() }); await until(() => rows(p), (R) => pdfs(R).length === 1, "it is gone"); assert.ok((await rows(p)).every((r) => !r.on)); await p.press("Enter"); await until(() => say(p), (s) => /isn.t here any more/.test(s), "it says so"); await meta(t, "stay", { name: "other.pdf" }); await until(() => rows(p), (R) => pdfs(R)[0]?.name === "other.pdf", "the list is drawn again"); await wait(600); assert.match(await say(p), /isn.t here any more/, "and it can be read for as long as nothing else is done"); assert.deepEqual(sent, []); await p.press("ArrowDown"); await until(() => say(p), (s) => !/isn.t here any more/.test(s), "until they go on"); assert.ok(await p.run(() => !document.querySelector(".aa-q") && document.querySelector<HTMLElement>("#viewer")?.hidden !== false));
  });
  test(`${where}: a browser that won't open the index: everything else is found, and it says that PDFs aren't`, async () => {
    const w = workspace(); w.local["hub-note-nq"] = note("nq", "Birds", "<p>a tapir in a note</p>"); const p = await shelf("/projects", [{ id: "b", data: plain("the tapir") }], { w }), t = await open(at, { who: WHOSE.get(p)!, first: 'const was = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, ...v) { if (n === "hub-pdf-search") throw new DOMException("No", "SecurityError"); return was.call(this, n, ...v); };' }); const R = await search(t, "tapir"); assert.deepEqual([others(R).map((r) => r.name), pdfs(R).length], [["Birds"], 0]); assert.match(await say(t), /PDFs couldn.t be searched right now/); assert.deepEqual(t.errors, []);
  });
  test(`${where}: PDFs that can't be read or only in part: what is there is found, and it never says that this is all`, async () => {
    const image: Made = { c: "q 612 0 0 792 0 0 cm /Im1 Do Q", res: (add) => `/XObject << /Im1 ${picture(add, [128, 10, 20])} >>` }, p = await open(at); await api(p, "enable"); await put(p, { id: "mixed", data: pdf([{ c: T(72, 700, "a pangolin") }, image]) }, { id: "image", data: pdf([image]) }, { id: "pw", data: pdf([{ c: T(60, 700, "a pangolin") }], { password: "x" }) }, { id: "hurt", data: Buffer.from("%PDF-1.4 pangolin nothing") }, { id: "hidden", data: pdf([{ c: T(60, 700, "seen") + T(60, 600, "a pangolin", { color: "1 1 1" }) }]) }); await is(p, "mixed", "partial"); await until(() => api(p, "getIndexCoverage"), (c) => c.waiting === 0 && !c.now, "nothing waits");
    const R = await search(p, "pangolin"); assert.deepEqual(pdfs(R).map((r) => r.key.split("/")[1]), ["mixed"]); const s = await say(p); assert.match(s, /Some PDFs aren.t indexed/); assert.doesNotMatch(s, /all PDFs|every|\d+ PDFs/); assert.deepEqual(p.errors, []);
  });
  test(`${where}: what is shown can be reached and read on a small, dark and calm screen`, async () => {
    const long = `${"A very long name that goes on and on ".repeat(5)}.pdf`, p = await shelf(at, [{ id: "ph", name: long, data: many(12, (i) => `Some words that are in front of it, and they go on\nfor a while, then the narwhal on ${i} and more after that,\nwhich has less room`) }], { phone: true, look: { dark: true, calm: true } }), R = await search(p, "narwhal"); assert.equal(pdfs(R).length, 3); assert.ok(await readable(p, pdfs(R)[0].key)); assert.equal(await p.run(() => document.documentElement.scrollWidth <= innerWidth), true, "nothing is too wide"); if (SHOTS) await p.shot(`${SHOTS}/${where}-phone-dark.png`);
    const sel = (k: string) => `[data-key="${k}"]`; await p.tap(sel(named(R, /^Show 9 more/).key)); await until(() => rows(p), (R) => pdfs(R).length === 12, "a finger opens the rest"); await p.tap(sel(pdfs(await rows(p)).find((r) => /p\. 12(?!\d)/.test(r.text))!.key)); if (where === "home") await studio(p); await lands(p, 12, "narwhal"); if (SHOTS) await p.shot(`${SHOTS}/${where}-phone-passage.png`); assert.deepEqual(p.errors, []);
  });
  test(`${where}: opened and closed many times, nothing of it stays behind`, async () => {
    const p = await shelf(at, [{ id: "l", data: plain("the lemur") }], { first: `addEventListener("DOMContentLoaded", () => { window.EARS = 0; for (const [o, k] of [[HubPdfSearch, "subscribe"], [HubFiles, "heard"]]) { const was = o[k]; o[k] = (f) => { EARS++; const off = was.call(o, f); let on = true; return () => { if (on) EARS--; on = false; off(); }; }; } });` });
    const close = async () => { if (where === "home") return void (await p.run(() => document.querySelector<HTMLInputElement>("#q")!.blur())); await p.run(() => document.querySelector<HTMLDialogElement>("dialog.fd")!.close()); await p.until("!document.querySelector('dialog.fd')", "it is closed"); }, ears = () => p.run(() => (window as any).EARS as number), before = await ears(); assert.equal(pdfs(await search(p, "lemur")).length, 1); const open1 = await ears(); await close(); await wait(50); assert.equal(await ears(), before); for (let i = 0; i < 25; i++) { await type(p, `lemur${" ".repeat(i % 3)}`); if (i % 2) await wait(30); await close(); } assert.equal(await ears(), before); assert.equal(pdfs(await search(p, "lemur")).length, 1); assert.equal(await ears(), open1); await close(); await wait(200); assert.equal(await p.run(() => (window as any).RIG.calls.filter((c: any) => !c.signal.aborted).length <= 27), true); assert.deepEqual(p.errors, []);
  });
  test(`${where}: one question to the engine at a time, and a late answer to an older one isn't shown, also for A, B and A again`, async () => {
    const p = await shelf(at, [{ id: "a", data: plain("only alpaca") }, { id: "b", data: plain("only bison") }]); await p.run(() => { const W = window as any; W.most = 0; let now = 0; W.RIG.how = (q: string, o: any, real: any) => { now++; W.most = Math.max(W.most, now); let over = false; const end = () => { if (!over) { over = true; now--; } }; o.signal.addEventListener("abort", end); return real(q, { ...o, signal: undefined }).then(async (r: any) => { await new Promise((ok) => setTimeout(ok, q === "alpaca" && W.RIG.calls.length < 3 ? 900 : 150)); end(); return r; }); }; });
    await p.run((s: string) => { const q = document.querySelector<HTMLInputElement>(s); q?.focus(); }, BAR); await type(p, "alpaca"); await wait(120); await type(p, "bison"); await wait(120); await type(p, "alpaca"); const R = await settle(p); assert.deepEqual(pdfs(R).map((r) => r.key.split("/")[1]), ["a"]); await wait(1000); assert.deepEqual(pdfs(await rows(p)).map((r) => r.key.split("/")[1]), ["a"]); assert.equal(await p.run(() => (window as any).most), 1); assert.deepEqual(p.errors, []);
  });
}

test("home: the buttons under the helmet and what is said there cover nothing, and nothing covers them", async () => {
  const p = await shelf("/projects", Array.from({ length: 12 }, (_, d) => ({ id: `n${d}`, name: `Book ${d}.pdf`, data: many(12, (i) => `The narwhal of page ${i}`) })));
  const clash = (): Promise<string[]> => p.run(() => { const at = (s: string) => [...document.querySelectorAll<HTMLElement>(s)].map((e): [string, DOMRect] => [(e.textContent || s).trim().slice(0, 30), e.getBoundingClientRect()]), keys = at("#hits > :is(.ask, .new)"), say = at("#say"), rest = [...at("#hits > .ht:not(.ask, .new)"), ...at(".hm-dock")], out: string[] = [], look = (A: [string, DOMRect][], B: [string, DOMRect][]) => A.forEach(([a, x]) => B.forEach(([b, y]) => { if (x !== y && x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.push(`${a} / ${b}`); })); look(keys, rest); look(keys, keys); look(say, keys); look(say, rest); const top = document.querySelector(".hm-top")!.getBoundingClientRect().bottom; at("#helm").forEach(([, r]) => { if (r.top < top) out.push("the helmet / the header"); }); return out; });
  for (const size of [[1280, 820], [1440, 900], [1024, 700], [1280, 720], [1180, 640]]) {
    await p.size(size[0], size[1]); await search(p, "narwhal"); await wait(700); assert.ok(await p.run(() => !!document.querySelector("#hits .more") && !!document.querySelector("#hits .pdf")), "both are there"); assert.deepEqual(await clash(), [], `${size}, the first rows`);
    for (let i = 0; i < 9 && !(await p.run(() => !!document.querySelector("#hits .back"))); i++) { await p.run(() => document.querySelector<HTMLElement>("#hits .more")!.click()); await wait(50); } await wait(700); assert.match(await say(p), /More pages of PDFs/); assert.deepEqual(await clash(), [], `${size}, the last rows`);
    assert.ok(await p.run(() => [...document.querySelectorAll("#hits > :is(.more, .pdf) > span")].every((e) => e.getBoundingClientRect().width >= 19)), "each has its arrow"); const way = (await p.send("Accessibility.getFullAXTree")).nodes as Any[]; assert.ok(way.some((n) => n.role?.value === "option" && !n.ignored && /Back to the first/.test(n.name?.value || "")), "the way back has a name");
  }
});

/* ---------- whose, and where ---------- */
const TWINS: File[] = [["tphys", "phys0001"], ["tweek", "week0003"], ["thist", "hist0001"], ["tnone", ""]].map(([id, folder]) => ({ id, name: `${id}.pdf`, folder, data: plain("zzonlypdf the same gazelle in each of them") }));
const which = (R: Row[]) => pdfs(R).map((r) => r.key.split("/")[1]).sort();
test("scope: Home has every project, Studio only its own, also the default one, and the others don't come up for a moment", async () => {
  const p = await shelf("/projects", TWINS); assert.deepEqual(which(await search(p, "same gazelle")), ["thist", "tnone", "tphys", "tweek"]); for (const [at, want, not] of [["phys0001", ["tphys", "tweek"], /thist|tnone|History/], ["hist0001", ["thist"], /tphys|tweek|tnone|Physics/], ["home", ["tnone"], /tphys|tweek|thist|Physics|History/]] as const) { const s = await tab(p, `/notes?project=${at}`), R = await search(s, "same gazelle"); assert.deepEqual(which(R), want, at); assert.match(await say(s), new RegExp(`^${want.length} results?\\.`)); assert.doesNotMatch(await seen(s), not, at); assert.ok((await s.run(() => (window as any).RIG.calls.map((c: any) => c.project))).every((x: string) => x === (at === "home" ? "" : at))); await s.close(); }
});
test("scope: a file or its folder goes to another project while Studio searches, and another project is opened", async () => {
  const p = await shelf("/notes?project=phys0001", TWINS), t = await tab(p); assert.deepEqual(which(await search(p, "same gazelle")), ["tphys", "tweek"]); await meta(t, "tphys", { folder: "hist0001" }); await until(() => rows(p), (R) => which(R).join() === "tweek", "the file is gone", 3000);
  await t.run(() => { const F = JSON.parse(localStorage.getItem("hub-notes-folders")!); F.find((f: any) => f.id === "week0003").parent = "hist0001"; localStorage.setItem("hub-notes-folders", JSON.stringify(F)); }); await until(() => rows(p), (R) => which(R).length === 0, "and so is the folder", 3000); await p.run(() => document.querySelector<HTMLDialogElement>("dialog.fd")!.close()); await p.run(() => (window as any).APP.openProject("hist0001")); assert.deepEqual(which(await search(p, "same gazelle")), ["thist", "tphys", "tweek"]);
  /* asked in one project, and answered when another one is open */
  await p.run(() => document.querySelector<HTMLDialogElement>("dialog.fd")!.close()); await p.run(() => { (window as any).SEEN.clear(); (window as any).RIG.how = async (q: string, o: any, real: any) => { const r = await real(q, o); await new Promise((ok) => setTimeout(ok, 300)); return r; }; }); await type(p, "same gazelle"); await wait(100); await p.run(() => { (window as any).APP.openProject(""); }); await p.run(() => document.querySelector<HTMLDialogElement>("dialog.fd")?.close()); assert.deepEqual(which(await search(p, "same gazelle")), ["tnone"]); assert.doesNotMatch(await p.run(() => [...(window as any).SEEN].filter((s: any) => /gazelle/.test(s)).join()), /thist|tphys|tweek/); assert.deepEqual(p.errors, []);
});

test("scope: the index is full: what is in it is found, and only where a PDF is missing it says so", async () => {
  const words = (i: number) => Array.from({ length: 24 }, (_, k) => Array.from({ length: 9 }, (_, j) => ((i * 7919 + k * 104729 + j * 1299709) % 2176782336).toString(36)).join(" ")).join("\n"), full = /Some PDFs aren\u2019t indexed: the index is full\. See PDF search in Settings\./;
  const p = await shelf("/projects", [{ id: "l1", data: many(20, (i) => `walrus ${i}\n${words(i)}`) }]); await api(p, "setStorageBudget", Math.round((await api(p, "getStorageUsage")).bytes * 1.5)); await put(p, { id: "l2", folder: "hist0001", data: many(60, (i) => `walrus ${i}\n${words(i + 500)}`) }); await is(p, "l2", "storage-full");
  assert.ok(pdfs(await search(p, "walrus")).every((r) => r.key.startsWith("pdf/l1/"))); await until(() => say(p), (s) => full.test(s), "Home says it"); const s = await tab(p, "/notes?project=phys0001"); assert.ok(pdfs(await search(s, "walrus")).length > 0); await wait(600); assert.doesNotMatch(await say(s), /indexed:|full/, "nothing is missing in this project"); assert.deepEqual(p.errors, []);
});

/* ---------- to the words ---------- */
const two = () => plain("first", `${"filler\n".repeat(20)}the heron stands`, "third", `${"filler\n".repeat(28)}the heron flies`);
test("opening: the same PDF at another page, two rows quickly after each other, and something else opened meanwhile", async () => {
  const p = await shelf("/notes?project=phys0001", [{ id: "h", data: two() }, { id: "o", data: plain("other ibis") }]), at = async (page: number) => { await p.run((n: number) => { (window as any).APP.findHere(); void n; }, page); return pdfs(await search(p, "the heron")).find((r) => new RegExp(`p\\. ${page}(?!\\d)`).test(r.text))!.key; }; await click(p, await at(4)); await lands(p, 4, "the heron"); await p.run(() => { (document.querySelector("#viewer .pv") as any).mine = 1; }); await click(p, await at(2)); await lands(p, 2, "the heron"); assert.equal(await p.run(() => (document.querySelector("#viewer .pv") as any).mine), 1, "it wasn't opened again");
  await p.run(() => document.querySelector<HTMLElement>('#viewer [data-fv="close"]')!.click()); const places = await p.run(async () => (await HubPdfSearch.search("the heron")).hits.map((h: any) => ({ v: h.fileVersion, at: h.location }))) as Any[], by = (n: number) => places.find((x) => x.at.page === n)!; await p.run((a: Any, b: Any) => { const A = (window as any).APP; A.openPassage("h", a); A.openPassage("h", b); }, by(4), by(2)); await lands(p, 2, "the heron"); await wait(600); assert.equal((await shown(p)).page, 2, "the last one wins");
  await p.run((a: Any) => { const A = (window as any).APP; A.openPassage("h", a); A.openNote("nbody"); }, by(4)); await wait(900); assert.equal(await p.run(() => (window as any).APP.cur?.id), "nbody", "what was opened meanwhile stays"); assert.equal((await shown(p)).open, false); await p.run((a: Any) => { const A = (window as any).APP; A.openPassage("h", a); }, by(4)); await p.until("APP.U.sel === 'file:h'", "it opens"); await p.run(() => document.querySelector<HTMLElement>('#viewer [data-fv="close"]')!.click()); await wait(900); assert.equal((await shown(p)).open, false, "closed before it was there"); assert.deepEqual(p.errors, []);
});
test("opening: the file was replaced, thrown away, cleared from the index or moved: nothing opens, and it says why", async () => {
  const p = await shelf("/notes?project=phys0001", [{ id: "s", data: two() }, { id: "s2", data: two() }]), t = await tab(p), place = (id: string) => p.run(async (id: string) => { const h = (await HubPdfSearch.search("the heron")).hits.find((h: any) => h.fileId === id); return { v: h.fileVersion, at: h.location }; }, id) as Promise<Any>, A = await place("s"), C = await place("s2"), go = async (id: string, x: Any) => { await p.run(() => { (window as any).TOLD.length = 0; }); await p.run((id: string, x: Any) => { (window as any).APP.openPassage(id, x); }, id, x); await toast(p, /isn.t here any more|has changed/); assert.equal((await shown(p)).open, false); };
  await t.run(async (d: string) => { await HubFiles.write("s", new Blob([Uint8Array.from(atob(d), (c) => c.charCodeAt(0))], { type: "application/pdf" })); }, plain("new words").toString("base64")); await go("s", A); await meta(t, "s2", { folder: "hist0001" }); await go("s2", C); await meta(t, "s2", { folder: "phys0001" }); await api(t, "clearDocumentIndex", "s2"); await go("s2", C); await meta(t, "s2", { trashed: Date.now() }); await go("s2", C); assert.deepEqual(here().asked.filter((a) => /\/api\/files.*(s2|=s)\b/.test(a.what)).map((a) => a.what), [], "nothing was fetched for it");
});
test("opening: saved highlights stay as they are, also under the words that were found, and no note is changed", async () => {
  const w = workspace(); w.local["hub-note-nhl"] = note("nhl", "h – highlights", '<p><a href="#file=h">h.pdf</a></p><blockquote>the heron stands <a href="#file=h/2/120-12/g">p. 2</a></blockquote><p><br></p>'); const p = await shelf("/notes?project=phys0001", [{ id: "h", data: two() }], { w }), was = await p.run(() => JSON.stringify(Object.keys(localStorage).filter((k) => /^hub-note-/.test(k)).sort().map((k) => [k, localStorage.getItem(k)]))); await click(p, pdfs(await search(p, "the heron")).find((r) => /p\. 2(?!\d)/.test(r.text))!.key); await lands(p, 2, "the heron"); const green = () => p.run(() => [...((CSS as any).highlights.get("pv-q-g") || [])].map((r: any) => r.toString()).join("")), g = await green(); assert.ok(g.length > 5, g);
  await p.press("Escape"); await until(() => shown(p), (s) => !s.marked, "Escape takes the mark away"); await wait(1200); assert.equal(await p.run(() => JSON.stringify(Object.keys(localStorage).filter((k) => /^hub-note-/.test(k)).sort().map((k) => [k, localStorage.getItem(k)]))), was); assert.deepEqual(p.errors, []);
});
test("opening: the mark goes when the PDF is replaced, or the search in PDFs is turned off in another tab", async () => {
  const p = await shelf("/notes?project=phys0001", [{ id: "h", data: two() }]), t = await tab(p), again = async () => { await click(p, pdfs(await search(p, "the heron"))[0].key); await until(() => shown(p), (s) => s.marked === "the heron" && s.seen, "marked"); }; await again(); await api(t, "disable"); await until(() => shown(p), (s) => !s.marked, "off"); await api(t, "enable"); await api(t, "indexAvailable"); await is(p, "h", "indexed"); await until(async () => pdfs(await search(p, "the heron")).length, (n) => n === 2, "found again"); await again(); await meta(t, "h", { trashed: Date.now() }); await until(() => shown(p), (s) => !s.marked, "thrown away"); assert.deepEqual(p.errors, []);
});
test("from Home: Studio's list of files comes late, the address is clean, and Back goes back", async () => {
  const p = await shelf("/projects", [{ id: "h", data: two() }], { first: 'if (/notes/.test(location.pathname)) { const was = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, v) { if (n !== "hub-workspace" || window.LATE) return v === undefined ? was.call(this, n) : was.call(this, n, v); const real = {}, me = this; setTimeout(() => { window.LATE = 1; const r = v === undefined ? was.call(me, n) : was.call(me, n, v); ["onsuccess", "onerror", "onupgradeneeded", "onblocked"].forEach((k) => { r[k] = (e) => { real.result = r.result; real.error = r.error; real.transaction = r.transaction; real[k] && real[k](e); }; }); }, 1500); return real; }; }' });
  const r = pdfs(await search(p, "the heron")).find((x) => /p\. 4(?!\d)/.test(x.text))!, href = await p.run((k: string) => [...document.querySelectorAll<HTMLAnchorElement>("#hits a")].find((a) => a.dataset.key === k)!.getAttribute("href"), r.key); assert.match(href!, /^notes\?file=h#pdf=\d+\.4\.[0-9a-z]+(\.\d+-\d+)+$/); await click(p, r.key); await studio(p); await p.until("location.hash === ''", "it is taken out of the address at once"); await lands(p, 4, "the heron"); const H = await p.send("Page.getNavigationHistory"); assert.deepEqual(H.entries.slice(-2).map((e: Any) => new URL(e.url).pathname + new URL(e.url).hash), ["/projects", "/notes"]); await p.run(() => history.back()); await p.until("location.pathname === '/projects' && document.readyState === 'complete' && !!window.HomeFind", "back on Home"); assert.equal(pdfs(await search(p, "heron flies")).length, 1, "and it searches as before");
});
test("from Home: an address that is made up, or about an older version, opens nothing and says so; a wrong sum opens the page without a mark", async () => {
  const p = await shelf("/projects", [{ id: "h", data: two() }]), href = await p.run(async () => { const h = (await HubPdfSearch.search("the heron")).hits.find((h: any) => h.page === 2), W = (window as any).WorkspaceSearch; return W.href({ id: "h", kind: "pdf", at: null, project: "", passage: { v: h.fileVersion, at: h.location, marks: [] } }); }) as string, go = async (to: string) => { const t = await tab(p, `/${to}`); await t.until("location.hash === ''", "the address is clean"); return t; };
  for (const bad of [href.replace(/#.*/, "#pdf=nonsense"), href.replace(/#pdf=\d+/, "#pdf=1"), href.replace(/#pdf=(\d+)\.2/, "#pdf=$1.99999999"), `${href}.5-99999999`, href.replace("file=h", "file=nothere"), href.replace(/#pdf=/, "#pdf=<img src=x onerror=alert(1)>")]) { const t = await go(bad); await toast(t, /isn.t here any more|has changed/); assert.equal((await shown(t)).open, false, bad); assert.deepEqual(t.errors, []); await t.close(); }
  const t = await go(href.replace(/^(.*?#pdf=\d+\.\d+\.)[0-9a-z]+/, "$1abc")); await until(() => shown(t), (s) => s.page === 2, "the page"); await toast(t, /couldn.t be marked/); assert.equal((await shown(t)).marked, ""); await t.close(); const far = await go(href.replace(/#pdf=(\d+)\.2/, "#pdf=$1.77")); await toast(far, /page isn.t/); assert.equal((await shown(far)).marked, ""); await far.close(); const ok = await go(href); await lands(ok, 2, "the heron"); await ok.close(); const file = await tab(p, "/notes?file=h"); await until(() => shown(file), (s) => s.open && s.page === 1, "a link to the file alone opens it at the start");
});
if (process.platform === "darwin" || fonts().length) test("Khmer: it is found, the marked words are those that were typed, and it opens on them", async () => {
  const f = fonts().find((x) => /Battambang|Hanuman/.test(x)), data = f ? word(f) : quartz("KhmerSangamMN"); for (const at of ["/projects", "/notes?project=phys0001"]) { const p = await shelf(at, [{ id: "kh", data }]), flat = (s: string) => s.replace(/[\s\u200b]+/g, ""); for (const q of ["សាកលវិទ្យាល័យ", "ច្បាប់ទីពីរ"]) { const R = pdfs(await search(p, q)); assert.equal(R.length, 1, q); assert.equal(flat(R[0].marks.join("")), q); } const r = pdfs(await search(p, "សាកលវិទ្យាល័យ"))[0]; await click(p, r.key); if (at === "/projects") await studio(p); await until(() => shown(p), (s) => s.seen && s.marked.length > 0, "marked in the viewer"); assert.deepEqual(p.errors, []); }
});

/* ---------- without internet ---------- */
test("offline: both pages find and open what was read, also from Home into Studio after a reload", async () => {
  const D = here(), p = await shelf("/projects", [{ id: "h", data: two() }]); await p.run(async () => { const r = await navigator.serviceWorker.ready; await new Promise<void>((ok, no) => { navigator.serviceWorker.addEventListener("message", (e) => { if (e.data?.hub !== "offline") return; if (e.data.s === "fail") no(new Error("the site couldn't be saved")); else if (e.data.s !== "going") ok(); }); r.active!.postMessage({ t: "save", all: true }); }); }); await p.go(`${D.base}/projects`); await ready(p); await search(p, "the heron"); await wait(500); D.shut = true; await p.offline(true); await p.go(`${D.base}/projects`); await ready(p);
  await click(p, pdfs(await search(p, "the heron")).find((r) => /p\. 4(?!\d)/.test(r.text))!.key); await studio(p); await lands(p, 4, "the heron"); await p.run(() => (window as any).APP.openProject("phys0001")); await click(p, pdfs(await search(p, "the heron")).find((r) => /p\. 2(?!\d)/.test(r.text))!.key); await lands(p, 2, "the heron"); assert.deepEqual(p.errors, []);
});
test("offline: a part of the search was never loaded: notes are found, and it says what is missing", async () => {
  const D = here(), w = workspace(); w.local["hub-note-nq"] = note("nq", "Birds", "<p>the heron in a note</p>"); const p = await shelf("/projects", [{ id: "h", data: two() }], { w }); D.no = /pdf-search\/pdf-(?!search|find)/; await p.run(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); }); await p.send("Network.setCacheDisabled", { cacheDisabled: true }); await p.go(`${D.base}/projects`); await ready(p); await p.send("Page.addScriptToEvaluateOnNewDocument", { source: "" }); await p.run(() => { Object.defineProperty(navigator, "onLine", { value: false, configurable: true }); });
  const R = await search(p, "the heron"); assert.ok(others(R).some((r) => r.name === "Birds")); assert.deepEqual(pdfs(R), []); assert.match(await say(p), /offline/); D.no = null; await p.run(() => { Object.defineProperty(navigator, "onLine", { value: true, configurable: true }); }); await click(p, named(R, "Try PDFs again").key); await until(() => rows(p), (R) => pdfs(R).length === 2, "it goes on when it is there");
});

/* ---------- accounts ---------- */
if (OUT) {
  let turn: Promise<unknown> = Promise.resolve(); const post = (p: Page, b: Any): Promise<Any> => p.run((x: Any) => fetch("/api/auth/email", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(x) }).then(async (r) => ({ status: r.status, ...(await r.json()) })), b);
  const enter = async (p: Page, who: string) => { const email = `${who}@test.example`, password = "a long test password 42"; if ((await post(p, { do: "in", email, password })).status === 200) return; const up = await post(p, { do: "up", email, name: who, password }); assert.ok(up.id, JSON.stringify(up)); const F = await Promise.all((await readdir(OUT)).filter((f) => f.endsWith(".html")).map(async (f) => ({ f, t: (await stat(path.join(OUT, f))).mtimeMs }))), code = /\b(\d{6})\b/.exec((await readFile(path.join(OUT, F.sort((a, b) => b.t - a.t)[0].f), "utf8")).replace(/<style[^]*?<\/style>|#\d{6}/g, ""))![1]; assert.equal((await post(p, { do: "code", id: up.id, code })).status, 200); };
  const signIn = async (p: Page, who: string, at = "/projects") => { const mine = turn.then(() => enter(p, who)); turn = mine.catch(() => 0); await mine; await p.go(`${here().base}${at}`); await ready(p); await p.until("document.documentElement.hasAttribute('data-signed-in')", "signed in"); }, signOut = (p: Page) => p.run(() => { void (window as any).StudyHubSync.signOut(); });
  /* a new account is welcomed first */
  const welcomed = async (p: Page) => { await wait(1500); await p.run(() => { document.querySelectorAll<HTMLDialogElement>("dialog.wl[open]").forEach((d) => d.close()); localStorage.removeItem("hub-welcome"); }); await wait(100); };
  test("accounts: signed out while it is shown, nothing of it stays; the next one has a file with the same id and finds only their own", async () => {
    const p = await open("/projects"); await signIn(p, "wpone"); await welcomed(p); await api(p, "enable"); await put(p, { id: "same", name: "first.pdf", folder: "", data: plain("zzonlypdf the jaguar of one") }); await is(p, "same", "indexed"); const t = await tab(p); await t.until("document.documentElement.hasAttribute('data-signed-in')", "signed in there too"); await welcomed(t); assert.equal(pdfs(await search(t, "the jaguar")).length, 1); await signOut(p); await until(() => rows(t).catch(() => [] as Row[]), (R) => pdfs(R).length === 0 && !R.some((r) => /jaguar/.test(r.side)), "gone in the other tab");
    await p.until("!document.documentElement.hasAttribute('data-signed-in') && document.readyState === 'complete'", "signed out"); await signIn(p, "wptwo"); await welcomed(p); await api(p, "enable"); await put(p, { id: "same", name: "second.pdf", folder: "", data: plain("nothing", "the jaguar of two") }); await is(p, "same", "indexed"); const R = pdfs(await search(p, "the jaguar")); assert.deepEqual(R.map((r) => r.name), ["second.pdf"]); assert.match(R[0].side, /of two/); assert.doesNotMatch(await seen(p), /zzonlypdf|first\.pdf/);
  });
  test("accounts: a PDF that is only in the account isn't fetched for a search, nor for a passage", async () => {
    const a = await open("/projects"); await signIn(a, "wpcloud"); await welcomed(a); await put(a, { id: "cloudy", folder: "", data: plain("the far lynx") }); await a.run(() => HubFiles.sync()); await until(() => a.run(async () => (await HubFiles.all()).find((f: any) => f.id === "cloudy")?.up), Boolean, "it was sent up"); const b = await open("/projects", { w: null }); await signIn(b, "wpcloud"); await welcomed(b); await api(b, "enable"); await until(() => b.run(async () => (await HubFiles.all()).some((f: any) => f.id === "cloudy")), Boolean, "it is in the list"); await wait(1500); const n = here().asked.length;
    assert.deepEqual(pdfs(await search(b, "the far lynx")), []); assert.match(await say(b), /Some PDFs aren.t indexed/); await b.go(`${here().base}/notes?file=cloudy#pdf=5.1.abc.0-3`); await ready(b); await toast(b, /isn.t here any more|has changed/); await wait(500); assert.deepEqual(here().asked.slice(n).filter((x) => /cloudy/.test(x.what.replace(/^GET \/notes\?.*/, ""))).map((x) => x.what), []);
  });
}

/* V2.1.1: delay real reads after taking a snapshot. SEEN includes transient rows. */
for (const [at, where] of [["/projects", "home"], ["/notes?project=phys0001", "studio"]] as const) {
  test(`${where}: v211 a partial PDF alone warns about skipped pages within scope`, async () => {
    const image: Made = { c: "q 612 0 0 792 0 0 cm /Im1 Do Q", res: (add) => `/XObject << /Im1 ${picture(add, [128, 10, 20])} >>` };
    const p = await open(at);
    await api(p, "enable");
    await put(p, { id: "mixed", data: pdf([{ c: T(72, 700, "the aardvark") }, image]) });
    await is(p, "mixed", "partial");
    assert.equal(pdfs(await search(p, "aardvark")).length, 1);
    await search(p, "orangutan");
    assert.match(await say(p), /Some PDF text or pages/);
    const other = await api(p, "search", "orangutan", { projectId: "hist0001" });
    assert.equal(other.partialDocuments, 0);
  });

  for (const action of ["clear", "trash", "move"]) {
    if (where === "home" && action === "move") continue;
    test(`${where}: v211 ${action} between search and display never paints an obsolete row`, async () => {
      const p = await shelf(at, [{ id: "moving", data: plain("the narwhal zzonlypdf") }]), t = await tab(p);
      await p.run((action: string) => {
        const W = window as any;
        W.SEEN.clear();
        W.RIG.how = async (q: string, o: Any, real: any) => {
          const r = await real(q, o);
          if (!r.hits.length) return r;
          W.RIG.how = null;
          const hold = () => new Promise<void>((ok) => { W.release = ok; });
          if (action === "clear") await hold();
          else {
            const shelf = HubFiles.shelf;
            HubFiles.shelf = async (ids: string[]) => {
              HubFiles.shelf = shelf;
              const result = await shelf(ids);
              await hold();
              return result;
            };
          }
          return r;
        };
      }, action);
      await type(p, "narwhal");
      await p.until("!!window.release", "a real search or file snapshot is delayed");
      if (action === "clear") await api(t, "clearDocumentIndex", "moving");
      else await meta(t, "moving", action === "trash" ? { trashed: Date.now() } : { folder: "hist0001" });
      await wait(550);
      await p.run(() => (window as any).release());
      assert.equal(pdfs(await settle(p)).length, 0);
      assert.doesNotMatch(await seen(p), /zzonlypdf/);
    });
  }

  test(`${where}: v211 closing the search releases its last excerpt`, async () => {
    const p = await shelf(at, [{ id: "one", data: plain("the narwhal zzonlypdf") }]);
    await p.run(() => {
      const W = window as any, merge = W.WorkspaceSearch.merge;
      W.WorkspaceSearch.merge = (a: Any[], b: Any[]) => {
        const list = merge(a, b), h = list.find((x: Any) => x.passage);
        if (h) W.lastPassage = new WeakRef(h);
        return list;
      };
    });
    assert.equal(pdfs(await search(p, "narwhal")).length, 1);
    await p.run(() => {
      const d = document.querySelector<HTMLDialogElement>("dialog.fd");
      if (d) d.close(); else document.querySelector<HTMLInputElement>("#q")!.blur();
    });
    await p.until("!document.querySelector('dialog.fd')", "no dialog");
    await api(p, "disable");
    await wait(400);
    await p.send("HeapProfiler.collectGarbage");
    await p.send("HeapProfiler.collectGarbage");
    assert.ok(await p.run(() => !!(window as any).lastPassage && !(window as any).lastPassage.deref()));
  });
}

for (const phase of ["mount", "words"]) {
  test(`studio: v211 clearing while waiting for ${phase} prevents a delayed jump or mark`, async () => {
    const p = await shelf("/notes?project=phys0001", [{ id: "late", data: plain("cover", "the narwhal") }]), t = await tab(p);
    const hit = pdfs(await search(p, "narwhal"))[0];
    await p.run((phase: string) => {
      const W = window as any, A = W.APP, ready = A.passageView;
      A.passageView = (id: string, view: Any) => {
        if (phase === "mount") { W.resume = () => ready(id, view); return; }
        const words = view.words;
        view.words = async (page: number) => {
          const text = await words(page);
          await new Promise<void>((ok) => { W.resume = ok; });
          return text;
        };
        ready(id, view);
      };
    }, phase);
    await click(p, hit.key);
    await p.until("!!window.resume", "viewer waiting");
    await api(t, "clearDocumentIndex", "late");
    await p.run(() => (window as any).resume());
    await wait(600);
    const s = await shown(p);
    assert.equal(s.marked, "");
    assert.notEqual(s.page, 2);
    assert.deepEqual(p.errors, []);
  });
}

/* ---------- compatibility and navigation ---------- */
test("compatibility: WebKit unable to store Blobs can still index, reopen and edit a PDF", async () => {
  const first = `const saveFile = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(r, ...args) {
      if (this.name === "files" && r.blob instanceof Blob)
        throw new DOMException("Error preparing Blob/File data to be stored in object store", "UnknownError");
      return saveFile.call(this, r, ...args);
    };`;
  const p = await shelf("/projects", [{ id: "bytes", data: plain("a golden narwhal") }], { first });
  await meta(p, "bytes", { name: "Whales.pdf" });
  const t = await tab(p);
  const result = pdfs(await search(t, "narwhal"));
  assert.equal(result.length, 1);
  assert.ok(result[0].name.includes("Whales"));
  assert.deepEqual(await t.run(async () => {
    const a = await HubFiles.get("bytes"), b = await HubFiles.peek("bytes");
    return [a.blob instanceof Blob, b.blob instanceof Blob, b.blob.type, a.blob.size === a.size, a.v === b.v, "blob" in (await HubFiles.shelf(["bytes"]))[0]];
  }), [true, true, "application/pdf", true, true, false]);
  await p.run(async (bytes: string) => {
    await HubFiles.write("bytes", new Blob([Uint8Array.from(atob(bytes), c => c.charCodeAt(0))], {type: "application/pdf"}));
  }, plain("a blue dolphin").toString("base64"));
  await is(p, "bytes", "indexed");
  assert.equal((await api(p, "search", "narwhal")).hits.length, 0);
  assert.equal((await api(p, "search", "dolphin")).hits.length, 1);
});
test("compatibility: a real file quota failure is not retried as raw bytes", async () => {
  const p = await open("/projects", { first: `const saveFile = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function(r, ...args) {
      if (this.name === "files" && r.blob instanceof Blob) throw new DOMException("Full", "QuotaExceededError");
      return saveFile.call(this, r, ...args);
    };` });
  await assert.rejects(put(p, { id: "full", data: plain("a golden narwhal") }), /Full|QuotaExceeded/);
  assert.equal((await p.run(() => HubFiles.peek("full"))).state, "none");
});
test("compatibility: account startup during passage validation preserves Home's PDF selection", async () => {
  const p = await shelf("/projects", [{ id: "movement", data: plain("Introduction", "A golden narwhal") }], {
    first: `if (location.pathname === "/notes") {
      const readFile = IDBObjectStore.prototype.get;
      IDBObjectStore.prototype.get = function(key) {
        if (this.name === "files" && key === "movement" && window.APP?.filesReady &&
            APP.U.sel === "file:movement" && !window.firstDuringCheck) {
          window.firstDuringCheck = true;
          dispatchEvent(new Event("hub-first"));
        }
        return readFile.call(this, key);
      };
    }`
  });
  await click(p, pdfs(await search(p, "narwhal"))[0].key);
  await studio(p);
  await p.until("window.firstDuringCheck", "the account answered during validation");
  assert.equal(await p.run(() => (window as any).APP.U.sel), "file:movement");
  await lands(p, 2, "narwhal");
});
test("compatibility: enabling cannot silently succeed when the preference cannot be saved", async () => {
  const p = await open("/projects", { first: `const writePref = Storage.prototype.setItem;
    Storage.prototype.setItem = function(k, v) {
      if (k === "sync:pdf-search") throw new DOMException("Full", "QuotaExceededError");
      return writePref.call(this, k, v);
    };` });
  assert.equal(await p.run(async () => {
    try { await HubPdfSearch.enable(); return "success"; } catch (e) { return (e as Error).name; }
  }), "QuotaExceededError");
  assert.equal(await api(p, "enabled"), false);
});
test("compatibility: storage estimates are optional", async () => {
  const p = await open("/projects", { first: 'Object.defineProperty(navigator.storage, "estimate", {value: undefined});' });
  await api(p, "enable");
  assert.equal((await api(p, "getStorageUsage")).device, null);
  await put(p, { id: "estimate", data: plain("a golden narwhal") });
  await is(p, "estimate", "indexed");
  assert.equal(pdfs(await search(p, "narwhal")).length, 1);
});
test("compatibility: denied background lock reports unavailable indexing", async () => {
  const p = await open("/projects", { first: `const askLock = navigator.locks.request.bind(navigator.locks);
    navigator.locks.request = (name, ...args) => name === "hub-pdf-index"
      ? Promise.reject(new DOMException("Unavailable", "SecurityError")) : askLock(name, ...args);` });
  await api(p, "enable");
  await until(async () => (await api(p, "getIndexCoverage")).state, s => s === "unsupported", "lock unavailable", 2500);
});
test("compatibility: history restores release pending locks and window listeners", async () => {
  const p = await shelf("/projects", [{ id: "back", data: plain("a golden narwhal") }]);
  const t = await tab(p);
  await api(t, "getIndexCoverage");
  const pending = () => t.run(async () => (await navigator.locks.query()).pending!.filter(l => l.name === "hub-pdf-index").length);
  await until(pending, n => n === 1, "the second tab waiting for the reader");
  const listeners = async () => {
    const { result } = await t.send("Runtime.evaluate", { expression: "window" });
    const { listeners } = await t.send("DOMDebugger.getEventListeners", { objectId: result.objectId });
    await t.send("Runtime.releaseObject", { objectId: result.objectId });
    return listeners.filter((l: Any) => ["wheel", "pointerdown", "online", "keydown"].includes(l.type)).length;
  };
  const before = await listeners();
  for (let i = 0; i < 4; i++) {
    await t.run(() => {
      for (const type of ["pagehide", "pageshow"]) window.dispatchEvent(new PageTransitionEvent(type, { persisted: true }));
    });
    assert.equal((await api(t, "search", "narwhal")).hits.length, 1);
  }
  assert.deepEqual([await pending(), await listeners()], [1, before]);
});
test("compatibility: without CSS highlights Studio still opens the page and explains the missing mark", async () => {
  const p = await shelf("/notes?project=phys0001", [{ id: "mark", data: plain("Introduction", "A golden narwhal") }],
    { first: 'Object.defineProperty(window, "Highlight", { value: undefined });' });
  await click(p, pdfs(await search(p, "narwhal"))[0].key);
  await until(() => shown(p), s => s.page === 2, "page two");
  assert.ok(await p.run(() => (window as any).TOLD.some((s: string) => /couldn.t be marked/.test(s))));
});

/* ---------- running them ---------- */
const [part, of] = (process.env.PART || "1/1").split("/").map(Number), list = L.filter((_, i) => i % of === part - 1), bad: string[] = [], t0 = Date.now(); let good = 0;
const next = async () => { for (let x; (x = list.shift());) { const t = Date.now(), D = await door(); try { await AT.run(D, x[1]); good++; console.log(`✔ ${x[0]} (${Date.now() - t} ms)`); } catch (e) { bad.push(x[0]); console.log(`✖ ${x[0]}\n  ${e instanceof Error ? e.stack?.split("\n").slice(0, 14).join("\n  ") : e}`); } finally { await Promise.all(D.people.map((w) => w.close())); D.end(); } } };
await Promise.all(Array.from({ length: Number(process.env.AT_ONCE) || 4 }, next)); await B.close(); console.log(`${good} passed, ${bad.length} failed in ${Math.round((Date.now() - t0) / 1000)} s (${B.version})`); process.exit(bad.length ? 1 : 0);
