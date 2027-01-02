/* The tools of a file: a panel beside the open file with everything that suits its kind (like the well known PDF and picture sites, but in here).
   mount(host, ctx) -> { destroy }. ctx: { m, blob(), kind, ext, app, stage, view() }.
   A tool is { id, n name, i icon, for(ctx), f fields | function, go(values, ctx) -> [{ name, blob }] | nothing, live(values, ctx), open(ctx), view(box, ctx) }. What comes out is
   shown with its size, to save beside the file, put in its place, or download. The tools themselves are in pdf-tools.ts, picture-tools.ts, text-tools.ts, media-tools.ts and data-tools.ts. */

import type { FileMeta, StoredFile } from "@/models/file.ts";
import type { FileTool, ToolApp, ToolContext, ToolField } from "@/view-models/file-tools.ts";
import type { DocumentLook } from "@/view-models/document-look.ts";

export interface ICState {
  next: string;
  folder: string;
  clip: string;
  back: string;
  x: string;
  up: string;
  down: string;
  plus: string;
  trash: string;
  get: string;
  ok: string;
  merge: string;
  split: string;
  pages: string;
  small: string;
  big: string;
  turn: string;
  num: string;
  water: string;
  crop: string;
  sign: string;
  pen: string;
  hide: string;
  lock: string;
  open: string;
  fix: string;
  pic: string;
  pics: string;
  text: string;
  word: string;
  md: string;
  scan: string;
  diff: string;
  info: string;
  gray: string;
  four: string;
  form: string;
  tune: string;
  swap: string;
  cut: string;
  wand: string;
  meme: string;
  frame: string;
  drop: string;
  film: string;
  icons: string;
  play: string;
  eye: string;
  brace: string;
  table: string;
  chart: string;
  wave: string;
  mute: string;
  speed: string;
  cube: string;
  ruler: string;
  map: string;
  star: string;
  clock: string;
  zip: string;
  book: string;
}

