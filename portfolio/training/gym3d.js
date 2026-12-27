/* ============================================================
   PERSONAL TRAINING — the 3D
   ------------------------------------------------------------
   1. The hero: a garden terrace of red sandstone and marble at
      night, below a Mughal mosque in the style of Lahore's
      Badshahi Mosque: a great iwan, arcades, three marble domes,
      minarets, lit arches reflected in a long pool, cypress,
      lanterns, fireflies, a crescent moon. On a marble octagon
      a woman in a sports hijab swings a kettlebell, the working
      muscles glowing gold.
   2. The exercise stage: the same athlete on a marble octagon
      before a lit jali arch, showing any exercise from the
      library, from any side, at any speed.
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
const GOLD = "#e2b65a";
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
// the face, painted: the sphere's u = 0.5 looks along +X, which is where she faces
function faceTex() {
  return tex(1024, 512, (g, W, H) => {
    g.fillStyle = "#a86e4b"; g.fillRect(0, 0, W, H);
    const cx = W / 2, ty = (a) => (a / Math.PI) * H, ux = (a) => cx + (a / TAU) * W;
    // soft shading: cheeks warm, temples and jaw a touch deeper
    let gr = g.createRadialGradient(cx, ty(1.78), 10, cx, ty(1.78), 150);
    gr.addColorStop(0, "rgba(196,132,96,.55)"); gr.addColorStop(1, "rgba(196,132,96,0)");
    g.fillStyle = gr; g.fillRect(cx - 200, 0, 400, H);
    [-1, 1].forEach((s) => {
      gr = g.createRadialGradient(ux(s * 0.52), ty(1.84), 4, ux(s * 0.52), ty(1.84), 34);
      gr.addColorStop(0, "rgba(200,104,92,.32)"); gr.addColorStop(1, "rgba(200,104,92,0)");
      g.fillStyle = gr; g.beginPath(); g.arc(ux(s * 0.52), ty(1.84), 34, 0, TAU); g.fill();
    });
    // eyes: almond, lined with kohl, dark brown iris
    [-1, 1].forEach((s) => {
      const ex = ux(s * 0.36), ey = ty(1.57), w = 27, h = 10;
      g.save(); g.beginPath(); g.moveTo(ex - w, ey); g.quadraticCurveTo(ex, ey - h * 1.5, ex + w, ey - 2); g.quadraticCurveTo(ex, ey + h * 1.2, ex - w, ey); g.closePath();
      g.fillStyle = "#efe4d6"; g.fill(); g.clip();
      g.fillStyle = "#3a2216"; g.beginPath(); g.arc(ex + s * 1, ey - 1, 9.5, 0, TAU); g.fill();
      g.fillStyle = "#120a06"; g.beginPath(); g.arc(ex + s * 1, ey - 1, 4.5, 0, TAU); g.fill();
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.arc(ex + s * 1 - 3, ey - 4, 2.2, 0, TAU); g.fill();
      g.restore();
      g.strokeStyle = "#1a0f0a"; g.lineWidth = 4.2; g.lineCap = "round";
      g.beginPath(); g.moveTo(ex - w - s * 0, ey); g.quadraticCurveTo(ex, ey - h * 1.55, ex + w + 6 * Math.sign(s || 1) * 0, ey - 2); g.stroke();
      // a small wing of liner at the outer corner
      const ox = ex + s * w;
      g.lineWidth = 3; g.beginPath(); g.moveTo(ox, ey - 2); g.lineTo(ox + s * 9, ey - 7); g.stroke();
      g.strokeStyle = "rgba(26,15,10,.55)"; g.lineWidth = 2; g.beginPath(); g.moveTo(ex - w + 6, ey + 3); g.quadraticCurveTo(ex, ey + h * 1.25, ex + w - 4, ey + 1); g.stroke();
      // brows
      g.strokeStyle = "#20130c"; g.lineWidth = 6; g.beginPath(); g.moveTo(ex - s * 24, ty(1.43) + 4); g.quadraticCurveTo(ex + s * 2, ty(1.43) - 9, ex + s * 30, ty(1.43) + 2); g.stroke();
    });
    // nose: a soft shadow line and nostrils
    g.strokeStyle = "rgba(110,62,40,.45)"; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 9, ty(1.6)); g.quadraticCurveTo(cx - 12, ty(1.75), cx - 13, ty(1.84)); g.stroke();
    g.fillStyle = "rgba(90,48,30,.55)"; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(cx + s * 9, ty(1.9), 5, 3, 0, 0, TAU); g.fill(); });
    // lips: a muted rose, a hint of a smile
    const my = ty(2.05);
    g.fillStyle = "#8c4a44"; g.beginPath(); g.moveTo(cx - 30, my); g.quadraticCurveTo(cx - 14, my - 11, cx, my - 6); g.quadraticCurveTo(cx + 14, my - 11, cx + 30, my); g.quadraticCurveTo(cx, my + 4, cx - 30, my); g.fill();
    g.fillStyle = "#9a554e"; g.beginPath(); g.moveTo(cx - 28, my + 1); g.quadraticCurveTo(cx, my + 4, cx + 28, my + 1); g.quadraticCurveTo(cx, my + 17, cx - 28, my + 1); g.fill();
    g.strokeStyle = "#5a2a26"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 31, my - 1); g.quadraticCurveTo(cx, my + 5, cx + 31, my - 1); g.stroke();
    g.fillStyle = "rgba(255,230,215,.22)"; g.beginPath(); g.ellipse(cx + 2, my + 8, 10, 3, 0, 0, TAU); g.fill();
  });
}
// the hijab: a snug sports hijab with an oval opening for the face
function hijabTex(alpha) {
  return tex(512, 256, (g, W, H) => {
    const cx = W / 2;
    if (alpha) {
      g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
      g.fillStyle = "#000"; g.beginPath(); g.ellipse(cx, H * 0.575, W * 0.116, H * 0.245, 0, 0, TAU); g.fill();
      return;
    }
    g.fillStyle = "#d9c9ae"; g.fillRect(0, 0, W, H);
    // soft folds that sweep back from the face
    for (let i = 0; i < 26; i++) {
      const y = H * (0.25 + rand() * 0.75);
      g.strokeStyle = "rgba(120,100,80," + (0.05 + rand() * 0.07) + ")"; g.lineWidth = 2 + rand() * 5;
      g.beginPath(); g.moveTo(cx + 70, y); g.bezierCurveTo(cx + 140, y - 20, W - 60, y + 10, W, y - 4); g.stroke();
      g.beginPath(); g.moveTo(cx - 70, y); g.bezierCurveTo(cx - 140, y - 20, 60, y + 10, 0, y - 4); g.stroke();
    }
    // the folded edge around the face and a band of the under-scarf
    g.strokeStyle = "#c8b593"; g.lineWidth = 14; g.beginPath(); g.ellipse(cx, H * 0.575, W * 0.116 + 7, H * 0.245 + 7, 0, 0, TAU); g.stroke();
    g.strokeStyle = "#0f5c4a"; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, H * 0.575, W * 0.116 + 2, H * 0.245 + 2, 0, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  }, { aniso: 4 });
}
function athlete(env) {
  const GOLDHOT = C("#ffb54a");
  const fab = (col, sheen, rough) => new THREE.MeshPhysicalMaterial({ color: C(col), roughness: rough || 0.9, metalness: 0, sheen: 0.45, sheenRoughness: 0.8, sheenColor: C(sheen), envMap: env, envMapIntensity: 0.28 });
  const top = fab("#0e5545", "#3f9f82");
  const pants = fab("#22232b", "#6c7085");
  const scarf = new THREE.MeshPhysicalMaterial({ color: C("#ffffff"), map: hijabTex(false), alphaMap: hijabTex(true), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.86, sheen: 1, sheenRoughness: 0.5, sheenColor: C("#fff3dc"), envMap: env, envMapIntensity: 0.5 });
  const scarfS = new THREE.MeshPhysicalMaterial({ color: C("#d9c9ae"), roughness: 0.86, sheen: 1, sheenRoughness: 0.5, sheenColor: C("#fff3dc"), envMap: env, envMapIntensity: 0.5 });
  const skin = new THREE.MeshPhysicalMaterial({ color: C("#a86e4b"), roughness: 0.58, sheen: 0.4, sheenColor: C("#ffcfb0"), clearcoat: 0.08, envMap: env, envMapIntensity: 0.45 });
  const face = skin.clone(); face.map = faceTex(); face.color = C("#ffffff"); face.emissiveMap = face.map; face.emissive = C("#ffffff"); face.emissiveIntensity = 0.16;
  const shoe = new THREE.MeshStandardMaterial({ color: C("#f1ece4"), roughness: 0.55, envMap: env });
  const sole = new THREE.MeshStandardMaterial({ color: C("#e0b562"), emissive: C("#e0b562"), emissiveIntensity: 0.18, roughness: 0.4, metalness: 0.3 });
  const trim = new THREE.MeshStandardMaterial({ color: C("#e2b65a"), emissive: C("#a3741f"), emissiveIntensity: 0.25, roughness: 0.32, metalness: 0.8, envMap: env });
  const cuff = new THREE.MeshStandardMaterial({ color: C("#17181e"), roughness: 0.9 });
  const LOWER = { glutes: 1, hipflex: 1, quads: 1, hams: 1, calves: 1 };
  const mus = {};
  const M = (k) => {
    if (!mus[k]) { const b = LOWER[k] ? pants : top; mus[k] = b.clone(); mus[k].emissive = GOLDHOT.clone(); mus[k].emissiveIntensity = 0; }
    return mus[k];
  };
  const fig = new THREE.Group();
  const segs = {};
  function seg(name) { const g = new THREE.Group(); g.matrixAutoUpdate = false; fig.add(g); segs[name] = g; return g; }
  const ring = (rTop, rBot, h, y, mat, sx, sz) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, LOW ? 16 : 28, 1, true), mat); m.position.y = y; m.scale.set(sx || 1, 1, sz || 1); m.castShadow = true; return m; };
  // pelvis: joggers, with the long top falling over the hips
  let g = seg("pelvis");
  g.add(blob(pants, 0.112, 0.104, 0.156, 0, 0.03, 0));
  g.add(blob(M("glutes"), 0.064, 0.08, 0.068, -0.06, -0.012, 0.064), blob(M("glutes"), 0.064, 0.08, 0.068, -0.06, -0.012, -0.064));
  g.add(blob(M("hipflex"), 0.028, 0.05, 0.042, 0.082, 0.02, 0.07), blob(M("hipflex"), 0.028, 0.05, 0.042, 0.082, 0.02, -0.07));
  const hemM = top.clone(); hemM.side = THREE.DoubleSide;
  g.add(ring(1, 1.07, 0.13, 0.075, hemM, 0.128, 0.162));
  const hemT = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 6, LOW ? 16 : 28), trim); hemT.rotation.x = Math.PI / 2; hemT.scale.set(0.138, 0.172, 0.12); hemT.position.y = 0.01; g.add(hemT);
  // abdomen: a smooth waist
  g = seg("abd");
  g.add(blob(top, 0.1, 0.13, 0.122, 0, 0.1, 0));
  g.add(blob(M("abs"), 0.03, 0.11, 0.08, 0.072, 0.1, 0));
  g.add(blob(M("obliques"), 0.05, 0.08, 0.03, 0.02, 0.09, 0.1, 0.2), blob(M("obliques"), 0.05, 0.08, 0.03, 0.02, 0.09, -0.1, 0.2));
  g.add(blob(M("lowback"), 0.03, 0.095, 0.062, -0.074, 0.09, 0));
  // chest
  g = seg("chest");
  g.add(blob(top, 0.114, 0.158, 0.156, 0, 0.118, 0));
  const yoke = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 6, LOW ? 12 : 18), top); yoke.rotation.x = Math.PI / 2; yoke.position.set(-0.012, 0.212, 0); yoke.castShadow = true; g.add(yoke);
  g.add(blob(M("chest"), 0.034, 0.05, 0.056, 0.08, 0.14, 0.054), blob(M("chest"), 0.034, 0.05, 0.056, 0.08, 0.14, -0.054));
  g.add(blob(M("lats"), 0.05, 0.115, 0.034, -0.03, 0.1, 0.12, 0.15), blob(M("lats"), 0.05, 0.115, 0.034, -0.03, 0.1, -0.12, 0.15));
  g.add(blob(M("upperback"), 0.04, 0.095, 0.1, -0.08, 0.175, 0));
  // neck and head: the hijab covers the neck and falls onto the shoulders
  g = seg("neck");
  const drapeP = [[0.064, 0.2], [0.066, 0.13], [0.07, 0.075], [0.084, 0.035], [0.106, 0.0], [0.12, -0.04], [0.127, -0.08], [0.124, -0.104]].map((p) => new THREE.Vector2(p[0], p[1]));
  const drape = new THREE.Mesh(new THREE.LatheGeometry(drapeP, LOW ? 16 : 32), scarfS); drape.scale.set(1.0, 1, 0.95); drape.castShadow = true; g.add(drape);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), face); head.scale.set(0.09, 0.11, 0.08); head.position.set(0.018, 0.196, 0); head.castShadow = true; g.add(head);
  g.add(blob(skin, 0.011, 0.019, 0.01, 0.101, 0.177, 0));
  const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), scarf); shell.scale.set(0.103, 0.124, 0.091); shell.position.set(0.008, 0.204, 0); shell.castShadow = true;
  shell.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaMap: scarf.alphaMap, alphaTest: 0.5 }); g.add(shell);
  g.add(blob(scarfS, 0.058, 0.056, 0.06, -0.074, 0.246, 0));
  // arms: long sleeves, gold cuffs
  ["L", "R"].forEach((S) => {
    const sg = S === "L" ? 1 : -1;
    g = seg("uarm" + S);
    let m = new THREE.Mesh(limbGeo(0.3, 0.047, 0.036, 0.004), top); m.castShadow = true; g.add(m);
    g.add(blob(M("delts"), 0.058, 0.07, 0.058, 0, -0.03, 0));
    g.add(blob(M("biceps"), 0.028, 0.076, 0.03, 0.026, -0.155, 0));
    g.add(blob(M("triceps"), 0.028, 0.08, 0.032, -0.028, -0.14, 0));
    g = seg("farm" + S);
    m = new THREE.Mesh(limbGeo(0.25, 0.038, 0.029, 0.003), top); m.castShadow = true; g.add(m);
    g.add(blob(top, 0.036, 0.036, 0.036, 0, 0, 0));
    g.add(blob(M("forearms"), 0.03, 0.074, 0.033, 0.006, -0.07, 0));
    g.add(ring(0.031, 0.031, 0.022, -0.236, trim));
    g = seg("hand" + S);
    g.add(blob(skin, 0.022, 0.02, 0.024, 0, 0, 0));
    g.add(blob(skin, 0.022, 0.044, 0.037, 0, -0.043, 0));
    g.add(blob(skin, 0.024, 0.024, 0.035, 0.012, -0.08, 0));
    g.add(blob(skin, 0.013, 0.027, 0.013, 0.02, -0.031, sg * 0.027));
    g = seg("thigh" + S);
    m = new THREE.Mesh(limbGeo(0.44, 0.088, 0.055, 0.008), pants); m.castShadow = true; g.add(m);
    g.add(blob(M("quads"), 0.048, 0.165, 0.058, 0.04, -0.19, 0));
    g.add(blob(M("hams"), 0.046, 0.155, 0.052, -0.04, -0.2, 0));
    const st = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.4, 0.008), trim); st.position.set(0, -0.2, sg * 0.074); st.rotation.x = sg * 0.075; g.add(st);
    g = seg("shin" + S);
    m = new THREE.Mesh(limbGeo(0.43, 0.058, 0.041, 0.006), pants); m.castShadow = true; g.add(m);
    g.add(blob(pants, 0.05, 0.05, 0.05, 0, 0, 0));
    g.add(blob(M("calves"), 0.042, 0.095, 0.045, -0.032, -0.13, 0));
    const sst = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.36, 0.008), trim); sst.position.set(0, -0.2, sg * 0.051); sst.rotation.x = sg * 0.04; g.add(sst);
    g.add(ring(0.043, 0.042, 0.04, -0.405, cuff));
    g = seg("foot" + S);
    g.add(blob(shoe, 0.04, 0.04, 0.04, 0, 0, 0));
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
        const target = (hot[k] || 0) * pulse * 1.1;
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
    25: new THREE.MeshStandardMaterial({ map: plateTex("#c4532f", "25"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 }),
    20: new THREE.MeshStandardMaterial({ map: plateTex("#3a66c4", "20"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 }),
    15: new THREE.MeshStandardMaterial({ map: plateTex("#e2b65a", "15"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 }),
    10: new THREE.MeshStandardMaterial({ map: plateTex("#2f9a6e", "10"), roughness: 0.7, envMap: env, envMapIntensity: 0.4 })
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
  const kbCols = { 8: "#b4502f", 12: "#0f5a48", 16: "#d9a84a", 20: "#e9e0d0", 24: "#2f4f9a", 28: "#7a2e3a", 32: "#1c1a20" };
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
    if (painted) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.1 * s * 0.98, 0.006, 8, 40), new THREE.MeshStandardMaterial({ color: C("#e2b65a"), roughness: 0.3, metalness: 0.9, envMap: env })); band.rotation.x = Math.PI / 2; band.position.y = -0.12 * s; g.add(band); }
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return g;
  }
  function benchModel() {
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.075, 0.3), new THREE.MeshPhysicalMaterial({ color: C("#121417"), roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.4, envMap: env }));
    pad.position.y = -0.0375; g.add(pad);
    const seam = new THREE.Mesh(new THREE.BoxGeometry(1.205, 0.006, 0.305), new THREE.MeshStandardMaterial({ color: C(GOLD), emissive: C(GOLD), emissiveIntensity: 0.4 })); seam.position.y = -0.073; g.add(seam);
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

/* ---------------- Mughal architecture, built from code ----------------
   Far away and lit by floodlights at night, so the light is baked into
   vertex colours and each material is merged into a single mesh.        */
