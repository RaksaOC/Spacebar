/* From a result of the search in PDFs to its words on the page. It stands between the viewer (viewers/pdf.ts) and the highlights that someone made (o.quotes): to the viewer the words that were found are one more highlight,
   and the page around it never hears of them. They go at the next click, and nothing of them is kept: not in a note, not in an address.
     const A = passage(the page's own highlights); const view = await mount(host, blob, { quotes: A.quotes, reads }); await A.show(view, hit.location)
   Words are only marked when they are still what was found. Else the page opens, and that is all. */
import type { PdfView, QuoteHost, QuoteMark } from "@/view-models/cites.ts";
import type { PdfLocation } from "@/view-models/pdf-search.ts";
import { known } from "./pdf-normalize.js";

/* the viewer counts places in text that was put right from here on */
const RIGHT = 1e6;
/** What was shown: the words, only their page, or nothing, when there is no such page. In one case it says words and only the page is there: when the Khmer of the page was put right for the search and the viewer couldn't do it
    (what it needs for that didn't load). The viewer doesn't say so. It marks nothing then, never something else. */
export type Shown = "words" | "page" | "none";

export function passage(own: QuoteHost | null) {
  let marks: QuoteMark[] = [], view: PdfView | null = null, turn = 0;
  const mine = (m: QuoteMark) => marks.some((x) => x.p === m.p && x.from === m.from && x.len === m.len), off = (e?: Event) => { if (e instanceof KeyboardEvent && e.key !== "Escape") return; clear(); };
  function clear() { turn++; if (!marks.length) return; marks = []; removeEventListener("pointerdown", off, true); removeEventListener("keydown", off, true); view?.paint(); view = null; }
  /** What the viewer is given as its highlights. */
  const quotes: QuoteHost = {
    list: () => [...(own?.list() || []), ...marks], add: (m, text) => own?.add(m, text),
    tint: (m, c) => { if (mine(m)) clear(); else own?.tint(m, c); }, drop: (m) => { if (mine(m)) clear(); else own?.drop(m); }, open: (m) => { if (mine(m)) clear(); else own?.open(m); },
  };
  async function show(v: PdfView, at: PdfLocation, valid?: () => Promise<boolean>): Promise<Shown> {
    clear(); const now = turn, only = (): Shown => { v.spot(at.page, NaN, 0); /* no place: it goes to the page and looks no further */ return "page"; };
    if (!(at.page >= 1 && at.page <= v.pages)) return "none"; const L = at.spans, right = L.length > 0 && L[0][0] >= RIGHT; if (!L.length || L.some(([a, n]) => !(a >= 0 && n > 0) || a >= RIGHT !== right)) return only();
    /* the viewer's text, without the line ends that words() puts in */
    let text: string; try { text = (await v.words(at.page)).replace(/\n/g, ""); } catch { text = ""; } // Reading a page can take long enough for its file or index to change.
    if (turn !== now || (valid && !(await valid())) || turn !== now) return "none";
    if (known(L.map(([a, n]) => text.slice(right ? a - RIGHT : a, (right ? a - RIGHT : a) + n)).join("")) !== at.sum) return only();
    marks = L.map(([from, len]) => ({ p: at.page, from, len, c: "y" })); view = v; addEventListener("pointerdown", off, true); addEventListener("keydown", off, true); v.paint(); v.spot(at.page, L[0][0], L[0][1]); return "words";
  }
  return { quotes, show, clear };
}
