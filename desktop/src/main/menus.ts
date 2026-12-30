/* The menu, and the timer by the clock. */
import path from "node:path";
import { app, ipcMain, Menu, nativeImage, Tray, webContents } from "electron";
import { APP, MAC, offlinePage, ours, outside, QUICK, ROOT } from "./config";
import { state } from "./state";
import { update, updates } from "./updates";
import { isWeb } from "./web";
import { front, newNote, open } from "./windows";

export function menus(): void {
  const to = (p: string) => () => front().loadURL(APP + p), hist = (d: number) => () => { const at = webContents.getFocusedWebContents(), h = at && isWeb(at) ? at.navigationHistory : state.win && state.win.webContents.navigationHistory; if (h) d < 0 ? h.canGoBack() && h.goBack() : h.canGoForward() && h.goForward(); };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(MAC ? [{ role: "appMenu" } as const] : []),
    { label: "File", submenu: [{ label: "New Note", accelerator: "CommandOrControl+N", click: newNote }, { label: "New Window", accelerator: "CommandOrControl+Shift+N", click: () => open() }, { type: "separator" }, { role: MAC ? "close" : "quit" }] },
    { role: "editMenu" },
    { label: "View", submenu: [{ role: "reload" }, { type: "separator" }, { role: "resetZoom" }, { role: "zoomIn" }, { role: "zoomOut" }, { type: "separator" }, { role: "togglefullscreen" }, ...(app.isPackaged ? [] : [{ role: "toggleDevTools" } as const])] },
    { label: "Go", submenu: [{ label: "Back", accelerator: MAC ? "Command+[" : "Alt+Left", click: hist(-1) }, { label: "Forward", accelerator: MAC ? "Command+]" : "Alt+Right", click: hist(1) }, { type: "separator" }, { label: "Projects", click: to("/projects") }, { label: "Notes", click: to("/notes") }, { label: "Lessons", click: to("/lessons") }] },
    { role: "windowMenu" },
    { role: "help", submenu: [{ label: "Questions", click: () => outside("https://spacebar.chanraksa.com/faq") }, { label: "Check for Updates", click: () => updates(true) }] },
  ]));
  const img = nativeImage.createFromPath(path.join(ROOT, "icons", MAC ? "trayTemplate.png" : "tray.png")); if (MAC) img.setTemplateImage(true);
  const tray = state.tray = new Tray(img); tray.setToolTip("Spacebar");
  tray.setContextMenu(Menu.buildFromTemplate([{ label: "Open Spacebar", click: () => front() }, { label: "New Note", accelerator: QUICK, click: newNote }, { type: "separator" }, { role: "quit" }]));
  if (!MAC) tray.on("click", () => front());
}

/** What the site may tell the app. */
export function listen(): void {
  ipcMain.on("timer", (e, t: unknown) => {
    const tray = state.tray;
    if (!tray || !e.senderFrame || !ours(e.senderFrame.url) || typeof t !== "string" || !/^[\d:]{0,8}$/.test(t)) return;
    if (MAC) tray.setTitle(t, { fontType: "monospacedDigit" }); else tray.setToolTip(t ? `Spacebar, ${t} left` : "Spacebar");
  });
  ipcMain.on("local", (e) => { e.returnValue = state.local && !!e.senderFrame && ours(e.senderFrame.url); });
  ipcMain.handle("update", (e) => (e.senderFrame && ours(e.senderFrame.url) ? state.update : ""));
  ipcMain.on("update-go", (e) => { if (e.senderFrame && ours(e.senderFrame.url)) update(); });
  ipcMain.on("home", (e) => { if (e.senderFrame && e.senderFrame.url === offlinePage) e.sender.loadURL(`${APP}/projects`); });
}
