/* What the on-screen keyboard is made of: the boards (where every key sits, in units of one key), the letters for each language, the colours, cases and lights.
   A key: { c code, x, y, w, h, r row of the sculpt 0 to 5, t turn in degrees round (px, py) } */
import type { Mark } from "@/view-models/marks.ts";

export interface WState {
  Backspace: number;
  Tab: number;
  Backslash: number;
  CapsLock: number;
  Enter: number;
  ShiftLeft: number;
  ShiftRight: number;
}
export interface BOARDSState {
  full: (string | (() => (Mark | null)[]))[];
  tkl: (string | (() => (Mark | null)[]))[];
  c75: (string | (() => (Mark | null)[]))[];
  c65: (string | (() => (Mark | null)[]))[];
  c60: (string | (() => (Mark | null)[]))[];
  lap: (string | (() => (Mark | null)[]))[];
  split: (string | (() => { t: number; px: number; py: number; x: number; y: number; c?: string; w?: any; h?: number; r?: number; }[]))[];
  grid: (string | (() => (Mark | null)[]))[];
  phone: (string | (() => (Mark | null)[]))[];
}
export interface LANGSState {
  auto: (string | Record<string, string[]>)[];
  us: unknown[];
  uk: (string | Record<string, string[]>)[];
  km: (string | Record<string, string[]>)[];
  th: (string | Record<string, string[]>)[];
  fr: (string | Record<string, string[]>)[];
  de: (string | Record<string, string[]>)[];
  es: (string | Record<string, string[]>)[];
  ru: (string | Record<string, string[]>)[];
  dvorak: (string | Record<string, string[]>)[];
  colemak: (string | Record<string, string[]>)[];
}
export interface LOOKSState {
  page: (string | null)[];
  chalk: (string | string[])[];
  ink: (string | string[])[];
  beige: (string | string[])[];
  milk: (string | string[])[];
  forest: (string | string[])[];
  sea: (string | string[])[];
  blossom: (string | string[])[];
  grape: (string | string[])[];
  night: (string | string[])[];
  term: (string | string[])[];
  lava: (string | string[])[];
  candy: (string | string[])[];
  bee: (string | string[])[];
  sky: (string | string[])[];
  clay: (string | string[])[];
  frost: (string | string[])[];
  mono: (string | string[])[];
}

