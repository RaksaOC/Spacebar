/* The search in PDFs without internet. Needs a server with a production build (the offline copy is only made there):
   node tests/browser-pdf-offline.mts http://localhost:3199
   Everything goes through a door of its own, which writes down each request and can be shut, or shut for some files only. Each part has its own browser profile. */
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo, Socket } from "node:net";
import { chrome, wait, type Page } from "./chrome.mts";
import { fonts, quartz, word } from "./khmer-pdf.mts";
import { T, pdf } from "./pdf-make.mts";

declare const HubFiles: any, HubPdfSearch: any; /* of the page */
const TO = new URL(process.argv[2] || "http://localhost:3199"), B = await chrome();
async function door() {
  const asked: string[] = [], open = new Set<Socket>(), D = { asked, no: null as RegExp | null, shut: false, base: "", end: () => { server.close(); server.closeAllConnections(); } };
  const server = http.createServer((q, r) => { asked.push(q.url!); if (D.shut || D.no?.test(q.url!)) return void q.socket.destroy(); const out = http.request({ host: TO.hostname, port: TO.port, path: q.url, method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode!, a.headers); a.pipe(r); }); out.on("error", () => r.destroy()); q.pipe(out); });
  server.on("connection", (s) => { open.add(s); s.on("close", () => open.delete(s)); }); await new Promise<void>((ok) => server.listen(0, ok)); D.base = `http://localhost:${(server.address() as AddressInfo).port}`; return D;
}
type Door = Awaited<ReturnType<typeof door>>;
const until = async <T extends unknown>(fn: () => Promise<T>, good: (v: T) => boolean, what: string): Promise<T> => { let v!: T; for (const t = Date.now(); Date.now() - t < 12000;) { v = await fn(); if (good(v)) return v; await wait(60); } throw new Error(`never happened: ${what}; last: ${JSON.stringify(v)}`); };
const plain = (...L: string[]) => pdf(L.map((s) => ({ c: T(60, 700, s) }))), ready = (p: Page) => p.until("!!(window.HubPdfSearch && window.HubFiles && document.readyState === 'complete')", "the page is there");
const put = (p: Page, id: string, data: Buffer) => p.run(async (id: string, d: string) => { const b = new Blob([Uint8Array.from(atob(d), (c) => c.charCodeAt(0))], { type: "application/pdf" }), now = Date.now(); await HubFiles.put({ id, name: `${id}.pdf`, type: "application/pdf", size: b.size, folder: "", created: now, updated: now, trashed: 0, blob: b }); }, id, data.toString("base64"));
const status = (p: Page, id: string) => p.run((id: string) => HubPdfSearch.getDocumentStatus(id), id) as Promise<any>, find = (p: Page, q: string) => p.run(async (q: string) => (await HubPdfSearch.search(q)).hits.map((h: any) => `${h.fileId}:${h.page}`), q) as Promise<string[]>, is = (p: Page, id: string, want: string) => until(() => status(p, id), (s) => s.state === want, `${id} is ${want}`);
/** A person whose browser has the pages and scripts saved, without what is only used now and then. */
async function saved(D: Door) { const who = await B.person(), p = await who.page(`${D.base}/projects`); await ready(p); await p.run(async () => { const r = await navigator.serviceWorker.ready; await new Promise<void>((ok, no) => { navigator.serviceWorker.addEventListener("message", (e) => { if (e.data?.hub !== "offline") return; if (e.data.s === "fail") no(new Error("the site couldn't be saved")); else if (e.data.s !== "going") ok(); }); r.active!.postMessage({ t: "save", all: false }); }); }); await p.go(`${D.base}/projects`); await ready(p); return { who, p }; }

