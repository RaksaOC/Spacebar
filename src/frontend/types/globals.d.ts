/* What the scripts of a page give each other. Each is made by one file, and is there once that file has run. */
import type { Folder, Note } from "@/models/note.ts";
import type { CanvasDoc, CanvasItem } from "@/models/canvas.ts";
import type { SlideBack, SlideDeck, SlidePage } from "@/models/slides.ts";
import type { FileMeta, LocalFile, StoredFile } from "@/models/file.ts";
import type { Task, TaskPerson } from "@/models/task.ts";
import type { ClipHead, ClipItem, ClipKind, ClipOptions } from "@/models/clip.ts";
import type { BoardRef, FieldValue } from "@/models/record.ts";
import type { Lesson, LessonBlock, LessonCell, LessonChapter, LessonNumber, LessonPicture, LessonQuestion } from "@/models/lesson.ts";
import type { User } from "@/models/account.ts";
import type { FindRow } from "@/view-models/menu.ts";
import type { WorkspaceDoc, WorkspaceFound, WorkspaceFrom, WorkspaceHit, WorkspaceIndex, WorkspaceMore, WorkspaceKind, WorkspacePart, WorkspacePlace, WorkspaceQuery, WorkspaceSource, WorkspaceSpot, WorkspaceText } from "@/view-models/workspace-search.ts";
import type { TextBlock } from "/shared/core/workspace-read.ts";
import type { HomeFindOptions } from "/features/projects/find-all.ts";
import type { Lifecycle } from "/features/pdf-search/pdf-lifecycle.ts";
import type { PdfFinder, PdfFindOptions } from "/features/pdf-search/pdf-find.ts";
import type { AiAsk, AiBox, AiMessage, NotesUi, Pane } from "@/view-models/notes-page.ts";
import type { CellArea, CellBlock, CellGrid, CellRange, ChartLook, FormulaNode, SheetAnchor, SheetChoices, SheetError, SheetFunction, SheetLayout, SheetRecord, SheetSpot } from "@/view-models/sheet.ts";
import type { MapNode } from "@/view-models/mind-map.ts";
import type { OrbitBox } from "@/view-models/orbit.ts";
import type { Anchor, MenuItem } from "@/view-models/menu.ts";
import type { NoteSortHost } from "@/view-models/note-sort.ts";
import type { TalkState } from "@/view-models/present.ts";
import type { SharePerson } from "@/view-models/share.ts";

export interface DaysOptions {
  title: string;
  days: Date[];
  series: { name: string; color: string; v: string }[];
  axis?: (n: number) => string;
  none?: string;
}

export interface AdminStateApiSkel {
  nums: (names: (string | number | null | undefined)[]) => HTMLDivElement;
  box: (title: string | number | null | undefined, kids: HTMLDivElement[]) => HTMLElement;
  chart: (title: string | null) => HTMLElement;
  bars: (title: string | null) => HTMLElement;
  table: (title: string | number | null | undefined, cols: (string | number | null | undefined)[][], o?: { rows?: number; face?: boolean | number }) => HTMLElement;
  row: (...kids: (string | Node)[]) => HTMLDivElement;
  tools: () => HTMLDivElement;
  head: () => HTMLDivElement;
}

export interface AiFetchBody {
  action?: string;
  html?: string;
  ask?: string;
  past?: unknown;
  title?: string;
  data?: any;
  mime?: string;
  lang?: string;
  part?: boolean;
  box?: string;
  page?: any;
  focus?: any;
  focusKind?: string;
  history?: { q: string; a: string }[];
  bad?: string[];
}

export interface AiMsgLast {
  action: string;
  part?: boolean;
  box?: LessonBlock | AiBox;
  boxName?: string;
  orig?: string;
  ask?: string | undefined;
  lang?: string;
  opt?: AiAsk | undefined;
  range?: Range;
  label?: string | undefined;
  sel?: string;
}

export interface AppApiAiMsg {
  m: { id: string; last: any; out: string; busy: boolean; err: string; live: boolean } & { rec?: { size: number | undefined } | boolean; photo?: unknown; thumb?: unknown };
  ctrl: AbortController | null;
}

export interface AppApiSUG {
  m: AiMessage;
  el: HTMLDivElement;
  olds: any[];
  range: any;
  marks: boolean;
  box?: AiBox | null | undefined;
  rewrite?: boolean ;
  empty?: HTMLElement;
}

export interface AppApiAI {
  busy: boolean;
  ctrl: { abort: () => void };
  out: string;
  last: any;
  msgs?: any[];
  histId?: unknown;
  note?: string | number | Uint8Array<ArrayBuffer> | boolean ;
  showHist?: boolean;
}

export interface ImgCroppedOptions {
  orig: string;
  blob: { type: string | undefined };
  whole: boolean;
  crop: string | number | boolean;
  plain: boolean;
  canvas: HTMLCanvasElement;
}

export interface DropdownOptions {
  items: { v: string; l: string; icon: string }[] | { v: string; l: string; g: string; html: string }[];
  value: string;
  label: string;
  tip: string;
  hint: string;
  cls: string;
  onChange: (v: string) => void;
  keepSel?: boolean;
  always?: boolean;
  filter?: string;
  onList?: (box: HTMLElement) => void;
  onOpen?: () => void;
  onHover?: (v: string) => void;
  onClose?: (chose: boolean) => void;
}

export interface MenuAtAnchor {
  focus?: () => void;
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  width?: number;
  height?: number;
  getBoundingClientRect?: () => Anchor | DOMRect;
}

export interface ToggleOffAnchor {
  focus?: (() => void);
  getBoundingClientRect?: (() => any);
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  width?: number;
  height?: number;
}

export interface AppApiIMG {
  pick: (im: HTMLElement | null) => void;
  picked: () => EventTarget | null;
  paint: () => void;
  place: () => void;
  refresh: () => void;
  remove: (im: EventTarget) => void;
  crop: (im: EventTarget | null) => void;
  copy: (im: { src: any } | HTMLElement, cut?: boolean) => void;
  save: (im: HTMLElement) => void;
  shape: (im: HTMLElement) => void;
  edit: (im: HTMLElement) => void;
  original: (im: { src: string | URL | undefined } | EventTarget | null) => void;
}

export interface AppApiTBL {
  menu: (c: HTMLElement) => (string | (string | (() => void))[] | null)[];
  refresh: () => void;
  clear: () => void;
  picked: () => boolean;
  cells: () => HTMLElement[];
  rowsOf: (text: string) => unknown[][] | null;
  at: (c: HTMLElement) => void;
  leave: () => void;
  fill: (rows: string[][]) => boolean;
  html: (rows: string[]) => string;
}

export interface FillState {
  openFile: (a0: File) => void;
  fromHtml: (a0: any, a1: boolean) => unknown;
  putTable: (a0: any) => void;
  fitAll: () => void;
}

export interface SPELLBox {
  check: (text: string, done: (a0: number[][]) => any) => any;
  menu: (rect: string, m: { w: number }, rep: (x: string) => void, again: () => void) => void;
}

export interface AppApiSPELL {
  can: boolean;
  at: (e: any) => void;
  set: (told: any) => void;
  refresh: () => void;
  hit: (x: number, y: number) => any[] | null;
  box: SPELLBox;
}

export interface AppApiTour {
  now: () => string;
  split: (v: boolean) => void;
  beside: (id: any) => void;
  tidy: () => void;
  example: () => string;
  end: (S: { made: number; note: string }) => void;
}

export interface MountOptions {
  state?: ((a0: any) => void);
  pic?: ((a0: any, a1?: any) => any);
  only?: ((id: string | undefined) => boolean);
  from?: WorkspaceFrom;
  place?: () => string;
  none?: string;
  closed?: (() => void);
  go?: ((a0: number) => void);
}

export interface HitArg {
  me?: number | boolean;
  fire?: number;
  impact?: number;
  shots?: number[];
  hits?: string[];
  whine?: number[];
  clash?: number;
  falls?: number[];
  show?: number;
  knees?: number;
  thud?: number;
  blow?: number;
  spin?: number;
}

export interface EachValues {
  sh: string;
  r2: number;
  r1: any;
  c1: any;
  c2: number;
  a: { sh: any; r2: number; r1: any; c1: any; c2: number; a: unknown[][] }[][];
}

export interface MakeList {
  px: number;
  z: number;
  sx: number;
  sy: number;
  rgb: Iterable<number>;
  seed: number;
  turn: string;
  moons: string[];
  cv: HTMLCanvasElement;
}

export interface AttachOptions {
  ed: (() => any) | (() => HTMLElement);
  paper: HTMLElement;
  toast: any;
  onLang: () => void;
  onDelete?: (pre: any) => void;
  readOnly?: boolean;
}

export interface SaveItem {
  v: number;
  tpl: string;
  dark: boolean;
  t: number;
  pages: (SlidePage & { back: SlideBack | null | undefined; doc: CanvasDoc })[];
  pics: Record<string, string>;
}

export interface HubDeckApiView {
  tpl: string;
  dark: boolean;
  list: () => any;
  look: (t: string, d: boolean) => Promise<any[]>;
  move: (a: number, z: any) => void;
}

export interface BuildCard {
  el: HTMLDivElement;
  body: HTMLElement;
  title: string | number | boolean;
  place: () => void;
  close: () => void;
}

export interface HubDueApiAll {
  tasks: { id: string; note: string; due: any; text: string }[];
  now: { id: string; note: string; due: any; text: any }[];
  cards: number;
}

export interface PutRow {
  id: string;
  name: any;
  type: any;
  size: number | undefined;
  folder: string;
  created: number;
  updated: number;
  att: boolean;
  trashed: number;
}

export interface HubFilesApiPut {
  id: string;
  name: any;
  type: string;
  size: number;
  folder: string;
  created: number;
  updated: number;
  att: boolean;
  trashed: number;
}

export interface OpenOptions {
  name: string;
  plain?: boolean;
  closed?: () => void;
  rows?: (v: string) => (number | LL)[] | { icon: string; name: string; side: string; go: () => void }[];
  /** In place of rows, when they come bit by bit. more: there is more to come. fresh: something else was typed. */
  find?: (v: string, show: (rows: FindRow[], say: { count: string; note: string }, more?: boolean, x?: { read?: boolean; swap?: [string, string] }) => void, fresh: boolean) => void;
  /** The bar has closed, whatever it was for. */
  stop?: () => void;
  only?: (id: string) => boolean;
  /** For the AI: where the words come from, and what is open now. */
  from?: WorkspaceFrom;
  place?: () => string;
  go?: (s: { at: string; id: string }) => void;
}

export interface EditOptions {
  tex: string;
  block: boolean;
  alone?: boolean;
  onCancel?: () => void;
  onDelete?: (() => void);
  onDone: (tex: string, block: boolean) => void;
  onSmart?: (v: string) => void;
  target?: HTMLElement;
}

export interface FromPageOptions {
  title: string;
  W?: any;
  H?: number;
  top?: number;
  bottom?: number;
  pw?: number;
  bg?: string;
  onStep?: (i: number, n: number) => void;
  side?: number;
  marks?: (i: number, n: number) => { s: string; at: "l" | "c" | "r"; top: boolean }[];
  over?: (i: number, n: number) => string;
  under?: (i: number) => string;
}

export interface OpenArgs {
  title: () => string;
  undo: (n: string) => void;
  toast: (msg: string, action: string, fn: () => void) => void;
  cmd: (c: string) => void;
  photo: (f: Blob, read: any, n: string) => boolean;
  show: (n: string) => void;
  text: (t: string, n: string) => boolean;
}

export interface StartOptions {
  title: string;
  by: string;
  date: string;
  root: Node;
  pr: { };
  savePr: (q: any) => void;
  notes: { };
  save: (pn: {}) => void;
  langOf: (pre: Node) => any;
  onEnd: () => void;
  deck?: SlideDeck;
  better?: Node | null;
  own?: boolean;
  enhance?: (sig: AbortSignal) => Promise<Node>;
  edit?: (slides: number | undefined, look?: any, tidy?: any) => void;
}

export interface PlayOptions {
  title: string;
  pages: { key: string | undefined; title: any; paint: any }[];
  at: any;
  notes: { };
  save: (pn: {}) => void;
  onEnd: () => void;
}

export interface HubResizeOptions {
  on: () => any;
  min: number[];
  change: (a0: SheetSpot) => void;
  done: () => void;
}

export interface StartOptions3 {
  at: string;
  ed: () => Node;
  cells: { now: () => any; go: (q: any) => void };
  toast: any;
  btn: HTMLElement;
  signin: () => void;
}

export interface KeyBendEl {
  textContent: string;
  closest: (a0: string) => any;
  _bend: () => void;
  hasAttribute: (a0: string) => any;
  contains: (a0: HTMLElement) => any;
  querySelectorAll: (a0: string) => any ;
  childNodes?: any;
  replaceChild?: (a0?: DocumentFragment, a1?: ChildNode) => void;
}

export interface AskMatch {
  t: string;
  blob?: any;
  file?: FileMeta | File;
  what?: string;
  block?: boolean;
  quiz?: LessonQuestion[] | undefined;
  title?: string;
  chapter?: string;
  name?: string;
  id?: number;
}

export interface TellMatch {
  t: string;
  tool?: string;
  ink?: string;
  hl?: string;
  size?: number;
  style?: string;
  off?: boolean;
  undo?: boolean;
  redo?: boolean;
  list?: boolean;
  lesson?: Lesson;
  what?: string;
  y?: number;
  past?: any[];
  at?: string;
  text?: string;
  blob?: Blob;
  name?: string;
  busy?: boolean;
  html?: string;
  kind?: string;
  title?: string;
  dark?: boolean;
  k?: string;
  v?: { page: string; name: string; text: string; sel: string } | string;
  where?: string;
  msg?: string;
  n?: number;
  trouble?: Record<string, string>;
  id?: string;
  on?: boolean;
}

export interface OpenOptions3 {
  page: string | undefined;
  lesson: Record<string, any>;
  space?: string;
  pic: (a0: string) => any;
  on?: OOn;
  own?: boolean;
  edit?: boolean;
  at?: any;
  y?: number;
  past?: string[];
  again?: () => void;
  file?: ((f: string | number | boolean) => string);
}

export interface SendMatch {
  t?: string;
  what?: { k: string; v?: { text: string; busy: boolean } };
  re?: any;
  v?: any;
  err?: string;
  theme?: string;
  look?: string;
  caps?: string;
  see?: boolean;
  id?: number | undefined;
}

export interface LessonHostApiOpen {
  frame: HTMLIFrameElement;
  y: () => number;
  go: (id: number | undefined) => void;
  do: (w: { k: string }) => void;
  send: (m: SendMatch, move?: any) => void;
  want: () => Promise<unknown>;
  close: () => void;
}

