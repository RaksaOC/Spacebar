/* What is drawn or written over a lesson. A point is where it is inside the block it belongs to (a.id). */
export interface MarkAnchor { id: string; p: number[] }
export interface Mark {
  id: string;
  k: string;
  c: string;
  w: number;
  a: MarkAnchor;
  x: number;
  y: number;
  h: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  pts: number[][];
  text: string;
  t: string;
  l: number;
  r: number;
  b: number;
  s: string;
  fs: number;
  min?: boolean;
  href?: string;
  /** what draws it now; never saved */
  _box?: HTMLElement;
  _g?: SVGElement;
  _el?: HTMLElement;
  _snap?: string | boolean;
  _focus?: unknown;
  _nudge?: number | (() => void);
  _nt?: any;
  st?: string;
  note?: string;
  hit?: boolean;
  p?: { el: HTMLElement; a: { id: string; p: number[]; }; x: number; y: number; };
  q?: unknown;
  skip?: string | null | undefined;
  fn?: unknown;
  letter?: boolean;
  paren?: boolean;
  big?: boolean;
  op?: boolean;
  simple?: string | boolean;
  minus?: string;
  env?: boolean;
  sep?: string;
  lead?: boolean;
}

/** Something drawn over a picture or a page of a PDF. t: pen, hi, line, arrow, box, oval, text, pic, blur or cover. */
export interface PictureMark {
  t: string;
  x: number;
  y: number;
  w: number;
  h: number;
  c: string;
  s: number;
  p?: number[][];
  z?: number;
  v?: string;
  b?: number;
  f?: string;
  bg?: string;
  img?: { height: number; width: number; };
}
