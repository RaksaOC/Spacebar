/* The on-screen keyboard: a sheet at the bottom that shows the keys as they are pressed, flat or in 3D, and types when they are clicked.
   open() puts it up or away, inside() gives its choices for Settings. What it is made of is in keys-data.ts; the 3D one is src/bundles/viewers/keys.js. What was chosen is kept in localStorage "hub-keyboard" and goes with the account.
   With letters of another language chosen and "Type with these letters" on, the real keys write that language too. */

import type { Folder } from "@/models/note.ts";
export interface PState {
  d3: boolean;
  size: string;
  small: string;
  lang: string;
  swap: boolean;
  caps: string;
  look: string | string | string[];
  box: string;
  light: string;
  glow: string | string | string[];
  show: string;
  h: number;
}
export interface ThreeState {
  key: (c: any, down: boolean) => void;
  lit: (c: unknown, yes: boolean) => void;
  fit: () => void;
  set: (s: { id: string; profile: string; }) => void;
  end: () => void;
  look: (y: any, p: any) => void;
}
export interface ModsState {
  shift: number;
  ctrl: number;
  meta: number;
  alt: number;
  caps: boolean;
}
export interface SState {
  ShiftLeft: number;
  ShiftRight: number;
  ControlLeft: number;
  ControlRight: number;
  MetaLeft: number;
  MetaRight: number;
  AltLeft: number;
  AltRight: number;
  CapsLock: boolean;
}
export interface KEYNAMEState {
  Space: string;
  ArrowUp: string;
  ControlLeft: string;
  ControlRight: string;
  ShiftLeft: string;
  ShiftRight: string;
  AltLeft: string;
  AltRight: string;
  MetaLeft: string;
  MetaRight: string;
  NumpadEnter: string;
}
export interface TABSState {
  size: (string | (() => string))[];
  lang: (string | (() => string))[];
  caps: (string | (() => string))[];
  look: (string | (() => string))[];
  box: (string | (() => string))[];
  light: (string | (() => string))[];
  sound: (string | (() => string))[];
}

import { BOARDS, CASES, LANGS, LIGHTS, LOOKS, PROFILES, board, char, kindOf, legend } from "./keys-data.js";

const KEY = "hub-keyboard", DEF = { d3: true, size: "c75", small: "phone", lang: "auto", swap: false, caps: "", look: "page", box: "plastic", light: "off", glow: "#5ac8fa", show: "corner", h: 300 };
const RM = matchMedia("(prefers-reduced-motion:reduce)"), esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
const el = <K extends keyof HTMLElementTagNameMap>(t: K, c?: string | null | false, h?: string | number | null) => { const e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h as string; return e; };
const svg = (d: string) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
let P: any = { ...DEF } as PState; try { P = { ...DEF, ...JSON.parse(localStorage.getItem(KEY)!) }; } catch { /* storage blocked */ }
const SZ = () => (innerWidth < 600 ? "small" : "size"); /* a phone has a board of its own */
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch { /* storage blocked */ } };
const own: Record<string, any[]> = {}; /* the letters of the keyboard in front of the person, as far as the browser tells or they were typed */
let root: HTMLElement = null!, stage: HTMLElement = null!, flat: HTMLDivElement = null!, three: ThreeState = null!, B: { keys: any; w: number; h: number } = null!, tab = "", last: HTMLElement = null!, seen: any = null, making = 0, theme: { caps: any[]; box: any } = null!;
const held = new Set(), mods: any = { shift: 0, ctrl: 0, meta: 0, alt: 0, caps: false };

