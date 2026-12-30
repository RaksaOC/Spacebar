import { BrowserWindow, session, type Session, type WebContents, type WebPreferences } from "electron";
import { outside } from "./config";

const PART = "persist:web", MAY = new Set(["fullscreen", "clipboard-sanitized-write"]);
const SAFE: WebPreferences = { preload: undefined, nodeIntegration: false, nodeIntegrationInSubFrames: false, nodeIntegrationInWorker: false, contextIsolation: true, sandbox: true, webSecurity: true, allowRunningInsecureContent: false, webviewTag: false };
const http = (u: string): boolean => /^https?:\/\//i.test(u);

const pages = (): Session => session.fromPartition(PART);
export const isWeb = (c: WebContents): boolean => c.session === pages();

export function webPermissions(): void {
  pages().setPermissionCheckHandler((_c, what) => MAY.has(what));
  pages().setPermissionRequestHandler((_c, what, done) => done(MAY.has(what)));
}

/** The last word on what a page in the split view may be: whatever the site asks for, it gets its own storage and nothing of the app. */
export function attach(e: Electron.Event, prefs: WebPreferences, params: Record<string, string>): void {
  if (params.partition !== PART || !http(params.src)) return e.preventDefault();
  Object.assign(prefs, SAFE, { partition: PART }); delete prefs.preload;
}

export function browse(c: WebContents): void {
  const go = (e: Electron.Event<Electron.WebContentsWillNavigateEventParams>): void => { if (!e.isMainFrame || http(e.url) || e.url === "about:blank") return; e.preventDefault(); if (e.url.startsWith("mailto:")) outside(e.url); };
  c.on("will-navigate", go); c.on("will-redirect", go);
  c.on("will-attach-webview", (e) => e.preventDefault());
  c.on("will-prevent-unload", (e) => e.preventDefault());
  c.on("login", (e, _d, _i, done) => { e.preventDefault(); done(); });
  c.on("select-client-certificate", (e, _u, _l, done) => { e.preventDefault(); (done as (x?: Electron.Certificate) => void)(); });
  c.setWindowOpenHandler(({ url, disposition }) => {
    const host = c.hostWebContents as WebContents | undefined, parent = BrowserWindow.fromWebContents(host ?? c) ?? undefined;
    if (disposition === "new-window" && (http(url) || url === "about:blank")) return { action: "allow", overrideBrowserWindowOptions: { parent, autoHideMenuBar: true, webPreferences: SAFE } };
    if (http(url)) { if (host) host.send("web-open", c.id, url); else void c.loadURL(url).catch(() => { /* the page says so */ }); }
    return { action: "deny" };
  });
}
