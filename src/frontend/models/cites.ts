/* A source in a note. The names are short because it all goes in the link of each mark. */
export interface CiteSource {
  /** Which source it is: its DOI, address, or an id. */
  i: string;
  /** a: article, b: book, c: chapter or conference paper, w: web page and the rest. */
  k: "a" | "b" | "c" | "w";
  /** Its title. */
  n: string;
  /** Last name and first name of each author; an organisation has only the first. */
  a: string[][];
  /** How many authors it has, when not all are kept. */
  c?: number;
  y?: string;
  m?: number;
  d?: number;
  /** The journal, book or website it is in. */
  j?: string;
  p?: string;
  v?: string;
  /** Issue. */
  s?: string;
  /** Pages. */
  g?: string;
  /** DOI. */
  o?: string;
  u?: string;
  /** The day it was looked at. */
  x?: string;
  /** The page this mark points to. */
  l?: string;
}
/** A highlight in a PDF: page, where its words start in the text of that page, how many characters, colour. */
export interface QuoteMark { p: number; from: number; len: number; c: string }
export interface QuoteHost {
  list: () => QuoteMark[];
  add: (m: QuoteMark, text: string) => void;
  tint: (m: QuoteMark, c: string) => void;
  drop: (m: QuoteMark) => void;
  open: (m: QuoteMark) => void;
}
export interface PdfView {
  destroy: () => void;
  readonly page: number;
  readonly pages: number;
  paint: () => void;
  spot: (p: number, from: number, len: number) => void;
  words: (p: number) => Promise<string>;
}