/* ---------- colours */
const css = (n: string, d: string) => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d;
/* any css colour as #rrggbb */
const hex = (c: string) => { const g = (hex as any).g || ((hex as any).g = document.createElement("canvas").getContext("2d", { willReadFrequently: true })); g!.clearRect(0, 0, 1, 1); g!.fillStyle = "#888"; g!.fillStyle = c; g!.fillRect(0, 0, 1, 1); const d = g!.getImageData(0, 0, 1, 1).data; return "#" + [d[0], d[1], d[2]].map((v) => v.toString(16).padStart(2, "0")).join(""); };
const mix = (a: string, b: string, k: number) => { const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return "#" + [0, 1, 2].map((i) => Math.round(p(a, i) * (1 - k) + p(b, i) * k).toString(16).padStart(2, "0")).join(""); };
function look(id: any) {
  const L = LOOKS[id]; if (L && L[1]) return { caps: [L[1], L[2], L[3]], box: L[4] };
  const probe = el("i"); probe.style.cssText = "color:var(--bg);background:var(--ink);border-color:var(--hi,var(--ink))"; document.body.appendChild(probe); const s = getComputedStyle(probe), bg = hex(s.color), ink = hex(s.backgroundColor), hi = hex(s.borderTopColor), on = hex(css("--on-hi", bg)); probe.remove();
  return { caps: [[mix(bg, ink, .13), ink], [mix(bg, ink, .06), ink], [hi, hi === ink ? bg : on]], box: mix(bg, ink, .03) };
}
const colour = (c: string) => theme.caps[kindOf(c)];

/* ---------- the flat one */
function paintFlat() {
  if (!flat) return; const w = stage.clientWidth - 28, h = stage.clientHeight - 24, u = Math.max(14, Math.min(w / (B.w + .5), h / (B.h + .5), 64)), pad = P.box === "none" ? 0 : u * .25; flat.style.cssText = `width:${B.w * u + pad * 2}px;height:${B.h * u + pad * 2}px;--u:${u}px;--box:${theme.box};--glow:${P.glow}`; flat.dataset.box = P.box; flat.dataset.light = P.light; flat.dataset.caps = P.caps || document.documentElement.dataset.caps || "space"; flat.dataset.show = flat.dataset.caps === "type" && P.show !== "blank" ? "centre" : P.show;
  flat.innerHTML = B.keys.map((k: { c: string; x: number; y: number; w: number; h: number; t: HTMLInputElement; px: number; py: number }) => { const [a, b] = legend(k.c, P.lang, own), [cap, ink] = colour(k.c), named = kindOf(k.c) === 1 || a.length > 2 && !/^\p{M}/u.test(a) || /^F\d/.test(k.c) || k.c === "Escape"; return `<button type="button" tabindex="-1" class="keycap kb-k${named ? " n" : ""}${b ? " two" : ""}" data-c="${k.c}" aria-label="${esc(a || k.c)}" style="left:${pad + k.x * u + 1.5}px;top:${pad + k.y * u + 1.5}px;width:${k.w * u - 3}px;height:${k.h * u - 3}px;--cap:${cap};--case:${mix(cap, "#000000", .24)};--gap:${mix(cap, "#000000", .5)};--rim:${mix(cap, "#000000", .62)};color:${ink}${k.t ? `;transform:rotate(${k.t}deg);transform-origin:${(k.px - k.x) * u - 1.5}px ${(k.py - k.y) * u - 1.5}px` : ""}">${P.show === "blank" ? "" : `<span>${b ? `<i>${esc(dot(b))}</i>` : ""}${esc(dot(a))}</span>`}</button>`; }).join("");
  held.forEach((c) => mark(c, true)); lights();
}
/* signs that sit on another letter get a ring to sit on */
const dot = (s: string) => (/^\p{M}/u.test(s) ? "◌" + s : s === "\u200b" ? "" : s);
const mark = (c: unknown, on: boolean) => { if (flat) flat.querySelectorAll(`[data-c="${c}"]`).forEach((b) => b.classList.toggle("hit", on)); };
function lights() { const S: any = { ShiftLeft: mods.shift, ShiftRight: mods.shift, ControlLeft: mods.ctrl, ControlRight: mods.ctrl, MetaLeft: mods.meta, MetaRight: mods.meta, AltLeft: mods.alt, AltRight: mods.alt, CapsLock: mods.caps }; for (const c in S) { if (flat) flat.querySelectorAll(`[data-c="${c}"]`).forEach((b) => b.classList.toggle("lit", !!S[c])); if (three) three.lit(c, !!(S as Record<string, any>)[c]); } }
const twin = (c: any) => (B.keys.some((k: Folder) => k.c === c) ? c : ({ Backquote: "Escape", Escape: "Backquote", MetaRight: "MetaLeft", OSLeft: "MetaLeft", OSRight: "MetaRight", ControlRight: "ControlLeft", AltRight: "AltLeft", Numpad0: "Digit0", NumpadEnter: "Enter", IntlBackslash: "Backslash", IntlHash: "Backslash" } as Record<string, string>)[c] || (/^Numpad\d$/.test(c as string) ? "Digit" + c[6] : c));
function down(code: string) { const c = twin(code); if (held.has(c)) return; held.add(c); mark(c, true); if (three) three.key(c, true); if (P.light !== "off") splash(c); }
function up(code: unknown) { const c = twin(code); if (!held.delete(c)) return; mark(c, false); if (three) three.key(c, false); }
const allUp = () => [...held].forEach(up);
/* light that follows the fingers, on the flat one */
function splash(c: string) { if (!flat || !/react|ripple/.test(P.light) || RM.matches) return; const b = flat.querySelector(`[data-c="${c}"]`); if (!b) return; const s = el("i", "kb-sp"); s.style.left = b.offsetLeft + b.offsetWidth / 2 + "px"; s.style.top = b.offsetTop + b.offsetHeight / 2 + "px"; flat.prepend(s); setTimeout(() => s.remove(), 900); }

