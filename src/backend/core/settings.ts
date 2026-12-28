/* The limits an admin can change in the admin panel (Limits), without a new version of the app. What isn't changed there is as it says here.
   setting("credits") is always the number that counts now. Those with each: 1 can also be another number for one person (on their page in the
   admin panel): settingFor("credits", user). */
import { getDb } from "@/backend/core/db";

type Def = { group: string; name: string; unit: string; def: number; min: number; max: number; each?: 1 };
export const SETTINGS = {
  credits: { group: "AI", name: "AI credits for each user", unit: "a month", def: Math.max(0, Number(process.env.AI_CREDITS) || 1000), min: 0, max: 1_000_000, each: 1 },
  guestAi: { group: "AI", name: "AI requests without an account", unit: "a day", def: 30, min: 0, max: 1000 },
  costPhoto: { group: "What AI costs", name: "Photo to text", unit: "credits", def: 2, min: 0, max: 1000 },
  costLesson: { group: "What AI costs", name: "A step of making a lesson", unit: "credits", def: 5, min: 0, max: 1000 },
  costChapter: { group: "What AI costs", name: "A lesson chapter", unit: "credits", def: 25, min: 0, max: 1000 },
  costMake: { group: "What AI costs", name: "The words of a podcast, poster or video", unit: "credits", def: 4, min: 0, max: 1000 },
  costSay: { group: "What AI costs", name: "About a minute read out", unit: "credits", def: 3, min: 0, max: 1000 },
  /* Cloudflare lets no more than 100 MB through at once */
  fileMb: { group: "Storage", name: "Biggest file", unit: "MB", def: 50, min: 1, max: 95 },
  filesMb: { group: "Storage", name: "Storage for each user", unit: "MB", def: 500, min: 10, max: 100_000, each: 1 },
} satisfies Record<string, Def>;
export type Setting = keyof typeof SETTINGS;
export const isSetting = (k: string): k is Setting => Object.hasOwn(SETTINGS, k);

export function setting(k: Setting): number {
  const r = getDb().prepare("SELECT value FROM settings WHERE key = ?").get(k) as { value: number } | undefined;
  return r?.value ?? SETTINGS[k].def;
}
/** The number that counts for one person: their own, or everyone's. */
export function settingFor(k: Setting, user: string): number {
  const r = getDb().prepare("SELECT value FROM user_limits WHERE user_id = ? AND key = ?").get(user, k) as { value: number } | undefined;
  return r?.value ?? setting(k);
}
/** Keeps a number for one person; null: the same as everyone again, also when everyone's changes later. False when it can't be that. */
export function changeFor(k: Setting, user: string, v: number | null): boolean {
  const s: Def = SETTINGS[k], db = getDb(); if (!s.each) return false;
  if (v === null) { db.prepare("DELETE FROM user_limits WHERE user_id = ? AND key = ?").run(user, k); return true; }
  if (!Number.isInteger(v) || v < s.min || v > s.max) return false;
  db.prepare("INSERT INTO user_limits (user_id, key, value) VALUES (?, ?, ?) ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value").run(user, k, v); return true;
}
/** Keeps a number, or goes back to the one it began with (null). False when it can't be that. */
export function changeSetting(k: Setting, v: number | null): boolean {
  const s = SETTINGS[k], db = getDb();
  if (v === null || v === s.def) { db.prepare("DELETE FROM settings WHERE key = ?").run(k); return true; }
  if (!Number.isInteger(v) || v < s.min || v > s.max) return false;
  db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(k, v); return true;
}
export const allSettings = () => (Object.keys(SETTINGS) as Setting[]).map((key) => ({ key, ...SETTINGS[key], value: setting(key) }));
/** The ones that can be different for one person, as they are for this one. own: it is their own number. */
export const limitsOf = (user: string) => allSettings().filter((s) => (s as Def).each).map((s) => ({ ...s, all: s.value, value: settingFor(s.key, user), own: !!getDb().prepare("SELECT 1 FROM user_limits WHERE user_id = ? AND key = ?").get(user, s.key) }));
