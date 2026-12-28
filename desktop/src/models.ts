/** What the site gets from the app (`window.spacebarDesktop`), and nothing else. */
export interface SpacebarDesktop {
  platform: NodeJS.Platform;
  /** The focus timer's time by the clock, or "" for none. */
  timer(text: string): void;
  /** The page without a connection: try again. */
  home(): void;
}
/** A sign-in under way in the browser: only this app can use the code that comes back. */
export interface SignInAsked { verifier: string; until: number }
/** Where the window was, for next time. */
export interface WindowState { x?: number; y?: number; width?: number; height?: number; max?: boolean }
