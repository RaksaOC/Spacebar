/* The 3D keyboard of the on-screen keyboard (public/features/keyboard). mount(host, state, on) -> { key(code, down), lit(code, on), set(state), fit(), end() }.
   One key is one unit wide. The board is laid flat into one picture for the letters, so a key finds its own by where it stands. It only draws while something moves. */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/* what each profile is shaped like. h: how high each row is (F keys, numbers, Q, A, Z, Space), t: how much its top leans towards you in degrees, in: how much narrower the top is on each side [x, z],
   back: how far the top sits back, r: corner of the top, d: how deep it is hollowed ("c" along the key, "s" like a bowl), out: how much the walls bulge, gloss: how rough */
const SHAPES = {
  space: { h: [.5, .5, .48, .46, .46, .46], t: [6, 6, 4, 1, -2, -2], in: [.12, .115], back: .03, r: .09, d: ["c", .018], out: 0, rough: .58 },
  cherry: { h: [.5, .5, .43, .39, .4, .4], t: [9, 9, 6, 1, -4, -4], in: [.155, .11], back: .045, r: .08, d: ["c", .05], out: 0, rough: .66 },
  oem: { h: [.6, .6, .52, .47, .47, .46], t: [11, 10, 6, 1, -4, -4], in: [.155, .115], back: .05, r: .07, d: ["c", .055], out: 0, rough: .55 },
  sa: { h: [.88, .88, .76, .72, .76, .76], t: [14, 13, 7, 0, -7, -7], in: [.15, .14], back: .02, r: .17, d: ["s", .085], out: .035, rough: .28 },
  mt3: { h: [.84, .84, .7, .64, .68, .68], t: [15, 14, 8, 1, -7, -7], in: [.12, .11], back: .02, r: .07, d: ["s", .14], out: .01, rough: .7 },
  kat: { h: [.68, .68, .6, .56, .58, .58], t: [10, 9, 5, 0, -5, -5], in: [.14, .13], back: .02, r: .19, d: ["s", .06], out: .03, rough: .66 },
  dsa: { h: [.42, .42, .42, .42, .42, .42], t: [0, 0, 0, 0, 0, 0], in: [.16, .16], back: 0, r: .15, d: ["s", .065], out: .015, rough: .64 },
  xda: { h: [.46, .46, .46, .46, .46, .46], t: [0, 0, 0, 0, 0, 0], in: [.095, .095], back: 0, r: .12, d: ["s", .028], out: .01, rough: .68 },
  mda: { h: [.55, .55, .47, .42, .45, .45], t: [10, 9, 5, 0, -5, -5], in: [.11, .11], back: .01, r: .2, d: ["s", .035], out: .025, rough: .66 },
  low: { h: [.15, .15, .15, .15, .15, .15], t: [0, 0, 0, 0, 0, 0], in: [.025, .025], back: 0, r: .12, d: ["s", .012], out: 0, rough: .6 },
  pudding: { h: [.6, .6, .52, .47, .47, .46], t: [11, 10, 6, 1, -4, -4], in: [.15, .12], back: .045, r: .08, d: ["c", .045], out: .01, rough: .4 },
  type: { h: [.2, .2, .2, .2, .2, .2], t: [0, 0, 0, 0, 0, 0], in: [.055, .055], back: 0, r: 9, d: ["s", .05], out: 0, rough: .25 },
};
const GAP = .03, LIFT = .3, TRAVEL = .19, HITS = 12;

