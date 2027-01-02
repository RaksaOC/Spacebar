/* How tall the letters of a text really are. Word cuts off what stands out of a line of a fixed height: it gives four fifths of the line to what is above the foot of the
   letters, and one fifth to what hangs below. Khmer signs stand over and under each other, in some fonts much higher and deeper than in others, so they are measured. */
export interface Said { s: string; f?: string; z: number; b?: boolean; i?: boolean; /** how much higher it stands */ rise?: number }
let pen: CanvasRenderingContext2D | undefined; const had = new Map<string, [number, number]>();
/** how far a text reaches above the foot of its letters, and below it, in points */
export function tallOf(R: Said[]): { up: number; down: number } {
  pen ||= document.createElement("canvas").getContext("2d")!; let up = 0, down = 0;
  for (const r of R) { const s = r.s.replace(/\u200b/g, "").trim(); if (!s || !r.z) continue; const f = (r.f || "").replace(/["!]/g, ""), k = `${r.b ? "bold " : ""}${r.i ? "italic " : ""}|${f}|${s}`; let m = had.get(k);
    if (!m) { pen.font = `${r.i ? "italic " : ""}${r.b ? "bold " : ""}100px ${f ? `"${f}",` : ""}"Khmer OS Siemreap","Leelawadee UI","Khmer UI",sans-serif`; const q = pen.measureText(s); m = [q.actualBoundingBoxAscent / 100, q.actualBoundingBoxDescent / 100]; if (had.size > 20000) had.clear(); had.set(k, m); }
    up = Math.max(up, m[0] * r.z + (r.rise || 0)); down = Math.max(down, m[1] * r.z - (r.rise || 0)); }
  return { up, down };
}
/** the lowest line that cuts nothing off; h: the line it has. A hair's breadth isn't seen */
export const lineFor = (R: Said[], h: number): number => { const { up, down } = tallOf(R), z = Math.max(0, ...R.map((r) => r.z)) * .03; return Math.max(h, (up - z) / .8, (down - z) / .2); };
