/* Working on this computer. Without an account, Spacebar's own pages come from the app itself (build/site, made by scripts/site.mts) and nothing goes
   to its server. They keep the address of the site, so what someone made stays where it is when they sign in, and then syncs to their account:
   from that moment on the pages come from the live site, as before. A sign-in cookie is what decides.

   How: a small server inside the app answers for a few addresses, and the windows are told to go through it for those (setProxy). Its certificate is
   made fresh at every start, never leaves memory, and only this app accepts it, for those addresses. Every other site is loaded as always, so the rules
   that keep sites apart are the browser's own. (Not protocol.handle: with that, a web page beside a note could read any other site.)
     our own address      a file of build/site, with the headers the site gives it. /api has only what works here; the rest says "signed out"
     signing in           the only thing that asks the real server, from the page /login
     fonts and the CDN    from build/site; the languages for running code still come from the CDN, when code is run */
import { createHash, generateKeyPairSync, randomBytes, sign } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import type { AddressInfo } from "node:net";
import path from "node:path";
import type { Duplex, Readable } from "node:stream";
import { app, net, session } from "electron";
import { canFrame } from "../../../src/backend/core/frame";
import { fetchPage, fetchPicture } from "../../../src/backend/core/net";
import { picturesOf } from "../../../src/backend/notes/pictures";
import type { Site } from "../models";
import { APP, ROOT } from "./config";
import { state } from "./state";

const HERE = path.join(ROOT, "build", "site"), COOKIE = /^(hub_sid|hub_session)$/, COOKIES = /(^|;\s*)(hub_sid|hub_session)=[^;]/;
const TYPES: Record<string, string> = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", map: "application/json", txt: "text/plain; charset=utf-8", svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", avif: "image/avif", gif: "image/gif", ico: "image/x-icon", woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", mp3: "audio/mpeg", m4a: "audio/mp4", ogg: "audio/ogg", wav: "audio/wav", mp4: "video/mp4", webm: "video/webm", wasm: "application/wasm", glb: "model/gltf-binary", pdf: "application/pdf" };
/** The site on this computer while working on it (npm run local): a browser never sends that address through anything, so it is always the live one. */
const DEV = /^(localhost|127\.0\.0\.1)$/.test(new URL(APP).hostname);
let site: Site | null = null;
const packed = (): Site => site ??= JSON.parse(fs.readFileSync(path.join(HERE, "site.json"), "utf8")) as Site;

/** What goes back to a page. */
interface Answer { status: number; headers: Record<string, string | string[]>; body?: string | Buffer | Readable }
/** What a page asks for. */
interface Ask { method: string; url: URL; headers: http.IncomingHttpHeaders; body(): Promise<Buffer> }
const json = (o: unknown, status = 200): Answer => ({ status, headers: { "content-type": "application/json" }, body: JSON.stringify(o) });
const none = (status = 404): Answer => ({ status, headers: {} });
const goTo = (to: string): Answer => ({ status: 307, headers: { location: to } });
/** The answer the server gives when nobody is signed in: the pages show their "Sign in" for it. */
const OUT = (): Answer => json({ error: "signed out" }, 401);

/** A file of build/site, whole or the part that was asked for. Never one outside it. */
async function file(folder: string, name: string, q: Ask, headers: Record<string, string> = {}): Promise<Answer> {
  const root = path.join(HERE, folder), at = path.join(root, path.normalize(`/${name}`));
  if (name.includes("\0") || !at.startsWith(root + path.sep)) return none();
  const size = await fs.promises.stat(at).then((s) => (s.isFile() ? s.size : -1), () => -1); if (size < 0) return none();
  const h: Record<string, string> = { "content-type": TYPES[path.extname(at).slice(1).toLowerCase()] ?? "application/octet-stream", "x-content-type-options": "nosniff", "accept-ranges": "bytes", ...(at.endsWith(".html") ? {} : { "cache-control": "private, max-age=31536000, immutable" }), ...headers };
  const part = /^bytes=(\d*)-(\d*)$/.exec(q.headers.range ?? ""); let from = 0, to = size - 1, status = 200;
  if (part && (part[1] || part[2])) {
    if (part[1]) { from = +part[1]; if (part[2]) to = Math.min(to, +part[2]); } else from = Math.max(0, size - +part[2]);
    if (from > to) return { status: 416, headers: { "content-range": `bytes */${size}` } };
    status = 206; h["content-range"] = `bytes ${from}-${to}/${size}`;
  }
  h["content-length"] = String(Math.max(0, to - from + 1));
  return { status, headers: h, body: q.method === "HEAD" || !size ? undefined : fs.createReadStream(at, { start: from, end: to }) };
}

