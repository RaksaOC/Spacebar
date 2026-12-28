/* An interactive lesson. What every field is for is written in src/frontend/features/lessons/lesson-format.ts. */
export interface LessonCell { text?: string; class?: string; style?: string; colspan?: number; rowspan?: number }
export interface LessonRef { text: string; kind?: string }
export interface LessonPicture { image: string; caption?: string; alt?: string; w?: number; h?: number }
export interface LessonNumber { value: string; label: string }

/** One block of a chapter. Which of the optional ones it has depends on type. */
export interface LessonBlock {
  type: string;
  id: string;
  class?: string;
  style?: string;
  anchor?: string;
  look?: string;
  text?: string;
  title?: string;
  label?: string;
  menu?: string;
  level?: number;
  ordered?: boolean;
  kind?: string;
  items?: (string | LessonRef | LessonNumber)[];
  head?: (string | LessonCell)[];
  rows?: (string | LessonCell)[][];
  size?: string;
  image?: string;
  images?: LessonPicture[];
  caption?: string;
  ref?: string;
  alt?: string;
  w?: number;
  h?: number;
  tex?: string;
  html?: string;
  js?: string;
  css?: string;
  quiz?: string;
  blocks?: LessonBlock[];
  num?: any;
  ans?: any;
  opts?: any;
  code?: string;
  alive?: () => any;
  part?: boolean;
  name?: {};
  host?: any;
}
export interface LessonChapter { id: string; num?: string; title: string; menu?: string; refs?: (string | LessonRef)[]; blocks: LessonBlock[] ; text?: any; trashed?: number; folder?: string; pinned?: boolean; kind?: string }
export interface LessonQuestion { q: string; opts?: string[]; a?: number; ans?: string | number; ok?: string; why?: string; ref?: string; type?: string ; t?: string; o?: any[]; s?: any; pairs?: any[]; buckets?: any; items?: any[]; text?: string; blanks?: any[] }
export interface Lesson {
  format: string;
  v: number;
  title: string;
  course?: string;
  label?: string;
  startMenu?: string;
  intro?: LessonBlock[];
  chapters: LessonChapter[];
  quiz?: Record<string, LessonQuestion[]>;
  exam?: Record<string, unknown>;
  code?: string;
  css?: string;
  key?: string;
}
