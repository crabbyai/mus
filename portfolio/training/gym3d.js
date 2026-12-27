/* ============================================================
   PERSONAL TRAINING — the 3D
   ------------------------------------------------------------
   1. The hero: a training studio at night. Rubber floor and a
      lifting platform, a power rack with a loaded bar, a dumbbell
      rack, coloured competition kettlebells, plyo boxes, a bench,
      LED strips, an interval clock on the wall, dust in the light,
      and an athlete swinging a kettlebell, the working muscles lit.
   2. The exercise stage: the same athlete on a lit podium showing
      any exercise from the library, from any side, at any speed.
   Built from code, no model files. The pose comes from rig.js.
   ============================================================ */
import * as THREE from "three";
import { budget, pixelRatioFor, onResize } from "../js/gfx-budget.js?v=4";

const POSTER = /[?&]poster=1/.test(location.search);
const B = POSTER ? { tier: "high", bloom: true } : budget();
const TIER = B.tier;
const LOW = TIER === "low", HIGH = TIER === "high";
const REDUCED = !POSTER && matchMedia("(prefers-reduced-motion: reduce)").matches;
const SHADOW = POSTER ? 4096 : HIGH ? 2048 : TIER === "mid" ? 1024 : 0;
const DBG = new URLSearchParams(location.search);
const dv = (k, d) => (DBG.has(k) ? +DBG.get(k) : d);
window.PT3D = window.PT3D || {};
const RIG = window.PTRig;

/* ---------------- helpers ---------------- */
let seed = 7;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const C = (h) => new THREE.Color(h);
const TAU = Math.PI * 2;
const VOLT = "#c8ff3d";
function tex(w, h, draw, o) {
  o = o || {};
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = o.aniso || (LOW ? 2 : 8);
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(o.repeat[0], o.repeat[1]); }
  return t;
}
function glowTex(rgb) {
  return tex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(" + rgb + ",1)"); gr.addColorStop(0.2, "rgba(" + rgb + ",.5)"); gr.addColorStop(0.55, "rgba(" + rgb + ",.1)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}
function envMap(r, cols) {
  const pm = new THREE.PMREMGenerator(r);
  const s = new THREE.Scene();
  const geo = new THREE.SphereGeometry(50, 32, 16);
  const pos = geo.attributes.position, colors = [];
  const top = C(cols[0]), hor = C(cols[1]), bot = C(cols[2]), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i) / 50;
    if (y > 0) tmp.copy(hor).lerp(top, Math.min(1, y * 1.6)); else tmp.copy(hor).lerp(bot, Math.min(1, -y * 3));
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  s.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
  (cols[3] || []).forEach((L) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L[3], L[4]), new THREE.MeshBasicMaterial({ color: C(L[5]).multiplyScalar(L[6]), side: THREE.DoubleSide }));
    m.position.set(L[0], L[1], L[2]); m.lookAt(0, 0, 0); s.add(m);
  });
  const rt = pm.fromScene(s, 0.035); pm.dispose();
  return rt.texture;
}
function makeRenderer(canvas) {
  let r;
  try {
    r = new THREE.WebGLRenderer({ canvas, antialias: !LOW, powerPreference: "high-performance", preserveDrawingBuffer: POSTER, alpha: false });
  } catch (err) { return null; }
  // a software rasteriser can't keep this moving; the still or the 2D figure looks better
  if (!POSTER && !/[?&]force3d=1/.test(location.search)) {
    try {
      const gl = r.getContext(), d = gl.getExtension("WEBGL_debug_renderer_info");
      const name = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL) || "") : "";
      if (/swiftshader|llvmpipe|software|microsoft basic/i.test(name)) { r.dispose(); r.forceContextLoss(); return null; }
    } catch (err) { /* renderer name hidden: carry on */ }
  }
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1;
  if (SHADOW) { r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); fail(canvas); });
  return r;
}
function fail(canvas) {
  const sec = canvas.closest("section");
  if (sec) { sec.classList.add("no3d"); sec.classList.toggle("is-3d", false); }
  canvas.style.display = "none";
  document.dispatchEvent(new CustomEvent("pt:no3d", { detail: canvas.id }));
}
/* runs while on screen; a device that can't keep up draws fewer pixels, then stops */
function loop(canvas, frame, slow) {
  let on = false, raf = 0, last = performance.now(), dead = false, n = 0, acc = 0, windows = 0;
  const tick = (t) => {
    raf = 0;
    if (dead || !on || document.hidden) return;
    const raw = (t - last) / 1000, dt = Math.min(0.05, raw); last = t;
    frame(dt, t / 1000);
    if (slow && !POSTER && !REDUCED && raw < 1) {
      n++; acc += raw;
      if (acc > 2.5) { const fps = n / acc; n = 0; acc = 0; if (windows++ > 0 && fps < 24) slow(fps); }
    }
    if (!dead) raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!dead && on && !raf && !document.hidden) { last = performance.now(); n = 0; acc = 0; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { on = e[0].isIntersecting; go(); }, { rootMargin: "120px" }).observe(canvas);
  document.addEventListener("visibilitychange", go);
  return { kick: go, stop: () => { dead = true; cancelAnimationFrame(raf); raf = 0; } };
}
function easeOff(canvas, resize, getLoop) {
  return (fps) => {
    const s = canvas.__scale || 1;
    if (s > 0.56) { canvas.__scale = s * 0.75; resize(); return; }
    if (fps < 15) { getLoop().stop(); fail(canvas); }
  };
}
function fit(r, cam, canvas, comp, place) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const pr = POSTER ? Math.min(2, devicePixelRatio || 1) : Math.max(0.5, pixelRatioFor(w, h, 1) * (canvas.__scale || 1));
  if (canvas.__w !== w || canvas.__h !== h || canvas.__pr !== pr) {
    canvas.__w = w; canvas.__h = h; canvas.__pr = pr;
    r.setPixelRatio(pr); r.setSize(w, h, false);
    if (comp) { comp.setPixelRatio(pr); comp.setSize(w, h); }
  }
  const p = place(w, h);
  cam.fov = p.fov; cam.aspect = w / h;
  cam.setViewOffset(w, h, w * (0.5 - p.x), h * (0.5 - p.y), w, h);
  cam.updateProjectionMatrix();
}
function drag(el, st, lim) {
  let down = false, px = 0;
  el.addEventListener("pointerdown", (e) => { down = true; px = e.clientX; st.dragging = true; }, { passive: true });
  addEventListener("pointermove", (e) => { if (!down) return; st.drag += (e.clientX - px) * 0.006; px = e.clientX; if (lim) st.drag = Math.max(-lim, Math.min(lim, st.drag)); }, { passive: true });
  const up = () => { down = false; st.dragging = false; };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
}
function bloom(r, scene, cam, w, h, strength, radius, threshold) {
  return Promise.all([
    import("../js/vendor/three/postprocessing/EffectComposer.js"),
    import("../js/vendor/three/postprocessing/RenderPass.js"),
    import("../js/vendor/three/postprocessing/UnrealBloomPass.js"),
    import("../js/vendor/three/postprocessing/OutputPass.js")
  ]).then(([EC, RP, UB, OP]) => {
    const c = new EC.EffectComposer(r);
    c.addPass(new RP.RenderPass(scene, cam));
    c.bloomPass = new UB.UnrealBloomPass(new THREE.Vector2(w, h), strength, radius, threshold);
    c.addPass(c.bloomPass); c.addPass(new OP.OutputPass());
    return c;
  });
}

