/* All the site gets to know or do here. */
import { contextBridge, ipcRenderer } from "electron";
import type { SpacebarDesktop } from "../models";

const api: SpacebarDesktop = {
  platform: process.platform,
  local: ipcRenderer.sendSync("local") === true,
  timer: (t) => ipcRenderer.send("timer", String(t)),
  home: () => ipcRenderer.send("home"),
};
contextBridge.exposeInMainWorld("spacebarDesktop", api);