const W: any = { Backspace: 2, Tab: 1.5, Backslash: 1.5, CapsLock: 1.75, Enter: 2.25, ShiftLeft: 2.25, ShiftRight: 2.75 };
const NUM = "Backquote Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus Equal Backspace", Q = "Tab KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash", A = "CapsLock KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter", Z = "ShiftLeft KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight", LOW = "ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:6.25 AltRight:1.25 MetaRight:1.25 ContextMenu:1.25 ControlRight:1.25";
/* a row of keys from "code:width", "_:gap" for a hole */
const row = (s: string, x: number, y: number, r: number) => s.split(" ").map((k) => { const [c, w] = k.split(":"), q = { c, x, y, w: +w || W[c] || 1, h: 1, r }; x += q.w; return c === "_" ? null : q; }).filter(Boolean);
const main = (y: number, z = Z, low = LOW) => [...row(NUM, 0, y, 1), ...row(Q, 0, y + 1, 2), ...row(A, 0, y + 2, 3), ...row(z, 0, y + 3, 4), ...row(low, 0, y + 4, 5)];
const FN = "Escape _ F1 F2 F3 F4 _:.5 F5 F6 F7 F8 _:.5 F9 F10 F11 F12", NAV = (x: number, y: number) => [...row("PrintScreen ScrollLock Pause", x, 0, 0), ...row("Insert Home PageUp", x, y, 1), ...row("Delete End PageDown", x, y + 1, 2), ...row("ArrowUp", x + 1, y + 3, 4), ...row("ArrowLeft ArrowDown ArrowRight", x, y + 4, 5)];
const short = Z.replace("ShiftRight", "ShiftRight:1.75 ArrowUp"), LOW65 = "ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:6.25 AltRight Fn ControlRight ArrowLeft ArrowDown ArrowRight";
const side = (keys: { x: number; y: number; c?: string; w?: any; h?: number; r?: number }[], t: number, px: number, py: number) => keys.map((k) => ({ ...k, t, px, py })), move = (keys: ({ c: string; x: number; y: number; w: any; h: number; r: number } | null)[], dx: number, dy: number) => keys.map((k) => ({ ...k, x: k!.x + dx, y: k!.y + dy }));
function split() {
  const L = [...row(NUM.split(" ").slice(0, 7).join(" "), 0, 0, 1), ...row(Q.split(" ").slice(0, 6).join(" "), 0, 1, 2), ...row(A.split(" ").slice(0, 6).join(" "), 0, 2, 3), ...row(Z.split(" ").slice(0, 6).join(" "), 0, 3, 4), ...row("ControlLeft:1.25 MetaLeft:1.25 AltLeft:1.25 Space:3", 0, 4, 5)];
  const R = [...row(NUM.split(" ").slice(7).join(" "), .5, 0, 1), ...row(Q.split(" ").slice(6).join(" "), 0, 1, 2), ...row(A.split(" ").slice(6).join(" "), .25, 2, 3), ...row(Z.split(" ").slice(6).join(" "), .75, 3, 4), ...row("Space:2.75 AltRight:1.25 MetaRight:1.25 ControlRight:1.25", -.25, 4, 5)];
  return [...side(move(L, .35, 1.3), 9, 7, 6), ...side(move(R, 8.4, 1.3), -9, 9.1, 6)];
}
const lap = () => [...row("Escape:1.5 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 Delete", 0, 0, 0), ...row(NUM.replace("Backspace", "Backspace:1.5"), 0, 1, 1), ...row(Q.replace("Backslash", "Backslash:1"), 0, 2, 2), ...row(A.replace("Enter", "Enter:1.75"), 0, 3, 3), ...row(Z.replace("ShiftRight", "ShiftRight:2.25"), 0, 4, 4), ...row("Fn ControlLeft AltLeft MetaLeft:1.25 Space:5 MetaRight:1.25 AltRight ArrowLeft _ ArrowRight", 0, 5, 5), { c: "ArrowUp", x: 12.5, y: 5, w: 1, h: .5, r: 5 }, { c: "ArrowDown", x: 12.5, y: 5.5, w: 1, h: .5, r: 5 }];
const grid = () => [NUM, "Tab:1 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft BracketRight Backslash:1", "CapsLock:1 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon Quote Enter:2", "ShiftLeft:1 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma Period Slash ShiftRight:1 ArrowUp Delete", "Escape ControlLeft AltLeft MetaLeft Space:6 AltRight ArrowLeft ArrowDown ArrowRight"].flatMap((s, i) => row(s.replace("Backspace", "Backspace:1"), 0, i, i + 1));
const PAD = (x: number, y: number) => [...row("NumLock NumpadDivide NumpadMultiply NumpadSubtract", x, y, 1), ...row("Numpad7 Numpad8 Numpad9", x, y + 1, 2), ...row("Numpad4 Numpad5 Numpad6", x, y + 2, 3), ...row("Numpad1 Numpad2 Numpad3", x, y + 3, 4), ...row("Numpad0:2 NumpadDecimal", x, y + 4, 5), { c: "NumpadAdd", x: x + 3, y: y + 1, w: 1, h: 2, r: 3 }, { c: "NumpadEnter", x: x + 3, y: y + 3, w: 1, h: 2, r: 5 }];
const esc = (L: ({ c: string; x: number; y: number; w: any; h: number; r: number } | null)[]) => L.map((k) => (k!.c === "Backquote" ? { ...k, c: "Escape" } : k)), tkl = () => [...row(FN, 0, 0, 0), ...main(1.25), ...NAV(15.25, 1.25)];
export const BOARDS: any = {
  full: ["Full", () => [...tkl(), ...PAD(18.5, 1.25)]], tkl: ["No numpad", tkl],
  c75: ["75%", () => [...row("Escape _:.25 F1 F2 F3 F4 _:.25 F5 F6 F7 F8 _:.25 F9 F10 F11 F12 _:.25 PrintScreen Delete", 0, 0, 0), ...main(1.25, short, LOW65), ...row("Home", 15, 1.25, 1), ...row("PageUp", 15, 2.25, 2), ...row("PageDown", 15, 3.25, 3), ...row("End", 15, 4.25, 4)]],
  c65: ["65%", () => [...esc(main(0, short, LOW65)), ...row("Delete", 15, 0, 1), ...row("PageUp", 15, 1, 2), ...row("PageDown", 15, 2, 3), ...row("End", 15, 3, 4)]],
  c60: ["60%", () => esc(main(0))], lap: ["Laptop", lap], split: ["Split", split], grid: ["Grid", grid],
  phone: ["Phone", () => [...row("Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0", 0, 0, 1), ...row("KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP", 0, 1, 2), ...row("KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL", .5, 2, 3), ...row("ShiftLeft:1.5 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Backspace:1.5", 0, 3, 4), ...row("Quote Comma Space:4.5 Period Slash Enter:1.5", 0, 4, 5)]],
};
/* where a key's corners are, turned or not */
export const corners = (k: { t: number; px: number | undefined; py: number; x: number; y: number; w: any; h: number }) => { const a = (k.t || 0) * Math.PI / 180, px = k.px || 0, py = k.py || 0; return [[k.x, k.y], [k.x + k.w, k.y], [k.x + k.w, k.y + k.h], [k.x, k.y + k.h]].map(([x, y]) => [px + (x - px) * Math.cos(a) - (y - py) * Math.sin(a), py + (x - px) * Math.sin(a) + (y - py) * Math.cos(a)]); };
export function board(id: string) { const keys = (BOARDS[id] || BOARDS.c75)[1](), P = keys.flatMap(corners), x0 = Math.min(...P.map((p: any[]) => p[0])), y0 = Math.min(...P.map((p: unknown[]) => p[1])); keys.forEach((k: { x: number; y: number; t: number; px: number; py: number }) => { k.x -= x0; k.y -= y0; if (k.t) { k.px -= x0; k.py -= y0; } }); return { keys, w: Math.max(...P.map((p: unknown[]) => p[0])) - x0, h: Math.max(...P.map((p: unknown[]) => p[1])) - y0 }; }

