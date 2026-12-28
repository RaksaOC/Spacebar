/** A picture on a web page: u the best copy of it, t a small one to show, a what it is of. */
export interface WebPicture { u: string; t: string; a: string }

const plain = (s: string): string => s.replace(/&(amp|quot|lt|gt|apos|#\d{1,6}|#x[\da-f]{1,5});/gi, (_, e: string) => {
  const named: Record<string, string> = { amp: "&", quot: '"', lt: "<", gt: ">", apos: "'" }; if (named[e.toLowerCase()]) return named[e.toLowerCase()];
  const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 31 && n <= 0x10ffff ? String.fromCodePoint(n) : "";
});
function attributes(tag: string): Record<string, string> {
  const o: Record<string, string> = {};
  for (const m of tag.matchAll(/([a-z][\w:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)) o[m[1].toLowerCase()] ??= plain(m[2] ?? m[3] ?? m[4] ?? "").trim();
  return o;
}
/** The biggest copy in a srcset that is still a sensible size for a note. */
function biggest(set: string): string {
  let best = "", top = 0;
  for (const m of set.matchAll(/([^\s,]\S*[^\s,])(?:\s+([\d.]+)([wx]))?\s*(?:,|$)/g)) { const n = m[2] ? +m[2] * (m[3] === "x" ? 700 : 1) : 1; if (n > top && (n <= 2200 || !best)) { top = n; best = m[1]; } }
  return best;
}
/** The pictures of a page in the order they come, without icons, trackers and copies. */
export function picturesOf(html: string, base: string, most = 60): WebPicture[] {
  const out: WebPicture[] = [], seen = new Set<string>();
  const at = (s: string | undefined): string => { if (!s || /^(data|blob|about|javascript):/i.test(s)) return ""; try { const u = new URL(s, base); if (u.protocol === "http:") u.protocol = "https:"; return u.protocol === "https:" ? u.href : ""; } catch { return ""; } };
  const add = (u: string, t: string, a: string): void => { const k = u.replace(/[?#].*$/, "") + (/[?&](id|url|src|image)=/i.test(u) ? u : ""); if (!u || seen.has(k) || out.length >= most) return; seen.add(k); out.push({ u, t: t || u, a: a.replace(/\s+/g, " ").slice(0, 200) }); };
  const body = html.replace(/<!--[\s\S]*?-->|<(script|style|template)\b[\s\S]*?<\/\1\s*>/gi, "");
  for (const m of body.matchAll(/<img\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) {
    const a = attributes(m[1]), w = parseFloat(a.width), h = parseFloat(a.height);
    if ((w && w < 60) || (h && h < 60)) continue;
    const small = at(a.src) || at(a["data-src"]) || at(a["data-original"]) || at(a["data-lazy-src"]), big = at(biggest(a.srcset || a["data-srcset"] || "")), own = at(a["data-src"]) || at(a["data-original"]) || at(a["data-lazy-src"]) || small;
    if (/(^|[\/._-])(sprite|spacer|pixel|blank|tracking|1x1)([\/._-]|$)/i.test(own) || /(wordmark|logo|icon|badge|avatar)[^\/]*\.svg([?#]|$)/i.test(own)) continue;
    add(big || own, own || big, a.alt ?? "");
  }
  if (!out.length) for (const m of body.matchAll(/<meta\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)) { const a = attributes(m[1]); if (/^(og:image|twitter:image)$/i.test(a.property || a.name || "")) add(at(a.content), "", ""); }
  return out;
}
