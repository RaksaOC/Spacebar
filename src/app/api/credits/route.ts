import { currentUser } from "@/backend/auth/auth";
import { left, monthly, resets, spent, used } from "@/backend/ai/credits";
import { json, limit } from "@/backend/core/guard";

/* How much AI this account has left this month (src/backend/ai/credits.ts). */
export const dynamic = "force-dynamic";
export function GET(req: Request): Response {
  const slow = limit(req, "credits", 60); if (slow) return slow;
  const user = currentUser(req); if (!user) return json({ error: "signed out" }, 401);
  const most = monthly(user.id); return json({ used: Math.min(used(user.id), most), left: left(user.id), limit: most, resets: resets(), by: spent(user.id) });
}
