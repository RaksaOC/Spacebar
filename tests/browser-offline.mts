/* The search without internet, and what goes over the line while someone types. Needs a server with a production build (the offline copy is only made there):
   node tests/browser-offline.mts http://localhost:3198
   Everything goes through a door of its own, which writes down each request, the offline worker's too, and can be shut. */
import assert from "node:assert/strict";
import http from "node:http";
import type { AddressInfo, Socket } from "node:net";
import { chrome, wait, type Page } from "./chrome.mts";
import { fill, workspace } from "./workspace.mts";

const TO = new URL(process.argv[2] || "http://localhost:3198"), asked: string[] = [], open = new Set<Socket>();
const door = http.createServer((q, r) => { asked.push(`${q.method} ${q.url}`); const out = http.request({ host: TO.hostname, port: TO.port, path: q.url, method: q.method, headers: q.headers }, (a) => { r.writeHead(a.statusCode!, a.headers); a.pipe(r); }); out.on("error", () => r.destroy()); q.pipe(out); });
door.on("connection", (s) => { open.add(s); s.on("close", () => open.delete(s)); }); await new Promise<void>((ok) => door.listen(0, ok)); const BASE = `http://localhost:${(door.address() as AddressInfo).port}`;
const quiet = async () => { for (let n = -1, same = 0; same < 5;) { await wait(150); same = asked.length === n ? same + 1 : 0; n = asked.length; } };
const B = await chrome(), who = await B.person(), p = await who.page(`${BASE}/robots.txt`);
const names = (q: Page, s: string) => q.run((x: string) => [...document.querySelectorAll(`${x} [role=option]`)].map((e) => e.querySelector("b")?.textContent || e.textContent!.trim()).filter((t) => !/^(Ask AI|New note.*)$/.test(t)), s);
const find = async (q: Page, field: string, list: string, v: string) => { await q.run((s: string) => { const f = document.querySelector<HTMLInputElement>(s)!; f.focus(); f.select(); }, field); await q.type(v); await wait(450); return names(q, list); };
const ALL = [["zzsticky", "Ideas wall"], ["zzslide marker", "Entropy talk"], ["zzdeepcell", "Grade book"], ["zztaskdesc", "Lab report"], ["zzlesson", "Waves lesson"], ["zztranscript", "Lecture recording"], ["principia", "Newton Principia.pdf"]];
try {
  await fill(p, workspace()); await p.size(1280, 820); await p.go(`${BASE}/projects`); await p.run(() => navigator.serviceWorker.ready.then(() => 1)); await p.run(() => navigator.serviceWorker.ready.then((r) => { r.active!.postMessage({ t: "save", all: false }); })); await quiet();
  await p.go(`${BASE}/notes`); await p.until(() => (window as any).HubFind, "Studio, opened once"); await quiet(); /* the notes were written there. Opening it for the first time without internet: browser-offline-first.mts */
  await p.go(`${BASE}/projects`); await p.until(() => (window as any).HomeFind && document.querySelector(".ob"), "Home"); await p.run(() => document.querySelector<HTMLInputElement>("#q")!.focus()); await quiet();
  /* what goes out: two and a half seconds of nothing, and the same with typing */
  let n = asked.length; await wait(2500); const idle = asked.slice(n); n = asked.length; const t = Date.now(); for (const [v, want] of ALL) assert.ok((await find(p, "#q", "#hits", v)).includes(want), `online: ${v}`); await wait(Math.max(0, 2500 - (Date.now() - t))); const typing = asked.slice(n); console.log(`requests: ${idle.length} while idle, ${typing.length} while typing ${ALL.length} searches`, typing); assert.deepEqual(typing, []);
  assert.ok(!asked.some((u) => /\/api\/(files|ask|notes-ai|photo|voice|say|suggest)/.test(u)), "a file or the AI was asked"); const api = [...new Set(asked.map((u) => u.split("?")[0]).filter((u) => /\/api\//.test(u)))]; console.log("api calls in the whole visit:", api.join(", ") || "none");
  /* the door shuts */
  await new Promise<void>((ok) => { door.close(() => ok()); open.forEach((s) => s.destroy()); }); await p.go(`${BASE}/projects`); await p.until(() => (window as any).HomeFind && document.querySelector(".ob"), "Home without internet");
  for (const [v, want] of ALL) { const r = await find(p, "#q", "#hits", v); assert.ok(r.includes(want), `offline: ${v} → ${r}`); } assert.equal(await p.run(() => document.querySelector("#say")!.textContent!.includes("previews")), false); console.log(`✔ Home finds all ${ALL.length} kinds without internet`);
  await find(p, "#q", "#hits", "zzdeepcell"); await p.press("Enter"); await p.until(() => document.querySelector<HTMLInputElement>(".sx-name")?.value === "C639", "the cell, without internet"); console.log("✔ a result opens at its cell without internet");
  await p.run(() => document.querySelector<HTMLElement>('#tree-head [data-th="more"]')!.click()); await p.until(() => { const b = [...document.querySelectorAll<HTMLElement>(".mi")].find((e) => e.textContent === "Search"); b?.click(); return b; }, "Search"); for (const [v, want] of ALL) { const r = await find(p, "dialog.fd input", ".fd-l", v); assert.ok(r.includes(want), `Studio offline: ${v} → ${r}`); } console.log(`✔ Studio finds all ${ALL.length} kinds without internet`);
  assert.deepEqual(p.errors, []); console.log(`all passed (${B.version})`); await B.close(); process.exit(0);
} catch (e) { console.log(`✖ ${e instanceof Error ? e.message : e}`, p.errors); await B.close(); process.exit(1); }
