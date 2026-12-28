/* The pets that walk along the bottom of the page. */
export interface PetData { k: string; c?: number; h?: string; n?: string; off?: boolean }
export interface Pet {
  d: PetData;
  el: HTMLElement;
  inn: HTMLElement;
  art: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  dir: number;
  tilt: number;
  /** What it does now, and until when. */
  st: string;
  until: number;
  f: string;
  tx: number;
  ty: number;
  j: { x0: number; y0: number; x1: number; y1: number; h: number; t: number; d: number; k: string; };
  line: string;
}
