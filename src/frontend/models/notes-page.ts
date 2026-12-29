/* What the notes page remembers about itself, and what is open beside the note. */
export interface PaneTab { url?: string; z?: number; t?: string }
/** A panel of the split view. t: note, file, web, draft or drop (empty). */
export interface Pane { k: string; t: string; id?: string; url?: string; tabs?: PaneTab[]; at?: number; c?: number; p?: number; m?: number; h?: number; z?: number; html?: string ; text?: string; name?: any }

export interface NotesUi {
  folder: string;
  tag: string;
  sort: string;
  sel: any;
  side: boolean;
  wide: boolean;
  font: string;
  size: number;
  outline: boolean;
  ai: boolean;
  focus: boolean;
  open?: Record<string, number | boolean>;
  cwd?: string;
  proj?: string;
  last?: Record<string, string>;
  sideW?: number;
  aiW?: number;
  zoom?: number;
  recent?: string[];
  recentOpen?: boolean;
  aiView?: string;
  aiFloat?: Record<string, number> | null;
  aiTools?: boolean;
  ls?: number;
  lh?: number;
  spell?: boolean;
  gram?: boolean;
  split?: boolean;
  sideTab?: string;
  pinH?: number;
  splitW?: number;
  tiles?: Tile | null;
  aiMin?: boolean;
  away?: number;
  panes?: Pane[];
  hLine?: boolean;
  pairs?: boolean;
  selcopy?: boolean;
}

/** What was asked for, kept to ask it again. */
export interface AiAsk { action: string; label?: string; ask?: string; lang?: string; opt?: Record<string, unknown>; part?: boolean; range?: Range | null; orig?: string; box?: AiBox | null; boxName?: string ; sel?: any; tool?: string; map?: any; wasPart?: unknown }
export interface AiBox { id: string; type: string; name: string; part: boolean; alive(): boolean; text(): string; html(): string ; size?: number; show?: (a0?: any, a1?: any) => void; host?: any; build?: (a0?: string, a1?: boolean) => any; was?: () => any; beside?: (a0?: string) => any; put?: (a0?: any) => any; folder?: string; att?: boolean; trashed?: number; boards?: any; title?: string; pinned?: any; updated?: number; kind?: string; agent?: string; up?: any; own?: number }
/** A message in the chat beside the note. */
export interface AiMessage { id: string; kind?: string; q?: string; sel?: string; out: string; err: string; busy: boolean; live?: boolean; applied?: string | boolean; last: AiAsk; refs?: { id: string; title: string }[]; map?: string; thumb?: string; tool?: string; t?: number; rec?: any ; _mapOf?: string; _map?: any; photo?: {}; a?: unknown }

export interface TileBox { d: "row" | "col"; a: Tile[]; s: number[] }
export type Tile = string | TileBox;
