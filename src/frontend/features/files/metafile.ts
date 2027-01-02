import { esc } from "./tools.js";

type M = [number, number, number, number, number, number];
type Pt = [number, number];
interface Pen { k: "pen"; c: string; w: number; dash: string }
interface Brush { k: "brush"; c: string }
interface Font { k: "font"; z: number; f: string; bold: boolean; lean: boolean; turn: number; sign: boolean; line: string }
type Thing = Pen | Brush | Font | { k: "none" };
interface State { world: M; wo: Pt; we: Pt; vo: Pt; ve: Pt; map: number; pen: Pen; brush: Brush; font: Font; ink: string; back: string; opaque: boolean; align: number; rule: string; at: Pt; clip: string; cw: boolean }

const ONE: M = [1, 0, 0, 1, 0, 0], times = (a: M, b: M): M => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
const n2 = (v: number) => +v.toFixed(2), rgb = (v: number) => "#" + [v & 255, (v >> 8) & 255, (v >> 16) & 255].map((q) => q.toString(16).padStart(2, "0")).join("");
const NO_PEN: Pen = { k: "pen", c: "none", w: 0, dash: "" }, NO_BRUSH: Brush = { k: "brush", c: "none" }, PLAIN: Font = { k: "font", z: -12, f: "Arial", bold: false, lean: false, turn: 0, sign: false, line: "" };
const STOCK: Record<number, Thing> = { 0: { k: "brush", c: "#ffffff" }, 1: { k: "brush", c: "#c0c0c0" }, 2: { k: "brush", c: "#808080" }, 3: { k: "brush", c: "#404040" }, 4: { k: "brush", c: "#000000" }, 5: NO_BRUSH, 6: { k: "pen", c: "#ffffff", w: 0, dash: "" }, 7: { k: "pen", c: "#000000", w: 0, dash: "" }, 8: NO_PEN, 18: { k: "brush", c: "#ffffff" }, 19: { k: "pen", c: "#000000", w: 0, dash: "" } };
const GREEK = " !∀#∃%&∋()∗+,−./0123456789:;<=>?≅ΑΒΧΔΕΦΓΗΙϑΚΛΜΝΟΠΘΡΣΤΥςΩΞΨΖ[∴]⊥_‾αβχδεφγηιϕκλμνοπθρστυϖωξψζ{|}∼", SIGNS = "ϒ′≤⁄∞ƒ♣♦♥♠↔←↑→↓°±″≥×∝∂•÷≠≡≈…⏐⎯↵ℵℑℜ℘⊗⊕∅∩∪⊃⊇⊄⊂⊆∈∉∠∇®©™∏√⋅¬∧∨⇔⇐⇑⇒⇓◊〈®©™∑⎛⎜⎝⎡⎢⎣⎧⎨⎩⎪\u00a0〉∫⌠⎮⌡⎞⎟⎠⎤⎥⎦⎫⎬⎭";
const signs = (s: string) => [...s].map((c) => { const n = c.charCodeAt(0) & 255; return n >= 0x20 && n < 0x7f ? GREEK[n - 0x20] : n >= 0xa1 ? SIGNS[n - 0xa1] || c : c; }).join("");
const COMPLEX = /[\u0590-\u08ff\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff]/;

function base64(b: Uint8Array) { let s = ""; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode.apply(null, b.subarray(i, i + 32768) as unknown as number[]); return btoa(s); }

