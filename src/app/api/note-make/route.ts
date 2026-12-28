import { json, guestLimit, refuse } from "@/backend/core/guard";
import { aiReady, streamAI, type Content } from "@/backend/ai/llm";
import { ROOM, check, ideas, marks, system, type Make } from "@/backend/ai/make";
import { QUICK, WRITER, WRITER_ALSO } from "@/backend/ai/models";
import { aiUse } from "@/backend/ai/usage";
import { type Json, cut, parse, read } from "@/backend/lessons/lesson-answers";

/* A note taught back (features/teach) or turned into something else (features/make). POST { do, title, html, long } -> JSON:
   teach    the ideas to get across, and what the astronaut says first
   turn     { ideas: [{ name, need }], marks, talk: [{ me, t }] }: how each idea stands now, and what it says next
   podcast  the lines of two hosts        poster  its words        video  its scenes
   Nothing is kept here. */
export const dynamic = "force-dynamic";

export async function POST(req: Request): Promise<Response> {
  const no = refuse(req, "note-make", 30) ?? guestLimit(req); if (no) return no;
  if (!aiReady()) return json({ error: { message: "AI isn't set up on this server." } }, 503);
  if (Number(req.headers.get("content-length")) > 400_000) return json({ error: { message: "This note is too long for AI. Select a part of it first." } }, 413);
  let b: Json; try { b = (await req.json()) as Json; } catch { return json({ error: { message: "Bad request" } }, 400); }
  const k = String(b.do) as Make; if (!Object.hasOwn(ROOM, k)) return json({ error: { message: "Bad request" } }, 400);

  let ask = "", was: number[] = [];
  if (k === "turn") {
    const I = ideas(b.ideas), talk = (Array.isArray(b.talk) ? (b.talk as Json[]) : []).slice(-24).map((t) => `${t?.me ? "They" : "Astronaut"}: ${cut(t?.t, t?.me ? 4000 : 500)}`).join("\n");
    if (I.length < 1 || !talk) return json({ error: { message: "Bad request" } }, 400);
    was = marks(b.marks, I.length); ask = `Topic: ${cut(b.title, 200)}\n\nThe ideas:\n${I.map((i, n) => `${n + 1}. ${i.name} (now ${was[n]}): ${i.need}`).join("\n")}\n\n<talk>\n${talk}\n</talk>`;
  } else {
    const html = cut(b.html, 60_000).trim(); if (html.replace(/<[^>]*>/g, "").trim().length < 80) return json({ error: { message: "Write a little more in the note first." } }, 400);
    ask = `Title: ${cut(b.title, 200) || "(untitled)"}\n\n<note>\n${html}\n</note>`;
  }
  const talk: Content[] = [{ role: "user", parts: [{ text: ask }] }], use = aiUse(req, k === "teach" || k === "turn" ? "teach" : "note-make", k);
  const fast = k === "teach" || k === "turn"; /* somebody waits for the astronaut's answer; the others are read, seen and kept */
  for (let n = 0; n < 2; n++) {
    const r = await streamAI({ system: system(k, b.long === true), contents: talk, maxTokens: ROOM[k], temperature: k === "turn" ? 0.5 : 0.7, geminiModel: fast ? QUICK : WRITER, also: k === "turn" ? [] : fast ? WRITER_ALSO.slice(0, 1) : WRITER_ALSO, json: true, ...(n ? {} : { use }) });
    if (!r.ok) return r;
    const t = await read(r); let bad: string;
    try { const j = check(k, parse(t), was); if (typeof j !== "string") return json(j); bad = j; } catch { bad = "It isn't one complete JSON object."; }
    talk.push({ role: "model", parts: [{ text: t.slice(0, 40_000) || "{}" }] }, { role: "user", parts: [{ text: `This can't be used: ${bad} Answer again with the whole JSON object.` }] });
  }
  return json({ error: { message: "That didn't come out right. Try again." } }, 502);
}
