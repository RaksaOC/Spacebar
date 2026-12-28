/* Turn into: a note becomes slides, a lesson, a podcast with two hosts, a poster or a short video. Slides and lessons are made by the parts of the app that make them;
   the other three are here. What was made stays until the note changes, so closing the window loses nothing.
   open({ id, title, html, toast, guest, slides(), lesson(), add(file), canvas(doc, title), save(blob, name) }) */

import type { CanvasDoc } from "@/models/canvas.ts";
export interface ActState {
  again: () => void;
  retry: () => void;
  play: () => void;
  b10: () => void;
  f10: () => void;
  row: (i: any) => void;
  speed: (b: HTMLElement) => void;
  save: () => Promise<any>;
  add: () => Promise<void>;
}

import { LOOKS, ask, el, esc, face, gone, helmet, hush, ic, player, read, sized, soundFile, speak, style, wait } from "./parts.js";

export interface OpenKeys {
  play: () => void;
  again: () => void;
  retry: () => void;
  save: () => Promise<any>;
  add: () => Promise<void>;
}


const KEPT = new Map(), KINDS = [["slides", "Slides"], ["lesson", "Lesson"], ["podcast", "Podcast"], ["poster", "Poster"], ["video", "Video"]];
const time = (s: number | undefined) => { s = Math.max(0, Math.floor(s!)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }, plain = (s: number | undefined) => String(s || "").replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 80) || "Untitled";
const seg = (k: string, L: string[][], on: string) => `<div class="seg" role="radiogroup" data-seg="${k}">${L.map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === on}">${t}</button>`).join("")}</div>`;
let now: HTMLDialogElement = null!;

export async function open(o: any) {
  if (now) return; await style();
  const d = el("dialog", "dlg tn"), old = KEPT.get(o.id), K = old && old.h === o.html ? old : { h: o.html }; KEPT.set(o.id, K); now = d; let job: AbortController = null!, end: (() => void) = null!, dead = false, keys: OpenKeys | ActState = null!;
  d.innerHTML = `<div class="dlg-h"><button type="button" class="ib" data-a="home" aria-label="Back" hidden>${ic("left")}</button><h3></h3><button type="button" class="ib" data-a="x" aria-label="Close">${ic("x")}</button></div><div class="dlg-b"></div>`;
  const body = d.querySelector(".dlg-b"), H = d.querySelector("h3"), leave = () => { if (job) job.abort(); job = null!; if (end) end(); end = null!; };
  const page = (t: string, html: string) => { leave(); keys = body.onclick = null!; H.textContent = t; d.querySelector('[data-a="home"]').hidden = t === "Turn into"; body.innerHTML = html; body.scrollTop = 0; };
  const pick = (k: string, fn: (v: any) => void) => body.querySelectorAll(`[data-seg="${k}"]`).forEach((g) => g.addEventListener("click", (e) => { const b = (e.target as HTMLElement).closest("[data-v]"); if (!b) return; g.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-checked", x === b)); fn(b.dataset.v); }));
  function home() { page("Turn into", `<div class="tn-pick">${KINDS.map(([k, n]) => `<button type="button" class="keycap" data-k="${k}">${ic(k)}${n}</button>`).join("")}</div>`); body.querySelector("button").focus(); }
  const HOST: any = { podcast: () => (K.podcast ? podcast() : setup("podcast")), poster: () => poster(), video: () => (K.video ? video() : setup("video")) };

  /* the astronaut works on it; run(signal, say, step) */
  async function work(name: string, run: (sig: { aborted: unknown; }, say: (a0: string) => void, step: (a0: number, a1?: boolean) => any) => Promise<void>, then: () => void) {
    page(name, `<div class="tn-wait"><div class="tb-who">${helmet("think")}</div><p role="status"></p><u><i></i></u></div>`); const c = (job = new AbortController()), p = body.querySelector("p"), bar = body.querySelector("u i"), stop = (e: BeforeUnloadEvent) => e.preventDefault(); addEventListener("beforeunload", stop);
    try { await run(c.signal, (t) => { p.textContent = t; }, (v, slow) => { bar.style.transition = slow ? "width 28s cubic-bezier(.1,.7,.4,1)" : ""; bar.offsetWidth; bar.style.width = Math.round(v * 100) + "%"; }); if (c.signal.aborted || dead) return; job = null!; then(); }
    catch (e) { if (gone(e) || c.signal.aborted || dead) return; job = null!; body.innerHTML = `<div class="tn-wait"><div class="tb-who">${helmet("lost")}</div><p>${esc((e as Error).message || "That didn\u2019t work.")}</p><button type="button" class="btn primary">Try again</button></div>`; body.querySelector(".btn").onclick = () => work(name, run, then); }
    finally { removeEventListener("beforeunload", stop); }
  }
  const words = (k: string, long: boolean, sig: { aborted: unknown }) => ask({ do: k, title: o.title, html: o.html, long }, sig);
  function setup(k: string) {
    let long = "0", shape = "wide"; page(k === "podcast" ? "Podcast" : "Video", `<div class="tn-set">${k === "video" ? seg("shape", [["wide", "Wide"], ["tall", "Tall"]], shape) : ""}${seg("long", k === "podcast" ? [["0", "2 minutes"], ["1", "5 minutes"]] : [["0", "40 seconds"], ["1", "80 seconds"]], long)}<button type="button" class="btn primary">Make it</button></div>`);
    pick("long", (v) => { long = v; }); pick("shape", (v) => { shape = v; }); body.querySelector(".btn").onclick = () => (k === "podcast" ? makePodcast(long === "1") : makeVideo(long === "1", shape === "tall"));
  }
  /* a voice that can't be made is no reason to lose the words: the device reads them, or the film goes without */
  async function voices(cast: string, lines: { w: string; t: string }[], sig: { aborted: unknown }, step: (v: number) => any) { try { return await read(cast, lines, sig, step); } catch (e) { if (gone(e)) throw e; o.toast(cast === "hosts" ? "The voices are busy, so your device reads it for now." : "The voices are busy, so this one is silent for now."); return null; } }

  /* ---------- the podcast ---------- */
  const makePodcast = (long: boolean) => work("Podcast", async (sig, say, step) => { let P = K.script && K.script.long === long ? K.script : null; if (!P) { say("Writing the script"); step(0.28, true); P = K.script = Object.assign(await words("podcast", long, sig), { long }); } step(0.32); say("Recording the voices"); const snd = await voices("hosts", P.lines, sig, (v) => step(0.3 + v * 0.7)); if (!sig.aborted) K.podcast = { P, snd, long }; }, () => podcast());
  function podcast() {
    const { P, snd, long } = K.podcast; page(P.title || "Podcast", `<div class="pc-top"><div class="tb-who">${helmet("curious")}</div><div class="tb-who">${helmet("curious", { visor: "#ff8f5a", side: "#c2410c" })}</div></div><div class="pc-tx">${P.lines.map((l: { w: unknown; t: string }, i: any) => `<button type="button" data-i="${i}" data-w="${l.w}">${esc(l.t)}</button>`).join("")}</div>${snd ? `<div class="pc-bar"><span>0:00</span><input type="range" min="0" max="${snd.end.toFixed(2)}" step="0.1" value="0" aria-label="Where it is"><span>${time(snd.end)}</span></div>` : ""}<div class="tn-f"><button type="button" class="pc-play keycap" data-a="play" aria-label="Play"></button>${snd ? `<button type="button" class="ib" data-a="b10" aria-label="Back 10 seconds" data-tip="Back 10 seconds">${ic("back")}</button><button type="button" class="ib" data-a="f10" aria-label="On 10 seconds" data-tip="On 10 seconds">${ic("fwd")}</button><button type="button" class="btn pc-sp" data-a="speed" aria-label="Speed">1\u00d7</button>` : ""}<span class="sp"></span><button type="button" class="ib" data-a="again" aria-label="Make another" data-tip="Make another">${ic("redo")}</button>${snd ? `<button type="button" class="btn" data-a="add">${ic("note")}Add to note</button><button type="button" class="btn primary" data-a="save">${ic("down")}Download</button>` : `<button type="button" class="btn" data-a="retry">Try the voices again</button>`}</div>`);
    const who = body.querySelectorAll(".pc-top .tb-who"), rows = [...body.querySelectorAll(".pc-tx button")], play = body.querySelector(".pc-play"), bar = body.querySelector<HTMLInputElement>(".pc-bar input"), clock = body.querySelector(".pc-bar span"); let at = -1, raf = 0, on = false, speed = 1, file: File = null!;
    const turn = (i: number) => { if (i === at) return; at = i; rows.forEach((r, k) => r.classList.toggle("on", k === i)); const r = rows[i]; if (r) { const b = r.parentNode as HTMLElement; b.scrollTo({ top: r.offsetTop - b.offsetTop - b.clientHeight / 2 + r.clientHeight / 2, behavior: "smooth" }); } who.forEach((w, k) => { const me = r && r.dataset.w === (k ? "b" : "a"); w.classList.toggle("on", !!me); face(w, me && on ? "happy" : "curious"); if (!me) w.style.setProperty("--lv", 0); }); };
    const btn = () => { play.innerHTML = ic(on ? "pause" : "play"); play.setAttribute("aria-label", on ? "Pause" : "Play"); if (!on) who.forEach((w) => { face(w, "curious"); w.style.setProperty("--lv", 0); }); }; btn();
    const save = async () => { if (!file) { play.closest(".tn-f")!.querySelectorAll<HTMLInputElement>("[data-a=add],[data-a=save]").forEach((b) => { b.disabled = true; }); file = await soundFile(snd.buf, plain(P.title)); body.querySelectorAll<HTMLInputElement>("[data-a=add],[data-a=save]").forEach((b) => { b.disabled = false; }); } return file; };
    const act: any = { again: () => { K.podcast = K.script = null; setup("podcast"); }, retry: () => { K.podcast = null; makePodcast(long); } } as ActState;
    if (snd) {
      const a = new Audio(), D = snd.buf.getChannelData(0), R = snd.buf.sampleRate; let url = ""; import("/features/files/media-tools.js").then((m) => { if ((end as any)) { url = URL.createObjectURL(new Blob([m.wav(snd.buf)], { type: "audio/wav" })); a.src = url; a.preservesPitch = true; } });
      const show = () => { const t = a.currentTime; let i = 0; while (i + 1 < snd.at.length && snd.at[i + 1] - 0.12 <= t) i++; turn(i); bar.value = t as unknown as string; clock.textContent = time(t); if (on) { let p = 0; for (let k = Math.floor(t * R), z = Math.min(D.length, k + 700); k < z; k += 7) p = Math.max(p, Math.abs(D[k])); const w = who[P.lines[i].w === "b" ? 1 : 0]; w.style.setProperty("--lv", p.toFixed(2)); } };
      const loop = () => { show(); if (on) raf = requestAnimationFrame(loop); }, go = (t: number) => { a.currentTime = Math.max(0, Math.min(snd.end - 0.05, t)); show(); };
      a.onplay = () => { on = true; btn(); at = -1; loop(); }; a.onpause = a.onended = () => { on = false; cancelAnimationFrame(raf); btn(); }; act.play = () => { if (on) a.pause(); else { a.playbackRate = speed; a.play().catch(() => {}); } }; act.b10 = () => go(a.currentTime - 10); act.f10 = () => go(a.currentTime + 10); act.row = (i: any) => { go(snd.at[i] + 0.01); if (!on) act.play(); };
      act.speed = (b: HTMLElement) => { speed = ({ 1: 1.25, 1.25: 1.5, 1.5: 1.75, 1.75: 0.85, 0.85: 1 } as Record<string, number>)[speed]; a.playbackRate = speed; b.textContent = speed + "\u00d7"; }; bar.addEventListener("input", () => go(+bar.value)); act.save = () => save().then((f) => o.save(f, f.name)); act.add = () => save().then((f) => { if (dead) return; d.close(); o.add(f); });
      end = () => { on = false; a.pause(); cancelAnimationFrame(raf); if (url) URL.revokeObjectURL(url); a.removeAttribute("src"); };
    } else {
      let run = 0; const from = async (i: number) => { const me = ++run; hush(); on = true; btn(); for (; i < P.lines.length && me === run; i++) { at = -1; turn(i); const w = who[P.lines[i].w === "b" ? 1 : 0], tm = setInterval(() => w.style.setProperty("--lv", (Math.random() * 0.5).toFixed(2)), 110); const ok = await speak(P.lines[i].t, P.lines[i].w); clearInterval(tm); if (!ok) { o.toast("Your device has no voice for this language."); break; } } if (me === run) { on = false; btn(); } }; act.play = () => { if (on) { run++; hush(); on = false; btn(); } else from(Math.max(0, at)); }; act.row = (i: number) => from(i); end = () => { run++; hush(); };
    }
    turn(0); keys = act; body.onclick = (e) => { const r = (e.target as HTMLElement).closest("[data-i]"), b = (e.target as HTMLElement).closest("[data-a]"); if (r) act.row(+r.dataset.i!); else if (b && act[b.dataset.a!]) (act as Record<string, any>)[b.dataset.a!](b); }; play.focus();
  }

  /* ---------- looks: round samples of their colours ---------- */
  const looks = (on: string) => `<div class="tn-looks" role="radiogroup" aria-label="Look">${Object.keys(LOOKS).map((k) => `<button type="button" role="radio" data-look="${k}" aria-checked="${k === on}" aria-label="${(LOOKS as Record<string, any>)[k].n}" data-tip="${(LOOKS as Record<string, any>)[k].n}" style="--a:${(LOOKS as Record<string, any>)[k].bg};--b:${(LOOKS as Record<string, any>)[k].acc}"></button>`).join("")}</div>`;
  const look = (e: PointerEvent, fn: (k: any) => void) => { const b = (e.target as HTMLElement).closest("[data-look]"); if (!b) return false; body.querySelectorAll("[data-look]").forEach((x) => x.setAttribute("aria-checked", x === b)); fn(b.dataset.look); return true; };

  /* ---------- the poster ---------- */
  async function poster(fresh?: boolean) {
    if (fresh || !K.poster) return work("Poster", async (sig, say, step) => { say("Choosing the words"); step(0.9, true); const j = await words("poster", false, sig); step(1); if (!sig.aborted) K.poster = { j, look: (K.poster && K.poster.look) || "night" }; }, () => poster());
    const X = K.poster, m = await import("./poster.js"); if (dead) return; page("Poster", `<div class="tn-show"></div><div class="tn-f">${looks(X.look)}<span class="sp"></span><button type="button" class="ib" data-a="again" aria-label="Make another" data-tip="Make another">${ic("redo")}</button><button type="button" class="btn" data-a="edit">${ic("draw")}Edit</button><button type="button" class="btn" data-a="add">${ic("note")}Add to note</button><button type="button" class="btn" data-a="pdf">PDF</button><button type="button" class="btn primary" data-a="save">${ic("down")}Picture</button></div>`);
    let doc: CanvasDoc = null!, turn = 0; const box = body.querySelector(".tn-show"), show = async () => { const me = ++turn, D: CanvasDoc = ((await m.lay(X.j, X.look)) as CanvasDoc), c = await m.draw(D, 1240); if (dead || me !== turn || !box.isConnected) return; doc = D; c.setAttribute("role", "img"); c.setAttribute("aria-label", X.j.title); box.replaceChildren(c); }; const name = plain(X.j.title);
    const blob = async (w: number) => { const c = await m.draw(doc, w); return new Promise((ok) => c.toBlob(ok, "image/png")); };
    body.onclick = async (e) => {
      if (look(e, (k: string) => { X.look = k; show(); })) return; const b = (e.target as HTMLElement).closest("[data-a]"); if (!b || (!doc && b.dataset.a !== "again")) return; const a = b.dataset.a;
      if (a === "again") poster(true); else if (a === "save") o.save(await blob(2480), name + ".png"); else if (a === "edit") { d.close(); o.canvas(doc, X.j.title); } else if (a === "add") { const f = new File([((await blob(1600)) as BlobPart)], name + ".png", { type: "image/png" }); if (!dead) { d.close(); o.add(f); } }
      else if (a === "pdf") { const c = await m.draw(doc, 2480); o.save(await HubPdf.fromSheets([{ canvas: c }], { title: X.j.title, pw: 595 }), name + ".pdf"); }
    }; show().catch(() => { if (!dead) o.toast("The poster couldn\u2019t be drawn."); });
  }

  /* ---------- the video ---------- */
  const makeVideo = (long: boolean, tall: boolean) => work("Video", async (sig, say, step) => { let j = K.scenes && K.scenes.long === long ? K.scenes : null; if (!j) { say("Writing the scenes"); step(0.28, true); j = K.scenes = Object.assign(await words("video", long, sig), { long }); } step(0.32); say("Recording the voice"); const snd = await voices("teller", j.scenes.map((s: { say: any }) => ({ w: "a", t: s.say })), sig, (v) => step(0.3 + v * 0.6)); if (!sig.aborted) K.video = { j, snd, long, tall, look: (K.video && K.video.look) || "night" }; }, () => video());
  async function video() {
    const X = K.video, m = await import("./film.js"); let V = await m.film(X.j, X.look, X.tall, X.snd); if (dead) return;
    page(X.j.title || "Video", `<div class="tn-show"></div><div class="pc-bar"><span>0:00</span><input type="range" min="0" max="${V.secs!.toFixed(2)}" step="0.05" value="0" aria-label="Where it is"><span>${time(V.secs)}</span></div><div class="tn-f"><button type="button" class="pc-play keycap" data-a="play" aria-label="Play"></button>${looks(X.look)}<span class="sp"></span>${X.snd ? "" : `<button type="button" class="btn" data-a="retry">Try the voice again</button>`}<button type="button" class="ib" data-a="again" aria-label="Make another" data-tip="Make another">${ic("redo")}</button><button type="button" class="btn" data-a="add">${ic("note")}Add to note</button><button type="button" class="btn primary" data-a="save">${ic("down")}Download</button></div>`);
    const box = body.querySelector(".tn-show"), bar = body.querySelector<HTMLInputElement>(".pc-bar input"), clock = body.querySelector(".pc-bar span"), play = body.querySelector(".pc-play"); let at: number | undefined = 0.9, on = false, src: AudioBufferSourceNode = null!, t0 = 0, raf = 0, made: Blob = null!; box.replaceChildren(V.canvas); V.canvas.setAttribute("role", "img"); V.canvas.setAttribute("aria-label", X.j.title);
    const btn = () => { play.innerHTML = ic(on ? "pause" : "play"); play.setAttribute("aria-label", on ? "Pause" : "Play"); }, show = () => { V.frame(at!); bar.value = at as unknown as string; clock.textContent = time(at); }; btn(); show(); at = 0;
    const halt = () => { on = false; cancelAnimationFrame(raf); if (src) { src.onended = null; try { src.stop(); } catch (e) { /* over already */ } src = null!; } btn(); }, go = () => { const A = player(); A.resume(); if (at! >= V.secs! - 0.1) at = 0; on = true; btn(); t0 = A.currentTime - at!; if (X.snd && at! < X.snd.buf.duration) { src = A.createBufferSource(); src.buffer = X.snd.buf; src.connect(A.destination); src.start(0, at); } (function f() { if (!on) return; at = A.currentTime - t0; if (at >= V.secs!) { at = V.secs; show(); return halt(); } show(); raf = requestAnimationFrame(f); })(); };
    bar.addEventListener("input", () => { const was = on; halt(); at = +bar.value; show(); if (was) go(); }); end = halt;
    async function file() { if (made) return made; halt(); return new Promise((ok) => { const back = at; work("Video", async (sig, say, step) => { say("Making the file"); made = await write(V, X.snd, sig, step); X.file = { look: X.look, f: made }; at = back; }, () => { ok(made); video(); }); }); }
    if (X.file && X.file.look === X.look) made = X.file.f;
    const act: any = (keys = { play: () => (on ? halt() : go()), again: () => { K.scenes = K.video = null; setup("video"); }, retry: () => { const x = K.video; K.video = null; makeVideo(x.long, x.tall); }, save: () => file().then((b: any) => o.save(b, plain(X.j.title) + (/mp4/.test(b.type) ? ".mp4" : ".webm"))), add: () => file().then((b: any) => { const f = new File([(b as BlobPart)], plain(X.j.title) + (/mp4/.test(b.type) ? ".mp4" : ".webm"), { type: b.type }); if (!dead) { d.close(); o.add(f); } }) });
    body.onclick = (e) => { if (look(e, async (k: string) => { const was = on; halt(); X.look = k; made = null!; V = await m.film(X.j, k, X.tall, X.snd); if (dead || !box.isConnected) return; box.replaceChildren(V.canvas); if (at) show(); else { at = 0.9; show(); at = 0; } if (was) go(); })) return; const b = (e.target as HTMLElement).closest("[data-a]"); if (b && act[b.dataset.a!]) (act as Record<string, any>)[b.dataset.a!](b); }; play.focus();
  }
  /* straight into an .mp4; a browser that can't gets it recorded while it plays, out of sight */
  async function write(V: any, snd: { buf: HTMLVideoElement }, sig: { aborted: any }, step: (a0: number, a1?: boolean) => any) {
    const sound = snd ? await lengthen(snd.buf, V.secs) : null, m = await import("./mp4.js"), b = await m.film({ w: V.w, h: V.h, fps: 30, secs: V.secs, frame: (i) => V.frame(i / 30), sound, step, signal: sig }); if (b) return b; if (sig.aborted) throw new DOMException("", "AbortError");
    const type = ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t)); if (!type || !V.canvas.captureStream) throw new Error("This browser can\u2019t make a video file."); const A = player(), st = V.canvas.captureStream(30), L: Blob[] = []; await A.resume(); let s = null; if (sound) { const to = A.createMediaStreamDestination(); s = A.createBufferSource(); s.buffer = sound; s.connect(to); st.addTrack(to.stream.getAudioTracks()[0]); }
    const r = new MediaRecorder(st, { mimeType: type, videoBitsPerSecond: 6e6 }); r.ondataavailable = (e) => e.data.size && L.push(e.data); const over = new Promise((ok) => { r.onstop = ok; }); V.frame(0); r.start(500); if (s) s.start(); const t0 = A.currentTime; while (A.currentTime - t0 < V.secs && !sig.aborted) { const t = A.currentTime - t0; V.frame(t); step(t / V.secs); await wait(document.hidden ? 60 : 16); } if (s) s.stop(); r.stop(); await over; if (sig.aborted) throw new DOMException("", "AbortError"); return new Blob(L, { type: type.split(";")[0] });
  }
  async function lengthen(buf: HTMLVideoElement, secs: number) { const b = await sized(buf, 48000), n = Math.ceil(secs * 48000), out = new AudioBuffer({ length: n, numberOfChannels: 1, sampleRate: 48000 }); out.copyToChannel(b.getChannelData(0).subarray(0, n), 0); return out; }

  d.addEventListener("click", (e) => { if (e.target === d) { if (!job) d.close(); return; } const a = (e.target as HTMLElement).closest(".dlg-h [data-a]"), k = (e.target as HTMLElement).closest("[data-k]"); if (a) { if (a.dataset.a === "x") d.close(); else home(); } else if (k) { const v = k.dataset.k; if (v === "slides" || v === "lesson") { d.close(); o[v](); } else HOST[v!](); } });
  d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === " " && keys && keys.play && body.querySelector(".pc-play") && !(e.target as HTMLElement).closest("button:not(.pc-tx button)")) { e.preventDefault(); keys.play(); } });
  d.addEventListener("close", () => { dead = true; leave(); d.remove(); now = null!; });
  document.body.appendChild(d); d.showModal(); home();
}