const V2 = (x, y) => new THREE.Vector2(x, y);
// the opening of a cusped (lobed) two-centred arch: jambs up to hs, then the arch, back down
function archPts(w, hs, y0, k, n, dc, seg) {
  const R = k * w, cx = R - w / 2, ta = Math.acos((w / 2 - R) / R), N = seg || 36;
  const pts = [V2(-w / 2, y0)];
  for (let i = 0; i <= N; i++) { const u = i / N, th = Math.PI + (ta - Math.PI) * u, r = R - dc * (1 - Math.abs(Math.cos(Math.PI * n * u))); pts.push(V2(cx + Math.cos(th) * r, hs + Math.sin(th) * r)); }
  for (let i = N - 1; i >= 0; i--) { const p = pts[i + 1]; pts.push(V2(-p.x, p.y)); }
  pts.push(V2(w / 2, y0));
  return pts;
}
const archTop = (w, hs, k) => { const R = k * w, ta = Math.acos((w / 2 - R) / R); return hs + R * Math.sin(ta); };
// a band of width bw running along a path (offset outward, to the left of the direction of travel)
function stripGeo(pts, bw, z) {
  const pos = [], N = pts.length;
  const off = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], tx = b.x - a.x, ty = b.y - a.y, l = Math.hypot(tx, ty) || 1;
    return V2(p.x - (ty / l) * bw, p.y + (tx / l) * bw);
  });
  for (let i = 0; i < N - 1; i++) {
    const a = pts[i], b = pts[i + 1], c = off[i + 1], d = off[i];
    pos.push(a.x, a.y, z, b.x, b.y, z, c.x, c.y, z, a.x, a.y, z, c.x, c.y, z, d.x, d.y, z);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  // the winding depends on the direction of travel: make every face look forward (+Z)
  const nz = g.attributes.normal.getZ(0);
  if (nz < 0) { const p = g.attributes.position; for (let i = 0; i < p.count; i += 3) { const x = p.getX(i + 1), y = p.getY(i + 1); p.setXY(i + 1, p.getX(i + 2), p.getY(i + 2)); p.setXY(i + 2, x, y); } g.computeVertexNormals(); }
  return g;
}
// the inside faces of an opening, from the front face back to depth
function revealGeo(pts, depth) {
  const pos = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    pos.push(a.x, a.y, 0, a.x, a.y, -depth, b.x, b.y, -depth, a.x, a.y, 0, b.x, b.y, -depth, b.x, b.y, 0);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
}
function wallFace(x0, x1, y0, y1, holes) {
  const s = new THREE.Shape([V2(x0, y0), V2(x1, y0), V2(x1, y1), V2(x0, y1)]);
  holes.forEach((h) => s.holes.push(new THREE.Path(h)));
  return new THREE.ShapeGeometry(s, 1);
}
function rectStrip(x0, y0, x1, y1, bw, z) { return stripGeo([V2(x0, y0), V2(x0, y1), V2(x1, y1), V2(x1, y0)], bw, z); }
// an onion dome on its drum: r at the widest, h tall
function domeGeo(r, h, seg) {
  const prof = [[0.86, 0], [0.95, 0.08], [1, 0.22], [0.98, 0.36], [0.88, 0.5], [0.68, 0.65], [0.44, 0.78], [0.24, 0.88], [0.1, 0.95], [0.035, 1]];
  const curve = new THREE.SplineCurve(prof.map((p) => V2(p[0] * r, p[1] * h)));
  const pts = curve.getPoints(28); pts.push(V2(0.0001, h));
  return new THREE.LatheGeometry(pts, seg || 40);
}
function finialGeo(s) {
  const pts = [[0.0001, 0], [0.3, 0.05], [0.34, 0.25], [0.14, 0.45], [0.22, 0.62], [0.24, 0.8], [0.1, 0.98], [0.16, 1.12], [0.17, 1.28], [0.06, 1.42], [0.03, 2.1], [0.0001, 2.2]];
  return new THREE.LatheGeometry(pts.map((p) => V2(p[0] * s, p[1] * s)), 12);
}
function kangura() {
  // one merlon of the parapet: a little lobed arch, solid
  const p = archPts(0.72, 0.42, 0, 0.62, 1.5, 0.05, 10);
  return new THREE.ShapeGeometry(new THREE.Shape(p), 1);
}
// buckets of geometry per material, merged at the end with the light baked in
function builder() {
  const B = {};
  const mt = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  function put(kind, geo, x, y, z, ry, sx, sy, sz) {
    e.set(0, ry || 0, 0); q.setFromEuler(e); pv.set(x || 0, y || 0, z || 0); sv.set(sx || 1, sy || sx || 1, sz || sx || 1);
    mt.compose(pv, q, sv);
    (B[kind] = B[kind] || []).push({ geo, m: mt.clone() });
  }
  function bake(kinds, light) {
    const out = new THREE.Group();
    for (const k in B) {
      const K = kinds[k]; if (!K) continue;
      let n = 0; const parts = B[k].map((it) => { let g = it.geo.index ? it.geo.toNonIndexed() : it.geo.clone(); g.applyMatrix4(it.m); if (!g.attributes.normal) g.computeVertexNormals(); n += g.attributes.position.count; return g; });
      const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
      let o = 0; const c = new THREE.Color();
      parts.forEach((g) => {
        const p = g.attributes.position, nn = g.attributes.normal;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
          pos[o * 3] = x; pos[o * 3 + 1] = y; pos[o * 3 + 2] = z;
          light(c, K, x, y, z, nn.getX(i), nn.getY(i), nn.getZ(i), (o / 3) | 0);
          col[o * 3] = c.r; col[o * 3 + 1] = c.g; col[o * 3 + 2] = c.b; o++;
        }
        g.dispose();
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
      geo.computeBoundingSphere();
      const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: K.both ? THREE.DoubleSide : THREE.FrontSide }));
      mesh.name = k; out.add(mesh);
    }
    return out;
  }
  return { put, bake, B };
}
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
// floodlights from the courtyard: warm from the front and below, cool moonlight from above left
function floodLight(H) {
  const warm = [1.0, 0.8, 0.6], cool = [0.5, 0.62, 1.0];
  return (c, K, x, y, z, nx, ny, nz, tri) => {
    const a = K._c || (K._c = C(K.col));
    if (K.flat) { c.setRGB(a.r * K.flat, a.g * K.flat, a.b * K.flat); if (K.grad) { const t = Math.max(0, Math.min(1, (y - K.grad[0]) / (K.grad[1] - K.grad[0]))); c.multiplyScalar(1 - t * 0.7); } return; }
    const fall = 1 - 0.45 * Math.min(1, Math.max(0, y) / H);
    const f = Math.max(0, nx * 0.05 - ny * 0.18 + nz * 0.98) * fall * (K.k || 1);
    const m = Math.max(0, -nx * 0.55 + ny * 0.75 + nz * 0.36) * 0.22;
    const amb = 0.13;
    const v = K.noise ? 0.9 + 0.18 * hash(tri + (K.seed || 0)) : 1;
    c.setRGB(a.r * (amb + f * warm[0] * 1.25 + m * cool[0]) * v, a.g * (amb + f * warm[1] * 1.25 + m * cool[1]) * v, a.b * (amb + f * warm[2] * 1.25 + m * cool[2]) * v);
  };
}
/* the mosque: a prayer hall of red sandstone with marble inlay, a great central iwan,
   five arches either side, three marble domes, corner turrets, and two tall minarets
   joined to it by arcades. Front faces +Z, ground at y = 0, units about a metre.     */
