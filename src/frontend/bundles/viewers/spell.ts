/* Spelling and grammar, in a worker of its own: Harper (Automattic, Apache-2.0, viewers/harper/LICENSE). It runs on this device;
   nothing that is checked is sent anywhere. The engine is kept gzipped, as the server is too small to squeeze it for everyone.
   Harper is big (130 MB unpacked), so it isn't in package.json: npm i --no-save harper.js@3.2.0 before bundling this file.
   Only this file: npx esbuild src/frontend/bundles/viewers/spell.ts --bundle --format=esm --minify --external:fs --target=es2022 --outfile=public/viewers/spell.js
   What it doesn't know is in spell/rules.ts and spell/tagged.ts. Check a change with node tools/spell/check.mjs.
   in:  { id, texts } or { words }   out: { ready } | { fail } | { id, res: [[{ s, e, g, k, m, r }]] }  (s, e: where in the text; g: grammar; r: what it could be) */
import { LocalLinter, createBinaryModuleFromUrl, Dialect } from "harper.js";
import { COMMON, STUDY } from "./spell/common.js";
import { grammar, isI, MASS, NAMES, TERMS } from "./spell/rules.js";
import { MASS as UNCOUNTED, tagged } from "./spell/tagged.js";
/* rules that are wrong more often than right in notes: "me sage" for mesage, "wand" for "w and", Kampuchea, pre-installed, "all of the" */
const OFF = ["SplitWords", "MergeWords", "UpdatePlaceNames", "DisjointPrefixes", "MissingPreposition", "SingleBe", "AvoidAndAlso", "CondenseAllThe", "LongSentences"];
/* gzipped, but not named .gz: download managers (IDM) take files called .gz, .bin or .zip away from the page, and then nothing is checked */
const SRC = "/viewers/harper/harper-3.2.0.wasm.packed";
let linter: LocalLinter;
const ready = (async () => {
  /* the library fetches its engine by address: ours is unzipped on the way in, so it is compiled while it arrives (0.6 s sooner than unzipping all of it first) */
  const net = fetch, ENGINE = "https://engine.invalid/harper.wasm";
  globalThis.fetch = async (u, o) => { if (String((u as Request).url || u) !== ENGINE) return net(u, o); const res = await net(SRC); if (!res.ok) throw new Error("no engine"); return new Response(res.body!.pipeThrough(new DecompressionStream("gzip")), { headers: { "content-type": "application/wasm" } }); };
  linter = new LocalLinter({ binary: createBinaryModuleFromUrl(ENGINE, "slim"), dialect: Dialect.American }); await linter.setup();
  const rules = await linter.getDefaultLintConfig(); OFF.forEach((k) => { if (k in rules) rules[k] = false; }); await linter.setLintConfig(rules); await check("The student has written one of the reports.");
})();
ready.then(() => postMessage({ ready: true }), () => postMessage({ fail: true }));

