import { getDb } from "@/backend/core/db";
import { json, limit, originAllowed } from "@/backend/core/guard";

/* "This mark is wrong", from the spelling and grammar checker: POST { rule, word, fix, text } -> { ok }.
   Notes are checked on the device and never come here. This is the one sentence someone read, could change, and chose to send.
   Who sent it, from which note and which address is not kept. Read in the admin panel under Spelling. */
export const dynamic = "force-dynamic";
const KEEP = 180 * 864e5, MOST = 5000;

export async function POST(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  const slow = limit(req, "spell-report", 20, 3_600_000, { room: 5 }); if (slow) return slow;
  let d: Record<string, unknown>;
  try { const raw = await req.text(); if (raw.length > 4000) throw 0; d = JSON.parse(raw) as Record<string, unknown>; if (!d || typeof d !== "object") throw 0; } catch { return json({ error: "bad request" }, 400); }
  const s = (k: string, n: number) => String(typeof d[k] === "string" ? d[k] : "").replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, n), rule = s("rule", 40), word = s("word", 80), text = s("text", 400);
  if (!rule || !word || !text) return json({ error: "bad request" }, 400);
  const db = getDb(), now = Date.now();
  db.prepare("INSERT INTO spell_reports (t, rule, word, fix, text) VALUES (?, ?, ?, ?, ?)").run(now, rule, word, s("fix", 80), text);
  db.prepare("DELETE FROM spell_reports WHERE t < ? OR id <= (SELECT MAX(id) FROM spell_reports) - ?").run(now - KEEP, MOST);
  return json({ ok: true });
}
