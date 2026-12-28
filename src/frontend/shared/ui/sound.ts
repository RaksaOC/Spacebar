/* Sounds. The switches of a mechanical keyboard while you type, a voice for every pet, and a sound for every living background.
   All of it is off until someone turns it on: the switches in Settings under Appearance, the pets and the backgrounds in their own cards. Kept in localStorage "hub-sound":
   { on, sw which switch, vol 0 to 100, pets }. Whether a background has its sound is ambience.ts's to know: it calls scene().
   A page with <html data-sound> (the front page) has them on and keeps nothing.
   Browsers let a page make a sound only after the first click, tap or key, so what should play already waits for that.
   The recordings and who made them are on the Credits page. */

export interface PETSState {
  helm: number[];
  sat: number[];
  cat: number[];
  pup: number[];
  fox: number[];
  panda: number[];
  bun: number[];
  pen: number[];
  owl: number[];
  duck: number[];
  frog: number[];
  axo: number[];
  octo: number[];
  ele: number[];
  capy: number[];
  drag: number[];
  ghost: number[];
  robo: number[];
  slime: number[];
  turt: number[];
  koala: number[];
  bee: number[];
  shark: number[];
  hedge: number[];
  own: number[];
}
export interface STEMState {
  cream: string[];
  mxred: string[];
  mxblack: string[];
  gatred: string[];
  blackink: string[];
  redink: string[];
  alpaca: string[];
  turquoise: string[];
  oreo: string[];
  purple: string[];
  holypanda: string[];
  mxbrown: string[];
  topre: string[];
  mxblue: string[];
  boxwhite: string[];
  boxnavy: string[];
  bluealps: string[];
  buckling: string[];
}

