/* What Teach it back (teach.ts) and Turn into (turn.ts) share: asking the AI, the astronaut and its faces, words read out (/api/say) with the moment each line starts,
   the device's own voice when that doesn't work, the small pictures of posters and films, and their colours. */

import type { Lesson } from "@/models/lesson.ts";

export interface AskBox {
  do: string;
  title: string;
  ideas?: { name: any; need: any }[];
  marks?: number[];
  talk?: { t: string }[];
  html?: any;
  long?: boolean;
}

export interface IState {
  x: string;
  mic: string;
  stop: string;
  search: string;
  sound: string;
  mute: string;
  cards: string;
  play: string;
  pause: string;
  back: string;
  fwd: string;
  down: string;
  note: string;
  redo: string;
  slides: string;
  lesson: string;
  podcast: string;
  poster: string;
  video: string;
  left: string;
  draw: string;
}
export interface FACESState {
  curious: string;
  lost: string;
  happy: string;
  think: string;
  listen: string;
}
export interface Night {
  n: string;
  bg: string;
  bg2: string;
  ink: string;
  mut: string;
  acc: string;
  on: string;
  two: string;
  card: string;
  line: string;
}
export interface PState {
  atom: string;
  bolt: string;
  book: string;
  brain: string;
  bulb: string;
  chart: string;
  clock: string;
  cloud: string;
  code: string;
  drop: string;
  earth: string;
  flag: string;
  flame: string;
  flask: string;
  gear: string;
  heart: string;
  key: string;
  leaf: string;
  lock: string;
  map: string;
  money: string;
  moon: string;
  people: string;
  rocket: string;
  scale: string;
  shield: string;
  star: string;
  sun: string;
  target: string;
  tool: string;
  wave: string;
  warn: string;
}

