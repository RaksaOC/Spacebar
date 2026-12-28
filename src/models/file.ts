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
