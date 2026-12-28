import path from "node:path";
import { pathToFileURL } from "node:url";
import { app, shell } from "electron";

/** The app's own folder: the built files are in build/, beside the icons and the page without a connection. */
export const ROOT = path.join(__dirname, "..");
export const APP = new URL((!app.isPackaged && process.env.SPACEBAR_URL) || "https://app.spacebar.chanraksa.com").origin;
export const RELEASES = "https://github.com/RaksaOC/Spacebar/releases/latest";
/** The Mac app for this Mac, straight from the newest release. */
export const DMG = `${RELEASES}/download/Spacebar-mac-${process.arch === "arm64" || app.runningUnderARM64Translation ? "arm64" : "x64"}.dmg`;
/** A run of the checks: it leaves the computer alone (no shortcut, no spacebar:// links, no window in front of someone's work). */
export const TEST = !app.isPackaged && !!process.env.SPACEBAR_TEST;
export const MAC = process.platform === "darwin";
export const QUICK = "CommandOrControl+Shift+Space";
export const offlinePage = pathToFileURL(path.join(ROOT, "offline.html")).href;

export const originOf = (u: string): string => { try { return new URL(u).origin; } catch { return ""; } };
export const ours = (u: string): boolean => originOf(u) === APP;
export function outside(u: string): void { try { if (/^(https?|mailto):$/.test(new URL(u).protocol)) shell.openExternal(u); } catch { /* not an address */ } }