interface Dib { src: string; w: number; h: number }
function dib(info: Uint8Array, bits: Uint8Array, see = false): Dib | null {
  if (info.length < 12) return null; const v = new DataView(info.buffer, info.byteOffset, info.byteLength), size = v.getUint32(0, true), old = size === 12;
  const w = old ? v.getUint16(4, true) : v.getInt32(4, true), h = old ? v.getUint16(6, true) : v.getInt32(8, true), depth = v.getUint16(old ? 10 : 14, true), way = old ? 0 : v.getUint32(16, true); if (w <= 0 || !h || w > 20000 || Math.abs(h) > 20000) return null;
  if (way === 4 || way === 5) return { src: `data:image/${way === 4 ? "jpeg" : "png"};base64,${base64(bits)}`, w, h: Math.abs(h) };
  if (see && depth === 32 && w * Math.abs(h) * 4 <= bits.length) {
    const H = Math.abs(h), c = document.createElement("canvas"); c.width = w; c.height = H; const g = c.getContext("2d")!, m = g.createImageData(w, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) { const from = ((h > 0 ? H - 1 - y : y) * w + x) * 4, to = (y * w + x) * 4, a = bits[from + 3], k = a ? 255 / a : 0; m.data[to] = bits[from + 2] * k; m.data[to + 1] = bits[from + 1] * k; m.data[to + 2] = bits[from] * k; m.data[to + 3] = a; }
    g.putImageData(m, 0, 0); return { src: c.toDataURL(), w, h: H };
  }
  const f = new Uint8Array(14 + info.length + bits.length), d = new DataView(f.buffer); f[0] = 0x42; f[1] = 0x4d; d.setUint32(2, f.length, true); d.setUint32(10, 14 + info.length, true); f.set(info, 14); f.set(bits, 14 + info.length);
  return { src: "data:image/bmp;base64," + base64(f), w, h: Math.abs(h) };
}

