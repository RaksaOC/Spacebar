import { app, dialog } from "electron";
import { MAC, outside, RELEASES } from "./config";

/* ---------- a newer shell (the site itself is always the newest) ----------
   Windows and Linux put it in by themselves. A Mac only does that for signed apps, so there it opens the download. */
export async function updates(loud: boolean): Promise<void> {
  if (!app.isPackaged) { if (loud) dialog.showMessageBox({ message: "This is a local copy", buttons: ["OK"] }); return; }
  const { autoUpdater } = await import("electron-updater"); autoUpdater.autoDownload = !MAC; autoUpdater.logger = null;
  const r = await autoUpdater.checkForUpdates().catch(() => null), fresh = r && r.isUpdateAvailable;
  if (!fresh) { if (loud) dialog.showMessageBox({ message: r ? "Spacebar is up to date" : "Couldn’t check for updates", detail: r ? `Version ${app.getVersion()}` : "Try again later.", buttons: ["OK"] }); return; }
  if (MAC) { const a = await dialog.showMessageBox({ message: "A new version of Spacebar is ready", detail: "Download it and put it in Applications.", buttons: ["Download", "Later"], defaultId: 0, cancelId: 1 }); if (a.response === 0) outside(RELEASES); return; }
  try { await r.downloadPromise; } catch { return; }
  const a = await dialog.showMessageBox({ message: "A new version of Spacebar is ready", buttons: ["Restart now", "Later"], defaultId: 0, cancelId: 1 }); if (a.response === 0) autoUpdater.quitAndInstall();
}
