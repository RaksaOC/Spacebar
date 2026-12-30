import { chart, colorsOf, diagram, plainShape, type Theme } from "./docx-draw.js";
import { metafile } from "./metafile.js";
import { esc, unzip, zip } from "./tools.js";

interface Figure { html: string; w: number; h: number }
export interface WordHtml { html: string; missed: number; sizes: Map<string, number> }

const REL = "http://schemas.openxmlformats.org/officeDocument/2006/relationships", PACK = "http://schemas.openxmlformats.org/package/2006/relationships", K = 96 / 72, PIC = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const NS = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:r="${REL}"`;
const inAll = (e: Element | Document, k: string) => [...e.getElementsByTagName("*")].filter((x) => x.localName === k), first = (e: Element | Document, k: string) => inAll(e, k)[0] as Element | undefined;
const above = (e: Element, k: string) => { let p = e.parentElement; while (p && p.localName !== k) p = p.parentElement; return p; };

export const lost = (n: number) => (n === 1 ? "1 picture couldn’t be shown" : n + " pictures couldn’t be shown");

async function painted(F: Figure[]): Promise<Blob[]> {
  const fr = document.createElement("iframe"), W = Math.ceil(Math.max(...F.map((f) => f.w))), H = F.map((f) => Math.ceil(f.h)), tops = H.map((_, i) => H.slice(0, i).reduce((a, b) => a + b + 8, 0)); fr.setAttribute("aria-hidden", "true"); fr.setAttribute("sandbox", "allow-same-origin"); fr.style.cssText = `position:fixed;left:-10000px;top:0;width:${W}px;height:1100px;border:0`;
  try {
    const ready = new Promise((ok) => fr.addEventListener("load", ok, { once: true })); fr.srcdoc = `<!doctype html><html><head><meta charset="utf-8"><style>*{box-sizing:border-box}html{background:#fff}body{margin:0;width:${W}px}main>div{position:absolute;left:0;overflow:hidden}</style></head><body><main style="display:block;position:relative;height:${tops[F.length - 1] + H[F.length - 1]}px">${F.map((f, i) => `<div style="top:${tops[i]}px;width:${W}px;height:${H[i]}px">${f.html}</div>`).join("")}</main></body></html>`; document.body.appendChild(fr); await ready;
    const d = fr.contentDocument!; await Promise.all([...d.images].map((i) => i.decode().catch(() => {}))); const set = { W, bg: "#fff", sheets: F.map((f, i) => ({ w: Math.ceil(f.w), h: H[i], parts: [{ sx: 0, y: tops[i], w: Math.ceil(f.w), h: H[i], x: 0, top: 0 }], rules: [] })) }, S = await HubPdf.pages(d, { title: "", ...set }), out: Blob[] = [];
    for (let i = 0; i < F.length; i++) { const { canvas } = await S.draw(i, Math.min(2, 2400 / Math.max(F[i].w, F[i].h))); out.push(await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("draw"))), "image/png"))); canvas.width = 1; } return out;
  } finally { fr.remove(); }
}

