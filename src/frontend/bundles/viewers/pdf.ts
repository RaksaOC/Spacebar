/* Our own PDF viewer: pages drawn as they come into view, text you can select and search, links, small page pictures, zoom and turn.
   mount(host, blob, { compact, name, onError, quotes, reads }) -> { destroy, page, pages }. compact: a file standing in a note. reads: the text of pages whose Khmer had to be put right. */

import type { FileMeta } from "@/models/file.ts";
import type { PdfView, QuoteHost, QuoteMark } from "@/view-models/cites.ts";
export interface ICState {
  side: string;
  prev: string;
  next: string;
  out: string;
  in: string;
  fit: string;
  turn: string;
  find: string;
  dark: string;
  x: string;
}
export interface Page {
  n: number;
  el: HTMLDivElement;
  w: number;
  h: number;
  r: any;
  page: any;
  shown: string;
  text: any;
  near?: boolean;
  job?: any;
  divs?: HTMLElement[];
  strs?: string[];
  items?: number[][];
  /** its text put right by o.reads; null: its own text is good */
  fix?: any;
  /** the text it had before, to find highlights made then */
  was?: any[];
}
/** highlights made on text that was put right count from here, so they are told from older ones */
const RIGHT = 1e6;

import * as pdfjs from "pdfjs-dist/legacy/build/pdf.mjs";
const HERE = import.meta.url.replace(/[^/]*$/, "").replace(/chunks\/$/, "");
pdfjs.GlobalWorkerOptions.workerSrc = HERE + "pdf.worker.js";

