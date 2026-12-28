/* How much a person keeps on the server, and how much they can: files, notes and lessons together. When it's full no new file comes in
   (user-files.ts); notes are always saved, they are small and have limits of their own (src/app/api/sync). The limit is changed in the admin
   panel, for everyone or for one person (src/backend/core/settings.ts). OCTET_LENGTH reads the size without reading what is in it. */
import { getDb } from "@/backend/core/db";
import { settingFor } from "@/backend/core/settings";

/** What counts, by kind, for the person whose id is `who` in the query around it. */
export const SPACE = {
  files: (who: string) => `((SELECT COALESCE(SUM(size), 0) FROM user_files WHERE user_id = ${who} AND gone = 0) + (SELECT COALESCE(SUM(size), 0) FROM files WHERE user_id = ${who}))`,
  notes: (who: string) => `((SELECT COALESCE(SUM(OCTET_LENGTH(value) + LENGTH(key)), 0) FROM kv WHERE user_id = ${who} AND value IS NOT NULL) + (SELECT COALESCE(SUM(size), 0) FROM sheet_books WHERE user_id = ${who}) + (SELECT COALESCE(SUM(OCTET_LENGTH(doc)), 0) FROM task_boards WHERE user_id = ${who}))`,
  lessons: (who: string) => `((SELECT COALESCE(SUM(OCTET_LENGTH(doc)), 0) FROM lessons WHERE user_id = ${who}) + (SELECT COALESCE(SUM(size), 0) FROM lesson_files WHERE user_id = ${who}) + (SELECT COALESCE(SUM(OCTET_LENGTH(doc)), 0) FROM lesson_versions WHERE user_id = ${who}))`,
};
export const SPACE_ALL = (who: string): string => `(${SPACE.files(who)} + ${SPACE.notes(who)} + ${SPACE.lessons(who)})`;

export type Space = { used: number; max: number; by: { files: number; notes: number; lessons: number } };
export function spaceOf(user: string): Space {
  const by = getDb().prepare(`SELECT ${SPACE.files("?1")} AS files, ${SPACE.notes("?1")} AS notes, ${SPACE.lessons("?1")} AS lessons`).get(user) as Space["by"];
  return { used: by.files + by.notes + by.lessons, max: settingFor("filesMb", user) * 1048576, by: { ...by } };
}
