import { currentUser } from "@/backend/auth/auth";
import { json, limit, originAllowed } from "@/backend/core/guard";
import { fetchPage } from "@/backend/core/net";

export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  if (!currentUser(req)) return json({ error: "signed out" }, 401);
  const slow = limit(req, "clip", 40); if (slow) return slow;
  let u: URL;
  try { const raw = await req.text(); if (raw.length > 6000) throw 0; u = new URL(String(JSON.parse(raw).url)); } catch { return json({ error: "bad request" }, 400); }
  const p = await fetchPage(u); return p ? json(p) : json({ error: "unreadable" }, 422);
}
