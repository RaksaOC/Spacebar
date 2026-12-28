import type { SpacebarDesktop } from "../models";

declare global { interface Window { spacebarDesktop: SpacebarDesktop } }
const again = (): void => window.spacebarDesktop.home();
document.querySelector("button")!.addEventListener("click", again); addEventListener("online", again);
