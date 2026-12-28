/* Spacebar for the desktop: a window around the live site, so a push to main updates this too. Only what a browser can't do is here:
   signing in with Google through the person's own browser, the menu, the shortcut for a new note, the timer by the clock, and updates of this shell.
   The pages are the site's and get nothing from this computer except the few things in preload.ts. */
import path from "node:path";
import { app, globalShortcut } from "electron";
import { MAC, QUICK } from "./config";
import { guard } from "./guard";
import { listen, menus } from "./menus";
import { permissions } from "./permissions";
import { link } from "./sign-in";
import { state } from "./state";
import { updates } from "./updates";
import { front, newNote, open } from "./windows";

guard(); listen();

if (!app.requestSingleInstanceLock()) app.quit();
else {
  if (app.isPackaged) app.setAsDefaultProtocolClient("spacebar"); else app.setAsDefaultProtocolClient("spacebar", process.execPath, [path.resolve(process.argv[1] || ".")]);
  let early = process.argv.find((a) => a.startsWith("spacebar://"));
  app.on("open-url", (e, u) => { e.preventDefault(); if (app.isReady()) link(u); else early = u; });
  app.on("second-instance", (_e, argv) => { const u = argv.find((a) => a.startsWith("spacebar://")); if (u) link(u); else front(); });
  app.on("activate", () => front());
  app.on("before-quit", () => { state.quitting = true; });
  app.on("window-all-closed", () => { if (!MAC || state.quitting) app.quit(); });
  app.on("will-quit", () => globalShortcut.unregisterAll());
  app.whenReady().then(() => {
    if (process.platform === "win32") app.setAppUserModelId("com.chanraksa.spacebar");
    permissions(); menus(); open(); globalShortcut.register(QUICK, newNote);
    if (early) link(early); setTimeout(() => updates(false), 15_000);
  });
}
