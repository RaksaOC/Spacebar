import type { BrowserWindow, Tray } from "electron";
import type { SignInAsked, Update } from "../models";

/** What the parts of the app share while it runs. local: without an account, see local.ts. update: a newer app is ready, see updates.ts. */
export const state: { win: BrowserWindow | null; tray: Tray | null; asked: SignInAsked | null; quitting: boolean; local: boolean; update: Update } = { win: null, tray: null, asked: null, quitting: false, local: false, update: "" };