/* ---------------- the athlete ---------------- */
// a limb hanging from its joint along -Y, rounded at both ends, a little fuller in the middle
function limbGeo(len, r0, r1, bulge, seg) {
  const pts = [], N = 7;
  for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r1), -len + Math.sin(a) * r1)); }
  for (let i = 1; i < 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(r1 + (r0 - r1) * t + bulge * Math.sin(Math.PI * Math.pow(t, 0.8)), -len + t * len)); }
  for (let i = 0; i <= N; i++) { const a = (i / N) * (Math.PI / 2); pts.push(new THREE.Vector2(Math.max(0.0001, Math.cos(a) * r0), Math.sin(a) * r0)); }
  return new THREE.LatheGeometry(pts, seg || (LOW ? 12 : 20));
}
const SPH = new THREE.SphereGeometry(1, LOW ? 14 : 24, LOW ? 10 : 18);
function blob(mat, sx, sy, sz, x, y, z, rz) {
  const m = new THREE.Mesh(SPH, mat);
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); if (rz) m.rotation.z = rz;
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
function mannequin(env) {
  const body = new THREE.MeshPhysicalMaterial({ color: C("#7b818a"), roughness: 0.36, metalness: 0.04, clearcoat: 0.35, clearcoatRoughness: 0.35, envMap: env, envMapIntensity: 0.9 });
  const joint = new THREE.MeshStandardMaterial({ color: C("#23262c"), roughness: 0.28, metalness: 0.75, envMap: env });
  const visor = new THREE.MeshPhysicalMaterial({ color: C("#16323f"), emissive: C("#1d5266"), emissiveIntensity: 0.55, roughness: 0.05, metalness: 0.6, clearcoat: 1, envMap: env, envMapIntensity: 1.8 });
  const shoe = new THREE.MeshStandardMaterial({ color: C("#e9ecef"), roughness: 0.5, envMap: env });
  const sole = new THREE.MeshStandardMaterial({ color: C(VOLT), emissive: C(VOLT), emissiveIntensity: 0.35, roughness: 0.5 });
  const mus = {};
  const M = (k) => {
    if (!mus[k]) mus[k] = new THREE.MeshPhysicalMaterial({ color: C("#8b919a"), roughness: 0.3, metalness: 0.04, clearcoat: 0.4, clearcoatRoughness: 0.3, emissive: C(VOLT), emissiveIntensity: 0, envMap: env, envMapIntensity: 0.9 });
    return mus[k];
  };
  const fig = new THREE.Group();
  const segs = {};
  function seg(name) { const g = new THREE.Group(); g.matrixAutoUpdate = false; fig.add(g); segs[name] = g; return g; }
  // pelvis
  let g = seg("pelvis");
  g.add(blob(body, 0.118, 0.1, 0.148, 0, 0.035, 0));
  g.add(blob(M("glutes"), 0.062, 0.078, 0.064, -0.066, -0.01, 0.064), blob(M("glutes"), 0.062, 0.078, 0.064, -0.066, -0.01, -0.064));
  g.add(blob(M("hipflex"), 0.03, 0.055, 0.045, 0.085, 0.02, 0.07), blob(M("hipflex"), 0.03, 0.055, 0.045, 0.085, 0.02, -0.07));
  // abdomen
  g = seg("abd");
  g.add(blob(body, 0.108, 0.135, 0.135, 0, 0.1, 0));
  for (let i = 0; i < 3; i++) for (let s = -1; s <= 1; s += 2) g.add(blob(M("abs"), 0.011, 0.028, 0.031, 0.099, 0.045 + i * 0.056, s * 0.034));
  g.add(blob(M("obliques"), 0.055, 0.085, 0.032, 0.03, 0.09, 0.112, 0.2), blob(M("obliques"), 0.055, 0.085, 0.032, 0.03, 0.09, -0.112, 0.2));
  g.add(blob(M("lowback"), 0.032, 0.1, 0.038, -0.088, 0.09, 0.038), blob(M("lowback"), 0.032, 0.1, 0.038, -0.088, 0.09, -0.038));
  // chest
  g = seg("chest");
  g.add(blob(body, 0.124, 0.165, 0.172, 0, 0.115, 0));
  const yoke = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.25, 6, LOW ? 12 : 18), body); yoke.rotation.x = Math.PI / 2; yoke.position.set(-0.012, 0.212, 0); yoke.castShadow = true; g.add(yoke);
  g.add(blob(M("chest"), 0.04, 0.07, 0.085, 0.09, 0.165, 0.078, -0.12), blob(M("chest"), 0.04, 0.07, 0.085, 0.09, 0.165, -0.078, -0.12));
  g.add(blob(M("lats"), 0.055, 0.125, 0.038, -0.035, 0.1, 0.13, 0.15), blob(M("lats"), 0.055, 0.125, 0.038, -0.035, 0.1, -0.13, 0.15));
  g.add(blob(M("upperback"), 0.045, 0.1, 0.11, -0.085, 0.175, 0));
  // neck and head
  g = seg("neck");
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.05, 0.11, 14).translate(0, 0.05, 0), body); nk.castShadow = true; g.add(nk);
  g.add(blob(body, 0.098, 0.12, 0.09, 0.014, 0.198, 0));
  const vz = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 8, Math.PI - 1.25, 2.5, Math.PI * 0.4, Math.PI * 0.15), visor); vz.scale.set(0.103, 0.125, 0.095); vz.position.set(0.016, 0.198, 0); g.add(vz);
  const vl = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 2, Math.PI - 1.25, 2.5, Math.PI * 0.548, Math.PI * 0.012), sole); vl.scale.set(0.104, 0.126, 0.096); vl.position.set(0.016, 0.198, 0); g.add(vl);
  g.add(blob(joint, 0.07, 0.012, 0.07, 0.0, 0.0, 0));
  // arms and legs
  ["L", "R"].forEach((S) => {
    const sg = S === "L" ? 1 : -1;
    g = seg("uarm" + S);
    let m = new THREE.Mesh(limbGeo(0.31, 0.052, 0.04, 0.006), body); m.castShadow = true; g.add(m);
    g.add(blob(M("delts"), 0.07, 0.085, 0.07, 0, -0.03, 0));
    g.add(blob(M("biceps"), 0.032, 0.085, 0.034, 0.03, -0.155, 0));
    g.add(blob(M("triceps"), 0.032, 0.09, 0.036, -0.032, -0.14, 0));
    g = seg("farm" + S);
    m = new THREE.Mesh(limbGeo(0.265, 0.043, 0.03, 0.004), body); m.castShadow = true; g.add(m);
    g.add(blob(joint, 0.037, 0.037, 0.037, 0, 0, 0));
    g.add(blob(M("forearms"), 0.034, 0.08, 0.038, 0.008, -0.07, 0));
    g = seg("hand" + S);
    g.add(blob(joint, 0.026, 0.02, 0.026, 0, 0, 0));
    g.add(blob(body, 0.027, 0.048, 0.042, 0, -0.045, 0));
    g.add(blob(body, 0.028, 0.026, 0.04, 0.014, -0.084, 0));
    g.add(blob(body, 0.016, 0.03, 0.016, 0.022, -0.032, sg * 0.03));
    g = seg("thigh" + S);
    m = new THREE.Mesh(limbGeo(0.44, 0.088, 0.058, 0.01), body); m.castShadow = true; g.add(m);
    g.add(blob(M("quads"), 0.052, 0.17, 0.064, 0.044, -0.19, 0));
    g.add(blob(M("hams"), 0.05, 0.16, 0.056, -0.045, -0.2, 0));
    g = seg("shin" + S);
    m = new THREE.Mesh(limbGeo(0.43, 0.058, 0.036, 0.006), body); m.castShadow = true; g.add(m);
    g.add(blob(joint, 0.05, 0.05, 0.05, 0, 0, 0));
    g.add(blob(joint, 0.026, 0.034, 0.03, 0.05, 0.0, 0));
    g.add(blob(M("calves"), 0.045, 0.1, 0.048, -0.035, -0.13, 0));
    g = seg("foot" + S);
    g.add(blob(joint, 0.036, 0.036, 0.036, 0, 0, 0));
    g.add(blob(shoe, 0.12, 0.042, 0.048, 0.06, -0.036, 0));
    g.add(blob(shoe, 0.05, 0.05, 0.046, -0.02, -0.03, 0));
    const so = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.092), sole); so.position.set(0.06, -0.064, 0); so.castShadow = true; g.add(so);
  });
  const mtx = new THREE.Matrix4();
  function setSeg(gr, F) {
    const R = F.R, o = F.o;
    mtx.set(R[0], R[1], R[2], o[0], R[3], R[4], R[5], o[1], R[6], R[7], R[8], o[2], 0, 0, 0, 1);
    gr.matrix.copy(mtx); gr.matrixWorldNeedsUpdate = true;
  }
  let glowOn = true;
  return {
    group: fig, mus,
    pose(res) { for (const k in segs) if (res.F[k]) setSeg(segs[k], res.F[k]); },
    heat(ex, effort, t) {
      const hot = {};
      if (glowOn && ex) { (ex.m.s || []).forEach((k) => (hot[k] = 0.42)); (ex.m.p || []).forEach((k) => (hot[k] = 1)); if (hot.reardelts) hot.delts = Math.max(hot.delts || 0, hot.reardelts); }
      const pulse = 0.55 + 0.45 * (effort || 0) + 0.06 * Math.sin(t * 6);
      for (const k in mus) {
        const target = (hot[k] || 0) * pulse * 1.25;
        mus[k].emissiveIntensity += (target - mus[k].emissiveIntensity) * 0.15;
      }
    },
    glow(on) { glowOn = on; }
  };
}

