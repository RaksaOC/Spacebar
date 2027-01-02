import type { PdfLocation } from "./pdf-search.ts";

/** What something found is: where its words come from. A group is a folder of projects, on Home. A pdf is a passage in a PDF; its name alone is a file. */
export type WorkspaceKind = "note" | "lesson" | "tasks" | "task" | "sheet" | "slides" | "slide" | "canvas" | "quote" | "file" | "pdf" | "folder" | "project" | "group";

/** A place inside something: only ids and positions, never words. What it points at is looked for again before anything is shown there. */
export interface WorkspaceSpot {
  /** a task of a board */
  task?: string;
  /** a section of a lesson */
  section?: string;
  /** a block of a note: how many come before it, and a short sum of its words to know it by */
  block?: number;
  sum?: string;
  /** a canvas in a note, and a thing on it */
  board?: string;
  item?: string;
  /** a page of a presentation */
  slide?: string;
  /** a sheet of a spreadsheet, and the names of a row and a column in it */
  sheet?: string;
  row?: string;
  col?: string;
}

/** A place in one version of a PDF. Numbers and a checksum, never words. */
export interface WorkspacePlace { v: number; at: PdfLocation }
/** What the search in PDFs found. marks: from and to, in the text of the hit, which is an excerpt already. */
export interface WorkspacePassage extends WorkspacePlace { marks: [number, number][] }

/** A piece of text that stays together: what is typed can't be found half in one and half in the next. */
export interface WorkspacePart {
  t: string;
  k?: "head" | "body";
  at?: WorkspaceSpot;
  /** where in it that is, as shown: "Marks N300" */
  where?: string;
  /** a saved highlight: the file it is from, and the page when the link says so */
  quote?: { file: string; name: string; page: string };
}

/** The thing itself (the first one, without a key) or a part of it that opens on its own: a task, a page, a section. */
export interface WorkspaceEntry {
  key: string;
  kind?: WorkspaceKind;
  /** a name of its own, to be found by */
  name?: string;
  where?: string;
  at?: WorkspaceSpot;
  updated?: number;
  parts: WorkspacePart[];
}

/** full: every word it has here. preview: only some of them. uses: the files it shows, each with the name it was read with, "" for one that wasn't there. */
export interface WorkspaceText { cover: "full" | "preview"; entries: WorkspaceEntry[]; uses?: Record<string, string> }

/** Something that can be found. Whoever makes the list has already left out what this person can't see. */
export interface WorkspaceDoc {
  id: string;
  kind: WorkspaceKind;
  title: string;
  /** the project it is in, "" for the first one */
  project: string;
  /** where it is, as shown: project and folder */
  where: string;
  /** words that say what it is and when it was edited: each has to be typed in full */
  tags: string;
  /** the tags someone gave it, as they were written and without a # */
  labels?: string[];
  /** names it is found by besides its own: its project and folders */
  names?: string;
  /** what everything in the list belongs to, like the project that is open: it may be typed next to other words, and finds nothing by itself */
  scope?: string;
  updated: number;
  /** changes when its words do */
  v: string | number;
  /** its words can change without v changing (they are in a database of their own) */
  live?: boolean;
  read?: () => WorkspaceText | Promise<WorkspaceText>;
}

export interface WorkspaceQuery { t: string; words: string[]; loose: string[] }

export interface WorkspaceHit {
  id: string;
  /** the same for the same place */
  key: string;
  kind: WorkspaceKind;
  project: string;
  title: string;
  /** the project and folder it is in */
  where: string;
  /** where in it: a slide, a section, a cell, or the board of a task */
  inside: string;
  /** the words it was found in, whole, after the tag when that is why it was found; excerpt() makes them short */
  text: string;
  at: WorkspaceSpot | null;
  quote: WorkspacePart["quote"] | null;
  /** only of a passage in a PDF */
  passage?: WorkspacePassage;
  /** 0 is the best */
  tier: number;
  /** not everything that was typed is in it */
  loose: boolean;
  score: number;
  updated: number;
  n: number;
}

/** In place of the other parts of something that were found: a row that shows n more of them. With n 0 all of them are there, and it shows only the first ones again. */
export interface WorkspaceMore {
  /** the id of the thing */
  more: string;
  key: string;
  name: string;
  title: string;
  project: string;
  n: number;
  /** the first one that comes in its place */
  next: WorkspaceHit | null;
}

/** How the search in PDFs is getting on, next to the rest (features/pdf-search/pdf-find.ts). All of it is about what is searched here: in Studio, the open project. */
export interface WorkspacePdf {
  /** none: this browser can't; off: nobody turned it on; short: too few letters; busy: it is looking; ok: it has answered; failed: not this time */
  state: "none" | "off" | "short" | "busy" | "ok" | "failed";
  /** it has been busy for long enough to say so */
  slow?: boolean;
  /** what someone can do: look at more pages, or try again */
  next: "" | "more" | "again";
  /** not all PDFs here are in the index, and why when that is known: reading them is paused, or the index is full */
  part: "" | "some" | "paused" | "full";
  incomplete?: boolean;
  /** it failed, and there is no internet */
  offline?: boolean;
}

export interface WorkspaceFound {
  q: WorkspaceQuery;
  /** every place that was found, the best first */
  hits: WorkspaceHit[];
  /** nothing is being read for it any more. Once for each search; with PDFs, whenever nothing goes on */
  done: boolean;
  /** with PDFs: everything else was read */
  read?: boolean;
  /** with PDFs: what is first now can be opened with Enter. They can't bring anything better, or they take too long to wait for */
  sure?: boolean;
  pdf?: WorkspacePdf;
  cover: { preview: number; failed: number };
}

export interface WorkspaceSource {
  list: () => WorkspaceDoc[];
  /** asked again right before something is shown */
  ok?: (id: string, kind: WorkspaceKind) => boolean;
  /** the name a file has now, or "": asked on refresh(), about the files of what was read and no others */
  file?: (id: string) => string;
  /** how much may stay in memory, counted as size() does */
  keep?: number;
}

export interface WorkspaceIndex {
  /** Shows what is known at once, and again as more is read. Only the newest search is ever shown. */
  find: (v: string, show: (r: WorkspaceFound) => void) => void;
  /** Something may have changed without a sign of it: what was read of that, or is being read, doesn't count any more. Nor does a note with a file in it that has another name
      now, has gone or has come. A search that still waits goes on with what there is now. */
  refresh: () => void;
  /** The search is closed: nothing more is shown, what was read stays. */
  stop: () => void;
  /** Someone signed out, or it is another account now: nothing stays. */
  clear: () => void;
  /** How much was read and stays: two bytes for each UTF-16 unit of the text as it is compared. An estimate to stay under keep with, and not what the browser uses for it:
      the original words, their places and the rest of each record come on top of that. */
  size: () => number;
}

/** Where the words come from. Everything here only reads what this device has. */
export interface WorkspaceFrom {
  deck: (id: string) => unknown;
  tasks: (id: string) => Promise<unknown>;
  sheet: (id: string) => Promise<unknown>;
  /** several spreadsheets at one moment, for the AI: SheetStore.still */
  sheets: (ids: string[], fn: (recs: Record<string, unknown>) => void, ms: number) => Promise<void>;
  lesson: (id: string) => Promise<unknown>;
  /** the name of a file this person can see, or "" */
  file: (id: string) => string;
}
