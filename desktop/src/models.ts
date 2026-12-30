/** What can be done about a newer app: start again into it, or open the download (Mac). "" for none. */
export type Update = "" | "restart" | "download";
/** What the site gets from the app (`window.spacebarDesktop`), and nothing else. */
export interface SpacebarDesktop {
  platform: NodeJS.Platform;
  /** Nobody is signed in: everything stays on this computer (main/local.ts). */
  local: boolean;
  /** The focus timer's time by the clock, or "" for none. */
  timer(text: string): void;
  /** The page without a connection: try again. */
  home(): void;
  /** A newer app (main/updates.ts): what there is now, being told, and doing it. */
  update: { now(): Promise<Update>; on(heard: (what: Update) => void): void; go(): void };
  /** Real web pages in the split view (main/web.ts). Tells which page wants a new tab, and for what address. */
  web: { on(heard: (page: number, url: string) => void): void };
}
/** A sign-in under way in the browser: only this app can use the code that comes back. */
export interface SignInAsked { verifier: string; until: number }
/** Where the window was, for next time. */
export interface WindowState { x?: number; y?: number; width?: number; height?: number; max?: boolean; back?: string }
/** The site as it is packed into the app (scripts/site.mts). */
export interface Site {
  /** Address to file: /notes is /notes.html. */
  pages: Record<string, string>;
  /** What to send along, by a pattern for the address. */
  headers: [pattern: string, headers: [name: string, value: string][]][];
  /** A family's name to its rules. */
  fonts: Record<string, string>;
}