const IC: Record<string, string> = {
  note: '<path d="M6 3.500h8.500L19 8v12.500H6zM14 3.500V8.500h5M9 13h7M9 16.500h5"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>',
  side: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M9.500 5v14"/>', prev: '<path d="M14.500 6l-6 6 6 6"/>', next: '<path d="M9.500 6l6 6-6 6"/>', out: '<path d="M6 12h12"/>', in: '<path d="M6 12h12M12 6v12"/>',
  fit: '<path d="M4 7v10M20 7v10M8 12h8M10 9.500L7.500 12l2.500 2.500M14 9.500l2.500 2.500-2.500 2.500"/>', turn: '<path d="M19 12a7 7 0 1 1-2.500-5.400"/><path d="M19.500 3.500v4h-4"/>', find: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4 4"/>', dark: '<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
};
const ic = (k: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const btn = (k: string, tip: string) => `<button type="button" data-p="${k}" aria-label="${tip}" data-tip="${tip}">${ic(k)}</button>`;
let styled = false;
/** The document itself, for reading its text and drawing its pages (lesson-make.ts): a pdf.ts loading task. */
export const open = async (blob: any) => pdfjs.getDocument((({ data: await blob.arrayBuffer(), cMapUrl: HERE + "pdf/cmaps/", cMapPacked: true, standardFontDataUrl: HERE + "pdf/fonts/", wasmUrl: HERE + "pdf/wasm/", isEvalSupported: false }) as any));
function style() {
  if (styled) return; styled = true;
  const s = document.createElement("style");
  s.textContent = `.pv{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;background:color-mix(in srgb,var(--ink) 7%,var(--bg));color:var(--ink);font:600 13px var(--f-body,system-ui)}
.pv-bar{display:flex;align-items:center;gap:2px;padding:5px 8px;border-bottom:1px solid var(--nb);background:var(--bg);flex:none;min-width:0;container-type:inline-size}.pv-bar button{width:32px;height:32px;border:0;border-radius:8px;background:none;color:inherit;display:grid;place-items:center;padding:0;cursor:pointer;flex:none}.pv-bar button:hover{background:var(--surface-2,rgba(128,128,128,.15))}.pv-bar button.on{background:color-mix(in srgb,var(--acc) 18%,transparent);color:var(--hi,var(--acc))}.pv-bar button:disabled{opacity:.35}.pv-bar svg{width:17px;height:17px}.pv-bar .sp{flex:1}
.pv-pg{display:flex;align-items:center;gap:5px;font-variant-numeric:tabular-nums;color:var(--muted);white-space:nowrap}.pv-pg input{width:40px;height:28px;text-align:center;border:1px solid var(--nb);border-radius:7px;background:var(--bg);color:var(--ink);font:inherit;padding:0}.pv-z{min-width:46px;text-align:center;font-variant-numeric:tabular-nums;color:var(--muted)}
.pv-mid{flex:1;min-height:0;display:flex}.pv-side{width:148px;flex:none;overflow:auto;border-right:1px solid var(--nb);background:var(--bg);padding:12px 0;overscroll-behavior:contain}.pv-side[hidden]{display:none}.pv-side button{display:block;width:104px;margin:0 auto 14px;border:0;padding:0;background:none;color:var(--muted);font:600 11.5px var(--f-body,system-ui);cursor:pointer}.pv-side canvas,.pv-side i{display:block;width:104px;background:#fff;border-radius:4px;box-shadow:0 0 0 1px var(--nb);margin-bottom:5px}.pv-side button.on canvas,.pv-side button.on i{box-shadow:0 0 0 2.5px var(--acc)}.pv-side button.on{color:var(--ink)}
.pv-sc{flex:1;min-width:0;overflow:auto;padding:18px 0 40px;position:relative;overscroll-behavior:contain}.pv-p{position:relative;margin:0 auto 16px;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2),0 6px 22px rgba(0,0,0,.14);--scale-round-x:1px;--scale-round-y:1px}.pv-p>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}.pv.night .pv-p>canvas,.pv.night .pv-side canvas{filter:invert(.92) hue-rotate(180deg)}.pv.night .pv-p{background:#141414}
.pv .textLayer{position:absolute;inset:0;font-weight:400;letter-spacing:0;word-spacing:0;overflow:clip;opacity:1;line-height:1;text-align:initial;forced-color-adjust:none;transform-origin:0 0;--min-font-size:1;--text-scale-factor:calc(var(--total-scale-factor)*var(--min-font-size));--min-font-size-inv:calc(1/var(--min-font-size))}.pv .textLayer :is(span,br){color:transparent;position:absolute;white-space:pre;cursor:text;transform-origin:0 0}.pv .textLayer>:not(.markedContent),.pv .textLayer .markedContent span:not(.markedContent){z-index:1;--font-height:0;font-size:calc(var(--text-scale-factor)*var(--font-height));--scale-x:1;--rotate:0deg;transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv))}.pv .textLayer .markedContent{display:contents}.pv .textLayer ::selection{background:rgba(0,102,204,.28)}.pv .textLayer br::selection{background:transparent}
.pv-a{position:absolute;z-index:2;border-radius:3px}.pv-a:hover{background:rgba(0,102,204,.14)}::highlight(pv-q-y){background:rgba(255,214,10,.42)}::highlight(pv-q-g){background:rgba(52,199,89,.36)}::highlight(pv-q-b){background:rgba(50,173,230,.36)}::highlight(pv-q-p){background:rgba(255,111,174,.4)}::highlight(pv-hit){background:rgba(255,150,10,.45)}
.pv-q{position:absolute;z-index:6;display:flex;gap:2px;padding:5px;border-radius:12px;background:var(--bg);border:1px solid var(--nb);box-shadow:0 8px 30px rgba(0,0,0,.25)}.pv-q button{width:32px;height:32px;display:grid;place-items:center;padding:0;border:0;border-radius:8px;background:none;color:var(--ink);cursor:pointer}.pv-q button:hover{background:var(--surface-2,rgba(128,128,128,.15))}.pv-q i{width:18px;height:18px;border-radius:50%;background:var(--c)}.pv-q .on i{box-shadow:0 0 0 2px var(--bg),0 0 0 4px var(--ink)}.pv-q svg{width:17px;height:17px}::highlight(pv-now){background:rgba(255,120,0,.65)}
.pv-f{position:absolute;right:14px;top:50px;z-index:5;display:flex;align-items:center;gap:4px;padding:6px;border-radius:12px;background:var(--bg);border:1px solid var(--nb);box-shadow:0 8px 30px rgba(0,0,0,.25)}.pv-f[hidden]{display:none}.pv-f input{width:170px;height:30px;border:1px solid var(--nb);border-radius:8px;background:var(--bg);color:var(--ink);font:500 13px var(--f-body,system-ui);padding:0 9px}.pv-f button{width:28px;height:28px;border:0;background:none;color:inherit;border-radius:7px;cursor:pointer;display:grid;place-items:center;padding:0}.pv-f svg{width:15px;height:15px}.pv-f span{min-width:46px;text-align:center;color:var(--muted);font-variant-numeric:tabular-nums;font-size:12px}
.pv-pw{margin:auto;display:grid;gap:10px;justify-items:center;padding:30px;text-align:center}.pv-pw input{height:36px;border:1px solid var(--nb);border-radius:9px;background:var(--bg);color:var(--ink);padding:0 12px;font:500 14px var(--f-body,system-ui)}
@container (max-width:470px){.pv-bar [data-p=turn],.pv-bar [data-p=dark],.pv-bar .pv-z{display:none}}@container (max-width:350px){.pv-bar [data-p=fit],.pv-bar [data-p=side]{display:none}}`;
  document.head.appendChild(s);
}
const store = (v?: string) => { try { if (v === undefined) return JSON.parse(localStorage.getItem("hub-pdf") || "{}"); localStorage.setItem("hub-pdf", JSON.stringify(v)); } catch { return {}; } };

export async function mount(host: HTMLDivElement, blob: Response, o: { compact?: boolean; name?: string | undefined; onError?: (a0?: any) => void; quotes?: QuoteHost | null; reads?: Promise<{ text: (n: number, page: any) => Promise<any>; end: () => void } | null> } = {}): Promise<PdfView> {
  style();
  const pref = store() || {}, el = document.createElement("div"); el.className = "pv"; if (pref.night) el.classList.add("night");
  el.innerHTML = `<div class="pv-bar">${btn("side", "Pages")}${btn("prev", "Page before")}<label class="pv-pg"><input inputmode="numeric" aria-label="Page" value="1"><span>/ …</span></label>${btn("next", "Next page")}<span class="sp"></span>${btn("out", "Smaller")}<span class="pv-z">100%</span>${btn("in", "Bigger")}${btn("fit", "Fit the width")}${btn("turn", "Turn")}${btn("dark", "Dark pages")}${btn("find", "Find")}</div><div class="pv-mid"><div class="pv-side" hidden></div><div class="pv-sc" tabindex="0" aria-label="PDF pages"></div></div><div class="pv-f" hidden><input type="text" placeholder="Find in this PDF" aria-label="Find in this PDF"><span></span>${btn("prev", "Match before")}${btn("next", "Next match")}${btn("x", "Close")}</div>`;
  host.replaceChildren(el);
  const $ = <E extends Element = HTMLElement>(s: string) => el.querySelector(s), sc = $(".pv-sc"), side = $(".pv-side"), num = $(".pv-pg input"), fbox = $(".pv-f"), fin = $(".pv-f input");
  let dead = false, doc: any = null, pages: Page[] = [], scale = 1, fit = true, rot = 0, cur = 1, io: IntersectionObserver = null!, sio: IntersectionObserver = null!, ro: ResizeObserver = null!, keep: number = null!;
  $('[data-p="dark"]').classList.toggle("on", !!pref.night);
  const task = await open(blob), reads = Promise.resolve(o.reads || null).catch(() => null);
  task.onPassword = (give: (a0: string) => void, why: number) => {
    const w = document.createElement("form"); w.className = "pv-pw"; w.innerHTML = `<b>${why === 2 ? "That password isn\u2019t right" : "This PDF has a password"}</b><input type="password" autocomplete="off" aria-label="Password"><button type="submit" class="btn primary">Open</button>`; sc.replaceChildren(w); w.addEventListener("submit", (e) => { e.preventDefault(); give(w.querySelector<HTMLInputElement>("input").value); w.remove(); }); w.querySelector("input").focus();
  };
  const HL = window.CSS && CSS.highlights && window.Highlight, off = new AbortController();
  const TINT: [string, string, string][] = [["y", "Yellow", "#ffd60a"], ["g", "Green", "#34c759"], ["b", "Blue", "#32ade6"], ["p", "Pink", "#ff6fae"]];
  let kept: QuoteMark[] = [], bar: HTMLElement | null = null, pt: ReturnType<typeof setTimeout> | undefined, held = false;
  const api = { destroy() { dead = true; io && io.disconnect(); sio && sio.disconnect(); ro && ro.disconnect(); clear(); wipe(); shut(); document.removeEventListener("keydown", keys, true); off.abort(); clearTimeout(pt); task.destroy(); reads.then((r) => r && r.end()); el.remove(); }, get page() { return cur; }, get pages() { return pages.length; }, paint, spot, words };
  try { doc = await task.promise; } catch (e) { if (!dead) { el.remove(); o.onError && o.onError(e); } return api; }
  if (dead) return api;
  /* every page starts out the size of the first; the real size is set when it is read */
  const first = await doc.getPage(1), base = first.getViewport({ scale: 1 });
  for (let i = 1; i <= doc.numPages; i++) { const d = document.createElement("div"); d.className = "pv-p"; d.dataset.n = i as unknown as string; pages.push({ n: i, el: d, w: base.width, h: base.height, r: base.rotation, page: i === 1 ? first : null, shown: "", text: null }); }
  sc.replaceChildren(...pages.map((p) => p.el)); $(".pv-pg span").textContent = "/ " + pages.length; if (pages.length < 2) $('[data-p="side"]').hidden = true;
  const dims = (p: Page) => (rot % 180 ? [p.h, p.w] : [p.w, p.h]);
  const box = (p: Page) => { const [w, h] = dims(p); p.el.style.width = Math.floor(w * scale) + "px"; p.el.style.height = Math.floor(h * scale) + "px"; p.el.style.setProperty("--total-scale-factor", scale); p.el.style.setProperty("--scale-factor", scale); };
  function layout() {
    if (dead || !sc.clientWidth) return;
    const p = pages[cur - 1], at = keep || (p ? (sc.scrollTop - p.el.offsetTop) / (p.el.offsetHeight || 1) : 0); keep = null!;
    if (fit) scale = Math.max(0.2, Math.min(3, (sc.clientWidth - (sc.clientWidth < 560 ? 16 : 48)) / Math.max(...pages.slice(0, 40).map((x) => dims(x)[0])))); if (fit && !o.compact) scale = Math.min(scale, 1.7);
    pages.forEach(box); $(".pv-z").textContent = Math.round(scale * 100) + "%"; $('[data-p="fit"]').classList.toggle("on", fit); if (p) sc.scrollTop = p.el.offsetTop + at * p.el.offsetHeight; pages.forEach((x) => x.near && draw(x));
  }
  async function draw(p: Page) {
    const key = scale.toFixed(3) + "|" + rot; if (p.shown === key || dead) return; p.shown = key; if (p.job) { p.job.cancel(); p.job = null; }
    try {
      p.page = p.page || await doc.getPage(p.n); const v0 = p.page.getViewport({ scale: 1 }); if (Math.abs(v0.width - p.w) > 1 || Math.abs(v0.height - p.h) > 1) { p.w = v0.width; p.h = v0.height; box(p); }
      const vp = p.page.getViewport({ scale, rotation: (p.page.rotate + rot) % 360 }), dpr = Math.min(3, devicePixelRatio || 1), k = Math.min(dpr, Math.sqrt(16e6 / (vp.width * vp.height))), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(vp.width * k)); c.height = Math.max(1, Math.round(vp.height * k));
      p.job = p.page.render({ canvas: c, viewport: vp, transform: k === 1 ? null : [k, 0, 0, k, 0, 0] }); await p.job.promise; p.job = null; if (dead || p.shown !== key) return; if (!p.el.firstChild) p.el.replaceChildren(c); const fix = await better(p); if (dead || p.shown !== key) return; if (fix && !p.was && o.quotes) p.was = (await p.page.getTextContent({ includeMarkedContent: true })).items.filter((i: any) => i.str !== undefined);
      const tl = document.createElement("div"); tl.className = "textLayer"; const T = new pdfjs.TextLayer({ textContentSource: fix || p.page.streamTextContent({ includeMarkedContent: true }), container: tl, viewport: vp }); p.el.replaceChildren(c, tl); await T.render(); p.divs = T.textDivs; p.strs = T.textContentItemsStr; if (dead || p.shown !== key) return;
      for (const a of await p.page.getAnnotations({ intent: "display" })) if (a.subtype === "Link" && (a.url || a.dest)) { const r = [...vp.convertToViewportPoint(a.rect[0], a.rect[1]), ...vp.convertToViewportPoint(a.rect[2], a.rect[3])], l = document.createElement("a"); l.className = "pv-a"; l.style.cssText = `left:${Math.min(r[0], r[2])}px;top:${Math.min(r[1], r[3])}px;width:${Math.abs(r[0] - r[2])}px;height:${Math.abs(r[1] - r[3])}px`; if (a.url) { l.href = a.url; l.target = "_blank"; l.rel = "noopener noreferrer"; } else { l.href = "#"; l.addEventListener("click", (e) => { e.preventDefault(); toDest(a.dest); }); } p.el.appendChild(l); }
      marks(); paint();
    } catch (e: any) { if (e && e.name !== "RenderingCancelledException") p.shown = ""; }
  }
  function drop(p: Page) { if (p.job) { p.job.cancel(); p.job = null; } p.shown = ""; p.divs = null!; p.el.replaceChildren(); }
  async function toDest(d: number) { try { const x = typeof d === "string" ? await doc.getDestination(d) : d, i = await doc.getPageIndex(x[0]); go(i + 1); } catch { /* a link to nowhere */ } }
  io = new IntersectionObserver((es) => es.forEach((e) => { const p = pages[((e.target as HTMLElement).dataset.n as unknown as number) - 1]; p.near = e.isIntersecting; if (p.near) draw(p); else if (p.shown) drop(p); }), { root: sc, rootMargin: "900px 0px" }); 
  function go(n: number, smooth?: any) { n = Math.max(1, Math.min(pages.length, n)); sc.scrollTo({ top: pages[n - 1].el.offsetTop - 12, behavior: smooth ? "smooth" : "auto" }); seen(n); }
  function seen(n: number) { cur = n; if (document.activeElement !== num) (num as HTMLInputElement).value = n as unknown as string; (($('[data-p="prev"]')) as HTMLInputElement).disabled = n < 2; (($('[data-p="next"]')) as HTMLInputElement).disabled = n >= pages.length; for (const b of side.children) { const on = +(b as HTMLElement).dataset.n! === n; if (on && !b.classList.contains("on")) b.scrollIntoView({ block: "nearest" }); b.classList.toggle("on", on); } }
  sc.addEventListener("scroll", () => { const y = sc.scrollTop + sc.clientHeight * 0.4; let n = 1; for (const p of pages) { if (p.el.offsetTop > y) break; n = p.n; } if (n !== cur) seen(n); }, { passive: true });
  function zoom(d: number, at?: string) { const Z = [0.25, 0.33, 0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4], n = d > 0 ? Z.find((z) => z > scale + 0.01) : [...Z].reverse().find((z) => z < scale - 0.01); if (!n) return; fit = false; const p = pages[cur - 1]; keep = (sc.scrollTop - p.el.offsetTop) / p.el.offsetHeight; scale = n; layout(); }
  /* small pictures of the pages, drawn as they are scrolled to */
  function thumbs() {
    if (side.firstChild) return; for (const p of pages) { const b = document.createElement("button"); b.type = "button"; b.dataset.n = p.n as unknown as string; b.innerHTML = `<i style="aspect-ratio:${p.w}/${p.h}"></i>${p.n}`; b.addEventListener("click", () => go(p.n)); side.appendChild(b); }
    sio = new IntersectionObserver((es) => es.forEach(async (e) => { if (!e.isIntersecting) return; sio.unobserve(e.target); try { const g = await doc.getPage(+(e.target as HTMLElement).dataset.n!), v = g.getViewport({ scale: 1 }), vp = g.getViewport({ scale: 208 / v.width }), c = document.createElement("canvas"); c.width = 208; c.height = Math.round(vp.height); await g.render({ canvas: c, viewport: vp }).promise; const i = e.target.querySelector("i"); if (i) i.replaceWith(c); } catch { /* closed meanwhile */ } }), { root: side, rootMargin: "300px 0px" }); [...side.children].forEach((b) => sio.observe(b)); seen(cur);
  }
  /* find: the whole document is read once, matches are marked on the pages that are drawn */
  let hits: { n: number; i: number }[] = [], at = -1, q = "", run = 0;
  function clear() { if (HL) { CSS.highlights.delete("pv-hit"); CSS.highlights.delete("pv-now"); } }
  async function textOf(p: Page) { if (p.text == null) { p.page = p.page || await doc.getPage(p.n); const c = await better(p) || await p.page.getTextContent({ includeMarkedContent: true }); p.items = c.items.filter((i: { str: string }) => i.str !== undefined).map((i: { str: string }) => i.str); p.text = p.items!.join("").toLowerCase(); } return p.text; }
  /* Khmer that the PDF names wrongly: o.reads gives the text of a page with the right letters (pdf-khmer.ts) */
  async function better(p: Page) { if (p.fix === undefined) { const R = await reads; try { p.fix = R ? await R.text(p.n, p.page) : null; } catch { p.fix = null; } } return p.fix; }
  /* where a highlight is in the text as it is now. One made before the text was put right is found by where its words stand on the page */
  function place(p: Page, m: { from: number; len: number }): [number, number] | null {
    if (!p.fix) return m.from < RIGHT ? [m.from, m.len] : null; if (m.from >= RIGHT) return [m.from - RIGHT, m.len]; let i = 0, a = -1, z = -1; const spots = (p.was || []).filter((t) => { const on = t.str.trim() && i < m.from + m.len && i + t.str.length > m.from; i += t.str.length; return on; }); i = 0;
    for (const t of p.fix.items) { if (t.str === undefined) continue; const x = t.transform[4]; if (t.str.trim() && spots.some((s) => Math.abs(s.transform[5] - t.transform[5]) < 3 && Math.min(x + t.width, s.transform[4] + Math.max(s.width, .6)) - Math.max(x, s.transform[4]) > .3)) { if (a < 0) a = i; z = i + t.str.length; } i += t.str.length; } return a < 0 ? null : [a, z - a];
  }
  const placed = (p: Page, m: { from: number; len: number }) => { const w = p.divs && place(p, m); return w ? range(p, w[0], w[1]) : null; };
  function range(p: Page, from: number, len: number) { if (!p.divs) return null; const r = document.createRange(); let i = 0, n = 0, a = false; for (; n < p.divs.length; n++) { const s = p.strs![n], t = p.divs[n].firstChild; if (!a && from < i + s.length && t) { r.setStart(t, from - i); a = true; } if (a && from + len <= i + s.length && t) { r.setEnd(t, from + len - i); return r; } i += s.length; } return null; }
  function marks() { if (!HL || !q) return; const all = new Highlight(), one = new Highlight(); hits.forEach((h, i) => { const r = range(pages[h.n - 1], h.i, q.length); if (r) (i === at ? one : all).add(r); }); CSS.highlights.set("pv-hit", all); CSS.highlights.set("pv-now", one); }
  /* highlights: kept by the page around this (o.quotes), painted here */
  function wipe() { if (HL && o.quotes) TINT.forEach(([c]) => CSS.highlights.delete("pv-q-" + c)); }
  function paint() { if (!HL || !o.quotes || dead) return; kept = o.quotes.list(); TINT.forEach(([c], k) => { const h = new Highlight(); h.priority = -1; kept.forEach((m) => { const p = pages[m.p - 1]; if (!p || (TINT.some((t) => t[0] === m.c) ? m.c !== c : k > 0)) return; const r = placed(p, m); if (r) h.add(r); }); CSS.highlights.set("pv-q-" + c, h); }); }
  function shut() { if (bar) { bar.remove(); bar = null; } }
  function pop(b: DOMRect, on: QuoteMark | null, use: (c: string) => void) {
    shut(); const w = bar = document.createElement("div"); w.className = "pv-q"; w.setAttribute("role", "toolbar"); w.setAttribute("aria-label", "Highlight");
    w.innerHTML = TINT.map(([c, n, v]) => `<button type="button" data-c="${c}" aria-label="${n}" data-tip="${n}" style="--c:${v}"${on && on.c === c ? ' class="on"' : ""}><i></i></button>`).join("") + (on ? btn("note", "Open the note") + btn("trash", "Remove") : "");
    w.addEventListener("pointerdown", (e) => e.preventDefault()); w.addEventListener("click", (e) => { const t = (e.target as HTMLElement).closest<HTMLElement>("button"); if (!t) return; shut(); if (t.dataset.c) use(t.dataset.c); else if (on && t.dataset.p === "trash") o.quotes!.drop(on); else if (on) o.quotes!.open(on); });
    el.appendChild(w); const s = el.getBoundingClientRect(), top = $(".pv-mid").offsetTop + 6; let y = b.top - s.top - w.offsetHeight - 8; if (y < top) y = b.bottom - s.top + 8; w.style.top = Math.max(top, Math.min(y, s.height - w.offsetHeight - 8)) + "px"; w.style.left = Math.max(8, Math.min(b.left - s.left + b.width / 2 - w.offsetWidth / 2, s.width - w.offsetWidth - 8)) + "px";
  }
  /* what is selected, page by page: where it starts in the text of the page, and its words with the line breaks taken out */
  function chosen() {
    const s = getSelection(), out: { m: QuoteMark; text: string }[] = []; if (!s || !s.rangeCount || s.isCollapsed) return out; const r = s.getRangeAt(0); if (!sc.contains(r.commonAncestorContainer)) return out;
    for (const p of pages) { if (!p.divs || !r.intersectsNode(p.el)) continue; let i = 0, from = -1, to = 0, text = "", y = NaN; p.divs.forEach((d, n) => { const t = d.firstChild, len = p.strs![n].length; if (t && len && r.intersectsNode(t)) { const a = r.startContainer === t ? r.startOffset : 0, b = r.endContainer === t ? r.endOffset : len; if (b > a) { const q = d.getBoundingClientRect(), mid = q.top + q.height / 2, bit = p.strs![n].slice(a, b); if (text && Math.abs(mid - y) > q.height * 0.6 && !(/[\u1780-\u17ff]$/.test(text) && /^[\u1780-\u17ff]/.test(bit))) text = /\p{Ll}[-\u00ad\u2010]$/u.test(text) && /^\p{Ll}/u.test(bit) ? text.slice(0, -1) : text + " "; y = mid; if (from < 0) from = i + a; to = i + b; text += bit; } } i += len; });
      text = text.replace(/\s+/g, " ").trim(); if (from >= 0 && text) out.push({ m: { p: p.n, from: from + (p.fix ? RIGHT : 0), len: to - from, c: "y" }, text }); }
    return out;
  }
  function picked() { clearTimeout(pt); pt = setTimeout(() => { if (dead || held) return; const L = chosen(); if (!L.length) { if (bar && !bar.dataset.at) shut(); return; } pop(getSelection()!.getRangeAt(0).getBoundingClientRect(), null, (c) => { L.forEach((x) => { if (!kept.some((k) => k.p === x.m.p && k.from === x.m.from && k.len === x.m.len)) o.quotes!.add({ ...x.m, c }, x.text); }); getSelection()!.removeAllRanges(); }); }, 120); }
  if (o.quotes && HL) {
    document.addEventListener("selectionchange", picked, { signal: off.signal }); sc.addEventListener("pointerdown", () => { held = true; shut(); }); document.addEventListener("pointerup", () => { if (held) { held = false; picked(); } }, { signal: off.signal }); document.addEventListener("pointercancel", () => { held = false; }, { signal: off.signal }); sc.addEventListener("scroll", shut, { passive: true });
    sc.addEventListener("click", (e) => { const s = getSelection(); if ((s && !s.isCollapsed) || (e.target as HTMLElement).closest(".pv-a")) return; for (const m of kept) { const p = pages[m.p - 1], r = p && placed(p, m), b = r && [...r.getClientRects()].find((q) => e.clientX >= q.left && e.clientX <= q.right && e.clientY >= q.top && e.clientY <= q.bottom); if (b) { pop(b, m, (c) => o.quotes!.tint(m, c)); bar!.dataset.at = "1"; clearTimeout(pt); return; } } });
  }
  function spot(n: number, from: number, len: number) { const p = pages[n - 1]; if (!p) return; go(n); let k = 0; const look = () => { if (dead || k++ > 60) return; const r = placed(p, { from, len }); if (!r) return void setTimeout(look, 80); const b = r.getBoundingClientRect(), s = sc.getBoundingClientRect(); sc.scrollTop += b.top - s.top - s.height / 3; }; look(); }
  async function words(n: number) { const p = pages[n - 1]; if (!p) return ""; p.page = p.page || await doc.getPage(n); const c = await better(p) || await p.page.getTextContent(); return c.items.map((i: { str?: string; hasEOL?: boolean }) => (i.str || "") + (i.hasEOL ? "\n" : "")).join(""); }
  async function search(v: string) { q = v.trim().toLowerCase(); hits = []; at = -1; clear(); const my = ++run, say = $(".pv-f span"); if (!q) { say.textContent = ""; return; } for (const p of pages) { const t = await textOf(p); if (my !== run || dead) return; for (let i = t.indexOf(q); i >= 0 && hits.length < 2000; i = t.indexOf(q, i + q.length)) { hits.push({ n: p.n, i }); if (hits.length === 1) { at = 0; show(); } } } say.textContent = hits.length ? at + 1 + " / " + hits.length : "None"; marks(); }
  function show() { const h = hits[at]; if (!h) return; $(".pv-f span").textContent = at + 1 + " / " + hits.length; const p = pages[h.n - 1]; marks(); const r = range(p, h.i, q.length); if (r) { const b = r.getBoundingClientRect(), s = sc.getBoundingClientRect(); if (b.top < s.top + 40 || b.bottom > s.bottom - 40) sc.scrollTop += b.top - s.top - s.height / 3; } else { go(h.n); let n = 0; const wait = () => { if (dead || n++ > 30 || hits[at] !== h) return; if (p.divs) show(); else setTimeout(wait, 80); }; setTimeout(wait, 80); } }
  const step = (d: number) => { if (hits.length) { at = (at + d + hits.length) % hits.length; show(); } }, find = (on: boolean) => { fbox.hidden = !on; $('.pv-bar [data-p="find"]').classList.toggle("on", on); if (on) { fin.focus(); (fin as HTMLInputElement).select(); } else { q = ""; run++; clear(); } };
  let ft: NodeJS.Timeout | number = 0; fin.addEventListener("input", () => { clearTimeout(ft); ft = setTimeout(() => search((fin as HTMLInputElement).value), 220); }); fin.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); step(e.shiftKey ? -1 : 1); } if (e.key === "Escape") { e.preventDefault(); find(false); sc.focus(); } });
  fbox.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-p]"); if (b) ({ prev: () => step(-1), next: () => step(1), x: () => find(false) } as Record<string, () => void>)[b.dataset.p!](); });
  $(".pv-bar").addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest("[data-p]"); if (!b) return; const k = b.dataset.p;
    if (k === "side") { side.hidden = !side.hidden; b.classList.toggle("on", !side.hidden); if (!side.hidden) thumbs(); requestAnimationFrame(layout); }
    if (k === "prev") go(cur - 1); if (k === "next") go(cur + 1); if (k === "out") zoom(-1); if (k === "in") zoom(1); if (k === "fit") { fit = !fit || scale < 0.2; layout(); } if (k === "turn") { rot = (rot + 90) % 360; layout(); }
    if (k === "dark") { const n = el.classList.toggle("night"); b.classList.toggle("on", n); store({ ...store(), night: n }); } if (k === "find") find(fbox.hidden as boolean);
  });
  num.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); const n = parseInt((num as HTMLInputElement).value, 10) || cur; num.blur(); go(n); } }); num.addEventListener("focus", () => (num as HTMLInputElement).select()); num.addEventListener("blur", () => { (num as HTMLInputElement).value = cur as unknown as string; });
  /* keys work while the viewer has the focus, or when it is the open file */
  function keys(e: KeyboardEvent) {
    const t = e.target as HTMLElement, mine = el.contains(t as Node) || (!o.compact && t === document.body); if (!mine || /^(INPUT|TEXTAREA)$/.test(t.tagName)) return; const m = e.metaKey || e.ctrlKey;
    if (m && e.key.toLowerCase() === "f") { e.preventDefault(); e.stopPropagation(); find(true); } else if (m && /^[=+]$/.test(e.key)) { e.preventDefault(); zoom(1); } else if (m && e.key === "-") { e.preventDefault(); zoom(-1); } else if (m && e.key === "0") { e.preventDefault(); fit = true; layout(); }
    else if (!m && (e.key === "ArrowRight" || e.key === "PageDown")) { e.preventDefault(); go(cur + 1); } else if (!m && (e.key === "ArrowLeft" || e.key === "PageUp")) { e.preventDefault(); go(cur - 1); } else if (t === document.body && /^Arrow(Up|Down)$/.test(e.key)) { e.preventDefault(); sc.scrollTop += e.key === "ArrowDown" ? 60 : -60; }
  }
  document.addEventListener("keydown", keys, true);
  sc.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); if (Date.now() - (sc._z || 0) < 90) return; sc._z = Date.now(); zoom(e.deltaY < 0 ? 1 : -1); }, { passive: false });
  let rw = 0; ro = new ResizeObserver(() => { if (sc.clientWidth !== rw) { rw = sc.clientWidth; if (fit) layout(); } }); layout(); ro.observe(sc); pages.forEach((p) => io.observe(p.el)); seen(1);
  return api;
}

