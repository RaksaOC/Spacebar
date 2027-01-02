/* A spreadsheet. Its records are kept by sheet: "sheet" itself, its rows ("r") and columns ("c"); what is in a cell is in the record of its row. */
import type { FieldValue } from "@/models/record.ts";

export interface SheetItem {
  x?: number;
  pos?: number;
  n?: string;
  rows?: number;
  cols?: number;
  s?: CellLook;
  h?: number;
  w?: number;
  hide?: number;
}


export interface CellLook { b?: number; i?: number; u?: number; s?: number; c?: string; bg?: string; al?: string; va?: string; nf?: string; fs?: number; ff?: string; wr?: number; bd?: string; [k: string]: FieldValue }
/** What a function gives when it can't work something out: #N/A, #REF! … */
export interface SheetError { err: string }
/** A block of cells on a sheet: from r1, c1 to r2, c2. */
export interface CellRange { sh: string; r1: number; c1: number; r2: number; c2: number }
/** Values in rows, worked out. */
export interface CellGrid { a: CellValue[][] }
/** A LAMBDA, and the small charts of SPARKLINE. */
export interface CellLambda { lam: FormulaNode; p: string[]; v: FormulaScope | null }
export interface CellSpark { spark: { v: number[]; o: Record<string, CellValue> } }
export type CellValue = string | number | boolean | null | undefined | SheetError | CellGrid | CellLambda | CellSpark;
export type CellArg = CellValue | CellRange;

/** A formula as a tree. t: n number, s text, b yes or no, e error, r reference, f function, o sign, u minus, % percent, a list, call. */
export interface FormulaNode { t: any; v?: any; bad?: string; o?: string; l?: FormulaNode; r?: FormulaNode; x?: FormulaNode; n?: string; a?: FormulaNode[] | FormulaNode[][]; f?: FormulaNode ; sh?: any; c?: string; kind?: string; two?: any; r2?: string; c2?: string; length?: any }
export interface FormulaScope { n: string; v: CellArg; up: FormulaScope | null }
export interface FormulaPiece { t: string; s: string; at: number; m?: RegExpExecArray }

export type SheetFields = Record<string, FieldValue> & SheetItem;
export interface SheetRecord { k: string; f: SheetFields; s: Record<string, number> }
export type SheetRecords = Record<string, SheetRecord>;
/** What keeps a change. Without one the book can only be read. */
export interface SheetHost { save(id: string, kind: string, fields: Record<string, FieldValue>): void }

/** The rows and columns of a sheet as they lie: their ids, where each one is, and their records. */
export interface SheetLayout {
  sh: string;
  rows: string[];
  cols: string[];
  ri: Record<string, number>;
  ci: Record<string, number>;
  rr: (SheetRecord | null)[];
  cr: (SheetRecord | null)[];
  ck: string[];
  sk: string[];
  /** The last row with something in it. */
  last: number;
  /** Values that are worked out, what spilled over, and what each cell holds itself. */
  fc: Map<number, CellValue>;
  sp: Map<number, CellValue> & { src?: Map<number, [number, number]> };
  own: Map<number, CellArg>;
  hid?: any;
  c1?: number;
  c2?: number;
  r1?: any;
  r2?: any;
  nfs?: Map<any, any>;
  /** rows the filter may hide: there was no time to work out what is in them */
  unsure?: Set<number>;
  hidf?: string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined;
}

/** One function of the spreadsheet. k: "s" gets single values, "r" the ranges themselves, "l" the pieces of the formula. */
export interface SheetFunction {
  min: number;
  max: number;
  k: "s" | "r" | "l";
  // a formula can hand it anything: num(), str() and the like look at what it is
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  f: (this: BookApi, ...args: any[]) => CellArg;
  args: string;
  d: string;
  g: string;
  nf?: string;
  many?: any;
  alias?: string;
}

/** A row of one of the sheet's menus; null (or anything empty) is a line. */
export interface SheetChoice { n?: string; i?: string; k?: string; s?: string; on?: boolean; off?: boolean; red?: boolean; dot?: string; css?: string; stay?: boolean; fn?: (...a: unknown[]) => unknown }
export type SheetChoices = (SheetChoice | SheetChoice[] | null | undefined | false | 0 | "")[];

/** Cells from r1, c1 to r2, c2 on the sheet at hand. */
export interface CellArea { r1: number; c1: number; r2: number; c2: number }
/** What a function is given for a block of cells: where it is, or its values. */
export interface CellBlock extends CellRange { a: CellValue[][] }
/** Where a formula is worked out, and the names LET and LAMBDA gave. */
export interface FormulaPlace { sh: string; r?: number; c?: number; v: FormulaScope | null }
/** One line or set of bars in a chart. */
export interface ChartSeries { n: string; v: (number | null)[]; nf?: string; i?: number }
export interface ChartData { names: string[]; S: ChartSeries[]; xs: number[] | null; more: number }
export interface ChartLook { f: SheetFields; w: number; h: number; dark: boolean; bg: string; ink: string; muted: string; font: string }
/** Where something of the sheet opens: a point, or beside a box. */
export interface SheetSpot { x: number; y: number; w?: number; h?: number }
/** What a menu of the sheet opens beside: a button, or a place. */
export type SheetAnchor = SheetSpot | HTMLElement;
