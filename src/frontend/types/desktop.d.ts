/* What the desktop app gives the pages it shows (desktop/preload). */
/** What the app can do about a newer app: start again into it, or open the download (Mac). "" for none. */
type DesktopUpdate = "" | "restart" | "download";
interface SpacebarDesktop {
  /** Nobody is signed in: everything stays on this computer. A desktop app before 1.1 doesn't have it. */
  local?: boolean;
  /** The time left on the focus timer, by the clock of the computer; nothing takes it away. */
  timer(text: string): void;
  home(): void;
  /** A newer app. A desktop app before 1.2 doesn't have it. */
  update?: { now(): Promise<DesktopUpdate>; on(heard: (what: DesktopUpdate) => void): void; go(): void };
}
interface Window {
  spacebarDesktop?: SpacebarDesktop;
}
declare var spacebarDesktop: SpacebarDesktop;
