/* How the words of a PDF are compared, and where they were. The same as the search of the workspace (WorkspaceSearch.fold), and four things that only a page has:
   a line break is a space; a word that a hyphen splits over two lines is whole again; a space between two Khmer letters doesn't count, as Khmer is written without and PDFs put some in;
   nor does one next to = + < > and the like, as formulas are drawn with any gap.
   What someone types goes through the same, so both sides always agree. "\u001e" stands between two blocks of a page: nothing is ever found across it. */

const words = () => window.WorkspaceSearch;
/** Stands between two blocks of text that don't belong together. */
export const END = "\u001e";
/** As few letters as can be looked for, after they were put in the form that is compared. Characters as JavaScript counts them: a Khmer letter with one under it is three. */
export const FEW = 3;
const HYPHEN = /(\p{Ll})[-\u00ad\u2010]\n(?=\p{Ll})/gu, KHMER = /[\u1780-\u17d3\u17dc\u17dd]/, SIGN = /[=+<>\u00b1\u00d7\u00f7^\u2260\u2264\u2265\u2248]/;
const LOOSE = new RegExp(`(?<=${KHMER.source}) (?=${KHMER.source})| (?=${SIGN.source})|(?<=${SIGN.source}) `, "g");

const TIGHT = new RegExp(`${KHMER.source}|${SIGN.source}`), SPLIT = /[-\u00ad\u2010]\n/, PLAIN = /^[\x00-\x7f]*$/, ODD = /[\t\v\f\r]|\s\s|^\s|\s$/;
/** A text as it is compared. A search may do this to hundreds of pages, so what a page doesn't have isn't looked for letter by letter: plain Latin text on lines of single spaces is only made small. */
export const normal = (s: string): string => { if (SPLIT.test(s)) s = s.replace(HYPHEN, "$1"); const t = PLAIN.test(s) && !ODD.test(s) ? s.toLowerCase().replaceAll("\n", " ") : words().fold(s); return TIGHT.test(t) ? t.replace(LOOSE, "") : t; };
/** Whether there is enough of it to look for. */
export const need = (v: string): boolean => normal(v).length >= FEW;

/** What the words of a place are known by later: the same letters, whatever spaces and line ends are between them. */
export const known = (s: string): string => words().sum(s.replace(/[\s\u001e]+/g, ""));

export interface Places { t: string; from: number[]; to: number[] }
/** The same, and where each character of it was: from[i] to to[i] in the text as it was. */
export function places(s: string): Places {
  /* the hyphens and breaks that go away keep their place: the letters around them know where they were */
  const cut: number[] = []; let bare = "", at = 0; for (const m of s.matchAll(HYPHEN)) { const a = m.index + m[1].length, z = m.index + m[0].length; bare += s.slice(at, a); cut.push(bare.length, z - a); at = z; } bare += s.slice(at);
  const P = words().places(bare), gone = new Set<number>(); for (const m of P.t.matchAll(LOOSE)) gone.add(m.index);
  let t = "", k = 0, off = 0; const from: number[] = [], to: number[] = [];
  for (let i = 0; i < P.t.length; i++) { if (gone.has(i)) continue; while (k < cut.length && cut[k] <= P.from[i]) { off += cut[k + 1]; k += 2; } t += P.t[i]; from.push(P.from[i] + off); let end = P.to[i] + off; for (let j = k; j < cut.length && cut[j] < P.to[i]; j += 2) end += cut[j + 1]; to.push(end); }
  return { t, from, to };
}

const MARK = /[\p{M}\u200b-\u200f\u00ad]/u, letter = (s: string, i: number) => i <= 0 || i >= s.length || (!MARK.test(s[i]) && s[i - 1] !== "\u17d2" && !/[\udc00-\udfff\u200d]/.test(s[i]) && s[i - 1] !== "\u200d");
/** Some words around s[a] to s[b], of the same block: on one line, cut between letters, and between words where there is a space near. a and b: where the match is in them. */
export function excerpt(s: string, a: number, b: number, max = 160, before = 48): { t: string; a: number; b: number } {
  const first = s.lastIndexOf(END, a - 1) + 1, next = s.indexOf(END, a), last = next < 0 ? s.length : next; b = Math.min(b, last); let to = Math.min(b, a + max); while (to < b && to > a + 1 && !letter(s, to)) to--;
  let from = Math.max(first, a - Math.min(before, Math.max(0, max - (to - a)))), end = Math.min(last, Math.max(to, from + max));
  if (from > first) { const sp = s.slice(from, a).search(/\s/); if (sp >= 0 && sp < 15) from += sp + 1; else while (from < a && !letter(s, from)) from++; } if (end < last) { const cut = s.slice(to, end).search(/\s\S*$/); if (cut >= 0 && end - to - cut < 15) end = to + cut; else while (end > to && !letter(s, end)) end--; }
  const line = (x: string) => x.replace(HYPHEN, "$1").replace(new RegExp(`(${KHMER.source})\\n(?=${KHMER.source})`, "g"), "$1").replace(/\s+/g, " ");
  /* each part is made one line with what follows it in view, so that a break at its edge is treated as it is in the whole */
  const all = line(s.slice(from, end)), pre = line(s.slice(from, a) + s[a]), here = line(s.slice(from, to)), head = from > first ? "\u2026" : ""; let x = pre.length - 1; while (x > 0 && all[x] !== s[a] && !/\s/.test(s[a])) x--;
  return { t: head + all.trimEnd() + (end < last ? "\u2026" : ""), a: head.length + x, b: head.length + here.length };
}
