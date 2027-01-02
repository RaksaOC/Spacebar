/* The text of PDFs in a form that can be compared, and the lists that say on which pages three letters stand next to each other (src/frontend/features/pdf-search/pdf-normalize.ts, pdf-index.ts). */
import assert from "node:assert/strict";
import { test } from "node:test";
import { esm, words } from "./esm.mts";

const V1 = words(), N = await esm("features/pdf-search/pdf-normalize.ts"), I = await esm("features/pdf-search/pdf-index.ts");
const KM = "ច្បាប់ទីពីររបស់ញូតុន", MIX = ["Newton’s Second Law: F = ma", "The exam-\nple of a well-\nknown law", KM, "កម្លាំង ស្មើ នឹង ម៉ាស", "សាកលវិទ្យាល័យ\nភូមិន្ទភ្នំពេញ", "Newton បានសរសេរ ច្បាប់ ទី ២", "ﬁnal ﬂow ＡＢＣ ½", "a\u001eb c\u001ed", "İstanbul STRASSE ΣΑΣ", "x  =  y+\n1", "soft\u00ad\nhyphen zero\u200bwidth", "👩‍👩‍👧 family 🇰🇭 flag", "  edges  ", "", "-\na", "A-\nB", "F=ma E = mc² a<b"];
/* made-up text, always the same, from letters that have something to them */
let seed = 7; const any = (n: number) => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; }, BITS = [..."abzAZ09 -=+.,'’\n\n  \u00ad\u200b\u001eកខ្មែរាិីុូេោះៈ៉៊១២ﬁßİ\u0301\u0327é½²👩‍🇰🇭Σς\u2010\t<>".normalize("NFC")], noise = (n: number) => Array.from({ length: n }, () => BITS[any(BITS.length)]).join("");

