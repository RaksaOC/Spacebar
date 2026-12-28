/* What the desktop app gives the pages it shows (desktop/preload). */
interface SpacebarDesktop {
  /** The time left on the focus timer, by the clock of the computer; nothing takes it away. */
  timer(text: string): void;
  home(): void;
}
interface Window {
  spacebarDesktop?: SpacebarDesktop;
}
declare var spacebarDesktop: SpacebarDesktop;