function easel() {
  const out: string[] = [], defs: string[] = [], held: State[] = [], things: Record<number, Thing> = {}; let path = "", open = false, ids = 0;
  let s: State = { world: ONE, wo: [0, 0], we: [1, 1], vo: [0, 0], ve: [1, 1], map: 1, pen: STOCK[7] as Pen, brush: STOCK[0] as Brush, font: PLAIN, ink: "#000000", back: "#ffffff", opaque: true, align: 0, rule: "evenodd", at: [0, 0], clip: "", cw: false };
  const full = (): M => (s.map === 1 ? times(s.world, [1, 0, 0, 1, s.vo[0] - s.wo[0], s.vo[1] - s.wo[1]]) : times(s.world, [s.ve[0] / (s.we[0] || 1), 0, 0, s.ve[1] / (s.we[1] || 1), s.vo[0] - s.wo[0] * s.ve[0] / (s.we[0] || 1), s.vo[1] - s.wo[1] * s.ve[1] / (s.we[1] || 1)]));
  const p = (x: number, y: number): Pt => { const m = full(); return [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]]; }, to = (q: Pt) => p(...q).map(n2).join(" "), scale = () => { const m = full(); return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; };
  const clip = () => (s.clip ? ` clip-path="url(#${s.clip})"` : "");
  const show = (d: string, fill: boolean, line: boolean) => {
    const f = fill ? s.brush.c : "none", l = line ? s.pen.c : "none"; if (!d || (f === "none" && l === "none")) return; const w = Math.max(1, s.pen.w * scale());
    out.push(`<path d="${d}" fill="${f}" fill-rule="${s.rule}"${l === "none" ? "" : ` stroke="${l}" stroke-width="${n2(w)}" stroke-linejoin="round"${s.pen.dash ? ` stroke-dasharray="${s.pen.dash.split(" ").map((q) => n2(+q * w)).join(" ")}"` : ""}`}${clip()}/>`);
  };
  const add = (d: string, fill: boolean, line: boolean) => { if (open) path += d; else show(d, fill, line); };
  const poly = (P: Pt[], shut: boolean) => (P.length ? "M" + P.map(to).join("L") + (shut ? "Z" : "") : ""), curve = (P: Pt[], from?: Pt) => { const L = from ? [from, ...P] : P; let d = from && open ? "" : "M" + to(L[0]); for (let i = 1; i + 2 < L.length; i += 3) d += `C${to(L[i])} ${to(L[i + 1])} ${to(L[i + 2])}`; return d; };
  const round = (l: number, t: number, r: number, b: number, from?: Pt, end?: Pt, how: "arc" | "pie" | "chord" = "arc") => {
    const cx = (l + r) / 2, cy = (t + b) / 2, rx = Math.abs(r - l) / 2, ry = Math.abs(b - t) / 2, on = (a: number): Pt => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], angle = (q: Pt) => Math.atan2((q[1] - cy) / (ry || 1), (q[0] - cx) / (rx || 1));
    let a = 0, z = Math.PI * 2; if (from && end) { a = angle(from); z = angle(end); if (s.cw) { while (z <= a) z += Math.PI * 2; } else while (z >= a) z -= Math.PI * 2; }
    const N = Math.max(1, Math.ceil(Math.abs(z - a) / (Math.PI / 2))), step = (z - a) / N, k = 4 / 3 * Math.tan(step / 4); let d = "M" + to(on(a));
    for (let i = 0; i < N; i++) { const u = a + i * step, v = u + step, A = on(u), B = on(v); d += `C${to([A[0] - k * rx * Math.sin(u), A[1] + k * ry * Math.cos(u)])} ${to([B[0] + k * rx * Math.sin(v), B[1] - k * ry * Math.cos(v)])} ${to(B)}`; }
    return d + (from ? (how === "pie" ? `L${to([cx, cy])}Z` : how === "chord" ? "Z" : "") : "Z");
  };
  const box = (l: number, t: number, r: number, b: number) => poly([[l, t], [r, t], [r, b], [l, b]], true);
  const image = (m: Dib | null, x: number, y: number, w: number, h: number, sx: number, sy: number, sw: number, sh: number, blend = "") => {
    if (!m) return; const m0 = full(), T = times([w < 0 ? -1 : 1, 0, 0, h < 0 ? -1 : 1, x, y], m0); if (!sw || !sh) { sx = 0; sy = 0; sw = m.w; sh = m.h; }
    out.push(`<g transform="matrix(${T.map((v) => +v.toFixed(5)).join(" ")})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}><svg width="${Math.abs(w)}" height="${Math.abs(h)}" viewBox="${sx} ${sy} ${Math.abs(sw)} ${Math.abs(sh)}" preserveAspectRatio="none"><image href="${m.src}" width="${m.w}" height="${m.h}" preserveAspectRatio="none"/></svg></g>`);
  };
  const text = (t: string, x: number, y: number, dx: number[] | null) => {
    t = t.replace(/[\0-\x08\x0b-\x1f\ufffe\uffff]/g, ""); if (s.align & 1) [x, y] = s.at; const f = s.font, k = scale(), z = Math.max(1, (f.z < 0 ? -f.z : f.z * .87 || 12) * k), said = f.sign ? signs(t) : t, wide = dx ? dx.reduce((a, b) => a + b, 0) : 0, side = s.align & 6; if (!t.trim()) { if (s.align & 1) s.at = [x + wide, y]; return; }
    const apart = dx && dx.length === [...said].length && !COMPLEX.test(said) && !f.turn, from = apart ? x - (side === 6 ? wide / 2 : side === 2 ? wide : 0) : x, [X, Y] = p(from, y), low = (s.align & 24) === 24 ? 0 : s.align & 8 ? -.21 * z : .905 * z, a = -f.turn / 10 * Math.PI / 180, bx = X - low * Math.sin(a), by = Y + low * Math.cos(a);
    let run = 0; const xs = apart ? dx.map((w) => { const q = n2(bx + run * k); run += w; return q; }).join(" ") : n2(bx);
    out.push(`<text x="${xs}" y="${n2(by)}" font-family="${esc(f.sign ? "Cambria Math, Times New Roman" : f.f)}, Arial, sans-serif" font-size="${n2(z)}" fill="${s.ink}" xml:space="preserve"${f.bold ? ' font-weight="700"' : ""}${f.lean ? ' font-style="italic"' : ""}${f.line ? ` text-decoration="${f.line}"` : ""}${apart || !side ? "" : ` text-anchor="${side === 6 ? "middle" : "end"}"`}${f.turn ? ` transform="rotate(${-f.turn / 10} ${n2(bx)} ${n2(by)})"` : ""}${clip()}>${esc(said)}</text>`); if (s.align & 1) s.at = [x + wide, y];
  };
  const cutTo = (d: string, fresh = false) => { const id = "c" + ++ids; defs.push(`<clipPath id="${id}"${!fresh && s.clip ? ` clip-path="url(#${s.clip})"` : ""}><path d="${d}" clip-rule="evenodd"/></clipPath>`); s.clip = id; };
  return {
    get s() { return s; }, p, to, add, poly, curve, round, box, image, text, cutTo, things,
    begin() { open = true; path = ""; }, end() { open = false; }, shut() { if (open) path += "Z"; }, paint(fill: boolean, line: boolean) { show(path, fill, line); path = ""; }, cutPath(mode: number) { if (path) cutTo(path, mode === 5); path = ""; },
    move(q: Pt) { s.at = q; if (open) path += "M" + to(q); }, line(P: Pt[]) { add((open ? "" : "M" + to(s.at)) + P.map((q) => "L" + to(q)).join(""), false, true); if (P.length) s.at = P[P.length - 1]; }, bend(P: Pt[]) { add(curve(P, s.at), false, true); if (P.length) s.at = P[P.length - 1]; },
    save() { held.push({ ...s }); }, back(n: number) { for (let i = n < 0 ? -n : Math.max(1, held.length - n + 1); i > 0 && held.length; i--) s = held.pop()!; },
    pick(i: number) { const o = i & 0x80000000 ? STOCK[i & 0x7fffffff] || PLAIN : things[i]; if (!o || o.k === "none") return; if (o.k === "pen") s.pen = o; else if (o.k === "brush") s.brush = o; else s.font = o; },
    fill(l: number, t: number, r: number, b: number, c: string) { const had = s.brush; s.brush = { k: "brush", c }; show(box(l, t, r, b), true, false); s.brush = had; },
    svg(x: number, y: number, w: number, h: number) { return out.length && w > 0 && h > 0 ? `<svg xmlns="http://www.w3.org/2000/svg" width="${n2(w)}" height="${n2(h)}" viewBox="${n2(x)} ${n2(y)} ${n2(w)} ${n2(h)}" preserveAspectRatio="none"><defs>${defs.join("")}</defs>${out.join("")}</svg>` : ""; },
  };
}
const DASH: Record<number, string> = { 1: "3 1", 2: "1 1", 3: "3 1 1 1", 4: "3 1 1 1 1 1" }, penOf = (style: number, w: number, c: number): Pen => ((style & 15) === 5 ? NO_PEN : { k: "pen", c: rgb(c), w, dash: DASH[style & 15] || "" });
const BLEND: Record<number, string> = { 0x8800c6: "multiply", 0xee0086: "screen", 0x660046: "difference" };

