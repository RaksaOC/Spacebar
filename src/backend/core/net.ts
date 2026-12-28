/* Addresses other people give us are only ever fetched from the public internet: the address is checked at the moment of connecting,
   so a public name that points inside a private network is refused too. */
import { lookup as dnsLookup, type LookupAddress } from "node:dns";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";
import { brotliDecompressSync, gunzipSync } from "node:zlib";

export function isPrivate(ip: string): boolean {
  if (isIP(ip) === 6) {
    const a = ip.toLowerCase(), v4 = a.match(/^::(?:ffff:)?(\d+\.\d+\.\d+\.\d+)$/);
    if (v4) return isPrivate(v4[1]);
    return !/^[23]/.test(a) || /^2001:(0?db8|0{0,4}:)/.test(a) || /^2002:/.test(a); // only ordinary public addresses
  }
  const [a, b, c] = ip.split(".").map(Number);
  return a === 0 || a === 10 || a === 127 || a >= 224 || (a === 100 && b >= 64 && b < 128) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b < 32) || (a === 192 && b === 168) || (a === 192 && b === 0 && (c === 0 || c === 2)) || (a === 198 && (b === 18 || b === 19));
}
export const safeLookup: LookupFunction = (host, opts, cb) => {
  dnsLookup(host, { ...opts, all: true }, (err, list) => {
    if (err) return cb(err, "", 4);
    const good = (list as LookupAddress[]).filter((x) => !isPrivate(x.address));
    if (!good.length) return cb(Object.assign(new Error("private address"), { code: "ENOTFOUND" }), "", 4);
    if (opts.all) (cb as unknown as (e: null, l: LookupAddress[]) => void)(null, good); else cb(null, good[0].address, good[0].family);
  });
};

/** A small JSON document from a public https address, without following redirects. Null when anything is off. */
export function fetchJson(u: URL, max = 20_000): Promise<unknown> {
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (u.protocol !== "https:" || u.port || u.username || (isIP(host) && isPrivate(host))) return Promise.resolve(null);
  return new Promise((ok) => {
    const r = https.request(u, { lookup: safeLookup, timeout: 5000, headers: { accept: "application/json", "user-agent": "Mozilla/5.0 (compatible; client check)" } }, (res) => {
      const parts: Buffer[] = []; let n = 0;
      if (res.statusCode !== 200) { ok(null); res.destroy(); return; }
      res.on("data", (d: Buffer) => { n += d.length; if (n > max) { ok(null); res.destroy(); } else parts.push(d); });
      res.on("end", () => { try { ok(JSON.parse(Buffer.concat(parts).toString("utf8"))); } catch { ok(null); } });
    });
    const all = setTimeout(() => r.destroy(new Error("timeout")), 6000);
    r.on("close", () => { clearTimeout(all); ok(null); }); r.on("timeout", () => r.destroy(new Error("timeout"))); r.on("error", () => ok(null)); r.end();
  });
}

const PAGE = { accept: "text/html,application/xhtml+xml", type: /^(text\/html|application\/xhtml\+xml)/i }, PICTURE = { accept: "image/avif,image/webp,image/png,image/jpeg,image/gif,image/svg+xml;q=0.8", type: /^image\/(png|jpe?g|webp|avif|gif|bmp|svg\+xml)\b/i };
function get(u: URL, max: number, want = PAGE): Promise<{ to?: string; type: string; body: Buffer } | null> {
  return new Promise((ok) => {
    const r = (u.protocol === "https:" ? https : http).request(u, { lookup: safeLookup, timeout: 8000, headers: { accept: want.accept, "accept-language": "en", "accept-encoding": "identity", "user-agent": "Mozilla/5.0 (compatible; page reader)" } }, (res) => {
      const status = res.statusCode ?? 0, type = String(res.headers["content-type"] ?? ""), parts: Buffer[] = []; let n = 0;
      if (status >= 300 && status < 400 && res.headers.location) { ok({ to: res.headers.location, type, body: Buffer.alloc(0) }); res.destroy(); return; }
      if (status !== 200 || !want.type.test(type)) { ok(null); res.destroy(); return; }
      res.on("data", (d: Buffer) => { n += d.length; if (n > max) { ok(null); res.destroy(); } else parts.push(d); });
      res.on("end", () => {
        const body = Buffer.concat(parts), how = String(res.headers["content-encoding"] ?? "identity");
        try { ok({ type, body: how === "gzip" ? gunzipSync(body, { maxOutputLength: max }) : how === "br" ? brotliDecompressSync(body, { maxOutputLength: max }) : body }); } catch { ok(null); }
      });
    });
    const all = setTimeout(() => r.destroy(new Error("timeout")), 12_000);
    r.on("close", () => { clearTimeout(all); ok(null); }); r.on("timeout", () => r.destroy(new Error("timeout"))); r.on("error", () => ok(null)); r.end();
  });
}
/** What is at a public address, after its redirects. The address is checked again after every one of them. Null when anything is off. */
async function follow(u: URL, max: number, want = PAGE): Promise<{ url: string; type: string; body: Buffer } | null> {
  for (let hop = 0; hop < 6; hop++) {
    const host = u.hostname.replace(/^\[|\]$/g, "");
    if (!/^https?:$/.test(u.protocol) || u.port || u.username || u.password || (isIP(host) && isPrivate(host))) return null;
    const p = await get(u, max, want); if (!p) return null;
    if (p.to !== undefined) { try { u = new URL(p.to, u); } catch { return null; } continue; }
    return { url: u.href, type: p.type, body: p.body };
  }
  return null;
}
/** A web page, as text. */
export async function fetchPage(u: URL, max = 4_000_000): Promise<{ url: string; html: string } | null> {
  const p = await follow(u, max); if (!p) return null;
  const set = /charset=["']?([\w-]+)/i.exec(p.type)?.[1] ?? /<meta[^>]+charset=["']?([\w-]+)/i.exec(p.body.subarray(0, 4000).toString("latin1"))?.[1] ?? "utf-8";
  let dec: TextDecoder; try { dec = new TextDecoder(set); } catch { dec = new TextDecoder(); }
  return { url: p.url, html: dec.decode(p.body) };
}
/** A picture, with the kind it says it is. */
export async function fetchPicture(u: URL, max = 15_000_000): Promise<{ type: string; body: Buffer } | null> {
  const p = await follow(u, max, PICTURE); return p && p.body.length ? { type: p.type.split(";")[0].trim().toLowerCase(), body: p.body } : null;
}