/** From the real server. A session of its own, which doesn't go through here and keeps nothing: a cookie in the answer is for the page. */
async function relay(q: Ask): Promise<Answer> {
  const body = /^(GET|HEAD)$/.test(q.method) ? null : await q.body();
  return new Promise((ok, no) => {
    const r = net.request({ url: q.url.href, method: q.method, session: session.fromPartition("relay"), credentials: "omit", redirect: "manual" });
    for (const [k, v] of Object.entries(q.headers)) if (/^(accept|accept-language|content-type|origin|user-agent|range|if-none-match|if-modified-since)$/.test(k) && typeof v === "string") r.setHeader(k, v);
    const heads = (h: Record<string, string | string[]>): Answer["headers"] => Object.fromEntries(Object.entries(h).filter(([k]) => !/^(content-encoding|content-length|transfer-encoding|connection|keep-alive|alt-svc)$/i.test(k)));
    r.on("redirect", (status, _m, to, h) => { ok({ status, headers: { ...heads(h), location: to } }); r.abort(); });
    r.on("response", (res) => ok({ status: res.statusCode, headers: heads(res.headers), body: res as unknown as Readable }));
    r.on("error", no); if (body?.length) r.write(body); r.end();
  });
}

/** What the pages ask the server for. Only our own pages get an answer: a lesson runs without an origin, and a web page beside a note has its own. */
async function api(q: Ask): Promise<Answer> {
  const p = q.url.pathname.slice(4), post = q.method === "POST", from = q.headers.origin;
  if (from ? from !== APP : post) return json({ error: "forbidden" }, 403);
  if (p === "/auth/me" && !q.url.searchParams.has("login")) return json({ enabled: true, google: false, mail: false, user: null });
  if (/^\/auth\/(me|email|desktop)$/.test(p)) return relay(q);
  if (p === "/health") return json({ ask: false });
  if (!post || !/^\/(frame|clip|picture)$/.test(p)) return OUT();
  let b: { url?: unknown; page?: unknown }, to: URL; try { b = JSON.parse((await q.body()).toString("utf8")) as typeof b; to = new URL(String(b.page ?? b.url)); } catch { return json({ error: "bad request" }, 400); }
  if (p === "/frame") return json(await canFrame(to));
  if (p === "/clip") { const got = await fetchPage(to); return got ? json(got) : json({ error: "unreadable" }, 422); }
  if (b.page !== undefined) { const got = await fetchPage(to); return json({ pics: got ? picturesOf(got.html, got.url) : [] }); }
  const pic = await fetchPicture(to); if (!pic) return json({ error: "unreadable" }, 422);
  return { status: 200, headers: { "content-type": pic.type, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox" }, body: pic.body };
}

async function own(q: Ask): Promise<Answer> {
  /* signed in a moment ago, and the windows still come here */
  if (COOKIES.test(q.headers.cookie ?? "")) { await settle(); if (!state.local) return goTo(q.url.pathname + q.url.search); }
  if (/^\/api(\/|$)/.test(q.url.pathname)) return api(q);
  const s = packed(); let at: string; try { at = decodeURIComponent(q.url.pathname); } catch { return none(); }
  const clean = Object.keys(s.pages).find((k) => k !== "/" && s.pages[k] === at); if (clean) return goTo(clean + q.url.search);
  if (/^\/(battle|share|phone|admin|connect|s|p)(\.html)?(\/|$)/.test(at)) return goTo(`/login?next=${encodeURIComponent(q.url.pathname + q.url.search)}`); // these need the server
  return file("files", s.pages[at] ?? at, q, Object.fromEntries(s.headers.filter(([k]) => new RegExp(k).test(at)).flatMap(([, h]) => h)));
}

/** The fonts of a Google Fonts address, by the names in it. */
const fonts = (u: URL): Answer => ({ status: 200, headers: { "content-type": "text/css; charset=utf-8", ...ANY }, body: u.searchParams.getAll("family").map((f) => packed().fonts[f.split(":")[0]] ?? "").join("") });

const ANY = { "access-control-allow-origin": "*", "cross-origin-resource-policy": "cross-origin" }, MINE = new URL(APP);
/** The addresses that are answered here, and by what. */
const HOSTS: Record<string, (q: Ask) => Promise<Answer> | Answer> = {
  [MINE.hostname]: own,
  "fonts.googleapis.com": (q) => fonts(q.url),
  "fonts.gstatic.com": (q) => file("cdn/fonts", q.url.pathname, q, ANY),
  "cdn.jsdelivr.net": (q) => (/^\/npm\/(mathjax@3\.2\.2|monaco-editor@0\.52\.2)\//.test(q.url.pathname) ? file("cdn", q.url.pathname, q, ANY) : relay(q)),
};
async function serve(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
  let a: Answer;
  try {
    const url = new URL(/^http:/.test(req.url ?? "") ? req.url! : `https://${req.headers.host}${req.url}`), to = HOSTS[url.hostname];
    a = to ? await to({ method: req.method ?? "GET", url, headers: req.headers, body: async () => { const all: Buffer[] = []; let n = 0; for await (const d of req) { n += (d as Buffer).length; if (n > 1e6) throw new Error("too much"); all.push(d as Buffer); } return Buffer.concat(all); } }) : none(403);
  } catch { a = none(502); }
  res.writeHead(a.status, { "cache-control": "no-store", ...a.headers });
  if (!a.body || typeof a.body === "string" || Buffer.isBuffer(a.body)) return void res.end(a.body);
  const from = a.body; from.on("error", () => res.destroy()); res.on("close", () => from.destroy?.()); from.pipe(res);
}

/* ---------- the certificate: only for the addresses above, and only in this app ---------- */
const der = (tag: number, ...parts: Buffer[]): Buffer => { const b = Buffer.concat(parts), n = b.length; return Buffer.concat([Buffer.from(n < 128 ? [tag, n] : n < 256 ? [tag, 0x81, n] : [tag, 0x82, n >> 8, n & 255]), b]); };
const oid = (hex: string): Buffer => der(6, Buffer.from(hex, "hex"));
function certificate(names: string[]): { key: string; cert: string } {
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" }), how = der(0x30, oid("2a8648ce3d040302")); // ecdsa with SHA-256
  const who = der(0x30, der(0x31, der(0x30, oid("550403"), der(12, Buffer.from("Spacebar on this computer"))))), day = (n: number): Buffer => der(0x17, Buffer.from(`${new Date(Date.now() + n * 864e5).toISOString().slice(2, 19).replace(/\D/g, "")}Z`));
  const alt = der(0x30, oid("551d11"), der(4, der(0x30, ...names.map((n) => der(0x82, Buffer.from(n))))));
  const body = der(0x30, der(0xa0, der(2, Buffer.from([2]))), der(2, Buffer.concat([Buffer.from([1]), randomBytes(15)])), how, who, der(0x30, day(-2), day(365)), who, publicKey.export({ type: "spki", format: "der" }), der(0xa3, der(0x30, alt)));
  const all = der(0x30, body, how, der(3, Buffer.from([0]), sign("sha256", body, privateKey)));
  return { key: privateKey.export({ type: "pkcs8", format: "pem" }) as string, cert: `-----BEGIN CERTIFICATE-----\n${all.toString("base64").match(/.{1,64}/g)!.join("\n")}\n-----END CERTIFICATE-----\n` };
}
const print = (pem: string): string => createHash("sha256").update(Buffer.from(pem.replace(/-----[^-]+-----|\s/g, ""), "base64")).digest("hex");

/** The server, on this computer only. Gives the rule for the windows: which addresses go to it, and how the others go, which is as before. */
async function start(): Promise<string> {
  const ses = session.defaultSession, names = Object.keys(HOSTS), made = certificate(names), mine = print(made.cert);
  const secure = https.createServer(made, (q, r) => void serve(q, r)), door = http.createServer((q, r) => void serve(q, r));
  door.on("connect", (q: http.IncomingMessage, s: Duplex) => {
    s.on("error", () => s.destroy()); const [host, port] = (q.url ?? "").split(":"); if (!HOSTS[host] || port !== (host === MINE.hostname ? MINE.port || "443" : "443")) return void s.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    s.write("HTTP/1.1 200 OK\r\n\r\n"); secure.emit("connection", s);
  });
  await new Promise<void>((ok, no) => { door.once("error", no); door.listen(0, "127.0.0.1", ok); });
  ses.setCertificateVerifyProc((r, done) => done(HOSTS[r.hostname] && print(r.certificate.data) === mine ? 0 : -3)); // -3: whatever the browser thinks of it
  const others = await ses.resolveProxy("https://example.com/").catch(() => "DIRECT");
  return `data:application/x-ns-proxy-autoconfig;base64,${Buffer.from(`function FindProxyForURL(u,h){return ${JSON.stringify(names)}.indexOf(h)<0?${JSON.stringify(others || "DIRECT")}:"PROXY 127.0.0.1:${(door.address() as AddressInfo).port}"}`).toString("base64")}`;
}
let rule: Promise<string> | null = null;

/** The site has files by the same names: one kept from here must
    not turn up there, nor one of an older app here. */
async function tidy(local: boolean): Promise<void> {
  const at = path.join(app.getPath("userData"), "kept.txt"), had = await fs.promises.readFile(at, "utf8").catch(() => ""), now = local ? `${app.getVersion()} ${fs.statSync(path.join(HERE, "site.json")).mtimeMs}` : ""; if (had === now) return;
  await session.defaultSession.clearCache(); await fs.promises.writeFile(at, now).catch(() => { /* cleared again next time */ });
}

/** On this computer, or with the account? Switches when that changed, and says whether it did. One at a time, and state.local only says so once it is
    true: a page that is sent back to its address before that comes here again, until the browser gives up on it. */
let turn: Promise<unknown> = Promise.resolve();
export function settle(): Promise<boolean> { const next = turn.then(change); turn = next.catch(() => { /* whoever asked hears of it */ }); return next; }
async function change(): Promise<boolean> {
  const ses = session.defaultSession, local = !DEV && !(await ses.cookies.get({ url: APP })).some((c) => COOKIE.test(c.name));
  if (local === state.local) return false;
  await tidy(local);
  if (local) await ses.clearStorageData({ origin: APP, storages: ["serviceworkers"] }); // the site's own copy for offline would answer first
  await ses.setProxy(local ? { mode: "pac_script", pacScript: await (rule ??= start().catch((e) => { rule = null; throw e; })) } : { mode: "system" });
  state.local = local; return true;
}
/** Once, before the first window. */
export async function begin(changed: () => void): Promise<void> {
  const ses = session.defaultSession; await settle();
  /* signing out: the page that does it clears up and loads itself again */
  ses.cookies.on("changed", (_e, c) => { if (COOKIE.test(c.name)) settle().catch(() => { /* asked again by the next page */ }); });
  /* a session that ended while the app was closed. Without a connection nobody knows, and the account's own copy stays in use */
  if (!state.local) void ses.fetch(`${APP}/api/auth/me`, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then(async (me: { user?: unknown } | null) => {
    if (!me || me.user) return; for (const c of await ses.cookies.get({ url: APP })) if (COOKIE.test(c.name)) await ses.cookies.remove(APP, c.name);
    await settle(); changed();
  }).catch(() => { /* next time */ });
}
