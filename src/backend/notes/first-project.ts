/* What a new account starts with: a project called "<name> First Project", full of examples of everything a project can hold (first/).
   Called once, when the account is made (src/backend/auth). If anything here fails, the account is simply empty: signing up never depends on it.
   hub-welcome tells the home page to show its short tour (src/frontend/features/projects/welcome.ts), which takes the key away again. */
import { putLesson } from "@/backend/lessons/lesson";
import canvases from "@/backend/notes/first/canvases.json";
import slides from "@/backend/notes/first/deck.json";
import lesson from "@/backend/notes/first/lesson.json";
import { FOLDERS, NOTES } from "@/backend/notes/first/notes";
import { fromMarkdown } from "@/backend/notes/note-md";
import { newId, put } from "@/backend/notes/notes";
import type { CanvasDoc } from "@/models/canvas";
import type { Lesson } from "@/models/lesson";
import type { Folder, Note } from "@/models/note";

const MINUTE = 60_000;

export function firstProject(user: string, name: string): void {
  try {
    const now = Date.now(), who = name.trim().split(/\s+/)[0].slice(0, 40), project = newId();
    const folders: (Folder & { c?: string; t?: number })[] = [{ id: project, n: who ? `${who} First Project` : "First Project", parent: "", p: 1, c: "#ffc24a", t: now }, ...FOLDERS.map((n) => ({ id: newId(), n, parent: project }))];
    const at = (n: string): string => folders.find((f, i) => i && f.n === n)?.id ?? project;
    const items: Record<string, unknown> = { "hub-notes-folders": folders };
    let k = 0; // the first one listed was edited last, so it is on top
    const add = (title: string, folder: string, html: string, more: Partial<Note> = {}): string => {
      const t = now - k++ * MINUTE, n: Note = { id: newId(), title, html, subject: "", folder: at(folder), tags: [], pinned: false, created: t, updated: t, trashed: 0, ...more };
      items[`hub-note-${n.id}`] = n; return n.id;
    };
    const notes = NOTES.map((n) => add(n.title, n.in, fromMarkdown(n.md), { tags: n.tags ?? [], pinned: !!n.pinned }));
    for (const c of canvases) { const b = newId(); add(c.title, "Drawings", `<div class="emb" data-kind="board" data-board="${b}"></div>`, { kind: "canvas", boards: { [b]: c.board as unknown as CanvasDoc } }); }
    items[`hub-deck-${add(slides.title, "Talks", slides.html, { kind: "deck" })}`] = slides.deck;
    items["hub-welcome"] = { project, note: notes[0] };
    if (put(user, items)) putLesson(user, newId(), lesson as unknown as Lesson, { note: { folder: at("Lessons"), created: now - k * MINUTE } });
  } catch (e) { console.error("first project:", e instanceof Error ? e.message : e); }
}
