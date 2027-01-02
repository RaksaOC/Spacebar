/* Drives the Chrome of this computer for the browser tests: a profile of its own that is thrown away, no packages. CHROME says where it is when it isn't in the usual place. */
import { spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

const AT = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium"].find((f) => f && existsSync(f));
type Any = Record<string, any>;
const SENT = "__sent"; /* what the page calls when it would have sent something */
export const wait = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms));

export interface Page {
  run: <T = any>(fn: string | ((...a: any[]) => T | Promise<T>), ...args: unknown[]) => Promise<T>;
  go: (url: string) => Promise<void>;
  until: (fn: string | ((...a: any[]) => unknown), what: string, ...args: unknown[]) => Promise<any>;
  press: (key: string, more?: Any) => Promise<void>;
  type: (text: string) => Promise<void>;
  tap: (selector: string) => Promise<void>;
  size: (w: number, h: number, phone?: boolean) => Promise<void>;
  look: (o: { dark?: boolean; calm?: boolean }) => Promise<void>;
  offline: (on: boolean) => Promise<void>;
  slow: (times: number) => Promise<void>;
  shot: (file: string) => Promise<void>;
  send: (method: string, params?: Any) => Promise<Any>;
  /** Answers every request to such an address in the page itself, and, should one come from somewhere else, on its way out of the browser. So it never reaches a server. What was sent is in the list that comes back. */
  stub: (pattern: string, body: string) => Promise<string[]>;
  asked: string[];
  errors: string[];
  close: () => Promise<void>;
}