/* notes are full of headings, bullets, names and code: these kinds of advice are noise there */
const QUIET = new Set(["Readability", "Style", "Enhancement", "Formatting", "Regionalism"]);
/* British spelling is right too: colour, organise, centre, modelling, defence, analyse, catalogue */
const US: [RegExp, string][] = [[/(?<=^(?:un|dis|mis|out|be|en)?(?:col|fav|flav|hon|hum|lab|neighb|behavi|rum|sav|vap|vig|harb|parl|rig|splend|tum|val|arm|cand|clam|demean|endeav|ferv|glam|od|savi|ard|ranc))our/, "or"], [/is(e|es|ed|ing|ation|ations|er|ers)$/, "iz$1"], [/(?<=^(?:cent|epicent|theat|amphitheat|(?:kilo|centi|milli|nano|micro)?(?:met|lit)|fib|lust|spect|calib|meag|sab|somb|och|mit|manoeuv|goit|scept|sepulch))re(s?)$/, "er$1"], [/ll(ed|ing|er|ers)$/, "l$1"], [/(?<=^(?:def|off|lic|pret))ence(s?)$/, "ense$1"], [/ys(e|es|ed|ing)$/, "yz$1"], [/ogue(s?)$/, "og$1"], [/ae/, "e"], [/oe/, "e"], [/ey/, "ay"], [/mme(s?)$/, "m$1"], [/que(s?)$/, "ck$1"]];
const british = (w: string, sug: string[]) => US.some(([a, b]) => a.test(w) && sug.includes(w.replace(a, b)));
/* how many letters apart, a swap counts as one. Gives up past the most that matters: it runs over a few thousand words for each misspelled one */
let r0 = new Uint8Array(64), r1 = new Uint8Array(64), r2 = new Uint8Array(64);
function far(a: string, b: string, most = 9) {
  const n = a.length, m = b.length; if (Math.abs(n - m) > most || n > 60 || m > 60) return 99;
  for (let j = 0; j <= m; j++) r1[j] = j;
  for (let i = 1; i <= n; i++) {
    r2[0] = i; let low = i;
    for (let j = 1; j <= m; j++) { let d = Math.min(r1[j] + 1, r2[j - 1] + 1, r1[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, r0[j - 2] + 1); r2[j] = d; if (d < low) low = d; }
    if (low > most) return 99; const t = r0; r0 = r1; r1 = r2; r2 = t;
  }
  return r1[m];
}
const bones = (w: string) => w.toLowerCase().replace(/[^a-z]/g, "").replace(/ph/g, "f").replace(/[sz]|c(?=[eiy])/g, "s").replace(/ck|[ckq]/g, "k").replace(/(.)\1+/g, "$1").replace(/[aeiouyhw]/g, ""); // the same consonants sound alike: compair, compare
const often = new Map(COMMON.map((w, i) => [w, i])); STUDY.forEach((w) => often.set(w, Math.min(often.get(w) ?? 1500, 600)));
const LIST = [...often.keys()].map((w) => ({ w, b: bones(w) })), vowel = (c: string) => (/[aeiou]/.test(c) ? "a" : c === "k" ? "c" : c);
/* What a word could be, the likeliest first: few letters apart, the same sound, a common word. Nothing at all when no word is like it:
   then it is a term or a name, not a slip (nginx, tonejs). How much each counts was tuned on public lists of misspellings */
const met = new Map<string, string[]>();
function near(w: string, sug: string[]) { let l = met.get(w); if (!l) { if (met.size > 3000) met.clear(); met.set(w, l = closest(w, sug)); } return l; }
function closest(w: string, sug: string[]) {
  const low = w.toLowerCase(), n = w.length, max = n < 6 ? 1 : n < 8 ? 2 : n < 10 ? 3 : 4, all = new Set(sug), b = bones(w), like = (c: string, cb: string) => cb === b && b.length > 1 && vowel(c[0]) === vowel(low[0]);
  if (!sug.some((x) => far(low, x.toLowerCase()) <= max) && !(n > 4 && LIST.some((c) => like(c.w, c.b) && far(low, c.w, max + 1) <= max + 1))) return [];
  if (/^[a-z]+$/.test(low)) for (const { w: c, b: cb } of LIST) { const most = n > 4 && like(c, cb) ? max + 1 : Math.min(2, max); if (Math.abs(c.length - n) <= most && far(low, c, most) <= most) all.add(/^[A-Z]/.test(w) ? c[0].toUpperCase() + c.slice(1) : c); }
  return [...all].map((x) => { const l = x.toLowerCase(), d = far(low, l), at = often.get(l), odd = /['\u2019]/.test(x) && !/['\u2019]/.test(w) && !/^[a-z]+(n't|'m|'re|'ve|'ll)$/i.test(x);
    return { x, d, v: d + (odd ? 1 : 0) - (bones(x) === b ? (n > 4 && vowel(l[0]) === vowel(low[0]) ? 1 : 0.5) : 0) + (vowel(l[0]) !== vowel(low[0]) ? 0.6 : 0) - (l.replace(/['\u2019]/g, "") === low ? 3 : 0) - (at == null ? 0 : 0.8 * (1.6 - Math.log(at + 1) / Math.log(COMMON.length + 1))) }; }).filter((q) => q.d <= max || (n > 4 && q.d <= max + 1 && bones(q.x) === b)).sort((p, q) => p.v - q.v).map((q) => q.x).filter((x, i, l) => l.findIndex((y) => y.toLowerCase() === x.toLowerCase()) === i);
}
/* microgravity, astrodynamics: a word made of one of these and a word the dictionary has */
const PREFIX = /^(?:micro|macro|nano|astro|aero|photo|electro|hydro|thermo|bio|geo|hyper|hypo|ultra|infra|multi|poly|mono|semi|pseudo|quasi|non|anti|cyber|neuro|psycho|tele|magneto|radio|exo|endo|proto|super|un(?=[a-z]{6}))([a-z]{4,})$/, real = new Map<string, boolean>();
async function built(w: string) {
  const rest = PREFIX.exec(w.toLowerCase())?.[1]; if (!rest) return false;
  if (!real.has(rest)) { const l = await linter.lint(rest, { language: "plaintext" }); real.set(rest, !l.some((x) => x.lint_kind() === "Spelling")); l.forEach((x) => x.free && x.free()); }
  return real.get(rest)!;
}
function mine(w: string, sug: string[], first: boolean, title: boolean) {
  if (!/^[A-Za-z\u00c0-\u024f'\u2019-]+$/.test(w) || w.length < 3) return false;
  if (/^[A-Z]{2,}s?$/.test(w) || /[a-z][A-Z]/.test(w)) return false; // GEO, DBMS, useState
  const low = w.toLowerCase(), l = sug.map((x) => x.toLowerCase()), bare = low.replace(/['\u2019]s$/, "");
  if (british(low, l) || TERMS.has(bare) || (/^[A-Z]/.test(w) && NAMES.has(bare)) || !near(w, sug).length) return false;
  if (/^[A-Z]/.test(w) && !first && !(w.length > (title ? 5 : 8) && l.some((x) => far(low, x) <= 1))) return false; // names: Raksa, Cramer
  return true;
}
async function check(t: string) {
  /* each rule by itself: asked for all at once, the engine keeps one of two that overlap, and its "this sentence is long" used to hide every mistake in a sentence of 40 words */
  const raw = Object.values(await linter.organizedLints(t, { language: "plaintext" })).flat(), out: { s: number; e: number; g: boolean; k: string; m: string; r: string[] }[] = [];
  const long = t.match(/[A-Za-z]{4,}/g) || [], title = long.filter((w) => /^[A-Z]/.test(w)).length * 2 > long.length;
  let bad = 0;
  for (const x of raw) {
    const sp = x.span(), s = sp.start, e = sp.end, k = x.lint_kind(), m = x.message(), w = t.slice(s, e); let sug = x.suggestions().map((q) => { const n = q.kind(), r = q.get_replacement_text(); return n === 1 ? "" : n === 2 ? w + r : r; }); x.free && x.free();
    const spell = k === "Spelling" || k === "Typo", prev = t.slice(0, s).trimEnd();
    if (k === "Spelling") { if (/^[a-z\u00c0-\u024f'\u2019]+$/i.test(w)) bad++; if (!mine(w, sug, !prev || /[.!?\n:]$/.test(prev), title) || await built(w)) continue; sug = near(w, sug); if (/^sence$/i.test(w) && (/\b(?:no|any|some|common|makes?|made|a|the|good|sixth)$/i.test(prev) || /^\s+of\b/.test(t.slice(e)))) sug = [w[0] + "ense", ...sug.filter((x) => !/^sense$/i.test(x))]; }
    else if ((QUIET.has(k) && !/^[cw]ant$/i.test(w)) || (k === "Capitalization" && !(/^i\b/.test(w) && isI(t.slice(s + 1), t.slice(0, s)))) || !w.trim() || !sug.length) continue;
    if (sug.some((q) => /\bpiece of\b/.test(q)) && !new RegExp(`\\b(${MASS})$`, "i").test(w) && !UNCOUNTED.has(w.toLowerCase().split(/\s+/).pop()!)) continue; // a republic can be counted
    if (/^(?:home pages?|common sense|school teachers?|work places?|web sites?|data base)$/i.test(w)) continue; // two words are right as well
    if (sug[0] === w + " to" && /^\s*(?:[.,;:!?]|$|(?:will|would|can|could|should|may|might|must|is|are|was|were|in|at|on|and|or|but|from|when|because|with|for)\b)/.test(t.slice(e))) continue; // what he wants will be: nothing is missing
    if (/^however\b/i.test(w) && /^\s+(?:you|much|many|hard|long|small|big|good|bad|often|far)\b/i.test(t.slice(e))) continue; // however you do it
    if (/^everyday$/i.test(w) && /\b(the|an|my|our|your|his|her|its|their|these|those|some|most|many|of|for)$/i.test(prev)) continue; // our everyday lives
    if (/[\ufffc@/\\_]/.test(t.slice(Math.max(0, s - 1), e + 1)) || /[@/][^\s]*$/.test(t.slice(0, s))) continue; // beside an equation or code, or in a link
    if (/\w\.$/.test(t.slice(0, s)) || /^\.[a-z]/.test(t.slice(e))) continue; // month.xlsx, chanraksa.com
    out.push({ s, e, g: !spell && k !== "BoundaryError", k, m: spell ? "" : m, r: [...new Set(sug.map((q) => q.replace(/\s+$/, (z) => (/\s$/.test(w) ? z : ""))))].slice(0, 3) });
  }
  const all = t.match(/[A-Za-z\u00c0-\u024f'\u2019]{2,}/g) || [], words = all.length; if (words > 3 && bad / words > 0.5 && all.filter((w) => often.has(w.toLowerCase())).length / words < 0.35 && !/\b(?:the|and|with|this|that|you|my|are|because)\b/i.test(t)) return []; // another language, and not English with many mistakes
  /* where two overlap: a misspelled word first, then our own rules, then the shortest */
  const own: typeof out = [...grammar(t), ...tagged(t)].filter((x) => !/\ufffc/.test(t.slice(Math.max(0, x.s - 2), x.e + 2))).map((x) => ({ ...x, g: true })), kept: typeof out = [], rank = (x: (typeof out)[0]) => (x.k === "Spelling" ? 0 : own.includes(x) ? 1 : 2);
  for (const x of [...out, ...own].sort((a, b) => rank(a) - rank(b) || a.e - a.s - (b.e - b.s) || a.s - b.s)) if (!kept.some((y) => x.s < y.e && x.e > y.s)) kept.push(x);
  return kept.sort((a, b) => a.s - b.s);
}
let line = ready;
onmessage = (e) => {
  const d = e.data; line = line.then(async () => {
    if (d.words) { await linter.clearWords(); if (d.words.length) await linter.importWords(d.words); return; }
    const res = []; for (const t of d.texts) { try { res.push(await check(t)); } catch { res.push([]); } } postMessage({ id: d.id, res });
  }).catch(() => {});
};
