/* Questions, and how each kind of them works on the page. */
import type { LessonQuestion } from "@/models/lesson.ts";

/** A gap to fill: pick one of opts, a number within tol, or one of the words in ans. */
export interface QuizBlank { opts?: string[]; a?: number; num?: number; tol?: number; cs?: boolean; ans?: string[] }
/** What the reader did on one question so far. */
export interface QuizState { v: unknown; shuf?: unknown; done?: boolean }
/** One kind of question. */
export interface QuizKind {
  label: string;
  init(q: unknown): QuizState;
  render(el: HTMLElement, q: unknown, st: any, ctx: { locked: boolean; touched: () => void }): void;
  grade(q: unknown, st: any): { answered: boolean; score: number; note?: string };
  solve(q: any, st: boolean[]): void;
  retry?(q: unknown, st: any): void;
}
export type QuizQuestion = LessonQuestion;
