/* Real text for the PDFs pdf-make.ts makes. Reads a page the browser has laid out and says, for every word, which font file it is written with, which
   shapes, and where. A word goes in as real letters only when its shapes are as wide as the browser drew it; any other word (a font of the computer, an
   emoji, a script written from right to left) stays in the picture, with invisible text on top as before. Table lines, backgrounds and underlines come out as shapes. */
import type { Cut, FontFile, Outline, Shape } from "/viewers/pdffont.js";

/** a font the page has loaded: what its rule says, and the file as a data: address */
export interface FaceFile { family: string; weight: string; style: string; range: string; data: string }
export type Ink = [r: number, g: number, b: number, a: number];
/** what a text belongs to: a paragraph, a heading, a cell of a table. up: what that is part of; cells: all the cells of a row, also empty ones */
export interface Spot { role: string; up?: Spot; over?: string; cells?: () => Spot[] }
/** at: what it belongs to (nothing: a header, a footer); n: its turn when the page is read; again: part of a table heading that comes back on a new page */
export interface Placed { at?: Spot; n?: number; again?: boolean }
/** a word: x and y are where it starts on its line, in px on the page; top and h are its box */
export interface Word extends Placed { x: number; y: number; w: number; top: number; h: number; size: number; font: Cut; bold: number; lean: number; ink: Ink; shapes: Shape[]; text: string; after: number; own: boolean; math?: number }
export interface Shaped { x: number; y: number; w: number; h: number; r: number; fill?: Ink; /** thickness of an outline all around */ line?: number; edge?: Ink; /** left out of the browser's picture of the page, so it is drawn on top of it */ over?: boolean }
export interface Said extends Placed { s: string; x: number; y: number; w: number; h: number; on?: boolean }
export interface Harvest { words: Word[]; said: Said[]; shapes: Shaped[]; maths: { text: string }[]; /** makes a copy of the page without what is written and drawn as shapes */ hide: (copy: HTMLElement) => void }
interface Face { from: number; to: number; lean: boolean; spans: [number, number][]; file: () => FontFile }