/* ---------- the 3D one */
const state3 = () => ({ board: B, id: P[SZ()], profile: P.caps || document.documentElement.dataset.caps || "space", caps: theme.caps, kind: kindOf, legend: (c: string) => legend(c, P.lang, own).map(dot), show: P.show, box: P.box, boxColor: theme.box, light: P.light, glow: P.glow, still: RM.matches });
async function make() {
  const my = ++making; if (three) { three.end(); three = null!; } flat = null!; stage.innerHTML = "";
  if (P.d3) {
    stage.appendChild(el("div", "kb-wait")); try { const m = await import("/viewers/keys.js"); if (my !== making || !root) return; await document.fonts.ready; stage.innerHTML = ""; three = m.mount(stage, state3(), { press: (c, e: FocusEvent) => (press as any)(c, e), release: () => release() }); held.forEach((c) => three.key(c, true)); lights(); return; }
    catch (e) { console.warn(e); if (my !== making || !root) return; stage.innerHTML = ""; P.d3 = false; seg(); (toast as any)("3D doesn’t work in this browser, so here is the flat one."); }
  }
  flat = el("div", "kb-f"); stage.appendChild(flat); paintFlat();
}
function redo(fresh?: boolean) { if (!root) return; if (fresh) B = board(P[SZ()]); theme = look(P.look); if (three) three.set(state3()); else if (flat) paintFlat(); }
let toast = () => {};

