import type { Folder } from "@/models/note";

/** A note as the sorter reads it. */
export interface SortableNote { id: string; title: string; text: string; folder: string; html: string; deck: boolean }
/** A folder the sorter may use or make. */
export interface SortFolder { id: string; name: string; parent: Folder["parent"]; color: string }
/** Notes that go to one folder; without `folder` a new one is made. */
export interface SortGroup { notes: string[]; folder: string | null; name: string; color: string }
/** What the page gives the sorter. */
export interface NoteSortHost {
  el: <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string | null | false, html?: string | number | null) => HTMLElementTagNameMap[K];
  esc: (s: unknown) => string;
  ic: (n: string, extra?: string) => string;
  plural: (n: number, w: string) => string;
  path: (fid: string) => string;
  move: (groups: SortGroup[]) => { moved: string[]; full: boolean; undo: () => void };
  show: (id: string, fresh?: boolean, opt?: any) => void;
  toast: (msg: string, action: string, fn: () => void) => void;
  colors: string[];
  folders: SortFolder[];
  notes: SortableNote[];
  word?: string;
}