export interface PostA {
  step: string;
  count?: number;
  text?: string;
  wish?: string;
  pages?: number;
  outline?: PlanState;
  i?: number;
  block?: boolean;
  title?: string;
  chapter?: string;
  what?: string;
}

export interface A1Intro2 {
  type: string;
  title: string;
  blocks: { type: string; items: string[] }[];
  look?: undefined;
  text?: undefined;
}

export interface AddA {
  format: string;
  v: number;
  title: string;
  course: string;
  label: string;
  intro: ({ type: string; look: string; text: string; title?: undefined; blocks?: undefined } | A1Intro2)[];
  chapters: never[];
  quiz: {};
}

export interface OpenItem {
  el: (a0: string, a1?: string, a2?: string) => any;
  ic: (a0: string) => any;
  post: (a0: PostA, a1: AbortSignal) => any;
  add: (a0: any, a1: (id: any) => Promise<Lesson | AddA>) => any;
  store: { addPic: (a0: any, a1: any) => any; nameOf: (a0: any) => any };
  toast: (a0: string) => void;
}

export interface OptSpell {
  check: (a0: any, a1: (ms: any) => void) => void;
  menu: (a0: any, a1: any, a2: (rep: any) => void, a3: () => void) => void;
}

export interface MountOpt {
  readOnly?: boolean;
  embedded?: boolean;
  preview?: boolean;
  page?: { w: number; h: number };
  spell?: OptSpell;
  title?: string;
  onTitle?: (a0: any) => void;
  onChange?: (a0: any) => void;
  ai?: (ask: any, now: string, signal: any) => any;
  askAi?: any;
  onPick?: any;
  toast?: any;
  onDeck?: (a0: any, a1: any) => void;
  onFull?: () => void;
  onGrid?: (a0: any) => void;
}

export interface NoteCanvasApiMount {
  doc: () => CanvasDoc;
  view: () => { x: number; y: number; z: number };
  load: (d: CanvasDoc) => void;
  warm: (d: CanvasDoc) => Promise<any>;
  paint: (d: { items: CanvasItem[] }, w: number) => HTMLCanvasElement;
  put: (list: { id: any }[], first: any) => void;
  redraw: () => void;
  fit: (list?: any) => void;
  focus: () => void;
  exportPng: (kind: string, picked: boolean) => void | Promise<void>;
  size: (it: CanvasItem) => { w: number; h: number; pad: number; lines: string[] };
  preview: (on: any) => void;
  ratio: () => number;
  respell: () => void;
  busy: () => boolean;
  setTitle: (t: any) => void;
  destroy: () => void;
}

export interface MountOptions3 {
  ed: HTMLElement;
  toast: (msg: string, action?: string, fn?: () => void) => void;
  on: () => { sp: boolean; gr: boolean; deep?: boolean };
  native: () => boolean;
  id: () => string;
  replace: (r: any, x: any) => void;
  menu: (rect: any, items: string[]) => void;
  ai?: () => void;
}

export interface MountBox {
  check: (text: string, done: (a0: any[]) => any) => any;
  menu: (rect: any, m: { w: any }, rep: (x: string | ((substring: string, ...args: any[]) => string)) => void, again: () => void) => void;
}

export interface NoteSpellApiMount {
  can: boolean;
  at: (e: HTMLElement) => void;
  set: (told: any) => void;
  refresh: () => void;
  hit: (x: number, y: number) => any[] | null;
  box: MountBox;
}

export interface AttachArgs {
  paper: HTMLElement;
  locked: () => any;
  change: (a0: () => void) => void;
  ed: () => any;
  cell: () => any;
  bare: (a0: HTMLElement) => void;
  esc: (a0: string) => any;
  toast: (a0: string) => void;
  asSheet: (a0: string) => void;
  caret: (a0: HTMLElement, a1: boolean) => void;
  pop: (a0: HTMLElement, a1: HTMLDivElement, a2: any) => void;
  menu: (a0: HTMLElement, a1: (string | (string | (() => void))[] | null)[], a2?: any) => void;
  bar: (a0: HTMLTableElement, a1: HTMLDivElement, a2: any) => any;
  scroller: HTMLElement;
  hush: () => void;
  before: () => any;
  done: (a0: any) => void;
  closeBar: () => void;
}

export interface NoteTableApiAttach {
  menu: (c: HTMLElement) => (string | (string | (() => void))[] | null)[];
  refresh: () => void;
  clear: () => void;
  picked: () => boolean;
  cells: () => HTMLElement[];
  rowsOf: (text: any) => any[][] | null;
  at: (c: HTMLElement) => void;
  leave: () => void;
  fill: (rows: string[][]) => boolean;
  html: (rows: string[]) => string;
}

export interface NoteTableApiOps {
  addRow: (t: HTMLTableElement, at: number) => HTMLTableRowElement;
  addCol: (t: HTMLTableElement, at: number) => void;
  delRow: (t: HTMLTableElement, r: number) => void;
  delCol: (t: HTMLTableElement, c: number) => void;
  moveRow: (t: HTMLTableElement, from: number, to: number) => boolean;
  moveCol: (t: HTMLTableElement, from: number, to: number) => boolean;
}

export interface FromQuery {
  why: any;
  t: any;
  q: string;
  o: any[];
  a: any[];
  s: any[][];
  blanks: { opts: any[]; a: any; num: any; ans: any }[];
  text: string;
  pairs: any[][];
  extra: any;
  buckets: any[];
  items: any[][];
}

export interface QuickQuery {
  why: any;
  t: any;
  q: string;
  o: any[];
  a: number[];
  s: any[][];
  blanks: { opts: any[]; a: number; num: number; ans: any }[];
  text: string;
  pairs: string[][];
  extra: any;
  buckets: string[];
  items: number[][];
}

export interface Look {
  f: string;
  s: number;
  h: number;
  w: number;
  t: string;
  ls?: number;
  full?: boolean;
  a?: string;
  z?: number;
}

export interface StartOptions4 {
  id: string | undefined;
  ed: HTMLElement;
  title: HTMLElement;
  note: () => Note;
  set: (x: { html?: any; title?: any; rev?: any; updated?: any; files?: any; boards?: any }) => void;
  show: (n: Note) => void;
  whole: () => string;
  dress: (blocks: HTMLElement[]) => void;
  toast: (t: string, stay?: boolean) => { set: (x: string) => void; done: (x?: string) => void };
  svg: (k: string) => string;
  esc: (s: unknown) => string;
  fetchNote: () => Promise<Response>;
  close: () => void;
  url: (f: string | number | boolean) => string;
  look: () => Look;
  setLook: (k: string, v: number | string | boolean) => void;
  name: HTMLElement;
}

export interface DeckItem {
  getAttribute: (a0: string) => any;
  insertBefore: (a0: HTMLDivElement, a1: any) => void;
  firstChild: any;
  _full: (a0: boolean) => void;
  classList: HTMLElement;
  nextElementSibling: any;
  remove: () => void;
  addEventListener: (a0: string, a1: (e: any) => void) => void;
}

export interface ShareEditApiStart {
  take: (n: { rev: any; html: string; title: string; boards: any }) => void;
  pull: () => void;
  deck: (x: DeckItem) => void;
  extra: (p: HTMLElement) => void;
  touch: () => void;
  draw: (id: string, doc: any) => void;
  who: (l: Folder[]) => void;
}

export interface StartOptions5 {
  id: string | undefined;
  ed: HTMLElement;
  toast: (t: string, stay?: boolean) => { set: (x: string) => void; done: (x?: string) => void };
  clip: (t: string, ok: string) => void;
  pop: any;
  close: () => void;
  look: () => Look;
  setLook: (k: string, v: number | string | boolean) => void;
  openLook: (b: HTMLElement, parts: string, done?: () => void) => void;
  strip: () => { s: string; at: (number | Node)[][] };
  span: any;
  after: () => void;
}

export interface ShareToolsApiNote {
  title: string;
  by: string;
  date: string;
  root: Node;
  pr: {};
  savePr: (q: any) => void;
  notes: {};
  save: () => void;
  langOf: (pre: { hubTab?: any; getAttribute?: () => string; textContent?: string } | Node) => any;
  onEnd: () => void;
}

export interface ShowCard {
  id: string | undefined;
  toast: (t: string, stay?: boolean) => { set: (x: string) => void; done: (x?: string) => void };
  fetchNote: () => Promise<Response>;
  slot: HTMLElement;
  name: (t: any) => void;
}

export interface SheetApiLook {
  f: any;
  w: any;
  h: any;
  dark: any;
  bg: string;
  ink: string | number | boolean;
  muted: string | number | boolean;
  font: string | number | null | undefined;
}

export interface Sheets {
  n: string;
  cells: any[][];
  rows: any;
  cols: number;
  widths: any[];
  heights: any[];
  mg: any[];
  dv: any[];
  cf: any[];
}

export interface BudgetMake {
  n: string;
  fr: number;
  w: number[];
  rows: any[][][];
  more: [string, { dv?: { t: string; o: { v: string; c: string }[] }; nf?: string }][];
  cf: { op: string; a: string; r: string; s: object }[];
  chart: { kind: string; r: string; t: string; px: number; py: number; w: number; h: number };
}

export interface GradesMake {
  n: string;
  fr: number;
  w: number[];
  rows: any[][][];
  cf: { op: string; r: string; cs: string[] }[];
  chart: { kind: string; r: string; t: string; px: number; py: number; w: number; h: number };
}

export interface StartersWeek {
  n: string;
  i: string;
  make: { n: string; fr: number; fc: number; w: number[]; rows: any[][][]; rh: number }[];
}

export interface StudyMake {
  n: string;
  fr: number;
  w: number[];
  rows: any[][][];
  more: [string, { nf: string }][];
  chart: { kind: string; r: string; t: string; px: number; py: number; w: number; h: number };
}

export interface SplitMake {
  n: string;
  fr: number;
  w: number[];
  rows: (string | any[] | null)[][];
  more: [string, { nf: string }][];
  cf: { op: string; a: string; r: string; s: object }[];
}

export interface HereMake {
  n: string;
  fr: number;
  fc: number;
  w: number[];
  rows: [string, { b: number; f: string; c: string }][][];
  cf: { op: string; a: string; r: string; s: object }[];
}

export interface CardsMake {
  n: string;
  fr: number;
  w: number[];
  rows: (string[] | any[][])[];
  more: [string, { w: number; va: string }][];
}

export interface SheetApiStarters {
  budget: { n: string; i: string; make: BudgetMake[] };
  grades: { n: string; i: string; make: GradesMake[] };
  week: StartersWeek;
  study: { n: string; i: string; make: StudyMake[] };
  split: { n: string; i: string; make: SplitMake[] };
  here: { n: string; i: string; make: HereMake[] };
  cards: { n: string; i: string; make: CardsMake[] };
}

export interface SheetApiOptions {
  ai?: (a0: { html: string; ask: string; past: string }, a1: (x: any) => void, a2: AbortSignal) => any;
  named?: (a0: string) => void;
  calc?: () => void;
  talk?: () => void;
  notes?: () => any ;
  photo?: (a0?: File) => any;
  study?: (a0?: string) => void;
}

export interface StyleA {
  dv?: NState | null;
  nf?: string | null;
  ff?: string | null;
  fs?: number | null;
  c?: any;
  f?: any;
  a?: string | null;
  va?: string;
  ind?: number | null;
  w?: number | null;
  l?: string | null;
}

export interface ReadKit {
  range: (a0: any, a1: string) => any;
  used: (a0: any) => any;
  hidden: (a0: any, a1: any) => any;
  value: (a0: any, a1: any, a2: any) => any;
  nfAt: (a0: any, a1: FormulaNode | undefined, a2: any) => any;
  shown: (a0: any, a1: any, a2: any) => any;
}

export interface SheetChartApiDraw {
  svg: string;
  hits: ({ arc?: number[]; n: string; L: FormulaNode[]; p?: number[] } | { n: any; L: FormulaNode[]; at: number } & { b: number[] })[];
  kind: any;
}

export interface SheetCoreApiEntry {
  DIV: Err;
  NA: Err;
  NAME: Err;
  NULL: Err;
  NUM: Err;
  REF: Err;
  VALUE: Err;
  SPILL: Err;
  LOOP: Err;
  SLOW: Err;
  CALC: Err;
}

export interface SheetCoreApiWHY {
  "#DIV/0!": string;
  "#N/A": string;
  "#NAME?": string;
  "#NUM!": string;
  "#REF!": string;
  "#VALUE!": string;
  "#SPILL!": string;
  "#LOOP!": string;
  "#TIMEOUT!": string;
  "#CALC!": string;
  "#NULL!": string;
}

export interface SheetCoreApiFresh {
  k: string;
  f: { n: string; pos: number; rows: number; cols: number; x: number };
  s: Record<string, number>;
}

export interface MountOptions4 {
  book: any;
  title: string;
  onTitle?: (v: string) => void;
  onHtml?: (h: any) => void;
  at: (p: any) => void;
  named?: (t: any) => void;
  go?: (k: string) => void;
  notes?: () => { id: string; n: string }[];
  ai?: (b: { html: any; ask: any; past: any }, onText: ((a0: any) => void) | undefined, signal: any) => Promise<string>;
  photo?: (f: Blob) => Promise<string>;
  study?: (h: () => string) => void;
  calc?: () => void;
  talk: (() => void);
  gone?: () => void;
}

export interface SheetPageApiMount {
  S: SState;
  focus: () => void;
  name: (t: any) => void;
  who: (L: any) => void;
  put: (t: any) => void;
  html: () => any;
  files: (f: any) => void;
  flush: () => void;
  destroy: () => void;
}

export interface OpenApi {
  ask: (text: any, bad?: any) => Promise<string>;
  stop: () => void;
  save: () => void;
  gone: (x: HTMLElement) => void;
  after: () => void;
  keys: (x: HTMLElement, cl?: () => void) => void;
}

export interface StudyHubNotesApiTour {
  now: () => string;
  split: (v: boolean) => void;
  beside: (id: any) => void;
  tidy: () => void;
  example: () => string;
  end: (S: { made: any; note: any }) => void;
}

export interface StudyHubSyncApiHook {
  before: (keys: Uint8Array) => void;
  after: (keys: Uint8Array[]) => Uint8Array[];
}

export interface MountOptions5 {
  board: BState;
  title: string;
  view?: string;
  keep?: boolean;
  task?: string | undefined;
  onTitle?: (v: any) => void;
  onHtml?: ((h: any) => void);
  invite?: () => void;
  signIn?: () => void;
  link?: (t: string) => string;
  gone?: () => void;
}

export interface TaskPageApiMount {
  root: HTMLDivElement;
  show: (id: string) => void;
  name: (t: Task) => void;
  focus: () => void;
  open: () => string;
  /** What a right-click there offers, or null. */
  menu: (at: HTMLElement) => any[] | null;
  draw: () => void;
  destroy: () => void;
}

