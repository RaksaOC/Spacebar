/* Notes that others can open. */
/** A shared note as the server gives it; rev is its version. */
export interface SharedNote { rev: number; html: string; title: string; boards?: Record<string, any> }
/** Someone who may open it, and whether they may change it. */
export interface SharePerson { email: string; name: string; edit: number }