/* the points round a rounded rectangle, the same number for every size */
function ring(hw, hd, r, nx, nz) {
  r = Math.min(r, hw, hd); const P = [], c = 6, side = (x0, z0, x1, z1, n) => { for (let i = 1; i < n; i++) P.push([x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n]); }, turn = (cx, cz, a) => { for (let i = 0; i <= c; i++) { const b = a + i / c * Math.PI / 2; P.push([cx + Math.cos(b) * r, cz + Math.sin(b) * r]); } };
  turn(hw - r, hd - r, 0); side(hw - r, hd, r - hw, hd, nx); turn(r - hw, hd - r, Math.PI / 2); side(-hw, hd - r, -hw, r - hd, nz); turn(r - hw, r - hd, Math.PI); side(r - hw, -hd, hw - r, -hd, nx); turn(hw - r, r - hd, Math.PI * 1.5); side(hw, r - hd, hw, hd - r, nz); return P;
}
function skin(rings) { /* rings of [x, y, z, h]: closed round, one after another; the last one is closed with a point */
  const n = rings[0].length, pos = [], hi = [], ix = []; rings.forEach((R) => R.forEach((p) => { pos.push(p[0], p[1], p[2]); hi.push(p[3]); }));
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("aH", new THREE.Float32BufferAttribute(hi, 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
function cap(k, S) {
  const hw = k.w / 2 - GAP, hd = k.h / 2 - GAP, H = S.h[k.r] * (k.h < 1 ? .9 : 1), lean = Math.tan(S.t[k.r] * Math.PI / 180), tw = hw - S.in[0], td = hd - S.in[1], bar = k.c === "Space", nx = Math.ceil(7 * Math.max(1, k.w)), nz = 7, f = Math.min(.05, H * .3), ph = S.d[1];
  const top = (x, z) => { const a = Math.max(-1, Math.min(1, x / tw)), b = Math.max(-1, Math.min(1, (z + S.back) / td)); return H + (bar ? .035 * (1 - b * b) : -(z + S.back) * -lean * -1 - (S.d[0] === "c" ? ph * (1 - a * a) : ph * (1 - (a * a + b * b) / 2))); };
  const R = [], at = (w, d, r, z0, y, h) => ring(w, d, r, nx, nz).map((p) => { const z = p[1] - z0; return [p[0], typeof y === "number" ? y : y(p[0], z), z, h]; });
  const base = S.r > 1 ? 9 : .08; R.push(at(hw - .015, hd - .015, base, 0, 0, 0)); const N = 7;
  for (let i = 0; i <= N; i++) { const q = i / N, b = S.out * Math.sin(q * Math.PI), w = hw + (tw + f * .55 - hw) * q + b, d = hd + (td + f * .55 - hd) * q + b, r = S.r > 1 ? 9 : .08 + (Math.min(S.r, tw, td) + f * .5 - .08) * q; R.push(at(w, d, r, S.back * q, (x, z) => (top(x, z) - f) * q, q * .9)); }
  for (let i = 1; i <= 4; i++) { const a = i / 4 * Math.PI / 2, o = f * .55 * Math.cos(a); R.push(at(tw + o, td + o, Math.min(S.r, tw, td) + o, S.back, (x, z) => top(x, z) - f * (1 - Math.sin(a)), .9 + i * .025)); }
  for (const s of [.93, .82, .66, .48, .3, .14, .001]) R.push(at(tw * s, td * s, Math.min(S.r, tw, td) * s, S.back, top, 1.1)); return skin(R);
}
/* the metal round a typewriter's key */
function hoop(k) { const hw = k.w / 2 - GAP, hd = k.h / 2 - GAP, R = [], nx = Math.ceil(7 * Math.max(1, k.w)); for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 1.3 - .5, w = hw - .035 + Math.cos(a) * .045, d = hd - .035 + Math.cos(a) * .045; R.push(ring(w, d, 9, nx, 7).map((p) => [p[0], .13 + Math.sin(a) * .085, p[1], 1])); } return skin(R); }

/* the outline of what the keys cover, to leave open in the case: on a net of quarter keys */
function holes(keys) {
  const Q = 4, x0 = Math.min(...keys.map((k) => k.x)), y0 = Math.min(...keys.map((k) => k.y)), on = new Set(), id = (x, y) => x + "," + y; keys.forEach((k) => { for (let x = Math.round((k.x - x0) * Q); x < Math.round((k.x + k.w - x0) * Q); x++) for (let y = Math.round((k.y - y0) * Q); y < Math.round((k.y + k.h - y0) * Q); y++) on.add(id(x, y)); });
  const next = new Map(), add = (a, b) => { const k = id(...a); if (!next.has(k)) next.set(k, []); next.get(k).push(b); }; on.forEach((s) => { const [x, y] = s.split(",").map(Number); if (!on.has(id(x, y - 1))) add([x, y], [x + 1, y]); if (!on.has(id(x + 1, y))) add([x + 1, y], [x + 1, y + 1]); if (!on.has(id(x, y + 1))) add([x + 1, y + 1], [x, y + 1]); if (!on.has(id(x - 1, y))) add([x, y + 1], [x, y]); });
  const out = []; while (next.size) { const first = next.keys().next().value, P = []; let p = first.split(",").map(Number); for (;;) { const k = id(...p), l = next.get(k); if (!l) break; P.push(p); const n = l.pop(); if (!l.length) next.delete(k); p = n; } const C = P.filter((q, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; return (a[0] - q[0]) * (b[1] - q[1]) !== (a[1] - q[1]) * (b[0] - q[0]); }); out.push(C.map((q) => [q[0] / Q + x0, q[1] / Q + y0])); } return out;
}
function rounded(P, r, T = THREE.Path) { const s = new T(); P.forEach((q, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], to = (t) => { const l = Math.hypot(t[0] - q[0], t[1] - q[1]), m = Math.min(r, l / 2) / l; return [q[0] + (t[0] - q[0]) * m, q[1] + (t[1] - q[1]) * m]; }, u = to(a), v = to(b); if (i) s.lineTo(...u); else s.moveTo(...u); s.quadraticCurveTo(q[0], q[1], ...v); }); s.closePath(); return s; }

const GLSL = `uniform int uMode;uniform float uT;uniform vec3 uGlow;uniform vec3 uHits[${HITS}];
vec3 kbGlow(vec2 p){if(uMode==0)return vec3(0.);if(uMode==1)return uGlow;if(uMode==2)return uGlow*(.08+.92*(.5+.5*sin(uT*1.9)));
if(uMode==3){vec3 k=abs(fract(vec3(p.x*.055-uT*.14)+vec3(1.,.6667,.3333))*6.-3.)-1.;k=clamp(k,0.,1.);return k*k;}
float s=.05;for(int i=0;i<${HITS};i++){float a=uT-uHits[i].z;if(a<0.||a>3.)continue;float d=distance(p,uHits[i].xy);s+=uMode==4?1.5*exp(-d*d*.9)*exp(-a*2.4):1.4*exp(-pow((d-a*8.)*1.5,2.))*exp(-a*1.5);}return uGlow*s;}`;

export function mount(host, state, on) {
  const cv = document.createElement("canvas"), rn = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: "low-power" }); host.appendChild(cv); cv.setAttribute("aria-hidden", "true");
  rn.toneMapping = THREE.NeutralToneMapping; rn.shadowMap.enabled = true; const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(15, 1, 1, 600), pm = new THREE.PMREMGenerator(rn), env = pm.fromScene(new RoomEnvironment(), .04); scene.environment = env.texture; scene.environmentIntensity = .62; pm.dispose();
  const sun = new THREE.DirectionalLight(0xffffff, 2.1), all = new THREE.Group(); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3; scene.add(sun, sun.target, all);
  const U = { uMode: { value: 0 }, uT: { value: 0 }, uGlow: { value: new THREE.Color() }, uHits: { value: Array.from({ length: HITS }, () => new THREE.Vector3(0, 0, -99)) } };
  let st = state, keys = new Map(), junk = [], held = new Set(), led = new Set(), yaw = 0, pitch = 47, raf = 0, t0 = performance.now(), prev = 0, hit = 0, gone = false, box = null, drag = null, half = [1, 1];
  const keep = (x) => { junk.push(x); return x; };
  /* the light of the board, shining on what is near the plate */
  function shine(m, how) { m.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float aH;varying float vH;varying vec2 vP;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvH=" + (how === "cap" || how === "pudding" ? "aH" : "0.") + ";vP=(modelMatrix*vec4(position,1.)).xz;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vH;varying vec2 vP;\n" + GLSL).replace("#include <map_fragment>", "#include <map_fragment>\n" + (how === "pudding" ? "diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93),(1.-smoothstep(.93,.97,vH))*.74);" : "") + (how === "cap" || how === "pudding" ? "diffuseColor.rgb*=mix(.22,1.,smoothstep(-.1,.62,vH));" : "")).replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance+=kbGlow(vP)*" + ({ cap: "pow(1.-clamp(vH,0.,1.),2.2)*.5", pudding: "(1.-smoothstep(.93,.97,vH))*(.3+.5*(1.-vH))", plate: "1.15", frost: ".22" })[how] + ";"); }; m.customProgramCacheKey = () => "kb-" + how; return m; }

  function letters() { /* the whole board as a flat picture */
    const B = st.board, D = Math.min(150, 4000 / B.w), c = document.createElement("canvas"), x = c.getContext("2d"), S = SHAPES[st.profile] || SHAPES.space, fam = (getComputedStyle(host).fontFamily || "system-ui") + ',"Khmer UI","Noto Sans Khmer","Khmer Sangam MN",sans-serif'; c.width = B.w * D; c.height = B.h * D; x.textBaseline = "middle";
    B.keys.forEach((k) => {
      const [face, ink] = st.caps[st.kind(k.c)]; x.fillStyle = face; x.fillRect(k.x * D - 1, k.y * D - 1, k.w * D + 2, k.h * D + 2); if (st.show === "blank") return; const [a, b] = st.legend(k.c); if (!a) return; x.fillStyle = ink;
      const L = k.x + S.in[0] + .1, W = k.w - 2 * S.in[0] - .2, T = k.y + S.in[1] - S.back + .1, H = k.h - 2 * S.in[1] - .2, mid = st.show === "centre" || st.profile === "type", word = a.length > 2 && !/^◌/.test(a) || /^F\d/.test(k.c) || st.kind(k.c) === 1 || k.c === "Escape", put = (t, size, px, py, al, room) => { x.font = `${size < .21 ? 700 : 600} ${size * D}px ${fam}`; const w = x.measureText(t).width; if (w > room * D) x.font = `700 ${size * D * room * D / w}px ${fam}`; x.textAlign = al; x.fillText(t, px * D, py * D); };
      if (word) { const one = [...a].length === 1, s = one ? .27 : .18; put(a, Math.min(s, H * .9), mid ? k.x + k.w / 2 : L, T + H / 2, mid ? "center" : "left", W); }
      else if (b) { if (mid) { put(b, .2, L, T + H / 2, "left", W * .45); put(a, .25, L + W, T + H / 2, "right", W * .5); } else { put(b, .2, L, T + .09, "left", W); put(a, .23, L, T + H - .1, "left", W); } }
      else put(a, mid ? .32 : .29, mid ? k.x + k.w / 2 : L, mid ? T + H / 2 : T + .15, mid ? "center" : "left", W);
    });
    const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function grain() { const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = c.height = 512; x.fillStyle = "#8f5a34"; x.fillRect(0, 0, 512, 512); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 260; i++) { const y = r() * 512, h = .6 + r() * 3.2, a = 3 + r() * 9; x.strokeStyle = r() > .45 ? `rgba(52,24,8,${.05 + r() * .2})` : `rgba(240,190,130,${.04 + r() * .13})`; x.lineWidth = h; x.beginPath(); for (let q = -8; q <= 520; q += 24) x.lineTo(q, y + Math.sin(q / 512 * Math.PI * 2 + i % 3) * a); x.stroke(); } const t = keep(new THREE.CanvasTexture(c)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(.16, .3); return t; }

  function build(pop) {
    junk.forEach((x) => x.dispose()); junk = []; all.clear(); const was = keys; keys = new Map(); const B = st.board, S = SHAPES[st.profile] || SHAPES.space, low = st.profile === "low", lift = low ? .2 : LIFT, face = letters();
    const skinM = keep(shine(new THREE.MeshPhysicalMaterial({ map: face, roughness: S.rough, clearcoat: st.profile === "sa" ? .35 : 0, clearcoatRoughness: .3 }), st.profile === "pudding" ? "pudding" : "cap")), steel = keep(new THREE.MeshStandardMaterial({ color: 0xd9dde2, metalness: 1, roughness: .22 })), under = keep(new THREE.MeshStandardMaterial({ color: 0x1c1d21, roughness: .6 })), colour = new THREE.Color(st.boxColor), dim = Math.max(colour.r, colour.g, colour.b) < .03;
    const caseM = st.box === "metal" ? new THREE.MeshPhysicalMaterial({ color: colour.clone().lerp(new THREE.Color(0xc8ccd2), dim ? .16 : .3), metalness: .95, roughness: .34 }) : st.box === "frosted" ? shine(new THREE.MeshPhysicalMaterial({ color: colour.clone().lerp(new THREE.Color(0xffffff), .45), roughness: .32, transparent: true, opacity: .5, clearcoat: .6, clearcoatRoughness: .4 }), "frost") : st.box === "wood" ? new THREE.MeshPhysicalMaterial({ map: grain(), roughness: .5, clearcoat: .25, clearcoatRoughness: .45 }) : new THREE.MeshStandardMaterial({ color: colour, roughness: .55 }); keep(caseM);
    const plateM = keep(shine(new THREE.MeshStandardMaterial({ color: st.box === "none" ? colour.clone().lerp(new THREE.Color(0x9aa0a8), .25) : 0x101114, metalness: st.box === "none" ? .8 : 0, roughness: st.box === "none" ? .4 : .8 }), "plate"));
    /* a board in two halves has two of everything */
    const parts = new Map(); B.keys.forEach((k) => { const p = (k.t || 0) + ":" + (k.px || 0); if (!parts.has(p)) parts.set(p, []); parts.get(p).push(k); }); const rim = st.box === "none" ? .14 : .34, floor = st.box === "none" ? -.12 : low ? -.3 : -.55, brim = low ? .2 : .4; half = [B.w / 2 + rim, B.h / 2 + rim]; box = { lo: floor, hi: lift + Math.max(...S.h) };
    parts.forEach((L) => {
      const k0 = L[0], hub = new THREE.Group(), g = new THREE.Group(), px = k0.t ? k0.px : 0, pz = k0.t ? k0.py : 0; hub.position.set(px - B.w / 2, 0, pz - B.h / 2); hub.rotation.y = -(k0.t || 0) * Math.PI / 180; g.position.set(-px, 0, -pz); hub.add(g); all.add(hub);
      const x0 = Math.min(...L.map((k) => k.x)) - rim, x1 = Math.max(...L.map((k) => k.x + k.w)) + rim, y0 = Math.min(...L.map((k) => k.y)) - rim, y1 = Math.max(...L.map((k) => k.y + k.h)) + rim, edge = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], solid = (m, o, y, cut) => { const s = rounded(edge, .38, THREE.Shape); if (cut) holes(L).forEach((h) => s.holes.push(rounded(h, .07))); const e = keep(new THREE.ExtrudeGeometry(s, { bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelOffset: -.05, bevelSegments: 4, curveSegments: 8, ...o })), q = new THREE.Mesh(e, m); q.rotation.x = Math.PI / 2; q.position.y = y; q.castShadow = q.receiveShadow = true; g.add(q); return q; };
      if (st.box === "none") solid(plateM, { depth: .04, bevelThickness: .03, bevelSize: .03, bevelOffset: -.03 }, -.03);
      else { solid(caseM, { depth: brim - floor - .1 - .06 }, brim - .05, true); const p = keep(new THREE.PlaneGeometry(x1 - x0 - .3, y1 - y0 - .3)), q = new THREE.Mesh(p, plateM); q.rotation.x = -Math.PI / 2; q.position.set((x0 + x1) / 2, 0, (y0 + y1) / 2); q.receiveShadow = true; g.add(q); }
      const made = new Map(), sw = keep(new THREE.BoxGeometry(.7, lift * .82, .7)), many = new THREE.InstancedMesh(sw, under, L.length); g.add(many);
      L.forEach((k, i) => {
        const id = [k.w, k.h, k.r, k.c === "Space"].join(), base = made.get(id) || cap(k, S); made.set(id, base); const e = keep(base.clone()), P = e.attributes.position, uv = new Float32Array(P.count * 2); for (let j = 0; j < P.count; j++) { uv[j * 2] = (k.x + k.w / 2 + P.getX(j)) / B.w; uv[j * 2 + 1] = 1 - (k.y + k.h / 2 + P.getZ(j)) / B.h; } e.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
        const m = new THREE.Mesh(e, skinM); m.castShadow = m.receiveShadow = true; m.position.set(k.x + k.w / 2, lift, k.y + k.h / 2); m.userData.c = k.c; g.add(m); if (st.profile === "type") { const h = new THREE.Mesh(keep(hoop(k)), steel); h.castShadow = true; m.add(h); }
        many.setMatrixAt(i, new THREE.Matrix4().makeTranslation(k.x + k.w / 2, lift * .41, k.y + k.h / 2)); const o = { m, k, y: 0, v: 0, lift, top: S.h[k.r], travel: low ? .1 : TRAVEL, wait: 0, dot: null }; if (pop && !st.still) { o.y = .9; o.wait = k.x * .018 + (B.h - k.y) * .022; } const l = keys.get(k.c); if (l) l.push(o); else keys.set(k.c, [o]);
      });
      made.forEach((x) => x.dispose());
    });
    const sh = keep(new THREE.ShadowMaterial({ opacity: .26 })), fl = new THREE.Mesh(keep(new THREE.PlaneGeometry(90, 60)), sh); fl.rotation.x = -Math.PI / 2; fl.position.y = floor - .02; fl.receiveShadow = true; all.add(fl); all.rotation.x = 0;
    sun.position.set(-B.w * .32, 13, -5.5); sun.target.position.set(0, 0, 0); const c = sun.shadow.camera, q = Math.hypot(...half) + 1; c.left = -q; c.right = q; c.top = q; c.bottom = -q; c.near = 1; c.far = 40; c.updateProjectionMatrix();
    U.uMode.value = Math.max(0, ["off", "still", "breathe", "wave", "react", "ripple"].indexOf(st.light)); U.uGlow.value.set(st.glow); led.forEach((x) => lit(x, true)); was.clear(); fit();
  }

  /* as near as it can be with all of it to be seen */
  const V = new THREE.Vector3();
  function aim() {
    const p = pitch * Math.PI / 180, y = yaw * Math.PI / 180, dir = new THREE.Vector3(Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)), at = new THREE.Vector3(0, .1, 0), C = []; for (const x of [-half[0], half[0]]) for (const z of [-half[1], half[1]]) for (const h of [box.lo, box.hi]) C.push([x, h, z]);
    const see = (d) => { cam.position.copy(at).addScaledVector(dir, d); cam.lookAt(at); cam.updateMatrixWorld(); let l = 9, r = -9, b = 9, t = -9; C.forEach((c) => { V.set(...c).project(cam); l = Math.min(l, V.x); r = Math.max(r, V.x); b = Math.min(b, V.y); t = Math.max(t, V.y); }); return [l, r, b, t]; };
    let d = 30; for (let n = 0; n < 4; n++) { let lo = 8, hi = 300; for (let i = 0; i < 16; i++) { d = (lo + hi) / 2; const [l, r, b, t] = see(d); if ((r - l) / 2 < .955 && (t - b) / 2 < .93) hi = d; else lo = d; } d = hi; const [l, r, b, t] = see(d), k = d * Math.tan(cam.fov * Math.PI / 360); at.addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), (l + r) / 2 * k * cam.aspect).addScaledVector(new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1), (b + t) / 2 * k); }
    see(d);
  }
  function fit() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || !box) return; rn.setPixelRatio(Math.min(2, devicePixelRatio || 1)); rn.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); aim(); wake(); }

  /* ---------- moving */
  function frame(now) {
    raf = 0; if (gone) return; const t = (now - t0) / 1000, dt = Math.min(.034, Math.max(.001, t - prev)); prev = t; U.uT.value = t; let busy = false;
    keys.forEach((l, c) => l.forEach((o) => { if (o.wait > 0) { o.wait -= dt; busy = true; } else { const to = held.has(c) ? -o.travel : 0, down = to < o.y, k = down ? 5200 : 1500, f = down ? 125 : 52; for (let i = 0; i < 3; i++) { o.v += ((to - o.y) * k - o.v * f) * dt / 3; o.y += o.v * dt / 3; } if (Math.abs(to - o.y) < .0006 && Math.abs(o.v) < .01) { o.y = to; o.v = 0; } else busy = true; } o.m.position.y = o.lift + o.y; }));
    if (!st.still && (U.uMode.value === 2 || U.uMode.value === 3) || U.uMode.value > 3 && U.uHits.value.some((h) => t - h.z < 3)) busy = true; rn.render(scene, cam); if (busy) wake();
  }
  const wake = () => { if (!raf && !gone) raf = requestAnimationFrame((n) => { if (n / 1000 - t0 / 1000 - prev > .1) prev = (n - t0) / 1000 - .016; frame(n); }); };
  function key(c, down) { const l = keys.get(c); if (!l) return; if (down) { held.add(c); l.forEach((o) => { o.m.getWorldPosition(V); U.uHits.value[hit].set(V.x, V.z, (performance.now() - t0) / 1000); hit = (hit + 1) % HITS; }); } else held.delete(c); wake(); }
  function lit(c, yes) { if (yes) led.add(c); else led.delete(c); (keys.get(c) || []).forEach((o) => { if (yes && !o.dot) { o.dot = new THREE.Mesh(keep(new THREE.SphereGeometry(.05, 14, 10)), keep(new THREE.MeshBasicMaterial({ color: 0x32d74b }))); o.dot.position.set(o.k.w / 2 - .3, o.top - .005, -o.k.h * .2); o.m.add(o.dot); } if (o.dot) o.dot.visible = yes; }); wake(); }

  /* ---------- the pointer: on a key it presses, anywhere else it turns the board */
  const ray = new THREE.Raycaster(), M = new THREE.Vector2(), over = (e) => { const r = cv.getBoundingClientRect(); M.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(M, cam); const h = ray.intersectObjects([...keys.values()].flat().map((o) => o.m), false)[0]; return h ? h.object.userData.c : ""; };
  cv.addEventListener("pointerdown", (e) => { if (e.button) return; const c = over(e); if (c) { on.press(c, e); return; } drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }; cv.setPointerCapture(e.pointerId); cv.style.cursor = "grabbing"; });
  cv.addEventListener("pointermove", (e) => { if (drag && drag.id === e.pointerId) { yaw = Math.max(-55, Math.min(55, drag.yaw - (e.clientX - drag.x) * .22)); pitch = Math.max(14, Math.min(89, drag.pitch + (e.clientY - drag.y) * .25)); aim(); wake(); } else if (e.pointerType === "mouse" && !e.buttons) cv.style.cursor = over(e) ? "pointer" : "grab"; });
  const drop = (e) => { if (drag && drag.id === e.pointerId) { drag = null; cv.style.cursor = "grab"; } }; cv.addEventListener("pointerup", drop); cv.addEventListener("pointercancel", drop); cv.addEventListener("dblclick", (e) => { if (!over(e)) { yaw = 0; pitch = 47; aim(); wake(); } });
  const seen = new ResizeObserver(() => fit()); seen.observe(host); build(true);
  return { key, lit, fit, set(s) { const pop = s.id !== st.id || s.profile !== st.profile; st = s; build(pop); }, end() { gone = true; cancelAnimationFrame(raf); seen.disconnect(); junk.forEach((x) => x.dispose()); env.dispose(); rn.dispose(); rn.forceContextLoss(); cv.remove(); }, look(y, p) { yaw = y; pitch = p; aim(); wake(); } };
}
