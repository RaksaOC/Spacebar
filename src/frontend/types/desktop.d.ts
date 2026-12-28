/* What the desktop app gives the pages it shows (desktop/preload). */
interface SpacebarDesktop {
  /** Nobody is signed in: everything stays on this computer. A desktop app before 1.1 doesn't have it. */
  local?: boolean;
  /** The time left on the focus timer, by the clock of the computer; nothing takes it away. */
  timer(text: string): void;
  home(): void;
}
interface Window {
  spacebarDesktop?: SpacebarDesktop;
}
declare var spacebarDesktop: SpacebarDesktop;