const P = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const IC: Record<string, string> = {
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>', next: '<path d="M9 5l7 7-7 7"/>', folder: '<path d="M3.5 7a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>', clip: '<path d="M19 11.5l-7.3 7.3a4.5 4.5 0 0 1-6.400-6.400L13 4.800a3 3 0 0 1 4.200 4.200l-7.5 7.5a1.5 1.5 0 0 1-2.100-2.100L14 8"/>',
  back: '<path d="M14.5 6l-6 6 6 6"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', up: '<path d="M6 14.5l6-6 6 6"/>', down: '<path d="M6 9.5l6 6 6-6"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10 11v5.5M14 11v5.5"/>', get: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', ok: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  merge: '<path d="M4 5h6v14H4zM14 5h6v14h-6zM10 12h4"/>', split: '<path d="M4 4h16v6H4zM4 14h16v6H4z"/>', pages: '<rect x="4" y="4" width="6.5" height="7" rx="1"/><rect x="13.5" y="4" width="6.5" height="7" rx="1"/><rect x="4" y="13.5" width="6.5" height="7" rx="1"/><path d="M16.7 14v6M13.7 17h6"/>', small: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>', big: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', turn: '<path d="M19 12a7 7 0 1 1-2.5-5.4"/><path d="M19.5 3.5v4h-4"/>', num: '<path d="M6 3.5h12v17H6zM11 16.5h2"/>', water: '<path d="M12 3.5c4 4.5 6 7.3 6 10.2a6 6 0 0 1-12 0C6 10.8 8 8 12 3.5z"/>', crop: '<path d="M7 2.5V17h14.5M2.5 7H17v14.5"/>', sign: '<path d="M3 17c3-8 6-11 7-9s-3 9-1 9 3-5 5-5 0 4 2 4 2-2 5-2M4 21h16"/>', pen: '<path d="M4 20l1-4.5L16.5 4l3.5 3.5L8.5 19zM14 6.5l3.5 3.5"/>', hide: '<rect x="3.5" y="9" width="17" height="6" rx="1" fill="currentColor"/><path d="M4 5h9M4 19h12"/>', lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>', open: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.5-2"/>', fix: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5L15 12l-3-3z"/>', pic: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-9 8.5"/>', pics: '<rect x="3.5" y="7" width="13.5" height="13" rx="2"/><path d="M7.5 7V4.5h13V17H17M4 17l4-4 4 4 2-2 3 3"/>', text: '<path d="M5 7V5h14v2M12 5v14M9 19h6"/>', word: '<path d="M5 3.5h9.5L19 8v12.5H5z"/><path d="M8 11l1.5 6 2.5-5 2.5 5L16 11"/>', md: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 15V9l2.5 3L11 9v6M16.5 9v6M14.5 13l2 2 2-2"/>', scan: '<path d="M4 8V4h4M20 8V4h-4M4 16v4h4M20 16v4h-4M8 10h8M8 14h5"/>', diff: '<path d="M4 4h7v16H4zM13 4h7v16h-7M6.5 8h2M6.5 12h2M15.5 8h2M15.5 15h2"/>', info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.1"/>', gray: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17a8.5 8.5 0 0 0 0-17z" fill="currentColor"/>', four: '<rect x="4" y="4" width="16" height="16" rx="1.5"/><path d="M12 4v16M4 12h16"/>', form: '<rect x="4" y="4" width="16" height="7" rx="1.5"/><path d="M7 7.5h5"/><rect x="4" y="14" width="5" height="5" rx="1"/><path d="M12 16.5h8"/>',
  tune: '<path d="M4 7h9M17 7h3M4 12h3M11 12h9M4 17h11M19 17h1"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17" r="2"/>', swap: '<path d="M4 9h13l-3.5-4M20 15H7l3.5 4"/>', cut: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.2 15.8L19 4M15.8 15.8L5 4"/>', wand: '<path d="M5 19L15 9M17 3v4M15 5h4M19 11v3M17.5 12.5h3M9 4v3M7.5 5.5h3"/>', meme: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M7 8h10M7 16h10"/>', frame: '<rect x="3.5" y="3.5" width="17" height="17" rx="2"/><rect x="7.5" y="7.5" width="9" height="9" rx="1"/>', drop: '<path d="M14 4l6 6M12.5 5.5l6 6M15 8L6 17l-2 3 3-2 9-9"/>', film: '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M16 5v14M3.5 9.5H8M3.5 14.5H8M16 9.5h4.5M16 14.5h4.5"/>', icons: '<rect x="4" y="4" width="10" height="10" rx="2.5"/><rect x="16.5" y="8" width="4" height="4" rx="1"/><rect x="8" y="16.5" width="4" height="4" rx="1"/>',
  play: '<path d="M7 4.5l12 7.5-12 7.5z"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>', brace: '<path d="M9 4c-3 0-3 2-3 4s0 4-2.5 4C6 12 6 14 6 16s0 4 3 4M15 4c3 0 3 2 3 4s0 4 2.5 4C18 12 18 14 18 16s0 4-3 4"/>', table: '<rect x="3.5" y="4.5" width="17" height="15" rx="1.5"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v15"/>', chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>', wave: '<path d="M3 12h2l2-6 3 12 3-15 3 14 2-5h3"/>', mute: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9.5l5 5M21.5 9.5l-5 5"/>', speed: '<path d="M4.5 17a8.5 8.5 0 1 1 15 0M12 14l4-5"/>', cube: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>', ruler: '<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2"/>', map: '<path d="M9 4L3.5 6.5v13L9 17l6 3 5.5-2.5v-13L15 7zM9 4v13M15 7v13"/>', star: '<path d="M12 3.5l2.5 5.6 6 .600-4.5 4 1.3 6-5.3-3.1L6.7 19.7l1.3-6-4.5-4 6-.600z"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.5l3.5 2"/>', zip: '<path d="M5 3.5h14v17H5zM12 3.5v2M12 7.5v2M12 11.5v2"/><rect x="10.5" y="14.5" width="3" height="3.5" rx=".5"/>', book: '<path d="M4 5.5c3-1.5 6-1 8 .500 2-1.5 5-2 8-.500v13c-3-1.5-6-1-8 .500-2-1.5-5-2-8-.500zM12 6v13"/>',
};
export const svg = (k: string) => P(IC[k] || IC.star);
export const esc = (s: unknown) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const base = (n: string) => n.replace(/\.[^.]+$/, "");
export const el = <K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, h?: string | number | null) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h as string; return e; };
export const size = (n: number) => (n < 1024 ? n + " B" : n < 1048576 ? Math.round(n / 1024) + " KB" : n < 1073741824 ? (n / 1048576).toFixed(n < 10485760 ? 1 : 0) + " MB" : (n / 1073741824).toFixed(1) + " GB");
export const file = (name: string, data: any, type?: string) => ({ name, blob: data instanceof Blob ? data : new Blob([data], { type: type || "application/octet-stream" }) });
/** "1-3, 5, 8-" as places from 0 */
export function pagesOf(t: string, n: number) { const o = []; for (const p of String(t || "").split(/[,;\s]+/).filter(Boolean)) { const m = /^(\d*)\s*(?:[-–:]\s*(\d*))?$/.exec(p); if (!m) throw new Error(`“${p}” isn’t a page.`); const a = Math.max(1, +m[1] || 1), b = /[-–:]/.test(p) ? Math.min(n, +m[2] || n) : a; if (a > n) throw new Error(`There are only ${n} pages.`); if (a <= b) for (let i = a; i <= b; i++) o.push(i - 1); else for (let i = a; i >= b; i--) o.push(i - 1); } return o; }

