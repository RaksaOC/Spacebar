/* A canvas: a board without edges, or one page of a presentation. */
export type Point = [number, number];
export interface Spot { x: number; y: number }
export interface Box extends Spot { w: number; h: number }

/** An end of a line that is stuck to a shape. */
export interface Anchor { id: string; side: string ; u?: number; v?: number; h?: string; points?: any[]; x?: number; y?: number; w?: number; it?: any; big?: any; t?: string; rel?: number; k?: any }
export interface ChartSeries { name: string; values: number[] }

/** One thing on a canvas. Every kind has the first group; the rest belongs to the kinds named beside it and isn't there on others. */
export interface CanvasItem extends Box {
  id: string;
  type: string;
  rot: number;
  op: number;
  hidden?: boolean;
  lock?: boolean;
  /** Items with the same name move together. */
  grp?: string;
  /** shapes, lines, tables */
  stroke: string;
  sw: number;
  fill: string;
  dash?: string;
  rad?: number;
  /** lines, arrows and drawings */
  pts: Point[];
  a?: Anchor | null;
  b?: Anchor | null;
  start?: string;
  end?: string;
  route?: string;
  cap?: string;
  hl?: boolean;
  /** words */
  text: string;
  size: number;
  font: string;
  color: string;
  align?: string;
  bold?: boolean;
  italic?: boolean;
  under?: boolean;
  strike?: boolean;
  mark?: string;
  list?: string;
  lh?: number;
  ls?: number;
  auto?: boolean;
  /** the number of the page, on a presentation */
  pn?: number | boolean;
  /** pictures */
  src: string;
  cover?: boolean;
  cx?: number;
  cy?: number;
  /** tables */
  cells: string[][];
  head?: boolean;
  /** charts, and the kind of a box */
  kind: string;
  title?: string;
  labels: string[];
  series: ChartSeries[];
  colors?: string[];
  /** code, equations and diagrams */
  lang?: string;
  tex: string;
  code: string;
  r?: any;
  html?: string;
  updated?: number;
  hd?: any;
}

export interface CanvasDoc {
  v: number;
  board?: string | null;
  grid?: string;
  /** The colour behind it, and on a page the picture behind it. */
  bg?: string;
  bgi?: string;
  items: CanvasItem[];
}