test("what is compared is what the workspace search compares, where it has nothing of its own to say", () => { for (const s of ["Newton’s “Law”", "ÀÉ ﬁ", "Ｆｕｌｌ", "two  spaces\tand tabs", KM]) assert.equal(N.normal(s), V1.fold(s)); });
test("the quick way for plain text gives the same as the long one", () => { const L = ["a", "B", " ", "\n", "\t", "\r", "-", "-\n", "=", "\v", "1", "é", "ក", "\u00a0", "\u001e"]; for (let n = 0; n < 20000; n++) { const s = Array.from({ length: 1 + any(9) }, () => L[any(n % 2 ? 11 : L.length)]).join(""), one = V1.fold(s.replace(/(\p{Ll})[-\u00ad\u2010]\n(?=\p{Ll})/gu, "$1")).replace(/(?<=[\u1780-\u17d3\u17dc\u17dd]) (?=[\u1780-\u17d3\u17dc\u17dd])| (?=[=+<>\u00b1\u00d7\u00f7^\u2260\u2264\u2265\u2248])|(?<=[=+<>\u00b1\u00d7\u00f7^\u2260\u2264\u2265\u2248]) /g, ""); assert.equal(N.normal(s), one, JSON.stringify(s)); } });
test("a line break is a space, and a word that is split by one is whole again", () => { assert.equal(N.normal("the exam-\nple is\nhere"), "the example is here"); assert.equal(N.normal("soft\u00ad\nhyphen"), "softhyphen"); assert.equal(N.normal("Part A-\nB and 3-\n4"), "part a- b and 3- 4", "only between small letters"); });
test("spaces between Khmer letters don't count, others do", () => { assert.equal(N.normal("ច្បាប់ ទី ពីរ\nរបស់ ញូតុន"), N.normal(KM)); assert.equal(N.normal("ច្បាប់\u200bទីពីរ"), "ច្បាប់ទីពីរ"); assert.equal(N.normal("ញូតុន Newton ២ ៣"), "ញូតុន newton ២ ៣"); });
test("a formula is the same with spaces and without", () => { assert.equal(N.normal("F = ma"), N.normal("F=ma")); assert.equal(N.normal("a + b"), N.normal("a+b")); assert.notEqual(N.normal("a - b"), N.normal("a-b"), "a dash isn't always a minus"); });
test("every character knows where it was, and the two ways to make it never differ", () => {
  for (const s of [...MIX, ...Array.from({ length: 3000 }, () => noise(1 + any(40)))]) { const P = N.places(s); assert.equal(P.t, N.normal(s), JSON.stringify(s)); assert.equal(P.from.length, P.t.length); assert.equal(P.to.length, P.t.length); for (let i = 0; i < P.t.length; i++) { assert.ok(P.from[i] < P.to[i] && P.to[i] <= s.length); if (i) assert.ok(P.from[i] >= P.from[i - 1], JSON.stringify(s)); } }
  const s = "See Newton’s sec-\nond law", P = N.places(s), i = P.t.indexOf("second"); assert.equal(s.slice(P.from[i], P.to[i + 5]), "sec-\nond"); const k = `ដូច្នេះ ${KM} គឺ`, Q = N.places(k), j = Q.t.indexOf(N.normal("ញូតុន")); assert.equal(k.slice(Q.from[j], Q.to[j + 4]), "ញូតុន");
});
test("the words around a match are cut between whole letters, and read on over line breaks", () => {
  const s = "one two three ".repeat(30) + "the exam-\nple of\nforce " + "four five six ".repeat(30), P = N.places(s), i = P.t.indexOf("example of force"), x = N.excerpt(s, P.from[i], P.to[i + 15]); assert.ok(x.t.length <= 170); assert.equal(x.t.slice(x.a, x.b), "example of force"); assert.ok(x.t.startsWith("…") && x.t.endsWith("…")); assert.ok(!/\n/.test(x.t));
  const k = (KM + " ").repeat(40), Q = N.places(k), j = Q.t.indexOf(N.normal("ញូតុន"), 400), y = N.excerpt(k, Q.from[j], Q.to[j + 4]); assert.equal(y.t.slice(y.a, y.b), "ញូតុន"); assert.ok(!/^…?[\u17b6-\u17d3]/.test(y.t), "not in the middle of a letter"); assert.ok(!/\u17d2…$/.test(y.t));
  const z = N.excerpt("short", 0, 5); assert.deepEqual([z.t, z.a, z.b], ["short", 0, 5]); const long = "x".repeat(500), w = N.excerpt(long, 0, 500); assert.ok(w.t.length <= 210); assert.equal(w.a, 0); const b = N.excerpt("first part\u001esecond part\u001ethird", 18, 22); assert.equal(b.t, "second part", "never words of another block"); assert.equal(b.t.slice(b.a, b.b), "part");
});
test("whatever the text, what is marked in the excerpt is what was found", () => {
  for (let n = 0; n < 4000; n++) { const s = noise(5 + any(400)), P = N.places(s); if (P.t.length < 5) continue; const len = 3 + any(Math.min(30, P.t.length - 3)), i = any(P.t.length - len); if (P.t.slice(i, i + len).includes("\u001e") || P.t[i] === " " || P.t[i + len - 1] === " ") continue; const x = N.excerpt(s, P.from[i], P.to[i + len - 1]), got = N.normal(x.t.slice(x.a, x.b)); assert.ok(x.t.length <= 260, String(x.t.length)); assert.ok(!/[\n\u001e]/.test(x.t)); assert.ok(got.includes(P.t.slice(i, i + len)) || P.t.slice(i, i + len).startsWith(got.slice(0, 100)) , JSON.stringify([s, P.t.slice(i, i + len), x])); }
});
test("whether something is long enough to look for", () => { assert.equal(N.need("ab"), false); assert.equal(N.need("  a  b "), true, "a space counts when it is inside"); assert.equal(N.need("F=m"), true); assert.equal(N.need("ក"), false); assert.equal(N.need("ក្រ"), true, "one Khmer letter with one under it is three characters"); assert.equal(N.need("ញូ"), false); });