export const esc = (s: unknown) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string | null | false, html?: string | number | null) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html as string; return e; };
export const calm = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
export const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
export const gone = (e: any) => e && e.name === "AbortError";
const I: any = {
  x: '<path d="M6 6l12 12M18 6L6 18"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>', stop: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  sound: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>', mute: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', cards: '<rect x="3" y="7.500" width="13" height="12" rx="2"/><path d="M8 7.500V6a1.500 1.500 0 0 1 1.500-1.500h10A1.500 1.500 0 0 1 21 6v9a1.500 1.500 0 0 1-1.500 1.500H16"/>',
  play: '<path d="M7.500 4.500v15l12-7.500z" fill="currentColor"/>', pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', back: '<path d="M5 5v5h5M5.500 10a7.500 7.500 0 1 1-1 4.500"/>', fwd: '<path d="M19 5v5h-5M18.500 10a7.500 7.500 0 1 0 1 4.500"/>', down: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14"/>', note: '<path d="M12 5.500v13M5.500 12h13"/>', redo: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L20 9M20 4v5h-5"/>',
  slides: '<rect x="3.500" y="4.500" width="17" height="12" rx="1.500"/><path d="M12 16.500v3.500M8.500 20h7"/>', lesson: '<path d="M12 4.500L2.500 9l9.500 4.500L21.500 9zM6.500 11v5c3 2.700 8 2.700 11 0v-5M21.500 9v6"/>', podcast: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="13.500" width="4.500" height="7" rx="2"/><rect x="16.500" y="13.500" width="4.500" height="7" rx="2"/>', poster: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.500 7.500h7M8.500 11h7M8.500 15h3.500"/><circle cx="14.800" cy="16" r="1.300"/>', video: '<rect x="3" y="5.500" width="18" height="13" rx="3"/><path d="M10 9v6l5-3z" fill="currentColor"/>', left: '<path d="M14.500 6l-6 6 6 6"/>', draw: '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3 3"/>',
};
export const ic = (n: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n] || ""}</svg>`;
let css: Promise<unknown> = null!;
export const style = () => css || (css = new Promise<void>((ok) => { const l = el("link"); l.rel = "stylesheet"; l.href = "/features/make/make.css"; l.onload = l.onerror = () => ok(); document.head.appendChild(l); }));

export async function ask(b: AskBox, signal: { aborted: unknown } | AbortSignal) {
  const r = await fetch("/api/note-make", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(b), signal: signal as AbortSignal }), j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error((j.error && j.error.message) || (typeof j.error === "string" && j.error) || "The AI didn\u2019t answer. Try again."); return j;
}

/* ---------- the astronaut: the helmet of the logo with a face on its visor. Its ring can carry planets, one for each idea ---------- */
const FACES: Record<string, string> = {
  curious: '<g class="blink"><rect x="90" y="92" width="13" height="26" rx="6.5"/><rect x="137" y="87" width="13" height="31" rx="6.5"/></g><path d="M112 133q8 6 16 0"/>',
  lost: '<g class="blink"><circle cx="97" cy="106" r="7"/><circle cx="143" cy="104" r="9"/></g><path d="M108 135q6-6 12 0t12 0"/><path d="M134 86q9-7 19-1"/>',
  happy: '<path d="M86 110q10-15 21 0M133 110q10-15 21 0"/><path class="fill" d="M104 124h32q-3 17-16 17t-16-17z"/>',
  think: '<g class="dots"><circle cx="92" cy="110" r="7.5"/><circle cx="120" cy="110" r="7.5"/><circle cx="148" cy="110" r="7.5"/></g>',
  listen: '<g class="bars">' + [84, 102, 120, 138, 156].map((x) => `<rect x="${x - 5}" y="85" width="10" height="50" rx="5"/>`).join("") + "</g>",
};
export function helmet(face: string, o?: { planets?: number; visor?: string; side?: string } | undefined) {
  o = o || {}; const n = o.planets || 0, at = (i: number) => { const a = (Math.PI * (n < 2 ? 90 : 160 - (140 * i) / (n - 1))) / 180; return [120 + 129 * Math.cos(a), 129 + 36 * Math.sin(a)]; };
  return `<svg class="hmt" viewBox="-30 14 300 206" aria-hidden="true"><g transform="rotate(-8 120 129)" fill="none"><ellipse cx="120" cy="129" rx="129" ry="36" stroke="#10203c" stroke-width="22"/><ellipse cx="120" cy="129" rx="129" ry="36" stroke="#ffc14a" stroke-width="8"/></g><g class="hmt-h"><g fill="${o.side || "#1f74da"}" stroke="#10203c" stroke-width="9"><rect x="26" y="92" width="30" height="52" rx="12"/><rect x="184" y="92" width="30" height="52" rx="12"/></g><circle cx="120" cy="112" r="82" fill="#fff"/><path d="M162.600 41.900A82 82 0 1 1 61 169A82 82 0 0 0 162.600 41.900Z" fill="#c3e2ff"/><circle cx="120" cy="112" r="82" fill="none" stroke="#10203c" stroke-width="9"/><rect x="62" y="66" width="116" height="88" rx="36" fill="${o.visor || "#4aa3ff"}" stroke="#10203c" stroke-width="9"/><g class="hmt-f" fill="#fff" stroke="none">${FACES[face] || FACES.curious}</g></g><rect x="58" y="174" width="124" height="34" rx="13" fill="#ffc14a" stroke="#10203c" stroke-width="9"/><path d="M100 187v10h40v-10" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#10203c" stroke-width="7"/><g transform="rotate(-8 120 129)"><path d="M-7.400 134.600A129 36 0 0 0 247.400 134.600" fill="none" stroke="#10203c" stroke-width="22"/><path d="M-9 129.600A129 36 0 0 0 249 129.600" fill="none" stroke="#ffc14a" stroke-width="8"/>${Array.from({ length: n }, (_, i) => { const p = at(i); return `<g class="pl" data-i="${i}" transform="translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})"><circle class="pl-g" r="21"/><circle class="pl-b" r="13"/><path class="pl-h" d="M0-13a13 13 0 0 0 0 26z"/><circle class="pl-r" r="13"/></g>`; }).join("")}</g></svg>`;
}
/** Puts another face on, without drawing the rest again. */
export function face(host: HTMLElement, f: string) { const g = host.querySelector(".hmt-f"); if (g && g.dataset.f !== f) { g.dataset.f = f; g.innerHTML = (FACES as Record<string, string>)[f] || FACES.curious; } }

