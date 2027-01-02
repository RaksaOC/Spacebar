import { el, esc, form, svg } from "/features/files/tools.js";
import type { ToolContext, ToolValues } from "@/view-models/file-tools.ts";

export interface PdfPaper { w: number; side: number }
export interface PdfWindowOptions {
  title: string;
  sheet: (paper: PdfPaper) => Promise<{ fr: HTMLIFrameElement }>;
  save: (blob: Blob) => void;
  fail: () => void;
}

const KEY = "hub-pdf", MM = 96 / 25.4, SIZES: Record<string, [number, number]> = { a4: [210, 297], letter: [215.9, 279.4], legal: [215.9, 355.6], a5: [148, 210], a3: [297, 420] };
const START: ToolValues = { page: "a4", land: false, m: 16, head: "", foot: "", num: "", at: "bc", first: false };

const SHEET = (x: number, y: number, w: number, h: number) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.500"/></svg>`;

function kept(): ToolValues { try { return { ...START, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...START }; } }

export function openPdf(o: PdfWindowOptions) {
  const v = kept(), root = el("div", "mx pw"), was = document.activeElement as HTMLElement | null; let turn = 0, timer: ReturnType<typeof setTimeout>, busy = false, dead = false;
  root.setAttribute("role", "dialog"); root.setAttribute("aria-modal", "true"); root.setAttribute("aria-label", "PDF"); root.tabIndex = -1;
  root.innerHTML = `<header><b>${esc(o.title)}</b><small></small><span class="pw-b"><button type="button" class="btn primary pw-get" data-a="get" aria-label="Download PDF" data-tip="Download PDF">${svg("get")}</button><button type="button" class="ft-i" data-a="no" aria-label="Close" data-tip="Close">${svg("x")}</button></span></header><div class="mx-m"><aside><div class="mx-f"></div></aside><div class="mx-v" aria-busy="true"></div></div>`;
  document.body.appendChild(root); root.focus();
  const view = root.querySelector<HTMLElement>(".mx-v")!, get = root.querySelector<HTMLButtonElement>(".pw-get")!;

  form(root.querySelector<HTMLElement>(".mx-f")!, [
    { k: "page", t: "select", n: "Page", o: [["a4", "A4"], ["letter", "Letter"], ["legal", "Legal"], ["a5", "A5"], ["a3", "A3"]] },
    { k: "land", t: "seg", n: "Orientation", o: [[false, "Portrait", SHEET(7, 4, 10, 16)], [true, "Landscape", SHEET(4, 7, 16, 10)]] as never },
    { k: "m", t: "range", n: "Margins", min: 5, max: 40, u: " mm" },
    { k: "head", t: "text", n: "Header", p: "Your name" },
    { k: "foot", t: "text", n: "Footer", p: "School or class" },
    { k: "num", t: "seg", n: "Page numbers", o: [["", "None"], ["1", "1"], ["n", "1 / 4"]] },
    { k: "at", t: "place", n: "Place", o: ["tl", "tc", "tr", "bl", "bc", "br"] as never, if: (x) => x.num },
    { k: "first", t: "check", n: "Skip the first page", if: (x) => x.num || x.head || x.foot }
  ], v, () => { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* storage is full or off: the choices last until the window closes */ } clearTimeout(timer); timer = setTimeout(preview, 250); }, {} as ToolContext);

  const paper = () => { let [w, h] = SIZES[v.page] || SIZES.a4; if (v.land) [w, h] = [h, w]; const m = Math.max(5, Math.min(40, +v.m || 16)); return { W: Math.round(w * MM), H: Math.round(h * MM), pw: w * 72 / 25.4, m: Math.round(m * MM) }; };
  const words = (s: string) => String(s || "").replace(/\{title\}/g, () => o.title).replace(/\{date\}/g, () => new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }));
  const marks = (i: number, n: number) => {
    if (v.first && !i) return []; const fill = (s: string) => words(s).replace(/\{page\}/g, String(i + 1)).replace(/\{pages\}/g, String(n)), at = v.num ? String(v.at) : "", L: { s: string; at: "l" | "c" | "r"; top: boolean }[] = [];
    for (const top of [true, false]) { const here = at[0] === (top ? "t" : "b"), text = fill(top ? v.head : v.foot); if (text) L.push({ s: text, at: here && at[1] === "l" ? "r" : here ? "l" : "c", top }); if (here) L.push({ s: v.num === "n" ? `${i + 1} / ${n}` : String(i + 1), at: at[1] as "l", top }); }
    return L;
  };
  async function laid<T>(use: (doc: Document, set: FromPageOptionsLike) => Promise<T>): Promise<T> {
    const P = paper(), { fr } = await o.sheet({ w: P.W, side: P.m });
    try { return await use(fr.contentDocument!, { title: o.title, W: P.W, H: P.H, pw: P.pw, top: P.m, bottom: P.m, side: P.m, marks }); } finally { fr.remove(); }
  }
  async function preview() {
    const my = ++turn, P = paper(), whole = innerWidth > 900 ? (view.clientHeight - 40) * P.W / P.H : P.W, wide = Math.min(P.W, Math.max(240, Math.min(whole, view.clientWidth - 40))), scale = Math.min(2, wide / P.W * (devicePixelRatio || 1)); view.setAttribute("aria-busy", "true");
    try {
      await laid(async (doc, set) => {
        const S = await HubPdf.pages(doc, set), old = Array.from(view.children); if (my === turn) root.querySelector("header small")!.textContent = S.n === 1 ? "1 page" : S.n + " pages";
        for (let i = 0; i < S.n && my === turn && !dead; i++) { const { canvas } = await S.draw(i, scale); if (my !== turn || dead) return; canvas.style.width = wide + "px"; canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", `Page ${i + 1} of ${S.n}`); if (old[i]) old[i].replaceWith(canvas); else view.appendChild(canvas); }
        if (my === turn) while (view.children.length > S.n) view.lastElementChild!.remove();
      });
    } catch (e) { if (my === turn && !dead) { console.error(e); close(); o.fail(); } }
    if (my === turn) view.removeAttribute("aria-busy");
  }
  async function make() {
    if (busy) return; busy = get.disabled = true; clearTimeout(timer); turn++; get.classList.add("on");
    try { const blob = await laid((doc, set) => HubPdf.fromPage(doc, set)); if (!dead) { close(); o.save(blob); } } catch (e) { console.error(e); close(); o.fail(); }
  }
  function close() { if (dead) return; dead = true; turn++; clearTimeout(timer); root.remove(); if (was && was.isConnected) was.focus(); }

  root.addEventListener("click", (e) => { const a = (e.target as HTMLElement).closest<HTMLElement>("[data-a]"); if (a && a.dataset.a === "no") close(); if (a && a.dataset.a === "get") make(); });
  root.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Escape") close(); });
  preview();
}
type FromPageOptionsLike = Parameters<typeof HubPdf.fromPage>[1];
