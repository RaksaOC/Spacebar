import fs from "node:fs";
import path from "node:path";
import { app, BrowserWindow, type WebPreferences } from "electron";
import type { WindowState } from "../models";
import { APP, TEST } from "./config";
import { state } from "./state";

const STATE = (): string => path.join(app.getPath("userData"), "window.json");
function lastState(): WindowState { try { const s = JSON.parse(fs.readFileSync(STATE(), "utf8")); return s.width > 300 && s.height > 300 ? s : {}; } catch { return {}; } }
export const PREFS: WebPreferences = { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: true, webviewTag: true };

const RGB = /^rgb\(\d+, \d+, \d+\)$/, BACK = "[document.body, document.documentElement].map((x) => getComputedStyle(x).backgroundColor).find((c) => c.startsWith('rgb('))";

export function open(url?: string): BrowserWindow {
  const s = lastState(); let back = s.back && RGB.test(s.back) ? s.back : "#0e0e0e"; const w = new BrowserWindow({ width: s.width || 1320, height: s.height || 860, minWidth: 380, minHeight: 480, show: false, backgroundColor: back, title: "Spacebar", webPreferences: PREFS });
  if (s.max) w.maximize();
  if (TEST) w.showInactive(); else w.show();
  w.webContents.on("did-finish-load", () => void w.webContents.executeJavaScript(BACK).then((c: unknown) => { if (typeof c === "string" && RGB.test(c) && !w.isDestroyed()) { back = c; w.setBackgroundColor(c); } }).catch(() => { /* it stays as it was */ }));
  w.on("close", () => { try { fs.writeFileSync(STATE(), JSON.stringify({ ...w.getNormalBounds(), max: w.isMaximized(), back })); } catch { /* next time it opens at its usual size */ } });
  w.on("focus", () => { state.win = w; });
  w.on("closed", () => { if (state.win === w) state.win = BrowserWindow.getAllWindows().find((x) => !x.isDestroyed()) || null; });
  state.win = w; w.loadURL(url || `${APP}/projects`); return w;
}
export function front(): BrowserWindow { if (!state.win) return open(); if (state.win.isMinimized()) state.win.restore(); state.win.show(); state.win.focus(); return state.win; }
export function newNote(): void { const w = state.win; if (w) { front(); w.loadURL(`${APP}/notes?project=home&new=blank`); } else open(`${APP}/notes?project=home&new=blank`); }
