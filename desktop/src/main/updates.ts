import { app, BrowserWindow, dialog } from "electron";
import { autoUpdater, type AppUpdater } from "electron-updater"; // not import(): that one doesn't find autoUpdater, and 1.1.0 never saw an update
import type { Update } from "../models";
import { DMG, MAC, ours, outside } from "./config";
import { state } from "./state";

/* ---------- a newer shell (the site itself is always the newest) ----------
   Looked for when the app starts and every few hours. The pages then show their Update button (src/frontend/shared/core/update.ts); only
   "Check for Updates" in the menu asks in a dialog. Windows and Linux put it in by themselves. A Mac only does that for signed apps, so there it opens the download. */
let opened = ""; // the version whose download was opened: not brought up again until the app starts anew
let version = "";
function updater(): AppUpdater { autoUpdater.autoDownload = !MAC; autoUpdater.logger = null; return autoUpdater; }

function tell(what: Update): void { state.update = what; for (const w of BrowserWindow.getAllWindows()) if (ours(w.webContents.getURL())) w.webContents.send("update", what); }

/** Do it: what the button and the dialog do. */
export function update(): void {
  if (!state.update) return;
  if (MAC) { opened = version; tell(""); outside(DMG); } else updater().quitAndInstall();
}

export async function updates(loud: boolean): Promise<void> {
  if (!app.isPackaged) { if (loud) dialog.showMessageBox({ message: "This is a local copy", buttons: ["OK"] }); return; }
  if (!loud && state.update) return; // the button is there already
  const r = await updater().checkForUpdates().catch(() => null), fresh = r && r.isUpdateAvailable;
  if (!fresh) { if (loud) dialog.showMessageBox({ message: r ? "Spacebar is up to date" : "Couldn’t check for updates", detail: r ? `Version ${app.getVersion()}` : "Try again later.", buttons: ["OK"] }); return; }
  version = r.updateInfo.version; if (!loud && version === opened) return;
  if (!MAC) try { await r.downloadPromise; } catch { if (loud) dialog.showMessageBox({ message: "Couldn’t download the update", detail: "Try again later.", buttons: ["OK"] }); return; }
  tell(MAC ? "download" : "restart"); if (!loud) return;
  const a = await dialog.showMessageBox({ message: "A new version of Spacebar is ready", ...(MAC && { detail: "Download it and put it in Applications." }), buttons: [MAC ? "Download" : "Restart now", "Later"], defaultId: 0, cancelId: 1 }); if (a.response === 0) update();
}
