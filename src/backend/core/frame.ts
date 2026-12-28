import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import { isPrivate, safeLookup } from "./net";

function headers(u: URL, ua: string): Promise<{ status: number; h: http.IncomingHttpHeaders }> {
  return new Promise((ok, no) => {
    const r = (u.protocol === "https:" ? https : http).request(u, { method: "GET", lookup: safeLookup, timeout: 6000, headers: { "user-agent": ua, accept: "text/html,*/*;q=0.8", "accept-language": "en" } }, (res) => { ok({ status: res.statusCode ?? 0, h: res.headers }); res.destroy(); });
    const all = setTimeout(() => r.destroy(new Error("timeout")), 7000);
    r.on("close", () => clearTimeout(all)); r.on("timeout", () => r.destroy(new Error("timeout"))); r.on("error", no); r.end();
  });
}

/** Whether a site lets other pages show it. Only the headers of its answer are read. Addresses inside a private network are refused, also after a
    redirect and also when a public name points at one: the address is checked at the moment of connecting. */
export async function canFrame(u: URL): Promise<{ ok: true } | { ok: false; why: "blocked" | "missing" }> {
  try {
    for (let hop = 0; hop < 6; hop++) {
      const host = u.hostname.replace(/^\[|\]$/g, "");
      if (!/^https?:$/.test(u.protocol) || u.port || u.username || (isIP(host) && isPrivate(host))) return { ok: false, why: "missing" };
      const { status, h } = await headers(u, "Mozilla/5.0 (compatible; browser panel)");
      const csp = String(h["content-security-policy"] ?? "").match(/(?:^|[;,])\s*frame-ancestors\s+([^;,]*)/i);
      if (h["x-frame-options"] && !csp) return { ok: false, why: "blocked" };
      if (csp && !/(^|\s)(\*|https?:)(\s|$)/.test(csp[1].trim())) return { ok: false, why: "blocked" };
      if (status >= 300 && status < 400 && h.location) { u = new URL(h.location, u); continue; }
      return { ok: true };
    }
    return { ok: true };
  } catch (e) {
    return (e as NodeJS.ErrnoException).code === "ENOTFOUND" ? { ok: false, why: "missing" } : { ok: true }; // slow or picky about robots: let the browser try
  }
}
