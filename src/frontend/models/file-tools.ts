/* The tools beside an open file. */
import type { FileMeta } from "@/models/file.ts";

/** Something a tool made. */
export interface MadeFile { name: string; blob: Blob }
/** One question of a tool. t: what kind of field; o: its choices; if: when it is asked at all. */
export interface ToolField { k?: string; n?: string; t: string; v?: unknown; o?: (string | (string | number)[])[]; min?: number; max?: number; step?: number; u?: string; if?: (v: ToolValues) => unknown; p?: string; one?: boolean; add?: string; accept?: string; kinds?: string[]; rows?: number; ph?: string }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ToolValues = Record<string, any>;

/** What the page lets a tool do: the notes page itself, and a few things only files need. */
export interface ToolApp extends AppApi {
  KIND_IC(file: { name: string; type?: string }): string;
  HubFilesWrite(id: string, blob: Blob): Promise<Record<string, unknown>>;
  makeFolder(name: string, parent: string): string;
  readPhoto(photo: Blob): Promise<string>;
  HubMathDraw?(): void;
}
export interface ToolContext {
  m: FileMeta;
  kind: string;
  ext: string;
  app: ToolApp;
  stage: HTMLElement;
  blob(): Promise<Blob>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  view(): any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  editor(): any;
  close(): void;
  stageOn(a0?: any): HTMLElement;
  stageOff(): void;
  text?: () => Promise<any>;
  look?: () => Promise<import("../features/files/docx-look.ts").WordLook>;
  /** the text is not Markdown: show it as it is */
  sizes?: Map<string, number>;
  plain?: boolean;
  _snd?: AudioBuffer;
  _dim?: number[];
  _th?: HTMLCanvasElement;
  _raw?: Uint8Array<any>;
  /** the same file with its Khmer letters put right, for reading its text */
  _read?: Uint8Array;
  /** whether anything had to be put right in it */
  _khmer?: boolean;
  /** pages with filled-in fields, typed boxes or stamps */
  _filled?: Set<number>;
  pass?: string;
  _n?: number;
  /** the first page is taller than wide */
  _tall?: boolean;
  /** a few pages as files of their own, by which pages */
  _few?: Map<string, Promise<Uint8Array>>;
  /** the page each box of a form is on */
  _at?: Record<string, number>;
  pick?: (a0?: any, a1?: any, a2?: boolean, a3?: HTMLInputElement | HTMLElement) => any;
  _pic?: Promise<any>;
  decode?: (a0?: any) => any;
}

/** What a tool's panel can say and show. */
export interface ToolPanel {
  done(made: MadeFile[]): Promise<void> | void;
  bad(error: unknown): void;
  home(): void;
  form(box: HTMLElement, fields: ToolField[], values: ToolValues, changed: (k: string) => void, ctx: ToolContext): void;
}
/** One tool: what it is called, the questions it asks (f) and what it does with the answers (go); or a view of its own. */
export interface FileTool {
  id: string;
  n: string;
  i: string;
  do?: string;
  for?: (ctx: ToolContext) => unknown;
  f?: ToolField[] | ((ctx: ToolContext) => ToolField[] | Promise<ToolField[]>);
  go?: (v: ToolValues, ctx: ToolContext, say: (part: number | string) => void) => Promise<any>;
  view?: (box: HTMLElement, ctx: ToolContext, panel: ToolPanel) => unknown;
  change?: (k: string, v: ToolValues, box: HTMLElement, ctx: ToolContext) => void;
  /** Shown at once, while the answers change. */
  live?: (v: ToolValues, ctx: ToolContext, box: HTMLElement) => unknown;
  /** Instead of questions: it takes over the page itself. */
  open?: (ctx: ToolContext, panel: ToolPanel) => unknown;
  /** When it is closed. */
  off?: (ctx: ToolContext) => void;
}
