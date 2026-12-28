/* The pictures of the empty and failed states: the astronaut of the logo, in the colours of the theme (--acc), and moving. They hold still with reduced motion.
   <hub-art name="trash"></hub-art> is one, anywhere: also in a shadow root, or in HTML put together as text. HubStates.art (states.ts) makes it and brings
   this file in the first time one is needed. How they move is in shared/styles/state-art.css.
   first: writes a note, search: a magnifier, offline: a plug, error: a rocket that won't start, trash: peeks out of the can, lessons: reads under the planets,
   quiz: a cup and a button, gone: a ship takes the page, away: a parcel on its way, quiet: asleep, chat: waves. */
(function () {
  "use strict";
  if (customElements.get("hub-art")) return;
  /** An arm: its line, where the hand is, and what it does. */
  interface Arm { p: string; h: [number, number, number?]; c?: string; f?: number }
  const K = "#10203c", mx = (p: number, c: string) => `color-mix(in srgb,var(--pic,#0a84ff) ${p}%,${c})`;
  let id = "";
  const u = (n: string) => `url(#${id}${n})`;
  const P = (d: string, f: string, x = "") => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const L = (d: string, c: string, w: number, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const F = (d: string, f: string, x = "") => `<path d="${d}" fill="${f}" ${x}/>`;
  const R = (x: number, y: number, w: number, h: number, r: number, f: string, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="4.5" ${e}/>`;
  const r0 = (x: number, y: number, w: number, h: number, r: number, f: string, e = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
  const E = (x: number, y: number, a: number, b: number, f: string, e = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${e}/>`;
  const C = (x: number, y: number, r: number, f: string, e = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="4.5" ${e}/>`;
  const G = (c: string, s: string, x = "") => `<g${c ? ` class="${c}"` : ""} ${x}>${s}</g>`;
  const at = (x: number, y: number, s: string, k = 1, r = 0) => `<g transform="translate(${x} ${y})${r ? ` rotate(${r})` : ""}${k !== 1 ? ` scale(${k})` : ""}">${s}</g>`;
  const d = (s: number) => `style="--d:${s}s"`;
  const lin = (n: string, a: (string | number)[][], x = "x1='0' y1='0' x2='.35' y2='1'") => `<linearGradient id="${id}${n}" ${x}>${a.map(([o, c]) => `<stop offset="${o}" style="stop-color:${c}"/>`).join("")}</linearGradient>`;
  const rad = (n: string, a: (string | number)[][], x: string) => `<radialGradient id="${id}${n}" ${x}>${a.map(([o, c, q]) => `<stop offset="${o}" style="stop-color:${c}${q != null ? `;stop-opacity:${q}` : ""}"/>`).join("")}</radialGradient>`;
  const side = (n: string, x: number, low?: number) => `<clipPath id="${id}${n}"><rect x="${x}" y="-200" width="300" height="500"/>${low ? `<rect x="-200" y="42" width="400" height="200"/>` : ""}</clipPath>`;
  const defs = () => "<defs>" + side("L", -374) + side("R", 74) + side("l", -361, 1) + side("r", 61, 1) +
    rad("H", [[0, "#fff"], [.45, "#eef6ff"], [.8, "#b9d6f7"], [1, "#86b0e2"]], "cx='.36' cy='.28' r='.8'") +
    lin("V", [[0, mx(62, "#fff")], [.45, "var(--pic,#0a84ff)"], [1, mx(62, "#050d22")]]) +
    lin("A", [[0, mx(68, "#fff")], [.5, "var(--pic,#0a84ff)"], [1, mx(66, "#050d22")]]) +
    lin("D", [[0, mx(72, "#050d22")], [1, mx(46, "#050d22")]]) +
    lin("Y", [[0, "#ffe7ad"], [.45, "#ffc14a"], [1, "#d98a14"]]) +
    lin("S", [[0, "#fff"], [.5, "#dfecfb"], [1, "#9fc0e8"]]) +
    lin("W", [[0, "#fff"], [1, "#dde8f6"]]) +
    lin("N", [[0, "#4b659c"], [1, "#1b2a50"]]) +
    lin("X", [[0, "#ffb39f"], [.45, "#ff6a4d"], [1, "#c43a22"]]) +
    lin("T", [[0, "#a7efc8"], [.5, "#4fcf90"], [1, "#1f8c5c"]]) +
    lin("I", [[0, "#c9d6ea"], [.35, "#fff"], [.62, "#c3d2e8"], [1, "#7f97bd"]], "x1='0' y1='0' x2='1' y2='0'") +
    rad("M", [[0, "#f3f7fd"], [.5, "#c6d5ea"], [1, "#8097bf"]], "cx='.4' cy='.05' r='1'") +
    lin("U", [[0, "#8ea5cb"], [1, "#4d6494"]], "x1='0' y1='0' x2='0' y2='1'") +
    rad("P1", [[0, "#ffd9a8"], [.5, "#ff9a5c"], [1, "#c9502a"]], "cx='.32' cy='.28' r='.85'") +
    rad("P2", [[0, "#d9ccff"], [.5, "#9b7bff"], [1, "#5a38c4"]], "cx='.32' cy='.28' r='.85'") +
    rad("P3", [[0, "#b9ffe4"], [.5, "#45d3a4"], [1, "#157f62"]], "cx='.32' cy='.28' r='.85'") +
    rad("O", [[0, "#050d22", .42], [.6, "#050d22", .2], [1, "#050d22", 0]], "cx='.5' cy='.5' r='.5'") +
    lin("B", [[0, "#fff4c4"], [1, "#fff4c400"]], "x1='0' y1='0' x2='0' y2='1'") + "</defs>";

  /* ---------- the parts ---------- */
  const shadow = (x: number, y: number, w: number, c = "sh") => G(c, E(x, y, w, w * .15, u("O")));
  const moon = () => G("sh", E(240, 341, 196, 10.5, u("O"))) + P("M20 312Q26 294 120 287T360 287T460 312Q464 330 400 337Q330 350 240 348T80 337Q16 330 20 312Z", u("U")) + F("M22.500 311Q28 295 120 289.300T360 289.300T457.500 311Q458 322 396 326Q240 340 84 326Q22 322 22.500 311Z", u("M")) + [[66, 311, 19, 4.500], [398, 309, 24, 5.500], [276, 325, 15, 3.500]].map(([x, y, a, b]) => E(x, y, a, b, "#6f87b0", 'opacity=".6"') + E(x, y + 1.6, a * .86, b * .62, "#9db2d4")).join("");
  const star = (x: number, y: number, r: number, t = 0, c = "#ffc14a") => G("tw", F(`M${x} ${y - r}Q${x + r * .16} ${y - r * .16} ${x + r} ${y}Q${x + r * .16} ${y + r * .16} ${x} ${y + r}Q${x - r * .16} ${y + r * .16} ${x - r} ${y}Q${x - r * .16} ${y - r * .16} ${x} ${y - r}Z`, c), d(t));
  const back = (b = "M58 214C20 128 92 40 196 52S330 6 402 78 470 250 392 292 116 322 58 214Z") => G("bk", F(b, mx(100, "#fff"), 'opacity=".15"')) + star(62, 74, 8, 0) + star(424, 128, 10, .9, mx(70, "#fff")) + star(330, 34, 7, 1.7) + star(28, 232, 6, 1.2, mx(70, "#fff"));
  const planet = (r: number, g: string, ring?: number) => (ring ? L(`M${-r * 1.7} ${r * .3}A${r * 1.75} ${r * .5} -14 0 1 ${r * 1.7} ${-r * .3}`, K, r * .55) + L(`M${-r * 1.7} ${r * .3}A${r * 1.75} ${r * .5} -14 0 1 ${r * 1.7} ${-r * .3}`, "#ffc14a", r * .22) : "") + C(0, 0, r, u(g)) + L(`M${-r * .55} ${-r * .28}Q${-r * .3} ${-r * .66} ${r * .05} ${-r * .68}`, "#fff", r * .16, 'opacity=".75"') + (ring ? L(`M${-r * 1.7} ${r * .3}A${r * 1.75} ${r * .5} -14 0 0 ${r * 1.7} ${-r * .3}`, K, r * .55) + L(`M${-r * 1.7} ${r * .3}A${r * 1.75} ${r * .5} -14 0 0 ${r * 1.7} ${-r * .3}`, "#ffc14a", r * .22) : "");
  /* goes round, behind and in front of what stands in the middle */
  const orbit = (cx: number, cy: number, rx: number, ry: number, T: number, ph: number, s: string) => ["ob", "of"].map((c) => `<g transform="translate(${cx} ${cy})"><g class="${c}" style="--T:${T}s;--d:${ph}s"><g class="ox" style="--x:${rx}px;--T:${T}s;--d:${ph}s"><g class="oy" style="--y:${ry}px;--T:${T}s;--d:${ph - T / 4}s">${s}</g></g></g></g>`);
  /* a key: a cap on its case */
  const key = (x: number, y: number, w: number, h: number, f: string, s = "", c = "") => at(x, y, R(0, 9, w, h + 6, 13, u("D")) + G(c, R(0, 0, w, h, 13, f) + r0(6, 5, w - 12, h - 12, 9, "#fff", 'opacity=".2"') + L(`M12 6.500H${w - 14}`, "#fff", 3, 'opacity=".65"') + s));
  const card = (w: number, h: number, s = "") => r0(5, 7, w, h, 9, K, 'opacity=".22"') + R(0, 0, w, h, 9, u("W")) + s;
  const ink = (a: number[][], c = mx(80, "#fff"), w = 4.5) => a.map(([x, y, l]) => L(`M${x} ${y}h${l}`, c, w)).join("");

  const EYES: Record<string, string> = {
    look: '<g class="bl"><rect x="88" y="90" width="14" height="28" rx="7"/><rect x="138" y="88" width="14" height="30" rx="7"/></g><path d="M110 132q10 8 20 0" class="ln"/>',
    happy: '<path class="ln" d="M84 110q11-17 23 0M133 110q11-17 23 0"/><path d="M104 124h32q-3 18-16 18t-16-18z"/>',
    worry: '<g class="bl"><circle cx="96" cy="108" r="8"/><circle cx="144" cy="108" r="8"/></g><path class="ln" d="M107 137q13-11 26 0M84 92l16-6M156 92l-16-6"/>',
    wow: '<g class="bl"><circle cx="95" cy="102" r="10"/><circle cx="145" cy="102" r="10"/></g><ellipse cx="120" cy="134" rx="8" ry="10"/>',
    sleep: '<path class="ln" d="M84 106q11 11 23 0M133 106q11 11 23 0"/><ellipse cx="120" cy="132" rx="7" ry="5.500"/>',
    dizzy: '<path class="ln" d="M87 98l16 16M103 98l-16 16M137 98l16 16M153 98l-16 16M104 136q8-8 16 0t16 0"/>',
  };
  /* the helmet of the logo, r 51, its middle at 0 0 */
  const RING = "M-7.400 134.600A129 36 0 0 0 247.400 134.600", RG = "M-9 129.600A129 36 0 0 0 249 129.600";
  const helmet = (face: string, o: { c?: string; k?: number; dy?: number; arms?: string; ring?: boolean; belt?: boolean } = {}) => `<g class="${o.c || "hd"}"><g transform="scale(.62) translate(-120 -112)">` + (o.ring === false ? "" : `<g transform="rotate(-8 120 129)" fill="none"><ellipse cx="120" cy="129" rx="129" ry="36" stroke="${K}" stroke-width="27"/><ellipse cx="120" cy="129" rx="129" ry="36" stroke="#d98a14" stroke-width="11"/></g>`) +
    (o.arms ? `<g transform="translate(120 112) scale(${1 / .62 / (o.k || 1)}) translate(0 ${-(o.dy || 0)})">${o.arms}</g>` : "") +
    [26, 184].map((x) => `<rect x="${x}" y="90" width="30" height="54" rx="12" fill="${u("A")}" stroke="${K}" stroke-width="8"/><path d="M${x + 9} 100v14" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`).join("") +
    `<circle cx="120" cy="112" r="82" fill="${u("H")}" stroke="${K}" stroke-width="8"/><path d="M160 47A76 76 0 0 1 66 166A82 82 0 0 0 160 47Z" fill="#6f9fd8" opacity=".32"/><ellipse cx="80" cy="54" rx="21" ry="9" transform="rotate(-42 80 54)" fill="#fff"/>` +
    `<rect x="59" y="65" width="122" height="93" rx="38" fill="${K}"/><rect x="64" y="69" width="112" height="84" rx="33" fill="${u("V")}"/><g class="fc" style="fill:var(--face,#fff);stroke:none">${EYES[face]}</g><path d="M73 104Q72 80 96 77H122Q90 84 84 116Q74 118 73 104Z" fill="#fff" opacity=".34"/><circle cx="162" cy="139" r="5" fill="#fff" opacity=".4"/>` +
    (o.belt === false ? "" : `<rect x="58" y="170" width="124" height="38" rx="14" fill="${u("Y")}" stroke="${K}" stroke-width="7"/><path d="M100 187v10h40v-10" fill="none" stroke="${K}" stroke-width="6.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M72 178H92" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`) +
    (o.ring === false ? "" : `<g transform="rotate(-8 120 129)" fill="none"><path d="${RING}" stroke="${K}" stroke-width="27"/><path d="${RG}" stroke="#ffc14a" stroke-width="11"/><path d="M10 146Q70 163 128 162" stroke="#fff3cf" stroke-width="4" stroke-linecap="round"/></g>`) + "</g></g>";
  const limb = (p: string, w = 17) => L(p, K, w + 9) + L(p, "#a3c3ea", w) + `<g transform="translate(-1.500 -2.500)">${L(p, "#f4f9ff", w * .58)}</g>`;
  const hand = (x: number, y: number, r = 11) => C(x, y, r, u("A")) + E(x - r * .3, y - r * .4, r * .34, r * .24, "#fff", 'opacity=".7"');
  /* o: face, l and r (arms: path, hand, class, in front), legs: stand, float, none */
  const LEG: Record<string, [string, string, number, number, number, number]> = { stand: ["M-20 106V148", "M20 106V148", -37, 145, 7, 145], float: ["M-20 94Q-22 124-34 144", "M20 94Q36 118 30 146", -54, 140, 16, 145] };
  const boot = (x: number, y: number) => R(x, y, 30, 18, 9, u("A")) + L(`M${x + 8} ${y + 5}h9`, "#fff", 3, 'opacity=".6"');
  /* the ball: middle 0 46, r 61. The arms sit in the blue side pieces (66 50) and turn there */
  const turn = (x: number) => `style="transform-box:view-box;transform-origin:${x}px 50px"`;
  const arm = (a: Arm | undefined, x: number) => (a ? G(a.c || "", limb(a.p) + "", turn(x)) : "");
  /* the part outside the shoulder once more, over the front of the ring */
  const top = (a: Arm | undefined, x: number) => (a ? G(a.c || "", `<g clip-path="${u(x < 0 ? "L" : "R")}">${limb(a.p)}</g>` + hand(a.h[0], a.h[1], a.h[2]), turn(x)) : "");
  const astro = (o: { face: string; l?: Arm; r?: Arm; legs?: string | null; head?: string }) => {
    const g = o.legs === null ? null : LEG[o.legs || "stand"];
    return (g ? G("lg", limb(g[0]) + boot(g[2], g[3])) + G("lg b", limb(g[1]) + boot(g[4], g[5])) : "") +
      G(o.head || "hd", at(0, 46, helmet(o.face, { c: "hx", k: 1.2, dy: 46, arms: arm(o.l, -66) + arm(o.r, 66) }), 1.2) + top(o.l, -66) + top(o.r, 66));
  };

  /* ---------- the scenes ---------- */
  const S: Record<string, () => string> = {
    first() {
      const lines = [[0, 74, 96], [0, 104, 96], [0, 134, 70]];
      const pad = r0(12, 16, 164, 226, 14, K, 'opacity=".18"') + R(9, 10, 160, 222, 13, u("D")) + R(5, 6, 160, 222, 13, "#c5d6ec") + R(0, 0, 160, 222, 13, u("W")) + F("M2.200 34V13Q2.200 2.200 13 2.200H147Q157.800 2.200 157.800 13V34Z", u("A")) + L("M0 35H160", K, 4.5) + L("M14 10H116", "#fff", 3, 'opacity=".55"') +
        [22, 51, 80, 109, 138].map((x) => r0(x - 5, 12, 10, 12, 5, K) + L(`M${x} 17V-6`, K, 9) + L(`M${x} 16V-5`, "#dfe8f6", 4)).join("") + F("M118 224L157.800 184V209Q157.800 219.800 147 219.800H118Z", "#c5d6ec") + P("M118 220L158 182Q126 178 118 220Z", "#fff") +
        `<g transform="translate(26 0)">${lines.map(([x, y, l], i) => L(`M${x} ${y}h${l}`, "#dbe5f3", 5) + L(`M${x} ${y}h${l}`, mx(88, "#050d22"), 5, `class="wr w${i + 1}" pathLength="1"`)).join("")}</g>`;
      const pencil = `<g transform="rotate(-65)">` + F("M0 0L-13 -34H13Z", "#f7d9ae") + F("M-4.500 -12L0 0L4.500 -12Q0 -9-4.500 -12Z", K) + P("M0 0L-13 -34H13Z", "none") + R(-13, -168, 26, 134, 3, u("A")) + r0(-10.7, -166, 6.500, 130, 0, "#fff", 'opacity=".45"') + r0(5, -166, 5.700, 130, 0, "#050d22", 'opacity=".22"') + R(-14, -182, 28, 18, 3, u("I")) + R(-13, -204, 26, 24, 8, u("X")) + "</g>";
      return back() + shadow(330, 326, 104) + shadow(103, 334, 60) + at(258, 78, `<g transform="skewX(-5)">${pad}</g>`) + G("jn", at(287, 152, pencil) + at(103, 122, astro({ face: "happy", legs: "float", l: { p: "M-66 50Q-98 64-88 108", h: [-87, 113], c: "sw" }, r: { p: "M66 48Q106 54 98 0", h: [98, -8] } })));
    },
    search() {
      const lens = L("M0 60V138", K, 24) + L("M0 66V136", "#1b2a50", 14) + L("M-3 70V130", "#6a86c0", 3.5) + `<circle r="66" fill="${K}"/><circle r="61" fill="${u("Y")}"/><circle r="52" fill="${K}"/><clipPath id="${id}c"><circle r="48"/></clipPath><g clip-path="url(#${id}c)"><circle r="48" style="fill:${mx(34, "#dff1ff")}"/>` + `<g transform="rotate(-24)">` + G("pk", P("M-24 60V8Q-24 -20 0 -20T24 8V60Z", u("P3")) + L("M-9 -20Q-14 -32-20 -32M9 -20Q14 -32 20 -32", K, 4) + C(-21, -33, 4.5, "#ffc14a") + C(21, -33, 4.5, "#ffc14a") + G("bl", E(-9, 4, 5, 7, K) + E(9, 4, 5, 7, K) + E(-7.5, 1.500, 1.700, 2, "#fff") + E(10.5, 1.500, 1.700, 2, "#fff")) + L("M-5 17Q0 22 5 17", K, 3.4)) + F("M-60 34Q0 20 60 34V60H-60Z", "#a9bddc") + L("M-60 34Q0 20 60 34", K, 4.5) + "</g></g>" + L("M-33 -14Q-26 -34-6 -37", "#fff", 7, 'opacity=".8"') + E(24, 28, 5, 3, "#fff", 'opacity=".6" transform="rotate(-40 24 28)"');
      return back() + G("fl s2", at(404, 176, card(52, 62, ink([[11, 17, 26], [11, 30, 30], [11, 43, 18]], "#c9d6ea")), 1, 12)) + G("fl s3", at(34, 78, card(46, 56, ink([[9, 15, 24], [9, 27, 28], [9, 39, 16]], "#c9d6ea")), 1, -14)) + moon() + shadow(150, 307, 60) + at(250, 236, G("sc", at(0, 0, at(0, -112, lens), 1, 24))) + at(150, 141, astro({ face: "look", l: { p: "M-66 50Q-96 66-83 114", h: [-82, 120] }, r: { p: "M66 44Q104 46 101 88", h: [100, 95] } }));
    },
    offline() {
      const plug = R(-4, -17, 40, 34, 10, u("A")) + L("M4 -10H26", "#fff", 3.500, 'opacity=".55"') + R(34, -13, 12, 26, 3, u("N")) + r0(46, -9, 17, 6, 2, "#e8eef8", `stroke="${K}" stroke-width="3"`) + r0(46, 4, 17, 6, 2, "#e8eef8", `stroke="${K}" stroke-width="3"`);
      const sock = R(-40, -20, 44, 40, 11, u("Y")) + r0(-36, -10, 14, 7, 3, K) + r0(-36, 4, 14, 7, 3, K) + L("M-18 -14H-2", "#fff", 3, 'opacity=".7"');
      const sat = L("M-38 0H38", K, 10) + [-1, 1].map((k) => at(k * 62, 0, R(-24, -21, 48, 42, 5, u("A")) + L("M-22 -7H22M-22 7H22M-8 -20V20M8 -20V20", "#fff", 2, 'opacity=".45"'))).join("") + R(-26, -28, 52, 56, 13, u("S")) + R(-15, -15, 30, 20, 6, u("N")) + G("led r", C(0, 15, 4, "#ff6a4d")) + L("M0 -28V-40", K, 6) + P("M-25 -62Q-22 -38 0 -38T25 -62Z", u("Y")) + E(0, -62, 25, 5.500, "#a8620a", `stroke="${K}" stroke-width="4"`) + L("M0 -62V-74", K, 4) + C(0, -76, 4, "#ff6a4d");
      return back() + G("fl s3", at(384, 104, sat, .86, 10)) + [0, 1, 2].map((i) => L(`M${352 - i * 11} ${20 - i * 2}Q${330 - i * 14} ${32 + i * 1} ${326 - i * 15} ${50 + i * 5}`, mx(70, "#fff"), 5, `class="wv" ${d(i * .25)}`)).join("") +
        G("dr", L("M392 128Q400 204 354 208", K, 13) + L("M392 128Q400 204 354 208", "#ffc14a", 6) + at(338, 206, sock)) + G("sp", star(282, 186, 12, 0) + star(280, 222, 9, .3, "#fff3b8") + L("M280 168l1-14M292 172l8-12M288 234l6 12", "#ffc14a", 4)) + shadow(114, 332, 60) +
        G("dl", L("M92 214Q40 244 74 282Q120 316 168 262Q196 232 178 206", K, 13) + L("M92 214Q40 244 74 282Q120 316 168 262Q196 232 178 206", mx(80, "#fff"), 6) + at(200, 196, plug) + at(112, 106, G("tl", astro({ face: "worry", legs: "float", l: { p: "M-66 50Q-106 56-99 6", h: [-98, 0], c: "sw" }, r: { p: "M66 44Q100 46 91 84", h: [90, 90] } }))));
    },
    error() {
      const rocket = P("M-30 -52L-58 -86V-36L-28 -10Z", u("X")) + P("M30 -52L58 -86V-36L28 -10Z", u("X")) + R(-17, -106, 34, 18, 5, u("N")) + P("M0 74Q-34 34-34 -26Q-34 -66-22 -92H22Q34 -66 34 -26Q34 34 0 74Z", u("S")) + F("M17 -90H22Q34 -66 34 -26Q34 30 4 70Q26 10 24 -40Q23 -72 17 -90Z", "#6f9fd8", 'opacity=".4"') + P("M0 74Q-23 47-30.500 14H30.500Q23 47 0 74Z", u("X")) + C(0, -34, 17, u("N")) + `<circle cx="0" cy="-34" r="11.500" fill="${u("V")}"/>` + L("M-7 -37Q-5 -43 1 -43", "#fff", 3, 'opacity=".8"') + L("M-24 -60Q-28 -40-27 -16", "#fff", 4, 'opacity=".9"') + L("M14 -8l6 9-8 6 7 9", K, 3);
      const puff = (x: number, y: number, r: number, t: number) => G("pf", C(x, y, r, "#dbe5f3") + E(x - r * .3, y - r * .35, r * .4, r * .28, "#fff"), d(t));
      const lip = P("M82 303Q92 314 150 314T218 303Q230 312 220 322Q150 336 80 322Q70 312 82 303Z", "#c3d2e8") + L("M84 318Q150 330 214 318", "#8fa6cc", 3.500, 'opacity=".7"');
      return back() + puff(192, 104, 17, 0) + puff(210, 96, 13, 1.1) + puff(180, 92, 15, 2.2) + moon() + E(150, 303, 68, 12, "#33466f", `stroke="${K}" stroke-width="4.500"`) + G("wb", at(158, 238, rocket, 1.02, 13)) + lip + [[78, 300, 8], [232, 316, 7], [64, 312, 5]].map(([x, y, r]) => C(x, y, r, u("M")) + E(x - r * .3, y - r * .4, r * .35, r * .22, "#fff")).join("") +
        shadow(340, 306, 60) + at(340, 141, astro({ face: "dizzy", head: "sk", l: { p: "M-66 50Q-96 66-83 114", h: [-82, 120] }, r: { p: "M66 48Q122 22 58 -6", h: [50, -8], c: "scr", f: 1 } })) + G("fl s2", at(250, 92, key(-24, -24, 48, 46, u("Y"), L("M24 11V26", K, 7) + L("M24 36.200v.1", K, 8))));
    },
    trash() {
      const lid = E(0, 4, 70, 14, K) + P("M-68 0Q-64 -24 0 -26T68 0Q40 14 0 14T-68 0Z", u("I")) + P("M-16 -25V-34Q-16 -41-9 -41H9Q16 -41 16 -34V-25", "none") + L("M-44 -10Q-24 -17 4 -18", "#fff", 5, 'opacity=".9"');
      const front = P("M-64 0Q0 26 64 0L53 116Q0 138-53 116Z", u("I")) + [-34, -12, 12, 34].map((x) => L(`M${x} ${26 - Math.abs(x) * .16}L${x * .84} ${108 - Math.abs(x) * .06}`, "#5f7aa8", 6) + L(`M${x + 3} ${27 - Math.abs(x) * .16}L${x * .84 + 3} ${107 - Math.abs(x) * .06}`, "#fff", 2.200, 'opacity=".7"')).join("");
      const ball = P("M-19 5Q-23 -4-15 -9Q-13 -19-3 -17Q5 -23 12 -15Q22 -13 19 -3Q24 6 14 11Q9 20 0 16Q-11 21-14 12Q-21 12-19 5Z", u("W")) + L("M-13 -7Q-5 -9-3 -1M4 -14Q3 -7 11 -5M-9 9Q-2 4 3 9M8 3Q12 5 11 9", "#a9bcd8", 2.800);
      const ring = (s: string) => G("pe", at(240, 142, `<g transform="scale(.62) translate(-120 -112) rotate(-8 120 129)" fill="none">${s}</g>`)), arms = ([[-1, "l"], [1, "r"]] as [number, string][]).map(([k, c]) => [limb(`M${k * 56} 4C${k * 98} 0 ${k * 100} 44 ${k * 51} 65`), c]);
      const inCan = (s: string) => `<g clip-path="url(#${id}t)">${G("pe", s)}</g>`;
      return back() + moon() + shadow(240, 318, 82) + ring(`<ellipse cx="120" cy="129" rx="129" ry="36" stroke="${K}" stroke-width="27"/><ellipse cx="120" cy="129" rx="129" ry="36" stroke="#d98a14" stroke-width="11"/>`) + at(240, 200, E(0, 0, 66, 17, u("N"), `stroke="${K}" stroke-width="4.500"`), .92) + `<clipPath id="${id}t"><path d="M0 -40H480V200H301Q240 224 179 200H0Z"/></clipPath>` + inCan(at(240, 142, helmet("look", { ring: false, c: "hx" })) + at(240, 91, G("ld", lid), .92, -7)) + at(240, 200, front, .92) +
        ring(`<path d="${RING}" stroke="${K}" stroke-width="27"/><path d="${RG}" stroke="#ffc14a" stroke-width="11"/><path d="M10 146Q70 163 128 162" stroke="#fff3cf" stroke-width="4" stroke-linecap="round"/>`) + G("ar", at(240, 142, arms.map(([a, c]) => `<g clip-path="${u(c)}">${a}</g>`).join(""))) + hand(189, 207, 13.5) + hand(291, 207, 13.5) + G("rl", at(384, 298, ball, .95)) + G("fl s3", at(96, 116, ball, .7, 20)) + G("fl s2", at(394, 146, ball, .55, -10));
    },
    lessons() {
      const [b1, f1] = orbit(240, 78, 104, 26, 7, 0, at(0, 0, planet(15, "P2"))), [b2, f2] = orbit(240, 78, 62, 15, 4.6, -1.5, at(0, 0, planet(10, "P3"))), [b3, f3] = orbit(240, 78, 142, 36, 10, -6, at(0, 0, planet(12, "P1", 1)));
      const page = (k: number) => `<g transform="scale(${k} 1)">` + P("M0 14Q50 -14 132 2V74Q52 58 0 84Z", u("W")) + ink([[22, 26, 0]]) + L("M22 27Q54 12 108 17M22 43Q54 28 108 33M22 59Q50 46 84 47", mx(60, "#fff"), 5) + "</g>";
      return back() + shadow(240, 330, 150) + b3 + b1 + b2 + G("pu", C(240, 78, 25, u("Y")) + E(231, 69, 8, 5, "#fff", 'opacity=".8" transform="rotate(-30 231 69)"')) + f2 + f1 + f3 + at(240, 138, astro({ face: "look", head: "rd", legs: null, l: { p: "M-66 50Q-112 60-114 124", h: [-114, 140] }, r: { p: "M66 50Q112 60 114 124", h: [114, 140] } })) + [-1, 1].map((k) => at(240, 0, limb(`M${k * 34} 290L${k * 42} 324`) + boot(k * 42 - 15, 319))).join("") + at(240, 232, P("M-140 14V84Q-60 68 0 98Q60 68 140 84V14L132 6H-132Z", u("A")) + page(-1) + G("tn", page(1)) + page(1) + L("M0 14V84", K, 4.5)) + at(240, 180, hand(-118, 100, 12.5) + hand(118, 100, 12.5), .98);
    },
    quiz() {
      const cup = L("M-40 -78Q-72 -78-64 -48Q-58 -26-30 -26M40 -78Q72 -78 64 -48Q58 -26 30 -26", K, 16) + L("M-40 -78Q-72 -78-64 -48Q-58 -26-30 -26M40 -78Q72 -78 64 -48Q58 -26 30 -26", "#e09a22", 7) + P("M-12 -8H12V14H-12Z", u("Y")) + P("M-46 -96H46Q46 -4 0 -4T-46 -96Z", u("Y")) + F("M24 -93H43Q42 -14 6 -7Q30 -36 24 -93Z", "#a8620a", 'opacity=".35"') + L("M-34 -84Q-33 -50-20 -30", "#fff", 7, 'opacity=".8"') + E(0, -96, 46, 8, "#a8620a", `stroke="${K}" stroke-width="4.500"`) + F("M0 -74l6.500 13 14.500 2-10.500 10 2.500 14.500L0 -41.300l-13 6.800 2.500-14.500L-21 -59l14.500-2Z", "#fff") + R(-30, 14, 60, 15, 5, u("N"));
      const bits = ([[70, "#ff6a4d", 0], [118, "#4fcf90", .7], [176, "#ffc14a", 1.5], [236, "#9b7bff", .35], [292, "#ffc14a", 2], [350, "#ff6a4d", 1.1], [404, "#4fcf90", 1.8]] as [number, string, number][]).map(([x, c, t], i) => G("cf", r0(x, -14, i % 2 ? 8 : 12, i % 2 ? 14 : 8, 2, c), d(t))).join("");
      return back() + bits + moon() + shadow(136, 312, 84) + at(136, 238, key(-56, 0, 112, 60, u("S"), `<text x="56" y="43" text-anchor="middle" style="font:800 34px Inter,system-ui,sans-serif;fill:${K}">1</text>`)) + G("hp", at(136, 208, cup)) + shadow(256, 318, 48) + at(256, 270, key(-40, 0, 80, 40, u("X"), `<text x="40" y="32" text-anchor="middle" style="font:800 30px Inter,system-ui,sans-serif;fill:#fff">?</text>`, "kp")) + shadow(368, 310, 60) + at(368, 145, G("jy", astro({ face: "happy", r: { p: "M66 50Q100 54 93 8", h: [92, 2], c: "sw" }, l: { p: "M-66 50Q-100 64-89 108", h: [-87, 114], c: "ps2" } })));
    },
    gone() {
      const ufo = E(0, 22, 40, 10, "#fff4c4") + P("M-34 -8Q-34 -46 0 -46T34 -8Z", u("V")) + L("M-22 -18Q-20 -35-5 -38", "#fff", 5, 'opacity=".75"') + G("bl", E(-8, -25, 4, 6.500, "#fff") + E(9, -25, 4, 6.500, "#fff")) + P("M-84 8Q-60 -14 0 -14T84 8Q60 30 0 30T-84 8Z", u("I")) + L("M-60 2Q-30 -7 8 -7", "#fff", 4, 'opacity=".9"') + [-56, -20, 20, 56].map((x, i) => G("led", C(x, 12 + (Math.abs(x) < 30 ? 5 : 0), 5.500, i % 2 ? "#ff6a4d" : "#ffc14a"), d(i * .3))).join("");
      const pg = card(58, 72, ink([[12, 18, 24], [12, 32, 34], [12, 46, 34], [12, 58, 18]])), beam = F("M282 96L232 304Q312 326 392 304L342 96Z", "#fff0b0", 'opacity=".3"') + F("M290 96L262 306Q312 316 362 306L334 96Z", "#fff0b0", 'opacity=".22"');
      return back() + moon() + G("bm", beam + E(312, 306, 78, 13, "#fff4c4", 'opacity=".55"')) + G("ab", at(312, 196, `<g transform="translate(-29 -36)">${pg}</g>`)) + G("uf", at(312, 72, ufo)) + shadow(126, 310, 60) + at(126, 145, astro({ face: "wow", head: "up", l: { p: "M-66 50Q-106 56-99 6", h: [-98, 0], c: "sw" }, r: { p: "M66 50Q108 54 108 8", h: [109, 2], c: "pt" } }));
    },
    away() {
      const rk = `<g transform="rotate(90)">` + G("fm", P("M-9 30Q0 62 9 30Z", "#ffc14a") + F("M-4.500 31Q0 48 4.500 31Z", "#fff3cf")) + P("M-13 12L-27 30V38L-10 30Z", u("X")) + P("M13 12L27 30V38L10 30Z", u("X")) + P("M0 -40Q19 -16 16 30H-16Q-19 -16 0 -40Z", u("S")) + F("M5 -33Q19 -14 16 28H8Q12 -10 5 -33Z", "#6f9fd8", 'opacity=".4"') + P("M0 -40Q9 -29 13 -14H-13Q-9 -29 0 -40Z", u("X")) + C(0, 2, 7, u("V")) + "</g>";
      const parcel = R(-15, -13, 30, 26, 4, u("Y")) + L("M0 -12V12", K, 4) + L("M-10 -7H-5", "#fff", 3);
      return back() + at(84, 262, planet(56, "P3") + F("M-40 -14Q-20 -34-2 -18T10 8Q-14 18-24 6T-40 -14ZM14 -40Q34 -34 38 -16Q24 -10 18 -22Z", "#157f62", 'opacity=".5"')) + L("M96 196A150 150 0 0 1 330 128", mx(70, "#fff"), 4.5, 'stroke-dasharray="2 13" opacity=".9"') + G("tr", at(208, 90, `<g transform="rotate(4)">${L("M-34 0H-74", K, 8)}${L("M-34 0H-74", "#ffc14a", 3.5)}${at(-84, 0, parcel, 1.05)}${rk}</g>`)) + shadow(352, 326, 78) + at(352, 262, key(-74, 0, 148, 42, u("A"), L("M50 16v9h48v-9", "#fff", 5))) + at(352, 145, astro({ face: "happy", legs: null, l: { p: "M-66 50Q-106 56-99 6", h: [-98, 0], c: "hi" }, r: { p: "M66 44Q104 50 82 98", h: [78, 105] } })) + at(352, 145, limb("M-28 112L-48 115") + limb("M28 112L48 115") + R(-74, 105, 28, 20, 9, u("A")) + R(46, 105, 28, 20, 9, u("A")));
    },
    quiet() {
      const H = [38, 62, 46, 84, 56], z = (x: number, y: number, s: number, t: number) => G("zz", L(`M${x} ${y}h${s}l${-s} ${s}h${s}`, mx(76, "#fff"), 5), d(t));
      return back() + shadow(240, 322, 170) + H.map((h, i) => { const x = 74 + i * 68; return G("ba", at(x, 312 - h, key(0, 0, 60, h - 6, i === 3 ? u("A") : u("S"))), d(i * .35)); }).join("") + G("ba", at(308, 170, G("br", helmet("sleep", { arms: limb("M-55 2Q-82 12-73 48") + limb("M55 0Q84 8 73 46") }) + `<g clip-path="${u("l")}">${limb("M-55 2Q-82 12-73 48")}</g><g clip-path="${u("r")}">${limb("M55 0Q84 8 73 46")}</g>` + hand(-72, 53) + hand(72, 51)) + limb("M-17 60V76") + limb("M17 60V76") + boot(-34, 76) + boot(4, 76), .95, 5), d(1.05)) + z(366, 128, 13, 0) + z(388, 102, 17, .8) + z(414, 70, 21, 1.6) + G("fl s3", at(118, 128, `<circle r="33" fill="${K}"/><circle r="28" fill="${u("Y")}"/><circle r="21" fill="#fff"/>` + G("mn", L("M0 0V-13", K, 4)) + G("hr", L("M0 0H9", K, 4)) + `<circle r="3" fill="${K}"/>`));
    },
    chat() {
      const b1 = P("M14 0H116Q130 0 130 14V56Q130 70 116 70H50L26 90V70H14Q0 70 0 56V14Q0 0 14 0Z", u("A")) + L("M16 9H92", "#fff", 4, 'opacity=".5"') + [38, 65, 92].map((x, i) => G("ty", `<circle cx="${x}" cy="37" r="7.500" style="fill:var(--face,#fff)"/>`, d(i * .18))).join("");
      const b2 = P("M14 0H92Q106 0 106 14V44Q106 58 92 58H84V76L62 58H14Q0 58 0 44V14Q0 0 14 0Z", u("W")) + ink([[20, 22, 64], [20, 37, 42]]);
      return back() + shadow(232, 326, 70) + G("fl", at(232, 162, astro({ face: "happy", legs: "float", l: { p: "M-66 50Q-106 56-99 6", h: [-98, 0], c: "hi" }, r: { p: "M66 46Q100 66 116 38", h: [119, 32] } }))) + G("po", at(312, 44, `<g transform="translate(5 7)" opacity=".2">${F("M14 0H116Q130 0 130 14V56Q130 70 116 70H14Q0 70 0 56V14Q0 0 14 0Z", K)}</g>` + b1)) + G("po q", at(30, 78, b2));
    },
  };
  let n = 0;
  const scene = (k: string) => { id = "s" + ++n + "-"; return `<svg class="sts" opacity="0" viewBox="0 0 480 352" aria-hidden="true" focusable="false">${defs()}${S[k]()}</svg>`; };
  const CSS = "/shared/styles/state-art.css";
  customElements.define("hub-art", class extends HTMLElement {
    connectedCallback() {
      const root = this.getRootNode() as Document | ShadowRoot, to = root === document ? document.head : root as ShadowRoot, k = this.getAttribute("name") || ""; if (!S[k]) return;
      if (!to.querySelector(`link[href="${CSS}"]`)) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = CSS; to.append(l); } this.innerHTML = scene(k);
    }
  });
})();
