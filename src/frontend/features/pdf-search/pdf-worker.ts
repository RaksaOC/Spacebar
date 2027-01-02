/* What takes time in the search in PDFs, away from the page: a worker that reads (one PDF at a time, a page after the other, with a rest in between), and another one of the same that searches.
   The page (pdf-lifecycle.ts) says what to do, and stops it by ending the worker, whatever it is doing; that also gives back all of its memory. The worker keeps what it read in the database itself, so the words of a PDF never go
   through the page. It asks the network for nothing but the scripts of this site. */
import type { PdfDoc, PdfJob, PdfLeft, PdfOrder, PdfReply } from "@/view-models/pdf-search.ts";
import { open as openPdf, type Book } from "./pdf-extract.js";
import { grams, pack } from "./pdf-index.js";
import { normal } from "./pdf-normalize.js";
import { make } from "./pdf-query.js";
import { open, type StagedPage } from "./pdf-storage.js";

const me = self as any, say = (m: PdfReply) => me.postMessage(m), wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));
me.window = self; /* workspace-search.ts, whose way of comparing words this has too, puts itself there */
const words = import("/shared/core/workspace-search.js" as string);

/** As many pages are saved at a time; or what there is after a few seconds, so that little is done twice. */
const BATCH = 32, EVERY = 4000, LETTERS = 2e6;
/** Reading waits while someone uses the page or searches, but not for longer than this before each page: else it would never end for someone who goes on. */
const YIELD = 2000;
const store = open({ indexedDB, IDBKeyRange }), engine = make(store); let hold = 0;

/* pdf.js draws with what a page has: its clock for drawing, and elements. Here a canvas that is on no page does, and the clock doesn't stop when nobody looks at the tab */
let viewer: Promise<any> | undefined;
function pdfjs(): Promise<any> {
  const line: ((t: number) => void)[] = [], tick = new MessageChannel(); tick.port1.onmessage = () => line.shift()?.(performance.now()); me.requestAnimationFrame = (f: (t: number) => void) => { line.push(f); tick.port2.postMessage(0); return line.length; }; me.cancelAnimationFrame = () => {};
  const plain = () => ({ style: {}, getContext: () => null, remove() {}, append() {} }); me.document = { fonts: me.fonts, baseURI: me.location.href, createElement: (n: string) => (n === "canvas" ? new OffscreenCanvas(1, 1) : plain()), documentElement: plain() };
  return import("/viewers/pdf.js" as string);
}
const able = () => { try { return !!me.fonts && typeof FontFace !== "undefined" && !!new OffscreenCanvas(1, 1).getContext("2d"); } catch { return false; } };

async function read(m: Extract<PdfOrder, { do: "read" }>): Promise<void> {
  const job: PdfJob = m.job; if (!able()) return say({ say: "unsupported" }); await words; await store.join(m.who); let V: any, khmer: any; try { [V, khmer] = await Promise.all([viewer ||= pdfjs(), import("/features/files/pdf-khmer.js" as string)]); } catch { viewer = undefined; return say({ say: "offline" }); }
  let book: Book; try { book = await openPdf(m.file, { V, khmer }); } catch (e) { const n = (e as Error).name; if (n === "PdfWait") return say({ say: "offline" }); return say({ say: "read", state: n === "PdfPassword" ? "password-protected" : "failed", of: 0, read: 0, left: {} }); }
  try {
    const of = book.pages; if (of > m.pages) return say({ say: "read", state: "too-large", of, read: 0, left: {} }); const left: PdfLeft = { ...job.left }, before = (await store.usage()).bytes - job.bytes; let L: StagedPage[] = [], read1 = job.read, size = 0, last = performance.now(), told = false;
    /* false when it ends here: nobody wants it any more, or there is no room. That was said then */
    const keep = async (at: number) => {
      if (!L.length && at <= of) return true; if (!(await store.stage(job, { pages: L, at, of, read: read1, left }))) { say({ say: "over" }); return false; } L = []; size = 0; last = performance.now();
      /* after the first pages it can be told whether all of it will have room */
      if (!told && at <= of) { told = true; const u = await store.usage(), more = (u.bytes - before) / (at - 1) * (of - at + 1); if (u.bytes + more > u.budget) { say({ say: "full", need: Math.ceil(u.bytes - before + more), device: false }); return false; } } return true;
    };
    for (let n = job.at; n <= of; n++) {
      const from = performance.now(); while (performance.now() < hold && performance.now() - from < YIELD) await wait(60); const begun = performance.now(), p = await book.page(n); for (const w of p.left) left[w] = (left[w] || 0) + 1; if (p.text) read1++;
      L.push({ page: n, data: await pack(p), grams: grams(normal(p.text)) }); size += p.text.length; if (L.length >= BATCH || size > LETTERS || n === of || performance.now() - last > EVERY) if (!(await keep(n + 1))) return; say({ say: "page", at: n + 1, of });
      if (n % 64 === 0) await book.rest(); await wait(Math.min(200, (performance.now() - begun) * 0.25));
    }
    const some = Object.keys(left).length > 0; say({ say: "read", state: read1 ? (some ? "partial" : "indexed") : (left.slow || 0) + (left.broken || 0) + (left.big || 0) >= of ? "failed" : "no-text", of, read: read1, left });
  } catch (e) { const n = (e as Error).name; if (n === "PdfFull") { const u = await store.usage(); say({ say: "full", need: Math.ceil(u.budget * 0.02), device: u.bytes < u.budget * 0.95 }); } else if (n === "PdfWait") say({ say: "offline" }); else if (n === "PdfNoStore") say({ say: "over" }); else throw e; }
  finally { await book.end().catch(() => {}); }
}
async function care(m: Extract<PdfOrder, { do: "care" }>): Promise<void> { await words; let lost: PdfDoc[] = []; try { await store.join(m.who); lost = await store.sweep(); if (m.tidy) lost.push(...(await store.tidy())); } catch (e) { if (!/^Pdf(Full|NoStore)$/.test((e as Error).name)) throw e; } say({ say: "cared", lost }); }

const stopped = new Set<number>(); let who = "";
async function find(m: Extract<PdfOrder, { do: "find" }>): Promise<void> {
  try { await words; if (!who) throw new DOMException("Stopped", "AbortError"); say({ say: "found", id: m.id, answer: await engine.look(m.q, { allowed: m.allowed, limit: m.limit, cursor: m.cursor, ms: m.ms, stopped: () => stopped.has(m.id) }) }); }
  catch (e) { if ((e as Error).name === "PdfNoStore") await store.join(who).catch(() => {}); say({ say: "found", id: m.id, error: (e as Error).name || "Error" }); } finally { stopped.delete(m.id); }
}
let line: Promise<unknown> = Promise.resolve(); const fail = (e: unknown) => say({ say: "error", name: (e as Error)?.name || "Error" });
me.onmessage = (e: MessageEvent<PdfOrder>) => {
  const m = e.data; if (m.do === "hold") hold = Math.max(hold, performance.now() + m.ms); else if (m.do === "stop") stopped.add(m.id); else if (m.do === "clear") engine.clear();
  else line = line.then(() => (m.do === "read" ? read(m) : m.do === "care" ? care(m) : m.do === "find" ? find(m) : store.join(who = m.who))).catch(fail);
};