export {};
declare global {
  /* what only some browsers have */
  interface HomeFindApi {
    make: (o: HomeFindOptions) => {
      find: WorkspaceIndex["find"];
      from: WorkspaceFrom;
      stop: () => void;
      clear: () => void;
      changed: () => void;
      ready: () => void;
      place: PdfFindOptions["place"];
      ok: (id: string, kind: WorkspaceKind) => boolean;
      lost: () => number;
    };
  }
  var HomeFind: HomeFindApi;
  interface WorkspaceSearchApi {
    fold: (s: unknown) => string;
    places: (s: string) => { t: string; from: number[]; to: number[] };
    ask: (v: string) => WorkspaceQuery;
    /** What to mark in a text, from and to, in the text as it was written. */
    marks: (s: string, q: WorkspaceQuery) => [number, number][];
    /** before: how much may stand in front of the first thing marked. */
    excerpt: (s: string, q: WorkspaceQuery, max?: number, before?: number) => { t: string; m: [number, number][] };
    /** An excerpt that was made already, with less in front of the first words that are marked. */
    near: (s: string, marks: [number, number][], before: number) => { t: string; m: [number, number][] };
    sum: (s: string) => string;
    make: (src: WorkspaceSource) => WorkspaceIndex;
    /** Two lists of what was found as one, in order. */
    merge: (a: WorkspaceHit[], b: WorkspaceHit[]) => WorkspaceHit[];
    some: (hits: WorkspaceHit[], open: Record<string, number>, keep?: (h: WorkspaceHit) => boolean) => (WorkspaceHit | WorkspaceMore)[];
    what: (h: Pick<WorkspaceHit, "kind" | "inside" | "quote" | "passage">) => string;
    say: (r: Pick<WorkspaceFound, "hits" | "cover"> & { done?: boolean; read?: boolean; pdf?: WorkspaceFound["pdf"] }, first?: boolean) => { count: string; note: string };
    paint: (e: Element, t: string, m: [number, number][]) => void;
    href: (h: Pick<WorkspaceHit, "id" | "kind" | "at" | "project" | "passage">) => string;
    spot: (hash: string) => (WorkspaceSpot & { folder?: string }) | null;
    /** A passage in a PDF, from the address that href() made of it. */
    passage: (hash: string) => WorkspacePlace | null;
  }
  var WorkspaceSearch: WorkspaceSearchApi;
  interface WorkspaceReadApi {
    blocks: (root: Element) => TextBlock[];
    find: (root: Element, at: WorkspaceSpot) => TextBlock | null;
    canvas: (d: CanvasDoc, board: string) => WorkspacePart[];
    deck: (J: unknown) => WorkspaceText;
    tasks: (recs: unknown) => WorkspaceText;
    sheet: (recs: unknown) => WorkspaceText;
    lesson: (html: string) => WorkspaceText;
    read: (n: Note, from: WorkspaceFrom) => WorkspaceText | Promise<WorkspaceText>;
    tags: (n: Pick<Note, "kind" | "updated">, now?: number) => string;
    doc: (n: Note, from: WorkspaceFrom, at: { project: string; where: string; names: string }) => WorkspaceDoc;
  }
  var WorkspaceRead: WorkspaceReadApi;
  interface Window {
    webkitAudioContext?: typeof AudioContext;
    /** The old way to read what was pasted. */
    clipboardData?: DataTransfer;
    /** Set by a test: called in place of the print window. */
    __noPrint?: (w: Window) => void;
    define?: { amd?: unknown };
    /** The code editor, once its loader has run. */
    monaco?: any;
  }
  interface Navigator {
    connection?: { saveData?: boolean; effectiveType?: string };
    keyboard?: { getLayoutMap?(): Promise<Map<string, string>> };
    /** An iPhone's own word for: opened from the home screen. */
    standalone?: boolean;
    userAgentData?: { getHighEntropyValues?(hints: string[]): Promise<{ architecture?: string }> };
  }

  interface AdminChartsApi {
    days: (host: HTMLElement, o: DaysOptions) => void;
    bars: any;
    full: (n: number | string | undefined) => string;
  }
  var AdminCharts: AdminChartsApi;
  interface AdminStateApi {
    view: any;
    skel: AdminStateApiSkel;
    bar: (w: string | number, h: number, c?: string) => HTMLSpanElement;
  }
  var AdminState: AdminStateApi;
  interface AnnToolsApi {
    HL: { id: string; v: string; n: string }[];
    INK: { id: string; v: string; n: string }[];
    SIZES: { n: string; w: number; fs: number }[];
    STYLES: { id: string; n: string }[];
    TOOLS: { id: string; n: string; d: string; k: string }[];
    ICON: Record<string, string>;
  }
  var AnnTools: AnnToolsApi;
  interface AppApi {
    aiEnd: (m: AiMessage, ctrl: AbortController | null, e?: { name: string; message: string }) => void;
    aiStop: () => void;
    aiFetch: (m: AiMessage, ctrl: { signal: AbortSignal } | AbortController | null, url: string, body: AiFetchBody | BodyState) => Promise<any>;
    aiMsg: (last: AiMsgLast, extra?: { rec?: any; photo?: unknown; thumb?: unknown }) => AppApiAiMsg;
    aiRun: (action: string, opt?: AiAsk) => void;
    forAi: (html: string, m: AiMessage) => string;
    fromAi: (html: string, m: AiMessage) => string;
    leftOut: (m: AiMessage, html: string) => string;
    repaintMsg: (m: AiMessage) => void;
    sugClose: () => void;
    sugOpen: (m: AiMessage) => void;
    sugPaint: (jump?: boolean) => unknown;
    SUG: AppApiSUG | null;
    boardsDirty: boolean;
    lastSpot: Range | null;
    aiRange: Range | null;
    lastLang: string;
    isDark: () => boolean;
    aiResult: any;
    bigMap: (id: string) => void;
    mapOf: (m: AiMessage) => any;
    photoMenu: any;
    readPhoto: (file: Blob) => void;
    recordVoice: () => void;
    aiChatMenu: (cm: HTMLElement) => void;
    aiMenu: () => (string | (() => void))[][];
    answerInto: (o: HTMLElement, m: AiMessage, html?: string) => void;
    applyAiView: () => void;
    archiveChat: () => void;
    boardAi: (v: boolean, keep?: boolean) => void;
    boxAsk: (T: LessonBlock) => void;
    boxPick: (T: AiBox) => void;
    buildAi: () => void;
    dgSrc: (m: AiMessage) => string;
    isL: (L: AiAsk) => boolean;
    lessonPaint: (m: AiMessage) => void;
    lessonRun: (o: { ask?: string; label?: string; map?: boolean; sel?: any; tool?: string[] } | AiAsk | undefined) => void;
    msgHtml: (m: AiMessage) => string;
    msgOf: (id: string) => AiMessage | null;
    newChat: () => void;
    openAi: () => void;
    overBoard: () => boolean;
    paintMsgOut: (m: AiMessage) => void;
    paintScope: () => void;
    renderChat: () => void;
    aiEl: any;
    AI: AppApiAI;
    REWRITES: any;
    aiBox: LessonBlock | AiBox | null;
    saveUSoon: () => void;
    paintCards: () => void;
    studyCards: (notes: Note[] | AiBox[]) => void;
    insertCards: () => void;
    askCite: () => void;
    citeClick: (a: HTMLElement) => boolean;
    citeFix: (root: HTMLElement, style?: string) => void;
    citeHtml: (s: import("@/view-models/cites.ts").CiteSource) => string;
    citeLater: () => void;
    findSource: (t: string) => Promise<import("@/view-models/cites.ts").CiteSource>;
    paintCites: () => void;
    sourceOf: (a: Element) => import("@/view-models/cites.ts").CiteSource | null;
    pageOf: (url: string) => Promise<any>;
    fileLink: (a: Element) => { id: string; m: import("@/view-models/cites.ts").QuoteMark | null } | null;
    goFile: (x: { id: string; m: import("@/view-models/cites.ts").QuoteMark | null }) => void;
    quoteNote: (id: string) => Note | null;
    quotesOf: (f: import("@/models/file.ts").FileMeta) => import("@/view-models/cites.ts").QuoteHost;
    quoteView: (id: string, v: import("@/view-models/cites.ts").PdfView | null) => void;
    askClip: (at: HTMLElement, url?: string) => void;
    clipPage: (url: string, folder?: string) => Promise<void>;
    readPage: (url: string) => Promise<{ title: string; text: number; body: string; html: string }>;
    copyPage: (url: string) => Promise<{ url: string; html: string; busy: boolean } | null>;
    readFail: (e: any) => void;
    webDrag: (e: DragEvent) => boolean;
    webOf: (d: DataTransfer) => { html: string; text: string; link: string };
    dropNew: (d: DataTransfer, folder: string) => unknown;
    talkRoom: () => void;
    talkSaid: (m: FileMeta) => void;
    newMenu: (at: HTMLElement, folder?: string | null | undefined) => void;
    noteMenuItems: (id: string, at?: HTMLElement) => (string | number | (string | (() => void))[] | null)[];
    otherProjects: (but: string) => [string, any][];
    showKeys: () => void;
    toggleFocus: () => void;
    ago: (t: number) => string;
    busy: any;
    debounce: <A extends unknown[]>(fn: (...a: A) => void, ms: number) => (...a: A) => void;
    download: (name: string, text: BlobPart, type?: string) => void;
    el: <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string | null | false, html?: string | number | null) => HTMLElementTagNameMap[K];
    esc: (s: unknown) => string;
    forever: (msg: string, undo: () => void, really: () => void) => void;
    fullDate: (t: number) => string;
    hideTip: () => void;
    ic: (n: string, extra?: string) => string;
    jget: <T>(k: string, d: T) => T;
    jset: (k: string, v: unknown) => boolean;
    plural: (n: number, w: string) => string;
    slug: (s: string) => string;
    toast: (msg: string, action?: string, fn?: () => void) => void;
    uid: () => string;
    $: <E extends Element = HTMLElement>(s: string, r?: ParentNode | null) => E;
    $$: <E extends Element = HTMLElement>(s: string, r?: ParentNode | null) => E[];
    LS: Storage;
    app: any;
    paper: any;
    scroller: HTMLElement;
    titleEl: any;
    ed: any;
    PFX: any;
    HPFX: any;
    DPFX: any;
    UIK: string;
    FK: string;
    HOMEK: string;
    MAC: boolean;
    MOD: string;
    I: any;
    FROM: string;
    safeUrl: (u: string, img?: boolean) => boolean;
    clean: (html: string, own?: boolean) => string;
    textOf: (html: string) => string;
    paintDue: () => void;
    pickDue: (li?: HTMLElement | null) => void;
    dueAt: (li: HTMLElement, e: MouseEvent) => boolean;
    askDiagram: (ask: boolean, now: string, signal: AbortSignal) => Promise<string>;
    askYt: () => void;
    clearFormat: () => void;
    ownMarks: (html: string) => string;
    webPic: (u: string, at?: Range | null) => void;
    closestIn: (sel_: string, n: Node) => HTMLElement | null;
    colorSel: (prop: string, val: string) => void;
    colsNow: () => number;
    curBlock: () => HTMLElement | null;
    editDiagram: (x: HTMLElement) => void;
    editMath: (m: HTMLElement, keys?: boolean) => void;
    editSmart: (m: HTMLElement) => void;
    exec: (c: string, v?: string) => void;
    inlineCode: () => void;
    insertBlockHTML: (h: string) => void;
    insertCallout: (kind: string) => void;
    insertDiagram: (kind: string) => void;
    insertHTML: (h: string) => void;
    insertMath: () => void;
    insertSmart: (src?: string | undefined) => void;
    insertTable: (rows: number, cols: number) => void;
    insertYt: (v: { id: string; t?: string | number }) => void;
    nodeEl: (n: Node | null) => Node | null;
    placeCaret: (node: HTMLElement | null, atStart: boolean) => void;
    rangeIn: () => Range | null;
    sel: () => Selection | null;
    setBlock: (tag: string) => void;
    setCols: (n: number) => void;
    sizeNow: () => number;
    sizeTyped: () => void;
    stay: (fn: () => void, list?: HTMLCollection | HTMLElement[]) => void;
    textSize: (v: number, stay?: boolean | undefined) => void;
    toggleChecklist: () => void;
    turn: (kind: string, one?: boolean) => void;
    topBlock: (n: Node | null) => Node | null;
    TEXT_COLORS: string[][];
    HL_COLORS: string[][];
    lastHl: string;
    nextFs: number;
    attachFiles: any;
    embedFile: (id: string) => void;
    hydrate: (el: HTMLElement) => void;
    hydrateEmbeds: () => void;
    insertBoard: () => void;
    reveal: (k: string, id: string | null) => void;
    revealFile: (id: string | null) => void;
    sizeBoard: (el: HTMLElement) => void;
    teardownEmbeds: () => void;
    toggleFull: (el: HTMLElement) => void;
    unhydrate: (el: HTMLElement) => void;
    watchEmbeds: () => void;
    BOARD_H: number;
    exportAs: (kind: string) => void;
    printNote: () => void;
    showParts: () => void;
    addFiles: (list: FileList, folder: string) => void;
    bytes: (n: number) => string;
    closeViewer: () => void;
    createFile: (name: string, parent: string) => void;
    downloadFile: (id: string) => void;
    extOf: (name: string) => string;
    fileDel: (id: string) => Promise<unknown>;
    fileGet: any;
    fileIcon: (k: string, cls?: string) => string;
    fileKind: (name: string, type: string) => string;
    fileMeta: (m: Note | FileMeta) => Promise<void>;
    loadFiles: () => Promise<void>;
    /** has: the file with what is in it, when it was just read. Then it isn't read, or fetched, once more. */
    openFile: (id: string, has?: LocalFile) => void;
    pickFiles: (folder: string | null | undefined) => void;
    purgeFile: (id: string, btn: HTMLElement) => void;
    renderFile: (host: HTMLElement, m: FileMeta, compact: boolean, got?: (h: any) => void, has?: LocalFile) => () => void;
    renderBlob: (host: HTMLElement, blob: Blob, name: string) => () => void;
    saveBlob: (f: Blob, extra?: Partial<FileMeta>) => Promise<Record<string, any>>;
    trashFile: (id: string) => void;
    FILES: any;
    KIND_NAME: any;
    MAX_FILE: number;
    fileTools: (id: string) => void;
    cur: any;
    closeFind: () => void;
    openFind: (replace?: boolean) => void;
    replaceAt: (m: Range, rep: string) => void;
    change: (fn: () => void) => void;
    done: (was?: string) => void;
    inlineOf: (html: string) => string;
    showHistory: () => void;
    snapshot: (n: Note, force: boolean, label?: boolean) => void;
    wholeNote: (html: string) => void;
    DOM: { u: any[]; r: any[]; on: boolean; now: any; t: number; busy: boolean };
    typedStep: () => void;
    bringIn: (list: File[]) => Promise<void>;
    addImages: (files: HTMLElement[] | Blob[], range?: Range | null | undefined, done?: (src: unknown) => void) => boolean;
    cellOf: (n: Node) => HTMLElement | null;
    imgCropped: (im: { src: unknown }, u: HTMLElement, o: ImgCroppedOptions) => Promise<unknown>;
    imgDo: (fn: (im: HTMLElement, side: string) => void, im: HTMLElement | null, v: number | string) => void;
    imgWidth: (im: HTMLElement, pw: string | number | boolean) => void;
    liftImages: () => void;
    liftLists: () => void;
    moveCell: (cell: HTMLElement, back: boolean) => void;
    pickImg: (img: EventTarget | null) => void;
    shrink: (file: File) => Promise<unknown>;
    slashApply: () => void;
    slashCheck: () => void;
    slashClose: () => void;
    slashPaint: () => void;
    tableBar: (t: HTMLElement, box: any) => HTMLDivElement;
    tableTools: (cell: HTMLElement) => void;
    selImg: Node | null;
    dragImg: HTMLElement | null;
    barOff: () => void;
    pops: HTMLDivElement[];
    SLASH: any[][];
    slash: { node: Node; start: number; end: number; q: string; items: any[][]; i: number; head?: string } | null;
    slashOff: { node: Node; start: number } | null;
    toggleSide: () => void;
    dirty: boolean;
    layoutMine: boolean;
    PAIRS: OPENState;
    dropCode: (pre: { hubTab: any } | string | HTMLElement) => void;
    codeToText: (pre: HTMLElement) => void;
    offIn: (b: { hubTab: any } | string | Node, n: Node, o: number) => number;
    textIn: (b: { hubTab: any } | string | Node) => string;
    pointIn: (b: { hubTab: any } | string | Node, off: number) => (number | ParentNode | null)[] | ({ hubTab: any } | string | number | Node)[];
    selectIn: (b: { hubTab: any } | string | Node, x: number, y?: number) => void;
    noteLinks: (before: string, node: Node, off: number) => { start: number; q: string; items: (string | (() => void))[][] } | boolean | null;
    noteByTitle: (t: string) => Note;
    linkedNote: (a: HTMLElement) => string;
    goLink: (id: string | undefined, tab: boolean) => void;
    paintBacks: () => void;
    titleKept: (open?: Note) => void;
    linkHtml: (id: string, text: string) => string;
    agentFiles: () => void;
    arrived: (id: string, str: string | null) => void;
    deckArrived: () => void;
    liveRoom: () => void;
    sharedPics: () => void;
    space: () => void;
    SHARED: Record<string, any> | null;
    teachNote: () => void;
    turnNote: () => void;
    many: () => boolean;
    manyEnd: () => void;
    mdToHtml: (md: string, breaks: number | boolean) => any;
    toMd: (root: Node) => string;
    Dropdown: (o: DropdownOptions) => ApiState;
    closePops: (except?: HTMLDivElement | undefined) => void;
    isOpenFor: (anchor: { focus?: (() => void); getBoundingClientRect?: (() => any) } | HTMLElement | DOMRect) => boolean;
    linkPeek: (a: HTMLElement) => void;
    menuAt: (anchor: MenuAtAnchor | EventTarget | null, items: MenuItem[], opt?: { focus?: boolean; right?: boolean; cls?: string; keep?: any; above?: boolean }) => HTMLDivElement | null;
    openLink: (anchorRect?: any) => void;
    popAt: (anchor: MenuAtAnchor | DOMRect | EventTarget | null, node: HTMLDivElement, opt?: { right?: any; keep?: any; focus?: any; up?: boolean; above?: boolean; cls?: string } | undefined) => HTMLDivElement;
    rangeRect: (r: Range) => DOMRect;
    swatchMenu: any;
    tableMenu: (anchor: { getBoundingClientRect: () => any }) => void;
    toggleOff: (anchor: ToggleOffAnchor | DOMRect | EventTarget | null) => boolean;
    keepPages: (n: CanvasItem, d: SlideDeck) => void;
    noteSpot: () => Range;
    pagesOf: any;
    presentNote: () => void;
    noteSlides: (n: Note, sig?: AbortSignal) => Promise<void>;
    openCalc: () => void;
    bare: (c: HTMLElement) => string;
    beside: (id: string) => boolean;
    closeDeck: () => void;
    duplicate: () => Promise<void> | undefined;
    isCanvas: (n?: Note) => boolean;
    isDeck: (n?: Note) => boolean;
    isLesson: (n?: Note) => boolean;
    keepDeck: any;
    keepLesson: (id: string, x: Note) => void;
    lastIn: (sel: string) => void;
    leaveCurrent: () => void;
    makeNote: (id: string, x: { title: string; html: string }, o: { folder: string }) => Note;
    newNote: any;
    onEdit: () => void;
    openCanvas: () => void;
    openDeck: (fresh?: boolean | undefined, at?: number) => void;
    openNote: (id: string, fresh?: string | boolean, opt?: { task?: string; edit?: boolean; at?: string; slide?: number }) => void;
    /** Opens it at a place in it, or as it is when there is none. */
    openAt: (id: string, at: WorkspaceSpot | null) => void;
    /** Shows a folder in the list on the left. */
    openFolder: (id: string) => void;
    /** Opens a PDF at words that were found in it. null: the address was no good. all: it may be in another project. */
    openPassage: (id: string, p: WorkspacePlace | null, all?: boolean) => void;
    /** That PDF with what is in it, when those words may still be shown (pdf-find.ts). */
    passageFile: (id: string, v: number, all: boolean) => Promise<LocalFile | null>;
    /** What the viewer gets as highlights: those of the notes, and the words that were found. */
    passageQuotes: (m: FileMeta, v: number) => import("@/view-models/cites.ts").QuoteHost;
    passageView: (id: string, v: import("@/view-models/cites.ts").PdfView) => void;
    passageEnd: () => void;
    findHere: () => void;
    /** Something that can be found changed: an open search looks again. */
    findChanged: () => void;
    /** What can be seen in a note, as words, for the filters in Studio. Those of a spreadsheet and of slides are there once they were read: seenFor asks for that. */
    seenWords: (n: Note) => string;
    /** use() is called when more of the words of these notes are there, until the list is null. True: what is shown can stay for a moment, as some of them are read again. */
    seenFor: (use: () => void, list: Note[] | null) => boolean;
    seenBusy: () => boolean;
    openProject: (id: string) => void;
    paintStatus: () => void;
    pickNext: () => void;
    purgeNote: (id: string, btn: HTMLElement) => void;
    save: () => void;
    serialize: () => string;
    showBlank: () => void;
    trashNote: (id: string) => void;
    TPL: { id: string; g: string; n: string; d: string; icon: string; html: string; own?: number }[];
    keepTemplate: () => void;
    dropTemplates: (at: { focus: () => void }) => void;
    readTemplates: () => void;
    PANE: string;
    firstEdit: boolean;
    stage: (mode: string) => HTMLElement;
    isSheet: (n?: Note) => boolean;
    deckOf: (doc: CanvasDoc, name: string) => void;
    deckHere: () => void;
    isTasks: (n?: Note) => boolean;
    keepTasks: (id: string, h: string) => void;
    tasksGo: (id: string | null) => void;
    tasksOn: () => string;
    tasksMenu: (at: HTMLElement) => any[] | null;
    /** The page's own canvas, when a canvas is open. */
    canvasNow: () => any;
    /** Cut, Copy and Paste for a row of the list. */
    clipKeys: (k: string, id: string) => any;
    canPaste: () => boolean;
    pasteInto: (folder: string) => void;
    ownBoards: (html: string) => string;
    tasksName: (t: string) => void;
    wantLater: string;
    /** Where in it, when it has come. */
    spotAsked: WorkspaceSpot | null;
    noteGone: () => void;
    IMG: AppApiIMG | null;
    TBL: AppApiTBL | null;
    COL: { refresh: () => void; hide: () => void } | null;
    EQ: { menu: (m: HTMLElement) => any[][]; tab: (m: HTMLElement, back: boolean) => void; refresh: () => void } | null;
    LISTS: any;
    code: { refresh: () => void; clear: () => void };
    sideSoon: () => void;
    renderOutline: () => void;
    setPane: (which: string, v: boolean) => void;
    sideTab: (t: string) => void;
    syncTabs: () => void;
    togglePane: (which: string, v?: boolean) => void;
    outlineSoon: () => void;
    applyEdPrefs: () => void;
    buildType: () => void;
    paintCrumb: () => void;
    paintEmpty: () => void;
    paintFoot: () => void;
    paintMeta: () => void;
    fontOf: (v: string) => { v: string; l: string; g: string; css: string; stack: string; hint: string; };
    loadFont: any;
    paintFootSoon: () => void;
    paintSize: () => void;
    openPalette: () => void;
    aiResizer: () => void;
    applyWidths: () => void;
    clamp: (v: number, a: number, b: number) => number;
    holdNoSelect: () => void;
    loadShared: () => Promise<Record<string, any>>;
    shareNote: () => void;
    shareProject: (id: string) => void;
    shareParts: () => Promise<void>;
    spaceOf: (n: Note) => { id: any; edit: boolean };
    SHEDIT: Record<string, any>;
    SPACES: Record<string, { id: string; edit: boolean }>;
    shareSoon: () => void;
    closeSheet: () => void;
    sheetFlush: () => void;
    sheetName: (t: string) => void;
    sheetWho: (L: Folder[]) => void;
    sheetPut: (t: string) => void;
    sheetStudy: (ask?: boolean) => any;
    sheetAt: () => void;
    sheetTo: (to: WorkspaceSpot) => boolean | null;
    sheetTalk: { now: () => any; go: (q: any) => void };
    openSheet: (fresh?: boolean | undefined, a1?: { task?: string; edit?: boolean; at?: string; }) => void;
    asSheet: (name: string, folder: string, fill: (S: FillState) => void) => void;
    fileAsSheet: (id: string) => void;
    tableAsSheet: (h: number) => void;
    addRecent: (k: string) => void;
    fileMenu: (anchor: HTMLElement, id: string) => void;
    filtered: (away?: boolean) => Note[];
    folderById: (id: string | null | undefined) => { id: any; n: string; c: string; parent: string | null | undefined ; p?: any; pin?: number } | null;
    folderPath: (id: string) => { id: any; n: string; c: string; parent: string | null | undefined }[];
    here: (x: Note | FileMeta) => boolean;
    inFolder: (n: Note, f: Folder) => boolean;
    loadFolders: () => void;
    moveNode: (k: string, id: string, to: string | null) => void;
    moveToFolder: (id: string, fid: string | null) => void;
    iconOf: (n: Note) => string;
    saveFolders: () => void;
    nextColor: () => string;
    placeOf: (n: Note) => string;
    nameBox: (k: string, id: string, host: HTMLElement, done: () => void) => void;
    newFolder: (parent?: string | null | undefined, kind?: string) => void;
    noteSort: (x: Note, y: Note) => number;
    pathText: (fid: string) => string;
    projName: (id: string) => string;
    projOf: (fid: string) => any;
    renameHere: (k: string, id: string) => void;
    renderRecent: () => void;
    renderSide: () => void;
    root: () => any;
    spot: any;
    toProject: (id: string) => void;
    treeEl: any;
    qEl: any;
    FOLDERS: { id: string; n: string; c: string; parent: string ; p?: any; pin?: number }[];
    dragNode: { k: string | string | null; id: string | string | null } | null;
    addPane: (id: string, at?: boolean, fresh?: boolean) => void;
    openSide: (kind: string, id: string) => void;
    paneGone: () => void;
    paneLook: any;
    paneNames: () => void;
    panes: () => Pane[];
    setSplit: (on: boolean) => void;
    splitAway: () => void;
    splitBack: () => void;
    tileUp: () => void;
    tileOn: () => boolean;
    tileHas: (id: string) => boolean;
    tileHint: (x: number | null, y?: number) => void;
    tileDrag: (e: PointerEvent, id: string, name: string, sort?: { rows: number; begin: () => void; move: (e: PointerEvent) => void; rest: () => void; drop: () => void; end: () => void } | null) => void;
    snapMenu: (id: string, b: HTMLElement) => void;
    untile: (id: string) => void;
    tileShow: (id: string) => void;
    tileMin: (id: string) => void;
    tileMax: (id: string) => void;
    /** The files are known: there has been a list of them. filesCame: there is one, each time. filesFirst: what had to wait for the first one (start.ts). */
    filesReady: boolean;
    filesCame: () => void;
    filesFirst: () => void;
    mapNote: (m: { title: string; html: string; dark: boolean }) => void;
    openSteps: (block: HTMLElement, tex?: string | null) => void;
    insertSteps: () => void;
    closeSteps: () => void;
    takeSteps: () => boolean;
    boardId: (n: AiBox | null) => string;
    dropNote: (id: string) => void;
    isBlank: (n: AiBox) => boolean;
    loadAll: () => void;
    noteText: (n: AiBox) => string;
    persist: (n: LessonChapter | Note | CanvasItem | AiBox) => boolean;
    unsaved: () => boolean;
    full: () => void;
    saveLayout: () => void;
    saveU: () => void;
    small: () => boolean;
    spellItems: () => (string | (() => any) | boolean)[][];
    tidyNote: (n: Note | null) => Note | null;
    ownTop: <T extends { title: string; html: string; free?: number; kind?: string }>(n: T) => T;
    nameNew: (tplId: string | null | undefined, opt?: any) => void;
    renameFolder: (id: string) => void;
    deleteFolder: (id: string) => void;
    isInside: (fid: string, maybeParent: string | null | undefined) => boolean;
    moveNodes: (list: { k: string; id: string }[], to: string) => void;
    pickedWith: (k: string, id: string) => { k: string; id: string }[];
    undoable: (say: string, fn: () => void) => void;
    copyNote: (id: string, folder: string, name: string) => Promise<Note | null>;
    validNote: (n: Note | null) => boolean | null;
    words: (t: string) => number;
    N: any;
    U: any;
    PANE_NEW: string | boolean;
    spellOn: (k: string) => boolean;
    SPELL: AppApiSPELL | null;
    addToolOverflow: (p: HTMLDivElement) => void;
    imgAlign: (im: HTMLElement) => string;
    imgWrap: (im: HTMLElement) => string;
    paintImgTools: () => void;
    paintTools: () => void;
    setImgAlign: (im: HTMLElement, a: string) => void;
    setImgWrap: (im: HTMLElement, side: string) => void;
    touring: boolean;
    tour: AppApiTour;
    blockOf: (n: Node) => HTMLElement | null;
    captureAiRange: () => void;
    caretAtStart: (b: Node, r: Range) => boolean;
    hideBubble: () => void;
    oneBlock: (r: Range) => boolean;
    bubble: HTMLDivElement | null;
    dailyNote?: () => void;
  }
  interface AskAllApi {
    /** close: the answer, and it can be asked again. destroy: the box itself goes. */
    mount: (at: HTMLElement, o: MountOptions) => { ask: (q: string) => void; close: () => void; destroy: () => void };
    /** How many boxes there are. */
    count: () => number;
  }
  var AskAll: AskAllApi;
  interface BattleSoundApi {
    ready: Promise<void>;
    BAR: number;
    bar: (c: AudioContext, d: GainNode, mode: string, n: number, t: number) => void;
    room: (c: AudioContext, to: GainNode) => GainNode;
    music: (m: string, pace?: any) => void;
    render: (c: any, d: any, name: string, t: any, arg: any) => void;
    wake: () => void;
    hit: (name: string, arg: HitArg | number | boolean | undefined) => void;
    line: () => { c: AudioContext; to: GainNode } | null;
    muted: () => boolean;
    toggle: () => boolean;
    level: (v?: number) => number;
  }
  var BattleSound: BattleSoundApi;
  interface BookApi {
    sheets: () => string[];
    sheetNamed: (n: string) => string;
    posOf: (sh: string, k: string, id: string) => number;
    lay: (sh: string | number) => SheetLayout;
    index: () => any;
    rowRecs: (sh: string) => any;
    colRecs: (sh: string) => any;
    touch: (id: string, f: Record<string, any>) => void;
    stale: (fx: boolean) => void;
    raw: (sh: string, r: number, c: number) => {  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean;
    isFx: (v: {  } | string | number | ({  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean | null | undefined)[] | boolean) => boolean;
    note: (sh: string, r: number, c: number) => {  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean;
    look: (sh: string, r: number, c: number) => Readonly<{}>;
    stored: (s: string, sh: string) => string;
    where: any;
    rect: any;
    text: (s: {  } | string | number | ({  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean | null | undefined)[] | boolean, sh: string) => {  };
    a1: (R: SheetLayout, sh: string) => string;
    token: (R: CellRange, sh: string, fix: any) => string;
    range: (tok: {  } | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean, sh: string) => any;
    find: (s: string, sh: any) => any;
    named: () => Record<string, string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined>;
    shift: (s: string, sh: string, dr: number, dc: number, only?: number, to?: any) => string;
    follow: any;
    begin: (ms: number) => void;
    tick: () => void;
    value: (sh: string, r: number, c: number) => any;
    deep: (sh: string | number, r: number | string, c: number | string, a3?: string) => any;
    calc: any;
    top: any;
    spill: () => void;
    arr: (v: CellBlock | Rng) => Arr;
    one: (v: string) => any;
    each: (v: EachValues, fn: (x: { sh: any; r2: number; r1: any; c1: any; c2: number; a: any[][]; }, ref: boolean, r?: any) => void) => void;
    size: (v: { r2: number; r1: number; c2: number; c1: number; a: string[] }) => number[];
    map: (A: CellBlock[], fn: (a: string | number, b: string, b2: any) => any) => any;
    ev: (n: FormulaNode, ctx: { sh: string; r: number; c: number; v: any }) => any;
    run: (f: { lam: FormulaNode; p: any[]; v: any; c: { sh: any; r: any; c: any } }, A: unknown[]) => any;
    hint: (n: FormulaNode, ctx: { sh: string; r: number; c: number; j?: number }, d: number) => any;
    nfAt: (sh: string, r: number, c: number, d?: number) => any;
    shown: (sh: string, r: number, c: number, into?: Folder) => any;
    edit: (sh: any, r: any, c: any) => any;
    put: (id: string, k: string, f: { pos?: number; x?: number } | Record<string, any>) => boolean;
    cell: (sh: string, r: number, c: number, f: {  }) => boolean;
    addSheet: (n: string, o: any) => string;
    insert: (sh: string, k: string, i: number, n: number) => number;
    remove: (sh: string, k: string, a: number | undefined, b: number) => boolean;
    shiftTo: (sh: string, k: string, a: number | undefined, b: number, to: number) => boolean;
    used: (sh: string, looks?: any) => { r: number; c: number };
    filtered: (sh: string) => Set<unknown>;
    hidden: (sh: string, r: number) => boolean;
    /** Not hidden, and that is certain. */
    seen: (sh: string, r: number) => boolean;
    rule: (f: { a: any; b: any; op: string }) => (v: any, sh: any, r: number, c: number, R: { r1: number; c1: number; }) => boolean;
    painted: (sh: string, r: number, c: number) => { s: { f?: string }; bar?: any[] } | null;
    html: () => string;
    /** The same, but never nothing when there is something in the book. */
    kept: () => string;
  }
  var HUB_PAGE: string;
  interface HomeOrbitApi {
    badge: (c: string | undefined, key: string) => string;
    here: (box: HTMLElement, b: OrbitBox) => void;
    skin: (a: HTMLAnchorElement, s: HTMLSpanElement, c: string | undefined, key: string, i: number) => void;
    beside: (i: number, way: number) => number;
    draw: any;
    fan: (els?: HTMLAnchorElement[], by?: Record<string, string | undefined>, wide?: boolean) => void;
    room: () => number;
    seats: () => number;
    ball: (c: string | undefined, i: string) => string;
  }
  var HomeOrbit: HomeOrbitApi;
  interface HomePlanetsApi {
    make: () => ((list: MakeList[], now: number, lite: boolean) => boolean) | null;
  }
  var HomePlanets: HomePlanetsApi;
  interface HubAdminApi {
    user: () => User;
    signOut: (a0?: boolean) => void;
    rename?: (a0?: string) => any;
  whatsNew?: () => void;
  signIn?: () => void;
  wrapped?: () => void;
}
  var HubAdmin: HubAdminApi;
  /** What was copied, anywhere in Spacebar (shared/core/clipboard.ts). */
  interface HubClipApi {
    put: (kind: ClipKind, data: unknown, o: ClipOptions) => ClipHead;
    head: () => ClipHead | null;
    of: (e: ClipboardEvent) => ClipHead | null;
    get: () => Promise<ClipItem | null>;
    write: (text: string, html?: string) => void;
    clear: () => void;
  }
  var HubClip: HubClipApi;
  interface HubAmbienceApi {
    open: () => void;
    inside: (after: { inside: () => any; isOpen: () => any; open: (a0: (t: string) => void) => void }) => HTMLDivElement;
    show: (v: boolean) => void;
    sound: (v: boolean) => void;
    scenes: XState;
    id: () => string;
    sun: (ms: number) => { alt: number; ha: number };
  }
  var HubAmbience: HubAmbienceApi;
  interface HubAppApi {
    items: () => ({  } | string)[][];
    install: () => boolean;
    installed: () => boolean;
    changed: (() => void) | null;
  }
  var HubApp: HubAppApi;
  interface HubBackupApi {
    save: (say: (t: string) => void) => void;
    pick: (say: (t: string) => void) => void;
    restore: (text: string, say: (t: string) => void) => void;
  }
  var HubBackup: HubBackupApi;
  interface HubCalcApi {
    open: (a: { ready?: () => boolean; picture?: (f: File) => void; text?: (t: string) => void }) => void;
    parse: (s: string) => (x: number, o: any) => number;
    show: (v: number) => string;
    convert: (k: string, a: string, b: string, v: number) => number;
    pretty: (s: string) => string;
    on: () => boolean;
  }
  var HubCalc: HubCalcApi;
  interface HubCodeApi {
    runs: RUNSState;
    toJs: (code: string) => Promise<any>;
    names: NAMESState;
    attach: (o: AttachOptions) => { refresh: () => void; clear: () => void };
    codeOf: (pre: HTMLElement) => string;
    langOf: (pre: { hubTab?: any; getAttribute?: () => string; textContent?: string } | string | Node) => any;
    run: (lang: string, code: string, answers: string[], on: (m: { t: string; s: string; parts: string[][]; src: string; r: string; }) => void) => number;
    stop: (id: number) => void;
    cad: (buf: any, kind: string) => Promise<unknown>;
  }
  var HubCode: HubCodeApi;
  interface HubConnectApi {
    into: (box: HTMLDivElement) => void;
  }
  var HubConnect: HubConnectApi;
  interface HubCursorsApi {
    of: TState;
    url: (s: any) => string;
  }
  var HubCursors: HubCursorsApi;
  interface HubDeckApi {
    make: any;
    open: any;
    pages: (J: SlideDeck | null) => Promise<any>;
    view: (J: SlideDeck, save: (x: SaveItem) => void) => Promise<HubDeckApiView | null>;
    fresh: (tpl?: string, dark?: string) => SaveItem;
    fromBoard: (doc: CanvasDoc, o: { title: string; tpl: any }) => Promise<SaveItem | null>;
    /** The words that can be seen on it, as html. */
    text: (J: SlideDeck) => string;
    /** The same for its note to keep: with everything hidden it isn't empty. */
    kept: (J: SlideDeck) => string;
    leave: () => void;
    flush: () => void;
    busy: () => any;
    at: () => any;
    /** What a right-click on a page in the row offers. */
    menu: (page: HTMLElement) => any[] | null;
    press: (k: string) => void;
    retitle: (t: string) => void;
    drop: () => void;
    on: () => boolean;
  }
  var HubDeck: HubDeckApi;
  interface HubDiagramApi {
    draw: (host: ChildNode | null, src: string) => Promise<boolean>;
    edit: any;
    check: (src: string) => Promise<string>;
    pic: any;
  }
  var HubDiagram: HubDiagramApi;
  interface HubDockApi {
    card: (title: string, build: (b: HTMLElement, c: BuildCard) => void, onClose?: (() => void) | null, width?: number) => { el: HTMLDivElement; body: HTMLElement; title: string; place: () => void; close: () => void } | null;
    inside: (build: (box: HTMLElement, card: { place: () => void; }) => void) => HTMLDivElement;
    area: () => { l: number; r: number; t: number; b: number };
    pill: (el: HTMLDivElement, key: string) => () => void;
  }
  var HubDock: HubDockApi;
  interface HubDownloadApi {
    open: () => void;
  }
  var HubDownload: HubDownloadApi;
  interface HubDueApi {
    cards: (html: string) => { k: string; f: any; b: any }[];
    due: (id: string, list: { k: string; f: any; b: any }[]) => { k: string; f: any; b: any }[];
    after: (id: string, k: string, g: number) => { step: number; days: number; at: number };
    grade: (id: string, k: string, g: number, live: string[]) => void;
    tasks: (html: string) => unknown[];
    when: (s: string) => string;
    day: (n?: number, from?: string | number | Date) => Date;
    iso: (d: Date) => string;
    all: (notes: Note[]) => HubDueApiAll;
    remind: (notes: Note[], say: (msg: string, action?: string, fn?: () => void) => void) => void;
  }
  var HubDue: HubDueApi;
  interface HubFilesApi {
    on: (() => void) | null;
    say: ((t: string, b: string, fn: () => void) => void) | null;
    used: number;
    max: number;
    one: number;
    full: boolean;
    all: () => Promise<any>;
    /** Shows the newest list whenever there is one. What comes back asks for it, and says when the page can go on, with a list or without. */
    watch: (put: (files: any[]) => void) => () => Promise<void>;
    /** What the list says of this file isn't so any more: another tab has changed it since. */
    old: (id: string) => boolean;
    /** All of those, in one. "" when there is none. */
    olds: () => string;
    get: any;
    put: (r: PutRow & FileMeta | StoredFile) => Promise<StoredFile | (HubFilesApiPut & { folder: string; name?: string; type?: string; }) | (PutRow & FileMeta)>;
    write: (id: string, blob: { size: any } | Blob) => Promise<Record<string, any>>;
    meta: (id: string, m: FileMeta | Note | Note) => Promise<void>;
    del: (id: string) => Promise<unknown>;
    only: (m: AiBox) => string;
    loose: () => Promise<any>;
    claim: () => Promise<any>;
    sync: () => Promise<void>;
    leave: (all: boolean) => Promise<unknown>;
    /** What is in this browser of one file. It never asks the network. */
    peek: (id: string) => Promise<LocalFile>;
    /** Which version of a file a record is. */
    ver: (r: Partial<FileMeta>) => number;
    /** The same for every file, or for these, without what is in them. null: the database can't be read. */
    shelf: (ids?: string[]) => Promise<LocalFile[] | null>;
    who: () => string;
    heard: (fn: (id: string) => void) => () => void;
  }
  var HubFiles: HubFilesApi;
  interface HubFindApi {
    open: (o: OpenOptions) => void;
    /** Looks again, if it is open: something has changed. key: the row to choose then, or "" for none. */
    again: (key?: string) => void;
    /** The key of the row that is chosen, or "". */
    kept: () => string;
  }
  var HubFind: HubFindApi;
  interface HubFocusApi {
    open: (at: HTMLSpanElement) => void;
    stats: () => string;
    prefs: () => { f: number; s: number; l: number; sound: boolean; note: boolean; pos?: any };
    set: (k: string, v: number) => Promise<boolean> | undefined;
  }
  var HubFocus: HubFocusApi;
  interface HubGuestApi {
    on: () => boolean;
    gate: (kind: string) => void;
    room: (kind: string, n?: number) => boolean;
    /** How much a guest has, on any page. */
    count: () => Promise<{ notes: number; files: number; chars: number }>;
    /** The desktop app without an account: no limits. */
    mine: () => boolean;
    MAX: { notes: number; files: number; chars: number };
    start: (f: () => { notes: number; files: number; chars: number; }, inside: (x: EventTarget | null) => boolean | null) => void;
  }
  var HubGuest: HubGuestApi;
  interface HubHelmetApi {
    model: any;
    LEAN: number;
    REST: number;
  }
  var HubHelmet: HubHelmetApi;
  interface HubHereApi {
    paint: (box: HTMLElement, list: string, o: { title: (i: string) => any; open: (i: string) => void }) => void;
    face: (p: SharePerson | User) => string;
    log: (box: HTMLElement, share: string | number | boolean) => Promise<void>;
    esc: (s: unknown) => string;
  }
  var HubHere: HubHereApi;
  interface HubHlApi {
    paint: any;
    tokens: any;
  }
  var HubHl: HubHlApi;
  interface HubHomeApi {
    arrange: () => void;
  }
  var HubHome: HubHomeApi;
  interface HubInfoApi {
    open: (path: string) => void;
    into: (box: HTMLDivElement, path: string) => Promise<void>;
    PAGE: RegExp;
  }
  var HubInfo: HubInfoApi;
  interface HubLiveApi {
    id: string;
    open: (o: { on: any; share?: string | undefined }) => void;
    join: (r: { note?: string; s?: string | undefined; name?: string }) => void;
    leave: () => void;
    project: (p: { share: string; item: string } | null) => void;
    wrote: () => void;
    here: () => boolean;
    at: (p: number[] | null) => void;
    carets: (ed: () => Node, box: HTMLElement) => void;
    redraw: () => void;
    who: (list: Folder[]) => Folder[];
    faces: (list: Folder[]) => string;
  }
  var HubLive: HubLiveApi;
  interface HubLooksApi {
    list: { id: string; name: string; note: string; sw: { l: string[]; d: string[] }; fonts?: string }[];
    now: () => string;
    choose: (id: string) => void;
    dark: () => boolean;
    mode: () => string;
    setMode: (m: string | number | boolean) => void;
  }
  var HubLooks: HubLooksApi;
  interface HubMathApi {
    pic: any;
    paint: (c: CanvasRenderingContext2D | null, e: { on: any[] }, x: number, y: number, k: number, color: string) => void;
    load: () => Promise<any>;
    draw: (m: HTMLElement | null) => void;
    pad: (m: HTMLElement) => void;
    drawAll: (root: HTMLElement, editable?: boolean) => void;
    undraw: (root: HTMLElement) => void;
    fromAi: (html: string) => string;
    toAi: (html: string) => string;
    edit: (o: EditOptions) => void;
    close: () => void;
    span: (tex: string, block?: boolean) => string;
    isOpen: () => boolean;
    html: (t: string, b: boolean) => any;
    mathml: (t: string | null, b: boolean) => any;
  }
  var HubMath: HubMathApi;
  var MathCalc: { answer: (tex: string) => { show: string; full: string } | null } | undefined;
  interface HubMusicApi {
    open: (a0?: HTMLSpanElement) => void;
    playing: () => boolean;
    sound: (id: string | null) => void;
    stop: () => void;
  }
  var HubMusic: HubMusicApi;
  interface HubNewsApi {
    open: () => void;
  }
  var HubNews: HubNewsApi;
  interface HubPdfApi {
    cuts: any;
    breaker: (doc: Document, H: number) => { atoms: number[][]; breaks: { y: number; col: boolean }[]; next: (y: number, h: number, most: number, fresh?: boolean) => number };
    pages: (doc: Document, o: FromPageOptions) => Promise<{ n: number; draw: (i: number, scale: number) => Promise<{ canvas: HTMLCanvasElement }> }>;
    fromPage: (doc: Document, o: FromPageOptions) => Promise<Blob>;
    fromSheets: (list: { canvas: HTMLCanvasElement }[], o: { title: string; pw?: number; onStep?: (i: number, n: number) => void }) => Promise<Blob>;
    styles: (doc: Document) => Promise<string>;
    shot: (el: HTMLElement, css: string, w: number, h: number, sc: number) => Promise<HTMLCanvasElement>;
  }
  var HubPdf: HubPdfApi;
  interface HubPetApi {
    open: (i?: number) => void;
    inside: (after: { inside: () => any; isOpen: () => any; open: (a0: (t: string) => void) => void }) => HTMLDivElement;
    shown: () => boolean;
    show: (v: any) => void;
    party: () => void;
    list: () => { k: string; c: number; h: string; n: string }[];
  }
  var HubPet: HubPetApi;
  interface HubPhoneApi {
    open: (a: OpenArgs | ApiState) => void;
    state: (s?: TalkState | undefined) => void;
    on: () => boolean;
  }
  var HubPhone: HubPhoneApi;
  interface HubPlayerApi {
    mount: (host: HTMLElement, o: { url: string; kind: string; title: string; onError: () => void }) => () => void;
    yt: (s: string) => { id: string; t: any } | null;
    ytFrame: (id: string, t: string | null) => HTMLDivElement;
  }
  var HubPlayer: HubPlayerApi;
  interface HubPptxApi {
    fromSheets: (list: { canvas: HTMLCanvasElement; title: string }[], o: { bg?: string; onStep?: ((a0: number, a1: any) => void); title?: string }) => Promise<Blob>;
  }
  var HubPptx: HubPptxApi;
  interface HubPresentApi {
    css: () => void;
    start: (o: StartOptions) => void;
    play: (o: PlayOptions) => void;
    svg: (k: string) => string;
    act: (k: string) => void;
    on: () => boolean;
  }
  var HubPresent: HubPresentApi;
  var HubResize: (p: HTMLElement, o: HubResizeOptions) => () => void;
  interface HubSelectApi {
    wear: (doc: Document) => void;
  }
  var HubSelect: HubSelectApi;
  /** The search in PDFs (features/pdf-search/pdf-search.ts). Everything of it stays in this browser. Nothing is loaded for it until it is turned on or asked for something. */
  interface PdfSearchApi extends Pick<Lifecycle, "search" | "enable" | "disable" | "getIndexCoverage" | "getDocumentStatus" | "getRevision" | "indexAvailable" | "rebuildDocumentIndex" | "cancelIndexing" | "clearDocumentIndex" | "clearAllPdfIndexes" | "pauseIndexing" | "resumeIndexing" | "getStorageUsage" | "getStorageBudget" | "setStorageBudget"> {
    /** This browser has what it takes. */
    supported: boolean;
    enabled: () => boolean;
    /** Someone stopped the reading of PDFs for now. */
    paused: () => boolean;
    /** Someone opened this PDF. */
    opened: (id: string) => void;
    /** fn for every change. What comes back ends it. */
    subscribe: (fn: (event?: "clear") => void) => () => void;
  }
  var HubPdfSearch: PdfSearchApi;
  /** What is in PDFs, next to everything else that is found (features/pdf-search/pdf-find.ts). */
  interface PdfFindApi { make: (o: PdfFindOptions) => PdfFinder }
  var PdfFind: PdfFindApi;
  interface HubSettingsApi {
    open: (k?: string, o?: string | undefined) => void;
    close: () => void;
  }
  var HubSettings: HubSettingsApi;
  interface HubShareApi {
    open: (o: { kind: string; item: string; title: string; ready: () => Promise<void> } | { ready: () => Promise<void>; changed: () => void; } & { kind: string; item: string; title: string; made?: (j: { id: any; }) => Promise<any>; }) => HTMLDialogElement;
    icons: IState;
  }
  var HubShare: HubShareApi;
  interface HubSoundApi {
    switches: string[][];
    scenes: Record<string, number>;
    prefs: () => { on?: boolean; sw?: string; vol?: any; pets?: boolean };
    set: (k: string, v: string | number | boolean | undefined) => void;
    tap: (what: number | string, up?: boolean | undefined, o?: { sw?: string; wait?: number; late?: number; gain?: number; pan?: any } | undefined) => void;
    run: (id: string | undefined) => void;
    look: (id: string) => string;
    pet: (k: string, always?: any) => void;
    scene: (id: string, o?: { gain: number; fade: number } | Record<string, any>) => void;
    warm: () => void;
    start: () => AudioContext;
    out: () => GainNode;
    ok: () => boolean;
    buf: (u: string, at?: number) => any;
    cut: (b: { b: any; off: number }, from: number, len: number, o: { gain?: number; rate?: number; wait?: number; pan?: any }) => AudioBufferSourceNode;
    quiet: (v: boolean) => void;
  }
  var HubSound: HubSoundApi;
  /** What to say when there is nothing or it failed. go: a button, with an address or what it does. */
  interface StateWords { title?: string; text?: string; icon?: string; art?: string; small?: boolean | number; go?: (string | (() => void))[] | null }
  interface HubStatesApi {
    skeleton: (kind: string, n?: number) => HTMLDivElement;
    wait: (box: HTMLElement, kind: string, n?: number) => Element;
    bar: (width: number | string, height: number, round?: boolean) => HTMLSpanElement;
    empty: (o: StateWords) => HTMLDivElement;
    error: (o: StateWords) => HTMLDivElement;
    problem: (e: { status: any; name: string } | TypeError | null | undefined, again: () => void, o?: { text?: string; title?: string; small?: boolean; art?: string } | { small: boolean; } & { title: any; } | null) => HTMLDivElement;
    why: (e: unknown) => StateWords;
    load: (box: HTMLElement, o: { wait: string; n: number; small: boolean; get: () => Promise<any>; show: any }) => Promise<void>;
    fetch: (url: string, options?: any) => Promise<any>;
    art: (name: string) => string;
    dress: (root: ShadowRoot) => void;
  }
  var HubStates: HubStatesApi;
  interface HubStepsApi {
    panel: any;
    icon: (k: string) => string;
    can: (tex: string) => boolean;
  }
  var HubSteps: HubStepsApi;
  interface HubTabsApi {
    at: (id: string) => void;
    paint: () => void;
    close: (id: string) => void;
    open: () => any[];
    end: (el: HTMLElement) => void;
    go: (id: string) => void;
    make: () => void;
  }
  var HubTabs: HubTabsApi;
  interface HubTalkApi {
    picked: () => void;
    on: () => boolean;
    start: (o: StartOptions3) => void;
    stop: () => void;
    toggle: () => void;
    refresh: () => void;
  }
  var HubTalk: HubTalkApi;
  interface HubTipsApi {
    hide: () => void;
  }
  var HubTips: HubTipsApi;
  interface HubTourApi {
    start: (info?: { project?: any }) => void;
    on: boolean;
  }
  var HubTour: HubTourApi;
  interface HubWelcomeApi {
    start: () => void;
  }
  var HubWelcome: HubWelcomeApi;
  interface HubWrappedApi {
    open: () => void;
    count: () => SState;
  }
  var HubWrapped: HubWrappedApi;
  var KeyBend: (el: KeyBendEl) => void;
  interface LESSONApi {
    page: string;
    lesson: Lesson;
    edit: boolean;
    own: boolean;
    past: any[];
    port: MessagePort;
    ask: (m: AskMatch, move?: any) => Promise<unknown>;
    tell: (m: TellMatch) => void;
  }
  var LESSON: LESSONApi;
  var LESSON_PAGE: string;
  interface LandSoundApi {
    play: (k: string, o: { gain?: number; auto?: number | boolean; wait?: number } | { wait: any; } & { wait: any; } | null | undefined) => void;
    key: (what: string | number, o: { gain?: number; up?: boolean; auto?: number | boolean; wait?: number } | null | undefined) => void;
    run: (k: string, n: number, gap: number, o: { wait: any }) => void;
    pet: (k: string) => void;
    mood: (v: boolean, id: string | undefined) => void;
    quiet: () => boolean;
    on: () => void;
  }
  var LandSound: LandSoundApi;
  /** The space behind the front page (landing-space.ts). */
  interface LandSpaceApi {
    /** 0 to 1: how hard the stars rush past. */
    warp: (k: number) => void;
    /** Something in front hides all of it: it rests. */
    cover: (v: boolean) => void;
    /** One falls. */
    fall: () => void;
  }
  var LandSpace: LandSpaceApi;
  /** What "So much more" on the front page shows (landing-more.ts). */
  var LandMore: { templates: string[][]; gears: () => ArrayBuffer };
  var LessonAsk: string[][];
  interface LessonBarApi {
    make: any;
  }
  var LessonBar: LessonBarApi;
  interface LessonCmdApi {
    printing: (v: { text: string; busy: any }) => void;
    download: (k: string) => void;
    copy: () => void;
    unselect: () => void;
    search: () => void;
    listen: (v: boolean) => void;
  }
  var LessonCmd: LessonCmdApi;
  var LessonDo: (w: string) => void;
  interface LessonFormatApi {
    v: number;
    TYPES: TYPESState;
    BOX: Record<string, string>;
    render: (L: Lesson, marks?: boolean) => { menu: string; main: string };
    one: (b: LessonBlock, marks?: boolean) => string;
    menu: (L: Lesson) => string;
    each: (L: Lesson, fn: (b: LessonBlock, list: any, at: any, c: LessonChapter) => void) => void;
    find: any;
    images: (L: Lesson) => string[];
    words: (L: Lesson, max?: number) => string;
    chapterText: (c: LessonChapter) => string;
    check: (L: Lesson, has?: (a0: string) => any) => { errors: string[]; warnings: string[] };
    question: (q: LessonQuestion, where: string, bad: string[]) => void;
    blank: (title: string | undefined) => Lesson;
    newId: () => string;
    bare: (h: string | LessonChapter | LessonNumber | LessonCell | (string | LessonCell)[] | LessonPicture) => string;
    esc: (s: unknown) => string;
  }
  var LessonFormat: LessonFormatApi;
  interface LessonHostApi {
    open: (box: HTMLElement, o: OpenOptions3) => LessonHostApiOpen;
  }
  var LessonHost: LessonHostApi;
  var LessonImages: { url: (name: string) => Promise<string>; watch: (root: HTMLElement) => void; all: () => Promise<unknown[]> };
  interface LessonImportApi {
    read: (html: string, o: { known?: ((a0: any) => any); get?: ((a0: any) => any); image?: ((a0: string) => any) }) => Promise<{ lesson: Lesson; css: string; blocks: number; kept: number; why: any; missing: (string | null)[]; }>;
    canon: (node: ChildNode) => string;
  }
  var LessonImport: LessonImportApi;
  interface LessonMakeApi {
    open: (file: FileMeta, X: OpenItem) => void;
  }
  var LessonMake: LessonMakeApi;
  interface LessonPageApi {
    list: () => void;
    dress: (root: HTMLElement) => void;
    examOff: () => void;
  }
  var LessonPage: LessonPageApi;
  interface LessonRunApi {
    demo: (b: LessonBlock) => Promise<void>;
    hold: (h: string) => string;
    fill: (s: string) => Promise<string>;
    math: (el: HTMLElement) => any;
    clear: (id: string) => void;
  }
  var LessonRun: LessonRunApi;
  interface LessonStoreApi {
    on: ((a0?: string | number | boolean, a1?: any) => void) | null;
    get: (id: string) => Promise<{} | null>;
    /** The lesson as this browser has it, or null. Nothing is fetched. */
    local: (id: string) => Promise<Lesson | null>;
    put: any;
    failed: number;
    sync: (id: string | number | boolean) => Promise<void>;
    flush: () => void;
    pic: (id: string, n: string) => Promise<Blob | null>;
    nameOf: (b: { name: string } | Blob) => any;
    addPic: (id: string | number | boolean | undefined, b: Blob) => any;
    drop: (id: string) => Promise<unknown>;
    copy: (from: string, to: string) => Promise<any>;
    pack: (id: string, own?: boolean) => Promise<any>;
    unpack: (id: string, text: string, own?: boolean) => Promise<any>;
    versions: (id: string) => Promise<any>;
    version: (id: string, t: string | undefined) => Promise<any>;
    clear: () => Promise<unknown>;
    mine: () => Promise<any>;
    merge: (b: { title?: any }, m: { title: any }, t: { id: string } | Record<string, any>) => { title?: any; id?: string } | Record<string, any>;
    trouble?: (a0: string | number | boolean, a1: any) => void;
  }
  var LessonStore: LessonStoreApi;
  interface LessonStudioApi {
    fromNote: (n: Note) => void;
    attach: any;
    open: (n: Note, box: HTMLElement, o: { edit?: any; y?: any; at?: any } | undefined) => void;
    close: () => void;
    start: (o: { title?: string; folder?: any; side?: boolean }) => void;
    files: (F: any[], o?: { title?: string; folder?: any; side?: any }) => any;
    save: (n: LessonChapter) => Promise<void>;
    history: (n: Note) => void;
    rename: (id: string, title: string) => Promise<void | undefined>;
    edit: (v: boolean) => void;
    run: (w: { k: string; v?: string | boolean }) => void;
    items: () => (number | (string | (() => void))[])[];
    listen: () => any[] | null;
    over: () => HTMLDivElement | null;
    press: (k: string, at: { getBoundingClientRect: () => any }) => void;
    want: () => any;
    sel: () => any;
    page: () => any;
    is: (f: { name: string }) => boolean;
    copy: (a: string, b: string) => Promise<any>;
  }
  var LessonStudio: LessonStudioApi;
  interface MathJaxApi {
    tex: { inlineMath: string[][]; displayMath?: string[][] };
    svg: { fontCache: string };
    startup?: { typeset?: boolean; ready: () => void ; defaultReady?: () => void; promise?: any; document?: any };
    options?: { skipHtmlTags: string[] };
    typesetPromise?: (a0: HTMLElement[]) => any;
  }
  var MathJax: MathJaxApi;
  interface MathReadApi {
    guess: (t: string) => string;
    fromNode: (n: ChildNode) => { tex: any; block: boolean } | null;
    steps: (tex: string | null, ask?: boolean) => string | boolean;
    lines: (t: string) => string;
  }
  var MathRead: MathReadApi;
  interface MindMapApi {
    parse: (html: string, title: string) => any;
    svg: (root: MapNode, dark: boolean) => string;
    board: any;
    png: (root: MapNode, dark: boolean) => Promise<unknown>;
  }
  var MindMap: MindMapApi;
  interface MonacoEnvironmentApi {
    getWorkerUrl: () => string;
  }
  var MonacoEnvironment: MonacoEnvironmentApi;
  interface NoteBarApi {
    MAC: boolean;
    MOD: string;
    icons: IconsState;
    ic: (n: string, extra?: string) => string;
    html: (hl: string, names?: { attach: string }) => string;
    type: () => string;
    more: (hid: HTMLElement[]) => string;
    spacing: (v: { ls: number; lh: number }, cols: number) => string;
    SIZES: number[];
    COLORS: string[][];
    HIGHLIGHTS: string[][];
    CALLOUTS: string[][];
    LISTS: any;
    ALIGNS: string[][];
  }
  var NoteBar: NoteBarApi;
  interface NoteCanvasApi {
    mount: (host: HTMLElement, doc: CanvasDoc, opt: MountOpt) => NoteCanvasApiMount;
    textOf: (doc: CanvasDoc) => string;
  }
  var NoteCanvas: NoteCanvasApi;
  interface NoteCleanApi {
    pics: (cd: DataTransfer) => (File | null)[];
    noPic: string;
    clean: (html: string, own?: boolean) => string;
    textOf: (html: string) => string;
    safeUrl: (u: string, img?: boolean) => boolean;
    mathNode: (tex: string, block: boolean, src?: string) => HTMLSpanElement;
    look: (im: { src: unknown } | HTMLElement, from?: { src: unknown } | EventTarget) => { src: unknown } | HTMLElement;
    fxCss: any;
  }
  var NoteClean: NoteCleanApi;
  interface NoteColsApi {
    fit: (root: Document | HTMLElement | null) => void;
    heads: (root: ParentNode | null) => void;
    watch: (root: HTMLElement) => () => void;
    attach: any;
  }
  var NoteCols: NoteColsApi;
  interface NoteDiffApi {
    mark: (oldRoot: HTMLDivElement, newRoot: Node) => number;
  }
  var NoteDiff: NoteDiffApi;
  interface NoteEqApi {
    attach: any;
  }
  var NoteEq: NoteEqApi;
  interface NoteFontsApi {
    list: any[];
    of: (v: string) => { v: string; l: string; g: string; css: string; stack: string; hint: string };
    load: (f: { v: string; css: string; } | { v: string; l: string; g: string; css: string; stack: string; hint: string; } | Lesson) => Promise<unknown>;
    css: () => string;
  }
  var NoteFonts: NoteFontsApi;
  interface NoteImageApi {
    attach: any;
  }
  var NoteImage: NoteImageApi;
  interface NoteListsApi {
    attach: any;
  }
  var NoteLists: NoteListsApi;
  interface NoteMediaApi {
    words: (blob: Blob, before: string) => any;
    record: any;
    photo: (file: Blob | MediaSource) => Promise<unknown>;
    busy: () => boolean;
    time: (s: number) => string;
  }
  var NoteMedia: NoteMediaApi;
  interface NoteMergeApi {
    html: (base: string, mine: string, theirs: string) => string;
    note: (base: string, mine: string, theirs: string) => string;
    patch: any;
    spot: (ed: HTMLElement) => number[] | null;
    range: (ed: HTMLElement, at: number[]) => Range | null;
    split: (html: string) => unknown[];
  }
  var NoteMerge: NoteMergeApi;
  interface NotePartsApi {
    open: any;
    list: any;
  }
  var NoteParts: NotePartsApi;
  interface NoteSortApi {
    open: (o: NoteSortHost) => void;
  }
  var NoteSort: NoteSortApi;
  interface NoteSpellApi {
    mount: (o: MountOptions3) => NoteSpellApiMount;
  }
  var NoteSpell: NoteSpellApi;
  interface NoteTableApi {
    attach: (A: AttachArgs) => NoteTableApiAttach;
    rowsOf: (text: any) => any[][] | null;
    headed: (a: unknown[]) => any;
    grid: any;
    fit: (t: HTMLElement) => void;
    ops: NoteTableApiOps;
  }
  var NoteTable: NoteTableApi;
  interface NoteTimeApi {
    attach: (host: HTMLElement, bar: HTMLElement, o: { versions: any[]; clean: (x: string) => string; onAt: (i: number, exact: boolean) => void }) => { stop: () => void; to: (i: number) => void };
  }
  var NoteTime: NoteTimeApi;
  interface NoteWebApi {
    box: any;
    page: any;
    visit: (u: string) => void;
    hints: (v?: boolean) => boolean;
  }
  var NoteWeb: NoteWebApi;
  interface WebPic { u: string; t: string; a: string }
  interface WebPicsApi {
    has: (dt: DataTransfer | null) => boolean;
    urls: (dt: DataTransfer) => string[];
    only: (dt: DataTransfer) => string;
    get: (u: string) => Promise<File>;
    list: (page: string) => Promise<WebPic[]>;
  }
  var WebPics: WebPicsApi;
  interface NotesAppApi {
    part: (make: (App: AppApi) => void) => void;
    run: () => void;
  }
  var NotesApp: NotesAppApi;
  interface NotesFontsApi {
    list: { v: string; l: string; g: string; css: string; stack: string; hint: string }[];
    of: any;
    load: any;
    lazy: (box: HTMLElement) => void;
  }
  var NotesFonts: NotesFontsApi;
  interface OutlawsApi {
    size: (opts: string[]) => string;
    vars: (i: number) => string;
    card: (i: number, html: string, off: boolean) => string;
    mug: (i: number) => string;
    hole: (el: HTMLElement, x: number, y: number) => HTMLElement;
    star: (el: HTMLElement) => void;
    flash: () => void;
    letters: (html: string) => number;
  }
  var Outlaws: OutlawsApi;
  interface PetArtApi {
    kinds: string[];
    of: KState;
    hats: Record<string, string>;
    svg: (kind: string, ci: number, h: string | undefined, more?: number) => string;
    own: (list: any) => void;
  }
  var PetArt: PetArtApi;
  interface PresentLooksApi {
    all: AState;
    ids: string[];
    css: string;
    load: (doc?: any) => number | Promise<unknown>;
    dress: (d: HTMLDivElement, id: string, dark: boolean, kind: string, n: number, label?: string) => void;
  }
  var PresentLooks: PresentLooksApi;
  interface QUIZ_BANKApi {
    subject: string;
    page: string;
    course: string;
    chapters: any;
    exam: Lesson | undefined;
  }
  var QUIZ_BANK: QUIZ_BANKApi;
  interface QuizMCQApi {
    safe: (h: string) => string;
    from: (q: FromQuery) => ({ q: string; opts: string[]; a: number; why: string; sum?: any } | null)[];
    quick: (q: QuickQuery) => ({ q: string; opts: string[]; a: number; why: any; sum?: any } | null)[];
    pick: (a: number[]) => number;
    shuffle: <T>(a: T[]) => T[];
  }
  var QuizMCQ: QuizMCQApi;
  interface ShareAskApi {
    show: (id: string | number | boolean | undefined, j: { asked: string; me: any; }) => void | HTMLDivElement;
    answer: (ask: string) => void;
  }
  var ShareAsk: ShareAskApi;
  interface ShareBarApi {
    start: any;
  }
  var ShareBar: ShareBarApi;
  interface ShareEditApi {
    start: (o: StartOptions4) => ShareEditApiStart;
  }
  var ShareEdit: ShareEditApi;
  interface ShareFileApi {
    show: (n: { kind: string; type: any; size: number; title: string | undefined }, box: HTMLElement, id: string) => any;
  }
  var ShareFile: ShareFileApi;
  interface ShareProjectApi {
    open: (link: string | undefined) => void;
  }
  var ShareProject: ShareProjectApi;
  interface ShareReadApi {
    start: (o: StartOptions5) => { off: () => void; on: () => void };
  }
  var ShareRead: ShareReadApi;
  interface ShareToolsApi {
    list: string[][];
    note: (() => ShareToolsApiNote) | null;
    open: (k: string | undefined, b: HTMLElement) => any;
    wake: () => void;
  }
  var ShareTools: ShareToolsApi;
  interface ShareWideApi {
    show: (n: Note, c: ShowCard) => any;
  }
  var ShareWide: ShareWideApi;
  interface SheetApi {
    charts: (sh?: string) => string[];
    chart: () => string | undefined;
    look2: (f: any, w: any, h: any, light?: boolean) => SheetApiLook;
    pickChart: (id: string | undefined) => void;
    dropChart: (id: string) => void;
    makeChart: (f: FormulaNode, sh?: string) => any;
    addChart: (kind?: any) => any;
    chartPic: (id: string, scale?: any) => Promise<unknown>;
    spark: (c: CanvasRenderingContext2D | null, s: { v: any; c: any; spark: string }, x: number, y: number, w: number, h: number) => void;
    saveAs: (blob: unknown, n: string) => void;
    saveCsv: () => void;
    xlsx: () => Promise<Blob>;
    saveXlsx: () => void;
    savePdf?: () => void;
    print: () => void;
    importFile: () => void;
    openFile: (f: File) => Promise<void>;
    opened: string;
    importCsv: (t: string, n: string) => any;
    importBook: (d: { names: { n: string; r: string }[]; sheets: SState[] | Sheets[] }, fit?: boolean) => any;
    photo?: () => void;
    readPhoto: (f: File) => void;
    hasCards: () => boolean;
    study: () => any;
    sideOn: () => string;
    sideHas: (n: string) => boolean;
    side: (n: string, arg?: string | undefined) => any;
    addPanel: (n: string, name: string, f: (b: HTMLElement, id: any) => {  } | undefined) => void;
    options2: (L: (string | number)[][], now: number | string) => string;
    rangeBox: (name: string, v: string) => string;
    ranges: (t: string, sh?: any) => any[];
    tokens: (t: string, sh?: any) => any[];
    untoken: (L: any[], sh?: string) => string;
    found: any[][] | null;
    foundAt: number;
    last: string;
    restore: (R: Record<string, any>) => void;
    asText: (max: number) => string;
    readAi: (t: string) => { words: string; ch: string[][] };
    doAi: (L: string[][]) => number;
    starters: SheetApiStarters;
    begin: (k: string) => void;
    ic: (k: string, c?: string) => string;
    shut: (back?: boolean) => boolean;
    pop: (at: SheetAnchor, cls?: string) => HTMLDivElement | null;
    list: (at: SheetAnchor, items: SheetChoices, cls?: string) => any;
    swatch: (at: SheetAnchor, now: string, none: string, fn: (c: any) => void) => void;
    askFor: (at: SheetAnchor, o: { ph: string; v: number | string; big?: boolean; del?: string }, fn: (v: string) => void) => HTMLDivElement | undefined;
    cellAt: (r?: number, c?: number) => SheetSpot;
    brush: any[][] | null;
    showFx: boolean;
    menu: (x: any, y: any, k: string) => HTMLDivElement | null | undefined;
    linkHere: () => void;
    lastLink: string;
    link: () => void;
    note: () => void;
    boxes: () => void;
    sum: (fn: string) => any;
    hasHead: (R: CellArea) => boolean;
    sortBy: (R: CellArea, by: number[][], head: boolean) => any;
    sort: (d: number, col?: any) => any;
    filter: () => any;
    OPS: string[][];
    two: (op: string) => boolean;
    none: (op: string) => boolean;
    filterAt: (c: number, b: SheetSpot) => void;
    drop: () => void;
    splitText: () => any;
    noDups: () => any;
    trimText: () => void;
    sign: (n: string, at: number) => string;
    tell2: (e: KeyboardEvent) => boolean;
    newSheet: () => any;
    copySheet: (s: string) => void;
    tabMenu: (at: any, s: string) => void;
    sh: string;
    sel: { a: number[]; h: number[]; R: CellArea[] };
    menus: () => void;
    K?: any;
    X?: any;
    B?: any;
    esc?: any;
    $?: (a0: string) => any;
    dark?: any;
    C?: ChartLook;
    font?: string | number | null;
    on?: (a0: string, a1: (L: any) => void) => void;
    sc?: HTMLElement;
    HW?: number;
    HH?: number;
    Z?: number;
    act?: (a0: () => void) => any;
    snack?: (a0: string, a1?: string, a2?: (() => void) | null | undefined) => any;
    undo?: () => void;
    G?: () => any;
    table?: () => any;
    editing?: () => any;
    end?: () => any;
    focus?: () => any;
    o?: SheetApiOptions;
    sheets?: () => any;
    CW?: any;
    RH?: any;
    css?: (a0: { f?: string; c?: string; b?: number; k?: number }) => any;
    tsv?: (a0: string, a1: string | number) => any;
    open?: (a0: string) => void;
    dirty?: (a0?: boolean) => any;
    tell?: (a0: string, a1?: File[] | string) => void;
    fromHtml?: (a0: string, a1: boolean) => any;
    putTable?: (a0: any) => void;
    cur?: () => any;
    a1?: (a0: CellArea) => any;
    draw?: () => any;
    goto?: (a0: any, a1: CellArea) => void;
    type?: (a0: string | number, a1: string | number, a2: string | number, a3: string) => any;
    pickR?: (a0: CellArea, a1?: boolean, a2?: boolean) => void;
    f?: () => any;
    look?: () => any;
    each?: (a0: (r: any, c: any) => void) => void;
    style?: (a0: StyleA | Record<string, number | null>) => void;
    isAll?: (a0: string, a1: CellArea) => any;
    write?: (a0: ({ v: boolean ; n?: string } | number)[][], a1?: any) => void;
    insert?: (a0: string, a1?: number) => any;
    gone?: (a0: string, a1: any, a2: string) => any;
    room?: (a0: number, a1: number, a2?: string) => void;
    own?: (a0: string, a1: number, a2: number) => any;
    root?: any;
    MAC?: any;
    around?: (a0: number, a1: number | undefined) => any;
    box?: (a0: number, a1: number, a2: number, a3: number) => any;
    redo?: (b: any) => void;
    real?: (a0: CellArea, a1?: boolean) => any;
    mergeAt?: (a0: number, a1: number) => any;
    merge?: (a0: boolean, a1?: string) => any;
    ui?: { bk: number; bc: any; sum: string };
    keep?: () => void;
    trim?: (a0: any) => any;
    can?: () => any;
    brushAt?: string;
    addLines?: (a0: string, a1?: boolean) => void;
    span?: (a0: string) => any;
    copy?: (a0?: boolean) => void;
    follow?: (a0: any) => void;
    pasteFrom?: (a0: string) => void;
    dropLines?: (a0: string) => void;
    clear?: (a0: string) => void;
    hideLines?: (a0: string, a1: boolean) => void;
    hasHidden?: (a0: string) => any;
    fit?: (a0: string, a1: any) => void;
    resize?: (a0: string, a1: any, a2: number) => void;
    token?: (a0: CellArea, a1?: string) => any;
    start?: (a0: string, a1: string) => any;
    pick?: (a0: any, a1: any) => void;
    merges?: () => any;
    region?: (a0: number, a1: number) => any;
    L?: () => any;
    options?: (a0: any) => any;
    fb?: HTMLInputElement;
    ta?: any;
    allowed?: (a0: any, a1: any, a2: number, a3: number) => any;
    canPoint?: () => any;
    zoom?: (a0: number) => void;
  }
  interface SheetBookApi {
    id: string | undefined;
    recs: Record<string, SheetRecord>;
    rev: number;
    edit: boolean;
    own: boolean;
    on: ((a0: string, a1: Record<string, Record<string, any>> | undefined) => void) | null;
    online: boolean;
    state: string;
    set: (id: string, k: any, f: {  }) => void;
    dirty: () => boolean;
    /** Something isn't in the database of this browser yet. */
    busy: () => boolean;
    /** It was made on this page, and nobody else can have it yet: it isn't in the database, and not in the account. */
    alone: () => boolean;
    flush: () => any;
    pull: () => any;
    soon: () => void;
    version: () => Promise<unknown>;
    close: () => any;
    leave: () => void;
    start: (first: Record<string, any>) => Promise<any>;
  }
  interface SheetChartApi {
    read: (K: ReadKit, f: { r: any[]; kind: any }, sh: string) => { names: any[]; S: { n: any; v: any[]; nf: any; i?: number }[]; xs: any[] | null; more: number } | null;
    draw: (D: { names: any[]; S: { n: any; v: any[]; nf: any; i?: number }[]; xs: any[] | null; more: number } | null, o: SheetApiLook) => SheetChartApiDraw;
    LIGHT: string[];
    DARK: string[];
  }
  var SheetChart: SheetChartApi;
  var SheetColors: string[];
  interface SheetCoreApi {
    E: SheetCoreApiEntry;
    WHY: SheetCoreApiWHY;
    Err: any;
    Rng: any;
    Arr: any;
    isErr: (v: { sh?: any; r2?: number; r1?: any; c1?: any; c2?: number; a?: any[][]; err?: any } | unknown) => boolean;
    MAX_ROWS: number;
    MAX_COLS: number;
    colName: (i: number) => string;
    colIndex: (s: string) => number;
    serial: (y: number, m: number, d: number) => number;
    dateOf: (n: number) => { y: number; m: number; d: number; w: number; };
    now: () => number;
    MON: string[];
    WD: string[];
    when: (s: string) => { v: number; nf: string } | null;
    input: (s: string) => { v: string | number | boolean; fx?: boolean; nf?: string };
    round: (x: number, d?: number) => number;
    show: any;
    nfKind: (nf: string) => "" | "text" | "time" | "number" | "percent" | "date" | "money";
    places: (nf: string, by: number, v: any) => string;
    pieces: (s: string[] | string) => { t: string; s: string; at: number; m: RegExpExecArray }[];
    parse: (s: Record<string, string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined> | string | number | (string | number | boolean | FieldValue[] | { [k: string]: FieldValue; } | null | undefined)[] | boolean | null | undefined) => any;
    Book: any;
    quote: (n: string) => string;
    num: (v: any) => number;
    str: (v: { sh: any; r2: number; r1: any; c1: any; c2: any; a: any[][] } | string | number | boolean) => any;
    bool: (v: { sh: any; r2: number; r1: any; c1: any; c2: any; a: any[][] } | string | number) => boolean;
    cmp: (a: string | number | boolean, b: string | number | boolean) => number;
    id: (n: number) => string;
    fresh: () => Record<string, SheetCoreApiFresh>;
    F: Record<string, SheetFunction>;
    order: (a: string | number | boolean, b: string | number | boolean, d: number | any[]) => number;
  }
  var SheetCore: SheetCoreApi;
  interface SheetIconsApi {
    undo: string;
    redo: string;
    brush: string;
    cv: string;
    check: string;
    plus: string;
    x: string;
    minus: string;
    dless: string;
    dmore: string;
    bold: string;
    it: string;
    un: string;
    st: string;
    ink: string;
    fill: string;
    bd: string;
    bn: string;
    bo: string;
    bi: string;
    bt: string;
    bb: string;
    bl: string;
    br: string;
    bh: string;
    bv: string;
    merge: string;
    al: string;
    ac: string;
    ar: string;
    vt: string;
    vm: string;
    vb: string;
    wrap: string;
    clip: string;
    over: string;
    link: string;
    note: string;
    chart: string;
    funnel: string;
    sum: string;
    az: string;
    za: string;
    box: string;
    list: string;
    rule: string;
    name: string;
    dup: string;
    trash: string;
    eye: string;
    hide: string;
    pen: string;
    left: string;
    right: string;
    cut: string;
    copy: string;
    paste: string;
    rowa: string;
    rowb: string;
    cola: string;
    colb: string;
    freeze: string;
    find: string;
    down: string;
    up: string;
    print: string;
    hist: string;
    ai: string;
    talk: string;
    cards: string;
    cam: string;
    calc: string;
    book: string;
    erase: string;
    cash: string;
    pct: string;
    dots: string;
    split: string;
    swap: string;
    fn: string;
    sheets: string;
  }
  var SheetIcons: SheetIconsApi;
  interface SheetPageApi {
    mount: (host: HTMLElement, o: MountOptions4) => SheetPageApiMount;
  }
  var SheetPage: SheetPageApi;
  var SheetParts: any;
  interface SheetStoreApi {
    fresh: () => Record<string, SheetCoreApiFresh>;
    page: () => Promise<unknown[]>;
    /** Only what works out the cells. */
    core: () => Promise<unknown[]>;
    html: (recs: any) => any;
    open: any;
    heard: (m: FileMeta, me: string) => void;
    versions: (id: string | undefined) => Promise<any>;
    version: (id: IDBValidKey, t: number) => Promise<any>;
    flush: () => void;
    copy: (from: string, to: any) => Promise<any>;
    make: (id: string | undefined, recs: Record<string, any>) => Promise<any>;
    put: (id: string, recs: {  }) => Promise<any>;
    recs: (id: string) => Promise<any>;
    /** What is saved of it in this browser, with what an open one has that is newer. null, or a failure, when that can't be told. Nothing is fetched. */
    local: (id: string) => Promise<any>;
    /** Several as they are at one moment, null for one that can't be told. What fn does at once is done before anything else is saved in them. */
    still: (ids: string[], fn: (recs: Record<string, any>) => void, ms: number) => Promise<void>;
    forget: () => void;
    quiet: boolean;
    drop: (id: string) => void;
  }
  var SheetStore: SheetStoreApi;
  interface SmartEqApi {
    open: (m: HTMLElement | null, api: OpenApi) => void;
    close: () => void;
  }
  var SmartEq: SmartEqApi;
  interface StudyHubNotesApi {
    data: () => any;
    markdown: () => string;
    tour: StudyHubNotesApiTour;
    pref: (k: string, v?: any) => boolean;
    open: any;
    all: () => Record<string, Note>;
    flush: () => void;
    paneTo: (w: Window | null, id: any) => void;
  }
  var StudyHubNotes: StudyHubNotesApi;
  interface StudyHubQuizApi {
    open: () => void;
  }
  var StudyHubQuiz: StudyHubQuizApi;
  interface StudyHubSearchApi {
    open: () => void;
  }
  var StudyHubSearch: StudyHubSearchApi;
  interface StudyHubSyncApi {
    push: (k?: [keep?: boolean | [keep?: boolean | [keep?: boolean | [keep: any] | undefined] | undefined] | undefined] | boolean | undefined) => Promise<void>;
    pull: () => Promise<void>;
    user: () => any;
    first: () => string;
    hook: StudyHubSyncApiHook | null;
    /** The desktop app without an account: everything stays on this computer. */
    local: boolean;
    slim: (s: string) => string | null;
    whole: (s: string) => string | null;
    /** Only in the account: it didn't fit in this browser, and this page hasn't asked for it. */
    missed: (k: string) => boolean;
    /** Asks the account for it. Answers whether it came. */
    bring: (k: string) => Promise<boolean>;
    /** Something this page holds is not in the account yet, and would be gone with the page. */
    unsent: () => boolean;
    held: () => Record<string, { v: string; t: number; d: number }>;
    again: () => Promise<void>;
    /** Where syncing is: when it last worked, how many changes still have to go up, and whether it is busy. The event "hub-sync" says when that changes. */
    state: () => { when: number; waiting: number; busy: boolean };
    /** Sync now. Answers whether it worked. */
    now: () => Promise<boolean>;
    whatsNew: () => void;
    news: (v: boolean) => void;
    settings: (k?: string, o?: string) => void;
    rename: (name: any) => Promise<null>;
    agents: () => void;
    signIn: () => void;
    signOut: (del?: any) => void;
    wrapped: () => void;
    quick: (v: boolean) => void;
  }
  var StudyHubSync: StudyHubSyncApi;
  interface StudyHubTTSApi {
    tex: (src: any) => string;
    plain: (s: string) => string;
    build: () => { units: Unit[]; sents: { u: number; s: number; e: number }[] };
  }
  var StudyHubTTS: StudyHubTTSApi;
  interface StudyQuizApi {
    quiz: (host: HTMLElement, id: string | Record<string, LessonQuestion[]> | undefined, qs: { q: any; t: string }[]) => void;
    exam: (host: HTMLElement, def: Lesson) => void;
  }
  var StudyQuiz: StudyQuizApi;
  interface TaskBoardApi {
    id: string | undefined;
    recs: Record<string, any>;
    rev: number;
    people: TaskPerson[];
    me: string;
    edit: boolean;
    own: boolean;
    talk: Record<string, number>;
    on: ((a0: string, a1: string | undefined) => void) | null;
    online: boolean;
    state: string;
    set: (id: string, f: { who?: any; task?: any; n?: string; type?: string; size?: number; made?: number; by?: string; x?: number }, k?: string) => void;
    add: (k: string, f: any) => string;
    get: (id: string) => any;
    list: (k: string) => any[];
    html: () => string;
    back: (recs: Record<string, SheetRecord>) => void;
    dirty: () => boolean;
    flush: () => Promise<void>;
    pull: () => Promise<void>;
    soon: () => void;
    lines: (task: any) => Promise<any>;
    say: (task: string, words: any, at: any) => Promise<void>;
    resay: (task: string, line: any, words: any) => Promise<void>;
    attach: (task: any, f: FileMeta) => Promise<string>;
    file: (id: string) => any;
    close: () => void;
    start: any;
  }
  interface TaskPageApi {
    mount: (host: HTMLElement, o: MountOptions5) => TaskPageApiMount;
  }
  var TaskPage: TaskPageApi;
  interface TaskStoreApi {
    id: () => string;
    today: (d?: Date) => string;
    html: (recs: Record<string, any>) => string;
    fresh: () => Record<string, SheetRecord>;
    open: (ref: BoardRef, first?: Record<string, SheetRecord> | undefined) => Promise<any>;
    heard: (m: FileMeta, me: string) => void;
    flush: () => void;
    copy: (from: string, to: string | undefined) => Promise<any>;
    put: (id: string, recs: any) => Promise<any>;
    recs: (id: string | number | Date | ArrayBuffer | ArrayBufferView<ArrayBuffer> | IDBValidKey[] | IDBKeyRange | undefined) => Promise<any>;
    /** What this browser has of it, or null. Nothing is fetched. */
    local: (id: string) => Promise<any>;
    drop: (id: string) => void;
    clear: () => Promise<unknown> | undefined;
  }
  var TaskStore: TaskStoreApi;
  interface XQApi {
    TYPES: any;
    sim: (n: number, ops: { g: any; q: any; c: number; t?: any }[], input: number) => { n: number; re: Float64Array<ArrayBuffer>; im: Float64Array<ArrayBuffer> };
    toOps: (list: any[][], n: number) => { g: any; q: any; c: number; t?: any }[];
    ketString: (s: { n: number; re: Float64Array<ArrayBuffer>; im: Float64Array<ArrayBuffer> }) => string;
    overlap: (a: { n: number; re: Float64Array<ArrayBuffer>; im: Float64Array<ArrayBuffer> }, b: { n: number; re: Float64Array<ArrayBuffer>; im: Float64Array<ArrayBuffer> }) => number[];
    circuitMatches: (q: { maxGates: number }, ops: string) => boolean;
    fillOK: (b: { opts: any; a: number; num: number; tol: any; cs: any; ans: string[] }, v: string) => boolean;
  }
  var XQ: XQApi;
  var __lessonAI: number;
  interface hubExportReportApi {
    kind: string;
    pages: number;
    mainHeight: number;
    hardCuts: boolean;
    wide: string[];
    bytes: number;
    seconds: number;
    chapters: { title: string; page: number }[];
    error?: string;
  }
  var hubExportReport: hubExportReportApi;
  var hubSave: () => boolean;
  var onSpotifyIframeApiReady: (A: any) => void;
}
