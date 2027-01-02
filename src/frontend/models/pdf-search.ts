/* The search in PDFs (src/frontend/features/pdf-search). All of it stays in this browser. */
import type { FileState } from "@/models/file.ts";

/** What can be said of a PDF. cloud-only: what is in it isn't here, or there is a newer one in the account. partial: some of its words weren't certain to be seen, or couldn't be read, and are left out. */
export type PdfState = "disabled" | "not-indexed" | "queued" | "indexing" | "indexed" | "partial" | "cloud-only" | "password-protected" | "no-text" | "unsupported" | "too-large" | "storage-full" | "paused" | "cancelled" | "failed";
/** Why something of a page was left out, and on how many pages. hidden: it can't be seen; unsure: whether it can be seen isn't certain; khmer: its letters couldn't be made out; image: an image without text; slow, big, broken: the page itself. */
export type PdfWhy = "hidden" | "unsure" | "khmer" | "image" | "slow" | "big" | "broken";
export type PdfLeft = Partial<Record<PdfWhy, number>>;

/** A PDF that was read, or why it wasn't. Its name isn't here, only its id. gen: the number its pages are saved under, 0 when there are none. made: the version of the code that read it. */
export interface PdfDoc { file: string; v: number; gen: number; made: number; state: PdfState; pages: number; read: number; left: PdfLeft; bytes: number; /** how much room it would need, when there was none */ need?: number; tries: number; t: number }
/** A PDF that waits or is being read. at: the next page; first: what goes before the others; tries: worker failures since the last checkpoint. */
export interface PdfJob { file: string; v: number; gen: number; made: number; first: number; /** someone asked for this one */ asked: boolean; t: number; at: number; pages: number; read: number; left: PdfLeft; bytes: number; tries: number }
/** Some pages in one part of the index, in order: [gen, its first page here, how many, how much room their words take]. */
export interface PdfPart { id: number; refs: [number, number, number, number][]; n: number; dir: Float64Array; sizes: number[]; bytes: number }

export interface PdfUsage { bytes: number; budget: number; pages: number; documents: number; parts: number; /** What the browser says of the whole site. */ device: { usage: number; quota: number } | null }
export interface PdfStatus { file: string; state: PdfState; /** What is here of the file itself. */ local?: FileState; page?: number; pages?: number; read?: number; left?: PdfLeft; tries?: number; need?: number; /** It waits for the network: something that is needed to read it was never loaded here. */ offline?: boolean }
export interface PdfCoverage {
  state: "disabled" | "unsupported" | "ready" | "indexing" | "paused" | "storage-full" | "failed";
  /** Someone stopped the reading for now. */
  paused: boolean;
  /** Of the PDFs that could be searched: how many are, wait, or aren't read yet. */
  eligible: number; indexed: number; partial: number; waiting: number; local: number; /** too long or too big to be read by themselves: indexAvailable() reads them */ large: number;
  cloud: { files: number; bytes: number }; skipped: { size: number; storage: number; password: number; text: number; unsupported: number; failed: number; cancelled: number };
  pages: number; now: { file: string; page: number; pages: number } | null;
}

export interface PdfSearchOptions { projectId?: string; fileId?: string; limit?: number; signal?: AbortSignal; cursor?: string }
/** Where a passage is: a page, and pieces of the viewer's text of that page. sum: to know its words by when it is opened later. No words are in it. */
export interface PdfLocation { page: number; spans: [number, number][]; sum: string }
export interface PdfHit { fileId: string; fileVersion: number; page: number; /** start and length are places in excerpt */ excerpt: string; start: number; length: number; /** Each word, when they aren't next to each other. */ marks: [number, number][]; /** How well it fits, as in the search of the workspace: 4 as typed, 5 every word. score is higher for what comes first. */ tier: number; score: number; location: PdfLocation }
export interface PdfSearchResponse {
  /** Too short: fewer than three characters can't be looked up. Nothing was searched. */
  state: "ok" | "too-short" | "disabled" | "unsupported";
  hits: PdfHit[]; hasMore: boolean; nextCursor?: string;
  /** Not all pages that may have it were looked at yet: no hits doesn't mean that there are none. nextCursor goes on. */
  partial: boolean;
  /** Indexed documents in this scope with unreadable pages or omitted text. Independent of cursor progress. */
  partialDocuments?: number;
  indexedDocuments: number; eligibleDocuments: number; elapsedMs: number;
  /** Which state of the index this is from (getRevision). Only when state is ok. */
  revision?: string;
}

/** What the page and the worker (pdf-worker.ts) say to each other. Nothing of it goes anywhere else. */
export type PdfOrder =
  | { do: "read"; who: string; job: PdfJob; file: Blob; pages: number }
  | { do: "care"; who: string; tidy: boolean }
  | { do: "hold"; ms: number }
  | { do: "join"; who: string }
  | { do: "find"; id: number; q: string; allowed: Map<string, { v: number; updated: number }>; limit?: number; cursor?: string; ms?: number }
  | { do: "stop"; id: number }
  | { do: "clear" };
export type PdfReply =
  | { say: "page"; at: number; of: number }
  /** state: how it ended; nothing counts yet, the page says so after it looked at the file again. */
  | { say: "read"; state: PdfState; of: number; read: number; left: PdfLeft }
  | { say: "full"; need: number; device: boolean }
  | { say: "over" } | { say: "offline" } | { say: "unsupported" } | { say: "error"; name: string }
  | { say: "cared"; lost: PdfDoc[] }
  | { say: "found"; id: number; answer?: unknown; error?: string };
/** What is kept in localStorage: whose search in PDFs this is, and since when. */
export interface PdfFlag { who: string; since: number; paused?: boolean }
