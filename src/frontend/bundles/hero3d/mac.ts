/* The laptop at the top of the landing page, with a day in Spacebar playing on it (public/landing/day-*.mp4). It is there at once with its lid shut, opens when
   the film can play to its end, floats, leans a little after the mouse, and draws only while it can be seen and something on it changes. landing.ts puts it in place and asks it for the time of the film,
   so the mascot beside it can follow what happens. */
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { laptop } from "./laptop.ts";

export interface Laptop {
  /** Another film (the light one or the dark one), from the same moment. */
  film: (src: string) => void;
  /** Where the mouse is, -1 to 1 each way. */
  lean: (x: number, y: number) => void;
  show: (on: boolean) => void;
  /** Where the film is, in seconds; -1 before the lid is open. */
  time: () => number;
  /** How far the lid is open, 0 to 1. */
  open: () => number;
  /** Turn to face you, 0 (as it stands) to 1 (straight on, and still). */
  face: (k: number) => void;
  /** Where the screen is when it faces you: left, top, width and height, as parts of the canvas. */
  glass: () => number[];
}

const OPEN = -0.2, SHUT = Math.PI / 2 - 0.02;

export function start(canvas: HTMLCanvasElement, o: { film: string; still: boolean; stillAt: number; turn: number; there: () => void }): Laptop {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  gl.outputColorSpace = THREE.SRGBColorSpace; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.95;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(gl); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
  const key = new THREE.DirectionalLight(0xffffff, 1.6), rim = new THREE.DirectionalLight(0xbfd0ff, 1.1); key.position.set(-30, 45, 25); rim.position.set(35, 10, -30); scene.add(key, rim);
  const std = (color: number, metalness: number, roughness: number, more: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial => new THREE.MeshPhysicalMaterial({ color, metalness, roughness, ...more });
  const m = {
    alu: std(0xb9bcc0, 1, 0.3, { clearcoat: 0.3, clearcoatRoughness: 0.35 }), pad: std(0xc6c9cd, 1, 0.24, { clearcoat: 0.6, clearcoatRoughness: 0.2 }), glass: std(0x040405, 0, 0.1, { clearcoat: 1, clearcoatRoughness: 0.04 }),
    well: std(0x050506, 0, 0.85, { envMapIntensity: 0.1 }), key: std(0x0a0a0c, 0, 0.7, { envMapIntensity: 0.1 }), hinge: std(0x55585e, 0.9, 0.4), lens: std(0x14203a, 0.6, 0.15), port: std(0x0c0c0e, 0, 0.6), feet: std(0x1a1a1c, 0, 0.9),
  };

  /* the film */
  const v = document.createElement("video"); v.muted = v.loop = v.playsInline = true; v.preload = "auto"; v.setAttribute("muted", ""); v.src = o.film;
  const tex = new THREE.VideoTexture(v); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = gl.capabilities.getMaxAnisotropy();
  const screen = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0x000000 });

  const mac = laptop(m, screen), lid = mac.userData.lid as THREE.Group, pose = new THREE.Group(); mac.position.y = -9.4; pose.add(mac); scene.add(pose);
  const cam = new THREE.PerspectiveCamera(24, 1, 1, 400), dir = new THREE.Vector3(0, 0.27, 1).normalize();
  /* as near as it can be with all of it, lid open, inside the canvas */
  const box = new THREE.Box3(); let flat = [0.2, 0.1, 0.6, 0.5], front = 0;
  function fit(): void {
    const bw = canvas.clientWidth, bh = canvas.clientHeight; if (!bw || !bh) return; gl.setPixelRatio(Math.max(2, Math.min(2.75, (devicePixelRatio || 1) * 1.6))); gl.setSize(bw, bh, false); cam.aspect = bw / bh; cam.updateProjectionMatrix();
    const at = lid.rotation.x, ry = pose.rotation.y, rx = pose.rotation.x; lid.rotation.x = OPEN; pose.position.y = 0; pose.rotation.set(0, o.turn, 0); pose.updateMatrixWorld(true); box.setFromObject(mac); const c = box.getCenter(new THREE.Vector3()), P: THREE.Vector3[] = [];
    mac.traverse((x) => { const g = (x as THREE.Mesh).geometry; if (!g || (x as THREE.InstancedMesh).isInstancedMesh) return; g.computeBoundingBox(); const q = g.boundingBox!; for (let i = 0; i < 8; i++) P.push(new THREE.Vector3(i & 1 ? q.max.x : q.min.x, i & 2 ? q.max.y : q.min.y, i & 4 ? q.max.z : q.min.z).applyMatrix4(x.matrixWorld)); });
    let d = 60; for (let n = 0; n < 9; n++) { /* measure, step back or forward, and put what is seen in the middle */
      cam.position.copy(c).addScaledVector(dir, d); cam.lookAt(c); cam.updateMatrixWorld(true); let l = 9, r = -9, t = -9, u = 9; const w = new THREE.Vector3(); P.forEach((p) => { w.copy(p).project(cam); l = Math.min(l, w.x); r = Math.max(r, w.x); u = Math.min(u, w.y); t = Math.max(t, w.y); });
      const k = Math.max(r - l, t - u) / 1.9, h = Math.tan(cam.fov * Math.PI / 360) * d; c.x += (l + r) / 2 * h * cam.aspect; c.y += (t + u) / 2 * h; d *= k;
    }
    /* and straight on */
    pose.rotation.set(0, 0, 0); pose.updateMatrixWorld(true); cam.updateMatrixWorld(true); mac.traverse((q) => { if ((q as THREE.Mesh).material !== screen) return; const g = (q as THREE.Mesh).geometry; g.computeBoundingBox(); const e = g.boundingBox!; let l = 9, r = -9, t = -9, u = 9; for (let i = 0; i < 4; i++) { const w = new THREE.Vector3(i & 1 ? e.max.x : e.min.x, i & 2 ? e.max.y : e.min.y, e.max.z).applyMatrix4(q.matrixWorld).project(cam); l = Math.min(l, w.x); r = Math.max(r, w.x); u = Math.min(u, w.y); t = Math.max(t, w.y); } flat = [(l + 1) / 2, (1 - t) / 2, (r - l) / 2, (t - u) / 2]; });
    lid.rotation.x = at; pose.rotation.set(rx, ry, 0); dirty = true;
  }

  let on = false, raf = 0, last = 0, open = 0, ready = false, dirty = true, mx = 0, my = 0, x = 0, y = 0, up = 0, tip = 0, seen = -1;
  const ease = (k: number): number => 1 - Math.pow(1 - k, 3);
  function draw(): void { const e = ease(open); lid.rotation.x = SHUT + (OPEN - SHUT) * e; screen.color.setScalar(Math.max(0, Math.min(1, (open - 0.35) / 0.3))); /* shut, it is a thin slab: held up in the middle and tipped forward, so its lid is seen */ const b = 1 - front; pose.position.y = up * b + (1 - e) * 5.5; pose.rotation.set((y * 0.05 + tip * 0.6) * b + (1 - e) * 0.62, (o.turn + x * 0.09) * b, tip * b); gl.render(scene, cam); dirty = false; }
  function frame(now: number): void {
    raf = requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (ready && open < 1) { open = Math.min(1, open + dt / 1.5); dirty = true; } const dx = (mx - x) * 0.06, dy = (my - y) * 0.06; if (Math.abs(dx) + Math.abs(dy) > 0.0004) { x += dx; y += dy; dirty = true; }
    if (v.currentTime !== seen) { seen = v.currentTime; dirty = true; }
    /* afloat: slowly up and down, tipping a little out of step with it */
    const t = now / 1000, a = 0.7 + 0.3 * ease(open), u = Math.sin(t * 1.15) * 0.36 * a; tip = Math.sin(t * 0.8 + 1) * 0.011 * a; if (Math.abs(u - up) > 0.002) { up = u; dirty = true; } if (dirty) draw();
  }
  function run(): void { cancelAnimationFrame(raf); raf = 0; const go = on && !document.hidden; if (o.still) { if (go) draw(); return; } if (go) { last = performance.now(); raf = requestAnimationFrame(frame); if (ready) v.play().catch(() => { /* saving power: the lid is open on a still picture */ }); } else v.pause(); }
  /* the lid stays shut until the film can play to its end. A browser that never says so opens it when there is a picture, after a while */
  const born = performance.now();
  function go(): void { const left = o.still ? 0 : born + 1500 - performance.now(); /* long enough to be seen shut */ if (!ready && left > 0) { setTimeout(go, left); return; } if (!ready) { ready = true; if (o.still) { open = 1; v.currentTime = o.stillAt; o.there(); } } run(); }
  v.addEventListener("canplaythrough", go); let late = false; setTimeout(() => { late = true; if (v.readyState > 1) go(); }, 12000); v.addEventListener("loadeddata", () => { if (late || ready) go(); });
  if (o.still) v.addEventListener("seeked", () => { tex.needsUpdate = true; draw(); });
  document.addEventListener("visibilitychange", run); new ResizeObserver(() => { fit(); draw(); }).observe(canvas); fit(); draw(); o.there(); v.load();
  return {
    film(src) { const t = v.currentTime; v.src = src; v.addEventListener("loadedmetadata", () => { v.currentTime = o.still ? o.stillAt : t; run(); }, { once: true }); },
    lean(a, b) { mx = a; my = b; }, show(s) { on = s; run(); }, time: () => (ready && open > 0.6 ? v.currentTime : -1), open: () => open,
    face(k) { if (k !== front) { front = k; dirty = true; } }, glass: () => flat,
  };
}