/* ---------------- equipment ---------------- */
function kit(env) {
  const chrome = new THREE.MeshStandardMaterial({ color: C("#d7dbe0"), roughness: 0.18, metalness: 1, envMap: env, envMapIntensity: 1.2 });
  const steel = new THREE.MeshStandardMaterial({ color: C("#2b2f35"), roughness: 0.45, metalness: 0.8, envMap: env });
  const rubber = new THREE.MeshStandardMaterial({ color: C("#16181b"), roughness: 0.78, metalness: 0.02, envMap: env, envMapIntensity: 0.4 });
  const knurl = tex(64, 256, (g, w, h) => { g.fillStyle = "#9a9fa6"; g.fillRect(0, 0, w, h); g.strokeStyle = "#5d6168"; g.lineWidth = 2; for (let i = -h; i < h * 2; i += 7) { g.beginPath(); g.moveTo(0, i); g.lineTo(w, i + w); g.stroke(); g.beginPath(); g.moveTo(w, i); g.lineTo(0, i + w); g.stroke(); } }, { repeat: [1, 3] });
  const grip = new THREE.MeshStandardMaterial({ map: knurl, roughness: 0.4, metalness: 0.9, envMap: env });
  function dumbbell(size) {
    const s = size || 1, g = new THREE.Group();
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.13, 12), grip); g.add(handle);
    [-1, 1].forEach((d) => {
      const head = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * s, 0.068 * s, 0.07 * s, 6), rubber); head.position.y = d * (0.065 + 0.035 * s); head.rotation.y = Math.PI / 6; head.castShadow = true; g.add(head);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03 * s, 0.03 * s, 0.006, 16), chrome); cap.position.y = d * (0.065 + 0.07 * s + 0.002); g.add(cap);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.014, 14), chrome); collar.position.y = d * 0.063; g.add(collar);
    });
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  function plateTex(col, label) {
    return tex(256, 256, (g) => {
      g.fillStyle = "#141619"; g.fillRect(0, 0, 256, 256);
      g.strokeStyle = col; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 112, 0, TAU); g.stroke();
      g.strokeStyle = "rgba(255,255,255,.08)"; g.lineWidth = 2; for (let r = 40; r < 108; r += 9) { g.beginPath(); g.arc(128, 128, r, 0, TAU); g.stroke(); }
      g.fillStyle = col; g.font = "800 30px system-ui, sans-serif"; g.textAlign = "center"; g.fillText(label, 128, 72); g.fillText(label, 128, 206);
      g.fillStyle = "#c9ccd1"; g.beginPath(); g.arc(128, 128, 26, 0, TAU); g.fill();
    });
  }
  const plateMats = {
    25: new THREE.MeshStandardMaterial({ map: plateTex("#e0433a", "25"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 }),
    20: new THREE.MeshStandardMaterial({ map: plateTex("#3f7be0", "20"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 }),
    15: new THREE.MeshStandardMaterial({ map: plateTex("#f0c330", "15"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 }),
    10: new THREE.MeshStandardMaterial({ map: plateTex("#3fb36b", "10"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 })
  };
  function plate(kg) {
    const r = kg >= 10 ? 0.225 : 0.16, t = kg >= 20 ? 0.055 : 0.04;
    const geo = new THREE.CylinderGeometry(r, r, t, 40);
    const m = new THREE.Mesh(geo, [rubber, plateMats[kg] || plateMats[10], plateMats[kg] || plateMats[10]]);
    m.castShadow = true; m.receiveShadow = true;
    return m;
  }
  function barbell(plates) {
    const g = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.31, 12), grip); g.add(bar);
    [-1, 1].forEach((d) => {
      const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.43, 16), chrome); sleeve.position.y = d * 0.87; g.add(sleeve);
      const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 16), chrome); ring.position.y = d * 0.655; g.add(ring);
      let y = 0.69;
      (plates || [20]).forEach((kg) => { const p = plate(kg), t = kg >= 20 ? 0.055 : 0.04; p.position.y = d * (y + t / 2); y += t + 0.004; g.add(p); });
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.04, 14), steel); col.position.y = d * (y + 0.02); g.add(col);
    });
    g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    return g;
  }
  const kbCols = { 8: "#e85aa0", 12: "#3f7be0", 16: "#f0c330", 20: "#8a5ae0", 24: "#3fb36b", 28: "#e8873a", 32: "#e0433a" };
  function kettlebell(kg, painted) {
    const g = new THREE.Group(), s = 0.85 + (kg || 16) / 100;
    const mat = painted ? new THREE.MeshStandardMaterial({ color: C(kbCols[kg] || "#3f7be0"), roughness: 0.4, metalness: 0.25, envMap: env }) : new THREE.MeshStandardMaterial({ color: C("#1c1e22"), roughness: 0.55, metalness: 0.35, envMap: env });
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.1 * s, 28, 20), mat); bell.scale.y = 0.92; bell.position.y = -0.12 * s; g.add(bell);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * s, 0.07 * s, 0.02, 24), mat); base.position.y = -0.21 * s; g.add(base);
    // the handle: an arch over the bell, open side down, in the plane of the grip
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.06 * s, 0.014, 10, 26, Math.PI), new THREE.MeshStandardMaterial({ color: C("#9aa0a8"), roughness: 0.35, metalness: 0.9, envMap: env }));
    handle.rotation.set(0, Math.PI / 2, 0);
    const hg = new THREE.Group(); hg.add(handle); hg.position.y = -0.055 * s; g.add(hg);
    [-1, 1].forEach((d) => { const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.06, 10), handle.material); horn.position.set(0, -0.07 * s, d * 0.06 * s); g.add(horn); });
    if (painted) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.1 * s * 0.98, 0.006, 8, 40), new THREE.MeshStandardMaterial({ color: C("#f2f2f2"), roughness: 0.5 })); band.rotation.x = Math.PI / 2; band.position.y = -0.12 * s; g.add(band); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  function benchModel() {
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.075, 0.3), new THREE.MeshPhysicalMaterial({ color: C("#121417"), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.4, envMap: env }));
    pad.position.y = -0.0375; g.add(pad);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(1.205, 0.006, 0.305), new THREE.MeshStandardMaterial({ color: C(VOLT), emissive: C(VOLT), emissiveIntensity: 0.4 })); seam.position.y = -0.073; g.add(seam);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.08), steel); frame.position.y = -0.11; g.add(frame);
    [-0.45, 0.45].forEach((x) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.36, 0.07), steel); leg.position.set(x, -0.27, 0); g.add(leg); const foot = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, 0.42), steel); foot.position.set(x, -0.43, 0); g.add(foot); });
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  function plyo(w, h, d) {
    const wood = tex(256, 256, (g, W, H) => { g.fillStyle = "#b48a5a"; g.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { g.strokeStyle = "rgba(90,60,30," + (0.08 + rand() * 0.15) + ")"; g.lineWidth = 1 + rand() * 2; g.beginPath(); const y = rand() * H; g.moveTo(0, y); g.bezierCurveTo(W / 3, y + rand() * 20 - 10, W * 2 / 3, y + rand() * 20 - 10, W, y + rand() * 10 - 5); g.stroke(); } });
    const g = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ map: wood, roughness: 0.75, envMap: env, envMapIntensity: 0.3 }));
    m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.004, 0.012, d + 0.004), new THREE.MeshStandardMaterial({ color: C("#16181b"), roughness: 0.6 })); edge.position.y = h - 0.006; g.add(edge);
    return g;
  }
  function bar(len) {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, len, 12), grip); b.rotation.x = Math.PI / 2; b.castShadow = true; g.add(b);
    return g;
  }
  function rack(h, w, withBar) {
    const g = new THREE.Group(), holes = tex(64, 1024, (c, W, H) => { c.fillStyle = "#24282e"; c.fillRect(0, 0, W, H); c.fillStyle = "#0b0c0e"; for (let y = 20; y < H; y += 36) { c.beginPath(); c.arc(W / 2, y, 7, 0, TAU); c.fill(); } c.fillStyle = "rgba(255,255,255,.06)"; c.fillRect(0, 0, 4, H); });
    const upm = new THREE.MeshStandardMaterial({ map: holes, roughness: 0.4, metalness: 0.75, envMap: env });
    [[-0.6, -w / 2], [0.6, -w / 2], [-0.6, w / 2], [0.6, w / 2]].forEach((p) => { const u = new THREE.Mesh(new THREE.BoxGeometry(0.075, h, 0.075), upm); u.position.set(p[0], h / 2, p[1]); u.castShadow = true; u.receiveShadow = true; g.add(u); });
    [-w / 2, w / 2].forEach((z) => { const t = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.075, 0.075), steel); t.position.set(0, h - 0.04, z); g.add(t); const bt = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.06, 0.06), steel); bt.position.set(0, 0.03, z); g.add(bt); });
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.075, w + 0.075), steel); top.position.set(-0.6, h - 0.04, 0); g.add(top);
    if (withBar) { const pb = bar(w + 0.3); pb.position.set(0.6, h - 0.09, 0); g.add(pb); }
    return g;
  }
  return { dumbbell, barbell, kettlebell, benchModel, plyo, plate, rack, bar, chrome, steel, rubber, kbCols };
}

