/* The sounds of the front page, on top of shared/ui/sound.js: a very faint music from space, the keys of a real switch under what you type and press,
   and small sounds for what happens as you scroll. On for everyone, with a button at the top to be quiet. LandSound.play(name) makes one; what plays by itself (the films)
   says { auto: 1 } and is only heard while someone is moving around the page, and quieter. Nothing sounds before the first click, tap or key: browsers don't allow it. */
(function () {
  "use strict";
  var H = window.HubSound; if (!H) return; var FX = "/assets/landing/sound/fx.mp3", MUSIC = { gain: 0.6, fade: 3 };
  /* where each is in the file: [start, seconds] */
  var AT = { whoosh1: [.028, .653], whoosh2: [.767, .552], whoosh3: [1.404, .329], shutter: [1.819, .348], page1: [2.253, .53], page2: [2.869, .66], pencil: [3.615, 1.58], chime1: [5.282, 1.33], chime2: [6.698, 1.692], chime3: [8.475, 1.998], bell: [10.559, 1.563], ting: [12.208, 1.153], pop1: [13.447, .076], pop2: [13.609, .076], pop3: [13.771, .076], paper1: [13.933, .504], paper2: [14.523, .406] };
  /* name: which of them, how loud, how fast it runs, and how many milliseconds before it may come again */
  var S = {
    sail: [["whoosh2"], .34, .74, 500], rush: [["whoosh1"], .4, .72, 700], flick: [["whoosh3"], .3, 1, 160], spring: [["whoosh2"], .34, 1, 400], drop: [["whoosh3"], .36, .82, 260],
    fling: [["whoosh3"], .3, 1.2, 120], orbit: [["chime1", "chime2"], .3, 1, 300], arrive: [["chime3"], .22, .8, 1500], tell: [["chime2"], .2, 1.2, 700], right: [["ting"], .3, 1, 300], done: [["bell"], .4, 1, 500],
    pop: [["pop1", "pop2", "pop3"], .5, 1, 45], page: [["page1", "page2"], .5, 1, 120], paper: [["paper1", "paper2"], .4, 1, 160], draw: [["pencil"], .5, 1, 600], shot: [["shutter"], .5, 1, 250]
  };
  var last = {}, acted = 0, quiet = false, now = "", mood = false, btn = document.getElementById("mute"), R = Math.random;
  ["pointermove", "pointerdown", "wheel", "keydown", "touchmove", "scroll"].forEach(function (n) { addEventListener(n, function () { acted = performance.now(); }, { passive: true, capture: true }); });
  function may(o) { return H.ok() && !quiet && !document.hidden && (!o.auto || performance.now() - acted < 6000); }
  function often(k, ms) { var t = performance.now(); if (t - (last[k] || -1e4) < ms) return true; last[k] = t; return false; }
  /* something heavy that lands */
  function thump(o) { var c = H.start(), t = c.currentTime + (o.wait || 0), s = c.createOscillator(), g = c.createGain(); s.frequency.setValueAtTime(118, t); s.frequency.exponentialRampToValueAtTime(44, t + 0.13); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.42 * (o.gain || 1), t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + 0.24); s.connect(g); g.connect(H.out()); s.start(t); s.stop(t + 0.26); H.tap("space", false, { gain: 0.3 * (o.gain || 1), wait: o.wait }); }
  function play(k, o) {
    o = o || {}; if (!may(o) || often(k, k === "thump" ? 180 : (S[k] || [])[3] || 0) && !o.wait) return; if (o.auto) o.gain = (o.gain || 1) * 0.55; if (k === "thump") return thump(o);
    var s = S[k]; if (!s) return; var a = AT[s[0][Math.floor(R() * s[0].length)]], t = performance.now(); H.buf(FX, 0.0527).then(function (b) { if (performance.now() - t < 260) H.cut(b, a[0], a[1], { gain: s[1] * (o.gain || 1), rate: s[2] * (o.rate || 1) * (0.96 + R() * 0.08), wait: o.wait, pan: o.pan }); }).catch(function () { /* no connection */ });
  }
  /* a key. In a film they come faster than anyone types, so some are left out */
  function key(what, o) { o = o || {}; if (!may(o) || o.auto && often("key" + (o.pan || 0), 70)) return; var g = (o.gain || 1) * (o.auto ? 0.2 : 1); H.tap(what == null ? 1 + Math.floor(R() * 3) : what, o.up, { gain: g, wait: o.wait, pan: o.pan }); }
  /* n things one after another */
  function run(k, n, gap, o) { for (var i = 0; i < n; i++) { var q = Object.assign({}, o, { wait: ((o && o.wait) || 0) + i * gap }); if (k === "key") { if (may(q)) H.tap(1 + i % 3, false, { gain: q.gain, wait: q.wait, late: 1 }); } else play(k, q); } }

  /* the music, or the sound of the background you are looking at */
  function tune() { if (quiet) return; if (mood && now) H.scene(now, { gain: 1, fade: 1.6 }); else H.scene("space", MUSIC); }
  function hush(v) { quiet = v; H.quiet(v); btn.setAttribute("aria-pressed", v); btn.setAttribute("aria-label", v ? "Turn the sounds on" : "Turn the sounds off"); if (!v) tune(); }
  btn.addEventListener("click", function () { hush(!quiet); });
  document.addEventListener("visibilitychange", function () { var c = H.ok() || asleep ? H.start() : null; if (!c) return; if (document.hidden) { asleep = true; c.suspend(); } else if (asleep) { asleep = false; c.resume(); } }); var asleep = false;
  /* every button and link is a key under your finger. The big ones are space bars */
  var down = null; addEventListener("pointerdown", function (e) { var b = e.target.closest && e.target.closest("button,a"); if (!b || e.button || b === btn && !quiet) return; down = b.id === "launch" || b.id === "go" ? "space" : 2; if (H.ok()) key(down, { gain: 0.8 }); else H.tap(down, false, { gain: 0.8, late: 1 }); }, true);
  ["pointerup", "pointercancel"].forEach(function (n) { addEventListener(n, function () { if (down == null) return; key(down, { up: true, gain: 0.8 }); down = null; }, true); });
  tune();
  window.LandSound = { play: play, key: key, run: run, pet: function (k) { if (!quiet) H.pet(k); }, mood: function (v, id) { mood = v; if (id != null) now = id; tune(); }, quiet: function () { return quiet; }, on: function () { hush(false); } };
})();