/* ---------- words read out ---------- */
const RATE = 24000;
let ctx: AudioContext = null!;
export const player = () => ctx || (ctx = new (window.AudioContext || window.webkitAudioContext)());
async function piece(voice: string, lines: { w: string; t: string }[], signal: { aborted: unknown } | AbortSignal) {
  for (let n = 0; ; n++) {
    const r = await fetch("/api/say", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ voice, lines }), signal: signal as AbortSignal });
    if (r.ok) return new OfflineAudioContext(1, 1, RATE).decodeAudioData(await r.arrayBuffer());
    const j = await r.json().catch(() => ({})), e: any = new Error((j.error && j.error.message) || "The voices couldn\u2019t be made."); e.code = j.error && j.error.code; if ((r.status !== 429 && r.status !== 502) || n > 1 || !/voices/.test(e.message)) throw e; await wait(5000 * (n + 1)); if (signal && signal.aborted) throw new DOMException("", "AbortError");
  }
}
/* where each line starts: the pauses that lie closest to where the length of the words says they should be */
export function starts(d: Float32Array<ArrayBuffer>, rate: number, lines: { w: string; t: string }[]) {
  const W = Math.round(rate * 0.02), n = Math.floor(d.length / W), E = new Float32Array(n); let top = 0;
  for (let i = 0; i < n; i++) { let s = 0; for (let k = i * W, z = k + W; k < z; k++) s += d[k] * d[k]; E[i] = Math.sqrt(s / W); if (E[i] > top) top = E[i]; }
  const low = top * 0.045, gaps: number[][] = []; let a = 0, b = n; while (a < n && E[a] < low) a++; while (b > a && E[b - 1] < low) b--;
  for (let i = a, from = -1; i <= b; i++) { if (i < b && E[i] < low) { if (from < 0) from = i; } else if (from >= 0) { if (i - from >= 6) gaps.push([from, i]); from = -1; } }
  const size = lines.map((l) => l.t.length + 6), all = size.reduce((x, y) => x + y, 0), m = lines.length - 1, want: number[] = []; let sum = 0; for (let i = 0; i < m; i++) { sum += size[i]; want.push(a + ((b - a) * sum) / all); }
  const sec = (x: number) => (x * W) / rate; if (gaps.length < m) return [sec(a)].concat(want.map(sec));
  const cost = (g: number, i: number) => Math.abs((gaps[g][0] + gaps[g][1]) / 2 - want[i]) - Math.min(60, gaps[g][1] - gaps[g][0]) * 1.6, G = gaps.length, T = [], P = [];
  for (let i = 0; i < m; i++) { T.push(new Array(G).fill(Infinity)); P.push(new Array(G).fill(-1)); let best = Infinity, at = -1; for (let g = i; g < G; g++) { if (i && T[i - 1][g - 1] < best) { best = T[i - 1][g - 1]; at = g - 1; } T[i][g] = cost(g, i) + (i ? best : 0); P[i][g] = at; } }
  const out = []; if (m) { let g = T[m - 1].indexOf(Math.min(...T[m - 1])); for (let i = m - 1; i >= 0; i--) { out.unshift(sec(gaps[g][1])); g = P[i][g]; } } return [sec(a)].concat(out);
}
/** All the lines, a few at a time -> { buf, at: [when each line starts], end } */
export async function read(voice: string, lines: { w: string; t: string }[], signal: { aborted: unknown } | AbortSignal, step?: (v: number) => any) {
  const parts: { w: string; t: string }[][] = []; let now: { w: string; t: string }[] = [], len = 0; lines.forEach((l) => { if (now.length && (len + l.t.length > 850 || now.length > 11)) { parts.push(now); now = []; len = 0; } now.push(l); len += l.t.length; }); if (now.length) parts.push(now);
  const got: AudioBuffer[] = []; let at = 0, done = 0; const one = async () => { while (at < parts.length) { const i = at++; got[i] = await piece(voice, parts[i], signal); if (step) step(++done / parts.length); } }; await Promise.all([one(), one()]);
  const gap = 0.32, total = got.reduce((n, b) => n + b.length + Math.round(gap * RATE), 0), out = new Float32Array(total), when: number[] = []; let p = 0;
  got.forEach((b, i) => { const d = b.getChannelData(0); out.set(d, p); starts(d, RATE, parts[i]).forEach((s) => when.push(p / RATE + s)); p += b.length + Math.round(gap * RATE); });
  const buf = new AudioBuffer({ length: total, numberOfChannels: 1, sampleRate: RATE }); buf.copyToChannel(out, 0); return { buf, at: when, end: total / RATE };
}
/* the device's own voice: two different ones for two hosts, if it has them */
const lang = (t: string) => (/[\u1780-\u17ff]/.test(t) ? "km" : /[\u0e00-\u0e7f]/.test(t) ? "th" : /[\u3040-\u30ff]/.test(t) ? "ja" : /[\u4e00-\u9fff]/.test(t) ? "zh" : /[\uac00-\ud7af]/.test(t) ? "ko" : /[\u0600-\u06ff]/.test(t) ? "ar" : /[\u0400-\u04ff]/.test(t) ? "ru" : (navigator.language || "en").slice(0, 2));
export const canSpeak = (t: string) => { const S = window.speechSynthesis; if (!S) return false; const l = lang(t), V = S.getVoices(); return !V.length || V.some((v) => v.lang.slice(0, 2) === l); };
export function speak(t: string, w: string, o?: { pitch?: number ; rate?: number; onword?: any } | undefined) {
  o = o || {}; return new Promise((ok) => {
    const S = window.speechSynthesis; if (!S || !canSpeak(t)) return ok(false); const l = lang(t), V = S.getVoices().filter((v) => v.lang.slice(0, 2) === l), u = new SpeechSynthesisUtterance(t); u.lang = l; if (V.length) u.voice = V[w === "b" ? Math.min(1, V.length - 1) : 0]; u.pitch = o.pitch || (w === "b" ? 1.25 : 1); u.rate = o.rate || 1;
    let over = false; const end = () => { if (!over) { over = true; clearTimeout(tm); ok(true); } }, tm = setTimeout(end, 4000 + t.length * 140); u.onend = u.onerror = end; if (o.onword) u.onboundary = o.onword; S.speak(u);
  });
}
export const hush = () => { if (window.speechSynthesis) speechSynthesis.cancel(); };

