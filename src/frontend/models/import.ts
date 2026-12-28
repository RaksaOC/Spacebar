/* Notes brought in from other apps. */
/** A file of an export on its way in: a picture, a page or something else, with where it was. */
export interface ImportFile { path: string; blob: Blob; id?: string; title?: string; tags?: string[] }