/* place equipment held by the athlete */
const UP = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion();
function propRig(K) {
  const g = new THREE.Group();
  const dbL = K.dumbbell(1), dbR = K.dumbbell(1), bb = K.barbell([20, 10]), kb = K.kettlebell(16, false);
  const benchM = K.benchModel(), box = K.plyo(0.5, 0.34, 0.6), pull = K.rack(2.42, 1.22, false), pullBar = K.bar(1.5);
  pull.add(pullBar);
  g.add(dbL, dbR, bb, kb, benchM, box, pull);
  const all = [dbL, dbR, bb, kb, benchM, box, pull];
  function aim(obj, axis) { v1.set(axis[0], axis[1], axis[2]).normalize(); q1.setFromUnitVectors(UP, v1); obj.quaternion.copy(q1); }
  return {
    group: g,
    set(ex, res) {
      all.forEach((o) => (o.visible = false));
      const p = res.props || {};
      if (p.kind === "dumbbells") { dbL.visible = dbR.visible = true; dbL.position.fromArray(p.L); dbR.position.fromArray(p.R); aim(dbL, p.axisL); aim(dbR, p.axisR); }
      if (p.kind === "barbell") { bb.visible = true; bb.position.fromArray(p.c); aim(bb, p.axis); }
      if (p.kind === "kettlebell") {
        kb.visible = true; kb.position.fromArray(p.c);
        v1.set(-p.dir[0], -p.dir[1], -p.dir[2]); q1.setFromUnitVectors(UP, v1); kb.quaternion.copy(q1);
      }
      if (p.kind === "pullbar" || p.kind === "lowbar") {
        pull.visible = true;
        const h = p.c[1];
        pull.scale.set(1, 1, 1);
        pull.position.set(p.c[0] - 0.6, 0, 0);
        pullBar.position.set(0.6, h, 0);
        pull.children.forEach((c) => { if (c !== pullBar && c.geometry && c.geometry.parameters && c.geometry.parameters.height > 1) { c.scale.y = (h + 0.12) / 2.42; c.position.y = (h + 0.12) / 2; } else if (c !== pullBar && c.position.y > 1) { c.position.y = h + 0.08; } });
      }
      if (ex.bench && ex._bench) { benchM.visible = true; benchM.position.set(ex._bench[0], ex._bench[1], 0); }
      if (p.kind === "box" && p.c) { box.visible = true; box.position.set(p.c[0], 0, 0); }
    }
  };
}

