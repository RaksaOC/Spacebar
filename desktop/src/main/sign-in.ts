/* Google refuses windows like this one, so the browser does it and hands over a code that only works here. */
import { createHash, randomBytes } from "node:crypto";
import { dialog, session, shell } from "electron";
import { APP, TEST } from "./config";
import { settle } from "./local";
import { state } from "./state";
import { front } from "./windows";

export function signIn(): void {
  state.asked = { verifier: randomBytes(32).toString("base64url"), until: Date.now() + 15 * 60_000 };
  const to = `${APP}/login?desktop=${createHash("sha256").update(state.asked.verifier).digest("base64url")}`; if (TEST) console.log(to); else shell.openExternal(to);
}
export async function link(url: string): Promise<void> {
  const code = (/^spacebar:\/\/signin\/?\?code=([\w-]{43})$/.exec(url || "") || [])[1]; front(); if (!code) return;
  const a = state.asked; state.asked = null;
  if (a && a.until > Date.now()) {
    const r = await session.defaultSession.fetch(`${APP}/api/auth/desktop`, { method: "POST", credentials: "include", headers: { "content-type": "application/json", origin: APP }, body: JSON.stringify({ do: "take", code, verifier: a.verifier }) }).catch(() => null);
    if (r && r.ok) await settle();
    if (r && r.ok) return void state.win!.loadURL(`${APP}/projects`);
  }
  dialog.showMessageBox(state.win!, { type: "info", message: "That sign-in has run out", detail: "Start again from here.", buttons: ["OK"] });
}
