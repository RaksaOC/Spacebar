/* Asking all notes: what is looked through. */
export interface SearchText { tf: Map<string, number>; len: number; src: { kind: string; title?: string; href?: string } }
