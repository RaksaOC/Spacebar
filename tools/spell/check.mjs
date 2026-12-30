/* Does the checker in notes find what it should, and leave good text alone? Runs the built public/viewers/spell.js outside the browser.
   node tools/spell/check.mjs [cases.txt] [part/of]: part/of runs only a share of the cases, so several can run side by side */
import fs from "node:fs";
const ROOT = new URL("../../public/", import.meta.url), file = process.argv[2] || new URL("./cases.txt", import.meta.url), [part, of] = (process.argv[3] || "0/1").split("/").map(Number);
const real = globalThis.fetch, blobs = new Map(), asks = new Map(); let n = 0, up, down; const ready = new Promise((a, b) => { up = a; down = b; });
URL.createObjectURL = (b) => { const u = "blob:x/" + ++n; blobs.set(u, b); return u; }; URL.revokeObjectURL = () => {};
globalThis.fetch = async (u, o) => { u = String(u.url || u); return blobs.has(u) ? new Response(blobs.get(u), { headers: { "content-type": "application/wasm" } }) : u.startsWith("/viewers/") ? new Response(fs.readFileSync(new URL("." + u, ROOT))) : real(u, o); };
globalThis.self = globalThis; globalThis.onmessage = null; globalThis.location ??= { href: "http://localhost/viewers/spell.js" };
globalThis.postMessage = (d) => { if (d.ready) up(); else if (d.fail) down(new Error("the engine did not start")); else asks.get(d.id)(d.res); };
await import(new URL("viewers/spell.js", ROOT)); await ready;
const check = (texts) => new Promise((r) => { asks.set(++n, r); globalThis.onmessage({ data: { id: n, texts } }); });
const L = fs.readFileSync(file, "utf8").split(/\r?\n/).filter((x) => x && x[0] !== "#").filter((_, i) => i % of === part); let bad = 0;
for (const x of L) {
  const good = x.startsWith("= "), [t, want] = good ? [x.slice(2)] : x.split(" => "), [r] = await check([t]);
  const ok = good ? !r.length : r.some((m) => want === "-" || m.r[0] === want); if (!ok) { bad++; console.log((good ? "WRONGLY MARKED  " : "MISSED  ") + t + (good ? "" : "  want " + want) + "  got " + (r.map((m) => t.slice(m.s, m.e) + " > " + m.r.join("/")).join("; ") || "nothing")); }
}
console.log(L.length - bad + "/" + L.length + " right"); process.exit(bad ? 1 : 0);