/* ---------------- 1. the hero studio ---------------- */
function studio(canvas) {
  const hero = canvas.closest(".hero");
  const r = makeRenderer(canvas);
  if (!r) return fail(canvas);
  const scene = new THREE.Scene();
  scene.background = C("#07080a");
  scene.fog = new THREE.FogExp2(C("#07080a"), 0.055);
  const env = envMap(r, ["#1a1d22", "#0c0d10", "#050506", [[6, 6, 4, 8, 1.2, "#ffffff", 3], [-6, 3, -5, 1, 7, VOLT, 2], [0, 8, -6, 6, 0.6, "#fff1d6", 2.4]]]);
  scene.environment = null;
  const K = kit(env);

  // floor: rubber tiles with fleck, a timber platform in the middle
  const fleck = tex(512, 512, (g, w, h) => {
    g.fillStyle = "#121315"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = rand() < 0.08 ? "rgba(200,255,61," + (0.1 + rand() * 0.2) + ")" : "rgba(255,255,255," + rand() * 0.07 + ")"; g.fillRect(rand() * w, rand() * h, 1.4, 1.4); }
    g.strokeStyle = "rgba(0,0,0,.65)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  }, { repeat: [16, 16] });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.MeshStandardMaterial({ map: fleck, roughness: 0.86, metalness: 0.02 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const plank = tex(512, 512, (g, w, h) => {
    g.fillStyle = "#a07848"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 64) { g.fillStyle = "rgba(0,0,0," + (0.05 + rand() * 0.12) + ")"; g.fillRect(x, 0, 64, h); g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x, 0, 2, h); }
    for (let i = 0; i < 140; i++) { g.strokeStyle = "rgba(70,45,20," + (0.1 + rand() * 0.2) + ")"; g.lineWidth = 1 + rand() * 1.5; const x = rand() * w; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + rand() * 10 - 5, h / 3, x + rand() * 10 - 5, h * 2 / 3, x + rand() * 6 - 3, h); g.stroke(); }
  });
  const plat = new THREE.Group();
  const wood = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 2.45), new THREE.MeshStandardMaterial({ map: plank, roughness: 0.55, envMap: env, envMapIntensity: 0.5 }));
  wood.position.y = 0.02; wood.receiveShadow = true; plat.add(wood);
  [-1, 1].forEach((d) => { const side = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 2.45), new THREE.MeshStandardMaterial({ color: C("#0d0e10"), roughness: 0.9 })); side.position.set(d * 0.935, 0.02, 0); side.receiveShadow = true; plat.add(side); });
  const trim = new THREE.Mesh(new THREE.BoxGeometry(2.52, 0.012, 2.5), new THREE.MeshStandardMaterial({ color: C("#1c1e22"), metalness: 0.8, roughness: 0.3 })); trim.position.y = 0.005; plat.add(trim);
  plat.rotation.y = Math.PI / 2;
  scene.add(plat);

  // back wall: concrete, timber slats, LED strips
  const concrete = tex(512, 512, (g, w, h) => { g.fillStyle = "#2a2b2d"; g.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 30 + rand() * 30; g.fillStyle = "rgba(" + v + "," + v + "," + (v + 2) + "," + rand() * 0.35 + ")"; g.fillRect(rand() * w, rand() * h, 2, 2); } g.fillStyle = "rgba(0,0,0,.25)"; for (let i = 0; i < 4; i++) g.fillRect(0, i * 128, w, 2); }, { repeat: [5, 2] });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.92 }));
  wall.position.set(0, 3, -3.2); wall.receiveShadow = true; scene.add(wall);
  const side = wall.clone(); side.position.set(-4.2, 3, 0); side.rotation.y = Math.PI / 2; scene.add(side);
  const slatM = new THREE.MeshStandardMaterial({ map: plank, roughness: 0.6, color: C("#8a6a45") });
  const slats = new THREE.InstancedMesh(new THREE.BoxGeometry(0.06, 3.4, 0.05), slatM, 34);
  const mt = new THREE.Matrix4();
  for (let i = 0; i < 34; i++) { mt.makeTranslation(-0.2 + i * 0.1, 1.75, -3.15); slats.setMatrixAt(i, mt); }
  slats.castShadow = true; slats.receiveShadow = true; scene.add(slats);
  const ledV = new THREE.MeshStandardMaterial({ color: C(VOLT), emissive: C(VOLT), emissiveIntensity: 1.7, toneMapped: false });
  const ledW = new THREE.MeshStandardMaterial({ color: C("#fff4e0"), emissive: C("#fff1d6"), emissiveIntensity: 2.2, toneMapped: false });
  [[-0.35, ledW], [3.35, ledV], [-2.0, ledV], [-3.6, ledW], [1.5, ledW]].forEach((L) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.03, 3.4, 0.03), L[1]); s.position.set(L[0], 1.85, -3.12); scene.add(s); });
  const ledH = new THREE.Mesh(new THREE.BoxGeometry(7, 0.025, 0.025), ledV); ledH.position.set(0, 3.62, -3.12); scene.add(ledH);
  const ledFloor = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.02, 0.02), ledV); ledFloor.position.set(0, 0.03, -3.12); scene.add(ledFloor);
  // ceiling linear lights
  for (let i = -1; i <= 1; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.03, 0.08), ledW); l.position.set(i * 2.6, 3.9, -0.6); scene.add(l); }

  // interval clock on the wall
  const clockC = document.createElement("canvas"); clockC.width = 512; clockC.height = 160;
  const clockT = new THREE.CanvasTexture(clockC); clockT.colorSpace = THREE.SRGBColorSpace;
  const clock = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.06), [K.steel, K.steel, K.steel, K.steel, new THREE.MeshBasicMaterial({ map: clockT, toneMapped: false }), K.steel]);
  clock.position.set(-1.8, 2.75, -3.08); scene.add(clock);
  function drawClock(t) {
    const g = clockC.getContext("2d"), sec = Math.floor(t), work = sec % 60 < 40;
    const left = work ? 40 - (sec % 60) : 60 - (sec % 60);
    g.fillStyle = "#050505"; g.fillRect(0, 0, 512, 160);
    g.font = "800 112px 'Barlow Condensed', system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = work ? VOLT : "#ff6a3d"; g.shadowColor = g.fillStyle; g.shadowBlur = 18;
    g.fillText("0:" + String(left).padStart(2, "0"), 300, 84);
    g.font = "800 40px 'Barlow Condensed', system-ui, sans-serif"; g.fillText(work ? "WORK" : "REST", 92, 84);
    g.shadowBlur = 0; clockT.needsUpdate = true;
  }
  drawClock(0);

  // the kit around the room
  const rackG = K.rack(2.35, 1.2, true); rackG.position.set(-2.55, 0, -1.8); rackG.rotation.y = 0.12; scene.add(rackG);
  const racked = K.barbell([25, 20, 10]); racked.rotation.x = Math.PI / 2; racked.position.set(-2.4, 1.38, -1.8); scene.add(racked);
  const jhooks = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.32), K.steel); jhooks.position.set(-2.3, 1.33, -1.8); jhooks.rotation.y = 0.12; scene.add(jhooks);
  // plates on the floor against the wall
  [25, 25, 20, 20, 15, 10].forEach((kg, i) => { const p = K.plate(kg); p.rotation.z = Math.PI / 2 - 0.12; p.rotation.y = 0.1; p.position.set(-3.75 + i * 0.07, kg >= 10 ? 0.225 : 0.16, -2.6); scene.add(p); });
  // dumbbell rack: two tiers, pairs getting heavier
  const dbRack = new THREE.Group();
  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.05, 0.06), K.steel);
  [[0.55, 0.12], [0.85, -0.18]].forEach((t, ti) => {
    const r1 = rail.clone(); r1.position.set(0, t[0], t[1] + 0.1); dbRack.add(r1);
    const r2 = rail.clone(); r2.position.set(0, t[0], t[1] - 0.1); dbRack.add(r2);
    for (let i = 0; i < 7; i++) { const s = 0.75 + (ti * 7 + i) * 0.045; const d = K.dumbbell(s); d.rotation.x = Math.PI / 2; d.position.set(-1.15 + i * 0.38, t[0] + 0.07 * s, t[1]); dbRack.add(d); }
  });
  [-1.25, 1.25].forEach((x) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.9, 0.6), K.steel); leg.position.set(x, 0.45, -0.03); dbRack.add(leg); });
  dbRack.position.set(-0.35, 0, -2.62); dbRack.rotation.y = 0; scene.add(dbRack);
  // competition kettlebells in a row
  [8, 12, 16, 20, 24, 28, 32].forEach((kg, i) => { const k = K.kettlebell(kg, true); k.position.set(-1.45 + i * 0.3, 0.21 * (0.85 + kg / 100), -1.35 + i * 0.03); k.rotation.y = 0.3 + i * 0.4; scene.add(k); });
  // boxes and a bench
  [[0.6, 0.75, 0.5], [0.6, 0.6, 0.5], [0.6, 0.45, 0.5]].forEach((d, i) => { const b = K.plyo(d[0], d[1], d[2]); b.position.set(1.55 + i * 0.05, 0, -1.7 + i * 0.75); b.rotation.y = 0.2 + 0.25 * i; if (i === 2) { b.position.set(1.55, 0.75, -1.7); b.rotation.y = 0.45; } scene.add(b); });
  const bench = K.benchModel(); bench.position.set(-1.6, 0.45, 0.6); bench.rotation.y = 0.9; scene.add(bench);
  const db1 = K.dumbbell(1.1); db1.rotation.z = Math.PI / 2; db1.position.set(-1.05, 0.075, 1.05); db1.rotation.y = 0.5; scene.add(db1);
  const db2 = db1.clone(); db2.position.set(-0.85, 0.075, 1.2); db2.rotation.y = 0.2; scene.add(db2);
  // a medicine ball and a foam roller
  const mb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 28, 20), new THREE.MeshStandardMaterial({ color: C("#1d2026"), roughness: 0.7, map: tex(256, 128, (g, w, h) => { g.fillStyle = "#1d2026"; g.fillRect(0, 0, w, h); g.fillStyle = VOLT; g.fillRect(0, h / 2 - 6, w, 12); g.fillRect(w / 4 - 4, 0, 8, h); g.fillRect(w * 3 / 4 - 4, 0, 8, h); }) }));
  mb.position.set(1.15, 0.17, -0.95); mb.castShadow = true; scene.add(mb);
  const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.9, 24), new THREE.MeshStandardMaterial({ color: C("#2e3a52"), roughness: 0.8 }));
  roller.rotation.z = Math.PI / 2; roller.rotation.y = 0.9; roller.position.set(-1.0, 0.075, 1.55); roller.castShadow = true; scene.add(roller);

  // dust in the light
  const NP = LOW ? 120 : 360, dust = new Float32Array(NP * 3);
  for (let i = 0; i < NP; i++) { dust[i * 3] = (rand() - 0.5) * 5; dust[i * 3 + 1] = rand() * 3.6; dust[i * 3 + 2] = (rand() - 0.5) * 4; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dust, 3));
  const dustP = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xfff6e0, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false }));
  scene.add(dustP);

  // lights
  scene.add(new THREE.HemisphereLight(C("#cfd8e6"), C("#0b0c0e"), 0.32));
  const key = new THREE.SpotLight(C("#fff3e2"), 60, 14, 0.62, 0.55, 1.6);
  key.position.set(1.6, 4.6, 2.6); key.target.position.set(0, 0.9, 0); scene.add(key, key.target);
  if (SHADOW) { key.castShadow = true; key.shadow.mapSize.set(SHADOW, SHADOW); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.camera.near = 1; key.shadow.camera.far = 12; }
  const rim = new THREE.SpotLight(C(VOLT), 26, 9, 0.42, 0.6, 1.4); rim.position.set(-1.6, 3.0, -2.4); rim.target.position.set(0.2, 1.1, 0); scene.add(rim, rim.target);
  const rim2 = new THREE.SpotLight(C("#7fb4ff"), 22, 9, 0.45, 0.6, 1.4); rim2.position.set(2.6, 2.8, -2.0); rim2.target.position.set(0, 1.0, 0); scene.add(rim2, rim2.target);
  const fill = new THREE.PointLight(C("#ffd9b0"), 3, 8, 1.6); fill.position.set(-2.2, 1.6, 2.6); scene.add(fill);
  const glowV = glowTex("200,255,61");
  [-2.0, 3.35].forEach((x) => { for (let y = 0.6; y < 3.4; y += 0.9) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowV, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.12 })); s.scale.setScalar(0.8); s.position.set(x, y, -3.05); scene.add(s); } });

  // the athlete
  const man = mannequin(env); scene.add(man.group);
  const props = propRig(K); scene.add(props.group);
  const EXS = ["swing", "goblet", "swing", "ohp"].map((id) => window.PT_EXBY[id]);
  const players = EXS.map((e) => RIG.player(e));
  let exI = 0, exT = 0, reps = 0;
  const REPS = [6, 4, 6, 4];

  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 60);
  const st = { drag: 0 };
  drag(canvas, st, 1.1);
  const heroIn = hero.querySelector(".hero__in");
  const narrow = matchMedia("(max-width: 760px)");
  const place = (w, h) => {
    if (!narrow.matches) return { x: dv("tx", w > 900 ? 0.72 : 0.66), y: dv("ty", 0.56), fov: dv("fov", 34) };
    const pt = Math.max(220, parseFloat(getComputedStyle(heroIn).paddingTop) || h * 0.3);
    const f = dv("ft", 1.9) * pt;
    return { x: 0.5, y: (pt * 0.52) / h, fov: (2 * Math.atan(h / (2 * f)) * 180) / Math.PI };
  };
  let composer = null;
  const resize = () => fit(r, cam, canvas, composer, place);
  resize(); onResize(resize);
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); }).observe(hero);
  if ((B.bloom || POSTER) && !REDUCED && innerWidth > 600) {
    bloom(r, scene, cam, canvas.clientWidth, canvas.clientHeight, 0.6, 0.55, 0.82).then((c) => { composer = c; resize(); }).catch(() => {});
  }
  let first = true, time = POSTER ? 0.62 : 0, clockLast = -1;
  const target = new THREE.Vector3(0, 0.95, 0);
  function frameAt(dt) {
    time += REDUCED ? 0 : dt;
    // the set: a few reps of each move, then the next
    exT += REDUCED ? 0 : dt;
    const pl = players[exI];
    if (!POSTER && exT >= pl.total) { exT -= pl.total; if (++reps >= REPS[exI]) { reps = 0; exT = 0; exI = (exI + 1) % players.length; } }
    const res = players[exI].at(POSTER ? 0.62 : exT);
    man.pose(res); man.heat(EXS[exI], res.effort, time);
    props.set(EXS[exI], res);
    const sec = Math.floor(time);
    if (sec !== clockLast) { clockLast = sec; drawClock(time); }
    const pos = dust;
    for (let i = 0; i < NP; i++) { pos[i * 3 + 1] += dt * (0.02 + (i % 7) * 0.004); if (pos[i * 3 + 1] > 3.6) pos[i * 3 + 1] = 0.1; pos[i * 3] += Math.sin(time * 0.3 + i) * dt * 0.01; }
    dg.attributes.position.needsUpdate = true;
    const tall = narrow.matches;
    const yaw = dv("cyaw", 0.55) + Math.sin(time * 0.07) * 0.16 + st.drag;
    const R = dv("cr", tall ? 5.4 : 6.0), Y = dv("cy", tall ? 1.6 : 1.45);
    cam.position.set(Math.sin(yaw) * R, Y, Math.cos(yaw) * R);
    cam.lookAt(target);
    if (composer) composer.render(); else r.render(scene, cam);
    if (first) { first = false; hero.classList.add("is-3d"); window.PT3D.hero = { ready: true }; }
  }
  window.PT3D.hero = { ready: false };
  const lp = loop(canvas, (dt) => frameAt(dt), easeOff(canvas, resize, () => lp));
  lp.kick();
  if (POSTER) setTimeout(() => frameAt(0), 50);
}