async function pictured(buf: ArrayBuffer): Promise<{ buf: ArrayBuffer; missed: number; wide: number[]; room: number }> {
  const same = { buf, missed: 0, wide: [] as number[], room: 1 }, Z = await unzip(buf), get = async (n: string) => { const f = Z.find((q) => q.name === n); return f ? new Uint8Array(await (await f.get()).arrayBuffer()) : null; }, xml = async (n: string) => { const b = await get(n); if (!b) return null; const d = new DOMParser().parseFromString(new TextDecoder().decode(b), "application/xml"); return d.querySelector("parsererror") ? null : d; };
  const doc = await xml("word/document.xml"), rels = await xml("word/_rels/document.xml.rels"); if (!doc || !rels) return same;
  const rel: Record<string, string> = {}; for (const r of rels.documentElement.children) if (r.getAttribute("TargetMode") !== "External") rel[r.getAttribute("Id")!] = ("word/" + r.getAttribute("Target")!).replace(/^word\/\//, "").replace(/[^/]+\/\.\.\//g, "");
  const draws = inAll(doc, "drawing").filter((e) => !above(e, "Fallback")), olds = inAll(doc, "imagedata").filter((e) => /\.(emf|wmf)$/i.test(rel[e.getAttributeNS(REL, "id") || ""] || "") && !above(e, "Fallback")); if (!draws.length && !olds.length) return same;
  const themeX = await xml("word/theme/theme1.xml"), minor = themeX && first(themeX, "minorFont"), face = (minor && first(minor, "latin")?.getAttribute("typeface") || "Aptos").replace(/["'<>;{}]/g, ""), T: Theme = { font: `'${face}',sans-serif`, colors: colorsOf(themeX && themeX.documentElement) };
  const F: (Figure & { at: Element; alt: string })[] = []; let missed = 0; const meta = async (id: string) => { const b = await get(rel[id]), s = b && metafile(b); return s ? `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(s).replace(/'/g, "%27")}" style="display:block;width:100%;height:100%">` : ""; };
  for (const e of draws) {
    const box = [...e.children].find((c) => /^(inline|anchor)$/.test(c.localName)), what = first(e, "graphicData")?.firstElementChild; if (!box || !what) continue;
    const size = first(box, "extent"), w = +(size?.getAttribute("cx") || 0) / 12700, h = +(size?.getAttribute("cy") || 0) / 12700, note = first(box, "docPr"), part = (k: string) => rel[what.getAttributeNS(REL, k) || ""] || "", blip = first(what, "blip"), id = blip?.getAttributeNS(REL, "embed") || ""; let html = "";
    if (what.localName === "pic") { if (!/\.(emf|wmf)$/i.test(rel[id] || "")) continue; const s = await meta(id); html = s && `<div style="width:${w}pt;height:${h}pt">${s}</div>`; if (!html) missed++; }
    else if (what.localName === "chart") { const c = await xml(part("id")); html = c ? chart(c.documentElement, T, w, h) : ""; if (!html) missed++; }
    else if (what.localName === "relIds") { const from = part("dm"), data = await xml(from), n = data && first(data, "dataModelExt")?.getAttribute("relId"), c = await xml((n && rel[n]) || from.replace(/data(\d*\.xml)$/, "drawing$1")), q = c && diagram(c.documentElement, T, w, h); html = q ? q.html : ""; missed += q ? q.missed : 1; }
    else if (first(what, "txbxContent")) continue;
    else if (what.localName === "wsp") { if (box.getAttribute("behindDoc") === "1" || Math.min(w, h) < 12) continue; const q = plainShape(what, T, w, h); if (q == null) missed++; html = q || ""; }
    else missed++;
    if (html && w > 0 && h > 0) F.push({ html, w: w * K, h: h * K, at: above(e, "AlternateContent") || e, alt: note?.getAttribute("descr") || note?.getAttribute("title") || "" });
  }
  for (const e of olds) { const css = e.parentElement?.getAttribute("style") || "", size = (k: string) => parseFloat(new RegExp(`(?:^|;)\\s*${k}:([\\d.]+)pt`).exec(css)?.[1] || "0"), w = size("width"), h = size("height"), s = w && h ? await meta(e.getAttributeNS(REL, "id")!) : ""; if (!s) { missed++; continue; } F.push({ html: `<div style="width:${w}pt;height:${h}pt">${s}</div>`, w: w * K, h: h * K, at: above(e, "object") || above(e, "pict") || e, alt: "" }); }
  if (!F.length) return { ...same, missed };
  const P = await painted(F), more: { name: string; blob: Blob | string }[] = []; F.forEach((f, i) => { const id = "rIdArt" + i, r = rels.createElementNS(PACK, "Relationship"); r.setAttribute("Id", id); r.setAttribute("Type", REL + "/image"); r.setAttribute("Target", `media/art${i}.png`); rels.documentElement.appendChild(r); more.push({ name: `word/media/art${i}.png`, blob: P[i] });
    const size = `cx="${Math.round(f.w / K * 12700)}" cy="${Math.round(f.h / K * 12700)}"`, q = new DOMParser().parseFromString(`<w:drawing ${NS}><wp:inline><wp:extent ${size}/><wp:docPr id="${9e5 + i}" name="Picture" descr="${esc(`\ue002${i}\ue003${f.alt}`)}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:blipFill><a:blip r:embed="${id}"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`, "application/xml").documentElement; f.at.replaceWith(doc.importNode(q, true)); });
  const pt = (k: string, a: string, d: number) => { const e = inAll(doc, k).pop(); return Math.abs(+([...(e?.attributes || [])].find((x) => x.localName === a)?.value || d)) / 20; }, X = new XMLSerializer(), changed: Record<string, string> = { "word/document.xml": X.serializeToString(doc), "word/_rels/document.xml.rels": X.serializeToString(rels) }, all = await Promise.all(Z.map(async (f) => ({ name: f.name, blob: changed[f.name] ?? (await f.get()) })));
  return { buf: await new Blob([await zip([...all, ...more])], { type: PIC }).arrayBuffer(), missed, wide: F.map((f) => f.w), room: Math.max(72, pt("pgSz", "w", 11906) - pt("pgMar", "left", 1440) - pt("pgMar", "right", 1440)) * K };
}

export async function wordHtml(buf: ArrayBuffer): Promise<WordHtml> {
  const office = await import("/viewers/office.js"), sizes = new Map<string, number>(); let made = { buf, missed: 0, wide: [] as number[], room: 1 }; try { made = await pictured(buf); } catch (e) { console.warn(e); made.missed = 1; }
  const html = (await office.docx(made.buf)).replace(/<img\b[^>]*>/g, (t: string) => { const m = /\ue002(\d+)\ue003/.exec(t), w = m ? made.wide[+m[1]] : 0; if (!m) return t; const src = /src="([^"]*)"/.exec(t); if (src) sizes.set(src[1], Math.round(w)); return t.replace(m[0], "").replace(/\s*\/?>$/, ` data-pw="${Math.max(8, Math.min(100, Math.round(w / made.room * 100)))}">`); });
  return { html, missed: made.missed, sizes };
}
