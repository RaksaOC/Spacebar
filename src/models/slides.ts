/* A presentation: pages that are each a canvas of one size. */
import type { CanvasDoc } from "./canvas.ts";

export interface SlideBack { k: string; n: number; l: string }
export interface SlidePage { id: string; key: string; title: string; kind: string; hide: boolean; back?: SlideBack; doc: CanvasDoc }
/** tpl: the look it has. pics: pictures that are on more than one page, once. */
export interface SlideDeck { v: number; tpl: string; dark: boolean; pages: SlidePage[]; pics?: string[] }