/* ---------- typing with it */
const editable = (n: HTMLInputElement) => n && n.nodeType === 1 && (n.isContentEditable || ((n.tagName === "TEXTAREA" || (n.tagName === "INPUT" && /^(text|search|email|url|tel|number|password)?$/.test(n.type))) && !n.readOnly && !n.disabled));
const field = () => { const a = document.activeElement; return editable(a as HTMLInputElement) && !root.contains(a) ? a : last && last.isConnected && editable(last as HTMLInputElement) ? last : null; };
function put(t: HTMLInputElement, text: string) { t.focus({ preventScroll: true }); if (!document.execCommand("insertText", false, text) && t.setRangeText) { t.setRangeText(text, t.selectionStart!, t.selectionEnd!, "end"); t.dispatchEvent(new InputEvent("input", { bubbles: true, data: text, inputType: "insertText" })); } }
const KEYNAME: Record<string, string> = { Space: " ", ArrowUp: "ArrowUp", ControlLeft: "Control", ControlRight: "Control", ShiftLeft: "Shift", ShiftRight: "Shift", AltLeft: "Alt", AltRight: "Alt", MetaLeft: "Meta", MetaRight: "Meta", NumpadEnter: "Enter" };
function type(code: string) {
  const M = ({ ShiftLeft: "shift", ShiftRight: "shift", ControlLeft: "ctrl", ControlRight: "ctrl", MetaLeft: "meta", MetaRight: "meta", AltLeft: "alt", AltRight: "alt" } as Record<string, string>)[code]; if (M) { mods[M] = (mods as Record<string, any>)[M] ? 0 : 1; lights(); return; } if (code === "CapsLock") { mods.caps = !mods.caps; lights(); return; } if (code === "Fn") return;
  const t = field() as HTMLInputElement, pair = char(code, false, P.lang, own), letter = pair && pair.toLocaleUpperCase() !== pair, sh = letter ? !!mods.shift !== mods.caps : !!mods.shift, ch = char(code, sh, P.lang, own), key = ch || KEYNAME[code] || code, combo = mods.ctrl || mods.meta;
  if (!t) return; if (document.activeElement !== t) t.focus({ preventScroll: true }); const o = { key, code, bubbles: true, cancelable: true, composed: true, shiftKey: !!mods.shift, ctrlKey: !!mods.ctrl, metaKey: !!mods.meta, altKey: !!mods.alt }, ev = Object.assign(new KeyboardEvent("keydown", o), { heard: true }), go = t.dispatchEvent(ev); setTimeout(() => t.dispatchEvent(new KeyboardEvent("keyup", o)), 60);
  const sel = getSelection(), box = "value" in t, step = (dir: string, by: string) => { if (box) { if (t.selectionStart == null) return; const n = t.value.length, a = t.selectionDirection === "backward" ? t.selectionStart : t.selectionEnd, line = t.value.lastIndexOf("\n", a! - 1) + 1, end = t.value.indexOf("\n", a!), at = by === "character" ? a! + (dir === "forward" ? 1 : -1) : by === "lineboundary" ? (dir === "forward" ? (end < 0 ? n : end) : line) : dir === "forward" ? (end < 0 ? n : Math.min(n, end + 1 + a! - line)) : line ? Math.max(0, t.value.lastIndexOf("\n", line - 2) + 1 + a! - line) : 0; t.setSelectionRange(at, at); } else sel!.modify(mods.shift ? "extend" : "move", dir, by); };
  if (go) {
    if (combo) { const c = ({ a: "selectAll", z: mods.shift ? "redo" : "undo", y: "redo", x: "cut", c: "copy", b: "bold", i: "italic", u: "underline" } as Record<string, string>)[(char(code, false, "us") || "").toLowerCase()]; if (c) document.execCommand(c); }
    else if (ch) put(t, ch); else if (code === "Enter" || code === "NumpadEnter") { if (t.tagName === "TEXTAREA") put(t, "\n"); else if (!box) document.execCommand(mods.shift ? "insertLineBreak" : "insertParagraph"); else if (t.form) t.form.requestSubmit(); }
    else if (code === "Backspace") document.execCommand("delete"); else if (code === "Delete") document.execCommand("forwardDelete"); else if (code === "Tab") { if (!box) put(t as HTMLInputElement, "\t"); }
    else if (code === "ArrowLeft") step("backward", "character"); else if (code === "ArrowRight") step("forward", "character"); else if (code === "ArrowUp") step("backward", "line"); else if (code === "ArrowDown") step("forward", "line"); else if (code === "Home") step("backward", "lineboundary"); else if (code === "End") step("forward", "lineboundary");
  }
  if (mods.shift || mods.ctrl || mods.meta || mods.alt) { mods.shift = mods.ctrl = mods.meta = mods.alt = 0; lights(); }
}
let rep: NodeJS.Timeout | number = 0, by: string = "";
/* a clicked key sounds like a pressed one, whether or not there is something to type in */
function click(c: string, up?: boolean) { if (!window.HubSound || !HubSound.prefs().on) return; HubSound.tap(/Enter/.test(c) ? "enter" : /^(Backspace|Delete)$/.test(c) ? "back" : c === "Space" ? "space" : /^(Digit|F\d|Escape|Minus|Equal|Backquote)/.test(c) ? 0 : /^(Key[QWERTYUIOP]|Bracket|Tab)/.test(c) ? 1 : /^(Key[ASDFGHJKL]|CapsLock|Semicolon|Quote)/.test(c) ? 2 : /^(Key|Shift|Comma|Period|Slash)/.test(c) ? 3 : 4, up); }
function press(code: string) { release(); by = code; down(code); click(code); type(code); if (/^(Digit|Key|Space|Backspace|Delete|Arrow|Comma|Period|Minus|Equal|Slash|Semicolon|Quote|Bracket)/.test(code)) rep = setTimeout(function again() { type(code); rep = setTimeout(again, 42); }, 420); }
function release() { clearTimeout(rep); if (by) { const c = by; by = ""; click(c, true); setTimeout(() => up(c), 40); } }