export async function chrome(): Promise<{ person: () => Promise<{ page: (url: string) => Promise<Page>; close: () => Promise<void> }>; close: () => Promise<void>; version: string }> {
  if (!AT) throw new Error("Chrome isn't here. Say where it is: CHROME=/path/to/chrome");
  const dir = await mkdtemp(path.join(tmpdir(), "spacebar-test-")), child = spawn(AT, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${dir}`, "--no-first-run", "--no-default-browser-check", "--use-mock-keychain", "--password-store=basic", "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1" /* nothing but this computer: the pages ask Google for their fonts, and a test would wait for that, and tell it about every page */, "--disable-background-networking", "--disable-component-update", "--disable-sync", "--mute-audio", "--disable-renderer-backgrounding", "--disable-backgrounding-occluded-windows", "--disable-background-timer-throttling", "about:blank"], { stdio: "ignore" });
  process.once("exit", () => { if (child.exitCode === null && !child.signalCode) child.kill("SIGKILL"); try { rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); } catch { /* it still writes in it */ } }); /* also when a test breaks off: nothing of it keeps running */
  let port = ""; for (let i = 0; i < 100 && !port; i++) { await wait(100); port = await readFile(path.join(dir, "DevToolsActivePort"), "utf8").catch(() => ""); } if (!port) throw new Error("Chrome didn't start");
  const [n, at] = port.trim().split("\n"), ws = new WebSocket(`ws://127.0.0.1:${n}${at}`), calls = new Map<number, [(v: Any) => void, (e: Error) => void, string]>(), heard = new Map<string, (m: string, p: Any) => void>(); let id = 0;
  await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
  ws.onmessage = (e) => { const m = JSON.parse(String(e.data)) as Any; if (m.id) { const c = calls.get(m.id); calls.delete(m.id); if (m.error) c?.[1](new Error(`${c[2]}: ${m.error.message}`)); else c?.[0](m.result); } else heard.get(m.sessionId)?.(m.method, m.params); };
  const send = (method: string, params: Any = {}, sessionId?: string): Promise<Any> => new Promise((ok, no) => { calls.set(++id, [ok, no, method]); ws.send(JSON.stringify({ id, method, params, sessionId })); });

  async function page(browserContextId: string, url: string): Promise<Page> {
    const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId }), { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true }), to = (m: string, p?: Any) => send(m, p, sessionId), asked: string[] = [], errors: string[] = [], answers: [RegExp, string, string[]][] = []; let loaded = () => {};
    heard.set(sessionId, (m, p) => { if (m === "Network.requestWillBeSent") asked.push(`${p.request.method} ${p.request.url}`); if (m === "Runtime.exceptionThrown") errors.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text); if (m === "Page.loadEventFired") loaded(); if (m === "Runtime.bindingCalled" && p.name === SENT) { const [n, what, body] = JSON.parse(p.payload); answers[n][2].push(body); asked.push(what); } if (m === "Fetch.requestPaused") { const a = answers.find((x) => x[0].test(p.request.url)); a?.[2].push(p.request.postData || ""); void to("Fetch.fulfillRequest", { requestId: p.requestId, responseCode: a ? 200 : 404, responseHeaders: [{ name: "Content-Type", value: "text/event-stream" }], body: Buffer.from(a?.[1] || "").toString("base64") }).catch(() => {}); } });
    await Promise.all(["Page.enable", "Runtime.enable", "Network.enable"].map((m) => to(m))); await to("Emulation.setFocusEmulationEnabled", { enabled: true }); /* several pages at a time, and each works as the one in front */
    const P: Page = {
      asked, errors, send: to,
      async run(fn, ...args) { const r = await to("Runtime.evaluate", { expression: typeof fn === "string" ? fn : `(${fn})(...${JSON.stringify(args)})`, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; },
      async go(u) { const p = new Promise<void>((ok) => { loaded = ok; }); await to("Page.navigate", { url: u }); await Promise.race([p, new Promise<void>((ok) => setTimeout(ok, 20000).unref())]); },
      async until(fn, what, ...args) { for (let i = 0; i < 200; i++) { const v = await P.run(fn, ...args).catch(() => null); if (v) return v; await wait(50); } throw new Error(`never happened: ${what}`); },
      async press(key, more = {}) { const codes: Any = { Enter: 13, Escape: 27, ArrowDown: 40, ArrowUp: 38, ArrowLeft: 37, ArrowRight: 39, Tab: 9, Backspace: 8 }, k = { key, code: key, windowsVirtualKeyCode: codes[key] || key.toUpperCase().charCodeAt(0), ...(key === "Enter" ? { text: "\r" } : {}), ...more }; await to("Input.dispatchKeyEvent", { type: "keyDown", ...k }); await to("Input.dispatchKeyEvent", { type: "keyUp", ...k, text: undefined }); },
      async type(text) { for (const c of text) await to("Input.insertText", { text: c }); },
      async tap(sel) { const b = await P.until(async (s: string) => { const e = document.querySelector(s), at = () => { const r = e!.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }; if (!e || !e.getBoundingClientRect().width) return null; e.scrollIntoView({ block: "nearest" }); const a = at(); await new Promise((ok) => setTimeout(ok, 200)); const z = at(); return a.x === z.x && a.y === z.y && z; /* it stands still, as for a finger: Home starts to glide a moment after it was scrolled */ }, sel, sel); await to("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [b] }); await to("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); },
      async size(width, height, phone = false) { await to("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone }); await to("Emulation.setTouchEmulationEnabled", { enabled: phone }); },
      async look({ dark, calm }) { await to("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }, { name: "prefers-reduced-motion", value: calm ? "reduce" : "no-preference" }] }); },
      async offline(on) { await to("Network.emulateNetworkConditions", { offline: on, latency: 0, downloadThroughput: -1, uploadThroughput: -1 }); },
      async slow(rate) { await to("Emulation.setCPUThrottlingRate", { rate }); },
      async stub(pattern, body) {
        const got: string[] = [], n = answers.push([new RegExp(pattern), body, got]) - 1, source = `(() => { const was = window.fetch, mine = new RegExp(${JSON.stringify(pattern)}); window.fetch = (u, o) => { const url = new URL(u.url || u, location.href).href; if (!mine.test(url)) return was.call(window, u, o); if (o?.signal?.aborted) return Promise.reject(o.signal.reason); ${SENT}(JSON.stringify([${n}, (o?.method || "GET") + " " + url, String(o?.body || "")])); return Promise.resolve(new Response(${JSON.stringify(body)}, { headers: { "Content-Type": "text/event-stream" } })); }; })()`;
        await to("Runtime.addBinding", { name: SENT }); await to("Page.addScriptToEvaluateOnNewDocument", { source }); await P.run(source); await to("Fetch.enable", { patterns: answers.map((a) => ({ urlPattern: `*${a[0].source}*` })) }); return got;
      },
      async shot(file) { await writeFile(file, Buffer.from((await to("Page.captureScreenshot", { format: "png" })).data, "base64")); },
      async close() { heard.delete(sessionId); await send("Target.closeTarget", { targetId }); },
    };
    await P.go(url); return P;
  }
  return {
    version: (await send("Browser.getVersion")).product,
    async person() { const { browserContextId } = await send("Target.createBrowserContext"); return { page: (url) => page(browserContextId, url), /* all of their pages */ async close() { await send("Target.disposeBrowserContext", { browserContextId }).catch(() => {}); } }; },
    async close() { ws.close(); child.kill(); await new Promise((ok) => child.once("exit", ok)); await rm(dir, { recursive: true, force: true, maxRetries: 5 }).catch(() => {}); },
  };
}
