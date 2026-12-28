/* What the page around a lesson and the lesson in its frame tell each other. */
import type { Lesson, LessonBlock } from "@/models/lesson.ts";

/** The pen in hand while marking a lesson. */
export interface MarkTools { tool: string; ink: string; hl: string; size: number; style: string; off: boolean; undo: boolean; redo: boolean; list: boolean }
/** What the editor asks the AI to change. */
export interface LessonAsk { what: string; block: LessonBlock; quiz: string; title: string; chapter: string }
/** The lesson as it was, to go back to. */
export interface LessonPast { past: string[]; lesson: Lesson; y: number; at: any }
