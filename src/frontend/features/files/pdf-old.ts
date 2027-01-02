/* Old Khmer fonts, from before Unicode: Limon, Khek (Sangker, Bakheing, Kirirom, Ekreach, Kbach), AksarJhar and others put Khmer letters in the places of Latin ones, so
   "CMgW" is drawn as ជំងឺ. This finds such fonts in a PDF, also when the PDF has lost their names, and says which Khmer letter each place stands for.
   pdf-khmer.ts then puts the letters in order. The tables were read from the drawn letters of the fonts themselves. */
import type { DocState } from "./pdf-core.ts";
import * as C from "./pdf-core.js";
import { fontOf, strings, type Font } from "./pdf-words.js";

type Table = Record<string, string>;
const table = (...T: string[]): Table => Object.fromEntries(T.join(" ").split(/\s+/).filter(Boolean).map((x) => [x[0], x.slice(1)]));
const LETTERS = "kក xខ Kគ Xឃ gង cច qឆ Cជ Qឈ jញ dដ Dឌ Nណ tត Tទ nន bប pផ Bព Pភ mម yយ rរ lល vវ sស hហ Lឡ Gអ aា iិ Iី wឹ Wឺ uុ Uូ Yួ eេ Eែ Aៅ Mំ Hះ .។ -- 0០ 1១ 2២ 3៣ 4៤ 5៥ 6៦ 7៧ 8៨ 9៩";
/* the small foot of ញ, which is also put under ប, រ and ល for ឬ, ឫ and ឭ: pdf-khmer.ts knows those pairs */
const FOOT = "្ញ";
const TABLES: Record<string, { like: RegExp; big: number; of: Table }> = {
  limon: { like: /limon|lemon ?s\d|^lmn|chhay ?text/i, big: .48, of: table(LETTERS, `fថ Fធ zឋ Zឍ oៀ Oឿ R្រ S្ស V្វ J${FOOT} [ឲ្យ ]ឧ \\ឥ |ឮ _៍ \`៛ {“ }” ~ !1 @2 #3 $4 %5 ^6 &7 *8 (9 )ប +៎ ,្ប /, :៉ ;់ <្ព == >. ??
    ¡! ¢្ជ £${FOOT} ¤${FOOT} ¥្អ ¦) §្ធ ©្ច «ឪ ¬( ®្រ °% ²ៗ ³៖ ´ខ្ញុំ µ្ម ¶្ង ¹៛ »ឱ ¼/ ½័ ¾៏ ¿ំ Á្គ Ä្ឈ Åឺ Æ្ឍ Ç្ឃ Éឯ Íី Ð្ឌ Ñ្ណ Óឿ Ö្ភ ×ិ៍ Ø្ញ Úូ Üួ Þ្ទ ß្ថ á្ក ä្ឆ åឹ æ្ឋ ç្ខ éៃ íិ ð្ហ ñ្ន óៀ ö្ផ ÷+ ø្ល úុ ü្យ þ្ត ‘៊ ’៌`) },
  sangker: { like: /sangker/i, big: 1, of: table(LETTERS, `fថ Fធ zឋ Zឍ oៀ Oឿ Jពា Sាំ Vបា "៉ '់ &័ (( )) *៏ :: ?? @ៗ [ឲ្យ _៍ {ឱ ~្ន
    §្ស ¨្រ ©្ង «ៃ ¬ុ ¯ឿ ²ឥ ´្យ µ្ម ¸្ភ º្ប ½្ឋ ¿ៀ Â្ល Ã្វ Ä្ថ Å្ខ Æ${FOOT} Éឬ Í្ច Î្ឈ Ï្ស Ð៖ Óឧ ×បៅ Ø្ជ ß៊ á៌ äឯ æ្ទ çួ èូ éី ë្ឌ ì្ធ í្អ î: ï្ញ ð្គ õ្ព ö្ណ ú្ហ û្ក ‘្ត ’់ ”៉`) },
  khek: { like: /bakheing|kirirom|ekreach|kbach|khek/i, big: 1, of: table(LETTERS, `zថ Zធ oឲ្យ [ៀ {ៀ ]ឿ }ឿ R្រ S្ស V្វ Jពា "៉ &័ '់ (៌ )៊ *៏ !! ,្ក /? :បា ;៖ <្គ >ៗ ?ំ \\${FOOT} |្ប
    ¡្ខ ¢្ជ £% ¦្ញ ¨៉ ©្ច ¬្ព ®្រ ´់ µ្ម ¶បៅ ¾៍ Á្អ Æ្ធ Ç, Éឯ Íី Ð្ឌ Ñ្ណ Óឪ Õ● Ö្ភ Ø្ហ Úូ Üួ Þ្ទ ßឬ á្ង ä្ឆ æ្ថ ç. éៃ íិ ð្ឋ ñ្ន óឧ ÷៖ ø្ល úុ ü្យ þ្ត ‘( ’)`) },
  aksar: { like: /aksar ?jhar/i, big: .68, of: table(LETTERS, `zថ Zធ oឧ øឪ Gឯ /អ Jញ Øឲ …ឬ \\ៀ |ៀ »ៀ ]ឿ ®្រ √្វ ¥្យ ß្ស ~ប៉ {ប៊ Sស៊ Óហ៊ \`យ៉ ◊បា "៉ '់ ‡័ —៍ ·៌ ´ៃ ¨ុ Ëូ Áួ @ៗ ,, :: (( )) ??
    ˚្ក ≈្ខ \uf8ff្គ ©្ង ç្ច Ç្ជ Ô្ញ ƒ្ឋ Î្ឌ ˆ្ណ †្ត ∂្ត \u2126្ថ \u03a9្ថ Ê្ទ Û្ធ ñ្ន ∫្ប ÷្អ ı្ព ∏្ភ µ្ម ¬្ល ˙្ហ`) },
};
/** words that any longer Khmer text has; gibberish and other languages don't */
const COMMON = /ការ|និង|ដែល|មាន|ក្នុង|អ្នក|ដោយ|បាន|សម្រាប់|សំរាប់|ប្រជា|ឆ្នាំ|កម្ពុជា|ត្រូវ|ចំនួន|របស់|ខ្មែរ|ប្រើ|លោក|ធ្វើ|នេះ|ទៅ|មួយ|នៅ|ជំងឺ|ព្រះ|ច្បាប់|ដើម្បី|ប្រទេស/g;
/* fonts that are Latin for sure, so their text needs no reading */
const LATIN = /times|arial|helvet|calibri|courier|cambria|consol|georgia|verdana|tahoma|trebuchet|roboto|opensans|roman|minion|myriad|garamond|segoe|symbol|dingbat|wingding|nimbus|^cm[a-z]+\d/i;
const SIGNS = "iIuUMWw";

