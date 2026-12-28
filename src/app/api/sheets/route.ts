import { currentUser } from "@/backend/auth/auth";
import { json, limit, originAllowed } from "@/backend/core/guard";
import { did } from "@/backend/notes/project";
import { getNote, NOTE_ID } from "@/backend/notes/notes";
import { type Reach, reach, readNote } from "@/backend/notes/share";
import { getBook, MAX_BODY, revAt, saveBook } from "@/backend/sheets/sheets";

/* A spreadsheet (src/backend/sheets/sheets.ts, src/frontend/features/sheet).
   Which one: ?id=<note>, my own, or ?share=<link>, someone's (to change it, the link or the invitation has to allow that).
   GET &rev=<rev I have>     { recs, rev, edit, own }     only what is newer than that; without rev all of it
   POST { recs, rev, c }     changes; the answer has what someone else changed since rev */
export const dynamic = "force-dynamic";
type At = { user: string; id: string; edit: boolean; own: boolean; from?: Reach };
function which(req: Request, q: URLSearchParams): At | null {
  const share = q.get("share");
  if (share !== null) { const r = reach(req, share); return !r?.can || !r.note_id || readNote(r.user_id, r.note_id)?.note.kind !== "sheet" ? null : { user: r.user_id, id: r.note_id, edit: r.can === 2, own: false, from: r }; }
  const u = currentUser(req), id = q.get("id") ?? ""; return u && NOTE_ID.test(id) ? { user: u.id, id, edit: true, own: true } : null;
}
const gone = () => json({ error: "gone" }, 404);
const all = (at: At, rev: number) => ({ ...getBook(at.user, at.id, rev), edit: at.edit, own: at.own });
const revOf = (v: unknown): number => Math.max(0, Math.floor(Number(v)) || 0);

export async function GET(req: Request): Promise<Response> {
  const slow = limit(req, "sheets-get", 600, 60_000, { room: 4 }); if (slow) return slow;
  const q = new URL(req.url).searchParams, at = which(req, q); return at ? json(all(at, revOf(q.get("rev")))) : gone();
}
export async function POST(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  const slow = limit(req, "sheets-post", 500, 60_000, { room: 3 }); if (slow) return slow;
  const q = new URL(req.url).searchParams, at = which(req, q); if (!at) return currentUser(req) || q.has("share") ? gone() : json({ error: "signed out" }, 401);
  if (!at.edit) return json({ error: "read only" }, 403); if (Number(req.headers.get("content-length")) > MAX_BODY) return json({ error: "too large" }, 413);
  let b: { recs?: unknown; rev?: number; c?: string }; try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); } if (!b || typeof b !== "object") return json({ error: "bad request" }, 400);
  const n = getNote(at.user, at.id); if (n && n.note.kind !== "sheet") return gone(); // the note itself may still be on its way
  const had = revAt(at.user, at.id), r = saveBook(at.user, at.id, b.recs, { by: String(b.c ?? "").slice(0, 40), own: at.own }); if (!r) return json({ error: "storage full" }, 413);
  if (r.hits && at.from?.s.kind === "project") did(at.from.s.id, at.from.me?.id ?? null, at.from.me?.name || "Guest", "edited", at.id);
  return had === revOf(b.rev) ? json({ rev: r.rev, edit: true, own: at.own }) : json(all(at, revOf(b.rev)));
}