/* ---------- zip files ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } return t; })();
export async function zip(list: any) {
  const E = new TextEncoder(), parts = [], dir = [], D = new Date(), time = (D.getHours() << 11) | (D.getMinutes() << 5) | (D.getSeconds() >> 1), day = ((D.getFullYear() - 1980) << 9) | ((D.getMonth() + 1) << 5) | D.getDate(); let at = 0, n = 0;
  for (const f of list) {
    const raw = new Uint8Array(typeof f.blob === "string" ? E.encode(f.blob) : f.blob instanceof Uint8Array ? f.blob : await f.blob.arrayBuffer()), name = E.encode(f.name); let c = -1; for (let i = 0; i < raw.length; i++) c = CRC[(c ^ raw[i]) & 255] ^ (c >>> 8); c = (c ^ -1) >>> 0;
    let z = raw, how = 0; if (!f.store && raw.length > 40 && !/\.(png|jpe?g|webp|gif|mp4|webm|mp3|zip|docx|xlsx|pptx)$/i.test(f.name)) { const y = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); if (y.length < raw.length) { z = y; how = 8; } }
    const h = (sig: number, more?: boolean) => { const b = new DataView(new ArrayBuffer(more ? 46 : 30)); let o = 0; b.setUint32(0, sig, true); o = 4; if (more) { b.setUint16(o, 20, true); o += 2; } b.setUint16(o, 20, true); b.setUint16(o + 2, 0x800, true); b.setUint16(o + 4, how, true); b.setUint16(o + 6, time, true); b.setUint16(o + 8, day, true); b.setUint32(o + 10, c, true); b.setUint32(o + 14, z.length, true); b.setUint32(o + 18, raw.length, true); b.setUint16(o + 22, name.length, true); if (more) b.setUint32(42, at, true); return new Uint8Array(b.buffer); };
    parts.push(h(0x04034b50), name, z); dir.push(h(0x02014b50, true), name); at += 30 + name.length + z.length; n++;
  }
  const len = dir.reduce((s, x) => s + x.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, n, true); e.setUint16(10, n, true); e.setUint32(12, len, true); e.setUint32(16, at, true); return new Blob([...parts, ...dir, e.buffer], { type: "application/zip" });
}
/** reads a zip: [{ name, size, get() -> Uint8Array }] */
export async function unzip(buf: any) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength), T = new TextDecoder(); let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw new Error("This zip can’t be read."); let p = v.getUint32(e + 16, true); const n = v.getUint16(e + 10, true), out = [];
  for (let i = 0; i < n && v.getUint32(p, true) === 0x02014b50; i++) { const how = v.getUint16(p + 10, true), cs = v.getUint32(p + 20, true), us = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), at = v.getUint32(p + 42, true), name = T.decode(b.subarray(p + 46, p + 46 + nl)), lock = v.getUint16(p + 8, true) & 1; p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); if (name.endsWith("/")) continue;
    out.push({ name, size: us, get: async () => { if (lock) throw new Error("This zip has a password."); const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), d = b.subarray(s, s + cs); return how === 0 ? new Blob([d]) : new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob(); } }); }
  return out;
}

