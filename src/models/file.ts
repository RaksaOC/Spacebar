/* A file in the workspace. */
export interface FileMeta {
  id: string;
  name: string;
  type: string;
  size: number;
  folder: string;
  created: number;
  updated: number;
  trashed?: number;
  /** It belongs to a note and isn't listed on its own. */
  att?: boolean | number;
  note?: string;
  /** The version here, and the one the account has. */
  v?: number;
  up?: number;
  own?: string;
  /** Deleted here, not yet in the account. */
  gone?: number;
  /** The account has it, this device doesn't. */
  away?: boolean | number;
  /** Made by an agent. */
  agent?: string | boolean;
}
export interface StoredFile extends FileMeta { blob: Blob }
/** What a browser has of a file. here: what is in it, in its newest version; away: only its name, the rest is in the account; stale: what is in it, but the account has a newer one; broken: a record that can't be read;
    other: someone else's, an agent's, a note's, or nobody's. */
export type FileState = "here" | "away" | "stale" | "trashed" | "gone" | "broken" | "other" | "none";
/** blob and v are from the same record. Of what isn't this person's only the state is known. */
export interface LocalFile extends Partial<FileMeta> { id: string; state: FileState; blob?: Blob }
