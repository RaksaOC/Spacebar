import { carriedCookies, currentUser, googleConfigured } from "@/backend/auth/auth";
import { limit } from "@/backend/core/guard";
import { mailReady } from "@/backend/auth/mail";

/* Who is signed in (for the account button), and which ways of signing in this server has. */
export const dynamic = "force-dynamic";

export function GET(req: Request): Response {
  const slow = limit(req, "auth-me", 240, 60_000, { room: 5 }); if (slow) return slow;
  const u = currentUser(req);
  const res = Response.json({ enabled: true, google: googleConfigured(), mail: mailReady(req), user: u && { name: u.name, email: u.email, picture: u.picture } }, { headers: { "cache-control": "no-store" } });
  if (u) for (const c of carriedCookies(req)) res.headers.append("set-cookie", c);
  return res;
}
