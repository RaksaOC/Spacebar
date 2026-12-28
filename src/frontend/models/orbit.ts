/* The planets around the helmet on the projects page. */
export interface OrbitBox {
  key: string;
  ids?: string[];
  n: string;
  t: number;
  c?: string;
  href?: string;
  d?: string;
  sub?: string;
  icon?: string;
  moons?: string[];
  rest?: number;
  add?: number;
  el: HTMLElement;
  cv?: HTMLCanvasElement;
  seed: number;
  rgb: number[];
  moon3: number[][];
  on: boolean | number | boolean;
  x: number;
  y: number;
  z: number;
  a: any;
  at: number;
  ring: number;
  size: number;
  start: number | number | boolean | number[];
  turn: number;
  wait: number;
  rows?: any[];
  box?: any;
  go?: () => void;
  pale?: HTMLSpanElement;
  wide?: number;
  g?: any;
  p?: any;
}

/** A project as the page shows it: name, colour, folder it is in, its notes and how many files. */
export interface ProjectCard { id: string; n: string; c: string; g: string; notes: any[]; files: number; t: number }
