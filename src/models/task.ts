/* What is on a page of tasks. x: 1 when it was deleted. */
export type TaskType = "task" | "doc" | "read" | "art" | "new" | "up" | "bug";
export type TaskRepeat = "" | "day" | "week" | "month";

export interface Task {
  id: string;
  t: string;
  d?: string;
  col: string;
  pos: number;
  who?: string[];
  pri?: number;
  lab?: string[];
  start?: string;
  due?: string;
  made?: number;
  done?: number;
  by?: string;
  type?: TaskType;
  rep?: TaskRepeat;
  num?: number;
}
export interface SubTask { id: string; task: string; t: string; done?: number; pos: number }
export interface TaskFile { id: string; task: string; n: string; type: string; size: number; made: number; by?: string }
export interface TaskColumn { id: string; n: string; c: string; pos: number; end?: number }
export interface TaskLabel { id: string; n: string; c: string }
export interface TaskKinds { task: Task; sub: SubTask; file: TaskFile; col: TaskColumn; label: TaskLabel }

export interface TaskPerson { key: string; name: string; picture: string; owner?: boolean }
export interface TaskLine { id: number; who: string; name: string; text: string; at: number; t: number }
