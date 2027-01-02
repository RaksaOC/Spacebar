/* Which letters of a page can be seen (src/frontend/features/pdf-search/pdf-visibility.ts), as far as that needs no drawing: where each letter stands, which ones are drawn over each other, and what the
   pixels say. What a browser really draws is in browser-pdf-index.mts. */
import assert from "node:assert/strict";
import { test } from "node:test";
import { esm } from "./esm.mts";

const V = await esm("features/pdf-search/pdf-visibility.ts"), O = { dependency: 1, setGState: 9, save: 10, restore: 11, transform: 12, beginText: 31, endText: 32, setCharSpacing: 33, setWordSpacing: 34, setHScale: 35, setLeading: 36, setFont: 37, setTextRenderingMode: 38, setTextRise: 39, moveText: 40, setLeadingMoveText: 41, setTextMatrix: 42, nextLine: 43, showText: 44, paintFormXObjectBegin: 74, paintFormXObjectEnd: 75, beginGroup: 76, endGroup: 77, beginAnnotation: 80, endAnnotation: 81, paintImageXObject: 85 };
type Any = Record<string, any>;
const g = (s: string, width = 500) => [...s].map((c) => ({ unicode: c, width, isSpace: c === " ", fontChar: c, isInFont: true })), FONT = { fontMatrix: [0.001, 0, 0, 0.001, 0, 0], ascent: 0.9, descent: -0.2 };
const trace = (L: [keyof typeof O, ...any[]][], view = [1, 0, 0, -1, 0, 800], size = [600, 800], font: Any = FONT) => V.trace({ fnArray: L.map((x) => O[x[0]]), argsArray: L.map((x) => (x.length > 1 ? x.slice(1) : null)) }, O, view, size, () => font);
const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 0.02, `${a} isn't ${b}`), at = (G: Any[]) => G.map((x) => [x.u, +x.x.toFixed(2), +x.y.toFixed(2)]);

