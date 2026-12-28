import { session, systemPreferences } from "electron";
import { APP, MAC, originOf, ours } from "./config";

/* what the site may use, and nobody else (a lesson runs without an origin, so it gets none of this) */
const MAY = new Set(["media", "notifications", "fullscreen", "pointerLock", "clipboard-read", "clipboard-sanitized-write", "display-capture", "speaker-selection"]);
export function permissions(): void {
  const s = session.defaultSession;
  s.setPermissionCheckHandler((_c, what, from) => originOf(from) === APP && MAY.has(what));
  s.setPermissionRequestHandler(async (_c, what, done, details) => {
    const d = details as Electron.MediaAccessPermissionRequest;
    if (what === "fullscreen" && ours(d.requestingUrl || "")) return done(true);
    if (!ours(d.securityOrigin || d.requestingUrl || "") || !MAY.has(what)) return done(false);
    if (what === "media" && MAC) for (const t of d.mediaTypes || []) if (!(await systemPreferences.askForMediaAccess(t === "video" ? "camera" : "microphone"))) return done(false);
    done(true);
  });
}
