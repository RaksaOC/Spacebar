/* What was copied inside Spacebar (shared/core/clipboard.ts). */
import type { CanvasDoc, CanvasItem } from "./canvas.ts";
import type { Task } from "./task.ts";

export type ClipKind = "list" | "canvas" | "slides" | "tasks";

/** The small part, enough to know whether and where it can go. */
export interface ClipHead {
  id: string;
  kind: ClipKind;
  /** Taken with Cut: what is in the list moves when it is pasted. */
  cut: boolean;
  /** How many things. */
  n: number;
  /** The start of its words, and how long they are, to know it again on the computer's clipboard. */
  text: string;
  len: number;
  /** Whose it is, "" for a guest. */
  who: string;
}
export interface ClipItem extends ClipHead { data: any }
export interface ClipOptions { text?: string; html?: string; cut?: boolean; n?: number; e?: ClipboardEvent }

/** kind "list": rows of the list on the left, k is "folder", "note" or "file". */
export interface ClipRow { k: string; id: string }
/** kind "canvas". */
export interface ClipCanvas { items: CanvasItem[]; bg?: string }
/** kind "slides": one page, as deck.ts keeps it. */
export interface ClipSlide { page: { id: string; key?: string; doc: CanvasDoc; [k: string]: unknown } }
/** kind "tasks". Columns and labels go by name: the other board has its own. */
export interface ClipTask { t: Task; col: string; lab: { n: string; c: string }[]; subs: { t: string; done?: number; pos: number }[]; files: { id: string; n: string; type: string }[] }