/** an old font: say gives the Khmer of a code, step how far it moves the pen in thousandths, big what its letter size is next to Khmer OS */
export interface Old { say: (c: number) => string; step: (c: number) => number; big: number }
interface Case { f: any; name: string; of: (c: number) => string; step: (c: number) => number; seen: string; latin?: boolean }
/** the name of an old font in the copy of the PDF, for the tools that read it: its letters are Khmer now, so Word needs a font that has them */
export const OLD = {
  mark(doc: DocState, f: any, o: Old) { const q: any = C.is(doc.get(f.Subtype)!, "Type0") ? doc.get((doc.get(f.DescendantFonts) as any)?.[0]) : f, d: any = q && doc.get(q.FontDescriptor); /* one that isn't in the file is found by its name */ if (!d || !(d.FontFile || d.FontFile2 || d.FontFile3)) return; const n = C.nm(String((doc.get(f.BaseFont) as any)?.n || "Old") + "-KhOld" + Math.round(o.big * 100)); f.BaseFont = q.BaseFont = d.FontName = n; },
  /** the font Word gets for it, and how its letter size changes */
  word(name: string) { const m = /-KhOld(\d+)/.exec(name), t = Object.values(TABLES).find((x) => x.like.test(name.replace(/^[A-Z]{6}\+/, ""))), big = m ? Number(m[1]) / 100 : t && name ? t.big : 0; return big ? { f: /kbach|muol|moul|mool|limon ?r\d/i.test(name) ? "Khmer OS Muol Light" : "Khmer OS Siemreap", big } : null; },
};
/* written out, as some versions of Node leave these out of windows-1252 */
const WIN = "windows-1252", HIGH = "€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ";
const decoded = new Map<string, string[]>();
const page = (name: string) => { let L = decoded.get(name); if (!L) { const d = new TextDecoder(name); decoded.set(name, L = [...Array(256).keys()].map((i) => (name === WIN && i > 127 && i < 160 ? HIGH[i - 128] : d.decode(Uint8Array.of(i))))); } return L; };
/** which Latin letter a code would be, and how wide it is */
function caseOf(doc: DocState, f: any, own: Font): Case | null {
  const name = String((doc.get(f.BaseFont) as any)?.n || "").replace(/^[A-Z]{6}\+/, ""), kind: any = doc.get(f.Subtype); if (C.is(kind, "Type3") || LATIN.test(name)) return null;
  const wide = C.is(kind, "Type0"), q: any = wide ? doc.get((doc.get(f.DescendantFonts) as any)?.[0]) : f; if (!q || (wide && !own.map)) return null; if (own.map && [...own.map.values()].some((s) => /[\u0370-\u03bb\u03bd-\u1fff\u2e80-\uabff]/.test(s))) return null; /* (a Greek \u03bc is taken for \u00b5) */
  const e: any = doc.get(f.Encoding), base = C.is(e, "MacRomanEncoding") || (e && C.is(doc.get(e.BaseEncoding)!, "MacRomanEncoding")) ? "macintosh" : WIN, P = page(base), W = new Map<number, number>();
  if (wide) { const L: any[] = (doc.get(q.W) as any) || []; for (let i = 0; i < L.length;) { const a = Number(doc.get(L[i])), b: any = doc.get(L[i + 1]); if (Array.isArray(b)) { b.forEach((w, k) => W.set(a + k, Number(doc.get(w)))); i += 2; } else { for (let c = a; c <= b && c < a + 65536; c++) W.set(c, Number(doc.get(L[i + 2]))); i += 3; } } }
  else { const a = Number(doc.get(f.FirstChar)) || 0; ((doc.get(f.Widths) as any) || []).forEach((w: any, k: number) => W.set(a + k, Number(doc.get(w)))); }
  const dw = wide ? doc.get(q.DW) : 0, rest = typeof dw === "number" ? dw : 1000;
  /* the letters of a symbol font stand at U+F000 and up */
  const of = (c: number) => { const s = own.map?.get(c), n = s ? s.charCodeAt(0) : 0; return s ? (n >= 0xf020 && n <= 0xf0ff ? page(WIN)[n & 255] : s === "\u03bc" ? "\u00b5" : s) : wide ? "" : P[c]; };
  return { f, name, of, step: (c) => W.get(c) ?? rest, seen: "" };
}
/** how much of a text is common Khmer words when it is read with a table; written: puts the letters in order */
const score = (s: string, T: Table, written: (L: string[]) => { s: string }[]) => { const o = written([...s].map((c) => T[c] ?? c)).map((w) => w.s).join(""); return [...o.matchAll(COMMON)].reduce((n, m) => n + m[0].length, 0) / Math.max(40, o.length); };
/** the old Khmer fonts of a PDF */
export async function oldFonts(doc: DocState, words: Map<any, Font>, written: (L: string[]) => { s: string }[]): Promise<Map<any, Old>> {
  const out = new Map<any, Old>(), cases = new Map<Font, Case>(), met = new Set<any>(), known = (c: Case) => Object.values(TABLES).find((t) => t.like.test(c.name) && c.name);
  const look = async (res: any, deep: number): Promise<void> => {
    const F: any = res && doc.get(res.Font), X: any = res && doc.get(res.XObject);
    for (const k in F || {}) { const f: any = doc.get(F[k]); if (!f || met.has(f)) continue; met.add(f); const own = await fontOf(doc, f, words), c = caseOf(doc, f, own); if (c) cases.set(own, c); }
    if (deep < 6) for (const k in X || {}) { const x: any = doc.get(X[k]); if (!(x instanceof C.Sm) || met.has(x) || !C.is((x.d as any).Subtype, "Form")) continue; met.add(x); await look(doc.get((x.d as any).Resources), deep + 1); }
  };
  for (const p of doc.pages) await look(doc.get((doc.get(p as any) as any).Resources), 0);
  if (!cases.size) return out;
  /* signs above and below take no room, where the same places in a Latin font hold the narrowest and the widest letters */
  const narrow = (c: Case, code: number) => { const s = c.of(code); return s && SIGNS.includes(s) ? c.step(code) < 40 : undefined; }, flat = new Set<Case>();
  for (let n = 0; n < doc.pages.length && (n < 40 || flat.size) && [...cases.values()].some((c) => !c.latin && c.seen.length < 1500); n++) await strings(doc, n, words, (f, s) => {
    const c = cases.get(f); if (!c || c.latin || c.seen.length > 1500) return;
    for (let i = 0; i + f.size <= s.length; i += f.size) { const code = f.size === 1 ? s.charCodeAt(i) : s.charCodeAt(i) << 8 | s.charCodeAt(i + 1), thin = narrow(c, code); if (thin === false) { c.latin = true; return; } if (thin) flat.add(c); c.seen += c.of(code); }
  });
  const all = [...cases.values()].filter((c) => !c.latin && c.seen.trim()), left = all.filter((c) => flat.has(c) || known(c)), pick = new Map<Case, (typeof TABLES)[string]>(), votes = new Map<(typeof TABLES)[string], number>();
  for (const c of left) { const named = known(c), best = Object.values(TABLES).map((t) => ({ t, n: score(c.seen, t.of, written) })).sort((a, b) => b.n - a.n)[0], t = best.n > .06 && c.seen.length > 60 ? best.t : named; if (t) { pick.set(c, t); votes.set(t, (votes.get(t) || 0) + c.seen.length); } }
  /* a font with only a few words, like a title's, goes with the others */
  const most = [...votes].sort((a, b) => b[1] - a[1])[0]?.[0];
  /* and so does one that only holds a letter or two to put under others */
  if (most) left.push(...all.filter((c) => !left.includes(c) && [...c.seen].every((x) => x > "\u00a0" && /^\u17d2/.test(most.of[x] || ""))));
  for (const c of left) { const t = pick.get(c) || most; if (!t) continue; out.set(c.f, { big: t.big, step: c.step, say: (code) => { const s = c.of(code); return /^[\s\u00a0]*$/.test(s) ? (s ? " " : "") : [...s].map((x) => t.of[x] ?? "\ufffd").join(""); } }); }
  return out;
}