function badshahi() {
  const { put, bake } = builder();
  const W = 42, HH = 15, PL = 1.4; // half width, hall height, plinth
  // plinth and steps
  put("sand", new THREE.BoxGeometry(160, PL, 52), 0, PL / 2, -10);
  put("marble", new THREE.BoxGeometry(160.4, 0.18, 52.4), 0, PL, -10);
  for (let i = 0; i < 5; i++) { const h = (PL * (5 - i)) / 6; put("sand", new THREE.BoxGeometry(26 + i * 0.8, h, 0.9), 0, h / 2, 16.45 + i * 0.9); }
  const g0 = PL + 0.2;
  const IW = 11, IH = 27, ID = 7, bw = 13, bhs = g0 + 11.2, bk = 0.64;
  // side bays: five each side of the iwan
  const bay = 6.2, aw = 4.3, ahs = 6.0, ak = 0.66, ad = 1.8, kg = kangura(), atop = archTop(aw, g0 + ahs, ak);
  const half = (W - IW), mid = (W + IW) / 2;
  for (let s = -1; s <= 1; s += 2) {
    const bays = [], holes = [];
    for (let j = 0; j < 5; j++) bays.push(s * (IW + bay / 2 + j * bay));
    bays.forEach((bx) => holes.push(archPts(aw, g0 + ahs, g0 + 0.5, ak, 3, 0.22).map((p) => V2(p.x + bx, p.y))));
    put("sand", wallFace(s < 0 ? -W : IW, s < 0 ? -IW : W, PL, HH, holes), 0, 0, 0);
    holes.forEach((h, i) => {
      const bx = bays[i];
      put("soffit", revealGeo(h.concat([h[0]]), ad), 0, 0, 0);
      put("glow", new THREE.PlaneGeometry(aw + 0.4, atop - g0 + 0.6), bx, (atop + g0) / 2, -ad);
      put("marble", stripGeo(h, 0.24, 0.02), 0, 0, 0);
      put("marble", rectStrip(bx - aw / 2 - 0.75, g0 + 0.5, bx + aw / 2 + 0.75, atop + 0.9, 0.2, 0.02), 0, 0, 0);
      // a rosette in each spandrel
      [-1, 1].forEach((d) => put("marble", new THREE.CircleGeometry(0.34, 12), bx + d * (aw / 2 + 0.05), atop + 0.05, 0.03));
    });
    // slim pilasters between the bays
    for (let j = 0; j <= 5; j++) put("marble", new THREE.BoxGeometry(0.18, HH - g0 - 1.2, 0.1), s * (IW + j * bay), (HH + g0) / 2 - 0.6, 0.05);
    // a band of panels above the arches, the eave (chhajja), and the parapet of merlons
    const cx = s * mid;
    put("marble", new THREE.BoxGeometry(half, 0.22, 0.12), cx, 11.6, 0.06);
    for (let j = 0; j < 10; j++) { const x = s * (IW + 1.55 + j * 3.1); put("marble", rectStrip(x - 1.2, 12.0, x + 1.2, 13.0, 0.12, 0.04), 0, 0, 0); }
    put("sand", new THREE.BoxGeometry(half + 0.8, 0.3, 1.6), cx + s * 0.4, 13.5, 0.6);
    put("marble", new THREE.BoxGeometry(half + 0.82, 0.08, 1.62), cx + s * 0.4, 13.66, 0.6);
    put("sand", new THREE.BoxGeometry(half, 1.0, 1.0), cx, HH - 0.5, -0.5);
    for (let x = IW + 0.5; x <= W - 0.5; x += 0.95) put("sand", kg, s * x, HH, 0.02, 0, 1.1, 1.3, 1);
    // the roof behind the facade, clear of the iwan
    put("sand", new THREE.BoxGeometry(half, 0.6, 5), cx, HH - 0.3, -3.0);
  }
  put("sand", new THREE.BoxGeometry(2 * W, 0.6, 23.3), 0, HH - 0.3, -16.85);
  // the great iwan in the middle
  const big = archPts(bw, bhs, g0 + 0.3, bk, 4, 0.55, 56);
  const btop = archTop(bw, bhs, bk);
  put("sand", wallFace(-IW, IW, PL, IH, [big]), 0, 0, 2.2);
  put("soffit", revealGeo(big.concat([big[0]]), ID), 0, 0, 2.2);
  put("sand", new THREE.BoxGeometry(0.4, IH - PL, ID + 0.2), -IW + 0.2, (IH + PL) / 2, 2.2 - ID / 2);
  put("sand", new THREE.BoxGeometry(0.4, IH - PL, ID + 0.2), IW - 0.2, (IH + PL) / 2, 2.2 - ID / 2);
  // the back of the iwan: a doorway and windows, lit from inside
  const door = archPts(4.2, g0 + 4.6, g0 + 0.2, 0.62, 3, 0.18).map((p) => V2(p.x, p.y));
  const winL = archPts(1.8, g0 + 8.2, g0 + 6.4, 0.62, 2, 0.1).map((p) => V2(p.x - 3.6, p.y));
  const winR = winL.map((p) => V2(-p.x, p.y)).reverse();
  const winT = archPts(2.6, g0 + 10.8, g0 + 8.6, 0.62, 2, 0.12);
  put("soffitB", wallFace(-bw / 2 - 0.2, bw / 2 + 0.2, PL, btop + 0.2, [door, winL, winR, winT]), 0, 0, 2.2 - ID);
  put("glow", new THREE.PlaneGeometry(bw, btop), 0, btop / 2 + PL, 2.2 - ID - 0.4);
  [door, winL, winR, winT].forEach((h) => put("marble", stripGeo(h, 0.14, 0.02), 0, 0, 2.2 - ID));
  put("marble", stripGeo(big, 0.42, 0.02), 0, 0, 2.2);
  put("marble", stripGeo(archPts(bw + 1.2, bhs, g0 + 0.3, bk, 4, 0.55, 56), 0.16, 0.02), 0, 0, 2.2);
  put("marble", rectStrip(-bw / 2 - 1.7, g0 + 0.3, bw / 2 + 1.7, btop + 1.6, 0.36, 0.02), 0, 0, 2.2);
  put("marble", rectStrip(-IW + 0.6, PL + 0.4, IW - 0.6, IH - 1.6, 0.22, 0.02), 0, 0, 2.2);
  [-1, 1].forEach((d) => { put("marble", new THREE.CircleGeometry(0.9, 16), d * (bw / 2 + 0.15), btop + 0.3, 2.23); put("gold", new THREE.CircleGeometry(0.35, 12), d * (bw / 2 + 0.15), btop + 0.3, 2.25); });
  // an inlaid panel band across the top of the iwan
  put("marble", rectStrip(-bw / 2 - 1.7, btop + 2.3, bw / 2 + 1.7, IH - 2.4, 0.16, 0.02), 0, 0, 2.2);
  for (let x = -7.5; x <= 7.5; x += 2.5) put("marble", new THREE.CircleGeometry(0.42, 8), x, (btop + 2.3 + IH - 2.4) / 2, 2.23);
  put("sand", new THREE.BoxGeometry(2 * IW + 0.8, 0.3, 1.2), 0, IH - 1.1, 2.4);
  put("marble", new THREE.BoxGeometry(2 * IW + 0.82, 0.08, 1.22), 0, IH - 0.95, 2.4);
  for (let x = -IW + 0.5; x <= IW - 0.5; x += 0.95) put("sand", kg, x, IH - 0.95, 2.25, 0, 1.1, 1.3, 1);
  put("sand", new THREE.BoxGeometry(2 * IW, IH - btop - 0.6, 6.8), 0, (IH + btop + 0.6) / 2, -1.2);
  // turrets with little kiosks
  function turret(x, z, r, h, top) {
    put("sand", new THREE.CylinderGeometry(r * 0.86, r, h, 8), x, h / 2, z, Math.PI / 8);
    for (let y = 3; y < h - 1; y += 3.2) put("marble", new THREE.CylinderGeometry(r * 0.95, r * 0.95, 0.22, 8, 1, true), x, y, z, Math.PI / 8);
    put("marble", new THREE.CylinderGeometry(r * 1.35, r * 1.1, 0.3, 8), x, h, z, Math.PI / 8);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; put("marble", new THREE.BoxGeometry(0.16 * r, top * 0.62, 0.16 * r), x + Math.cos(a) * r * 0.85, h + 0.15 + top * 0.31, z + Math.sin(a) * r * 0.85); }
    put("glow2", new THREE.CylinderGeometry(r * 0.7, r * 0.7, top * 0.6, 8), x, h + 0.15 + top * 0.3, z);
    put("marble", new THREE.CylinderGeometry(r * 1.3, r * 1.3, 0.2, 8), x, h + 0.15 + top * 0.62, z, Math.PI / 8);
    put("dome", domeGeo(r * 0.95, top * 0.85, 16), x, h + 0.25 + top * 0.62, z);
    put("gold", finialGeo(r * 0.5), x, h + 0.2 + top * 0.62 + top * 0.84, z);
  }
  [-IW, IW].forEach((x) => turret(x, 2.2, 0.9, IH + 2.5, 3.2));
  [-W, W].forEach((x) => { turret(x, 0.4, 1.15, HH + 6, 3.6); turret(x, -28.6, 1.15, HH + 6, 3.6); });
  // three domes on drums
  function dome(x, z, r, base, drumH) {
    put("sand", new THREE.CylinderGeometry(r * 0.86, r * 0.9, drumH, 40), x, base + drumH / 2, z);
    put("marble", new THREE.CylinderGeometry(r * 0.875, r * 0.875, 0.3, 40, 1, true), x, base + drumH - 0.9, z);
    put("marble", new THREE.CylinderGeometry(r * 0.89, r * 0.89, 0.25, 40, 1, true), x, base + 0.6, z);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; put("marble", new THREE.BoxGeometry(0.14, drumH - 1.6, 0.14), x + Math.cos(a) * r * 0.88, base + drumH / 2 - 0.1, z + Math.sin(a) * r * 0.88); }
    put("dome", domeGeo(r, r * 1.3, 48), x, base + drumH, z);
    put("domeband", new THREE.CylinderGeometry(r * 0.87, r * 0.87, 0.35, 48, 1, true), x, base + drumH + 0.15, z);
    put("gold", finialGeo(r * 0.16), x, base + drumH + r * 1.28, z);
  }
  dome(0, -15, 9.6, HH - 0.3, 7.5);
  dome(-23, -15, 6.8, HH - 0.3, 5);
  dome(23, -15, 6.8, HH - 0.3, 5);
  // minarets: octagonal, in three stages with balconies, crowned by a marble kiosk
  function minaret(x, z) {
    const h = 46, rb = 3.6, rt = 2.7;
    put("sand", new THREE.CylinderGeometry(rb + 1.4, rb + 1.6, 4, 8), x, PL + 2, z, Math.PI / 8);
    put("marble", new THREE.CylinderGeometry(rb + 1.45, rb + 1.45, 0.25, 8, 1, true), x, PL + 3.9, z, Math.PI / 8);
    put("sand", new THREE.CylinderGeometry(rt, rb, h, 8), x, PL + h / 2, z, Math.PI / 8);
    for (let y = 6; y < h; y += 2.2) { const rr = rb + (rt - rb) * (y / h) + 0.03; put("marble", new THREE.CylinderGeometry(rr, rr, 0.16, 8, 1, true), x, PL + y, z, Math.PI / 8); }
    [15, 29, 41].forEach((y) => {
      const rr = rb + (rt - rb) * (y / h);
      put("sand", new THREE.CylinderGeometry(rr + 1.2, rr + 0.1, 1.4, 8), x, PL + y - 0.7, z, Math.PI / 8);
      put("marble", new THREE.CylinderGeometry(rr + 1.25, rr + 1.25, 0.25, 8), x, PL + y, z, Math.PI / 8);
      put("marble", new THREE.CylinderGeometry(rr + 1.15, rr + 1.15, 1.0, 8, 1, true), x, PL + y + 0.6, z, Math.PI / 8);
      put("glow2", new THREE.CylinderGeometry(rr + 0.2, rr + 0.2, 0.9, 8, 1, true), x, PL + y + 0.55, z, Math.PI / 8);
    });
    const top = PL + h;
    put("marble", new THREE.CylinderGeometry(rt + 0.9, rt + 0.3, 0.5, 8), x, top + 0.25, z, Math.PI / 8);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; put("marble", new THREE.BoxGeometry(0.38, 3.2, 0.38), x + Math.cos(a) * (rt + 0.2), top + 2.1, z + Math.sin(a) * (rt + 0.2)); }
    put("glow2", new THREE.CylinderGeometry(rt * 0.85, rt * 0.85, 3.0, 8), x, top + 2.0, z);
    put("marble", new THREE.CylinderGeometry(rt + 1.1, rt + 0.5, 0.35, 8), x, top + 3.8, z, Math.PI / 8);
    put("dome", domeGeo(rt + 0.25, 4.6, 24), x, top + 3.95, z);
    put("gold", finialGeo(0.75), x, top + 8.4, z);
  }
  // arcades running out to the minarets
  function arcade(x0, x1, z) {
    const n = Math.round((x1 - x0) / 4.2), step = (x1 - x0) / n, hs = [], h = 9;
    for (let i = 0; i < n; i++) hs.push(archPts(2.6, g0 + 3.6, g0 + 0.3, 0.64, 2, 0.14).map((p) => V2(p.x + x0 + step * (i + 0.5), p.y)));
    put("sand", wallFace(x0, x1, PL, h, hs), 0, 0, z);
    hs.forEach((hh, i) => { put("soffit", revealGeo(hh.concat([hh[0]]), 1.2), 0, 0, z); put("glow", new THREE.PlaneGeometry(3, 5.4), x0 + step * (i + 0.5), g0 + 2.4, z - 1.2); put("marble", stripGeo(hh, 0.16, 0.02), 0, 0, z); });
    put("marble", new THREE.BoxGeometry(x1 - x0, 0.14, 0.1), (x0 + x1) / 2, h - 1.6, z + 0.05);
    for (let x = x0 + 0.5; x <= x1 - 0.4; x += 0.95) put("sand", kg, x, h, z + 0.02, 0, 1.0, 1.1, 1);
  }
  arcade(-66, -W - 1.2, 1.2); arcade(W + 1.2, 66, 1.2);
  minaret(-70, 3); minaret(70, 3);
  const SAND = "#b4502f";
  return bake({
    sand: { col: SAND, noise: true, k: 1.0 },
    marble: { col: "#f2ebe0", k: 1.05 },
    dome: { col: "#f6f0e6", k: 1.22 },
    domeband: { col: "#d7c7ae", k: 1.0 },
    gold: { col: "#ffcf6e", flat: 1.25 },
    soffit: { col: "#ff9a52", flat: 0.95, grad: [PL, 26] },
    soffitB: { col: "#d06a3c", flat: 0.85 },
    glow: { col: "#ffb066", flat: 1.6, grad: [PL, 24] },
    glow2: { col: "#ffc27a", flat: 1.5 }
  }, floodLight(48));
}
// a jali: marble lattice of eight-pointed stars, as an alpha map
function jaliTex(cells, aspect) {
  return tex(512, Math.round(512 / (aspect || 1)), (g, W, H) => {
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    const s = W / cells;
    g.fillStyle = "#000";
    for (let y = s / 2; y < H; y += s) for (let x = s / 2; x < W; x += s) {
      g.save(); g.translate(x, y);
      // an eight-pointed star cut through the stone, and small diamonds between
      g.beginPath();
      for (let i = 0; i < 16; i++) { const r = i % 2 ? s * 0.2 : s * 0.38, a = (i / 16) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill();
      g.rotate(Math.PI / 4); g.fillRect(s * 0.5 - s * 0.07, -s * 0.07, s * 0.14, s * 0.14);
      g.restore();
    }
    g.strokeStyle = "#fff"; g.lineWidth = s * 0.3; g.strokeRect(0, 0, W, H);
  }, { data: true, aniso: 4 });
}
// red sandstone paving with white marble inlay
function pavingTex(star) {
  return tex(1024, 1024, (g, W, H) => {
    g.fillStyle = "#8e3b24"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) { const v = rand(); g.fillStyle = v < 0.5 ? "rgba(60,20,10," + rand() * 0.25 + ")" : "rgba(220,140,100," + rand() * 0.12 + ")"; g.fillRect(rand() * W, rand() * H, 2, 2); }
    for (let i = 0; i < 18; i++) { g.strokeStyle = "rgba(70,25,12," + (0.05 + rand() * 0.08) + ")"; g.lineWidth = 6 + rand() * 18; g.beginPath(); const y = rand() * H; g.moveTo(0, y); g.bezierCurveTo(W / 3, y + rand() * 80 - 40, W * 2 / 3, y + rand() * 80 - 40, W, y + rand() * 40 - 20); g.stroke(); }
    // joints between the slabs
    g.strokeStyle = "rgba(40,14,6,.55)"; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * W / 4, 0); g.lineTo(i * W / 4, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 4); g.lineTo(W, i * H / 4); g.stroke(); }
    // marble inlay: a border and a star in each big square
    g.strokeStyle = "#efe6d6"; g.lineWidth = 16; g.strokeRect(8, 8, W - 16, H - 16);
    g.lineWidth = 7; g.strokeRect(40, 40, W - 80, H - 80);
    if (star) {
      g.save(); g.translate(W / 2, H / 2);
      g.fillStyle = "#efe6d6";
      g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 150 : 300, a = (i / 16) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
      g.fillStyle = "#8e3b24"; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 118 : 250, a = (i / 16) * TAU; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill();
      g.fillStyle = "#efe6d6"; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.fill();
      g.fillStyle = "#1a1a22"; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; g.beginPath(); g.ellipse(Math.cos(a) * 160, Math.sin(a) * 160, 26, 10, a, 0, TAU); g.fill(); }
      g.restore();
    }
  }, { aniso: 8 });
}
// the marble octagon she trains on, with an inlaid star
function chabutraTex() {
  return tex(1024, 1024, (g, W, H) => {
    g.fillStyle = "#efe7da"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(150,140,130," + (0.04 + rand() * 0.08) + ")"; g.lineWidth = 1 + rand() * 3; g.beginPath(); let x = rand() * W, y = rand() * H; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rand() * 160 - 80; y += rand() * 160 - 80; g.lineTo(x, y); } g.stroke(); }
    g.translate(W / 2, H / 2);
    const star = (r1, r2, col, rot) => { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? r2 : r1, a = (i / 16) * TAU + (rot || 0); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); };
    g.strokeStyle = "#8e3b24"; g.lineWidth = 22; g.beginPath(); for (let i = 0; i <= 8; i++) { const a = (i / 8) * TAU; g.lineTo(Math.cos(a) * 470, Math.sin(a) * 470); } g.stroke();
    g.strokeStyle = "#c79a42"; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 8; i++) { const a = (i / 8) * TAU; g.lineTo(Math.cos(a) * 438, Math.sin(a) * 438); } g.stroke();
    star(420, 230, "#8e3b24"); star(380, 200, "#efe7da"); star(330, 175, "#16352d", TAU / 16); star(300, 160, "#efe7da", TAU / 16);
    // a ring of little flowers, as in pietra dura
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const x = Math.cos(a) * 225, y = Math.sin(a) * 225; g.fillStyle = "#8e3b24"; for (let p = 0; p < 5; p++) { const b = (p / 5) * TAU; g.beginPath(); g.ellipse(x + Math.cos(b) * 12, y + Math.sin(b) * 12, 10, 6, b, 0, TAU); g.fill(); } g.fillStyle = "#c79a42"; g.beginPath(); g.arc(x, y, 6, 0, TAU); g.fill(); }
    star(130, 70, "#c79a42"); star(100, 55, "#efe7da"); g.fillStyle = "#8e3b24"; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill();
  }, { aniso: 8 });
}
function crescentTex() {
  const m = document.createElement("canvas"); m.width = m.height = 256;
  const q = m.getContext("2d");
  q.fillStyle = "#fff4d6"; q.beginPath(); q.arc(128, 128, 46, 0, TAU); q.fill();
  q.globalCompositeOperation = "destination-out"; q.beginPath(); q.arc(150, 112, 42, 0, TAU); q.fill();
  return tex(256, 256, (g) => {
    g.shadowColor = "rgba(255,236,190,.9)"; g.shadowBlur = 38; g.drawImage(m, 0, 0); g.shadowBlur = 16; g.drawImage(m, 0, 0); g.shadowBlur = 0; g.drawImage(m, 0, 0);
  });
}
function skyDome(cols) {
  const geo = new THREE.SphereGeometry(500, 48, 32), pos = geo.attributes.position, colors = [];
  const top = C(cols[0]), mid = C(cols[1]), hor = C(cols[2]), glow = C(cols[3]), tmp = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const y = Math.abs(pos.getY(i)) / 500, x = pos.getX(i) / 500, z = pos.getZ(i) / 500;
    if (y < 0.18) tmp.copy(hor).lerp(mid, y / 0.18); else tmp.copy(mid).lerp(top, Math.min(1, (y - 0.18) / 0.6));
    // a warm city glow low over the mosque
    const toward = Math.max(0, -z) * Math.max(0, 1 - y * 4) * Math.max(0, 1 - Math.abs(x) * 1.2);
    tmp.lerp(glow, toward * 0.55);
    colors.push(tmp.r, tmp.g, tmp.b);
  }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  return new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
}
function stars(n, r) {
  const p = new Float32Array(n * 3), c = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand() * TAU, y = 0.08 + Math.pow(rand(), 0.7) * 0.9, q = Math.sqrt(1 - y * y);
    p[i * 3] = Math.cos(a) * q * r; p[i * 3 + 1] = y * r; p[i * 3 + 2] = Math.sin(a) * q * r;
    const b = 0.35 + rand() * 0.65, w = rand();
    c[i * 3] = b * (0.85 + w * 0.15); c[i * 3 + 1] = b * 0.9; c[i * 3 + 2] = b * (1.1 - w * 0.2);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3)); g.setAttribute("color", new THREE.BufferAttribute(c, 3));
  return new THREE.Points(g, new THREE.PointsMaterial({ size: 1.6, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.9, fog: false, depthWrite: false }));
}
// a brass Mughal lantern on a marble post
function lantern(env, glowMap) {
  const g = new THREE.Group();
  const marble = new THREE.MeshStandardMaterial({ color: C("#eee6d8"), roughness: 0.35, envMap: env, envMapIntensity: 0.6 });
  const brass = new THREE.MeshStandardMaterial({ color: C("#c9963e"), roughness: 0.3, metalness: 1, envMap: env, envMapIntensity: 1.2 });
  const glass = new THREE.MeshBasicMaterial({ color: C("#ffc27a").multiplyScalar(2.2), toneMapped: false });
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.86, 8), marble); post.position.y = 0.43; g.add(post);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.06, 8), marble); cap.position.y = 0.89; g.add(cap);
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.075, 0.26, 8), glass); lamp.position.y = 1.06; g.add(lamp);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; const rib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.28, 0.012), brass); rib.position.set(Math.cos(a) * 0.098, 1.06, Math.sin(a) * 0.098); g.add(rib); }
  const roof = new THREE.Mesh(domeGeo(0.12, 0.16, 12), brass); roof.position.y = 1.19; g.add(roof);
  const fin = new THREE.Mesh(finialGeo(0.03), brass); fin.position.y = 1.34; g.add(fin);
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowMap, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }));
  halo.scale.setScalar(1.1); halo.position.y = 1.06; g.add(halo);
  return g;
}
function cypress() {
  const pts = [[0.0001, 0], [0.32, 0.25], [0.5, 1.2], [0.55, 2.4], [0.48, 3.6], [0.32, 4.8], [0.14, 5.7], [0.0001, 6.2]].map((p) => V2(p[0], p[1]));
  const geo = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(16), 10);
  const pos = geo.attributes.position, cols = [];
  for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) / 6.2, x = pos.getX(i); const v = 0.6 + y * 0.5 + (x > 0 ? 0.25 : 0); cols.push(0.03 * v, 0.07 * v, 0.05 * v); }
  geo.setAttribute("color", new THREE.Float32BufferAttribute(cols, 3));
  return geo;
}