/* ---------- for the tools (src/frontend/features/files/pdf-tools.ts) ---------- */
/** opens a file for reading; asks(why) gives the password */
export async function read(bytes: Uint8Array, password?: string | undefined) { const t = pdfjs.getDocument((({ data: bytes.slice(), password, cMapUrl: HERE + "pdf/cmaps/", cMapPacked: true, standardFontDataUrl: HERE + "pdf/fonts/", wasmUrl: HERE + "pdf/wasm/", isEvalSupported: false, enableXfa: false, fontExtraProperties: true }) as any)), d: any = await t.promise; d.end = () => t.destroy(); return d; }
const EMPTY = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 9 9]>>endobj\nxref\n0 4\n0000000000 65535 f \n0000000009 00000 n \n0000000052 00000 n \n0000000101 00000 n \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n160\n%%EOF";
/** pages of one or more files as one clean file, without a password: list of { data, pages: places from 0, or none for all } */
export async function gather(list: { data: Uint8Array ; pages?: number[] }[], password?: string | undefined) { const d = await read(list[0].data, password); try { const n = d.numPages, one = (x: { data: Uint8Array ; pages?: number[] }, i: number) => ({ document: i ? x.data : null, includePages: x.pages || (i ? undefined : [[0, n - 1]]) }); const L = list.map(one); if (list.length > 1 || !(await d.getMetadata()).info.EncryptFilterName) return await d.extractPages(L);
  /* pdf.js keeps the password on pages that all come from one file, so an empty page of another file joins them and is taken out again */
  const all = await d.extractPages([...L, { document: new TextEncoder().encode(EMPTY) }]), e = await read(all); try { return await e.extractPages([{ document: null, includePages: [[0, e.numPages - 2]] }]); } finally { e.end(); } } finally { d.end(); } }