/* ---------- the real keys */
function real(e: KeyboardEvent) {
  if (!e.isTrusted) return; const c = e.code; if (!c) return; if (e.getModifierState) { const k = e.getModifierState("CapsLock"); if (k !== mods.caps) { mods.caps = k; lights(); } }
  if (e.key && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && /^(Digit|Key|Minus|Equal|Bracket|Backslash|Backquote|Semicolon|Quote|Comma|Period|Slash)/.test(c) && P.lang === "auto") learn(c, e.key, e.shiftKey !== (mods.caps && e.key.toLocaleLowerCase() !== e.key.toLocaleUpperCase()));
  down(c); if (e.metaKey && !/^Meta/.test(c)) setTimeout(() => up(c), 140); /* a Mac doesn't say when a key comes up while ⌘ is held */
  const t = e.composedPath()[0]; if (P.swap && P.lang !== "auto" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.isComposing && editable(t as HTMLInputElement) && !root.contains(t as Node)) { const low = char(c, false, P.lang), letter = low && low.toLocaleUpperCase() !== low, ch = char(c, letter ? e.shiftKey !== mods.caps : e.shiftKey, P.lang); if (ch && !/^Numpad/.test(c)) { e.preventDefault(); e.stopPropagation(); put(t as HTMLInputElement, ch); } }
}
let relearn: NodeJS.Timeout | number = 0; function learn(c: string, k: string, sh: boolean) { const b = LANGS.us[1][c]; if (!b) return; const o = own[c] || (own[c] = b.slice()), i = sh ? 1 : 0; if (o[i] === k) return; o[i] = k; if (!sh && k.toLocaleUpperCase() !== k) o[1] = k.toLocaleUpperCase(); clearTimeout(relearn); relearn = setTimeout(() => redo(), 200); }
const realUp = (e: KeyboardEvent) => { if (!e.isTrusted) return; if (/^(Meta|OS)/.test(e.code)) allUp(); else up(e.code); };
const focused = (e: FocusEvent) => { const t = e.composedPath()[0]; if (editable(t as HTMLInputElement) && !root.contains(t as Node)) { last = t as HTMLElement; quiet(t as HTMLElement); } };
/* on a phone its own keyboard stays down while this one is up */
const touch = matchMedia("(pointer:coarse)").matches && navigator.maxTouchPoints > 0; const hushed = new Map(); function quiet(t: HTMLElement) { if (!touch || hushed.has(t)) return; hushed.set(t, t.getAttribute("inputmode")); t.setAttribute("inputmode", "none"); }