/* ---------------- 1. the hero: a garden terrace below the mosque, at night ---------------- */
function garden(canvas) {
  const hero = canvas.closest(".hero");
  const r = makeRenderer(canvas);
  if (!r) return fail(canvas);
  const scene = new THREE.Scene();
  const HOR = C("#2b2645");
  scene.background = C("#070a1a");
  scene.fog = new THREE.FogExp2(HOR, dv("fogd", 0.006));
  const env = envMap(r, ["#151b3c", "#2a2238", "#0b0806", [[6, 6, 4, 8, 1.2, "#ffe2b8", 2.4], [-14, 3, -20, 16, 6, "#ff9a52", 1.6], [0, 8, -6, 6, 0.6, "#c9d4ff", 1.2]]]);
  scene.environment = null;
  const K = kit(env);
  const glowW = glowTex("255,190,110");
  const T0 = -0.09, LAWN = -0.4, WL = -0.52;
  // everything beyond the figure is laid out along one axis, turned to sit behind her
  const bg = new THREE.Group(); bg.rotation.y = dv("ma", 1.03); scene.add(bg);
  bg.add(skyDome(["#04071a", "#0d1638", "#2b2645", "#5b3438"]));
  bg.add(stars(LOW ? 500 : 1500, 450));
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: crescentTex(), transparent: true, fog: false, depthWrite: false }));
  moon.scale.setScalar(dv("msz", 24)); moon.position.set(dv("mx", 70), dv("my", 84), dv("mz", -330)); bg.add(moon);
  // the mosque, across the garden, and its reflection in the long pool
  const D = dv("md", 80), S = dv("ms", 0.37);
  const mosque = badshahi(); mosque.scale.setScalar(S); mosque.position.set(0, LAWN, -D); bg.add(mosque);
  if (!LOW) { const mir = mosque.clone(); mir.scale.set(S, -S, S); mir.position.set(0, 2 * WL - LAWN, -D); bg.add(mir); }
  // the garden: lawn with a hole for the pool, walks of sandstone, cypress, little lamps, fountains
  const grass = tex(256, 256, (g, w, h) => { g.fillStyle = "#0c1710"; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = "rgba(" + (30 + rand() * 40 | 0) + "," + (60 + rand() * 60 | 0) + ",40," + rand() * 0.25 + ")"; g.fillRect(rand() * w, rand() * h, 1.5, 3); } }, { repeat: [90, 90] });
  const PX = 3.2, PZ0 = 5.2, PZ1 = 40;
  const lawnS = new THREE.Shape([V2(-300, -300), V2(300, -300), V2(300, 300), V2(-300, 300)]);
  lawnS.holes.push(new THREE.Path([V2(-PX, PZ0), V2(-PX, PZ1), V2(PX, PZ1), V2(PX, PZ0)]));
  const lawn = new THREE.Mesh(new THREE.ShapeGeometry(lawnS, 1), new THREE.MeshStandardMaterial({ map: grass, roughness: 1, color: C("#9fb39f") }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.y = LAWN; lawn.receiveShadow = true; bg.add(lawn);
  const sandM = new THREE.MeshStandardMaterial({ color: C("#7c3420"), roughness: 0.85 });
  const marbleM = new THREE.MeshStandardMaterial({ color: C("#e9e1d3"), roughness: 0.4, envMap: env, envMapIntensity: 0.5 });
  [-1, 1].forEach((s) => {
    const walk = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, PZ1 - PZ0 + 1), sandM); walk.position.set(s * (PX + 0.95), LAWN + 0.03, -(PZ0 + PZ1) / 2); walk.receiveShadow = true; bg.add(walk);
    const kerb = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, PZ1 - PZ0 + 0.6), marbleM); kerb.position.set(s * (PX + 0.15), LAWN + 0.04, -(PZ0 + PZ1) / 2); bg.add(kerb);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.5, PZ1 - PZ0), new THREE.MeshStandardMaterial({ color: C("#3a1a10"), roughness: 0.9 })); wall.position.set(s * PX, LAWN - 0.25, -(PZ0 + PZ1) / 2); bg.add(wall);
  });
  const endK = new THREE.Mesh(new THREE.BoxGeometry(2 * PX + 0.6, 0.12, 0.3), marbleM); endK.position.set(0, LAWN + 0.04, -PZ1 - 0.15); bg.add(endK);
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2 * PX, PZ1 - PZ0), new THREE.MeshStandardMaterial({ color: C("#071128"), roughness: 0.06, metalness: 0.2, transparent: true, opacity: LOW ? 0.92 : 0.58, envMap: env, envMapIntensity: 0.9, depthWrite: false }));
  water.rotation.x = -Math.PI / 2; water.position.set(0, WL, -(PZ0 + PZ1) / 2); bg.add(water);
  // lamps along both walks
  const lampM = new THREE.MeshBasicMaterial({ color: C("#ffc27a").multiplyScalar(2.4), toneMapped: false });
  const NL = Math.floor((PZ1 - PZ0) / 2.6) * 2, lamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), lampM, NL), mt = new THREE.Matrix4();
  for (let i = 0; i < NL; i++) { const s = i % 2 ? 1 : -1, z = -(PZ0 + 1 + Math.floor(i / 2) * 2.6); mt.makeTranslation(s * (PX + 1.85), LAWN + 0.32, z); lamps.setMatrixAt(i, mt); }
  bg.add(lamps);
  // fountain jets down the middle of the pool
  const jetM = new THREE.MeshBasicMaterial({ color: C("#dfe8ff"), transparent: true, opacity: 0.35, depthWrite: false, blending: THREE.AdditiveBlending });
  const jets = [];
  for (let z = PZ0 + 4; z < PZ1 - 2; z += 5) { const j = new THREE.Mesh(new THREE.ConeGeometry(0.06, 1, 8, 1, true), jetM); j.position.set(0, WL + 0.5, -z); bg.add(j); jets.push(j); }
  // cypress trees along the garden and in front of the mosque
  const cyG = cypress(), cyM = new THREE.MeshBasicMaterial({ vertexColors: true });
  const cyPos = [];
  for (let z = 8; z < 60; z += 4.2) [-1, 1].forEach((s) => cyPos.push([s * 6.4, z, 0.9 + rand() * 0.25]));
  for (let x = 10; x < 34; x += 4) [-1, 1].forEach((s) => cyPos.push([s * x, 62, 1.1]));
  [-1, 1].forEach((s) => cyPos.push([s * 8.4, 5.6, 0.82]));
  const cys = new THREE.InstancedMesh(cyG, cyM, cyPos.length);
  cyPos.forEach((p, i) => { mt.compose(new THREE.Vector3(p[0], LAWN, -p[1]), new THREE.Quaternion(), new THREE.Vector3(p[2], p[2], p[2])); cys.setMatrixAt(i, mt); });
  bg.add(cys);
  // the terrace: red sandstone paving with marble inlay, a marble lip on the garden side
  const pave = pavingTex(false); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(6.5, 5.4);
  const terr = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 13), [sandM, sandM, new THREE.MeshStandardMaterial({ map: pave, roughness: 0.78, envMap: env, envMapIntensity: 0.35 }), sandM, sandM, sandM]);
  terr.position.set(0, T0 - 0.15, 1.9); terr.receiveShadow = true; bg.add(terr);
  const lip = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 0.32), marbleM); lip.position.set(0, T0 + 0.0, -4.45); lip.receiveShadow = true; bg.add(lip);
  // the marble octagon she trains on
  const chab = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.56, -T0, 8), [marbleM, new THREE.MeshStandardMaterial({ map: chabutraTex(), roughness: 0.32, envMap: env, envMapIntensity: 0.6 }), marbleM]);
  chab.position.y = T0 / 2; chab.rotation.y = dv("cr8", Math.PI / 8); chab.receiveShadow = true; bg.add(chab);
  const goldM = new THREE.MeshStandardMaterial({ color: C("#e2b65a"), emissive: C("#8a5a12"), emissiveIntensity: 0.4, roughness: 0.3, metalness: 1, envMap: env });
  const edge = new THREE.Mesh(new THREE.TorusGeometry(1.53, 0.012, 4, 8), goldM); edge.rotation.x = Math.PI / 2; edge.rotation.z = chab.rotation.y; edge.position.y = 0.002; bg.add(edge);
  // jali screens either side of the opening to the garden, with lanterns at the gap
  const jali = jaliTex(6, 1.333);
  const jaliM = new THREE.MeshStandardMaterial({ color: C("#efe7da"), alphaMap: jali, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.45, envMap: env, envMapIntensity: 0.5 });
  [-1, 1].forEach((s) => {
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.75), jaliM); p.position.set(s * (4.25 + i * 1.12), T0 + 0.43, -4.45); p.castShadow = true; bg.add(p);
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.98, 0.13), marbleM); post.position.set(s * (3.69 + i * 1.12), T0 + 0.49, -4.45); post.castShadow = true; bg.add(post);
      const cap = new THREE.Mesh(domeGeo(0.08, 0.12, 10), marbleM); cap.position.set(s * (3.69 + i * 1.12), T0 + 0.98, -4.45); bg.add(cap);
    }
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.08, 0.16), marbleM); rail.position.set(s * 5.9, T0 + 0.84, -4.45); bg.add(rail);
    const base = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.06, 0.18), marbleM); base.position.set(s * 5.9, T0 + 0.03, -4.45); bg.add(base);
  });
  const lights = [];
  [-1, 1].forEach((s) => {
    const L = lantern(env, glowW); L.position.set(s * 3.15, T0, -4.45); bg.add(L);
    const pl = new THREE.PointLight(C("#ffb36b"), dv("lint", 5), 8, 1.6); pl.position.set(s * 3.15, T0 + 1.06, -4.3); bg.add(pl); lights.push(pl);
  });
  // the kit, kept to one side of the octagon
  const stand = new THREE.Group();
  const teak = new THREE.MeshStandardMaterial({ color: C("#5a3720"), roughness: 0.5, envMap: env, envMapIntensity: 0.4 });
  [[0.42, 0.1], [0.72, -0.16]].forEach((t, ti) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.04, 0.26), teak); shelf.position.set(0, t[0] - 0.05, t[1]); stand.add(shelf);
    for (let i = 0; i < 4; i++) { const s = 0.62 + (ti * 4 + i) * 0.05; const d = K.dumbbell(s); d.rotation.x = Math.PI / 2; d.position.set(-0.6 + i * 0.4, t[0] + 0.065 * s, t[1]); stand.add(d); }
  });
  [-0.84, 0.84].forEach((x) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.8, 0.52), teak); leg.position.set(x, 0.4, -0.03); stand.add(leg); });
  const brassRail = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.7, 8), goldM); brassRail.rotation.z = Math.PI / 2; brassRail.position.set(0, 0.8, -0.3); stand.add(brassRail);
  stand.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  stand.position.set(dv("sx", 2.9), T0, dv("sz", -2.7)); stand.rotation.y = dv("sr", -0.55); bg.add(stand);
  [8, 12, 16, 20].forEach((kg, i) => { const k = K.kettlebell(kg, true); k.position.set(-2.35 + i * 0.32, T0 + 0.21 * (0.85 + kg / 100), -2.75 + i * 0.12); k.rotation.y = 0.4 + i * 0.5; bg.add(k); });
  const mat = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.62, 20), new THREE.MeshStandardMaterial({ color: C("#0f5a48"), roughness: 0.8 }));
  mat.rotation.z = Math.PI / 2; mat.rotation.y = 0.4; mat.position.set(2.2, T0 + 0.075, -1.2); mat.castShadow = true; bg.add(mat);
  const mb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 28, 20), new THREE.MeshStandardMaterial({ roughness: 0.7, map: tex(256, 128, (g, w, h) => { g.fillStyle = "#1c1a20"; g.fillRect(0, 0, w, h); g.fillStyle = "#e2b65a"; g.fillRect(0, h / 2 - 5, w, 10); g.fillRect(w / 4 - 3, 0, 6, h); g.fillRect(w * 3 / 4 - 3, 0, 6, h); }) }));
  mb.position.set(2.0, T0 + 0.16, -0.45); mb.castShadow = true; bg.add(mb);
  // fireflies over the garden
  const NP = LOW ? 60 : 160, fl = new Float32Array(NP * 3), seedF = [];
  for (let i = 0; i < NP; i++) { fl[i * 3] = (rand() - 0.5) * 12; fl[i * 3 + 1] = 0.2 + rand() * 2.6; fl[i * 3 + 2] = -3 - rand() * 14; seedF.push(rand() * TAU); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute("position", new THREE.BufferAttribute(fl, 3));
  const flies = new THREE.Points(fg, new THREE.PointsMaterial({ map: glowW, color: 0xffd28a, size: 0.09, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }));
  bg.add(flies);

  // lights on her
  scene.add(new THREE.HemisphereLight(C("#4a5aa0"), C("#1a0e0a"), 0.4));
  const key = new THREE.SpotLight(C("#ffe8cc"), dv("key", 42), 14, 0.62, 0.55, 1.6);
  key.position.set(1.8, 4.8, 2.8); key.target.position.set(0, 0.9, 0); scene.add(key, key.target);
  if (SHADOW) { key.castShadow = true; key.shadow.mapSize.set(SHADOW, SHADOW); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.camera.near = 1; key.shadow.camera.far = 12; }
  const rim = new THREE.SpotLight(C("#ffb054"), dv("rim", 30), 9, 0.42, 0.6, 1.4); rim.position.set(-1.6, 3.0, -2.6); rim.target.position.set(0.2, 1.1, 0); scene.add(rim, rim.target);
  const rim2 = new THREE.SpotLight(C("#8aa2ff"), dv("rim2", 20), 9, 0.45, 0.6, 1.4); rim2.position.set(2.6, 2.8, -2.0); rim2.target.position.set(0, 1.0, 0); scene.add(rim2, rim2.target);
  const fill = new THREE.PointLight(C("#ffd9b0"), 2.5, 8, 1.6); fill.position.set(-2.2, 1.6, 2.6); scene.add(fill);

  // the athlete
  const man = athlete(env); scene.add(man.group);
  const props = propRig(K); scene.add(props.group);
  const EXS = ["swing", "goblet", "swing", "ohp"].map((id) => window.PT_EXBY[id]);
  const players = EXS.map((e) => RIG.player(e));
  let exI = 0, exT = 0, reps = 0;
  const REPS = [6, 4, 6, 4];

  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 1200);
  const st = { drag: 0 };
  drag(canvas, st, 1.1);
  const heroIn = hero.querySelector(".hero__in");
  const narrow = matchMedia("(max-width: 760px), (max-aspect-ratio: 4/5)");
  const place = (w, h) => {
    if (!narrow.matches) return { x: dv("tx", w > 900 ? 0.78 : 0.7), y: dv("ty", 0.6), fov: dv("fov", 34) };
    const pt = Math.max(220, parseFloat(getComputedStyle(heroIn).paddingTop) || h * 0.3);
    const f = dv("ft", 1.9) * pt;
    return { x: 0.5, y: (pt * dv("fy", 0.58)) / h, fov: (2 * Math.atan(h / (2 * f)) * 180) / Math.PI };
  };
  let composer = null;
  const resize = () => fit(r, cam, canvas, composer, place);
  resize(); onResize(resize);
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); }).observe(hero);
  if ((B.bloom || POSTER) && !REDUCED && innerWidth > 600) {
    bloom(r, scene, cam, canvas.clientWidth, canvas.clientHeight, dv("bs", 0.55), 0.6, dv("bt", 0.85)).then((c) => { composer = c; resize(); }).catch(() => {});
  }
  let first = true, time = POSTER ? 0.62 : 0;
  const target = new THREE.Vector3(0, dv("tgy", 0.95), 0);
  function frameAt(dt) {
    time += REDUCED ? 0 : dt;
    // the set: a few reps of each move, then the next
    exT += REDUCED ? 0 : dt;
    const pl = players[exI];
    if (!POSTER && exT >= pl.total) { exT -= pl.total; if (++reps >= REPS[exI]) { reps = 0; exT = 0; exI = (exI + 1) % players.length; } }
    const res = players[exI].at(POSTER ? 0.62 : exT);
    man.pose(res); man.heat(EXS[exI], res.effort, time);
    props.set(EXS[exI], res);
    for (let i = 0; i < NP; i++) { fl[i * 3 + 1] += Math.sin(time * 0.7 + seedF[i]) * dt * 0.12; fl[i * 3] += Math.cos(time * 0.5 + seedF[i] * 2) * dt * 0.1; }
    fg.attributes.position.needsUpdate = true;
    flies.material.opacity = 0.65 + 0.25 * Math.sin(time * 2.1);
    jets.forEach((j, i) => { j.scale.y = 0.85 + 0.15 * Math.sin(time * 3 + i); });
    lights.forEach((l, i) => { l.intensity = dv("lint", 5) * (0.92 + 0.08 * Math.sin(time * 9 + i * 2) * Math.sin(time * 5.3 + i)); });
    const tall = narrow.matches;
    bg.rotation.y = tall ? dv("map", 0.9) : dv("ma", 1.03);
    const yaw = dv("cyaw", 0.8) + Math.sin(time * 0.07) * 0.12 + st.drag;
    const R = dv("cr", tall ? 5.4 : 6.0), Y = dv("cy", tall ? 1.5 : 1.3);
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

/* ---------------- 2. the exercise stage: a marble octagon before a lit jali arch ---------------- */
function archBackdrop() {
  // a small iwan: one lobed arch in a sandstone frame, slim turrets either side, a jali lit from behind
  const { put, bake } = builder();
  const aw = 3.3, hs = 2.25, k = 0.64, top = archTop(aw, hs, k), FW = 3.0, FH = 5.5;
  const op = archPts(aw, hs, 0.02, k, 4, 0.13, 48);
  put("sand", wallFace(-FW, FW, -0.2, FH, [op]), 0, 0, 0);
  put("soffit", revealGeo(op.concat([op[0]]), 0.55), 0, 0, 0);
  put("marble", stripGeo(op, 0.14, 0.01), 0, 0, 0);
  put("marble", stripGeo(archPts(aw + 0.42, hs, 0.02, k, 4, 0.13, 48), 0.06, 0.01), 0, 0, 0);
  put("marble", rectStrip(-aw / 2 - 0.55, 0.02, aw / 2 + 0.55, top + 0.42, 0.12, 0.01), 0, 0, 0);
  [-1, 1].forEach((d) => { put("marble", new THREE.CircleGeometry(0.24, 16), d * (aw / 2 + 0.06), top + 0.06, 0.02); put("gold", new THREE.CircleGeometry(0.09, 12), d * (aw / 2 + 0.06), top + 0.06, 0.03); });
  put("marble", rectStrip(-aw / 2 - 0.55, top + 0.66, aw / 2 + 0.55, FH - 0.25, 0.06, 0.01), 0, 0, 0);
  for (let x = -1.8; x <= 1.81; x += 0.6) put("marble", new THREE.CircleGeometry(0.1, 8), x, (top + 0.66 + FH - 0.25) / 2, 0.02);
  put("sand", new THREE.BoxGeometry(2 * FW + 0.5, 0.22, 0.7), 0, FH - 0.05, 0.2);
  put("marble", new THREE.BoxGeometry(2 * FW + 0.52, 0.06, 0.72), 0, FH + 0.07, 0.2);
  const kg = kangura();
  for (let x = -FW + 0.36; x <= FW - 0.3; x += 0.78) put("sand", kg, x, FH + 0.1, 0.1, 0, 0.9, 1.0, 1);
  // slim turrets with marble kiosks
  [-1, 1].forEach((d) => {
    const x = d * (FW + 0.25), h = FH + 0.9;
    put("sand", new THREE.CylinderGeometry(0.26, 0.32, h, 8), x, h / 2 - 0.2, 0.1, Math.PI / 8);
    for (let y = 0.8; y < h - 0.4; y += 0.9) put("marble", new THREE.CylinderGeometry(0.31, 0.31, 0.06, 8, 1, true), x, y, 0.1, Math.PI / 8);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; put("marble", new THREE.BoxGeometry(0.04, 0.42, 0.04), x + Math.cos(a) * 0.22, h + 0.01, 0.1 + Math.sin(a) * 0.22); }
    put("glow2", new THREE.CylinderGeometry(0.17, 0.17, 0.4, 8), x, h, 0.1);
    put("dome", domeGeo(0.3, 0.42, 16), x, h + 0.24, 0.1);
    put("gold", finialGeo(0.12), x, h + 0.64, 0.1);
  });
  const g = bake({
    sand: { col: "#8c3a22", noise: true, k: 0.62 },
    marble: { col: "#efe7da", k: 0.72 },
    dome: { col: "#f3ece2", k: 0.9 },
    gold: { col: "#ffcf6e", flat: 1.0 },
    glow2: { col: "#ffb36b", flat: 1.2 },
    soffit: { col: "#b85f37", flat: 0.45, grad: [0, 5] }
  }, floodLight(7));
  // the jali in the opening, lit from behind
  const glowG = new THREE.PlaneGeometry(aw + 0.2, top + 0.2), gc = [], gp = glowG.attributes.position;
  for (let i = 0; i < gp.count; i++) { const t = (gp.getY(i) + (top + 0.2) / 2) / (top + 0.2), c = C("#ff9c5c").multiplyScalar(0.95 - t * 0.6); gc.push(c.r, c.g, c.b); }
  glowG.setAttribute("color", new THREE.Float32BufferAttribute(gc, 3));
  const glow = new THREE.Mesh(glowG, new THREE.MeshBasicMaterial({ vertexColors: true })); glow.position.set(0, top / 2, -0.62); g.add(glow);
  const jali = new THREE.Mesh(new THREE.PlaneGeometry(aw + 0.2, top + 0.2), new THREE.MeshBasicMaterial({ color: C("#6f665c"), alphaMap: jaliTex(9, (aw + 0.2) / (top + 0.2)), alphaTest: 0.5 }));
  jali.position.set(0, top / 2, -0.5); g.add(jali);
  g.scale.setScalar(dv("bks", 0.44));
  return g;
}
function stage(canvas) {
  const sec = canvas.closest("section");
  const r = makeRenderer(canvas);
  if (!r) return fail(canvas);
  const scene = new THREE.Scene();
  scene.background = C("#0a0d1f");
  scene.fog = new THREE.Fog(C("#0a0d1f"), 7, 19);
  const env = envMap(r, ["#1c2244", "#171222", "#060505", [[5, 5, 5, 6, 2, "#fff1dc", 3], [-5, 2, -4, 1, 5, "#ffb054", 2.2]]]);
  const K = kit(env);
  // sandstone paving, and the marble octagon with its inlaid star
  const pave = pavingTex(false); pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.repeat.set(16, 16);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: pave, color: C("#8a7a76"), roughness: 0.8, envMap: env, envMapIntensity: 0.3 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.061; ground.receiveShadow = true; scene.add(ground);
  const marbleM = new THREE.MeshStandardMaterial({ color: C("#ece4d6"), roughness: 0.35, envMap: env, envMapIntensity: 0.6 });
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.66, 0.06, 8), [marbleM, new THREE.MeshStandardMaterial({ map: chabutraTex(), roughness: 0.3, envMap: env, envMapIntensity: 0.6 }), marbleM]);
  pod.position.y = -0.03; pod.rotation.y = Math.PI / 8; pod.receiveShadow = true; scene.add(pod);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.63, 0.01, 6, 8), new THREE.MeshStandardMaterial({ color: C("#ffc96a"), emissive: C("#ffb54a"), emissiveIntensity: 1.6, toneMapped: false }));
  ring.rotation.x = Math.PI / 2; ring.rotation.z = Math.PI / 8; ring.position.y = 0.0; scene.add(ring);
  const back = archBackdrop(); back.position.y = -0.061; scene.add(back);
  scene.add(skyDome(["#04071a", "#0b1230", "#1d1c38", "#3a2430"]));
  scene.add(stars(LOW ? 300 : 900, 450));
  // lights
  scene.add(new THREE.HemisphereLight(C("#d8d2ff"), C("#1a0e0a"), 0.45));
  const key = new THREE.DirectionalLight(C("#fff1e0"), 2.6); key.position.set(2.5, 5, 3.5); scene.add(key, key.target);
  if (SHADOW) { key.castShadow = true; key.shadow.mapSize.set(Math.min(SHADOW, 2048), Math.min(SHADOW, 2048)); const c = key.shadow.camera; c.left = c.bottom = -2.5; c.right = c.top = 2.5; c.near = 1; c.far = 12; key.shadow.bias = -0.0005; key.shadow.normalBias = 0.02; }
  const rimA = new THREE.PointLight(C("#ffb054"), 8, 7, 1.6); rimA.position.set(-2.2, 2.4, -2.2); scene.add(rimA);
  const rimB = new THREE.PointLight(C("#8aa2ff"), 7, 7, 1.6); rimB.position.set(2.4, 2.0, -2.4); scene.add(rimB);
  const man = athlete(env); scene.add(man.group);
  const props = propRig(K); scene.add(props.group);

  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 1200);
  const st = { drag: 0 };
  drag(canvas, st, 0);
  const VIEW = { side: 0, "3q": 0.75, front: Math.PI / 2, back: -0.9 };
  const state = { id: "squat", speed: 1, view: null, yaw: 0.75, t: 0, playing: !REDUCED };
  let ex = window.PT_EXBY[state.id], pl = RIG.player(ex);
  const tgt = new THREE.Vector3(0, 0.9, 0), tgtNow = new THREE.Vector3(0, 0.9, 0);
  let dist = 4.2, distNow = 4.2, snap = true;
  let frameFor = null, fx = 1, fz = 1, fh = 1.9;
  function frameRep() {
    frameFor = ex.id;
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9;
    const n = 28, T = pl.total || 2;
    for (let i = 0; i < n; i++) {
      const P = pl.at((i / n) * T).P;
      for (const k in P) {
        const p = P[k], top = k === "head" ? 0.18 : k.startsWith("hand") && ex.prop === "dumbbells" ? 0.14 : 0.06;
        x0 = Math.min(x0, p[0] - 0.08); x1 = Math.max(x1, p[0] + 0.08);
        y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1] + top);
        z0 = Math.min(z0, p[2] - 0.08); z1 = Math.max(z1, p[2] + 0.08);
      }
    }
    if (ex._bar) y1 = Math.max(y1, ex._bar[1] + 0.05);
    if (ex.prop === "barbell" || ex.prop === "lowbar" || ex.prop === "pullbar") { z0 = Math.min(z0, -1.05); z1 = Math.max(z1, 1.05); }
    y0 = Math.max(0, Math.min(y0, 0));
    fx = x1 - x0; fz = z1 - z0; fh = y1 - y0;
    tgt.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2 * 0);
  }
  const place = (w) => ({ x: 0.5, y: 0.47, fov: 32 });
  let composer = null;
  const resize = () => fit(r, cam, canvas, composer, place);
  resize(); onResize(resize);
  if ("ResizeObserver" in window) new ResizeObserver(resize).observe(canvas);
  if ((B.bloom || POSTER) && !REDUCED && innerWidth > 600) bloom(r, scene, cam, canvas.clientWidth, canvas.clientHeight, 0.42, 0.5, 0.86).then((c) => { composer = c; resize(); }).catch(() => {});
  function frame(dt) {
    if (state.playing) state.t += dt * state.speed;
    const res = pl.at(state.t);
    man.pose(res); man.heat(ex, res.effort, state.t);
    props.set(ex, res);
    // frame the whole rep (figure, hijab and equipment) once per exercise, so the camera holds still
    if (frameFor !== ex.id) frameRep();
    const fw = Math.max(0.6, Math.abs(Math.cos(state.yaw)) * fx + Math.abs(Math.sin(state.yaw)) * fz);
    const tf = Math.tan((cam.fov * Math.PI) / 360) * 2;
    dist = Math.max((fh * 1.45) / tf, (fw * 1.3) / (tf * cam.aspect)) + 0.25;
    if (snap) { tgtNow.copy(tgt); distNow = dist; snap = false; } else { tgtNow.lerp(tgt, 0.06); distNow += (dist - distNow) * 0.06; }
    const want = (state.view ? VIEW[state.view] : VIEW[ex.view || "3q"]) + st.drag;
    state.yaw += (want - state.yaw) * (st.dragging ? 1 : 0.06);
    const el = 0.22;
    cam.position.set(tgtNow.x + Math.sin(state.yaw) * distNow * Math.cos(el), tgtNow.y + Math.sin(el) * distNow, Math.cos(state.yaw) * distNow * Math.cos(el));
    cam.lookAt(tgtNow);
    // the arch always stands behind her, facing the camera
    const DB = dv("db", 3.0) + distNow * 0.12;
    back.position.x = tgtNow.x - Math.sin(state.yaw) * DB; back.position.z = -Math.cos(state.yaw) * DB; back.rotation.y = state.yaw;
    if (composer) composer.render(); else r.render(scene, cam);
    if (!sec.classList.contains("is-3d")) { sec.classList.add("is-3d"); window.PT3D.stage.ready = true; }
  }
  const lp = loop(canvas, (dt) => frame(dt), easeOff(canvas, resize, () => lp));
  window.PT3D.stage = {
    ready: false,
    set(id) { if (!window.PT_EXBY[id]) return; state.id = id; ex = window.PT_EXBY[id]; pl = RIG.player(ex); state.t = 0; st.drag = 0; state.view = null; snap = true; lp.kick(); frame(0); },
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
  if (heroCv) { try { garden(heroCv); } catch (err) { console.warn(err); fail(heroCv); } }
  if (stageCv) whenNear(stageCv, () => stage(stageCv));
}