(function () {
  "use strict";
  if (window.HubSound) return;
  var DIR = "/assets/sounds/", KEY = "hub-sound", front = document.documentElement.hasAttribute("data-sound"), AC = window.AudioContext || window.webkitAudioContext;
  /* id, name, what it feels like, and the keys it was recorded without (their numbers in SLOT) */
  var SW = [["cream", "NovelKeys Cream", "Linear"], ["mxred", "Cherry MX Red", "Linear"], ["mxblack", "Cherry MX Black", "Linear"], ["gatred", "Gateron Red", "Linear", "89ab"], ["blackink", "Gateron Ink Black", "Linear"], ["redink", "Gateron Ink Red", "Linear"], ["alpaca", "Alpaca", "Linear"], ["turquoise", "Turquoise Tealios", "Linear"], ["oreo", "EG Oreo", "Tactile"], ["purple", "EG Crystal Purple", "Tactile"], ["holypanda", "Holy Panda", "Tactile"], ["mxbrown", "Cherry MX Brown", "Tactile"], ["topre", "Topre", "Tactile"], ["mxblue", "Cherry MX Blue", "Clicky", "5679ab"], ["boxwhite", "Kailh White", "Clicky", "5679ab"], ["boxnavy", "Kailh Box Navy", "Clicky"], ["bluealps", "Alps SKCM Blue", "Clicky"], ["buckling", "Buckling spring", "Clicky"]];
  /* one file a switch, a sound every 0.3 seconds: down on the five rows, Enter, Backspace and Space, then up on any key, Enter, Backspace and Space */
  var SLOT: Record<string, number> = { row: 0, enter: 5, back: 6, space: 7, up: 8 }, STEP = 0.3;
  var PETS: any = { helm: [.028, .85], sat: [.964, .27], cat: [1.32, .478], pup: [1.884, .434], fox: [2.404, .446], panda: [2.935, .453], bun: [3.475, .238], pen: [3.799, .504], owl: [4.389, .827], duck: [5.302, .519], frog: [5.907, .554], axo: [6.547, .567], octo: [7.2, .704], ele: [7.99, .69], capy: [8.767, .447], drag: [9.3, .222], ghost: [9.608, .645], robo: [10.338, 1.004], slime: [11.428, .369], turt: [11.884, .374], koala: [12.344, .331], bee: [12.761, .604], shark: [13.451, .251], hedge: [13.788, .247], own: [14.121, .41] };
  /* seconds a background's sound goes on before it starts again, without a seam */
  var LOOPS: Record<string, number> = { space: 64 }; "sky rain train angkor fire snow sea camp petals rice city koi lantern balloon dune orbit aurora galaxy".split(" ").forEach(function (k) { LOOPS[k] = 24; });

  var P: any = {}; function read() { var v: { on?: boolean; sw?: string; vol?: number; pets?: boolean } = null!; if (!front) try { v = JSON.parse(localStorage.getItem(KEY)!); } catch (e) { /* storage blocked */ } v = v && typeof v === "object" ? v : {}; P = { on: front || v.on === true, sw: SW.some(function (s) { return s[0] === v.sw; }) ? v.sw : "cream", vol: v.vol! >= 0 && v.vol! <= 100 ? +v.vol! : 60, pets: front || v.pets === true }; } read();
  function set(k: string, v: string | number | boolean | undefined) { P[k] = v; if (!front) try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* storage blocked */ } level(); if (k === "on" || k === "sw") warm(); }

  /* ---------- the machine */
  var ac: AudioContext = null!, out: GainNode = null!, mute = false;
  var loud = function () { return 0.6 * Math.pow(P.vol / 60, 1.6); };
  function level() { if (out) out.gain.setTargetAtTime(mute ? 0 : loud(), ac.currentTime, 0.03); }
  function start() { if (ac || !AC) return ac; ac = new AC({ latencyHint: "interactive" }); out = ac.createGain(); out.gain.value = mute ? 0 : loud(); var c = ac.createDynamicsCompressor(); c.threshold.value = -9; c.ratio.value = 6; c.attack.value = 0.002; c.release.value = 0.12; out.connect(c); c.connect(ac.destination); return ac; }
  /* files are fetched once and read the first time something can be heard */
  var raw: Record<string, Promise<ArrayBuffer>> = {}, bufs: Record<string, { off: number; b: unknown ; p?: Promise<{ off: number; b: unknown; }> }> = {};
  function fetched(u: string) { return raw[u] || (raw[u] = fetch(u).then(function (r) { if (!r.ok) throw r; return r.arrayBuffer(); }).catch(function (e) { delete raw[u]; throw e; })); }
  /* some browsers put a little silence before an mp3: at says when the first sound should come, so the rest can be moved by as much */
  function buf(u: string, at?: number) {
    var b = bufs[u]; if (b) return b.p; b = bufs[u] = { off: 0, b: null }; return b.p = fetched(u).then(function (a) { return new Promise(function (ok, no) { start().decodeAudioData(a.slice(0), ok, no); }); }).then(function (x: any) {
      if (at) { var d = x.getChannelData(0), i = 0, n = Math.min(d.length, x.sampleRate); while (i < n && Math.abs(d[i]) < 0.03) i++; if (i < n) b.off = i / x.sampleRate - at; } b.b = x; return b;
    }).catch(function (e) { delete bufs[u]; throw e; });
  }
  /* a piece of a file: from, how long, and { gain, rate, wait, pan } */
  function cut(b: { b: any; off: number }, from: number, len: number, o: { gain?: number; rate?: number; wait?: number; pan?: boolean ; to?: any }) {
    o = o || {}; var s = ac.createBufferSource(), g: any = ac.createGain(), end = g; s.buffer = b.b; s.playbackRate.value = o.rate || 1; g.gain.value = o.gain == null ? 1 : o.gain; s.connect(g); if (o.pan && ac.createStereoPanner) { end = ac.createStereoPanner() as unknown as GainNode; end.pan.value = o.pan; g.connect(end); } end.connect(o.to || out); s.start(ac.currentTime + (o.wait || 0), Math.max(0, from + b.off), len); return s;
  }
  var ok = function () { return ac && ac.state === "running"; };

  /* ---------- typing */
  var url = function (id: string) { return DIR + "keys/" + id + ".mp3"; }, ROW = /^(Digit|Key[QWERTYUIOP]$|Key[ASDFGHJKL]$|Key[ZXCVBNM]$)/;
  function warm() { if (P.on && AC) fetched(url(P.sw)).catch(function () { /* no connection: it is asked for again with the next key */ }); }
  function kind(e: KeyboardEvent) { var k = e.key, c = e.code || ""; if (k === "Enter") return "enter"; if (k === "Backspace" || k === "Delete") return "back"; if (k === " " || c === "Space") return "space"; var m = ROW.exec(c); if (m) return m[1] === "Digit" ? 0 : /[QWERTYUIOP]/.test(c[3]) ? 1 : /[ASDFGHJKL]/.test(c[3]) ? 2 : 3; if (/^(Tab|Dead|Arrow.+|Process|Unidentified)$/.test(k) || k.length === 1) return 4; return null; }
  /* what: a row 0 to 4, enter, back or space. The same key is never quite the same twice */
  function tap(what: number | string, up?: boolean | undefined, o?: { sw?: string; wait?: number; late?: number; gain?: number; pan?: boolean } | undefined) {
    o = o || {}; var s = SW.filter(function (x) { return x[0] === (o.sw || P.sw); })[0], no = s[3] || "", big = typeof what === "string", n: any = big ? SLOT[what] : what, rate = 1 + (Math.random() - 0.5) * 0.05, t = performance.now(); if (up) n = big ? n + 4 : 8;
    if (no.indexOf(n.toString(16)) >= 0) { if (up) { if (no.indexOf("8") >= 0) return; n = 8; } else { n = what === "space" ? 4 : 3; rate *= what === "space" ? 0.8 : 0.9; } }
    if (!start()) return; if (!ok()) ac.resume(); buf(url(s[0]), 0.0214)!.then(function (b) { if (performance.now() - t > 220 && !o.wait && !o.late) return; cut(b, (n as number) * STEP + 0.0205, 0.27, { gain: (o.gain || 1) * (up ? 0.5 : 0.85 + Math.random() * 0.25), rate: rate, wait: o.wait, pan: o.pan }); }).catch(function () { /* no connection */ });
  }
  /* a switch from above: its stem in its housing */
  var STEM: any = { cream: ["#f1e3c4", "#cdbf9f"], mxred: ["#e0352f", "#23272f"], mxblack: ["#3a3f49", "#15181d"], gatred: ["#ff5a4d", "#d9dde5"], blackink: ["#4a4f5c", "#1b1e2b"], redink: ["#ff3b4e", "#5a1622"], alpaca: ["#f7b3c4", "#f3efe9"], turquoise: ["#2fd0c8", "#e6eef0"], oreo: ["#f5f2ec", "#241f1d"], purple: ["#a066f0", "#ddd3f3"], holypanda: ["#f0a35c", "#f3f1ec"], mxbrown: ["#9a6236", "#23272f"], topre: ["#8a90a0", "#e2e4e9"], mxblue: ["#3d8bff", "#23272f"], boxwhite: ["#ffffff", "#8f98a8"], boxnavy: ["#2c3f96", "#c3cbdc"], bluealps: ["#4b86c9", "#2b2f36"], buckling: ["#cfc7b4", "#5d584c"] };
  function look(id: string) { var c = STEM[id] || ["#888", "#23272f"]; return '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="2" y="2" width="36" height="36" rx="6" fill="' + c[1] + '"/><rect x="8" y="8" width="24" height="24" rx="4" fill="rgba(255,255,255,.13)"/><path d="M17 11h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="' + c[0] + '"/></svg>'; }
  /* a few words' worth of typing, to hear what a switch is like */
  var RUN = [[1, 0], [2, .1], [3, .19], [1, .3], ["space", .41], [2, .56], [1, .65], [2, .76], ["enter", .95]];
  function run(id: string | undefined) { RUN.forEach(function (r: any) { tap(r[0], false, { sw: id, wait: r[1] + .02, late: 1 }); tap(r[0], true, { sw: id, wait: (r[1]) + .09, late: 1 }); }); }
  /* only where words go: not on buttons, sliders or in a password */
  function writing(e: Event) { var t = e.composedPath ? e.composedPath()[0] : e.target; return !!t && (t as HTMLInputElement).nodeType === 1 && ((t as HTMLInputElement).isContentEditable || ((t as HTMLInputElement).tagName === "TEXTAREA" || (t as HTMLInputElement).tagName === "INPUT" && /^(text|search|email|url|tel|number)$/.test((t as HTMLInputElement).type)) && !(t as HTMLInputElement).readOnly && !(t as HTMLInputElement).disabled); }
  var held: Record<string, string | number> = {}, soft = false; /* heard: from the on-screen keyboard, which makes the sound itself */
  addEventListener("keydown", function (e) {
    if (!P.on || (e as any).heard || e.repeat || e.metaKey || e.ctrlKey || !writing(e)) return; if (!e.code && (e.key === "Unidentified" || e.keyCode === 229)) { soft = true; return; }
    var k = kind(e); if (k == null) return; held[e.code || e.key] = k; tap(k);
  }, true);
  addEventListener("keyup", function (e) { var c = e.code || e.key, k = held[c]; if (k == null) return; delete held[c]; if (P.on) tap(k, true); }, true);
  addEventListener("blur", function () { held = {}; });
  /* the keyboard on a phone often doesn't say which key it was: what arrived in the text does */
  addEventListener("input", function (e) { if (!soft) return; soft = false; if (!P.on || !writing(e)) return; var k = /^delete/.test((e as InputEvent).inputType) ? "back" : /Paragraph|LineBreak/.test((e as InputEvent).inputType) ? "enter" : /\s$/.test((e as InputEvent).data || "") ? "space" : 1 + Math.floor(Math.random() * 3); tap(k); tap(k, true, { wait: 0.07 }); }, true);

  /* ---------- pets */
  function pet(k: string, always?: boolean) { if (!P.pets && !always || !start()) return; if (!ok()) ac.resume(); var p = PETS[k] || PETS.own; buf(DIR + "pets.mp3", 0.0314)!.then(function (b) { cut(b, p[0], p[1], { gain: 0.9, rate: 0.96 + Math.random() * 0.08 }); }).catch(function () { /* no connection */ }); }

  /* ---------- backgrounds: one at a time, each fading into the next. o: { gain, fade seconds } */
  var want = "", now: { id: string; s: AudioBufferSourceNode; g: GainNode } = null!, how: { gain: number; fade: number } | Record<string, any> | undefined = {}, tabs: BroadcastChannel = null!, me = Math.random(); try { tabs = new BroadcastChannel(KEY); tabs.onmessage = function (e) { if (e.data !== me && !front) { drop(0.5); want = ""; } }; } catch (e) { /* one tab at a time isn't kept then */ }
  function drop(s: number) { if (!now) return; var n = now; now = null!; n.g.gain.cancelScheduledValues(ac.currentTime); n.g.gain.setTargetAtTime(0, ac.currentTime, s / 3); setTimeout(function () { try { n.s.stop(); } catch (e) { /* it had stopped */ } n.g.disconnect(); }, s * 1000 + 300); }
  function scene(id: string, o?: { gain: number; fade: number } | Record<string, any> | undefined) {
    how = o || {}; want = LOOPS[id] ? id : ""; if (!want) { drop(how.fade || 0.8); return; } if (now && now.id === want) { now.g.gain.setTargetAtTime(how.gain || 0.75, ac.currentTime, 0.4); return; } var u = DIR + "scenes/" + want + ".mp3"; if (!ok()) { fetched(u).catch(function () {}); return; }
    buf(u)!.then(function (b: { b: any }) { if (want !== id || now && now.id === id) return; drop(how!.fade || 1.6); var s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b.b; s.loop = true; s.loopStart = 0.12; s.loopEnd = 0.12 + LOOPS[id]; g.gain.value = 0; g.gain.setTargetAtTime(how!.gain || 0.75, ac.currentTime, (how!.fade || 1.6) / 2.5); s.connect(g); g.connect(out); s.start(0, 0.12); now = { id: id, s: s, g: g }; if (tabs && !front) tabs.postMessage(me); }).catch(function () { /* no connection */ });
  }
  function wake() { if (!P.on && !P.pets && !want) return; if (!start() || ok() && (!want || now)) return; ac.resume().then(function () { if (want) scene(want, how); }, function () { /* not yet */ }); }
  ["pointerup", "keydown", "touchend", "click"].forEach(function (n) { addEventListener(n, wake, { capture: true, passive: true }); });

  addEventListener("storage", function (e) { if (e.key === KEY && !front) { read(); level(); warm(); } });
  if (P.on) (window.requestIdleCallback || setTimeout)(warm);
  window.HubSound = {
    switches: SW, scenes: LOOPS, prefs: function () { return Object.assign({}, P); }, set: set, tap: tap, run: run, look: look, pet: pet, scene: scene, warm: warm,
    /* for a page with sounds of its own (landing-sound.ts) */
    start: start, out: function () { return out; }, ok: ok, buf: buf, cut: cut, quiet: function (v: boolean) { mute = v; level(); }
  };
})();
