/* A film written straight into an .mp4: pictures as H.264 and sound as AAC from the browser's own encoders (WebCodecs), put in one file here. Faster than playing it once
   and never drops a picture. song(buffer) -> the sound alone, an .m4a, or null. film({ w, h, fps, secs, frame(i) -> canvas, sound, step, signal }) -> Blob, or null where the browser can't. */
import { aac, wait } from "./parts.js";

export interface TrackThing {
  id: number;
  scale: number;
  len: number;
  sizes: number[];
  at: number[];
  per: number[];
  entry: Uint8Array<ArrayBuffer>;
  video?: boolean;
  w?: number;
  h?: number;
  keys?: number[];
}

export interface Mp4FilmOptions {
  w: number;
  h: number;
  fps: number;
  secs: number | undefined;
  frame: (i: number) => HTMLCanvasElement;
  sound: any;
  step: (a0: number, a1?: boolean) => any;
  signal: { aborted: unknown };
}


/** What a part of the file is made of. */
type Bytes = number[] | Uint8Array<ArrayBuffer>;
const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], u16 = (n: number) => [(n >> 8) & 255, n & 255], str = (s: string) => [...s].map((c) => c.charCodeAt(0)), zero = (n: number) => new Array(n).fill(0);
function box(name: string, ...parts: Bytes[]) { let n = 8; const L = parts.map((p) => (p instanceof Uint8Array ? p : Uint8Array.from(p))); L.forEach((p) => (n += p.length)); const o = new Uint8Array(n); o.set(u32(n)); o.set(str(name), 4); let at = 8; L.forEach((p) => { o.set(p, at); at += p.length; }); return o; }
const full = (name: string, flags: number, ...p: Bytes[]) => box(name, [0, ...u32(flags).slice(1)], ...p), list = (L: number[], f: ((x: number) => number[]) & { n: number; }) => { const o = new Uint8Array(L.length * f.n); L.forEach((x, i) => o.set(f(x), i * f.n)); return o; }, four = Object.assign((x: number) => u32(x), { n: 4 });
const MATRIX = [0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000].flatMap(u32);
/* t: { id, scale, len: one sample in ticks, sizes, at: where each chunk of samples is, per: samples in each chunk, keys, entry, video, w, h } */
function track(t: TrackThing) {
  const all = t.sizes.length * t.len, ms = Math.round((all / t.scale) * 1000), runs: number[][] = []; t.per.forEach((n, i) => { if (!i || t.per[i - 1] !== n) runs.push([i + 1, n]); });
  const stbl = box("stbl", full("stsd", 0, u32(1), t.entry), full("stts", 0, u32(1), u32(t.sizes.length), u32(t.len)), full("stsc", 0, u32(runs.length), runs.flatMap(([a, n]) => [...u32(a), ...u32(n), ...u32(1)])), full("stsz", 0, u32(0), u32(t.sizes.length), list(t.sizes, four)), full("stco", 0, u32(t.at.length), list(t.at, four)), ...(t.video ? [full("stss", 0, u32(t.keys!.length), list(t.keys!, four))] : []));
  return box("trak", full("tkhd", 3, zero(8), u32(t.id), zero(4), u32(ms), zero(8), u16(0), u16(0), u16(t.video ? 0 : 0x100), zero(2), MATRIX, u32((t.w || 0) * 65536), u32((t.h || 0) * 65536)),
    box("mdia", full("mdhd", 0, zero(8), u32(t.scale), u32(all), u16(0x55c4), zero(2)), full("hdlr", 0, zero(4), str(t.video ? "vide" : "soun"), zero(12), str(t.video ? "Video" : "Sound"), [0]), box("minf", t.video ? full("vmhd", 1, zero(8)) : full("smhd", 0, zero(4)), box("dinf", full("dref", 0, u32(1), full("url ", 1))), stbl)));
}
const esds = (c: Uint8Array<ArrayBuffer>) => full("esds", 0, [3, 23 + c.length, 0, 0, 0, 4, 15 + c.length, 0x40, 0x15, 0, 0, 0, ...u32(96000), ...u32(96000), 5, c.length, ...c, 6, 1, 2]);