test("letters stand where a PDF says: spacing, steps back, lines, rise, size and turns", () => {
  const X = trace([["beginText"], ["setFont", "f", 10], ["setTextMatrix", [1, 0, 0, 1, 100, 700]], ["setCharSpacing", 1], ["setWordSpacing", 3], ["showText", [...g("a b"), -1000, ...g("c")]], ["setLeading", 20], ["nextLine"], ["showText", g("d")], ["setTextRise", 4], ["setHScale", 50], ["showText", g("ef")]]);
  /* 10 points: a letter is 5 wide; + 1 between letters, + 3 for the space; the step is 10 */
  assert.deepEqual(at(X.glyphs), [["a", 100, 100], ["b", 115, 100], ["c", 131, 100], ["d", 100, 120], ["e", 106, 116], ["f", 109, 116]]); near(X.glyphs[0].size, 10);
  const Y = trace([["save"], ["transform", 0, 2, -2, 0, 300, 100], ["beginText"], ["setFont", "f", 10], ["moveText", 5, 5], ["showText", g("ab")], ["restore"], ["beginText"], ["setFont", "f", 10], ["showText", g("z")]]); assert.deepEqual(at(Y.glyphs), [["a", 290, 690], ["b", 290, 680], ["z", 0, 800]]); near(Y.glyphs[0].size, 20);
});
test("the steps of a mask, an annotation and a font nobody knows are not the page's text", () => {
  const L: any = [["beginGroup", { smask: {} }], ["beginText"], ["setFont", "f", 10], ["showText", g("mask")], ["endGroup", {}], ["beginText"], ["setFont", "f", 10], ["showText", g("seen")], ["setGState", [["Font", ["x", 5]]]], ["showText", g("who")], ["beginAnnotation", "a"], ["beginText"], ["setFont", "f", 10], ["showText", g("note")], ["endAnnotation"]], X = trace(L); assert.deepEqual(X.glyphs.map((x: Any) => x.u).join(""), "seen"); assert.equal(X.lost, 3, "three letters of which nothing is known");
});
test("letters outside the page, or outside the piece of it they are in, aren't all there", () => {
  const X = trace([["beginText"], ["setFont", "f", 10], ["setTextMatrix", [1, 0, 0, 1, 588, 700]], ["showText", g("abcd")]]); assert.deepEqual(X.glyphs.map((x: Any) => x.in), [true, true, false, false]);
  const Y = trace([["paintFormXObjectBegin", [1, 0, 0, 1, 50, 0], [0, 0, 12, 800]], ["beginText"], ["setFont", "f", 10], ["moveText", 0, 700], ["showText", g("abcd")], ["paintFormXObjectEnd"], ["beginText"], ["setFont", "f", 10], ["moveText", 300, 300], ["showText", g("z")]]); assert.deepEqual(Y.glyphs.map((x: Any) => x.in), [true, true, false, false, true]);
});
test("text that cuts what is drawn after it, and text from top to bottom, isn't judged", () => { assert.deepEqual(trace([["beginText"], ["setFont", "f", 10], ["setTextRenderingMode", 7], ["showText", g("ab")]]).glyphs.map((x: Any) => x.odd), [true, true]); const X = trace([["beginText"], ["setFont", "f", 10], ["showText", g("a")], ["setTextRenderingMode", 7], ["showText", g("b")], ["endText"], ["setTextRenderingMode", 0], ["beginText"], ["showText", g("c")]]); V.layers(X); assert.deepEqual(X.glyphs.map((x: Any) => x.cut), [true, true, false], "and neither is what it goes on from"); assert.ok(trace([["beginText"], ["setFont", "f", 10], ["showText", g("ab")]], undefined, undefined, { ...FONT, vertical: true }).lost === 2); });
test("letters drawn over each other are looked at apart, and the same ones twice aren't", () => {
  const word = (s: string, x: number, y = 700): any[] => [["beginText"], ["setFont", "f", 10], ["setTextMatrix", [1, 0, 0, 1, x, y]], ["showText", g(s)]], layers = (L: any[]) => { const X = trace(L); V.layers(X); return X; };
  assert.equal(layers([...word("one", 100), ...word("two", 130), ...word("next", 100, 688)]).layers, 1); const X = layers([...word("secret", 100), ...word("#@!$%^", 101)]); assert.equal(X.layers, 2); assert.notEqual(X.glyphs[0].layer, X.glyphs[6].layer); assert.equal(layers([...word("bold", 100), ...word("bold", 100.4)]).layers, 1, "bold that is made by drawing twice");
  const back = layers([["beginText"], ["setFont", "f", 10], ["moveText", 100, 700], ["showText", [...g("abc"), 1500, ...g("xyz")]]]); assert.ok(back.glyphs.every((x: Any) => x.odd), "drawn over itself in one step: nobody can tell"); const many = layers(Array.from({ length: 7 }, (_, i) => word("abcdefg".split("").map((c) => String.fromCharCode(c.charCodeAt(0) + i)).join(""), 100)).flat()); assert.equal(many.layers, 4); assert.ok(many.glyphs.slice(-1)[0].odd);
});
/* ---------- what the pixels say ---------- */
const W = 40, H = 20, blank = (v = 255) => new Uint8ClampedArray(W * H * 4).fill(v), ink = (b: Uint8ClampedArray, x0: number, x1: number, v: number[], y0 = 4, y1 = 16) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) for (let k = 0; k < 3; k++) b[(y * W + x) * 4 + k] = v[k]; return b; };
const one = (A: Uint8ClampedArray, B: Uint8ClampedArray, C: Uint8ClampedArray) => { const X = trace([["beginText"], ["setFont", "f", 20], ["showText", g("a", 1000)]], [1, 0, 0, -1, 5, 16], [W, H]); V.layers(X); V.judge(X, 0, { A, B, C, w: W, h: H }); return X.glyphs[0]; }, mine = () => ink(blank(), 8, 14, [0, 255, 255]);
test("a letter is seen when what it draws is there, in a colour that differs from what is behind", () => {
  assert.equal(one(ink(blank(), 8, 14, [0, 0, 0]), blank(), mine()).seen, true, "black on white"); assert.equal(one(ink(blank(), 8, 14, [200, 200, 200]), blank(), mine()).seen, true, "light grey"); assert.equal(one(blank(), blank(), mine()).seen, false, "nothing there"); assert.equal(one(ink(blank(), 8, 14, [245, 245, 245]), blank(), mine()).seen, false, "nearly white on white"); assert.equal(one(ink(blank(40), 8, 14, [200, 180, 40]), blank(40), mine()).seen, true, "yellow on dark");
  const half = ink(ink(blank(), 8, 14, [0, 0, 0]), 8, 11, [9, 9, 9]), under = ink(blank(), 8, 11, [9, 9, 9]); assert.equal(one(half, under, mine()).seen, false, "half of it is under a bar"); assert.equal(one(ink(blank(), 8, 14, [0, 0, 0]), blank(), blank()).seen, false, "something is there, and it isn't this letter");
});