/** a page as a picture */
export async function draw(page: any, scale: number, o: { rotation?: number; back?: string; bare?: boolean; keep?: (i: number) => boolean } = {}) { const v = page.getViewport({ scale, rotation: o.rotation }), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(v.width)); c.height = Math.max(1, Math.round(v.height)); await page.render({ canvas: c, viewport: v, background: o.back || "#fff", annotationMode: o.bare ? 0 : 1, ...(o.keep ? { operationsFilter: o.keep } : {}) }).promise; return c; }
export const OPS = pdfjs.OPS as Record<string, number>;
/** the pictures inside a page, as canvases */
export async function pictures(page: { getOperatorList: () => any; commonObjs: any; objs: any }) {
  const L = await page.getOperatorList(), out = [], view = (page as any).getViewport({ scale: 1 }), mul = (a: number[], b: number[]) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]], had = new Set(), O = pdfjs.OPS, get = (id: string) => new Promise((ok) => { const s = id.startsWith("g_") ? page.commonObjs : page.objs, t = setTimeout(() => ok(null), 4000); s.get(id, (x: any) => { clearTimeout(t); ok(x); }); });
  let now = view.transform as number[]; const kept: number[][] = [];
  for (let i = 0; i < L.fnArray.length; i++) { const f = L.fnArray[i], a = L.argsArray[i]; if (f === O.save || f === O.paintFormXObjectBegin) kept.push(now); if (f === O.restore || f === O.paintFormXObjectEnd) now = kept.pop() || now; if (f === O.transform) now = mul(now, a); if (f === O.paintFormXObjectBegin && a[0]) now = mul(now, a[0]); if (f !== O.paintImageXObject && f !== O.paintInlineImageXObject) continue; const id = typeof a[0] === "string" ? a[0] : ""; if (id && had.has(id)) continue; had.add(id); const m = id ? await get(id) : a[0]; if (!m || m.width < 16 || m.height < 16) continue; const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = m.width; c.height = m.height; if (m.bitmap) g!.drawImage(m.bitmap, 0, 0); else if (m.data) { const d = g!.createImageData(m.width, m.height), n = m.width * m.height, s = m.data, k = m.kind; for (let p = 0; p < n; p++) { if (k === 1) { const w = (m.width + 7) >> 3, x = p % m.width, y = (p / m.width) | 0, b = (s[y * w + (x >> 3)] >> (7 - (x & 7))) & 1 ? 255 : 0; d.data.set([b, b, b, 255], p * 4); } else if (k === 2) d.data.set([s[p * 3], s[p * 3 + 1], s[p * 3 + 2], 255], p * 4); else d.data.set([s[p * 4], s[p * 4 + 1], s[p * 4 + 2], s[p * 4 + 3]], p * 4); } g!.putImageData(d, 0, 0); } else continue; const X = [0, now[0], now[2], now[0] + now[2]], Y = [0, now[1], now[3], now[1] + now[3]], x = Math.min(...X), y = Math.min(...Y); out.push(Object.assign(c, { at: { x: x + now[4], y: y + now[5], w: Math.max(...X) - x, h: Math.max(...Y) - y } })); }
  return out;
}
