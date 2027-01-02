/* A menu: headings, rows of [icon, name, what it does or the menu beside it, keys or a class, on or off], null for a line, or a row of keycaps. */
export type MenuRow = [icon: string, name: string, act?: (() => void) | MenuItem[], note?: string, on?: boolean | string, more?: unknown];
export type MenuItem = MenuRow | MenuCaps | string | number | null;
export interface MenuCaps { caps?: MenuRow[]; colors?: MenuRow[] }

/** What a menu can open beside: an element, or a box on the page. */
export interface Anchor { left: number; right: number; top: number; bottom: number; width: number; height: number; getBoundingClientRect?: () => DOMRect | Anchor }

/** A row in the search of Studio. */
export interface FindRow {
  icon: string;
  name: string;
  side: string;
  go: () => void;
  /** the same for the same thing, so that it stays chosen while more comes in */
  key?: string;
  /** what to mark in the name */
  marks?: [number, number][];
  where?: string;
  text?: string;
  /** what to mark in the text */
  texts?: [number, number][];
  /** the bar stays open */
  keep?: boolean;
}
