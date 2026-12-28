import { canFrame } from "@/backend/core/frame";
import { json, limit, originAllowed } from "@/backend/core/guard";

/* The browser panel in split view asks here whether a site lets other pages show it: POST {url} -> { ok } or { ok:false, why:"blocked"|"missing" }.
   Nothing of the page is passed on (src/backend/core/frame.ts). */
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  const slow = limit(req, "frame", 60); if (slow) return slow;
  let u: URL;
  try { const raw = await req.text(); if (raw.length > 6000) throw 0; u = new URL(String(JSON.parse(raw).url)); } catch { return json({ error: "bad request" }, 400); }
  return json(await canFrame(u));
}
