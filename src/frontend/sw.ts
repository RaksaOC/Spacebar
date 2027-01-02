/* Spacebar without internet. Online, every page and script still comes from the server first, so nobody is stuck on an old version;
   the saved copy is used when there's no connection (or it takes over 4 seconds). /api/ is never saved: accounts, AI and
   shared notes always go to the server. offline.ts asks for the full set of files; offline.json says what they are. */
/** Where a file lives on the site, like /notes.html. */
type Path = string;
/** A row of offline.json: a file's address, a hash of what is in it, and its size. */
type Row = [path: Path, hash: string, bytes: number];
interface FileList { core: Row[]; extra: Row[] }
/** What the pages hear while the site is being saved. */
type Progress = { s: "fail" } | { s: "going"; done: number; total: number } | { s: "part" | "done"; all: boolean };

const worker = self as unknown as ServiceWorkerGlobalScope;
const PAGES = "hub-pages", CDN = "hub-cdn", KEEP = new Set([PAGES, CDN]);
const CDN_HOST = /^https:\/\/(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net\/npm)\//;
const FIXED = /^\/(viewers\/(chunks|katex|harper)|lab3d\/scenes\/chunks)\//; // named by their content: they never change
const MATHJAX = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js";

worker.addEventListener("install", (e) => { e.waitUntil(caches.open(PAGES).then((c) => c.addAll(["/offline.html", "/favicon.svg", "/logo.svg"])).then(() => worker.skipWaiting())); });
worker.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => /^hub-(pages|cdn)/.test(k) && !KEEP.has(k)).map((k) => caches.delete(k)))).then(() => worker.clients.claim())); });

/* a page is saved under its file's name (/notes is notes.html, /lessons is index.html) and asked for by its address: the answer to the file's
   name is a redirect, and a browser refuses to open one of those from here */
const LONE = /^\/(offline|runner|share|phone|carry)\.html$/;
const keyOf = (url: URL): Path => (/^\/[\w-]+$/.test(url.pathname) ? (url.pathname === "/lessons" ? "/index" : url.pathname) + ".html" : url.pathname);
const askFor = (key: Path): Path => (LONE.test(key) ? key : key === "/index.html" ? "/lessons" : key.replace(/^(\/[\w-]+)\.html$/, "$1"));
const good = (res: Response | undefined) => (res && !res.redirected ? res : null);
const put = async (name: string, key: Path, res: Response) => { try { await (await caches.open(name)).put(key, res); } catch { /* out of space: carry on without */ } };

worker.addEventListener("fetch", (e) => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET" || r.headers.has("range")) return;
  if (CDN_HOST.test(r.url)) { e.respondWith(cdn(r)); return; }
  if (url.origin !== location.origin || /^\/(api|_next)\//.test(url.pathname) || url.pathname === "/sw.js" || url.pathname === "/offline.json" || url.pathname === "/version.json" || url.pathname.startsWith("/viewers/tiny/")) return; // tiny.js keeps its own copy
  if (/^\/([sp]\/|admin|connect|login|\.well-known)/.test(url.pathname)) { if (r.mode === "navigate") e.respondWith(fetch(r).catch(() => caches.match("/offline.html") as Promise<Response>)); return; }
  e.respondWith(FIXED.test(url.pathname) ? saved(r, url) : fresh(r, url, e));
});

/* fonts and MathJax: the saved copy first */
async function cdn(r: Request): Promise<Response> {
  const hit = await caches.match(r.url, { cacheName: CDN }); if (hit) return hit;
  try { const res = await fetch(r.url, { mode: "cors", credentials: "omit" }); if (res.ok) await put(CDN, r.url, res.clone()); return res; } catch { return fetch(r); }
}
async function saved(r: Request, url: URL): Promise<Response> {
  const hit = await caches.match(url.pathname, { cacheName: PAGES }); if (hit) return hit;
  const res = await fetch(r); if (res.ok && res.type === "basic") await put(PAGES, url.pathname, res.clone()); return res;
}
async function fresh(r: Request, url: URL, e: FetchEvent): Promise<Response> {
  const key = keyOf(url), copy = () => caches.match(key, { cacheName: PAGES }).then(good);
  const net = fetch(r).then((res) => { if (res.status === 200 && res.type === "basic" && !res.redirected) e.waitUntil(put(PAGES, key, res.clone())); return res; });
  net.catch(() => {});
  try {
    const first = await Promise.race([net, new Promise<null>((ok) => setTimeout(ok, 4000, null))]);
    return first || (await copy()) || (await net);
  } catch {
    return (await copy()) || (r.mode === "navigate" ? (await caches.match("/offline.html"))! : Response.error());
  }
}

/* ---------- save the whole site ---------- */
let busy: Promise<void> | null = null;
worker.addEventListener("message", (e) => {
  if (!e.data || e.data.t !== "save") return;
  const job = busy || (busy = save(!!e.data.all).finally(() => { busy = null; }));
  e.waitUntil(job.catch(() => {}));
});
const tell = async (m: Progress) => { for (const c of await worker.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ hub: "offline", ...m }); };
async function save(all: boolean): Promise<void> {
  const res = await fetch("/offline.json", { cache: "no-store" }); if (!res.ok) return tell({ s: "fail" });
  const list: FileList = await res.json(), c = await caches.open(PAGES), had: Record<Path, string> = await c.match("/__saved").then((x) => (x ? x.json() : {})).catch(() => ({}));
  const want = all ? list.core.concat(list.extra) : list.core, todo: [Path, string][] = []; let done = 0, bad = 0;
  for (const [p, h] of want) if (had[p] !== h || !good(await c.match(p))) todo.push([p, h]);
  const note = () => c.put("/__saved", new Response(JSON.stringify(had), { headers: { "content-type": "application/json" } }));
  if (!(await caches.match(MATHJAX, { cacheName: CDN }))) await cdn(new Request(MATHJAX)).catch(() => {});
  await Promise.all([0, 1, 2].map(async () => {
    for (let x: [Path, string] | undefined; (x = todo.shift()); ) {
      try { const r = await fetch(askFor(x[0]), { cache: "no-cache" }); if (!r.ok || r.redirected) throw 0; await c.put(x[0], r); had[x[0]] = x[1]; } catch { bad++; if (bad > 8) todo.length = 0; }
      done++; if (done % 10 === 0) { await tell({ s: "going", done, total: done + todo.length }); if (done % 40 === 0) await note(); }
    }
  }));
  const names = new Set(list.core.concat(list.extra).map((r) => r[0])); for (const p of Object.keys(had)) if (!names.has(p)) { delete had[p]; await c.delete(p); }
  await note(); await tell({ s: bad ? "part" : "done", all });
}