function emf(b: Uint8Array): string {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), i32 = (o: number) => v.getInt32(o, true), u32 = (o: number) => v.getUint32(o, true), f32 = (o: number) => v.getFloat32(o, true), E = easel(), kx = i32(72) / (i32(80) * 100 || 1), ky = i32(76) / (i32(84) * 100 || 1), frame = [i32(24) * kx, i32(28) * ky, i32(32) * kx, i32(36) * ky];
  const wide = (at: number, n: number, max = 32) => { let s = ""; for (let i = 0; i < n && at + i * 2 + 1 < b.length; i++) { const c = v.getUint16(at + i * 2, true); if (!c && max === 32) break; s += String.fromCharCode(c); } return s; };
  const pts = (at: number, n: number, small: boolean): Pt[] => { const P: Pt[] = [], step = small ? 4 : 8; for (let i = 0; i < n && at + (i + 1) * step <= b.length; i++) P.push(small ? [v.getInt16(at + i * 4, true), v.getInt16(at + i * 4 + 2, true)] : [i32(at + i * 8), i32(at + i * 8 + 4)]); return P; };
  for (let o = 0; o + 8 <= b.length;) {
    const t = u32(o), size = u32(o + 4), s = E.s; if (size < 8 || o + size > b.length || t === 14) break; const small = t >= 85 && t <= 91, k = small ? t - 83 : t, part = (from: number, n: number) => b.subarray(o + u32(o + from), o + u32(o + from) + u32(o + n));
    if (k >= 2 && k <= 6 && size >= 28) { const P = pts(o + 28, u32(o + 24), small); if (P.length) { if (k === 2) E.add(E.curve(P), false, true); else if (k === 3) E.add(E.poly(P, true), true, true); else if (k === 4) E.add(E.poly(P, false), false, true); else if (k === 5) E.bend(P); else E.line(P); } }
    else if (k === 7 || k === 8) { const n = u32(o + 24); let at = o + 32 + n * 4, d = ""; for (let i = 0; i < n && o + 36 + i * 4 <= o + size; i++) { const c = u32(o + 32 + i * 4); d += E.poly(pts(at, c, small), k === 8); at += c * (small ? 4 : 8); } E.add(d, k === 8, true); }
    else if (t === 9) s.we = [i32(o + 8), i32(o + 12)]; else if (t === 10) s.wo = [i32(o + 8), i32(o + 12)]; else if (t === 11) s.ve = [i32(o + 8), i32(o + 12)]; else if (t === 12) s.vo = [i32(o + 8), i32(o + 12)];
    else if (t === 17) { s.map = i32(o + 8); const unit = ({ 2: .1, 3: .01, 4: .254, 5: .0254, 6: 25.4 / 1440 } as Record<number, number>)[s.map]; if (unit) { s.we = [1000, 1000]; s.ve = [unit * kx * 1e5, -unit * ky * 1e5]; } } else if (t === 18) s.opaque = u32(o + 8) === 2; else if (t === 19) s.rule = u32(o + 8) === 2 ? "nonzero" : "evenodd"; else if (t === 22) s.align = u32(o + 8); else if (t === 24) s.ink = rgb(u32(o + 8)); else if (t === 25) s.back = rgb(u32(o + 8)); else if (t === 57) s.cw = u32(o + 8) === 2;
    else if (t === 27) E.move([i32(o + 8), i32(o + 12)]); else if (t === 54) E.line([[i32(o + 8), i32(o + 12)]]);
    else if (t === 30) E.cutTo(E.box(i32(o + 8), i32(o + 12), i32(o + 16), i32(o + 20))); else if (t === 33) E.save(); else if (t === 34) E.back(i32(o + 8));
    else if (t === 35 || t === 36) { const m = [0, 1, 2, 3, 4, 5].map((i) => f32(o + 8 + i * 4)) as M, how = t === 35 ? 4 : u32(o + 32); s.world = how === 1 ? ONE : how === 2 ? times(m, s.world) : how === 3 ? times(s.world, m) : m; }
    else if (t === 37) E.pick(u32(o + 8)); else if (t === 40) delete E.things[u32(o + 8)];
    else if (t === 38) E.things[u32(o + 8)] = penOf(u32(o + 12), i32(o + 16), u32(o + 24)); else if (t === 95) E.things[u32(o + 8)] = u32(o + 36) === 1 ? NO_PEN : penOf(u32(o + 28), u32(o + 32), u32(o + 40));
    else if (t === 39) E.things[u32(o + 8)] = u32(o + 12) === 1 ? NO_BRUSH : { k: "brush", c: rgb(u32(o + 16)) }; else if (t === 93 || t === 94) E.things[u32(o + 8)] = { k: "brush", c: "#a0a0a0" };
    else if (t === 82) E.things[u32(o + 8)] = { k: "font", z: i32(o + 12), turn: i32(o + 20), bold: i32(o + 28) >= 600, lean: !!b[o + 32], line: [b[o + 33] ? "underline" : "", b[o + 34] ? "line-through" : ""].join(" ").trim(), sign: b[o + 35] === 2 && /^symbol/i.test(wide(o + 40, 32)), f: wide(o + 40, 32) || "Arial" };
    else if (t >= 42 && t <= 47) { const [l, u, r, d] = [8, 12, 16, 20].map((q) => i32(o + q)), from: Pt = [i32(o + 24), i32(o + 28)], end: Pt = t > 44 ? [i32(o + 32), i32(o + 36)] : [0, 0]; if (t === 42) E.add(E.round(l, u, r, d), true, true); else if (t === 43) E.add(E.box(l, u, r, d), true, true); else if (t === 44) E.add(corners(E, l, u, r, d, from[0] / 2, from[1] / 2), true, true); else E.add(E.round(l, u, r, d, from, end, t === 45 ? "arc" : t === 46 ? "chord" : "pie"), t !== 45, true); }
    else if (t === 59) E.begin(); else if (t === 60) E.end(); else if (t === 61) E.shut(); else if (t === 62) E.paint(true, false); else if (t === 63) E.paint(true, true); else if (t === 64) E.paint(false, true); else if (t === 67) E.cutPath(u32(o + 8));
    else if (t === 75) { const mode = u32(o + 12); if (!u32(o + 8)) { if (mode === 5) s.clip = ""; } else if (mode === 1 || mode === 5) { const n = u32(o + 24); let d = ""; for (let i = 0; i < n && o + 64 + i * 16 <= o + size; i++) { const [l, u, r, e] = [0, 4, 8, 12].map((q) => i32(o + 48 + i * 16 + q)); d += `M${l} ${u}H${r}V${e}H${l}Z`; } if (d) E.cutTo(d, mode === 5); } }
    else if (t === 76 || t === 77 || t === 114 || t === 116) { const [x, y, w, h] = [24, 28, 32, 36].map((q) => i32(o + q)), rop = u32(o + 40); if (u32(o + 88)) { const m = dib(part(84, 88), part(92, 96), t === 114 && b[o + 43] === 1); E.image(m, x, y, w, h, i32(o + 44), i32(o + 48), t === 76 ? w : i32(o + 100), t === 76 ? h : i32(o + 104), t === 114 || t === 116 ? "" : BLEND[rop]); } else if (t === 76) { const c = rop === 0xf00021 ? s.brush.c : rop === 0x42 ? "#000000" : rop === 0xff0062 ? "#ffffff" : "none"; if (c !== "none") E.fill(x, y, x + w, y + h, c); } }
    else if (t === 80 || t === 81) { const [x, y, sx, sy, sw, sh] = [24, 28, 32, 36, 40, 44].map((q) => i32(o + q)); if (u32(o + 52) && u32(o + 60)) { const m = dib(part(48, 52), part(56, 60)); E.image(m, x, y, t === 80 ? sw : i32(o + 72), t === 80 ? sh : i32(o + 76), sx, m ? Math.max(0, m.h - sy - Math.abs(sh)) : 0, sw, sh, t === 81 ? BLEND[u32(o + 68)] : ""); } }
    else if ((t === 83 || t === 84) && size >= 76) { const n = u32(o + 44), how = u32(o + 52), at = o + u32(o + 48), dx = u32(o + 72); if (how & 2) E.fill(i32(o + 56), i32(o + 60), i32(o + 64), i32(o + 68), s.back); if (!(how & 16) && at + n <= b.length) E.text(t === 84 ? wide(at, n, 0) : new TextDecoder("windows-1252").decode(b.subarray(at, at + n)), i32(o + 36), i32(o + 40), dx && dx + n * 4 <= size ? Array.from({ length: n }, (_, i) => i32(o + dx + i * 4)) : null); }
    else if (t === 108) { const n = u32(o + 16), how = u32(o + 20), at = o + 36 + (how & 0x100 ? 0 : 16); if (!(how & 16)) E.text(how & 0x200 ? new TextDecoder("windows-1252").decode(b.subarray(at, at + n)) : wide(at, n, 0), i32(o + 8), i32(o + 12), null); }
    o += size;
  }
  return E.svg(frame[0], frame[1], frame[2] - frame[0], frame[3] - frame[1]);
}
const corners = (E: ReturnType<typeof easel>, l: number, t: number, r: number, b: number, rx: number, ry: number) => { const q = .5523, c = (P: Pt[]) => "C" + P.map(E.to).join(" "); return `M${E.to([l + rx, t])}L${E.to([r - rx, t])}${c([[r - rx + rx * q, t], [r, t + ry - ry * q], [r, t + ry]])}L${E.to([r, b - ry])}${c([[r, b - ry + ry * q], [r - rx + rx * q, b], [r - rx, b]])}L${E.to([l + rx, b])}${c([[l + rx - rx * q, b], [l, b - ry + ry * q], [l, b - ry]])}L${E.to([l, t + ry])}${c([[l, t + ry - ry * q], [l + rx - rx * q, t], [l + rx, t]])}Z`; };

