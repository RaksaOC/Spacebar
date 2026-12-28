/* A menu: headings, rows of [icon, name, what it does or the menu beside it, keys or a class, on or off], null for a line, or a row of keycaps. */
export type MenuRow = [icon: string, name: string, act?: (() => void) | MenuItem[], note?: string, on?: boolean | string, more?: unknown];
export type MenuItem = MenuRow | MenuCaps | string | number | null;
export interface MenuCaps { caps?: MenuRow[]; colors?: MenuRow[] }

/** What a menu can open beside: an element, or a box on the page. */
export interface Anchor { left: number; right: number; top: number; bottom: number; width: number; height: number; getBoundingClientRect?: () => DOMRect | Anchor }
