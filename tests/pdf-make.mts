/* Writes small PDFs for the tests, so that each test says itself what is on the page. A page is the drawing steps of a PDF, as text: T(x, y, "words", { size, font }) draws words, box(x, y, w, h, "1 0 0") a rectangle. */
import { createHash } from "node:crypto";
import { deflateSync } from "node:zlib";
export interface Made { /** the steps of the page */ c: string; w?: number; h?: number; rotate?: number; crop?: number[]; /** more in its Resources: "/ExtGState << /G1 5 0 R >>" */ res?: (add: Add) => string; /** its annotations: the insides of each */ notes?: (add: Add) => string[] }
export type Add = (dict: string, stream?: string | Uint8Array) => string;
const FONTS = ["Helvetica", "Courier", "Times-Roman", "Helvetica-Bold", "ZapfDingbats"], esc = (s: string) => s.replace(/[\\()]/g, "\\$&");
export const T = (x: number, y: number, s: string, o: { size?: number; font?: number; color?: string; mode?: number; matrix?: string } = {}) => `BT /F${o.font || 1} ${o.size || 12} Tf ${o.color || "0 0 0"} rg ${o.mode ?? 0} Tr ${o.matrix || "1 0 0 1"} ${x} ${y} Tm (${esc(s)}) Tj ET\n`;
export const box = (x: number, y: number, w: number, h: number, color = "0 0 0") => `${color} rg ${x} ${y} ${w} ${h} re f\n`;
const bin = (s: string) => Buffer.from(s, "latin1");

/* RC4 with 40 bits, the oldest way to lock a PDF: enough to have one with a password */
const PAD = Buffer.from("28BF4E5E4E758A4164004E56FFFA01082E2E00B6D0683E802F0CA9FE6453697A", "hex"), md5 = (...b: Uint8Array[]) => createHash("md5").update(Buffer.concat(b)).digest();
function rc4(key: Uint8Array, data: Uint8Array) { const S = Uint8Array.from({ length: 256 }, (_, i) => i); let j = 0; for (let i = 0; i < 256; i++) { j = (j + S[i] + key[i % key.length]) & 255; [S[i], S[j]] = [S[j], S[i]]; } let i = 0; j = 0; return Buffer.from(data.map((b) => { i = (i + 1) & 255; j = (j + S[i]) & 255; [S[i], S[j]] = [S[j], S[i]]; return b ^ S[(S[i] + S[j]) & 255]; })); }

export function pdf(pages: Made[], o: { password?: string; /** an owner's password only: it opens, but is locked against changes */ locked?: boolean; more?: (add: Add) => string; press?: boolean; fonts?: (add: Add) => string } = {}): Buffer {
  const objs: [string, Uint8Array | null][] = [], add: Add = (dict, stream) => { objs.push([dict, stream === undefined ? null : typeof stream === "string" ? bin(stream) : stream]); return `${objs.length} 0 R`; };
  add(""); add(""); const fonts = FONTS.map((n, i) => `/F${i + 1} ${add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n}${n === "ZapfDingbats" ? "" : " /Encoding /WinAnsiEncoding"} >>`)}`).join(" ") + (o.fonts ? " " + o.fonts(add) : "");
  const kids = pages.map((p) => { const z = o.press ? deflateSync(bin(p.c)) : bin(p.c), c = add(`<< ${o.press ? "/Filter /FlateDecode " : ""}/Length ${z.length} >>`, z), notes = (p.notes?.(add) || []).map((n) => add(`<< /Type /Annot ${n} >>`)); return add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${p.w || 612} ${p.h || 792}] ${p.crop ? `/CropBox [${p.crop.join(" ")}]` : ""} ${p.rotate ? `/Rotate ${p.rotate}` : ""} /Contents ${c} /Resources << /Font << ${fonts} >> ${p.res?.(add) || ""} >> ${notes.length ? `/Annots [${notes.join(" ")}]` : ""} >>`); });
  const more = o.more?.(add) || ""; objs[0] = [`<< /Type /Catalog /Pages 2 0 R ${more} >>`, null]; objs[1] = [`<< /Type /Pages /Count ${kids.length} /Kids [${kids.join(" ")}] >>`, null];
  const id = Buffer.from("0123456789abcdef"); let key: Buffer | null = null, trailer = ""; if (o.password !== undefined || o.locked) {
    const user = Buffer.concat([bin(o.password || ""), PAD]).subarray(0, 32), owner = Buffer.concat([bin("owner"), PAD]).subarray(0, 32), O = rc4(md5(owner).subarray(0, 5), user), P = Buffer.alloc(4); P.writeInt32LE(-44); key = md5(user, O, P, id).subarray(0, 5); const U = rc4(key, PAD); trailer = `/Encrypt ${add(`<< /Filter /Standard /V 1 /R 2 /O <${O.toString("hex")}> /U <${U.toString("hex")}> /P -44 >>`)}`;
  }
  const out: Buffer[] = [bin("%PDF-1.7\n%\xe2\xe3\xcf\xd3\n")], at: number[] = []; let n = out[0].length; const put = (b: Buffer) => { out.push(b); n += b.length; };
  objs.forEach(([dict, stream], i) => { at.push(n); const s = stream && key ? rc4(md5(key, Buffer.from([(i + 1) & 255, (i + 1) >> 8, 0, 0, 0])).subarray(0, 10), stream) : stream; put(bin(`${i + 1} 0 obj\n${dict}\n`)); if (s) { put(bin("stream\n")); put(Buffer.from(s)); put(bin("\nendstream\n")); } put(bin("endobj\n")); });
  const start = n; put(bin(`xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((a) => String(a).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${objs.length + 1} /Root 1 0 R ${trailer} /ID [<${id.toString("hex")}> <${id.toString("hex")}>] >>\nstartxref\n${start}\n%%EOF\n`)); return Buffer.concat(out);
}
/** A picture of one colour, as a resource: draw it with "q 200 0 0 50 x y cm /Im1 Do Q". */
export const picture = (add: Add, rgb: [number, number, number], filter?: string) => add(`<< /Type /XObject /Subtype /Image /Width 16 /Height 16 /ColorSpace /DeviceRGB /BitsPerComponent 8 ${filter || ""} /Length 768 >>`, Uint8Array.from({ length: 768 }, (_, i) => rgb[i % 3]));
/** A piece of a page that is drawn with "/Fm1 Do". */
export const form = (add: Add, c: string, o: { bbox?: number[]; more?: string; res?: string } = {}) => add(`<< /Type /XObject /Subtype /Form /BBox [${(o.bbox || [0, 0, 612, 792]).join(" ")}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> ${o.res || ""} >> ${o.more || ""} /Length ${c.length} >>`, c);