/* ---------- sound as a file: small (.m4a, mp4.ts) where the browser can make it, else .wav ---------- */
export async function sized(buf: any, rate: number) { const o = new OfflineAudioContext(1, Math.max(1, Math.ceil(buf.duration * rate)), rate), s = o.createBufferSource(); s.buffer = buf; s.connect(o.destination); s.start(); return o.startRendering(); }
export async function aac(buf: AudioBuffer, each: any) {
  const cfg = { codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 1, bitrate: 96000, aac: { format: "aac" } } as AudioEncoderConfig; if (!window.AudioEncoder || !(await AudioEncoder.isConfigSupported(cfg).then((r) => r.supported, () => false))) return false;
  const d = (await sized(buf, 48000)).getChannelData(0); let bad = null; const e = new AudioEncoder({ output: each, error: (x) => { bad = x; } }); e.configure(cfg);
  for (let i = 0; i < d.length && !bad; i += 4800) { const part = d.slice(i, i + 4800), a = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: part.length, numberOfChannels: 1, timestamp: Math.round((i / 48000) * 1e6), data: part }); e.encode(a); a.close(); if (e.encodeQueueSize > 40) await wait(0); }
  if (!bad) await e.flush().catch((x) => { bad = x; }); if (e.state !== "closed") e.close(); if (bad) throw bad; return true;
}
export async function soundFile(buf: AudioBuffer, name: string) {
  const b = await (await import("./mp4.js")).song(buf); if (b) return new File([b], name + ".m4a", { type: "audio/mp4" });
  const m = await import("/features/files/media-tools.js"); return new File([m.wav(buf)], name + ".wav", { type: "audio/wav" });
}