/* ---------- a form from a list of fields ---------- */
/* { k key, t type, n name, v value, o options, min, max, step, u unit, if(values) } */
export function form(box: HTMLElement, fields: ToolField[], v: any, changed: (k: any) => void, ctx: ToolContext) {
  const paint = () => { for (const r of box.children) if ((r as HTMLElement)._if) (r as HTMLElement).hidden = !(r as HTMLElement)._if!(v); };
  const set = (f: ToolField, x: string | number | boolean | undefined, quiet?: any) => { v[f.k!] = x; paint(); if (!quiet) changed(f.k); };
  for (const f of fields) {
    if (v[f.k!] === undefined) v[f.k!] = f.v !== undefined ? f.v : f.t === "files" ? [] : ""; const r = el("div", "ft-f ft-" + f.t); r._if = f.if; const id = "ft-" + f.k, L = f.n ? `<label for="${id}">${esc(f.n)}</label>` : "";
    if (f.t === "seg") { r.innerHTML = (f.n ? `<span>${esc(f.n)}</span>` : "") + `<div class="ft-seg" role="radiogroup" aria-label="${esc(f.n || "")}">` + f.o!.map((o) => `<button type="button" role="radio" data-v="${esc(o[0])}" aria-checked="${String(o[0]) === String(v[f.k!])}">${o[2] || ""}${esc(o[1])}</button>`).join("") + "</div>"; r.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-v]"); if (!b) return; r.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-checked", x === b)); set(f, f.o!.find((o) => String(o[0]) === b.dataset.v)![0]); }); }
    else if (f.t === "range") { r.innerHTML = L + `<output>${v[f.k!]}${f.u || ""}</output><input id="${id}" type="range" min="${f.min}" max="${f.max}" step="${f.step || 1}" value="${v[f.k!]}">`; r.querySelector("input").addEventListener("input", (e) => { r.querySelector("output").textContent = (e.target as HTMLInputElement).value + (f.u || ""); set(f, +(e.target as HTMLInputElement).value); }); }
    else if (f.t === "check") { r.innerHTML = `<label><input type="checkbox"${v[f.k!] ? " checked" : ""}><span>${esc(f.n)}</span></label>`; r.querySelector("input").addEventListener("change", (e) => set(f, (e.target as HTMLInputElement).checked)); }
    else if (f.t === "color") { r.innerHTML = L + `<input id="${id}" type="color" value="${v[f.k!]}">`; r.querySelector("input").addEventListener("input", (e) => set(f, (e.target as HTMLInputElement).value)); }
    else if (f.t === "select") { r.innerHTML = L + `<hub-select id="${id}">${f.o!.map((o) => `<option value="${esc(o[0])}"${String(o[0]) === String(v[f.k!]) ? " selected" : ""}>${esc(o[1])}</option>`).join("")}</hub-select>`; r.querySelector("hub-select").addEventListener("change", (e) => set(f, (e.target as HTMLInputElement).value)); }
    else if (f.t === "place") { r.innerHTML = `<span>${esc(f.n)}</span><div class="ft-pl" role="radiogroup" aria-label="${esc(f.n)}">` + ["tl", "tc", "tr", "ml", "mc", "mr", "bl", "bc", "br"].map((k, i) => `<button type="button" role="radio" data-v="${k}" aria-label="${i === 4 ? "Centre" : ["Top", "Middle", "Bottom"][Math.floor(i / 3)] + " " + ["left", "middle", "right"][i % 3]}" aria-checked="${v[f.k!] === k}"${f.o && !f.o.includes(k as unknown as string[]) ? " disabled" : ""}></button>`).join("") + "</div>"; r.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-v]"); if (!b) return; r.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-checked", x === b)); set(f, b.dataset.v); }); }
    else if (f.t === "files") { more(r, f, v, set, ctx); }
    else if (f.t === "area") { r.innerHTML = L + `<textarea class="ta-plain" id="${id}" rows="${f.rows || 3}" placeholder="${esc(f.p || "")}"></textarea>`; const t = r.querySelector<HTMLInputElement>("textarea"); t.value = v[f.k!]; t.addEventListener("input", () => set(f, t.value)); }
    else if (f.t === "note") { r.innerHTML = `<p>${esc(f.n)}</p>`; }
    else { r.innerHTML = L + `<span class="ft-in"><input id="${id}" type="${f.t === "num" ? "number" : f.t === "pass" ? "password" : "text"}"${f.t === "num" ? ` min="${f.min ?? ""}" max="${f.max ?? ""}" step="${f.step || 1}"` : ""} placeholder="${esc(f.p || "")}" autocomplete="${f.t === "pass" ? "new-password" : "off"}" spellcheck="false">${f.u ? `<em>${f.u}</em>` : ""}</span>`; const i = r.querySelector<HTMLInputElement>("input"); i.value = v[f.k!]; i.addEventListener("input", () => set(f, f.t === "num" ? +i.value : i.value)); r._set = (x) => { i.value = x as unknown as string; v[f.k!] = f.t === "num" ? +x : x; }; }
    r.dataset.k = f.k || ""; box.appendChild(r);
  } paint();
}
/* more files for one tool: from the project or from the device, in an order you can change */
function more(r: HTMLDivElement, f: ToolField, v: any, set: (f: ToolField, x: string | number | boolean | undefined, quiet?: any) => void, ctx: ToolContext) {
  const L = v[f.k!], draw = () => {
    r.innerHTML = (f.n ? `<span>${esc(f.n)}</span>` : "") + `<ol class="ft-files">${L.map((x: { name: any; self: any }, i: number) => `<li data-i="${i}"><b>${esc(x.name)}</b>${f.one ? "" : `<button type="button" data-a="up" aria-label="Move up"${i ? "" : " disabled"}>${svg("up")}</button><button type="button" data-a="down" aria-label="Move down"${i < L.length - 1 ? "" : " disabled"}>${svg("down")}</button>`}${x.self ? "" : `<button type="button" data-a="x" aria-label="Remove">${svg("x")}</button>`}</li>`).join("")}</ol>` + (f.one && L.length ? "" : `<button type="button" class="ft-add">${svg("plus")}${esc(f.add || "Add files")}</button>`);
  };
  draw(); r.addEventListener("click", async (e) => { const b = (e.target as HTMLElement).closest("button"); if (!b) return; const i = +(b.closest("li") || { dataset: {} as { i?: number } }).dataset.i!, a = b.dataset.a; if (a === "x") L.splice(i, 1); else if (a) { const j = i + (a === "up" ? -1 : 1), t = L[i]; L[i] = L[j]; L[j] = t; } else { const got = await ctx.pick!(f.accept, f.kinds, !f.one, b); if (!got.length) return; L.push(...got); } draw(); set(f, L); });
}
/** a file from the project or the device. accept: for the device's window, kinds: what fits from the project */
export function picker(app: ToolApp) {
  return (accept: string, kinds: Uint8Array, many: any, anchor: any) => new Promise((ok) => {
    const mine = Object.values(app.FILES).filter((m: any) => !m.trashed && (!kinds || kinds.includes((app.fileKind as any)(m.name, m.type)))).sort((a: any, b: any) => b.updated - a.updated).slice(0, 40), device = () => { const i = document.createElement("input"); i.type = "file"; i.accept = accept || ""; i.multiple = many; i.addEventListener("change", () => ok([...(i.files as any)].map((x) => ({ name: x.name, blob: x })))); i.addEventListener("cancel", () => ok([])); i.click(); };
    if (!mine.length) return device();
    (app.menuAt as any)(anchor, [["upload", "From this device", device], null].concat(mine.map((m: any) => [app.KIND_IC ? (app.KIND_IC)(m) : "file", m.name, async () => { const r = await (app.fileGet)(m.id); ok(r && r.blob ? [{ name: m.name, blob: r.blob }] : []); }])), { right: true });
  });
}

