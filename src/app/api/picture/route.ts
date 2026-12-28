import { json, limit, originAllowed } from "@/backend/core/guard";
import { fetchPage, fetchPicture } from "@/backend/core/net";
import { picturesOf } from "@/backend/notes/pictures";

/* Pictures from web pages, for dragging them into a note: a page isn't allowed to read another site's pictures itself.
   POST { page } -> { pics: [{ u, t, a }] }, the pictures on a page; POST { url } -> the picture. Only public addresses, and nothing is kept. */
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  let u: URL, page = false;
  try { const raw = await req.text(); if (raw.length > 6000) throw 0; const b = JSON.parse(raw) as { page?: unknown; url?: unknown }; page = b.page !== undefined; u = new URL(String(page ? b.page : b.url)); } catch { return json({ error: "bad request" }, 400); }
  const slow = limit(req, page ? "pictures" : "picture", 40, 60_000, { room: 3 }); if (slow) return slow;
  if (page) { const p = await fetchPage(u); return json({ pics: p ? picturesOf(p.html, p.url) : [] }); }
  const p = await fetchPicture(u); if (!p) return json({ error: "unreadable" }, 422);
  return new Response(new Uint8Array(p.body), { headers: { "content-type": p.type, "cache-control": "no-store", "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'; sandbox" } });
}