/** The fonts of posters and films, ready for these words. */
export async function fonts(words: string, L: (string | number)[][]) { await Promise.all(L.map(([f, w]) => { const F: Lesson = NotesFonts.of(f) as Lesson; return Promise.resolve(NotesFonts.load(F)).then(() => document.fonts.load(`${w} 40px ${(F as any).stack}`, words)).catch(() => {}); })); }

/* ---------- colours and small pictures ---------- */
export const LOOKS: any = {
  night: { n: "Night", bg: "#0e1a36", bg2: "#1b2f63", ink: "#ffffff", mut: "#b4c3e4", acc: "#ffc14a", on: "#10203c", two: "#6db6ff", card: "#1c2d59", line: "#3a4f86" },
  paper: { n: "Paper", bg: "#fbf3e1", bg2: "#f5e6c6", ink: "#1b2438", mut: "#5b6478", acc: "#d9480f", on: "#ffffff", two: "#1c62bf", card: "#ffffff", line: "#d9c9a3" },
  sky: { n: "Sky", bg: "#1b5fc1", bg2: "#123f8a", ink: "#ffffff", mut: "#d3e4ff", acc: "#ffd166", on: "#10203c", two: "#9fd0ff", card: "#164fa5", line: "#5f97e3" },
  mint: { n: "Mint", bg: "#e6f6ee", bg2: "#c9ebda", ink: "#0f2f26", mut: "#45665b", acc: "#0b7a55", on: "#ffffff", two: "#b3480a", card: "#ffffff", line: "#a5d6c0" },
};
const P: any = {
  atom: '<circle cx="12" cy="12" r="1.800" fill="currentColor"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.500" ry="3.800" transform="rotate(120 12 12)"/>',
  bolt: '<path d="M13 2.500L5 13.500h6l-1 8 8-11h-6z"/>', book: '<path d="M12 6c-2-1.600-5-2-9-2v14c4 0 7 .4 9 2 2-1.600 5-2 9-2V4c-4 0-7 .4-9 2zM12 6v14"/>',
  brain: '<path d="M12 5a3 3 0 0 0-5.500-1A3.200 3.200 0 0 0 4 8a3.500 3.500 0 0 0-1 5 3.500 3.500 0 0 0 2 5 3.200 3.200 0 0 0 7 .5zM12 5a3 3 0 0 1 5.500-1A3.200 3.200 0 0 1 20 8a3.500 3.500 0 0 1 1 5 3.500 3.500 0 0 1-2 5 3.200 3.200 0 0 1-7 .5M8 10a3 3 0 0 0 4 1M16 14a3 3 0 0 0-4-1"/>',
  bulb: '<path d="M9 17.500a7 7 0 1 1 6 0V19H9zM10 22h4"/>', chart: '<path d="M3.500 20.500h17M6.500 17v-5M12 17V5M17.500 17V9"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>',
  cloud: '<path d="M7 19a4.500 4.500 0 0 1-.6-9A6 6 0 0 1 18 9.500 4.800 4.800 0 0 1 17.500 19z"/>', code: '<path d="M8 6.500L2.500 12 8 17.500M16 6.500l5.500 5.500-5.500 5.500M13.500 4.500l-3 15"/>', drop: '<path d="M12 2.500c4 5 6.500 8 6.500 11.500a6.500 6.500 0 0 1-13 0C5.500 10.500 8 7.500 12 2.500z"/>',
  earth: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.500 6 3.500 9s-.5 6-3.500 9c-3-3-3.500-6-3.500-9S9 6 12 3z"/>', flag: '<path d="M5 21.500V3.500M5 4.500c5-2.500 8 2.500 14 0v9c-6 2.500-9-2.500-14 0"/>', flame: '<path d="M12 2.500c.5 4 6 6 6 12a6 6 0 0 1-12 0c0-3 1.500-4.500 2.500-6 .5 1.500 1.300 2.200 2 2.500C10 8 10.500 5 12 2.500z"/>',
  flask: '<path d="M9 3h6M10 3v6L4.500 18.500A2 2 0 0 0 6.200 21.500h11.600a2 2 0 0 0 1.700-3L14 9V3M7.500 15h9"/>', gear: '<circle cx="12" cy="12" r="3.300"/><path d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/>', heart: '<path d="M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 7a4.700 4.700 0 0 1 9 1.700c0 3.300-2 6.800-9 11.800z"/>',
  key: '<circle cx="8" cy="15.500" r="5"/><path d="M11.500 12L20.500 3M16.500 7l3 3"/>', leaf: '<path d="M20.500 3.500c1 9-2 16-10 16A6.500 6.500 0 0 1 4 13c0-7 8-9.500 16.500-9.500zM3.500 21.500c2-6 6-9.500 11-11.500"/>', lock: '<rect x="4.500" y="10.500" width="15" height="11" rx="2.500"/><path d="M8 10.500V7a4 4 0 0 1 8 0v3.500"/>',
  map: '<path d="M9 4L3 6.500v14L9 18l6 2.500 6-2.500V4l-6 2.500zM9 4v14M15 6.500v14"/>', money: '<circle cx="12" cy="12" r="9"/><path d="M15 8.500c-.5-1-1.600-1.500-3-1.500-1.800 0-3 .9-3 2.300 0 3.200 6.200 1.600 6.200 5 0 1.500-1.300 2.500-3.200 2.500-1.700 0-2.800-.6-3.300-1.800M12 5v14"/>', moon: '<path d="M20 14.500A8.500 8.500 0 1 1 9.500 4 7 7 0 0 0 20 14.500z"/>',
  people: '<circle cx="8.500" cy="8" r="3.500"/><path d="M2 20c0-4 2.500-6.500 6.500-6.500S15 16 15 20M15.500 4.800a3.500 3.500 0 0 1 0 6.400M17.500 14c2.800.7 4.500 2.900 4.500 6"/>', rocket: '<path d="M12 2.500c4 3 5 7 4.500 12h-9C7 9.500 8 5.500 12 2.500zM7.500 11L4 15v3.500l4-2M16.500 11l3.500 4v3.500l-4-2M12 17.500V22"/><circle cx="12" cy="9" r="1.600"/>', scale: '<path d="M12 3v18M7 21h10M4 6.500h16M6 6.500L3 14a3.200 3.200 0 0 0 6 0zM18 6.500L15 14a3.200 3.200 0 0 0 6 0z"/>',
  shield: '<path d="M12 2.500l8 3v6c0 5-3.500 8.500-8 10-4.500-1.500-8-5-8-10v-6zM8.500 12l2.500 2.500 4.500-5"/>', star: '<path d="M12 3l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z"/>', sun: '<circle cx="12" cy="12" r="4.300"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200" fill="currentColor"/>', tool: '<path d="M20.500 6.500a5.500 5.500 0 0 1-7.500 6.500L6 20a2.100 2.100 0 0 1-3-3l7-7a5.500 5.500 0 0 1 6.500-7.500L13 6l1 4 4 1z"/>', wave: '<path d="M2 12c2.500-8 5-8 7.500 0s5 8 7.500 0c1.300-4 3-5.500 5-4"/>', warn: '<path d="M12 3.500L2.500 20h19zM12 10v4.500M12 17.300v.1"/>',
};
export const icon = (n: string, color: string, w?: number) => `<svg xmlns="http://www.w3.org/2000/svg" width="192" height="192" viewBox="0 0 24 24" fill="none" stroke="${color}" color="${color}" stroke-width="${w || 1.7}" stroke-linecap="round" stroke-linejoin="round">${P[n] || P.star}</svg>`;
export const image = (svg: string) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });
/** The helmet as a picture that stands on its own. */
export const helmetPic = (f: string) => image(helmet(f).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="618" ').replace('class="hmt-f" fill="#fff" stroke="none"', 'fill="#fff" stroke="none"').replace(/<path d="(M112|M108|M134|M86)([^"]*)"\/>/g, '<path d="$1$2" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>'));