function wmf(b: Uint8Array): string {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), E = easel(), lead = v.getUint32(0, true) === 0x9ac6cdd7, ansi = new TextDecoder("windows-1252"); let o = lead ? 22 : 0, size: Pt | null = null; o += v.getUint16(o + 2, true) * 2;
  const room = (we: Pt) => { E.s.we = we; if (!size) { size = [Math.abs(we[0]) || 1, Math.abs(we[1]) || 1]; E.s.ve = [size[0], size[1]]; E.s.map = 8; } }; if (lead) { const [l, t, r, d] = [6, 8, 10, 12].map((q) => v.getInt16(q, true)); E.s.wo = [l, t]; E.s.we = [r - l || 1, d - t || 1]; E.s.ve = [Math.abs(r - l) || 1, Math.abs(d - t) || 1]; E.s.map = 8; }
  const made = (x: Thing) => { let i = 0; while (E.things[i]) i++; E.things[i] = x; };
  for (; o + 6 <= b.length;) {
    const n = v.getUint32(o, true) * 2, t = v.getUint16(o + 4, true), s = E.s, a = (i: number) => v.getInt16(o + 6 + i * 2, true); if (n < 6 || o + n > b.length || !t) break; const pts = (at: number, c: number): Pt[] => Array.from({ length: Math.max(0, Math.min(c, (n - 6 - at * 2) >> 2)) }, (_, i) => [a(at + i * 2), a(at + i * 2 + 1)]);
    if (t === 0x20b) s.wo = [a(1), a(0)]; else if (t === 0x20c) room([a(1), a(0)]); else if (t === 0x102) s.opaque = a(0) === 2; else if (t === 0x106) s.rule = a(0) === 2 ? "nonzero" : "evenodd"; else if (t === 0x12e) s.align = v.getUint16(o + 6, true); else if (t === 0x209) s.ink = rgb(v.getUint32(o + 6, true)); else if (t === 0x201) s.back = rgb(v.getUint32(o + 6, true));
    else if (t === 0x214) E.move([a(1), a(0)]); else if (t === 0x213) E.line([[a(1), a(0)]]); else if (t === 0x324) E.add(E.poly(pts(1, a(0)), true), true, true); else if (t === 0x325) E.add(E.poly(pts(1, a(0)), false), false, true);
    else if (t === 0x538) { const c = a(0); let at = 1 + c, d = ""; for (let i = 0; i < c; i++) { d += E.poly(pts(at, a(1 + i)), true); at += a(1 + i) * 2; } E.add(d, true, true); }
    else if (t === 0x418) E.add(E.round(a(3), a(2), a(1), a(0)), true, true); else if (t === 0x41b) E.add(E.box(a(3), a(2), a(1), a(0)), true, true); else if (t === 0x61c) E.add(corners(E, a(5), a(4), a(3), a(2), a(1) / 2, a(0) / 2), true, true);
    else if (t === 0x817 || t === 0x81a || t === 0x830) E.add(E.round(a(7), a(6), a(5), a(4), [a(3), a(2)], [a(1), a(0)], t === 0x817 ? "arc" : t === 0x81a ? "pie" : "chord"), t !== 0x817, true);
    else if (t === 0x2fa) made(penOf(a(0), a(1), v.getUint32(o + 12, true))); else if (t === 0x2fc) made(a(0) === 1 ? NO_BRUSH : { k: "brush", c: rgb(v.getUint32(o + 8, true)) }); else if (t === 0x142 || t === 0x1f9) made({ k: "brush", c: "#a0a0a0" }); else if (t === 0xf7 || t === 0x6ff) made({ k: "none" });
    else if (t === 0x2fb) { const f = ansi.decode(b.subarray(o + 24, Math.min(o + n, o + 56))).split("\0")[0]; made({ k: "font", z: a(0), turn: a(2), bold: a(4) >= 600, lean: !!b[o + 16], line: [b[o + 17] ? "underline" : "", b[o + 18] ? "line-through" : ""].join(" ").trim(), sign: b[o + 19] === 2 && /^symbol/i.test(f), f: f || "Arial" }); }
    else if (t === 0x12d) E.pick(v.getUint16(o + 6, true)); else if (t === 0x1f0) delete E.things[v.getUint16(o + 6, true)]; else if (t === 0x1e) E.save(); else if (t === 0x127) E.back(a(0)); else if (t === 0x416) E.cutTo(E.box(a(3), a(2), a(1), a(0)));
    else if (t === 0x521) { const c = a(0), at = 1 + ((c + 1) >> 1); E.text(ansi.decode(b.subarray(o + 8, o + 8 + c)), a(at + 1), a(at), null); }
    else if (t === 0xa32) { const c = a(2), how = a(3), at = how & 6 ? 8 : 4, from = o + 6 + at * 2, dx = at + ((c + 1) >> 1); if (how & 2) E.fill(a(4), a(5), a(6), a(7), s.back); E.text(ansi.decode(b.subarray(from, from + c)), a(1), a(0), 6 + (dx + c) * 2 <= n && c ? Array.from({ length: c }, (_, i) => a(dx + i)) : null); }
    else if (t === 0xf43 || t === 0xb41 || t === 0x940) { const rop = v.getUint32(o + 6, true), at = t === 0xf43 ? 3 : 2, blt = t === 0x940, L = blt ? { sh: a(4), sw: a(5), sy: a(2), sx: a(3), dh: a(4), dw: a(5), dy: a(6), dx: a(7) } : { sh: a(at), sw: a(at + 1), sy: a(at + 2), sx: a(at + 3), dh: a(at + 4), dw: a(at + 5), dy: a(at + 6), dx: a(at + 7) }, head = o + 6 + (blt ? 8 : at + 8) * 2; if (head + 40 < o + n) { const hs = v.getUint32(head, true), depth = v.getUint16(head + (hs === 12 ? 10 : 14), true), used = hs === 12 ? 0 : v.getUint32(head + 32, true), long = hs + (depth <= 8 ? (used || 1 << depth) * (hs === 12 ? 3 : 4) : hs === 40 && v.getUint32(head + 16, true) === 3 ? 12 : 0), m = dib(b.subarray(head, head + long), b.subarray(head + long, o + n)); E.image(m, L.dx, L.dy, L.dw, L.dh, L.sx, m ? Math.max(0, m.h - L.sy - Math.abs(L.sh)) : 0, L.sw, L.sh, BLEND[rop]); } }
    o += n;
  }
  const [w, h] = size || E.s.ve; return E.svg(0, 0, w, h);
}

export function metafile(b: Uint8Array): string {
  try { return b.length < 24 ? "" : b.length > 88 && b[40] === 0x20 && b[41] === 0x45 && b[42] === 0x4d && b[43] === 0x46 ? emf(b) : wmf(b); } catch (e) { console.warn(e); return ""; }
}
