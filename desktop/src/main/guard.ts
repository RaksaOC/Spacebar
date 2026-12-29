import { app, BrowserWindow, clipboard, dialog, Menu, type MenuItemConstructorOptions } from "electron";
import { offlinePage, ours, outside } from "./config";
import { signIn } from "./sign-in";
import { state } from "./state";
import { attach, browse, isWeb } from "./web";
import { PREFS } from "./windows";

/* every window and everything in it: this site stays here, any other address goes to the browser */
export const guard = (): void => void app.on("web-contents-created", (_e, c) => {
  menu(c); if (isWeb(c)) return browse(c);
  const go = (e: Electron.Event<Electron.WebContentsWillNavigateEventParams>): void => {
    if (!e.isMainFrame) return; const u = e.url;
    if (ours(u) && new URL(u).pathname === "/api/auth/login") { e.preventDefault(); return signIn(); }
    if (ours(u) || u.startsWith("file:") && u === offlinePage) return;
    e.preventDefault(); outside(u);
  };
  c.on("will-navigate", go); c.on("will-redirect", go);
  c.on("will-attach-webview", (e, prefs, params) => (ours(c.getURL()) ? attach(e, prefs, params) : e.preventDefault()));
  c.setWindowOpenHandler(({ url }) => {
    if (url === "about:blank" || ours(url)) return { action: "allow", overrideBrowserWindowOptions: { backgroundColor: "#0e0e0e", webPreferences: PREFS } };
    outside(url); return { action: "deny" };
  });
  c.on("will-prevent-unload", (e) => {
    const n = dialog.showMessageBoxSync(BrowserWindow.fromWebContents(c)!, { type: "question", message: "Leave this page?", detail: "Something is still being saved or recorded.", buttons: ["Leave", "Stay"], defaultId: 1, cancelId: 1 });
    if (n === 0) e.preventDefault(); else state.quitting = false;
  });
  /* no connection and nothing saved yet (after the first visit the site's own offline copy answers) */
  c.on("did-fail-load", (_x, code, _d, _u, main) => { if (main && code !== -3) c.loadURL(offlinePage); });
});

function menu(c: Electron.WebContents): void {
  c.on("context-menu", (_x, p) => {
    const has = (k: keyof Electron.EditFlags): boolean => p.editFlags[k], m: MenuItemConstructorOptions[] = [];
    if (p.misspelledWord) { for (const w of p.dictionarySuggestions.slice(0, 5)) m.push({ label: w, click: () => c.replaceMisspelling(w) }); m.push({ label: "Add to dictionary", click: () => c.session.addWordToSpellCheckerDictionary(p.misspelledWord) }, { type: "separator" }); }
    if (p.linkURL) m.push({ label: "Copy link", click: () => clipboard.writeText(p.linkURL) }, { type: "separator" });
    if (p.isEditable) m.push({ role: "cut", enabled: has("canCut") }, { role: "copy", enabled: has("canCopy") }, { role: "paste", enabled: has("canPaste") }, { role: "selectAll" }); else if (p.selectionText) m.push({ role: "copy" });
    if (m.length) Menu.buildFromTemplate(m).popup();
  });
}
