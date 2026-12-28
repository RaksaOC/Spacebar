/* Notes and folders, as they are saved: the same in the browser and on the server. */
import type { CanvasDoc } from "./canvas.ts";

/** What a page is, when it isn't written text. deck: slides. */
export type NoteKind = "canvas" | "deck" | "lesson" | "tasks" | "sheet";

export interface Note {
  id: string;
  title: string;
  html: string;
  subject: string;
  folder: string;
  tags: string[];
  pinned: boolean;
  created: number;
  updated: number;
  /** When it went to the trash, 0 when it isn't there. */
  trashed: number;
  kind?: NoteKind;
  /** The canvases in it, by the id of their block. */
  boards?: Record<string, CanvasDoc | null>;
  /** How canvases were kept before a note could have several. */
  canvas?: CanvasDoc;
}

export interface Folder {
  id: string;
  /** Its name. */
  n: string;
  parent: string;
  /** 1: a project, a folder at the top that the app shows on its own. */
  p?: number;
  /** The colour of a project. */
  c?: string;
}
