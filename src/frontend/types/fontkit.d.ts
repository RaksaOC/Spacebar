/** fontkit (reads font files and joins letters), only what the PDF maker uses. */
declare module "fontkit" {
  export interface Glyph { id: number; codePoints: number[]; advanceWidth: number; path: { commands: { command: string; args: number[] }[] } }
  export interface GlyphRun { glyphs: Glyph[]; positions: { xAdvance: number; yAdvance: number; xOffset: number; yOffset: number }[] }
  export interface Font {
    unitsPerEm: number; ascent: number; descent: number; postscriptName: string | null; variationAxes: Record<string, { min: number; default: number; max: number }>;
    hasGlyphForCodePoint(code: number): boolean; getGlyph(id: number): Glyph; getVariation(settings: Record<string, number>): Font; layout(text: string, features?: Record<string, boolean>): GlyphRun;
  }
  export function create(bytes: Uint8Array): Font;
}
