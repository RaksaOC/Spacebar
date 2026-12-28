/* Teach it back: you explain the note out loud, or type it, to a small astronaut who knows nothing about it and asks until it gets it. Each idea of the note is a planet
   on its ring that lights up when the idea came across; the ones still dark at the end are what to study again.
   open({ title, html, toast, guest, words(): the note's blocks, find(block), add(html) }) */
import { ask, calm, el, esc, face, gone, helmet, hush, ic, player, read, speak, style, wait } from "./parts.js";

export interface TeachOpenOptions {
  title: string;
  guest: boolean;
  toast: (a0: string) => any;
  html: any;
  words: () => any;
  add: (a0: string) => void;
  find: (a0: number) => any;
}


const MAX = 24, LONGEST = 150, STORE = "hub-teach-sound";
const quiet = () => { try { return localStorage.getItem(STORE) === "0"; } catch (e) { return false; } };
const VOICE = "/api/voice", TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
let now: HTMLDialogElement = null!;

export async function open(o: TeachOpenOptions) {
  if (now) return; await style();
  const d = el("dialog", "tb"), ctrl = new AbortController(); now = d; d.setAttribute("aria-label", "Teach it back");
  d.innerHTML = `<div class="tb-sky" aria-hidden="true"></div><header><b class="tb-t"></b><button type="button" class="ib" data-a="sound"></button><button type="button" class="ib" data-a="x" aria-label="Close">${ic("x")}</button></header><main><div class="tb-say" role="status" aria-live="polite"></div><div class="tb-who">${helmet("think", { planets: 0 })}</div><p class="tb-me" hidden></p></main><footer><form class="tb-in"><input type="text" maxlength="3000" aria-label="Explain it" placeholder="Explain it" autocomplete="off"><button type="button" class="tb-mic keycap" data-a="mic" aria-label="Talk"></button><button type="button" class="btn" data-a="end" hidden>Finish</button></form></footer>`;
  const $ = <E extends Element = HTMLElement>(q: string) => d.querySelector(q), say = $(".tb-say"), who = $(".tb-who"), me = $(".tb-me"), inp = $(".tb-in input"), mic = $(".tb-mic"), fin = $('[data-a="end"]');
  let ideas: { name: any; need: any }[] = [], marks: number[] = [], talk: { t: string ; me?: number }[] = [], wrongs: any[] = [], topic = "", state: any = "wait", rec: { stop: () => false | void } = null!, src: AudioBufferSourceNode = null!, raf = 0, dead = false, turn = 0, told = 0;
  const sky = $(".tb-sky"); sky.innerHTML = Array.from({ length: 46 }, (_, i) => `<i style="left:${(i * 37.7) % 100}%;top:${(i * 61.3) % 100}%;--s:${1 + (i % 3)}px;--d:${(i % 7) * 0.6}s"></i>`).join("");
  document.body.appendChild(d); d.showModal(); d.focus();
  const paint = () => {
    const s = $('[data-a="sound"]'); s.innerHTML = ic(quiet() ? "mute" : "sound"); s.setAttribute("aria-label", quiet() ? "Turn its voice on" : "Turn its voice off"); s.dataset.tip = s.getAttribute("aria-label")!;
    mic.innerHTML = ic(state === "hear" ? "stop" : "mic") + `<span>${state === "hear" ? "Done" : state === "write" ? "\u2026" : "Talk"}</span>`; mic.setAttribute("aria-label", state === "hear" ? "Done talking" : "Talk"); mic.classList.toggle("on", state === "hear");
    (mic as HTMLInputElement).disabled = state === "wait" || state === "write"; (inp as HTMLInputElement).disabled = state !== "you"; fin.hidden = !told || state === "over"; (fin as HTMLInputElement).disabled = state === "wait" || state === "write"; d.dataset.state = state;
  };
  const planets = (lit?: Uint8Array) => who.querySelectorAll(".pl").forEach((p, i) => { p.dataset.m = (marks[i] || 0) as unknown as string; p.classList.toggle("new", !!lit && lit.includes(i)); });
  const set = (s: string) => { state = s; paint(); };
  paint(); $(".tb-t").textContent = o.title;

  /* ---------- its voice ---------- */
  const still = () => { hush(); if (src) { try { src.stop(); } catch (e) { /* over already */ } src = null!; } cancelAnimationFrame(raf); who.style.removeProperty("--lv"); };
  function voice(buf: AudioBuffer) {
    const A = player(); still(); A.resume(); const s = (src = A.createBufferSource()), an = A.createAnalyser(), D = new Uint8Array(512); an.fftSize = 512; s.buffer = buf; s.connect(an); an.connect(A.destination); s.onended = () => { if (src === s) still(); }; s.start();
    (function f() { if (src !== s) return; raf = requestAnimationFrame(f); an.getByteTimeDomainData(D); let p = 0; for (const v of D) p = Math.max(p, Math.abs(v - 128) / 128); who.style.setProperty("--lv", p.toFixed(2)); })();
  }
  async function talks(t: string, mood: string) {
    let buf = null; const mine = ++turn, loud = !quiet(), get = loud && !o.guest ? read("astronaut", [{ w: "a", t }], ctrl.signal).then((r) => (buf = r.buf), () => null) : Promise.resolve(null);
    await Promise.race([get, wait(loud && !o.guest ? 3200 : 0)]); if (dead || mine !== turn) return; bubble(t); face(who, mood); if (loud) { if (buf) voice(buf); else if (o.guest) speak(t, "b", { pitch: 1.5 }); else get.then((b) => { if (dead || mine !== turn || state === "hear") return; if (b) voice(b); else speak(t, "b", { pitch: 1.5 }); }); }
  }
  function bubble(t: string) { say.classList.remove("bad"); say.innerHTML = ""; const p = el("p"); t.split(/(\s+)/).forEach((w, i) => { if (/^\s*$/.test(w)) return p.append(w); const s = el("span", ""); s.textContent = w; if (!calm()) s.style.animationDelay = i * 26 + "ms"; p.append(s); }); say.append(p); }
  function trouble(m: string, again: () => Promise<unknown>) { say.classList.add("bad"); say.innerHTML = `<p>${esc(m)}</p>`; if (again) { const b = el("button", "btn", "Try again"); b.type = "button"; b.onclick = again; say.append(b); } face(who, "lost"); }

  /* ---------- what you say ---------- */
  async function hear() {
    if (state !== "you") return; still(); if (!(navigator.mediaDevices && window.MediaRecorder)) return o.toast("This browser can\u2019t record sound. Type it instead.");
    const A = player(); A.resume(); let st; set("hear"); face(who, "listen");
    try { st = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: true, autoGainControl: true, echoCancellation: true, channelCount: 1 } }); } catch (e: any) { if (dead) return; set("you"); face(who, "curious"); return o.toast(e && e.name === "NotFoundError" ? "No microphone was found." : "The microphone is blocked. Allow it for this site in the browser\u2019s address bar, or type it."); }
    if (dead || state !== "hear") { st.getTracks().forEach((t) => t.stop()); return; }
    const type = TYPES.find((t) => MediaRecorder.isTypeSupported(t)), L: Blob[] = [], r = new MediaRecorder(st, { audioBitsPerSecond: 32000, ...(type ? { mimeType: type } : {}) }), an = A.createAnalyser(), from = A.createMediaStreamSource(st), D = new Uint8Array(256), t0 = Date.now(); let top = 0;
    an.fftSize = 256; an.smoothingTimeConstant = 0.6; from.connect(an); r.ondataavailable = (e) => { if (e.data.size) L.push(e.data); }; r.start();
    const bars = [...who.querySelectorAll(".bars rect")]; (function f() { if (r.state === "inactive") return; requestAnimationFrame(f); an.getByteFrequencyData(D); bars.forEach((b, i) => { const v = D[[14, 6, 3, 8, 18][i]] / 255; top = Math.max(top, v); b.style.transform = `scaleY(${(0.18 + v * 1.25).toFixed(2)})`; }); if (Date.now() - t0 > LONGEST * 1000) stop(); })();
    const off = () => { st.getTracks().forEach((t) => t.stop()); from.disconnect(); rec = null!; };
    r.onstop = () => { off(); if (dead || state === "over") return; if (Date.now() - t0 < 700 || top < 0.05 || !L.length) { set("you"); face(who, "curious"); return o.toast("I didn\u2019t hear anything."); } write(new Blob(L, { type: r.mimeType || type || "audio/webm" })); }; rec = { stop: () => r.state !== "inactive" && r.stop() };
  }
  const stop = () => { if (rec) rec.stop(); };
  async function write(b: Blob) {
    set("write"); face(who, "think"); const f = new FormData(); let l = "Auto"; try { l = localStorage.getItem("hub-voice-lang") || "Auto"; } catch (e) { /* Auto */ } f.append("audio", b, "part"); f.append("lang", l); f.append("before", topic);
    try { const r = await fetch(VOICE, { method: "POST", credentials: "same-origin", body: f, signal: ctrl.signal }), j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || "That couldn\u2019t be written down. Try again, or type it."); if (dead || state === "over") return; const t = String(j.text || "").trim(); if (!t) { set("you"); face(who, "lost"); return o.toast("I didn\u2019t catch any words."); } answer(t); }
    catch (e) { if (dead || gone(e)) return; set("you"); trouble((e as Error).message, () => write(b)); }
  }
  async function answer(t: string) {
    still(); talk.push({ me: 1, t }); told++; me.textContent = t; me.hidden = false; set("wait"); face(who, "think"); const mine = ++turn;
    try {
      const j = await ask({ do: "turn", title: topic, ideas, marks, talk: talk.slice(-MAX) }, ctrl.signal); if (dead || mine !== turn) return; const lit = j.ideas.map((v: number, i: number) => (v === 2 && marks[i] !== 2 ? i : -1)).filter((i: number) => i >= 0); marks = j.ideas; if (j.wrong) wrongs.push(j.wrong); talk.push({ t: j.say });
      await talks(j.say, lit.length ? "happy" : j.mood); if (dead) return; planets(lit); if (j.done || talk.length > 48) { set("over"); await wait(calm() ? 500 : 2600); if (!dead) report(); } else { set("you"); inp.focus({ preventScroll: true }); }
    } catch (e) { if (dead || gone(e)) return; talk.pop(); told--; set("you"); trouble((e as Error).message, () => answer(t)); }
  }

  /* ---------- the beginning, and how it went ---------- */
  async function start() {
    set("wait"); face(who, "think"); say.innerHTML = ""; say.classList.remove("bad");
    try { const j = await ask({ do: "teach", title: o.title, html: o.html }, ctrl.signal); if (dead) return; ideas = j.ideas; topic = j.topic || o.title; begin(j.say); } catch (e) { if (!dead && !gone(e)) trouble((e as Error).message, start); }
  }
  async function begin(t: string) { marks = ideas.map((_, i) => marks[i] || 0); talk = [{ t }]; wrongs = []; $(".tb-t").textContent = topic; who.innerHTML = helmet("think", { planets: ideas.length }); planets(); told = 0; await talks(t, "curious"); if (dead) return; set("you"); inp.focus({ preventScroll: true }); }
  /* the part of the note that says it: the block that shares the most words with it */
  function spot(i: { name: any; need: any }) {
    const cut = (s: string) => new Set(String(s).toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) || []), W = cut(i.name + " " + i.need); let best = null, top = 0; o.words().forEach((b: HTMLElement) => { const B = cut(b.textContent); if (!B.size) return; let n = 0; W.forEach((w) => { if (B.has(w)) n++; }); const s = n / Math.sqrt(B.size + 4); if (n > 1 && s > top) { top = s; best = b; } }); return best;
  }
  function report() {
    still(); set("over"); const got = marks.filter((m) => m === 2).length, all = got === ideas.length, left = ideas.filter((_, i) => marks[i] !== 2), order = ideas.map((x, i) => [x, marks[i]]).sort((a, b) => (a[1] as number) - (b[1] as number));
    const box = el("section", "tb-end", `<div class="tb-who">${helmet(all ? "happy" : "curious", { planets: ideas.length })}</div><h2>${all ? "It gets it" : `${got} of ${ideas.length} came across`}</h2><ul>${order.map(([x, m]) => `<li data-m="${m}"><i></i><div><b>${esc((x as any).name)}</b>${m === 2 ? "" : `<p>${esc((x as any).need)}</p>`}</div>${m === 2 ? "" : `<button type="button" class="ib" data-see="${ideas.indexOf(x as { name: any; need: any; })}" aria-label="Show it in the note" data-tip="Show it in the note">${ic("search")}</button>`}</li>`).join("")}</ul>${wrongs.length ? `<h3>Check this</h3><ul class="tb-wr">${wrongs.map((w) => `<li>${esc(w)}</li>`).join("")}</ul>` : ""}<div class="tb-go">${left.length ? `<button type="button" class="btn" data-a="cards">${ic("cards")}Make flashcards</button><button type="button" class="btn primary" data-a="more">Try these again</button>` : `<button type="button" class="btn primary" data-a="x">Close</button>`}</div>`);
    d.querySelector("main").replaceChildren(box); d.querySelector("footer").hidden = true; box.querySelectorAll(".pl").forEach((p, i) => { p.dataset.m = marks[i] as unknown as string; });
  }
  function cards() { const L = ideas.filter((_, i) => marks[i] !== 2); d.close(); o.add(`<h2>To go over</h2><table><thead><tr><th>Front</th><th>Back</th></tr></thead><tbody>${L.map((x) => `<tr><td>${esc(x.name)}</td><td>${esc(x.need)}</td></tr>`).join("")}</tbody></table>`); }
  function more() { /* only what didn't come across, with the same astronaut */
    ideas = ideas.filter((_, i) => marks[i] !== 2); marks = []; d.querySelector("main").replaceChildren(say, who, me); me.hidden = true; d.querySelector("footer").hidden = false; begin(ideas.length > 1 ? "Wait, a few things are still fuzzy to me. Can you tell me about them again?" : "Wait, one thing is still fuzzy to me. Can you tell me about it again?");
  }

  d.addEventListener("click", (e) => {
    const b = (e.target as HTMLElement).closest<HTMLInputElement>("[data-a]"), s = (e.target as HTMLElement).closest("[data-see]"); if (s) { const at = spot(ideas[+s.dataset.see!]); if (!at) return o.toast("It isn\u2019t in the note in one place."); d.close(); return o.find(at); } if (!b || b.disabled) return;
    const a = b.dataset.a; if (a === "x") d.close(); else if (a === "sound") { try { localStorage.setItem(STORE, quiet() ? "1" : "0"); } catch (x) { /* stays */ } if (quiet()) still(); paint(); } else if (a === "mic") { if (state === "hear") stop(); else hear(); } else if (a === "end") { turn++; state = "over"; stop(); report(); } else if (a === "cards") cards(); else if (a === "more") more();
  });
  $(".tb-in").addEventListener("submit", (e) => { e.preventDefault(); const t = (inp as HTMLInputElement).value.trim(); if (!t || state !== "you") return; (inp as HTMLInputElement).value = ""; answer(t); });
  d.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === " " && !e.repeat && !(e.target as HTMLElement).closest("button") && !(e.target === inp && (inp as HTMLInputElement).value) && (state === "you" || state === "hear")) { e.preventDefault(); if (state === "hear") stop(); else hear(); } });
  d.addEventListener("cancel", (e) => { if (state === "hear") { e.preventDefault(); stop(); } });
  d.addEventListener("close", () => { dead = true; ctrl.abort(); still(); if (rec) rec.stop(); d.remove(); now = null!; });
  start();
}
