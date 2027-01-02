/* Studio opened for the first time without internet: the site was saved from Home, and /notes was never open while there was a connection, so everything it
   needs has to be in the offline list (scripts/offline-list.mts). Needs a server with a production build:
   node tests/browser-offline-first.mts http://localhost:3198 */
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo, Socket } from "node:net";
import { chrome, wait } from "./chrome.mts";
import { fill, workspace } from "./workspace.mts";

const TO = new URL(process.argv[2] || "http://localhost:3198"), asked: string[] = [], open = new Set<Socket>();
/* the way to the server, which can be shut: for the offline worker too */
const door = http.createServer((q, r) => { asked.push(q.url!); const out = http.request({ host: TO.hostname, port: TO.port, path: q.url, method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode!, a.headers); a.pipe(r); }); out.on("error", () => r.destroy()); q.pipe(out); });
door.on("connection", (s) => { open.add(s); s.on("close", () => open.delete(s)); }); await new Promise<void>((ok) => door.listen(0, ok)); const BASE = `http://localhost:${(door.address() as AddressInfo).port}`;
const B = await chrome(), who = await B.person(), p = await who.page(`${BASE}/robots.txt`);
/* what goes wrong on a page: errors nobody caught, console.error, and scripts and styles that didn't come */
const wrong = () => p.run(() => (window as any).__wrong as string[]);
const WAYS: [what: string, id: string, there: () => unknown][] = [
  ["a note", "nbody", () => /Classical Mechanics describes/.test(document.querySelector("#ed")?.textContent || "")],
  ["a spreadsheet", "nsheet", () => document.querySelector(".sx-name")],
  ["a canvas", "ncanv", () => [...document.querySelectorAll("canvas")].some((c) => c.width > 300 && c.getBoundingClientRect().width > 300)],
];
try {
  await p.send("Page.addScriptToEvaluateOnNewDocument", { source: `(() => { const L = window.__wrong = [], was = console.error; console.error = (...a) => { L.push("console.error: " + a.map((x) => x && x.stack || String(x)).join(" ")); was(...a); };
    addEventListener("error", (e) => { const t = e.target; if (/^https:\\/\\/fonts\\.googleapis\\.com\\//.test(t && t.href)) return; /* not one of the site's own: it does without */ L.push(t && t !== window ? "didn't load: " + (t.src || t.href) : String(e.error && e.error.stack || e.message)); }, true); addEventListener("unhandledrejection", (e) => L.push("nobody caught: " + (e.reason && e.reason.stack || e.reason))); })()` });
  await fill(p, workspace()); await p.size(1280, 820); await p.go(`${BASE}/projects`);
  await p.run(async () => { const r = await navigator.serviceWorker.ready; await new Promise<void>((ok, no) => { navigator.serviceWorker.addEventListener("message", (e) => { if (e.data?.hub !== "offline") return; if (e.data.s === "fail") no(new Error("the site couldn't be saved")); else if (e.data.s !== "going") ok(); }); r.active!.postMessage({ t: "save", all: false }); }); });
  /* the worker itself asks for /notes, to save it. What only the page would ask for was never asked */
  await new Promise<void>((ok) => { door.close(() => ok()); open.forEach((s) => s.destroy()); });
  const failed: string[] = [];
  for (const [what, id, there] of WAYS) {
    p.errors.length = 0; await p.go(`${BASE}/notes?note=${id}`); const came = await p.until(there, what).then(() => true, () => false); await wait(1500);
    const bad = [...new Set([...(await wrong()), ...p.errors])]; if (process.env.SHOTS) await p.shot(`${process.env.SHOTS}/${id}.png`);
    if (came && !bad.length) console.log(`✔ ${what} opens without internet, Studio never opened before`); else failed.push(`${what}: ${came ? "opens" : "doesn't open"}\n    ${bad.join("\n    ")}`);
  }
  assert.ok(!failed.length, failed.join("\n  ")); console.log(`all passed (${B.version})`); await B.close(); process.exit(0);
} catch (e) { console.log(`✖ ${e instanceof Error ? e.message : e}`); await B.close(); process.exit(1); }
