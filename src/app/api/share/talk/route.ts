import { randomBytes } from "node:crypto";
import { currentUser } from "@/backend/auth/auth";
import { noteRoom, publish } from "@/backend/core/bus";
import { getDb } from "@/backend/core/db";
import { json, limit, originAllowed, take } from "@/backend/core/guard";
import { NOTE, reach, readNote } from "@/backend/notes/share";
import type { User } from "@/models/account";

export const dynamic = "force-dynamic";

const MOST = 1000;
type Row = { id: string; by_id: string; re: string; quote: string; text: string; created: number; done: number; name: string; picture: string | null };
type At = { me: User; owner: string; note: string; own: boolean; edit: boolean; all: boolean };

function where(req: Request): At | Response {
  const q = new URL(req.url).searchParams, me = currentUser(req), note = q.get("note");
  if (note !== null) {
    if (!me) return json({ error: "signed out" }, 401);
    return NOTE.test(note) && readNote(me.id, note) ? { me, owner: me.id, note, own: true, edit: true, all: true } : json({ error: "gone" }, 404);
  }
  const r = reach(req, q.get("id")); if (!r?.can || !r.note_id || !readNote(r.user_id, r.note_id)) return json({ error: "gone" }, 404);
  if (!me) return json({ error: "signed out" }, 401);
  return { me, owner: r.user_id, note: r.note_id, own: r.own, edit: r.own || r.can === 2, all: r.own || r.can === 2 || !r.s.open };
}
/* Strangers on an open link must not learn about each other: they get their own threads and what the owner wrote. */
function seen(a: At): Row[] {
  const L = getDb().prepare("SELECT t.id, t.by_id, t.re, t.quote, t.text, t.created, t.done, u.name, u.picture FROM share_talk t JOIN users u ON u.id = t.by_id WHERE t.user_id = ? AND t.note_id = ? ORDER BY t.created").all(a.owner, a.note) as Row[];
  if (a.all) return L;
  const by = new Map(L.map((c) => [c.id, c])), known = (c: Row) => c.by_id === a.me.id || c.by_id === a.owner;
  return L.filter((c) => { const top = c.re ? by.get(c.re) : c; return !!top && known(top) && (top.by_id === a.me.id || known(c)); });
}
const list = (a: At) => json({ talk: seen(a).map((c) => ({ id: c.id, re: c.re, quote: c.quote, text: c.text, created: c.created, done: !!c.done, name: c.name || "Someone", picture: c.picture, mine: c.by_id === a.me.id, drop: a.own || c.by_id === a.me.id, tick: a.edit || c.by_id === a.me.id })) });
function tell(a: At, more: Record<string, unknown> = {}) { publish(noteRoom(a.owner, a.note), { t: "talk" }); publish(`u:${a.owner}`, { t: "talk", note: a.note, ...more }); }

export function GET(req: Request): Response {
  const slow = limit(req, "talk-get", 240, 60_000, { room: 5 }); if (slow) return slow;
  const a = where(req); return a instanceof Response ? (a.status === 401 ? json({ talk: [], out: true }) : a) : list(a);
}

export async function POST(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  const slow = limit(req, "talk-post", 40); if (slow) return slow;
  const a = where(req); if (a instanceof Response) return a;
  if (Number(req.headers.get("content-length")) > 20_000) return json({ error: "too large" }, 413);
  let b: { text?: unknown; quote?: unknown; re?: unknown; id?: unknown; done?: unknown };
  try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  const db = getDb(), L = seen(a);
  if (typeof b.done === "boolean") {
    const c = L.find((x) => x.id === b.id && !x.re); if (!c) return json({ error: "gone" }, 404);
    if (!a.edit && c.by_id !== a.me.id) return json({ error: "read only" }, 403);
    db.prepare("UPDATE share_talk SET done = ? WHERE id = ?").run(Number(b.done), c.id); tell(a); return list(a);
  }
  const text = typeof b.text === "string" ? b.text.trim().slice(0, 2000) : "", quote = typeof b.quote === "string" ? b.quote.replace(/\s+/g, " ").trim().slice(0, 300) : "", re = typeof b.re === "string" ? b.re : "";
  if (!text) return json({ error: "bad request" }, 400);
  if (re && !L.some((x) => x.id === re && !x.re)) return json({ error: "gone" }, 404);
  if (take(`talk:${a.me.id}`, 200, 36e5) || (db.prepare("SELECT COUNT(*) AS n FROM share_talk WHERE user_id = ? AND note_id = ?").get(a.owner, a.note) as { n: number }).n >= MOST) return json({ error: "too many" }, 429);
  db.prepare("INSERT INTO share_talk (id, user_id, note_id, by_id, re, quote, text, created) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").run(randomBytes(12).toString("base64url"), a.owner, a.note, a.me.id, re, re ? "" : quote, text, Date.now());
  if (re) db.prepare("UPDATE share_talk SET done = 0 WHERE id = ?").run(re);
  tell(a, a.own ? {} : { name: a.me.name || "Someone" }); return list(a);
}

export async function DELETE(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  const slow = limit(req, "talk-del", 60); if (slow) return slow;
  const a = where(req); if (a instanceof Response) return a;
  const c = seen(a).find((x) => x.id === new URL(req.url).searchParams.get("c")); if (!c) return json({ error: "gone" }, 404);
  if (!a.own && c.by_id !== a.me.id) return json({ error: "read only" }, 403);
  getDb().prepare("DELETE FROM share_talk WHERE id = ? OR re = ?").run(c.id, c.id); tell(a); return list(a);
}