/* ---------- the panel ---------- */
const SETS: Record<string, () => Promise<{ tools: FileTool[] }>> = { pdf: () => import("./pdf-tools.js"), image: () => import("./picture-tools.js"), text: () => import("./text-tools.js"), media: () => import("./media-tools.js"), data: () => import("./data-tools.js") };
export async function toolsFor(ctx: ToolContext) {
  const k = ctx.kind, S = []; if (k === "pdf") S.push("pdf"); if (k === "image") S.push("image"); if (["md", "code", "word", "sheet", "slides"].includes(k)) S.push("text"); if (k === "video" || k === "audio") S.push("media"); if (["zip", "model", "map", "sky", "draw", "font", "book", "mail", "nb", "code", "sheet"].includes(k)) S.push("data");
  const out = []; for (const s of S) out.push(...(await SETS[s]()).tools); return out.filter((t) => !t.for || t.for(ctx));
}
export async function mount(host: HTMLElement, ctx: ToolContext) {
  host.classList.add("ft"); ctx.pick = picker(ctx.app); let now: { t: any; v: Record<string, any> ; end?: () => void } = null!, dead = false; const L = await toolsFor(ctx); if (dead) return { destroy() {} }; const Q = L.length;
  const home = () => { if (now && now.end) now.end(); now = null!; ctx.stageOff && ctx.stageOff(); host.innerHTML = `<div class="ft-h"><b>Tools</b><button type="button" class="ft-i" data-a="close" aria-label="Close">${svg("x")}</button></div><div class="ft-b"><div class="ft-g">${L.map((t) => `<button type="button" data-t="${t.id}"><i>${svg(t.i)}</i><span>${esc(t.n)}</span></button>`).join("")}</div></div>`; };
  const start = async (id: string) => {
    const t = L.find((x) => x.id === id); if (!t) return; if (t.open) { try { await t.open(ctx, act); } catch (e) { bad(e); } return; }
    const my = ((now = { t, v: {} }) as any); host.innerHTML = `<div class="ft-h"><button type="button" class="ft-i" data-a="home" aria-label="All tools">${svg("back")}</button><b>${esc(t.n)}</b><button type="button" class="ft-i" data-a="close" aria-label="Close">${svg("x")}</button></div><div class="ft-b"><div class="ft-form"></div></div>`; const box = host.querySelector(".ft-form"), b = host.querySelector(".ft-b");
    try {
      if (t.view) { my.end = await t.view(box, ctx, act); return; } const F = typeof t.f === "function" ? await t.f(ctx) : t.f || []; if (now !== my) return; let q: NodeJS.Timeout | number = 0; const live = () => { const r = b.querySelector(".ft-out"); if (r) r.remove(); if (t.live) { clearTimeout(q); q = setTimeout(() => now === my && t.live!(my.v, ctx, box), 60); } }; form(box, F, my.v, (k: string) => { if (t.change) t.change(k, my.v, box, ctx); live(); }, ctx); if (t.live) t.live(my.v, ctx, box); my.end = () => { clearTimeout(q); t.off && t.off(ctx); };
      if (t.go) { const g = el("button", "ft-go keycap", `<span>${esc(t.do || t.n)}</span>`); g.type = "button"; g.addEventListener("click", () => run(t, my, g)); b.appendChild(g); }
      const i = box.querySelector("input:not([type=range]):not([type=color]):not([type=checkbox]),textarea"); if (i && innerWidth > 800) i.focus();
    } catch (e) { bad(e, b); }
  };
  const bad = (e: any, b?: HTMLElement) => { console.warn(e); const m = (e && e.say) || (e instanceof Error && /[.’]$/.test(e.message) ? e.message : "That didn’t work with this file."); if (!b) return ctx.app.toast(m); const o = b.querySelector(".ft-err"); if (o) o.remove(); b.appendChild(el("p", "ft-err", esc(m))).setAttribute("role", "alert"); };
  const run = async (t: FileTool, my: { t: any; v: { st: any } | Record<string, any>; end: () => void }, g: HTMLButtonElement) => { const b = host.querySelector(".ft-b"), s = g.querySelector("span"), was = s.textContent; b.querySelectorAll(".ft-err,.ft-out").forEach((x) => x.remove()); g.disabled = true; s.textContent = "Working…"; try { const r = await t.go!(my.v, ctx, (p) => { s.textContent = typeof p === "number" ? Math.round(p * 100) + "%" : p; }); if (now === my && r && r.length) shown(b, r); else if (now === my && r) bad(new Error("Nothing came out of that."), b); } catch (e) { if (now === my) bad(e, b); } g.disabled = false; s.textContent = was; };
  /* what came out */
  const act = { done: (r: StoredFile[]) => shown(host.querySelector(".ft-b"), r), bad: (e: any) => bad(e, host.querySelector(".ft-b") as HTMLElement), home, form };
  const extOf = (n: string) => (/\.([a-z0-9]+)$/i.exec(n) || ["", ""])[1].toLowerCase().replace("jpeg", "jpg");
  function shown(b: HTMLElement, R: StoredFile[]) {
    if (!b) return keep(R); const old = b.querySelector(".ft-out"); if (old) old.remove(); const one = R.length === 1, all = R.reduce((s, x: any) => s + x.blob.size, 0), was = ctx.m.size, o = el("div", "ft-out"), same = one && extOf(R[0].name) === ctx.ext, d = one && same && was ? Math.round((all / was - 1) * 100) : 0;
    o.innerHTML = `<ul>${R.slice(0, 30).map((x: any) => `<li><b>${esc(x.name)}</b><small>${size(x.blob.size)}${one && d ? ` <em class="${d < 0 ? "less" : ""}">${d > 0 ? "+" : "−"}${Math.abs(d)}%</em>` : ""}</small></li>`).join("")}${R.length > 30 ? `<li><small>and ${R.length - 30} more</small></li>` : ""}${one && (R[0] as any).note ? `<li><small>${esc((R[0] as any).note)}</small></li>` : ""}</ul><div class="ft-acts"><button type="button" class="ft-b1" data-a="keep">Save${one ? "" : " all"}</button>${same ? '<button type="button" data-a="put">Replace</button>' : ""}<button type="button" data-a="get">Download</button></div>`;
    o.addEventListener("click", async (e) => { const a = ((e.target as HTMLElement).closest("[data-a]") || { dataset: {} as { a?: any } }).dataset.a; if (!a) return; e.stopPropagation(); if (a === "keep") keep(R); if (a === "put") { await (ctx.app.HubFilesWrite)(ctx.m.id, (R[0]).blob); ctx.app.toast("Replaced"); (ctx.app.openFile)(ctx.m.id); } if (a === "get") { const f = one ? R[0] : { name: base(ctx.m.name) + ".zip", blob: await zip(R) }; (ctx.app.download)(f.name, f.blob); } });
    b.appendChild(o); o.scrollIntoView({ block: "nearest" });
  }
  async function keep(R: StoredFile[]) { if (!HubGuest.room("files", R.length)) return; let last = null; for (const f of R) last = await ctx.app.saveBlob(new File([f.blob], f.name.replace(/[\\/:*?"<>|]/g, "-"), { type: f.blob.type }), { folder: ctx.m.att ? "" : ctx.m.folder || "" }); (ctx.app.renderSide)(); ctx.app.toast(R.length > 1 ? R.length + " files saved" : "Saved", "Open", () => (ctx.app.openFile)(last!.id)); }
  host.addEventListener("click", (e) => { const t = (e.target as HTMLElement).closest("[data-t]"), a = (e.target as HTMLElement).closest(".ft-h [data-a]"); if (t) start(t.dataset.t!); if (a) a.dataset.a === "home" ? home() : ctx.close(); }); host.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); now ? home() : ctx.close(); } else e.stopPropagation(); });
  home(); return { start, home, count: Q, destroy() { dead = true; if (now && now.end) now.end(); now = null!; host.innerHTML = ""; } };
}