/** what the copy needs so that hidden letters keep their place, and marks before and after them stay */
export const HIDE = "[data-rt]>*,[data-rt]::before,[data-rt]::after{-webkit-text-fill-color:currentcolor!important}[data-rt]{-webkit-text-fill-color:transparent!important}";
/* the web's version of a computer font, with letters exactly as wide */
const TWIN: [RegExp, string][] = [[/^(times new roman|times)$/, "tinos"], [/^(arial|helvetica)$/, "arimo"], [/^calibri$/, "carlito"], [/^cambria$/, "caladea"], [/^(courier new|courier)$/, "cousine"]];
/* letters that are joined or moved around when they are written: the PDF says the whole word, not letter by letter */
const JOINED = /[\u0900-\u0dff\u0e00-\u0eff\u0f00-\u109f\u1780-\u17ff\u19e0-\u19ff\u0300-\u036f]/, NOT = /[\u0590-\u08ff\ufb1d-\ufdff\ufe70-\ufeff\u200e\u200f\u202a-\u202e]|\p{Extended_Pictographic}(?<![\d#*©®™])/u;
/* Safari rounds the box of a word out to whole pixels, so there its real width comes from a canvas; without this most words fail the check in put() and turn into pictures */
const ROUNDS = /AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium/.test(navigator.userAgent);
const same = (s: string) => s.replace(/["']/g, "").trim().toLowerCase(), num = (s: string) => parseFloat(s) || 0;

let lib: Promise<typeof import("/viewers/pdffont.js")> | undefined; const opened = new Map<string, FontFile>();
export async function reader(files: FaceFile[]) {
  const L = await (lib ||= import("/viewers/pdffont.js").catch((e) => { lib = undefined; throw e; })), by = new Map<string, Face[]>();
  if (opened.size > 40) opened.clear();
  for (const f of files) {
    const [a, b] = f.weight.replace(/normal/g, "400").replace(/bold/g, "700").split(/\s+/).map(Number), spans = (f.range || "U+0-10FFFF").split(",").map((x) => { const p = x.trim().replace(/^u\+/i, "").split("-"); return [parseInt(p[0].replace(/\?/g, "0"), 16), parseInt((p[1] || p[0]).replace(/\?/g, "f"), 16)] as [number, number]; }), k = same(f.family);
    if (!by.has(k)) by.set(k, []); by.get(k)!.push({ from: a || 400, to: b || a || 400, lean: /italic|oblique/.test(f.style), spans, file: () => { let o = opened.get(f.data); if (!o) { const s = atob(f.data.slice(f.data.indexOf(",") + 1)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); opened.set(f.data, o = L.open(u)); } return o; } });
  }
  return Object.assign(by, { signs: L.signs() });
}
/** a Word file is written with the computer's own fonts, which can't be read: gets the web's version of them ready, with letters exactly as wide */
export async function twins(doc: Document) { const L = TWIN.map((t) => t[1]); await Promise.race([Promise.all([...doc.fonts].filter((f) => L.includes(same(f.family)) && f.status !== "loaded" && /^U\+0(-FF)?\b|^U\+0000/i.test(f.unicodeRange)).map((f) => f.load().catch(() => {}))), new Promise((r) => setTimeout(r, 5000))]); }
type Fonts = Awaited<ReturnType<typeof reader>>;

/** the way CSS picks a weight: the nearest, looking to the bolder side first for bold text and to the lighter side first for light text */
function nearest(L: Face[], w: number): Face[] {
  const far = (f: Face) => { if (w >= f.from && w <= f.to) return 0; const up = f.from > w, d = up ? f.from - w : w - f.to; if (w >= 400 && w <= 500) return up && f.from <= 500 ? d : up ? 2000 + d : 1000 + d; return (w < 400 ? up : !up) ? 1000 + d : d; };
  const best = Math.min(...L.map(far)); return L.filter((f) => far(f) === best);
}
const f2 = (v: number) => String(Math.round(v * 100) / 100), f4 = (v: number) => String(Math.round(v * 1e4) / 1e4), hex4 = (v: number) => ("000" + v.toString(16)).slice(-4), utf16 = (s: string) => [...Array(s.length).keys()].map((i) => hex4(s.charCodeAt(i))).join("");

/* What each shape of a word says. Khmer draws a vowel before the letter it is written after; the letters are given out in the order they are written, so that
   copying and searching are right in every reader, also in one that doesn't know "ActualText". */
function voices(text: string, shapes: Shape[]): string[] {
  const out = shapes.map((g) => g.text); if (out.join("") === text) return out;
  const sort = (s: string) => [...s].sort().join(""); let at = 0, i = 0;
  while (i < out.length) { let j = i, said = ""; do said += out[j++]; while (j < out.length && sort(said) !== sort(text.slice(at, at + said.length))); if (j === out.length) said = text.slice(at); const L = [...text.slice(at, at + said.length)]; for (let q = i; q < j; q++) out[q] = q === j - 1 ? L.slice(q - i).join("") : L[q - i] || ""; at += said.length; i = j; }
  /* more shapes than letters in a piece: over the whole word there are enough */
  if (out.includes("")) { const L = [...text]; return out.map((_, q) => (q === out.length - 1 ? L.slice(q).join("") : L[q]) || "\u200b"); }
  return out;
}
/* ---------- the fonts and the drawing commands in the PDF ---------- */
interface Out { id: () => number; obj: (id: number, body: string, stream?: any) => void }
export function book(W: Out) {
  const fonts = new Map<Cut, { id: number; at: Map<string, number>; ids: number[]; says: string[]; name: string }>(), fades = new Map<number, number>();
  const of = (c: Cut) => { let f = fonts.get(c); if (!f) fonts.set(c, f = { id: W.id(), at: new Map(), ids: [], says: [], name: "F" + fonts.size }); return f; }, code = (c: Cut, id: number, says: string) => { const f = of(c), key = id + " " + says; let n = f.at.get(key); if (n == null) { n = f.at.size + 1; f.at.set(key, n); f.ids.push(id); f.says[n] = says; } return n; };
  const fade = (a: number) => { if (!fades.has(a)) fades.set(a, W.id()); return "/A" + Math.round(a * 100) + " gs\n"; }, rgb = (I: Ink) => I.slice(0, 3).map((v) => f4(v / 255)).join(" ") + " rg\n", say = (s: string) => "/Span << /ActualText <FEFF" + utf16(s) + "> >> BDC\n";
  return {
    /** k: px to points, tall: the height of the sheet in points */
    words(L: Word[], maths: { text: string }[], k: number, tall: number, tags: Tags): string {
      if (!L.length) return ""; let s = "BT\n", font = "", color = "", clear = 1, bold = 0, math: number | undefined, tag = "";
      for (const w of L) {
        const own1 = tags.get(w) || ASIDE; if (own1 !== tag) { if (math != null) s += "EMC\n"; math = undefined; s += (tag ? "EMC\n" : "") + (tag = own1); }
        if (w.math !== math) { if (math != null) s += "EMC\n"; math = w.math; if (math != null) s += say(maths[math].text + " "); }
        const F = of(w.font), f = "/" + F.name + " " + f2(w.size * k) + " Tf\n", c = rgb(w.ink); if (f !== font) s += font = f; if (c !== color) s += color = c; if (w.ink[3] !== clear) s += fade(clear = w.ink[3]); if (w.bold !== bold) { bold = w.bold; s += bold ? "2 Tr " + f2(bold * k) + " w " + c.replace(" rg", " RG") : "0 Tr\n"; } else if (bold) s += c.replace(" rg", " RG");
        const em = w.font.upem, says = voices(w.text, w.shapes), codes = w.shapes.map((g, i) => code(w.font, g.id, says[i])), own = w.math == null && w.own; s += "1 0 " + f2(w.lean) + " 1 " + f2(w.x * k) + " " + f2(tall - w.y * k) + " Tm\n"; if (own) s += say(w.text);
        /* pen: where the PDF would put the next shape; at: where the browser put it. Both in thousandths of the letter size */
        const moving = w.shapes.filter((g) => g.adv > 0).length || 1, sum = w.shapes.reduce((n, g) => n + g.adv, 0) / em * w.size, more = (w.w - sum) / moving / w.size * 1000; let pen = 0, at = 0, up = 0, run = "", hexes = "";
        const flush = () => { if (hexes) { run += "<" + hexes + ">"; hexes = ""; } }, show = () => { flush(); if (run) s += "[" + run + "] TJ\n"; run = ""; };
        w.shapes.forEach((g, i) => { const x = at + g.dx / em * 1000, y = g.dy / em * w.size * k; if (Math.abs(y - up) > .005) { show(); s += f2(y) + " Ts\n"; up = y; } const d = pen - x; if (Math.abs(d) > .5) { flush(); run += f2(d); pen = x; } hexes += hex4(codes[i]); pen += g.wide; at += g.adv / em * 1000 + (g.adv > 0 ? more : 0); });
        show(); if (up) s += "0 Ts\n"; if (own) s += "EMC\n";
        if (w.after && w.math == null) { const sp = w.font.has(32) ? w.font.shape(" ", true)[0]?.id ?? -1 : -1, d = pen - at; s += "[" + (Math.abs(d) > .5 ? f2(d) : "") + "<" + hex4(code(w.font, sp, " ")).repeat(w.after) + ">] TJ\n"; }
      }
      return s + (math != null ? "EMC\n" : "") + "EMC\n" + (bold ? "0 Tr\n" : "") + "ET\n" + (clear !== 1 ? fade(1) : "");
    },
    shapes(L: Shaped[], k: number, tall: number): string {
      let s = "", color = "", clear = 1; const ink = (I: Ink) => { const c = rgb(I); if (c !== color) s += color = c; if (I[3] !== clear) s += fade(clear = I[3]); };
      const path = (x: number, y: number, w: number, h: number, r: number) => { const X = (v: number) => f2(v * k), Y = (v: number) => f2(tall - v * k), c = r * .4477; if (r <= 0) return X(x) + " " + Y(y + h) + " " + f2(w * k) + " " + f2(h * k) + " re\n"; return X(x + r) + " " + Y(y) + " m " + X(x + w - r) + " " + Y(y) + " l " + [X(x + w - c), Y(y), X(x + w), Y(y + c), X(x + w), Y(y + r)].join(" ") + " c " + X(x + w) + " " + Y(y + h - r) + " l " + [X(x + w), Y(y + h - c), X(x + w - c), Y(y + h), X(x + w - r), Y(y + h)].join(" ") + " c " + X(x + r) + " " + Y(y + h) + " l " + [X(x + c), Y(y + h), X(x), Y(y + h - c), X(x), Y(y + h - r)].join(" ") + " c " + X(x) + " " + Y(y + r) + " l " + [X(x), Y(y + c), X(x + c), Y(y), X(x + r), Y(y)].join(" ") + " c h\n"; };
      for (const q of L) { if (q.fill) { ink(q.fill); s += path(q.x, q.y, q.w, q.h, q.r) + "f\n"; } if (q.line && q.edge) { ink(q.edge); s += path(q.x, q.y, q.w, q.h, q.r) + path(q.x + q.line, q.y + q.line, q.w - 2 * q.line, q.h - 2 * q.line, q.r - q.line) + "f*\n"; } } return s + (clear !== 1 ? fade(1) : "");
    },
    fonts: () => [...fonts.values()].map((f) => "/" + f.name + " " + f.id + " 0 R").join(" "),
    fades: () => [...fades].map(([a, id]) => "/A" + Math.round(a * 100) + " " + id + " 0 R").join(" "),
    async close(pack: (b: Blob) => Promise<{ body: Blob; enc: string }>) {
      for (const [a, id] of fades) W.obj(id, "<< /Type /ExtGState /ca " + a + " /CA " + a + " >>");
      for (const [c, f] of fonts) {
        const { bytes, wide, box } = c.file(f.ids), z = await pack(new Blob([bytes as BlobPart])), file = W.id(), about = W.id(), kid = W.id(), uni = W.id(), t = (v: number) => Math.round(v / c.upem * 1000), name = "/" + [...Array(6).keys()].map((i) => String.fromCharCode(65 + (f.id * 7919 + i * 31 + (f.id >> i)) % 26)).join("") + "+" + c.name, L = f.says.map((s, n) => [n, s] as const).filter((q) => q && q[0]);
        let cm = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n"; for (let i = 0; i < L.length; i += 100) { const p = L.slice(i, i + 100); cm += p.length + " beginbfchar\n" + p.map(([n, s]) => "<" + hex4(n) + "> <" + utf16(s) + ">").join("\n") + "\nendbfchar\n"; } cm += "endcmap end end";
        W.obj(file, "<< /Length " + z.body.size + " /Length1 " + bytes.length + z.enc + " >>", z.body); W.obj(uni, "<< /Length " + cm.length + " >>", cm);
        W.obj(about, "<< /Type /FontDescriptor /FontName " + name + " /Flags " + (4 | (/Italic|Oblique/.test(c.name) ? 64 : 0)) + " /FontBBox [" + box.map(t).join(" ") + "] /ItalicAngle " + (/Italic|Oblique/.test(c.name) ? -12 : 0) + " /Ascent " + t(c.ascent) + " /Descent " + t(c.descent) + " /CapHeight " + t(c.ascent * .75) + " /StemV " + (/Bold|Black|Heavy/.test(c.name) ? 140 : 80) + " /FontFile2 " + file + " 0 R >>");
        W.obj(kid, "<< /Type /Font /Subtype /CIDFontType2 /BaseFont " + name + " /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor " + about + " 0 R /DW 0 /W [0 [" + wide.map((v) => f2(v / c.upem * 1000)).join(" ") + "]] /CIDToGIDMap /Identity >>");
        W.obj(f.id, "<< /Type /Font /Subtype /Type0 /BaseFont " + name + " /Encoding /Identity-H /DescendantFonts [" + kid + " 0 R] /ToUnicode " + uni + " 0 R >>");
      }
    }
  };
}
/* ---------- what each text is, as in the PDFs Word makes: screen readers go from heading to heading and through tables with it, and a program that turns the PDF back into a document doesn't have to guess ---------- */
/** for every text the command that opens its part */
export type Tags = Map<object, string>;
export const ASIDE = "/Artifact BMC\n", inOrder = (a: Placed, b: Placed) => +!a.at - +!b.at || +!a.again - +!b.again || (a.n || 0) - (b.n || 0);
export function tree(W: Out) {
  interface Part { id: number; spot: Spot; up: number; page?: number; kids: string[] }
  const parts: Part[] = [], made = new Map<Spot, Map<number, Part>>(), sheets: number[][] = [], root = W.id(), body = W.id(), top: string[] = [], rowed = (s?: Spot): boolean => !!s && (s.role === "TR" || rowed(s.up));
  /* the row of a heading that comes back is a row of its own there */
  const part = (s: Spot, copy: number): Part => {
    if (copy && !rowed(s)) copy = 0; let m = made.get(s); if (!m) made.set(s, m = new Map()); if (m.has(copy)) return m.get(copy)!; const up = s.up && part(s.up, copy); if (m.has(copy)) return m.get(copy)!;
    const p: Part = { id: W.id(), spot: s, up: up ? up.id : body, kids: [] }; m.set(copy, p); parts.push(p); (up ? up.kids : top).push(p.id + " 0 R"); s.cells?.().forEach((c) => part(c, copy)); return p;
  };
  return {
    /** page: its object in the file; lists: the texts of the page, in the groups they are written in */
    sheet(page: number, lists: Placed[][]): Tags {
      const tags: Tags = new Map(), refs: number[] = [], n = sheets.push(refs); let was: Part | undefined, from = -1, open = "";
      for (const { w, i } of lists.flatMap((L, i) => L.filter((w) => w.at).map((w) => ({ w, i }))).sort((a, b) => inOrder(a.w, b.w))) {
        const p = part(w.at!, w.again ? n : 0); if (p !== was || i !== from) { const id = refs.push(p.id) - 1; p.page ||= page; p.kids.push(p.page === page ? String(id) : "<< /Type /MCR /Pg " + page + " 0 R /MCID " + id + " >>"); open = "/" + p.spot.role + " << /MCID " + id + " >> BDC\n"; was = p; from = i; } tags.set(w, open);
      }
      return tags;
    },
    /** what the first object of the file has to say about it */
    close(): string {
      for (const p of parts) W.obj(p.id, "<< /S /" + p.spot.role + " /P " + p.up + " 0 R" + (p.page ? " /Pg " + p.page + " 0 R" : "") + (p.spot.over ? " /A << /O /Table" + p.spot.over + " >>" : "") + (p.kids.length ? " /K [" + p.kids.join(" ") + "]" : "") + " >>");
      const list = W.id(); W.obj(list, "<< /Nums [" + sheets.map((r, i) => i + " [" + r.map((id) => id + " 0 R").join(" ") + "]").join(" ") + "] >>"); W.obj(body, "<< /Type /StructElem /S /Document /P " + root + " 0 R /K [" + top.join(" ") + "] >>");
      W.obj(root, "<< /Type /StructTreeRoot /K " + body + " 0 R /ParentTree " + list + " 0 R /ParentTreeNextKey " + sheets.length + " >>"); return " /MarkInfo << /Marked true >> /StructTreeRoot " + root + " 0 R";
    }
  };
}
const ROLES: Record<string, string> = { TABLE: "Table", TR: "TR", TH: "TH", TD: "TD", CAPTION: "Caption", UL: "L", OL: "L", LI: "LI", BLOCKQUOTE: "BlockQuote", H1: "H1", H2: "H2", H3: "H3", H4: "H4", H5: "H5", H6: "H6" };
/* what a list can count with, and the number of an item */
const roman = (n: number) => { let o = ""; for (const [v, r] of [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]] as [number, string][]) while (n >= v) { o += r; n -= v; } return o; }, letters = (n: number) => { let o = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) o = String.fromCharCode(97 + (n - 1) % 26) + o; return o; };
const KINDS: Record<string, (n: number) => string> = { decimal: String, "lower-alpha": letters, "lower-latin": letters, "upper-alpha": (n) => letters(n).toUpperCase(), "upper-latin": (n) => letters(n).toUpperCase(), "lower-roman": roman, "upper-roman": (n) => roman(n).toUpperCase() };
function order(li: HTMLLIElement) { const p = li.parentElement as HTMLOListElement, back = !!p.reversed, L = [...p.children].filter((x) => x.nodeName === "LI") as HTMLLIElement[]; let n = p.nodeName === "OL" ? (p.hasAttribute("start") ? p.start : back ? L.length : 1) : 1; for (const x of L) { if (x.hasAttribute("value")) n = x.value; if (x === li) break; n += back ? -1 : 1; } return n; }
/** the path of an SVG as moves, lines and curves from one place to the next. null: it has something in it that isn't known here */
function pathOf(d: string): Outline[] | null {
  const T = d.match(/[a-z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi) || [], out: Outline[] = []; let i = 0, c = "", x = 0, y = 0, x0 = 0, y0 = 0, cx = 0, cy = 0;
  while (i < T.length) {
    if (/^[a-z]$/i.test(T[i])) c = T[i++]; const k = c.toUpperCase(), own = c !== k, take = (n: number) => { const L = T.slice(i, i += n).map(Number); return own ? L.map((v, j) => v + (j % 2 ? y : x)) : L; }, was = out[out.length - 1]?.command;
    if (k === "M") { [x, y] = take(2); x0 = x; y0 = y; out.push({ command: "moveTo", args: [x, y] }); c = own ? "l" : "L"; }
    else if (k === "L") { [x, y] = take(2); out.push({ command: "lineTo", args: [x, y] }); }
    else if (k === "H") { x = +T[i++] + (own ? x : 0); out.push({ command: "lineTo", args: [x, y] }); }
    else if (k === "V") { y = +T[i++] + (own ? y : 0); out.push({ command: "lineTo", args: [x, y] }); }
    else if (k === "C" || k === "S") { const a = k === "C" ? take(6) : [...(was === "bezierCurveTo" ? [2 * x - cx, 2 * y - cy] : [x, y]), ...take(4)]; out.push({ command: "bezierCurveTo", args: a }); [cx, cy, x, y] = a.slice(2); }
    else if (k === "Q" || k === "T") { const a = k === "Q" ? take(4) : [...(was === "quadraticCurveTo" ? [2 * x - cx, 2 * y - cy] : [x, y]), ...take(2)]; out.push({ command: "quadraticCurveTo", args: a }); [cx, cy, x, y] = a; }
    else if (k === "Z") { out.push({ command: "closePath", args: [] }); x = x0; y = y0; c = ""; }
    else return null;
  }
  return out.some((q) => q.args.some((v) => !isFinite(v))) ? null : out;
}
const pen = () => document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;

export function harvest(doc: Document, fonts: Fonts, root: HTMLElement = doc.body): Harvest {
  const win = doc.defaultView!, oy = win.scrollY, g = doc.createElement("canvas").getContext("2d")!, dot = pen(), words: Word[] = [], said: Said[] = [], shapes: Shaped[] = [], maths: { text: string }[] = [], css = new Map<Element, CSSStyleDeclaration>(), of = (e: Element) => { let c = css.get(e); if (!c) css.set(e, c = win.getComputedStyle(e)); return c; };
  const inks = new Map<string, Ink>(), ink = (c: string): Ink => { let o = inks.get(c); if (!o) { dot.clearRect(0, 0, 1, 1); dot.fillStyle = "#000"; dot.fillStyle = c; dot.fillRect(0, 0, 1, 1); const d = dot.getImageData(0, 0, 1, 1).data; inks.set(c, o = [d[0], d[1], d[2], Math.round(d[3] / 2.55) / 100]); } return o; };

  /* what an element passes on to everything in it */
  interface Air { plain: boolean; fade: number; zoom: number; lines: { at: string; color: string; size: number; thick: string }[] }
  const airs = new Map<Element, Air>(), air = (e: Element): Air => {
    let a = airs.get(e); if (a) return a; const c = of(e), up = e === root || !e.parentElement ? { plain: true, fade: 1, zoom: 1, lines: [] } : air(e.parentElement), apart = /^(inline-|table-caption)/.test(c.display) || c.float !== "none" || /absolute|fixed/.test(c.position), deco = c.textDecorationLine;
    a = { plain: up.plain && c.transform === "none" && c.filter === "none" && c.writingMode === "horizontal-tb" && c.mixBlendMode === "normal" && c.clipPath === "none" && c.visibility === "visible", fade: up.fade * (c.opacity === "" ? 1 : +c.opacity), zoom: (e as any).currentCSSZoom || up.zoom * (num((c as any).zoom) || 1), lines: apart ? [] : up.lines };
    if (deco && deco !== "none" && c.textDecorationStyle === "solid") a.lines = a.lines.concat(deco.split(" ").map((at) => ({ at, color: c.textDecorationColor, size: num(c.fontSize), thick: c.textDecorationThickness }))); airs.set(e, a); return a;
  };

  /* the font of each letter: the first in the list that has it. null: a font of the computer, which can't be read */
  const local = new Map<string, boolean>(), here = (name: string) => { let v = local.get(name); if (v == null) { const t = "mmMwWli10@ ក"; v = ["monospace", "serif"].every((b) => { g.font = `72px ${b}`; const w = g.measureText(t).width; g.font = `72px "${name}",${b}`; return Math.abs(g.measureText(t).width - w) > .1; }); if (!v) { g.font = '72px monospace'; const w = g.measureText("mmmmiiii").width; g.font = `72px "${name}",serif`; const q = g.measureText("mmmmiiii").width; g.font = "72px serif"; v = Math.abs(q - w) < .1 && Math.abs(g.measureText("mmmmiiii").width - q) > .1; } local.set(name, v); } return v; };
  interface Style { size: number; up: number; down: number; space: number; weight: number; lean: boolean; ink: Ink; pick: (code: number) => { font: Cut; bold: boolean; lean: boolean } | null; ok: boolean; pre: boolean; upper: string; loose: boolean; wide: (s: string) => number }
  const styles = new Map<Element, Style>(), styleOf = (e: Element): Style => {
    let s = styles.get(e); if (s) return s; const c = of(e), A = air(e), size = num(c.fontSize) * A.zoom, weight = num(c.fontWeight) || 400, lean = c.fontStyle !== "normal", fams = c.fontFamily.match(/"[^"]*"|'[^']*'|[^,]+/g) || [], had = new Map<number, { font: Cut; bold: boolean; lean: boolean } | null>();
    const groups = fams.map((f) => { const k = same(f), web = fonts.get(k) || (here(k) ? fonts.get((TWIN.find((t) => t[0].test(k)) || ["", ""])[1]) : undefined); if (!web) return /^(serif|sans-serif|monospace|cursive|fantasy|system-ui|ui-.*|-apple-system|math|emoji)$/.test(k) || here(k) ? null : []; const L = web.filter((x) => x.lean === lean), M = nearest(L.length ? L : web, weight); return M; });
    g.font = `${c.fontStyle} ${weight} ${num(c.fontSize)}px ${c.fontFamily}`; const m = g.measureText("x"); const fill = (c as any).webkitTextFillColor || c.color, I = ink(fill);
    s = { size, up: m.fontBoundingBoxAscent * A.zoom, down: m.fontBoundingBoxDescent * A.zoom, space: (num(c.letterSpacing) || 0) * A.zoom, weight, lean, ink: [I[0], I[1], I[2], Math.round(I[3] * A.fade * 100) / 100], pre: /^(pre|break-spaces)/.test(c.whiteSpace), upper: c.textTransform, loose: c.fontKerning === "none", wide: (s) => { g.font = `${c.fontStyle} ${weight} ${num(c.fontSize)}px ${c.fontFamily}`; return g.measureText(s).width * A.zoom + (num(c.letterSpacing) || 0) * A.zoom * [...s].length; },
      ok: A.plain && size > 0 && c.textShadow === "none" && !num((c as any).webkitTextStrokeWidth) && c.fontVariantCaps === "normal" && c.fontVariantNumeric === "normal" && c.fontVariantPosition !== "sub" && c.fontVariantPosition !== "super" && c.fontFeatureSettings === "normal" && (c as any).webkitBackgroundClip !== "text" && c.direction === "ltr" && !num(c.wordSpacing) && /^(none|uppercase|lowercase)$/.test(c.textTransform),
      pick(code) { let v = had.get(code); if (v !== undefined) return v; v = null; for (const G of groups) { if (!G) break; const f = G.find((x) => x.spans.some(([a, b]) => code >= a && code <= b)); if (!f) continue; const w = Math.max(f.from, Math.min(f.to, weight)), font = f.file().at(w, num(c.fontSize)); if (!font.has(code)) continue; v = { font, bold: weight >= 600 && f.to < 600, lean: lean && !f.lean }; break; } had.set(code, v); return v; } };
    styles.set(e, s); return s;
  };

  const left = new Map<Text, [number, number][]>(), real = new Set<Text>(), lead = new Map<Text, Word>(), marked = new Set<Element>(), box = (t: Text, a: number, b: number) => { const r = doc.createRange(); r.setStart(t, a); r.setEnd(t, b); return r; };
  /** one piece of a word that stands on one line and is written with one font */
  const put = (t: Text, a: number, b: number, q: DOMRect, S: Style, after: number, math?: number): boolean => {
    let s = t.data.slice(a, b); if (S.upper === "uppercase") s = s.toUpperCase(); else if (S.upper === "lowercase") s = s.toLowerCase(); const f = S.pick(s.codePointAt(0)!); if (!f) return false;
    if (ROUNDS) { const w = S.wide(s), over = q.width - w; if (over > -.1 && over < 2.1) q = new DOMRect(q.left + over / 2, q.top, w, q.height); }
    const shapes = f.font.shape(s, !S.space, { loose: S.loose }), k = S.size / f.font.upem, wide = shapes.reduce((n, x) => n + x.adv, 0) * k + S.space * [...s].length; if (shapes.some((x) => !x.id) || Math.abs(wide - q.width) > Math.max(.8, q.width * .02)) return false;
    const tall = S.up + S.down, up = Math.abs(Math.round(S.up) + Math.round(S.down) - q.height) < .6 ? Math.round(S.up) : tall ? S.up * q.height / tall : q.height * .8;
    let own = JOINED.test(s); if (!own && shapes.map((x) => x.text).join("") !== s) own = true;
    const made: Word = { x: q.left, y: q.top + oy + up, w: q.width, top: q.top + oy, h: q.height, size: S.size, font: f.font, bold: f.bold ? S.size * Math.max(1 / 32, Math.min(1 / 24, 1 / 24 - (S.size - 9) / 27 * (1 / 24 - 1 / 32))) : 0, lean: f.lean ? .25 : 0, ink: S.ink, shapes, text: s, after, own, math, at: place, n: ++turn }; words.push(made); if (!lead.has(t)) lead.set(t, made); return true;
  };
  /* one word (no spaces), cut where its font or its line changes */
  const word = (t: Text, from: number, to: number, S: Style, after: number, math?: number) => {
    const bits: [number, number][] = []; let was: unknown; const s = t.data; for (let i = from; i < to;) { const code = s.codePointAt(i)!, n = code > 0xffff ? 2 : 1, f = /[\u200b-\u200d\u2060\ufe0f]/.test(s[i]) && was !== undefined ? was : S.ok && !NOT.test(String.fromCodePoint(code)) ? S.pick(code)?.font ?? null : null; if (f !== was || !bits.length) bits.push([i, i + n]); else bits[bits.length - 1][1] = i + n; was = f; i += n; }
    bits.forEach(([a, b], j) => {
      const R = [...box(t, a, b).getClientRects()].filter((q) => q.width > .01 && q.height > 1), lines: [number, number, DOMRect][] = []; if (!R.length) return;
      if (R.every((q) => Math.abs(q.top - R[0].top) < 2)) lines.push([a, b, new DOMRect(R[0].left, R[0].top, R[R.length - 1].right - R[0].left, R[0].height)]);
      else for (let i = a, first = a, l: DOMRect | null = null; i <= b; i++) { const q = i < b ? box(t, i, i + 1).getBoundingClientRect() : null; if (q && !q.width) continue; if (!q || (l && Math.abs(q.top - l.top) > 2)) { if (l) lines.push([first, i, l]); if (!q) break; first = i; l = q; } else l = l ? new DOMRect(l.left, l.top, q.right - l.left, l.height) : q; }
      lines.forEach(([p, z, q], k) => { const last = j === bits.length - 1 && k === lines.length - 1; if (S.ok && put(t, p, z, q, S, last ? after : 0, math)) real.add(t); else { if (!left.has(t)) left.set(t, []); left.get(t)!.push([p, z]); if (math == null && q.width > .5) said.push({ s: s.slice(p, z), x: q.left, y: q.top + oy, w: q.width, h: q.height, on: !last, at: place, n: ++turn }); } });
    });
  };

  /* the part an element is or stands in; the text of a list item goes next to its number */
  const parts = new Map<Element, Spot>(), partOf = (e: Element | null): Spot | undefined => {
    while (e && e !== root && !ROLES[e.nodeName]) e = e.parentElement; if (!e || e === root) return undefined; const had = parts.get(e); if (had) return had; let up = partOf(e.parentElement); const role = ROLES[e.nodeName]; /* a list or a table in a heading stands next to it */ while (up && /^(L|Table)$/.test(role) && /^H\d$/.test(up.role)) up = up.up; const s: Spot = { role, up }, c = e as HTMLTableCellElement;
    if (role === "TR") s.cells = () => [...(c as unknown as HTMLTableRowElement).cells].map((q) => partOf(q)!); if (/^T[HD]$/.test(role)) s.over = (c.colSpan > 1 ? " /ColSpan " + c.colSpan : "") + (c.rowSpan > 1 ? " /RowSpan " + c.rowSpan : ""); const out = role === "LI" ? { role: "LBody", up: s } : s; parts.set(e, out); return out;
  };
  /* text that isn't in a heading, a cell or a list item itself is a paragraph: everything on its lines up to the next block */
  const starts = new Map<Node, Node>(), paras = new Map<Node, Spot>(), flows = (x: Node | null) => !!x && (x.nodeType !== 1 || /^(inline|contents|ruby|none)/.test(of(x as Element).display));
  const spotOf = (from: Node): Spot => {
    let at = from, b = from.nodeType === 1 ? from as Element : from.parentElement!; while (b !== root && flows(b)) { at = b; b = b.parentElement!; } const up = partOf(b); if (up && b !== root && (parts.get(b) === up || /^(H\d|Caption)$/.test(up.role))) return up;
    let k = at; if (at !== b) { while (!starts.has(k) && flows(k.previousSibling)) k = k.previousSibling!; k = starts.get(k) || k; starts.set(at, k); } let s = paras.get(k); if (!s) paras.set(k, s = { role: "P", up }); return s;
  };
  let place: Spot | undefined, turn = 0; const mathAt: Placed[] = [];

  const walk = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT), seen = new Map<Element, number>(); let n: Node | null;
  while ((n = walk.nextNode())) {
    const t = n as Text, e = t.parentElement!; if (!t.data.trim() || e.closest("style,script,svg,.katex-mathml,title")) continue; const m = e.closest(".math"); let mi: number | undefined; if (m) { if (!seen.has(m)) { seen.set(m, maths.length); maths.push({ text: m.getAttribute("data-tex") || "" }); mathAt.push({ at: spotOf(m), n: ++turn }); } mi = seen.get(m); }
    place = m ? mathAt[mi!].at : spotOf(t);
    const S = styleOf(e); if (of(e).visibility !== "visible") continue; const start = words.length, saidAt = said.length;
    for (const w of t.data.matchAll(/\S+/g)) { const i = w.index, end = i + w[0].length, sp = /^[ \u00a0]*/.exec(t.data.slice(end))![0].length || (/\s/.test(t.data[end] || "") ? 1 : 0); word(t, i, end, S, S.pre ? sp : Math.min(1, sp), mi); }
    /* a word cut out of a flex box's own text would move the rest: all of it stays a picture there */
    if (left.has(t) && real.has(t) && /flex|grid/.test(of(e).display)) { words.length = start; said.length = saidAt; real.delete(t); left.delete(t); }
    for (const l of air(e).lines) for (const q of box(t, t.data.length - t.data.trimStart().length, t.data.trimEnd().length).getClientRects()) { if (q.width < .5) continue; const th = Math.max(1, num(l.thick) || l.size / 10), base = q.top + oy + (S.up + S.down ? S.up * q.height / (S.up + S.down) : q.height * .8), y = l.at === "underline" ? base + Math.max(1, Math.ceil(th / 2)) : l.at === "line-through" ? base - S.up * .33 : l.at === "overline" ? q.top + oy : -1; if (y >= 0) { const I = ink(l.color); shapes.push({ x: q.left, y, w: q.width, h: th, r: 0, over: true, fill: [I[0], I[1], I[2], I[3] * air(e).fade] }); } }
  }
  /* an equation with a letter that can't be written stays a picture as a whole, with its code on top */
  const broken = new Set<number>(); left.forEach((_, t) => { const m = t.parentElement!.closest(".math"); if (m) broken.add(seen.get(m)!); }); const mathOf = [...seen.keys()];
  if (broken.size) { for (let i = words.length; i--;) if (words[i].math != null && broken.has(words[i].math!)) words.splice(i, 1); real.forEach((t) => { const m = t.parentElement!.closest(".math"); if (m && broken.has(seen.get(m)!)) real.delete(t); }); }
  mathOf.forEach((m, i) => { if (!broken.has(i) && words.some((w) => w.math === i)) return; const q = (m.querySelector(".katex") || m).getBoundingClientRect(); if (q.width > .5) said.push({ s: maths[i].text, x: q.left, y: q.top + oy, w: q.width, h: q.height, ...mathAt[i] }); });

  boxes(root, of, air, ink, oy, shapes);
  /* numbers and bullets of lists, which aren't in the page's text: put where Chrome puts them (other browsers have places of their own, so there they stay a picture) */
  if (/Chrome|Chromium|Edg/.test(navigator.userAgent)) for (const li of root.querySelectorAll<HTMLLIElement>("li")) {
    const c = of(li), type = c.listStyleType, dot = /^(disc|circle|square)$/.test(type); if (c.display !== "list-item" || c.listStyleImage !== "none" || c.listStylePosition !== "outside" || !(dot || KINDS[type])) continue;
    const w = doc.createTreeWalker(li, NodeFilter.SHOW_TEXT); let t = w.nextNode() as Text | null; while (t && !t.data.trim()) t = w.nextNode() as Text | null; const one = t && lead.get(t), S = styleOf(li), m = win.getComputedStyle(li, "::marker"); if (!one || !real.has(t!) || t!.parentElement!.closest("li") !== li || t!.parentElement!.closest(".math") || !S.ok || m.fontSize !== c.fontSize || m.fontWeight !== c.fontWeight || m.content !== "normal") continue;
    const edge = li.getBoundingClientRect().left + (num(c.borderLeftWidth) + num(c.paddingLeft)) * air(li).zoom, I = ink(m.color), color: Ink = [I[0], I[1], I[2], I[3] * air(li).fade], up = Math.round(S.up), label: Placed = { at: { role: "Lbl", up: partOf(li)!.up }, n: one.n! - .5 };
    if (dot) { const o = Math.floor(up * 2 / 3), d = Math.floor((o + 1) / 2), x = edge - o - 7, y = one.y - up + Math.floor(3 * (up - o) / 2); shapes.push(type === "disc" ? { x, y, w: d, h: d, r: d / 2, over: true, fill: color } : type === "square" ? { x, y, w: d, h: d, r: 0, over: true, fill: color } : { x, y, w: d, h: d, r: d / 2, over: true, line: 1, edge: color }); said.push({ s: type === "disc" ? "\u2022" : type === "square" ? "\u25aa" : "\u25e6", x, y: one.top, w: d, h: one.h, ...label }); marked.add(li); continue; }
    const says = KINDS[type](order(li)) + ".", f = S.pick(says.charCodeAt(0)); if (!f || [...says].some((q) => S.pick(q.codePointAt(0)!)?.font !== f.font)) continue; const size = (q: string) => f.font.shape(q, !S.space, { even: true, loose: S.loose }).reduce((n, x) => n + x.adv, 0) / f.font.upem * S.size + S.space * q.length, wide = size(says);
    words.splice(words.indexOf(one), 0, { ...one, x: edge - wide - (f.font.has(32) ? size(" ") : S.size / 4), w: wide, size: S.size, font: f.font, bold: f.bold ? S.size / 26 : 0, lean: f.lean ? .25 : 0, ink: color, shapes: f.font.shape(says, !S.space, { even: true, loose: S.loose }), text: says, after: 1, own: false, math: undefined, ...label }); marked.add(li);
  }
  /* root signs, long arrows and stretched brackets of equations: KaTeX draws them, here they are letters like the rest of the equation */
  const signed = new Set<Element>();
  mathOf.forEach((m, i) => {
    const last = words.findLastIndex((w) => w.math === i); if (last < 0) return; const made: Word[] = [];
    for (const v of m.querySelectorAll<SVGSVGElement>(".katex-html svg")) {
      const box = v.viewBox.baseVal, q = v.getBoundingClientRect(), fit = v.getAttribute("preserveAspectRatio") || "xMidYMid meet", A = air(v.parentElement!); if (!box || !box.width || !box.height || !q.width || !A.plain) continue;
      let kx = q.width / box.width, ky = q.height / box.height, l = q.left, t = q.top, r = q.right, b = q.bottom; if (!/none/.test(fit)) kx = ky = /slice/.test(fit) ? Math.max(kx, ky) : Math.min(kx, ky);
      const at = (s: string, room: number) => (/none/.test(fit) || fit.includes(s + "Min") ? 0 : fit.includes(s + "Max") ? room : room / 2), ox = q.left + at("x", q.width - box.width * kx) - box.x * kx, oy1 = q.top + at("Y", q.height - box.height * ky) - box.y * ky;
      for (let p = v.parentElement; p && p !== m; p = p.parentElement) if (of(p).overflowX !== "visible") { const c = p.getBoundingClientRect(); l = Math.max(l, c.left); r = Math.min(r, c.right); t = Math.max(t, c.top); b = Math.min(b, c.bottom); }
      const P = [...v.children], D = P.map((p) => (p.nodeName === "path" && !p.hasAttribute("transform") ? pathOf(p.getAttribute("d") || "") : null)); if (r - l < .2 || b - t < .2 || !P.length || D.some((d) => !d)) continue;
      const I = ink(win.getComputedStyle(P[0]).fill), size = Math.max(10, Math.ceil(Math.max(r - l, b - t) / 25)), u = 1000 / size, path = D.flatMap((d) => d!.map((c) => ({ command: c.command, args: c.args.map((n, j) => (j % 2 ? b - Math.max(t, Math.min(b, oy1 + n * ky)) : Math.max(l, Math.min(r, ox + n * kx)) - l) * u) }))), wide = Math.round((r - l) * u);
      made.push({ x: l, y: b + oy, w: r - l, top: t + oy, h: b - t, size, font: fonts.signs.cut, bold: 0, lean: 0, ink: [I[0], I[1], I[2], I[3] * A.fade], shapes: [{ id: fonts.signs.add(path, wide), adv: wide, wide, dx: 0, dy: 0, text: "\u200b" }], text: "\u200b", after: 0, own: false, math: i, at: mathAt[i].at, n: words[last].n! + (made.length + 1) / 1e4 }); signed.add(v);
    }
    words.splice(last + 1, 0, ...made);
  });
  return { words, said, shapes, maths, hide(copy) {
    const a = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT), b = copy.ownerDocument.createTreeWalker(copy, NodeFilter.SHOW_TEXT), pairs: [Text, Text][] = []; for (let x = a.nextNode(), y = b.nextNode(); x && y; x = a.nextNode(), y = b.nextNode()) pairs.push([x as Text, y as Text]);
    const L = root.getElementsByTagName("*"), C = copy.getElementsByTagName("*"), lined: [HTMLElement, string][] = []; for (let i = 0; i < L.length && i < C.length; i++) { const c = css.get(L[i]) || of(L[i]); if (c.textDecorationLine && c.textDecorationLine !== "none") lined.push([C[i] as HTMLElement, c.textDecorationStyle === "solid" && air(L[i]).lines.length ? "transparent" : c.textDecorationColor]); } lined.forEach(([e, c]) => { if (e.style) e.style.textDecorationColor = c; }); for (let i = 0; i < L.length && i < C.length; i++) if (marked.has(L[i])) (C[i] as HTMLElement).style.listStyleType = "none"; else if (signed.has(L[i])) (C[i] as SVGElement).style.visibility = "hidden";
    for (const [x, y] of pairs) { if (!real.has(x)) continue; let p = y.parentElement!; if (p.nodeName === "LI") { const k = copy.ownerDocument.createElement("x-t"); y.replaceWith(k); k.appendChild(y); p = k; } p.setAttribute("data-rt", ""); const gone = left.get(x); if (!gone) continue; for (const [s, e] of gone.slice().sort((q, r) => r[0] - q[0])) { const rest = y.splitText(s); rest.splitText(e - s); const k = copy.ownerDocument.createElement("x-k"); rest.replaceWith(k); k.appendChild(rest); } }
    /* text next to it in the same element that isn't real, like a computer font in one of two pieces */
    for (const [x, y] of pairs) if (!real.has(x) && x.data.trim() && y.parentElement!.hasAttribute("data-rt")) { const k = copy.ownerDocument.createElement("x-k"); y.replaceWith(k); k.appendChild(y); }
  } };
}

/** backgrounds and lines of the page as shapes, in the order they are painted. What can't be said this way (a shadow, a picture behind text) stays in the picture */
function boxes(root: HTMLElement, of: (e: Element) => CSSStyleDeclaration, air: (e: Element) => { plain: boolean; fade: number; zoom: number }, ink: (c: string) => Ink, oy: number, out: Shaped[]) {
  const R = Math.round, lines: Shaped[] = [];
  for (const e of root.querySelectorAll<HTMLElement>("*")) {
    if (e.closest("svg,.katex-mathml") || /^(IMG|CANVAS|BR|SCRIPT|STYLE)$/.test(e.nodeName)) continue; const c = of(e); if (c.display === "none" || c.display === "contents" || c.visibility !== "visible") continue;
    const bg = c.backgroundColor, sides = (["Top", "Right", "Bottom", "Left"] as const).map((s) => ({ w: num(c[`border${s}Width`]), style: c[`border${s}Style`], color: c[`border${s}Color`] })), seen = sides.filter((s) => s.w > 0 && s.style !== "none" && s.style !== "hidden"); if (!seen.length && (bg === "transparent" || bg === "rgba(0, 0, 0, 0)")) continue;
    const A = air(e); if (!A.plain || c.backgroundImage !== "none") continue; const L = e.getClientRects(); if (L.length !== 1) continue; const q = L[0], x0 = R(q.left), y0 = R(q.top + oy), x1 = R(q.right), y1 = R(q.bottom + oy), fade = (I: Ink): Ink => [I[0], I[1], I[2], R(I[3] * A.fade * 100) / 100], fill = fade(ink(bg)), rs = [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].map(num), r = Math.min(rs[0] * A.zoom, (x1 - x0) / 2, (y1 - y0) / 2); if (rs.some((v) => Math.abs(v - rs[0]) > .1) || x1 <= x0 || y1 < y0) continue;
    if (r) { const one = seen.length === 4 && seen.every((s) => s.w === seen[0].w && s.color === seen[0].color && s.style === "solid"); if (seen.length && !one) continue; out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, r, fill: fill[3] ? fill : undefined, line: one ? seen[0].w * A.zoom : undefined, edge: one ? fade(ink(seen[0].color)) : undefined }); continue; }
    if (fill[3]) out.push({ x: x0, y: y0, w: x1 - x0, h: y1 - y0, r: 0, fill }); if (!seen.length) continue;
    const joined = /^table-(cell|row)/.test(c.display) || c.display === "table" ? c.borderCollapse === "collapse" : false, into = joined ? lines : out;
    sides.forEach((s, i) => { if (!(s.w > 0) || s.style !== "solid") return; const I = fade(ink(s.color)), w = Math.max(1, s.w * A.zoom), o = joined ? Math.floor(w / 2) : 0; if (!I[3]) return; if (i === 0) into.push({ x: x0 - o, y: y0 - o, w: x1 - x0 + (joined ? w : 0), h: w, r: 0, fill: I }); if (i === 2) into.push({ x: x0 - o, y: joined ? y1 - o : y1 - w, w: x1 - x0 + (joined ? w : 0), h: w, r: 0, fill: I }); if (i === 3) into.push({ x: x0 - o, y: y0 - o, w, h: y1 - y0 + (joined ? w : 0), r: 0, fill: I }); if (i === 1) into.push({ x: joined ? x1 - o : x1 - w, y: y0 - o, w, h: y1 - y0 + (joined ? w : 0), r: 0, fill: I }); });
  }
  const had = new Set<string>(); for (const l of lines) { const k = [l.x, l.y, l.w, l.h, l.fill].join(); if (!had.has(k)) { had.add(k); out.push(l); } }
}
export function paint(g: CanvasRenderingContext2D, L: Shaped[]) {
  for (const s of L) { const c = (I: Ink) => `rgba(${I[0]},${I[1]},${I[2]},${I[3]})`; if (!s.r) { if (s.fill) { g.fillStyle = c(s.fill); g.fillRect(s.x, s.y, s.w, s.h); } continue; } if (s.fill) { g.fillStyle = c(s.fill); g.beginPath(); g.roundRect(s.x, s.y, s.w, s.h, s.r); g.fill(); } if (s.line && s.edge) { g.fillStyle = c(s.edge); g.beginPath(); g.roundRect(s.x, s.y, s.w, s.h, s.r); g.roundRect(s.x + s.line, s.y + s.line, s.w - 2 * s.line, s.h - 2 * s.line, Math.max(0, s.r - s.line)); g.fill("evenodd"); } }
}

