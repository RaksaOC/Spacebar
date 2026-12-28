/* Presenting a note: its pages, the menu of them, and what the phone is told. */
/** A page in the list. */
export interface PresentItem { title: string; n: number; at: number }
export interface PresentPart { kind: string; title?: string; part?: boolean; key?: string; items?: PresentItem[] }
/** What the phone shows of the talk. */
export interface TalkState { title?: string; at?: number; of?: number; notes?: string; black?: boolean }
