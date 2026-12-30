/* The deeper grammar check: a small model rereads each finished sentence, on this device, in a worker of its own. Nothing is sent anywhere.
   visheratin/t5-efficient-tiny-grammar-correction (MIT) on ONNX Runtime Web (MIT). Its files are in viewers/tiny, made by node tools/spell/tiny-pack.mjs.
   ONNX Runtime isn't in package.json: npm i --no-save onnxruntime-web@1.31.1 before bundling this file.
   Only this file: npx esbuild src/frontend/bundles/viewers/tiny.ts --bundle --format=esm --minify --target=es2022 --outfile=public/viewers/tiny.js
   in:  { id, text }   out: { ready } | { fail } | { id, res: [{ s, e, g, k, m, r }] }, as viewers/spell.js gives them */
import * as ort from "onnxruntime-web/wasm";
const AT = "/viewers/tiny/", KEEP = "tiny-1", SURE = -0.1, LONGEST = 90;
/* its own cache: the pages' cache is emptied with every new version, and this is too big to fetch again each time */
async function file(name: string): Promise<Uint8Array> {
  const c = await globalThis.caches?.open(KEEP).catch(() => null); let r = await c?.match(AT + name);
  if (!r) { r = await fetch(AT + name); if (!r.ok) throw new Error("no " + name); if (c) await c.put(AT + name, r.clone()).catch(() => {}); }
  return new Uint8Array(await new Response(r.body!.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}
let enc: ort.InferenceSession, dec: ort.InferenceSession, pieces: string[] = [], longest = 0; const score = new Map<string, [number, number]>();
const ready = (async () => {
  const [w, e, d, t] = await Promise.all(["ort.packed", "encoder.packed", "decoder.packed", "words.packed"].map(file));
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w.buffer as ArrayBuffer;
  (JSON.parse(new TextDecoder().decode(t)) as [string, number][]).forEach(([p, s], i) => { pieces.push(p); if (i > 2 && !p.startsWith("<extra_id")) { score.set(p, [i, s]); longest = Math.max(longest, p.length); } });
  enc = await ort.InferenceSession.create(e); dec = await ort.InferenceSession.create(d);
})();
ready.then(() => postMessage({ ready: true }), () => postMessage({ fail: true }));

/* the likeliest way to cut the text into the model's pieces. null when it has a sign the model doesn't know: it would leave that out */
export function cut(text: string): number[] | null {
  const t = "\u2581" + text.normalize("NFKC").trim().replace(/\s+/g, "\u2581"), n = t.length, best = new Float64Array(n + 1).fill(-Infinity), from = new Int32Array(n + 1), id = new Int32Array(n + 1); best[0] = 0;
  for (let i = 0; i < n; i++) if (best[i] > -Infinity) for (let j = i + 1; j <= Math.min(n, i + longest); j++) { const p = score.get(t.slice(i, j)); if (p && best[i] + p[1] > best[j]) { best[j] = best[i] + p[1]; from[j] = i; id[j] = p[0]; } }
  if (best[n] === -Infinity) return null; const out = [1]; for (let i = n; i; i = from[i]) out.push(id[i]); return out.reverse();
}
const row = (a: number[]) => new ort.Tensor("int64", BigInt64Array.from(a, BigInt), [1, a.length]);
export async function rewrite(text: string): Promise<{ t: string; sure: number } | null> {
  const ids = cut(text); if (!ids) return null;
  const mask = row(ids.map(() => 1)), h = (await enc.run({ input_ids: row(ids), attention_mask: mask }))[enc.outputNames[0]], got = [0], name = dec.outputNames[0]; let sure = 0;
  for (let k = 0; ; k++) {
    if (k > ids.length * 1.5 + 12) return null;
    const l = (await dec.run({ input_ids: row(got), encoder_attention_mask: mask, encoder_hidden_states: h }, [name]))[name], V = l.dims[2], x = (l.data as Float32Array).subarray((got.length - 1) * V, got.length * V);
    let b = 0, z = 0; for (let i = 1; i < V; i++) if (x[i] > x[b]) b = i; for (let i = 0; i < V; i++) z += Math.exp(x[i] - x[b]); sure -= Math.log(z); if (b === 1) break; got.push(b);
  }
  return { t: got.slice(1).map((i) => pieces[i]).join("").replace(/\u2581/g, " ").trim(), sure: sure / got.length };
}

type Word = { w: string; s: number; e: number };
const words = (t: string): Word[] => [...t.matchAll(/[\p{L}\p{N}]+(?:['\u2019.\-/][\p{L}\p{N}]+)*|[^\s]/gu)].map((m) => ({ w: m[0].replace(/\u2019/g, "'").replace(/[\u201c\u201d]/g, '"'), s: m.index, e: m.index + m[0].length }));
/* the places where b differs from a, as words [from, to) in each. Each takes in a neighbour when it only adds or drops words, so there is always something to underline and something to put there */
export function changes(a: Word[], b: Word[]): number[][] {
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const cost = (x: string, y: string) => { if (x === y) return 0; const p = x.toLowerCase(), q = y.toLowerCase(); if (p === q) return 0.2; let k = 0; while (k < p.length && p[k] === q[k]) k++; return k * 2 >= Math.max(p.length, q.length) ? 0.7 : 1.3; };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) if (i || j) D[i][j] = Math.min(i ? D[i - 1][j] + 1 : 1e9, j ? D[i][j - 1] + 1 : 1e9, i && j ? D[i - 1][j - 1] + cost(a[i - 1].w, b[j - 1].w) : 1e9);
  const raw: number[][] = []; let i = n, j = m;
  while (i || j) { const I = i, J = j; let same = false, swap = false; if (i && j && Math.abs(D[i][j] - D[i - 1][j - 1] - cost(a[i - 1].w, b[j - 1].w)) < 1e-9) { i--; j--; same = a[i].w === b[j].w; swap = true; } else if (i && Math.abs(D[i][j] - D[i - 1][j] - 1) < 1e-9) i--; else j--; if (same) continue; const l = raw[raw.length - 1]; if (l && l[0] === I && l[2] === J && !(swap && l[4])) { l[0] = i; l[2] = j; l[4] = 0; } else raw.push([i, I, j, J, swap ? 1 : 0]); }
  const out: number[][] = [];
  for (const c of raw.reverse()) { let [s, e, x, y] = c; if (s === e || x === y) { const next = e < n && y < m && /[\p{L}\p{N}]/u.test(a[e].w) && a[e].w === b[y].w && !(s === e && /^[^\p{L}\p{N}"(]/u.test(b[x].w)); if (s && x && !next) { s--; x--; } else { e = Math.min(n, e + 1); y = Math.min(m, y + 1); } } const l = out[out.length - 1]; if (l && s < l[1]) { l[1] = Math.max(l[1], e); l[3] = Math.max(l[3], y); } else out.push([s, e, x, y]); }
  return out;
}
/* the model learned from text with its signs set apart: parents ' opinion, country , many */
const tidy = (t: string) => t.replace(/ +([,.;:!?%)\]])/g, "$1").replace(/([(\[]) +/g, "$1").replace(/(\p{L}) +(n't|'(?:s|re|ve|ll|d|m))(?!\p{L})/gu, "$1$2").replace(/s '(?= \p{L})/gu, "s'");
/* the model sometimes turns a sentence round (can't come: can come, haven't: have) or puts in another word (sex: exam). Such a change is never shown, however sure the model is */
const NOT = /^(?:not?|never|none|nothing|nobody|nowhere|neither|nor|cannot|without|hardly|.+n't|(?:do|does|did|ca|wo|is|are|was|were|have|has|had|could|would|should|must)nt)$/i, NUMBER = /\d|^(?:two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|forty|fifty|hundreds?|thousands?|millions?|billions?|half|twice|first|second|third)$/i;
const SMALL = new Set("a an the i me my he him his she her it its we us our you your they them their this that these those who whom whose which what when where why how in on at of to for from by with about into onto over under during between among through than as and or but so because if while although though is am are was were be been being do does did done have has had will would can could may might must shall should not no some any much many more most few less little lot lots other others another one ones there here very too also just only even up out off".split(" "));
const same = (p: string[], q: string[], kind: RegExp) => { const of = (l: string[]) => l.filter((w) => kind.test(w)).map((w) => (kind === NOT ? "not" : w.toLowerCase())).sort().join(); return of(p) === of(q); };
const long = (l: string[]) => l.join(" ").toLowerCase().replace(/can't|cannot/g, "can not").replace(/won't/g, "will not").replace(/n't/g, " not").replace(/'re\b/g, " are").replace(/'m\b/g, " am").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'s\b/g, " is");
const alike = (v: string, w: string) => v[0] === w[0] || (v.length > 3 && w.length > 3 && (v.includes(w.slice(1)) || w.includes(v.slice(1))));
function safe(p: string[], q: string[]) {
  if (!same(p, q, NOT) || !same(p, q, NUMBER) || (long(p) === long(q) && p.join().toLowerCase() !== q.join().toLowerCase())) return false;
  const big = (l: string[]) => l.map((w) => w.toLowerCase()).filter((w) => /\p{L}{3}/u.test(w) && !SMALL.has(w)), P = big(p), Q = big(q); return Q.every((w) => P.some((v) => alike(v, w)) || !P.length) && P.every((w) => Q.some((v) => alike(v, w)) || !Q.length);
}
export function marks(t: string, r: { t: string; sure: number } | null) {
  if (!r || r.sure < SURE) return []; r = { ...r, t: tidy(r.t) }; const curly = /\u2019/.test(t), a = words(t), b = words(r.t), quote = a.map((_, i) => a.slice(0, i).filter((w) => w.w === '"').length % 2 === 1);
  return changes(a, b).filter(([s, e, x, y]) => {
    const p = a.slice(s, e).map((w) => w.w), q = b.slice(x, y).map((w) => w.w); if (!q.length || quote.slice(s, e).some(Boolean) || !safe(p, q)) return false;
    return p.every((w, i) => !(s + i > 0 && /^\p{Lu}/u.test(w) && w !== "I" && !/[.!?]/.test(a[s + i - 1].w)) || q.some((v) => v.toLowerCase().slice(0, 3) === w.toLowerCase().slice(0, 3)));
  }).map(([s, e, x, y]) => ({ s: a[s].s, e: a[e - 1].e, g: true, k: "Deep", m: "This may read better.", r: [r!.t.slice(b[x].s, b[y - 1].e).replace(/'/g, curly ? "\u2019" : "'")] })).filter((m) => t.slice(m.s, m.e) !== m.r[0]);
}
let line = ready;
onmessage = (e) => { const { id, text } = e.data as { id: number; text: string }; line = line.then(async () => { let res: ReturnType<typeof marks> = []; try { if (text.split(/\s+/).length <= LONGEST) res = marks(text, await rewrite(text)); } catch { /* this sentence stays unmarked */ } postMessage({ id, res }); }).catch(() => {}); };