/* ---------- the choices */
const mini = (id: string) => { const L = look(id); return `<b class="kb-mini" style="background:${L.box}">${[0, 0, 1, 2].map((i) => `<u style="background:${L.caps[i][0]};color:${L.caps[i][1]}">${"Aa⇧↵"[[0, 0, 1, 2].indexOf(i) + (i ? 1 : 0)] || ""}</u>`).join("")}</b>`; };
const shape = (id: string) => { const b = board(id), k = 74 / b.w; return `<svg class="kb-sh" viewBox="-1 -1 ${b.w * k + 2} ${b.h * k + 2}" style="width:76px;height:${Math.max(18, b.h * k + 2)}px">${b.keys.map((q: { x: number; y: number; w: number; h: number; t: HTMLInputElement; px: number; py: number }) => `<rect x="${q.x * k + .4}" y="${q.y * k + .4}" width="${q.w * k - .8}" height="${q.h * k - .8}" rx=".9"${q.t ? ` transform="rotate(${q.t} ${q.px * k} ${q.py * k})"` : ""}/>`).join("")}</svg>`; };
const chip = (k: string, v: string, on: boolean, inner: string, name: string, x = "") => `<button type="button" class="kb-c${on ? " on" : ""}" data-k="${k}" data-v="${v}" aria-pressed="${on}" ${x}>${inner}${name ? `<span>${esc(name)}</span>` : ""}</button>`;
const GLOW = ["#ffffff", "#ff5f57", "#ff9f0a", "#ffd60a", "#32d74b", "#5ac8fa", "#0a84ff", "#bf5af2", "#ff6fae"];
const TABS: any = {
  size: ["Layout", () => Object.entries(BOARDS).map(([k, b]) => chip("size", k, P[SZ()] === k, shape(k), (b as any)[0])).join("")],
  lang: ["Letters", () => Object.entries(LANGS).map(([k, l]) => chip("lang", k, P.lang === k, "", (l as any)[0])).join("") + `<hr>` + [["corner", "Corner"], ["centre", "Middle"], ["blank", "Blank"]].map((x) => chip("show", x[0], P.show === x[0], "", x[1])).join("") + (P.lang === "auto" ? "" : `<label class="kb-sw"><input type="checkbox" data-sw${P.swap ? " checked" : ""}>Type with these letters</label>`)],
  caps: ["Keycaps", () => { const now = P.caps || document.documentElement.dataset.caps || "space"; return PROFILES.map(([k, n]) => chip("caps", k, now === k, '<i aria-hidden="true"><b class="keycap">Q</b><b class="keycap">W</b></i>', n, `data-caps="${k}"`)).join(""); }],
  look: ["Colours", () => Object.entries(LOOKS).map(([k, l]) => chip("look", k, P.look === k, mini(k), (l as any)[0])).join("")],
  box: ["Case", () => CASES.map(([k, n]) => chip("box", k, P.box === k, `<b class="kb-mat" data-box="${k}" style="--box:${theme.box}"></b>`, n)).join("")],
  light: ["Light", () => LIGHTS.map(([k, n]) => chip("light", k, P.light === k, "", n)).join("") + (P.light === "off" || P.light === "wave" ? "" : "<hr>" + GLOW.map((c) => chip("glow", c, P.glow === c, `<b class="kb-dot" style="background:${c}"></b>`, "", `aria-label="${c}"`)).join(""))],
  sound: ["Sound", () => { if (!window.HubSound) return ""; const s = HubSound.prefs(); return HubSound.switches.map((w) => chip("sound", w[0], (s.on && s.sw === w[0])!, HubSound.look(w[0]), w[1])).join(""); }],
};
function opts() {
  if (!root) return;
  const o = root.querySelector(".kb-o"), at = o.scrollLeft; root.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === tab)); o.hidden = !tab; o.innerHTML = tab ? TABS[tab][1]() : ""; o.scrollLeft = at; size();
}
const seg = () => root.querySelectorAll("[data-d]").forEach((b) => b.setAttribute("aria-checked", (b.dataset.d === "3") === !!P.d3));
function choose(b: HTMLElement) {
  const { k, v } = b.dataset; if (k === "sound") { HubSound.set("sw", v); HubSound.set("on", true); HubSound.run(v); snd(); return opts(); }
  if (k === "size") P[SZ()] = v; else if (k === "caps") P.caps = v; else P[k!] = v; keep(); redo(k === "size"); opts();
}
/* the same choices all at once, for Settings */
export function inside() {
  linked(); const b = el("div", "kb-all"), show = () => { theme = look(P.look); b.innerHTML = `<div class="kb-seg" role="radiogroup" aria-label="View"><button type="button" role="radio" data-d="2" aria-checked="${!P.d3}">2D</button><button type="button" role="radio" data-d="3" aria-checked="${!!P.d3}">3D</button></div>` + Object.entries(TABS).filter(([k]) => k !== "sound").map(([, t]) => `<h4>${(t as any)[0]}</h4><div class="kb-o">${(t as any)[1]()}</div>`).join(""); };
  b.addEventListener("click", (e) => { const x = (e.target as HTMLElement).closest("button"); if (!x) return; if (x.dataset.d) view(x.dataset.d === "3"); else if (x.dataset.k) choose(x); const n = [...b.querySelectorAll("button")].indexOf(x); show(); b.querySelectorAll("button")[n]?.focus({ preventScroll: true }); });
  b.addEventListener("change", (e) => { if ("sw" in (e.target as HTMLElement).dataset) { P.swap = (e.target as HTMLInputElement).checked; keep(); } }); show(); return b;
}
function view(d: boolean) { if (d === P.d3) return; P.d3 = d; keep(); if (root) { seg(); size(); make(); } }
function linked() { if (document.querySelector('link[href*="keyboard/keyboard.css"]')) return; const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "/features/keyboard/keyboard.css"; l.onload = () => size(); document.head.appendChild(l); }
/* the switch sounds, on or off */
const snd = () => root.querySelector("[data-a=snd]").setAttribute("aria-pressed", !!(window.HubSound && HubSound.prefs().on));
function hush() { const on = !HubSound.prefs().on; HubSound.set("on", on); if (on) HubSound.run(HubSound.prefs().sw); snd(); if (tab === "sound") opts(); }
const pick = (a: string[] | string[][]) => a[Math.floor(Math.random() * a.length)];
function surprise() { P.look = pick(Object.keys(LOOKS).filter((k) => k !== P.look)); P.caps = pick(PROFILES)[0]; P.box = pick(CASES.slice(0, 4))[0]; P.light = pick(LIGHTS)[0]; P.glow = pick(GLOW); keep(); redo(); opts(); }