const bytes = (d: any) => new Uint8Array(d.buffer ? d.buffer.slice(d.byteOffset, d.byteOffset + d.byteLength) : d.slice(0));
async function voice(buf: AudioBuffer) { const S: Uint8Array<any>[] = []; let conf: Uint8Array<ArrayBuffer> | null = null; try { const ok = await aac(buf, (c: any, m: any) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); S.push(b); if (m && m.decoderConfig && m.decoderConfig.description) conf = bytes(m.decoderConfig.description); }); return ok && conf && S.length ? { S, conf } : null; } catch (e) { return null; } }
const heard = (id: number, S: Uint8Array<any>[], conf: Uint8Array<ArrayBuffer> | null, at: number[], per: number[]) => track({ id, scale: 48000, len: 1024, sizes: S.map((x) => x.length), at, per, entry: box("mp4a", zero(6), u16(1), zero(8), u16(1), u16(16), zero(4), u32(48000 * 65536), esds(conf!)) });
const head = (ms: number, next: number) => full("mvhd", 0, zero(8), u32(1000), u32(ms), u32(0x10000), u16(0x100), zero(10), MATRIX, zero(24), u32(next));
export async function song(buf: AudioBuffer) {
  const v = await voice(buf); if (!v) return null; const S = v.S, at: number[] = [], per: number[] = []; let pos = 0; for (let i = 0; i < S.length; i += 47) { at.push(pos); const p = S.slice(i, i + 47); per.push(p.length); p.forEach((x) => (pos += x.length)); }
  const ftyp = box("ftyp", str("M4A "), u32(512), str("M4A isommp42")), moov = (off: number) => box("moov", head(Math.round((S.length * 1024) / 48), 2), heard(1, S, v.conf, at.map((x) => x + off), per)), off = ftyp.length + moov(0).length + 8; return new Blob([ftyp, moov(off), Uint8Array.from([...u32(pos + 8), ...str("mdat")]), ...S], { type: "audio/mp4" });
}

export async function film(o: Mp4FilmOptions) {
  if (!window.VideoEncoder) return null; const W = o.w, H = o.h, cfg = (codec: string) => ({ codec, width: W, height: H, bitrate: Math.round(W * H * 1.2), framerate: o.fps, avc: { format: "avc" }, latencyMode: "quality" }); let use: any = null;
  for (const c of ["avc1.640028", "avc1.4d0028", "avc1.42e028"]) if (await VideoEncoder.isConfigSupported(cfg(c) as VideoEncoderConfig).then((r) => r.supported, () => false)) { use = cfg(c); break; } if (!use) return null;
  const V: { b: Uint8Array<ArrayBuffer>; key: boolean }[] = []; let avc: Uint8Array<any> = null!, S: Uint8Array<any>[] = [], conf = null, bad = null; if (o.sound) { const v = await voice(o.sound); if (!v) return null; S = v.S; conf = v.conf; }
  const e = new VideoEncoder({ output: (c, m) => { const b = new Uint8Array(c.byteLength); c.copyTo(b); V.push({ b, key: c.type === "key" }); if (m && m.decoderConfig && m.decoderConfig.description) avc = bytes(m.decoderConfig.description); }, error: (x) => { bad = x; } }); e.configure(use);
  const n = Math.ceil(o.secs! * o.fps); for (let i = 0; i < n && !bad; i++) { if (o.signal && o.signal.aborted) { e.close(); throw new DOMException("", "AbortError"); } const f = new VideoFrame(o.frame(i), { timestamp: Math.round((i * 1e6) / o.fps), duration: Math.round(1e6 / o.fps) }); e.encode(f, { keyFrame: i % (o.fps * 2) === 0 }); f.close(); if (o.step && i % 6 === 0) o.step(i / n); while (e.encodeQueueSize > 8 && !bad) await wait(4); if (i % 12 === 0) await wait(0); }
  if (!bad) await e.flush().catch((x) => { bad = x; }); if (e.state !== "closed") e.close(); if (bad || !avc || !V.length) return null;
  /* half a second of pictures, then its sound, and so on */
  const TICK = 1000 * o.fps, half = Math.max(1, Math.round(o.fps / 2)), data: Uint8Array<ArrayBuffer>[] = [], va: number[] = [], vp: number[] = [], sa: number[] = [], sp: number[] = []; let pos = 0, s = 0; const put = (b: Uint8Array<ArrayBuffer>) => { data.push(b); pos += b.length; };
  for (let i = 0; i < V.length; i += half) { va.push(pos); const part = V.slice(i, i + half); vp.push(part.length); part.forEach((x) => put(x.b)); const till = Math.min(S.length, i + half >= V.length ? S.length : Math.round((((i + half) / o.fps) * 48000) / 1024)); if (till > s) { sa.push(pos); sp.push(till - s); for (; s < till; s++) put(S[s]); } }
  const ftyp = box("ftyp", str("isom"), u32(512), str("isomiso2avc1mp41")), ms = Math.round((V.length / o.fps) * 1000);
  const moov = (off: number) => box("moov", head(ms, 3),
    track({ id: 1, video: true, w: W, h: H, scale: TICK, len: 1000, sizes: V.map((x) => x.b.length), at: va.map((x) => x + off), per: vp, keys: V.map((x, i) => (x.key ? i + 1 : 0)).filter(Boolean), entry: box("avc1", zero(6), u16(1), zero(16), u16(W), u16(H), u32(0x480000), u32(0x480000), zero(4), u16(1), zero(32), u16(24), [255, 255], box("avcC", avc)) }),
    ...(S.length ? [heard(2, S, conf, sa.map((x) => x + off), sp)] : []));
  const off = ftyp.length + moov(0).length + 8; return new Blob([ftyp, moov(off), Uint8Array.from([...u32(pos + 8), ...str("mdat")]), ...data], { type: "video/mp4" });
}