/* ---------- the lists ---------- */
const PAGES = Array.from({ length: 300 }, (_, i) => N.normal(`page ${i} ${i % 3 ? "motion and force" : "energy"} ${i === 77 ? "needle in hay" : ""} ${KM.slice(i % 9)} ${noise(200)}`)), part = (L: string[], first = 0) => I.build(L.map((t, i) => ({ at: first + i, grams: I.grams(t) })));
const on = (S: any, q: string) => { const got = I.wanted(q).map((g: number) => I.lookup(S.dir, S.blocks, g)); return I.every(got); }, really = (L: string[], q: string) => L.flatMap((t, i) => (I.wanted(q).every((g: number) => I.grams(t).includes(g)) ? [i] : []));
test("three letters next to each other, none across the end of a block", () => { assert.equal(I.grams("abcd").length, 2); assert.equal(I.grams("aaaaaa").length, 1); assert.equal(I.grams("ab").length, 0); assert.equal(I.grams("ab\u001ecd").length, 0); const g = I.grams("zebra newton zebra"); assert.deepEqual([...g], [...g].sort((a, b) => a - b)); });
test("the pages that have every three letters of it, and no other page", () => { const L = PAGES.slice(0, 256), S = part(L); for (const q of ["motion and force", "needle in hay", "energy", "page 12", N.normal("ញូតុន"), "nothing like it", N.normal(KM)]) assert.deepEqual(on(S, q), really(L, q), q); assert.ok(on(S, "motion and force").length > 100, "many pages"); assert.deepEqual(on(S, "needle in hay"), [77]); });
test("lists come back from their bytes as they were, rare and common letters alike", () => { const S = part(PAGES.slice(0, 256)), all = new Map<number, number[]>(); for (const b of S.blocks) for (const [g, L] of I.open(b)) all.set(g, L); const want = new Map<number, number[]>(); PAGES.slice(0, 256).forEach((t, i) => { for (const g of I.grams(t)) want.set(g, [...(want.get(g) || []), i]); }); assert.equal(all.size, want.size); for (const [g, L] of want) assert.deepEqual(all.get(g), L); });
test("two small ones become one, and a document leaves without a trace", () => {
  const a = part(PAGES.slice(0, 60)), b = part(PAGES.slice(60, 100)), both = I.merge([{ blocks: a.blocks, move: (p: number) => p }, { blocks: b.blocks, move: (p: number) => p + 60 }]); assert.deepEqual(both, part(PAGES.slice(0, 100)));
  const less = I.merge([{ blocks: both.blocks, move: (p: number) => (p === 77 ? -1 : p > 77 ? p - 1 : p) }]); assert.deepEqual(less, part(PAGES.slice(0, 100).filter((_, i) => i !== 77))); assert.ok(!Buffer.concat(less.blocks).equals(Buffer.concat(both.blocks))); assert.deepEqual(on(less, "needle in hay"), []); assert.deepEqual(I.merge([{ blocks: both.blocks, move: () => -1 }]).blocks, []);
});
test("more than 256 pages don't go in one", () => { assert.throws(() => part(PAGES)); });
test("damaged lists are noticed, not followed", () => { const S = part(PAGES.slice(0, 50)), cut = S.blocks[0].slice(0, 9); assert.throws(() => [...I.open(cut)]); });

/* ---------- a page, packed ---------- */
for (const codec of ["CompressionStream", "DecompressionStream"] as const) {
  test(`a browser whose ${codec} lacks deflate-raw can still save and open pages`, async () => {
    const real = globalThis[codec], page = { text: KM.repeat(100), runs: [[0, 0, KM.length * 100]], right: false };
    try {
      (globalThis as any)[codec] = class { constructor() { throw new TypeError("Unsupported format"); } };
      const bytes = await I.pack(page);
      assert.equal(bytes[0], 0);
      assert.deepEqual(await I.unpack(bytes), page);
    } finally { (globalThis as any)[codec] = real; }
  });
}
test("a page comes back with its words and the places of them", async () => {
  const pages = [{ text: `Newton’s law\u001e${KM}`, runs: [[0, 5, 12], [13, 40, KM.length]], right: false }, { text: "", runs: [], right: true }, { text: "x".repeat(50000), runs: [[0, 1e6, 50000]], right: true }];
  for (const p of pages) { const z = await I.pack(p); assert.deepEqual(await I.unpack(z), p); } assert.ok((await I.pack(pages[2])).length < 300, "it is pressed");
  const was = globalThis.CompressionStream; try { (globalThis as any).CompressionStream = undefined; const plain = await I.pack(pages[0]); assert.deepEqual(await I.unpack(plain), pages[0], "also where a browser can't press it"); } finally { globalThis.CompressionStream = was; }
  const z = await I.pack(pages[0]); z[z.length >> 1] ^= 255; z[3] ^= 255; await assert.rejects(async () => { const p = await I.unpack(z); assert.deepEqual(p, pages[0]); });
});
test("a place in a page's words is a place in the viewer's: one piece, or one for each line", () => { const runs = [[0, 5, 12], [13, 40, 20]]; assert.deepEqual(I.spans(runs, 3, 8), [[8, 5]]); assert.deepEqual(I.spans(runs, 10, 15), [[15, 2], [40, 2]]); assert.deepEqual(I.spans(runs, 12, 13), []); assert.deepEqual(I.spans(runs, 40, 45), []); assert.deepEqual(I.spans([[0, 5, 3], [3, 8, 3]], 1, 5), [[6, 4]], "pieces that follow each other are one"); });

test("phrase keys never cross a block, and every substring keeps its keys", () => {
  for (const t of ["abc\u001edef abc", "here and there", "ច្បាប់ English ចលនា", "A  B  C", "😀 a 😀"]) {
    const keys = I.grams(t);
    for (let a = 0; a < t.length; a++) for (let b = a + 3; b <= t.length; b++) {
      for (const g of I.wanted(t.slice(a, b))) assert.ok(keys.includes(g));
    }
  }
  assert.ok(!I.grams("a\u001e bc").some((g: number) => g >= I.BOUNDARY));
  assert.ok(I.grams("ab cd").some((g: number) => g >= I.BOUNDARY));
});