/* ---------- up and away */
/* as wide as the board needs and in the middle of the part that is being read */
function size() {
  if (!root) return; const m = document.getElementById("main"), a = m && m.getBoundingClientRect(), in3 = P.d3, kw = in3 ? B.w + .7 : B.w + .5, kh = in3 ? B.h * .78 + 1.4 : B.h + .5, room = innerWidth - (innerWidth < 760 ? 12 : 24), max = Math.max(200, innerHeight * .62), want = Math.min(max, (room - 20) * kh / kw + 28, Math.max(170, P.h));
  const w = Math.min(room, Math.max(800, (want - 28) * kw / kh + 60)), wide = a && a.width > w + 16, mid = wide ? a.left + a.width / 2 : innerWidth / 2, r = root.querySelector(".kb-o"); root.style.width = w + "px"; root.style.left = Math.round(mid - w / 2) + "px";
  const h = Math.round(want + 46 + (r.hidden ? 0 : r.offsetHeight)); root.style.height = h + "px"; document.documentElement.style.setProperty("--kb-h", h + 24 + "px"); if (flat) paintFlat(); if (three) three.fit(); later();
}
/* what is being written stays in sight */
function clear() {
  if (!root) return; const t = document.activeElement as HTMLElement; if (!editable(t as HTMLInputElement) || root.contains(t)) return; let c = null; if (t.isContentEditable) { const q = getSelection(); if (q!.rangeCount) { const g = q!.getRangeAt(0).cloneRange(); c = g.getClientRects()[0] || (q!.focusNode && ((q!.focusNode.nodeType === 1 ? q!.focusNode : q!.focusNode.parentElement) as HTMLElement).getBoundingClientRect()); } } else c = t.getBoundingClientRect();
  const k = root.getBoundingClientRect(); if (!c || c.bottom < k.top - 10 || c.top > k.bottom || c.right < k.left || c.left > k.right) return;
  for (let n: HTMLElement | null = t; n; n = n.parentElement) if (n.scrollHeight > n.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(n).overflowY)) { n.scrollTop += c.bottom - k.top + 40; return; }
}
let soon = 0; const later = () => { cancelAnimationFrame(soon); soon = requestAnimationFrame(clear); };
function shut() {
  if (!root) return; making++; if (three) three.end(); three = flat = null!; clearTimeout(rep); held.clear(); removeEventListener("keydown", real, true); removeEventListener("keyup", realUp, true); removeEventListener("blur", allUp); removeEventListener("resize", size); document.removeEventListener("focusin", focused, true); removeEventListener("pointerup", release); removeEventListener("pointercancel", release); seen.disconnect();
  hushed.forEach((v, t) => { if (v == null) t.removeAttribute("inputmode"); else t.setAttribute("inputmode", v); }); hushed.clear(); root.remove(); root = null!; document.removeEventListener("selectionchange", later); document.documentElement.style.removeProperty("--kb-h"); mods.shift = mods.ctrl = mods.meta = mods.alt = 0;
}
export const isOpen = () => !!root;
/* whether it is open is remembered on this device (core/sync.js opens it again with the next page) */
const stay = (on: boolean) => { try { if (on) localStorage.setItem("sync:keyboard", "1"); else localStorage.removeItem("sync:keyboard"); } catch { /* storage blocked */ } };
export function open(say?: any) { if (say) toast = say; stay(!root);
  if (root) { shut(); return false; } linked();
  last = (editable(document.activeElement as HTMLInputElement) ? document.activeElement : document.querySelector("#ed[contenteditable=true],.ed[contenteditable=true]")) as HTMLElement; tab = ""; B = board(P[SZ()]); theme = look(P.look);
  root = el("section", "kb", `<div class="kb-g" role="separator" aria-label="Drag to make it taller"></div><header><div class="kb-seg" role="radiogroup" aria-label="View"><button type="button" role="radio" data-d="2">2D</button><button type="button" role="radio" data-d="3">3D</button></div><nav role="tablist">${Object.entries(TABS).map(([k, t]) => `<button type="button" role="tab" data-tab="${k}">${(t as any)[0]}</button>`).join("")}</nav><button type="button" class="kb-i" data-a="snd" data-tip="Switch sounds" aria-label="Switch sounds" aria-pressed="false">${svg('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="w" d="M15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/><path class="m" d="M16 9.500l5 5M21 9.500l-5 5"/>')}</button><button type="button" class="kb-i" data-a="mix" data-tip="Surprise me" aria-label="Surprise me">${svg('<rect x="3.5" y="3.5" width="17" height="17" rx="3.5"/><path d="M8.500 8.500h.01M15.500 8.500h.01M12 12h.01M8.500 15.500h.01M15.500 15.500h.01" stroke-width="2.600"/>')}</button><button type="button" class="kb-i" data-a="x" aria-label="Close">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></header><div class="kb-o" hidden></div><div class="kb-s"></div>`);
  root.setAttribute("aria-label", "Keyboard"); document.body.appendChild(root); stage = root.querySelector(".kb-s"); seg(); size(); snd(); if (!window.HubSound) { const x = document.createElement("script"); x.src = "/shared/ui/sound.js"; x.onload = () => root && snd(); document.head.appendChild(x); }
  root.addEventListener("pointerdown", (e) => { const k = (e.target as HTMLElement).closest(".kb-k"); if (!(e.target as HTMLElement).closest("input,label")) e.preventDefault(); if (k && !e.button) press(k.dataset.c!); }); root.addEventListener("mousedown", (e) => { if (!(e.target as HTMLElement).closest("input,label")) e.preventDefault(); });
  root.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("button"); if (!b) return; if (b.dataset.tab) { tab = tab === b.dataset.tab ? "" : b.dataset.tab; root.querySelector(".kb-o").scrollLeft = 0; opts(); } if (b.dataset.k) choose(b); if (b.dataset.d) view(b.dataset.d === "3"); if (b.dataset.a === "x") { stay(false); shut(); } if (b.dataset.a === "mix") surprise(); if (b.dataset.a === "snd" && window.HubSound) hush(); });
  root.addEventListener("change", (e) => { if ("sw" in (e.target as HTMLElement).dataset) { P.swap = (e.target as HTMLInputElement).checked; keep(); const t = field() as HTMLElement; if (t) t.focus({ preventScroll: true }); } });
  root.querySelector(".kb-o").addEventListener("wheel", (e) => { const o = e.currentTarget as HTMLElement; if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && o.scrollWidth > o.clientWidth) { e.preventDefault(); o.scrollLeft += e.deltaY; } }, { passive: false });
  const g = root.querySelector(".kb-g"); g.addEventListener("pointerdown", (e) => { e.preventDefault(); const y = e.clientY, h0 = P.h; g.setPointerCapture(e.pointerId); const mv = (m: PointerEvent) => { P.h = Math.max(170, Math.min(innerHeight * .62, h0 + y - m.clientY)); size(); }, end = () => { g.removeEventListener("pointermove", mv); keep(); }; g.addEventListener("pointermove", mv); g.addEventListener("pointerup", end, { once: true }); g.addEventListener("pointercancel", end, { once: true }); });
  addEventListener("keydown", real, true); addEventListener("keyup", realUp, true); addEventListener("blur", allUp); addEventListener("resize", size); document.addEventListener("focusin", focused, true); addEventListener("pointerup", release); addEventListener("pointercancel", release);
  seen = new MutationObserver(() => { clearTimeout(seen.t); seen.t = setTimeout(() => { redo(); if (tab) opts(); }, 80); }); seen.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-look", "data-app", "data-caps", "data-colour", "data-hi"] });
  if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then((m) => { let n = 0; m.forEach((((v: string, c: string) => { const b = (LANGS.us[1])[c]; if (b && b[0] !== v) { own[c] = [v, v.toLocaleUpperCase() !== v ? v.toLocaleUpperCase() : ""]; n++; } }))); if (n && root) redo(); }).catch(() => {});
  document.addEventListener("selectionchange", later); if (last) quiet(last); make(); later(); return true;
}