const list: [string, (D: Door) => Promise<void>][] = [
  ["what was read is found without internet, also after the browser was closed, and a PDF that comes then is read", async (D) => {
    const { who, p } = await saved(D); await p.run(() => HubPdfSearch.enable()); await put(p, "on", plain("read while online", "second page")); await is(p, "on", "indexed"); await p.run(() => HubPdfSearch.search("read while")); await wait(400); D.shut = true; await p.offline(true); let n = D.asked.length; assert.deepEqual(await find(p, "second page"), ["on:2"]); await wait(200); assert.deepEqual(D.asked.slice(n), [], "a search asks for nothing"); await p.close();
    const q = await who.page(`${D.base}/projects`); await ready(q); assert.deepEqual(await find(q, "read while online"), ["on:1"]); await put(q, "off", plain("came without internet")); await is(q, "off", "indexed"); assert.deepEqual(await find(q, "without internet"), ["off:1"]); const c: any = await q.run(() => HubPdfSearch.getIndexCoverage()); assert.deepEqual([c.state, c.indexed], ["ready", 2]); assert.deepEqual(q.errors, []);
  }],
  ["nothing that reads PDFs was ever loaded: it waits, says so, doesn't try over and over, and goes on when there is internet", async (D) => {
    const { p } = await saved(D); D.no = /\/viewers\/pdf/; await p.run(() => HubPdfSearch.enable()); await put(p, "w", plain("waiting words")); const s = await until(() => status(p, "w"), (s) => s.offline, "it waits for the network"); assert.equal(s.state, "queued"); const n = D.asked.length; await wait(1500); assert.ok(D.asked.slice(n).filter((u) => /viewers\/pdf/.test(u)).length <= 1, D.asked.slice(n).join()); const c: any = await p.run(() => HubPdfSearch.getIndexCoverage()); assert.deepEqual([c.state, c.waiting, c.skipped.failed], ["ready", 1, 0]); D.no = null; await p.offline(true); await wait(100); await p.offline(false); await is(p, "w", "indexed"); assert.deepEqual(await find(p, "waiting words"), ["w:1"]);
  }],
  ["only a part of the viewer is missing: that isn't the fault of the PDF, so it waits too", async (D) => {
    const { p } = await saved(D); D.no = /pdf\.worker\.js/; await p.run(() => HubPdfSearch.enable()); await put(p, "h", plain("half there")); await until(() => status(p, "h"), (s) => s.offline && s.state === "queued", "it waits"); D.no = null; await p.offline(true); await wait(100); await p.offline(false); await is(p, "h", "indexed");
  }],
];
const kh = fonts().find((f) => /Battambang|Hanuman/.test(f)); if (kh || process.platform === "darwin") list.push(["Khmer whose letters have to be looked up, without the list of them: it waits and isn't read wrongly", async (D) => {
  const { p } = await saved(D); await p.run(() => HubPdfSearch.enable()); await put(p, "en", plain("plain english")); await is(p, "en", "indexed"); D.no = /khmer-shapes/; await put(p, "kh", kh ? word(kh) : quartz("KhmerSangamMN")); await until(() => status(p, "kh"), (s) => s.offline && s.state === "queued", "it waits"); assert.deepEqual(await find(p, "សាកលវិទ្យាល័យ"), []); await put(p, "en2", plain("another english one")); await is(p, "en2", "indexed"); D.no = null; await p.offline(true); await wait(100); await p.offline(false); await until(() => status(p, "kh"), (s) => /^(indexed|partial)$/.test(s.state), "it is read"); assert.deepEqual(await find(p, "សាកលវិទ្យាល័យ"), ["kh:1"]);
}]);
let bad = 0; await Promise.all(list.filter((x) => !process.env.ONLY || x[0].includes(process.env.ONLY)).map(async ([name, fn]) => { const D = await door(), t = Date.now(); try { await fn(D); console.log(`✔ ${name} (${Date.now() - t} ms)`); } catch (e) { bad++; console.log(`✖ ${name}\n  ${e instanceof Error ? e.stack?.split("\n").slice(0, 8).join("\n  ") : e}`); } finally { D.end(); } }));
console.log(`${list.length - bad} passed, ${bad} failed (${B.version})`); await B.close(); process.exit(bad ? 1 : 0);
