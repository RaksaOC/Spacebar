import { adminNote, currentAdmin } from "@/backend/admin/admin";
import { json, limit, originAllowed } from "@/backend/core/guard";
import { getDb } from "@/backend/core/db";
import { allSettings, changeFor, changeSetting, isSetting, limitsOf, setting, settingFor, SETTINGS } from "@/backend/core/settings";

/* PUT { key, value }: an admin changes one of the limits (src/backend/core/settings.ts); value null puts it back.
   With user (an id) it is changed for that person only, and null makes it the same as everyone's again. Written in the admin log. */
export const dynamic = "force-dynamic";
export async function PUT(req: Request): Promise<Response> {
  if (!originAllowed(req)) return json({ error: "forbidden" }, 403);
  const slow = limit(req, "admin-set", 60, 60_000, { ip: true }); if (slow) return slow;
  const admin = currentAdmin(req); if (!admin) return json({ error: "signed out" }, 401);
  let b: { key?: unknown; value?: unknown; user?: unknown }; try { b = await req.json(); } catch { return json({ error: "bad request" }, 400); }
  const key = String(b?.key ?? ""); if (!isSetting(key) || (b.value !== null && typeof b.value !== "number")) return json({ error: "bad request" }, 400);
  const s = SETTINGS[key], range = { error: `Use a whole number from ${s.min.toLocaleString("en")} to ${s.max.toLocaleString("en")}.` };
  if (b.user !== undefined) {
    if (typeof b.user !== "string" || !("each" in s)) return json({ error: "bad request" }, 400);
    const u = getDb().prepare("SELECT id, name, email FROM users WHERE id = ?").get(b.user) as { id: string; name: string | null; email: string | null } | undefined; if (!u) return json({ error: "gone" }, 404);
    const was = settingFor(key, u.id), own = limitsOf(u.id).find((l) => l.key === key)?.own; if (!changeFor(key, u.id, b.value)) return json(range, 422);
    const now = settingFor(key, u.id); if (now !== was || (b.value === null) === own) adminNote(admin, "changed a user's limit", `${u.email || u.name || u.id}, ${s.name}: ${b.value === null ? `same as everyone (${now})` : `${was} to ${now}`} ${s.unit}`);
    return json({ limits: limitsOf(u.id) });
  }
  const was = setting(key);
  if (!changeSetting(key, b.value)) return json(range, 422);
  const now = setting(key); if (now !== was) adminNote(admin, "changed a limit", `${s.name}: ${was} to ${now} ${s.unit}`);
  return json({ settings: allSettings() });
}
