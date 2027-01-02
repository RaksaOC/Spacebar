/* Khmer PDFs as different programs write them, for the tests of the PDF search.
     word      the way Word and InDesign do it: each drawn shape has the name of one letter, so what is copied out of it is wrong ("កើត" comes out as "កកើត"). The outlines are the font's own
     printed   the browser's own "save as PDF", which says the real letters next to the drawn ones
     quartz    the Mac's own, which has no names for many of the shapes */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import * as kit from "fontkit";
export const fontkit = kit as unknown as { openSync(file: string): any }; /* the types here are those of its browser build */
import type { Page } from "./chrome.mts";
import { pdf } from "./pdf-make.mts";

/** Folders with Khmer .ttf files: KHMER_FONTS=<folder>, such as Battambang, Hanuman and Noto Sans Khmer from Google Fonts. */
export const fonts = (): string[] => (process.env.KHMER_FONTS && existsSync(process.env.KHMER_FONTS) ? readdirSync(process.env.KHMER_FONTS).filter((f) => /\.ttf$/i.test(f)).map((f) => path.join(process.env.KHMER_FONTS!, f)) : []);
export const LINES = ["ច្បាប់ទីពីររបស់ញូតុន ចែងថា កម្លាំង F = ma។", "សន្ទុះ (សំទុះ) និងចលនា ល្បឿន ១២៣ គ.ម.", "សាកលវិទ្យាល័យ ការសិក្សា និងសៀវភៅ", "Newton's second law កម្លាំងសរុប 42 N", "ស្ត្រី ក្រុម ខ្មែរ ព្រះ ធ្វើ កើត កំពង់ ប៉ុន្តែ ស៊ី ញ៉ាំ", "បណ្ឌិត សង្គ្រាម អង្គុយ ដឹកនាំ ឆ្នាំថ្មី ភាសា យើង"];

export function word(file: string, lines: string[] = LINES, o: { size?: number; step?: number; /** drawn on top */ over?: string } = {}): Buffer {
  const f = fontkit.openSync(file); if (!f.hasGlyphForCodePoint(65)) lines = lines.map((s) => s.replace(/[A-Za-z]+('s)?/g, "").trim()); /* some have no Latin letters */ const size = o.size || 16, em = f.unitsPerEm, K = 1000 / em, used = new Map<number, [number, string]>(); let c = ""; const hex = (n: number) => n.toString(16).padStart(4, "0");
  lines.forEach((s, i) => { const run = f.layout(s); let x = 0, steps = ""; run.glyphs.forEach((g: any, j: number) => { const p = run.positions[j], adv = g.advanceWidth * K; if (!used.has(g.id)) used.set(g.id, [adv, String.fromCodePoint(g.codePoints[0] || 0x20)]); const off = p.xOffset * K; if (off) steps += ` ${-off.toFixed(2)} `; steps += `<${hex(g.id)}>`; const left = off + adv - p.xAdvance * K; if (Math.abs(left) > 0.01) steps += ` ${left.toFixed(2)} `; x += p.xAdvance; }); c += `BT /K1 ${size} Tf 0 0 0 rg 1 0 0 1 72 ${720 - i * (o.step || size * 1.9)} Tm [${steps}] TJ ET\n`; });
  return pdf([{ c: c + (o.over || "") }], { fonts: (add) => {
    const data = readFileSync(file), name = "ABCDEE+" + String(f.postscriptName || path.basename(file, ".ttf")).replace(/[^A-Za-z0-9-]/g, ""), L = [...used], box = [f.bbox.minX, f.bbox.minY, f.bbox.maxX, f.bbox.maxY].map((v) => Math.round(v * K)).join(" ");
    const body = add(`<< /Length ${data.length} /Length1 ${data.length} >>`, data), desc = add(`<< /Type /FontDescriptor /FontName /${name} /Flags 32 /FontBBox [${box}] /ItalicAngle 0 /Ascent ${Math.round(f.ascent * K)} /Descent ${Math.round(f.descent * K)} /CapHeight 700 /StemV 80 /FontFile2 ${body} >>`), cid = add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} /DW 1000 /CIDToGIDMap /Identity /W [${L.map(([g, [w]]) => `${g} [${w.toFixed(1)}]`).join(" ")}] >>`);
    const map = `/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n${L.length} beginbfchar\n${L.map(([g, [, u]]) => `<${hex(g)}> <${[...u].map((ch) => hex(ch.charCodeAt(0))).join("")}>`).join("\n")}\nendbfchar endcmap end end`, to = add(`<< /Length ${map.length} >>`, map);
    return `/K1 ${add(`<< /Type /Font /Subtype /Type0 /BaseFont /${name} /Encoding /Identity-H /DescendantFonts [${cid}] /ToUnicode ${to} >>`)}`;
  } });
}
/** font: a file, or the name of a font of this computer. html: instead of the lines. */
export async function printed(p: Page, font: string, html?: string): Promise<Buffer> {
  const own = font.endsWith(".ttf"); await p.run(async (face: string, body: string) => { document.head.querySelectorAll("style").forEach((s) => s.remove()); const s = document.createElement("style"); s.textContent = face; document.head.append(s); document.body.innerHTML = body; await Promise.all([...document.fonts].map((f) => f.load())); await document.fonts.ready; }, `${own ? `@font-face{font-family:K;src:url(data:font/ttf;base64,${readFileSync(font).toString("base64")})}` : ""}@page{margin:20mm}body{margin:0;font:16px/1.9 ${own ? "K" : `"${font}"`},sans-serif}p{margin:0 0 6px}`, html || LINES.map((l) => `<p>${l}</p>`).join(""));
  return Buffer.from((await p.send("Page.printToPDF", { printBackground: true })).data, "base64");
}
/** On a Mac only. */
export function quartz(font: string, lines = LINES): Buffer {
  const dir = mkdtempSync(path.join(tmpdir(), "spacebar-quartz-")), out = path.join(dir, "a.pdf"), text = path.join(dir, "a.txt"); try {
    writeFileSync(text, lines.join("\n")); execFileSync("osascript", ["-l", "JavaScript", "-e", `ObjC.import("AppKit"); function run([out, name, file]) { const s = $.NSString.stringWithContentsOfFileEncodingError(file, $.NSUTF8StringEncoding, null), f = $.NSFont.fontWithNameSize(name, 16), R = $.NSMakeRect(0, 0, 500, 660), v = $.NSTextView.alloc.initWithFrame(R); v.setFont(f); v.setString(s); v.setFont(f); v.dataWithPDFInsideRect(R).writeToFileAtomically(out, true); }`, out, font, text]); return readFileSync(out);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
