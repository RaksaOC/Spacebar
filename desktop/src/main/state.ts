import type { BrowserWindow, Tray } from "electron";
import type { SignInAsked } from "../models";

/** What the parts of the app share while it runs. */
export const state: { win: BrowserWindow | null; tray: Tray | null; asked: SignInAsked | null; quitting: boolean } = { win: null, tray: null, asked: null, quitting: false };
