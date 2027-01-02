import type { Sec, WordLook } from "./docx-look.js";

export interface Strip { sx: number; y: number; w: number; h: number; x: number; top: number }
export interface Sheet { w: number; h: number; s: number; no: number; opens: boolean; parts: Strip[]; rules: { x: number; top: number; w: number }[] }
interface Note { id: number; x: number; w: number; sx: number }

const K = 96 / 72, colW = (s: Sec) => (s.w - s.l - s.r - s.gap * (s.cols - 1)) / s.cols;
/** gives every section the width its text has on paper, before anything is measured */
export function setOut(d: Document, L: WordLook) {
  d.querySelectorAll<HTMLElement>(".sec").forEach((e) => { const s = L.secs[+e.dataset.s!]; e.style.width = colW(s) * K + "px"; e.style.marginLeft = s.l * K + "px"; });
  d.querySelectorAll<HTMLElement>(".nt").forEach((e) => { const at = d.querySelector(`[data-fn="${e.dataset.n}"]`)?.closest<HTMLElement>(".sec") || d.querySelector<HTMLElement>(".sec"); if (at) { e.style.width = at.style.width; e.style.marginLeft = at.style.marginLeft; } });
  d.querySelectorAll<HTMLElement>(".bar").forEach((e) => { const s = L.secs[+e.dataset.s!]; e.style.width = (s.w - s.l - s.r) * K + "px"; e.style.marginLeft = s.l * K + "px"; });
}
/** the pages of the laid out document: which strip of it goes where, with columns side by side and the notes at the bottom */
export function sheetsOf(d: Document, L: WordLook, up: number[], low: number[]): Sheet[] {
  const out: Sheet[] = [], all = <T extends Element>(q: string) => [...d.querySelectorAll<T>(q)], top = (e: Element) => e.getBoundingClientRect().top, notes = new Map(all<HTMLElement>(".nt").map((e) => [+e.dataset.n!, e])), noteH = (id: number) => Math.ceil(notes.get(id)?.getBoundingClientRect().height || 0), SEP = noteH(0) || 10;
  const high = Math.max(...L.secs.map((s) => s.h * K)); let B = HubPdf.breaker(d, high), tops: number[] = [], refs: { id: number; y: number }[] = []; const see = () => { B = HubPdf.breaker(d, high); tops = all(".sec>p:not(.z),.sec>h1,.sec>h2,.sec>h3,.sec>h4,.sec>h5,.sec>h6,.sec>table").map(top); refs = all<HTMLElement>("[data-fn]").map((e) => { const q = e.getBoundingClientRect(); return { id: +e.dataset.fn!, y: q.top + q.height / 2 }; }); }; see();
  let cur: Sheet = null!, at = 0, hung: Note[] = []; const put = new Set<number>();
  const held = (x: number, w: number) => { const N = hung.filter((n) => n.x < x + w && n.x + n.w > x); return N.length ? N.reduce((a, n) => a + noteH(n.id), SEP) : 0; };
  const shut = () => { if (!cur) return; const base = cur.h - low[cur.s]; for (const x of new Set(hung.map((n) => n.x))) { const N = hung.filter((n) => n.x === x); let y = base - N.reduce((a, n) => a + noteH(n.id), 0); cur.rules.push({ x, top: y - SEP / 2, w: Math.min(144 * K, N[0].w) }); for (const n of N) { const h = noteH(n.id); cur.parts.push({ sx: n.sx, y: Math.floor(top(notes.get(n.id)!)), w: n.w + 8, h, x, top: y }); y += h; } } hung = []; };
  const open = (i: number, opens: boolean) => { shut(); const s = L.secs[i]; cur = { w: Math.round(s.w * K), h: Math.round(s.h * K), s: i, no: opens && s.start != null ? s.start : out.length ? out[out.length - 1].no + 1 : 1, opens, parts: [], rules: [] }; out.push(cur); at = up[i]; };
  const start = (y: number, end: number) => Math.min(end, ...tops.filter((t) => t >= y - 1), ...B.atoms.filter((a) => a[0] >= y - 1).map((a) => a[0]));
  const fill = (y: number, end: number, room: number, fresh: boolean): { c: number; ids: number[]; how: "" | "page" | "col" } => {
    let lim = room, c = y, ids: number[] = [], how: "" | "page" | "col" = "";
    for (let n = 0; n < 12; n++) {
      const b = B.breaks.find((q) => q.y > y + 1 && q.y <= y + lim + 1 && q.y < end - 1); how = b ? (b.col ? "col" : "page") : ""; c = b ? b.y : end - y <= lim + .5 ? end : B.next(y, lim, high, fresh); ids = refs.filter((r) => r.y >= y && r.y < c && !put.has(r.id)).map((r) => r.id);
      const need = ids.reduce((a, id) => a + noteH(id), ids.length && !hung.length ? SEP : 0); if (c - y <= room - need + .5 || lim <= 40) break; lim = Math.max(40, Math.min(lim - 1, room - need));
    }
    return { c, ids, how };
  };
  /* a picture that doesn't fit goes on with the text of the next page, the text before it stays */
  const pass = (y: number, room: number) => {
    const c = y + room, f = all<HTMLElement>(".sec .fl").find((e) => { const q = e.getBoundingClientRect(); return q.top > y + 1 && q.top < c && q.bottom > c && q.height < high * .9 && !e.closest("table"); }), p = f && f.closest<HTMLElement>("p,h1,h2,h3,h4,h5,h6"); if (!f || !p || f.dataset.moved) return; f.dataset.moved = "1"; const next = f.nextSibling, home = f.parentNode!; f.remove(); see(); const cut = B.next(y, room, high, true);
    const w = d.createTreeWalker(p, NodeFilter.SHOW_TEXT); let t: Node | null, spot: [Node, number] | null = null; const r = d.createRange(), past = (x: Node, a: number, b: number) => { r.setStart(x, a); r.setEnd(x, b); return [...r.getClientRects()].some((q) => q.width > 0 && q.top >= cut - 1); };
    if (cut > top(p) + 8) while (!spot && (t = w.nextNode())) { let hi = t.nodeValue!.length, lo = 0; if (!hi || !past(t, 0, hi)) continue; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (past(t, 0, m)) hi = m; else lo = m; } spot = [t, lo]; }
    if (spot) { r.setStart(...spot); r.collapse(true); r.insertNode(f); } else home.insertBefore(f, next); see();
  };
  const heads = (y: number) => { const t = all<HTMLElement>(".sec>table").find((e) => { const q = e.getBoundingClientRect(); return q.top < y - 2 && q.bottom > y + 2; }), R = t ? [...t.querySelectorAll<HTMLElement>("tr[data-head]")] : []; if (!R.length) return null; const a = Math.floor(top(R[0])), b = Math.ceil(R[R.length - 1].getBoundingClientRect().bottom); return b <= y + 1 && b - a < high * .3 ? { y: a, h: b - a } : null; };
  all<HTMLElement>(".sec").forEach((e) => {
    const i = +e.dataset.s!, s = L.secs[i], n = s.cols, cw = colW(s) * K, gap = s.gap * K, left = s.l * K, same = cur && Math.abs(cur.w - s.w * K) < 2 && Math.abs(cur.h - s.h * K) < 2; if (!same || !s.flow) open(i, true);
    const x = (c: number) => (n > 1 ? left + c * (cw + gap) - gap / 2 : 0), sx = n > 1 ? left - gap / 2 : 0, w = n > 1 ? cw + gap : cur.w, floor = () => cur.h - low[cur.s], after = L.secs[i + 1], even = n > 1 && !!after && after.flow; let y = Math.floor(top(e)), first = true, guard = 0;
    for (;;) {
      let end = Math.ceil(e.getBoundingClientRect().bottom); if (y >= end - 1 || guard++ > 3000) break; const fresh = at <= up[cur.s] + 1; let deep = at, turn = false;
      if (n === 1) { pass(y, floor() - held(0, cur.w) - at); end = Math.ceil(e.getBoundingClientRect().bottom); }
      let cap = Infinity; if (even && !B.breaks.some((b) => b.y > y && b.y < end)) { const room = floor() - held(0, cur.w) - at, fits = (h: number) => { let q = y; for (let c = 0; c < n && q < end - 1; c++) { const g = fill(q, end, h, true).c; q = g >= end ? end : start(g, end); } return q >= end - 1; }; if (fits(room)) { let lo = 10, hi = room; while (hi - lo > 1) { const m = (lo + hi) / 2; if (fits(m)) hi = m; else lo = m; } cap = Math.ceil(hi); } }
      for (let c = 0; c < n && y < end - 1; c++) {
        let from = at; const h = first ? null : heads(y); if (h) { cur.parts.push({ sx, y: h.y, w, h: h.h, x: x(c), top: from }); from += h.h; }
        const nx = n > 1 ? left + c * (cw + gap) : left, nw = n > 1 ? cw : (s.w - s.l - s.r) * K, room = Math.min(cap, floor() - held(nx, nw) - from), g = fill(y, end, Math.max(room, fresh ? 40 : 0), fresh || c > 0); let cut = g.c; if (cut <= y + 1) { if (!fresh && !c) { turn = true; break; } cut = Math.min(end, y + Math.max(40, Math.floor(room))); }
        g.ids.forEach((id) => { put.add(id); hung.push({ id, x: nx, w: nw, sx: left }); }); cur.parts.push({ sx, y, w, h: cut - y + (heads(cut) || all(".sec>table").some((q) => { const b = q.getBoundingClientRect(); return b.top < cut - 2 && b.bottom > cut + 2; }) ? 1 : 0), x: x(c), top: from }); deep = Math.max(deep, from + cut - y); first = false; y = cut >= end - 1 ? end : start(cut, end); if (g.how === "page") { turn = true; break; }
      }
      if (y >= end - 1 && !turn) { at = deep; break; } open(i, false);
    }
  });
  /* a drawing that hangs below the last line of the file is no text, so the page has to reach down to it */
  const end = all<HTMLElement>(".sec").pop(), part = cur && cur.parts[cur.parts.length - 1]; if (end && part) { const over = Math.ceil(Math.max(0, ...[...end.querySelectorAll(".fl")].map((e) => e.getBoundingClientRect().bottom)) - end.getBoundingClientRect().bottom); if (over > 0) { end.style.paddingBottom = over + "px"; part.h += Math.max(0, Math.min(over, cur.h - part.top - part.h)); } }
  shut(); return out;
}