/** the places on a sheet where the picture shows something the shapes don't: [x, y, w, h] each. photos: where pictures stand; a thin pale line there is part of the picture, not the soft edge of a shape */
export function islands(pic: ImageData, plain: ImageData, photos: [number, number, number, number][] = []): [number, number, number, number][] {
  const W = pic.width, H = pic.height, a = pic.data, b = plain.data, C = 4, cw = Math.ceil(W / C), ch = Math.ceil(H / C), hit = new Uint8Array(cw * ch), near = (i: number, j: number) => Math.abs(a[i] - b[j]) < 40 && Math.abs(a[i + 1] - b[j + 1]) < 40 && Math.abs(a[i + 2] - b[j + 2]) < 40;
  /* an even patch of colour in both: there a small difference is no soft edge but a pale background that is missing */
  const even = (d: Uint8ClampedArray, i: number) => { for (const j of [i - 4, i + 4, i - W * 4, i + W * 4]) for (let c = 0; c < 3; c++) if (Math.abs(d[i + c] - (d[j + c] ?? d[i + c])) > 2) return false; return true; }, off = (i: number) => Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]));
  const exact = new Uint8Array(W * H); for (const [x, y, w, h] of photos) for (let v = Math.max(0, Math.floor(y)); v < Math.min(H, y + h); v++) exact.fill(1, v * W + Math.max(0, Math.min(W, Math.floor(x))), v * W + Math.max(0, Math.min(W, Math.ceil(x + w))));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, o = off(i); if (o <= 3) continue; if (exact[y * W + x]) { hit[(y / C | 0) * cw + (x / C | 0)] = 1; continue; } const flat = o < 40 && even(a, i) && even(b, i); if (o < 14 && !flat) continue; let ok = false; if (!flat) for (let v = Math.max(0, y - 1); v <= y + 1 && v < H && !ok; v++) for (let u = Math.max(0, x - 1); u <= x + 1 && u < W; u++) if (near(i, (v * W + u) * 4)) { ok = true; break; } if (!ok) hit[(y / C | 0) * cw + (x / C | 0)] = 1; }
  const out: [number, number, number, number][] = [], todo: number[] = [];
  for (let s = 0; s < hit.length; s++) { if (hit[s] !== 1) continue; let x0 = cw, y0 = ch, x1 = 0, y1 = 0; hit[s] = 2; todo.push(s); while (todo.length) { const k = todo.pop()!, x = k % cw, y = k / cw | 0; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); for (let v = Math.max(0, y - 2); v <= y + 2 && v < ch; v++) for (let u = Math.max(0, x - 2); u <= x + 2 && u < cw; u++) if (hit[v * cw + u] === 1) { hit[v * cw + u] = 2; todo.push(v * cw + u); } } out.push([x0 * C - 2, y0 * C - 2, (x1 - x0 + 1) * C + 4, (y1 - y0 + 1) * C + 4]); }
  /* pictures that overlap go in as one, and so do very many small ones */
  for (let again = true; again;) { again = false; for (let i = 0; i < out.length && !again; i++) for (let j = i + 1; j < out.length; j++) { const p = out[i], q = out[j]; if (p[0] < q[0] + q[2] && q[0] < p[0] + p[2] && p[1] < q[1] + q[3] && q[1] < p[1] + p[3]) { const x = Math.min(p[0], q[0]), y = Math.min(p[1], q[1]); out[i] = [x, y, Math.max(p[0] + p[2], q[0] + q[2]) - x, Math.max(p[1] + p[3], q[1] + q[3]) - y]; out.splice(j, 1); again = true; break; } } }
  return out.map(([x, y, w, h]) => { const l = Math.max(0, x), t = Math.max(0, y); return [l, t, Math.min(W, x + w) - l, Math.min(H, y + h) - t]; });
}
