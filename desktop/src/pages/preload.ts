/* All the site gets to know or do here. */
import { contextBridge, ipcRenderer } from "electron";
import type { SpacebarDesktop, Update } from "../models";

const api: SpacebarDesktop = {
  platform: process.platform,
  local: ipcRenderer.sendSync("local") === true,
  timer: (t) => ipcRenderer.send("timer", String(t)),
  home: () => ipcRenderer.send("home"),
  update: { now: () => ipcRenderer.invoke("update"), on: (heard) => { ipcRenderer.on("update", (_e, what: Update) => heard(what)); }, go: () => ipcRenderer.send("update-go") },
  web: { on: (heard) => { ipcRenderer.on("web-open", (_e, page: number, url: string) => heard(page, url)); } },
};
contextBridge.exposeInMainWorld("spacebarDesktop", api);