/* ---------------- 2. the exercise stage ---------------- */
function stage(canvas) {
  const sec = canvas.closest("section");
  const r = makeRenderer(canvas);
  if (!r) return fail(canvas);
  const scene = new THREE.Scene();
  scene.background = C("#0a0b0d");
  scene.fog = new THREE.Fog(C("#0a0b0d"), 6, 14);
  const env = envMap(r, ["#20242a", "#0e1013", "#060607", [[5, 5, 5, 6, 2, "#ffffff", 3], [-5, 2, -4, 1, 5, VOLT, 2.2]]]);
  const K = kit(env);
  // podium with a light ring
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.66, 0.06, 72), new THREE.MeshStandardMaterial({ color: C("#15171a"), roughness: 0.35, metalness: 0.4, envMap: env }));
  pod.position.y = -0.03; pod.receiveShadow = true; scene.add(pod);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.63, 0.008, 8, 120), new THREE.MeshStandardMaterial({ color: C(VOLT), emissive: C(VOLT), emissiveIntensity: 2.2, toneMapped: false }));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.0; scene.add(ring);
  const grid = tex(512, 512, (g, w, h) => { g.fillStyle = "#121417"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(255,255,255,.05)"; g.lineWidth = 2; for (let i = 0; i <= w; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, { repeat: [10, 10] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ map: grid, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.061; ground.receiveShadow = true; scene.add(ground);
  // lights
  scene.add(new THREE.HemisphereLight(C("#dfe6f0"), C("#0b0c0e"), 0.45));
  const key = new THREE.DirectionalLight(C("#fff4e6"), 2.6); key.position.set(2.5, 5, 3.5); scene.add(key, key.target);
  if (SHADOW) { key.castShadow = true; key.shadow.mapSize.set(Math.min(SHADOW, 2048), Math.min(SHADOW, 2048)); const c = key.shadow.camera; c.left = c.bottom = -2.5; c.right = c.top = 2.5; c.near = 1; c.far = 12; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; }
  const rimA = new THREE.PointLight(C(VOLT), 8, 7, 1.6); rimA.position.set(-2.2, 2.4, -2.2); scene.add(rimA);
  const rimB = new THREE.PointLight(C("#7fb4ff"), 7, 7, 1.6); rimB.position.set(2.4, 2.0, -2.4); scene.add(rimB);
  const man = mannequin(env); scene.add(man.group);
  const props = propRig(K); scene.add(props.group);

  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  const st = { drag: 0 };
  drag(canvas, st, 0);
  const VIEW = { side: 0, "3q": 0.75, front: Math.PI / 2, back: -0.9 };
  const state = { id: "squat", speed: 1, view: null, yaw: 0.75, t: 0, playing: !REDUCED };
  let ex = window.PT_EXBY[state.id], pl = RIG.player(ex);
  const tgt = new THREE.Vector3(0, 0.9, 0), tgtNow = new THREE.Vector3(0, 0.9, 0);
  let dist = 4.2, distNow = 4.2;
  const place = (w) => ({ x: 0.5, y: w < 700 ? 0.42 : 0.46, fov: 32 });
  let composer = null;
  const resize = () => fit(r, cam, canvas, composer, place);
  resize(); onResize(resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  if ((B.bloom || POSTER) && !REDUCED && innerWidth > 600) bloom(r, scene, cam, canvas.clientWidth, canvas.clientHeight, 0.45, 0.5, 0.85).then((c) => { composer = c; resize(); }).catch(() => {});
  function frame(dt) {
    if (state.playing) state.t += dt * state.speed;
    const res = pl.at(state.t);
    man.pose(res); man.heat(ex, res.effort, state.t);
    props.set(ex, res);
    // frame the whole figure (and its equipment)
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const k in res.P) { const p = res.P[k]; x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    if (ex._bar) { y1 = Math.max(y1, ex._bar[1]); }
    tgt.set((x0 + x1) / 2, Math.max(0.45, (Math.max(0, y0) + y1) / 2), 0);
    dist = 1.4 + Math.max(x1 - x0, (y1 - Math.max(0, y0)) * 1.25) * 1.75;
    tgtNow.lerp(tgt, 0.04); distNow += (dist - distNow) * 0.04;
    const want = (state.view ? VIEW[state.view] : VIEW[ex.view || "3q"]) + st.drag;
    state.yaw += (want - state.yaw) * (st.dragging ? 1 : 0.06);
    const el = 0.22;
    cam.position.set(tgtNow.x + Math.sin(state.yaw) * distNow * Math.cos(el), tgtNow.y + Math.sin(el) * distNow, Math.cos(state.yaw) * distNow * Math.cos(el));
    cam.lookAt(tgtNow);
    if (composer) composer.render(); else r.render(scene, cam);
    if (!sec.classList.contains("is-3d")) { sec.classList.add("is-3d"); window.PT3D.stage.ready = true; }
  }
  const lp = loop(canvas, (dt) => frame(dt), easeOff(canvas, resize, () => lp));
  window.PT3D.stage = {
    ready: false,
    set(id) { if (!window.PT_EXBY[id]) return; state.id = id; ex = window.PT_EXBY[id]; pl = RIG.player(ex); state.t = 0; st.drag = 0; state.view = null; tgtNow.copy(tgt); lp.kick(); frame(0); },
    speed(s) { state.speed = s; },
    play(on) { state.playing = on; lp.kick(); },
    view(v) { state.view = v; st.drag = 0; lp.kick(); },
    glow(on) { man.glow(on); lp.kick(); },
    render() { frame(0); }
  };
  lp.kick();
  document.dispatchEvent(new CustomEvent("pt:stage"));
}

/* ---------------- start ---------------- */
const heroCv = document.getElementById("gym3d"), stageCv = document.getElementById("stage3d");
function whenNear(el, fn) {
  let done = false;
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting || done) return;
    done = true; o.disconnect();
    try { fn(); } catch (err) { console.warn(err); fail(el); }
  }, { rootMargin: "400px" }).observe(el);
}
if (!RIG || !window.PT_EX) { [heroCv, stageCv].forEach((c) => c && fail(c)); }
else if (TIER === "none") { [heroCv, stageCv].forEach((c) => c && fail(c)); }
else {
  if (heroCv) { try { studio(heroCv); } catch (err) { console.warn(err); fail(heroCv); } }
  if (stageCv) whenNear(stageCv, () => stage(stageCv));
}