/* ---------- letters */
const ORDER = [...NUM.split(" ").slice(0, 13), ...Q.split(" ").slice(1), ...A.split(" ").slice(1, 12), ...Z.split(" ").slice(1, 11)];
const abc = (s: string, up: string) => { const a = s.includes(" ") ? s.split(" ") : [...s], b = up.includes(" ") ? up.split(" ") : [...up], m: Record<string, string[]> = {}; ORDER.forEach((c, i) => { m[c] = [a[i] || "", b[i] || ""]; }); return m; };
const US = abc("`1234567890-=qwertyuiop[]\\asdfghjkl;'zxcvbnm,./", '~!@#$%^&*()_+QWERTYUIOP{}|ASDFGHJKL:"ZXCVBNM<>?');
export const LANGS: any = {
  auto: ["My keyboard", US], us: ["English (US)", US], uk: ["English (UK)", abc("`1234567890-=qwertyuiop[]#asdfghjkl;'zxcvbnm,./", '¬!"£$%^&*()_+QWERTYUIOP{}~ASDFGHJKL:@ZXCVBNM<>?')],
  km: ["ខ្មែរ", abc("« ១ ២ ៣ ៤ ៥ ៦ ៧ ៨ ៩ ០ ឥ ឲ ឆ ឹ េ រ ត យ ុ ិ ោ ផ ៀ ឪ ឮ ា ស ដ ថ ង ហ ្ ក ល ើ ់ ឋ ខ ច វ ប ន ម ុំ ។ ៊", "» ! ៗ \" ៛ % ៍ ័ ៏ ( ) ៌ = ឈ ឺ ែ ឬ ទ ួ ូ ី ៅ ភ ឿ ឧ ឭ ាំ ៃ ឌ ធ អ ះ ញ គ ឡ ោះ ៉ ឍ ឃ ជ េះ ព ណ ំ ុះ ៕ ?"), { Space: ["\u200b", " "] }],
  th: ["ไทย", abc("_ ๅ / - ภ ถ ุ ึ ค ต จ ข ช ๆ ไ ำ พ ะ ั ี ร น ย บ ล ฃ ฟ ห ก ด เ ้ ่ า ส ว ง ผ ป แ อ ิ ื ท ม ใ ฝ", "% + ๑ ๒ ๓ ๔ ู ฿ ๕ ๖ ๗ ๘ ๙ ๐ \" ฎ ฑ ธ ํ ๊ ณ ฯ ญ ฐ , ฅ ฤ ฆ ฏ โ ฌ ็ ๋ ษ ศ ซ . ( ) ฉ ฮ ฺ ์ ? ฒ ฬ ฦ")],
  fr: ["Français", abc("²&é\"'(-è_çà)=azertyuiop^$*qsdfghjklmùwxcvbn,;:!", "³1234567890°+AZERTYUIOP¨£µQSDFGHJKLM%WXCVBN?./§")], de: ["Deutsch", abc("^1234567890ß´qwertzuiopü+#asdfghjklöäyxcvbnm,.-", "°!\"§$%&/()=?`QWERTZUIOPÜ*'ASDFGHJKLÖÄYXCVBNM;:_")],
  es: ["Español", abc("º1234567890'¡qwertyuiop`+çasdfghjklñ´zxcvbnm,.-", 'ª!"·$%&/()=?¿QWERTYUIOP^*ÇASDFGHJKLÑ¨ZXCVBNM;:_')], ru: ["Русский", abc("ё1234567890-=йцукенгшщзхъ\\фывапролджэячсмитьбю.", 'Ё!"№;%:?*()_+ЙЦУКЕНГШЩЗХЪ/ФЫВАПРОЛДЖЭЯЧСМИТЬБЮ,')],
  dvorak: ["Dvorak", abc("`1234567890[]',.pyfgcrl/=\\aoeuidhtns-;qjkxbmwvz", '~!@#$%^&*(){}"<>PYFGCRL?+|AOEUIDHTNS_:QJKXBMWVZ')], colemak: ["Colemak", abc("`1234567890-=qwfpgjluy;[]\\arstdhneio'zxcvbkm,./", '~!@#$%^&*()_+QWFPGJLUY:{}|ARSTDHNEIO"ZXCVBKM<>?')],
};
const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const NAMES: Record<string, string> = { Escape: "esc", Backspace: "←", Tab: "tab", CapsLock: "caps", Enter: "enter", ShiftLeft: "shift", ShiftRight: "shift", ControlLeft: "ctrl", ControlRight: "ctrl", AltLeft: MAC ? "⌥" : "alt", AltRight: MAC ? "⌥" : "alt", MetaLeft: MAC ? "⌘" : "win", MetaRight: MAC ? "⌘" : "win", ContextMenu: "menu", Fn: "fn", Space: "", PrintScreen: "prt", ScrollLock: "scr", Pause: "pau", Insert: "ins", Delete: "del", Home: "home", End: "end", PageUp: "pg↑", PageDown: "pg↓", ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→", NumLock: "num", NumpadDivide: "/", NumpadMultiply: "×", NumpadSubtract: "−", NumpadAdd: "+", NumpadEnter: "enter", NumpadDecimal: "." };
for (let i = 1; i < 13; i++) NAMES["F" + i] = "F" + i; for (let i = 0; i < 10; i++) NAMES["Numpad" + i] = String(i);
/* what stands on a key: [below or alone, above] */
export function legend(code: number | string, lang: string, own: Record<string, any[]>) { const L = LANGS[lang] || LANGS.auto, m = (lang === "auto" && own && own[code]) || L[1][code]; if (!m) return [NAMES[code] ?? "", ""]; const [a, b] = m, lat = b && a.toLocaleUpperCase() === b && a !== b; return lat ? [b, ""] : [a, b]; }
export const char = (code: string | undefined, shift: boolean, lang: string, own?: Record<string, any[]>) => { if (/^Numpad\d$/.test(code!)) return code![6]; const P = ({ NumpadDivide: "/", NumpadMultiply: "*", NumpadSubtract: "-", NumpadAdd: "+", NumpadDecimal: "." } as Record<string, string>)[code!]; if (P) return P; const L: any = (LANGS as Record<string, (string | Record<string, string[]>)[]>)[lang] || LANGS.auto; if (code === "Space") return L[2] ? L[2].Space[shift ? 1 : 0] : " "; const m = (lang === "auto" && own && own[code!]) || L[1][code!]; return m ? m[shift ? 1 : 0] : ""; };

/* ---------- looks. caps: letters, others, the two that stand out; each [cap, letter]; and the case it comes in */
export const LOOKS: any = {
  page: ["Like the app", null], chalk: ["Chalk", ["#f1f1ee", "#33353a"], ["#d9dad8", "#33353a"], ["#2c2e33", "#f1f1ee"], "#c9cbca"], ink: ["Ink", ["#2a2b30", "#e8e8ea"], ["#1b1c20", "#e8e8ea"], ["#e8e8ea", "#1b1c20"], "#101114"],
  beige: ["Old office", ["#e6dfcb", "#4a4538"], ["#a9a491", "#38352b"], ["#b5533c", "#f7eedd"], "#cfc7b0"], milk: ["Milk tea", ["#f3e7d7", "#6b4a34"], ["#c9a180", "#fff6ea"], ["#6b4a34", "#f6e4cf"], "#a67c5b"], forest: ["Forest", ["#e9e4d4", "#2f4a3a"], ["#2f4a3a", "#e6dcc0"], ["#c8963e", "#22352a"], "#22352a"],
  sea: ["Sea", ["#e8f1f5", "#1f4e79"], ["#1f4e79", "#dcecf5"], ["#f2a65a", "#17375a"], "#17375a"], blossom: ["Blossom", ["#fdf1f3", "#b0506b"], ["#f3bccb", "#7d3148"], ["#7fae8b", "#fdf6f3"], "#f7d9e0"], grape: ["Grape", ["#e9e3f7", "#4b3a86"], ["#5b469f", "#efeaff"], ["#f5c04a", "#3b2d6d"], "#3b2d6d"],
  night: ["Night drive", ["#241b3a", "#7fe7ff"], ["#170f29", "#ff6fcf"], ["#ff4fa3", "#170f29"], "#0e0819"], term: ["Terminal", ["#15201a", "#5dff9b"], ["#0d1510", "#39c26f"], ["#39c26f", "#0b120d"], "#080d0a"], lava: ["Lava", ["#26211f", "#ffb38a"], ["#191514", "#ff7a45"], ["#e2461f", "#fff0e6"], "#120e0d"],
  candy: ["Candy", ["#fff4fb", "#d1479b"], ["#8fd3f4", "#20567a"], ["#ffcf56", "#8a4b00"], "#ffb3d9"], bee: ["Bumble", ["#26262a", "#ffc93c"], ["#ffc93c", "#26262a"], ["#fafafa", "#26262a"], "#1b1b1e"], sky: ["Clear sky", ["#fbfdff", "#3f7fc4"], ["#a9cdf0", "#1f4b7a"], ["#ffd86b", "#5a4300"], "#d7e8f8"], clay: ["Clay", ["#efe0d3", "#8a4a33"], ["#b7694c", "#fbeee3"], ["#3f5b57", "#f0e6da"], "#8a4a33"],
  frost: ["Frost", ["#dfe9ee", "#4b6472"], ["#9fb6c2", "#22343d"], ["#e07a5f", "#fff6f1"], "#b9ccd6"], mono: ["Paper", ["#ffffff", "#111111"], ["#ffffff", "#111111"], ["#111111", "#ffffff"], "#ffffff"],
};
export const PROFILES = [["space", "Spacebar"], ["cherry", "Cherry"], ["oem", "OEM"], ["sa", "SA"], ["mt3", "MT3"], ["kat", "KAT"], ["dsa", "DSA"], ["xda", "XDA"], ["mda", "MDA"], ["low", "Low profile"], ["pudding", "Pudding"], ["type", "Typewriter"]];
export const CASES = [["plastic", "Plastic"], ["metal", "Metal"], ["frosted", "Frosted"], ["wood", "Wood"], ["none", "No case"]];
export const LIGHTS = [["off", "Off"], ["still", "Still"], ["breathe", "Breathing"], ["wave", "Rainbow"], ["react", "Under your fingers"], ["ripple", "Ripples"]];
export const kindOf = (c: string) => (c === "Escape" || c === "Enter" || c === "NumpadEnter" ? 2 : /^(Digit|Key|Minus|Equal|Bracket|Backslash|Backquote|Semicolon|Quote|Comma|Period|Slash|Space|Numpad\d|NumpadDecimal|F[1-4]$|F9$|F1[0-2])/.test(c) ? 0 : 1);
