import { json, guestLimit, refuse } from "@/backend/core/guard";
import { aiReady, textToSpeech, type Line } from "@/backend/ai/llm";
import { aiUse } from "@/backend/ai/usage";
import { type Json, cut } from "@/backend/lessons/lesson-answers";

/* Words read out: a podcast (two hosts), the voice of a video, the astronaut of Teach it back. POST { voice: "hosts" | "teller" | "astronaut", lines: [{ w, t }] }
   -> one sound (wav) with all the lines in their order. The page asks for a few lines at a time. Nothing is kept here. */
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  const no = refuse(req, "say", 30) ?? guestLimit(req); if (no) return no;
  if (!aiReady()) return json({ error: { message: "AI isn't set up on this server." } }, 503);
  let b: Json; try { b = (await req.json()) as Json; } catch { return json({ error: { message: "Bad request" } }, 400); }
  const voice = b.voice === "hosts" || b.voice === "astronaut" ? b.voice : "teller";
  const lines: Line[] = (Array.isArray(b.lines) ? (b.lines as Json[]) : []).slice(0, 20).map((l) => ({ w: l?.w === "b" ? "b" as const : "a" as const, t: cut(l?.t, 900).replace(/[<>|]/g, " ").replace(/\s+/g, " ").trim() })).filter((l) => l.t);
  if (!lines.length || lines.reduce((n, l) => n + l.t.length, 0) > 3500) return json({ error: { message: "Bad request" } }, 400);
  const r = await textToSpeech(voice, lines, aiUse(req, "say", voice));
  if (typeof r === "number") return json({ error: { message: r === 429 ? "The voices are busy right now." : "The voices couldn't be made right now." } }, r === 429 ? 429 : 502);
  return new Response(r, { headers: { "content-type": "audio/wav", "cache-control": "no-store" } });
}
