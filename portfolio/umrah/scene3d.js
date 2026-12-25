/* ============================================================
   UMRAH PACKAGE — the 3D
   ------------------------------------------------------------
   1. Masjid al-Haram at night: the Kaaba in its kiswah, the gold
      band and the door curtain, the Black Stone in its silver frame,
      Hijr Ismail, Maqam Ibrahim, thousands of pilgrims in Tawaf
      (anticlockwise, the Kaaba on their left), the Ottoman arcade
      with its little domes, the floors of the mataf, the minarets,
      and the clock tower showing the time in Makkah right now.
   2. Masjid an-Nabawi: the green dome, the silver roof domes, the
      minarets, the great umbrellas that open at dawn and fold at
      night, pilgrims crossing the courtyard and Madinah's pigeons.
   Everything is built from code; there are no model files. Each
   scene starts only near the screen and pauses off it. Where WebGL
   can't start, the section keeps the still image rendered from
   this same file (see the posters in assets/umrah/).
   ============================================================ */
import * as THREE from "three";
import { budget, pixelRatioFor, onResize } from "../js/gfx-budget.js?v=4";

const POSTER = /[?&]poster=1/.test(location.search);
const B = POSTER ? { tier: "high", bloom: true } : budget();
const TIER = B.tier;
const LOW = TIER === "low", HIGH = TIER === "high";
const REDUCED = !POSTER && matchMedia("(prefers-reduced-motion: reduce)").matches;
const SHADOW = POSTER ? 4096 : HIGH ? 4096 : TIER === "mid" ? 2048 : 0;
window.UM3D = window.UM3D || {};
const DBG = new URLSearchParams(location.search);
const dv = (k, d) => (DBG.has(k) ? +DBG.get(k) : d);

/* ---------------- helpers ---------------- */
let seed = 622;
const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const C = (h) => new THREE.Color(h);
const TAU = Math.PI * 2;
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
    gr.addColorStop(0, "rgba(" + rgb + ",1)"); gr.addColorStop(0.18, "rgba(" + rgb + ",.55)"); gr.addColorStop(0.5, "rgba(" + rgb + ",.12)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
}
function glow(t, size, opacity) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: opacity == null ? 1 : opacity, fog: false }));
  s.scale.setScalar(size);
  return s;
}
/* concatenate geometries (each already moved into place) into one */
function merge(list) {
  let n = 0;
  const parts = list.map((g) => { const ng = g.index ? g.toNonIndexed() : g; n += ng.attributes.position.count; return ng; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
  let o = 0;
  parts.forEach((g) => {
    pos.set(g.attributes.position.array, o * 3);
    nor.set(g.attributes.normal.array, o * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, o * 2);
    o += g.attributes.position.count;
  });
  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
  out.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return out;
}
const cyl = (rt, rb, h, seg, y, open) => new THREE.CylinderGeometry(rt, rb, h, seg || 12, 1, !!open).translate(0, y, 0);
const box = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x || 0, y || 0, z || 0);
/* a gradient sky that follows the renderer's colour pipeline */
function sky(radius) {
  const u = { top: { value: C("#02050e") }, mid: { value: C("#0a1630") }, bot: { value: C("#2a2436") }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: C("#000000") } };
  const m = new THREE.ShaderMaterial({
    uniforms: u, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "uniform vec3 top; uniform vec3 mid; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vP;" +
      "void main(){ float h = vP.y; vec3 c = mix(bot, mid, smoothstep(-0.02, 0.22, h)); c = mix(c, top, smoothstep(0.22, 0.85, h));" +
      " float s = max(dot(normalize(vP), normalize(sunDir)), 0.0); c += sunCol * (pow(s, 6.0) * 0.55 + pow(s, 400.0) * 3.0);" +
      " gl_FragColor = vec4(c, 1.0);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}"
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 24), m);
  mesh.renderOrder = -10; mesh.frustumCulled = false;
  return { mesh, u };
}
function stars(n, radius) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = rand() * TAU, y = 0.08 + Math.pow(rand(), 0.7) * 0.92, r = Math.sqrt(1 - y * y);
    p[i * 3] = Math.cos(a) * r * radius; p[i * 3 + 1] = y * radius; p[i * 3 + 2] = Math.sin(a) * r * radius;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ color: 0xfff6e0, size: POSTER ? 1.6 : 1.4, sizeAttenuation: false, transparent: true, opacity: 0.85, fog: false, depthWrite: false });
  const s = new THREE.Points(g, m); s.renderOrder = -9;
  return s;
}
function crescentTex() {
  return tex(256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    g.translate(128, 128); g.rotate(-0.6);
    g.shadowColor = "rgba(255,240,200,.9)"; g.shadowBlur = 26;
    g.fillStyle = "#fff6dc"; g.beginPath();
    g.arc(0, 0, 46, -0.35, Math.PI + 0.35, false);
    g.arc(0, -19, 40, Math.PI + 0.1, -0.1, true);
    g.closePath(); g.fill();
  });
}
/* environment for reflections: a soft gradient room with a few light panels */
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
    r = new THREE.WebGLRenderer({ canvas, antialias: !LOW, powerPreference: "high-performance", preserveDrawingBuffer: POSTER });
  } catch (err) { return null; }
  // A software rasteriser draws this crowd at a few frames a second; the poster looks better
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
}
/* Runs the frame while the canvas is on screen. A device that can't keep
   up first draws fewer pixels, then gives way to the still poster. */
function loop(canvas, frame, slow) {
  let on = false, raf = 0, last = performance.now(), dead = false;
  let n = 0, acc = 0, windows = 0;
  const tick = (t) => {
    raf = 0;
    if (dead || !on || document.hidden) return;
    const raw = (t - last) / 1000, dt = Math.min(0.05, raw); last = t;
    frame(dt, t / 1000);
    if (slow && !POSTER && !REDUCED && raw < 1) {
      n++; acc += raw;
      if (acc > 2.5) {
        const fps = n / acc; n = 0; acc = 0;
        if (windows++ > 0 && fps < 24) slow(fps);
      }
    }
    if (!REDUCED && !dead) raf = requestAnimationFrame(tick);
  };
  const go = () => { if (!dead && on && !raf && !document.hidden) { last = performance.now(); n = 0; acc = 0; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { on = e[0].isIntersecting; go(); }, { rootMargin: "120px" }).observe(canvas);
  document.addEventListener("visibilitychange", go);
  return {
    kick: () => { if (REDUCED) { cancelAnimationFrame(raf); raf = 0; } go(); },
    stop: () => { dead = true; cancelAnimationFrame(raf); raf = 0; }
  };
}
/* the answer to a slow device: fewer pixels, then the poster */
function easeOff(canvas, sec, resize, getLoop) {
  return (fps) => {
    const s = canvas.__scale || 1;
    if (s > 0.56) { canvas.__scale = s * 0.75; resize(); return; }
    if (fps < 15) { getLoop().stop(); fail(canvas); }
  };
}
function whenNear(el, fn) {
  let done = false;
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting || done) return;
    done = true; o.disconnect();
    try { fn(); } catch (err) { console.warn(err); fail(el); }
  }, { rootMargin: "500px" }).observe(el);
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
/* Size the canvas, and point the camera so its target lands where the
   layout wants it (to the right of the hero text, or inside the stage). */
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
function drag(el, st) {
  let down = false, px = 0;
  el.addEventListener("pointerdown", (e) => { down = true; px = e.clientX; }, { passive: true });
  addEventListener("pointermove", (e) => { if (!down) return; st.drag += (e.clientX - px) * 0.004; px = e.clientX; st.drag = Math.max(-1.4, Math.min(1.4, st.drag)); }, { passive: true });
  addEventListener("pointerup", () => { down = false; });
  addEventListener("pointercancel", () => { down = false; });
}
/* a little person: robe, shoulders, head (about 1.7 m) */
function personGeo() {
  return merge([
    cyl(0.15, 0.25, 1.32, 7, 0.66),
    new THREE.SphereGeometry(0.2, 7, 4).scale(1.05, 0.55, 0.8).translate(0, 1.3, 0),
    new THREE.SphereGeometry(0.115, 7, 5).translate(0, 1.53, 0)
  ]);
}
const goldStops = (g, y0, y1) => {
  const gr = g.createLinearGradient(0, y0, 0, y1);
  gr.addColorStop(0, "#6e4f17"); gr.addColorStop(0.22, "#f7de92"); gr.addColorStop(0.5, "#c69a43"); gr.addColorStop(0.78, "#f2d27e"); gr.addColorStop(1, "#6e4f17");
  return gr;
};
/* arabesque: interlaced S-curves and a rosette, drawn in one colour */
function arabesque(g, x, y, w, h, lw) {
  g.lineWidth = lw;
  g.beginPath();
  for (let k = 0; k < 2; k++) {
    const s = k ? -1 : 1;
    g.moveTo(x + w * 0.08, y + h / 2);
    g.bezierCurveTo(x + w * 0.25, y + h / 2 - s * h * 0.42, x + w * 0.4, y + h / 2 + s * h * 0.42, x + w * 0.5, y + h / 2);
    g.bezierCurveTo(x + w * 0.6, y + h / 2 - s * h * 0.42, x + w * 0.75, y + h / 2 + s * h * 0.42, x + w * 0.92, y + h / 2);
  }
  g.stroke();
  for (let i = 0; i < 3; i++) {
    const cx = x + w * (0.25 + i * 0.25), cy = y + h / 2, rr = Math.min(w, h) * 0.13;
    g.beginPath(); g.arc(cx, cy, rr, 0, TAU); g.stroke();
    for (let p = 0; p < 8; p++) { const a = (p / 8) * TAU; g.beginPath(); g.ellipse(cx + Math.cos(a) * rr * 0.55, cy + Math.sin(a) * rr * 0.55, rr * 0.42, rr * 0.18, a, 0, TAU); g.stroke(); }
  }
}
function rosette(g, cx, cy, r, lw) {
  g.lineWidth = lw;
  g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
  g.beginPath();
  for (let i = 0; i <= 16; i++) { const a = (i / 16) * TAU, rr = i % 2 ? r * 0.45 : r * 0.88; i ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  g.stroke();
  g.beginPath(); g.arc(cx, cy, r * 0.22, 0, TAU); g.stroke();
}
/* the qandil: a mosque-lamp shaped panel, as on the kiswah below the band */
function lampPath(g, cx, top, w, h) {
  g.beginPath();
  g.moveTo(cx, top);
  g.quadraticCurveTo(cx + w * 0.12, top + h * 0.12, cx + w * 0.5, top + h * 0.28);
  g.lineTo(cx + w * 0.5, top + h * 0.7);
  g.quadraticCurveTo(cx + w * 0.5, top + h * 0.86, cx + w * 0.18, top + h * 0.9);
  g.lineTo(cx, top + h);
  g.lineTo(cx - w * 0.18, top + h * 0.9);
  g.quadraticCurveTo(cx - w * 0.5, top + h * 0.86, cx - w * 0.5, top + h * 0.7);
  g.lineTo(cx - w * 0.5, top + h * 0.28);
  g.quadraticCurveTo(cx - w * 0.12, top + h * 0.12, cx, top);
  g.closePath();
}

/* ---------------- the kiswah, drawn twice: colour, and gold-vs-silk ---------------- */
function drawKiswah(g, w, h, orm) {
  const GOLD = orm ? "rgb(0,80,255)" : null, SILK = orm ? "rgb(0,215,0)" : null;
  if (orm) { g.fillStyle = SILK; g.fillRect(0, 0, w, h); }
  else {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#141416"); gr.addColorStop(0.6, "#0d0d0f"); gr.addColorStop(1, "#070708");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // the woven pattern: ogee lattice and swirls, black on black
    const step = w / 14;
    g.strokeStyle = "rgba(255,255,255,0.045)"; g.lineWidth = w / 900;
    for (let y = -step, row = 0; y < h + step; y += step * 0.8, row++) {
      for (let x = -step; x < w + step; x += step) {
        const ox = (row % 2) * step / 2, cx = x + ox;
        g.beginPath(); g.moveTo(cx, y - step * 0.42); g.bezierCurveTo(cx + step * 0.5, y - step * 0.2, cx + step * 0.5, y + step * 0.2, cx, y + step * 0.42);
        g.bezierCurveTo(cx - step * 0.5, y + step * 0.2, cx - step * 0.5, y - step * 0.2, cx, y - step * 0.42); g.stroke();
        g.beginPath(); g.arc(cx, y, step * 0.11, 0.3, Math.PI * 1.7); g.stroke();
        g.beginPath(); g.arc(cx, y, step * 0.2, Math.PI * 1.2, Math.PI * 1.9); g.stroke();
      }
    }
    // folds of heavy silk
    for (let i = 0; i < 26; i++) {
      const x = (i / 26) * w + rand() * w * 0.02, fw = w * (0.012 + rand() * 0.02);
      const f = g.createLinearGradient(x - fw, 0, x + fw, 0);
      f.addColorStop(0, "rgba(255,255,255,0)"); f.addColorStop(0.5, "rgba(255,255,255," + (0.012 + rand() * 0.02) + ")"); f.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = f; g.fillRect(x - fw, h * 0.36, fw * 2, h * 0.64);
    }
  }
  // the hizam: the gold band two-thirds of the way up
  const bt = h * 0.265, bh = h * 0.078;
  g.fillStyle = orm ? GOLD : goldStops(g, bt, bt + bh); g.fillRect(0, bt, w, bh);
  if (!orm) {
    g.strokeStyle = "rgba(40,24,4,.85)";
    g.lineWidth = w / 380; g.strokeRect(-2, bt + bh * 0.07, w + 4, bh * 0.86);
    const panels = 5, pw = w / panels;
    for (let i = 0; i < panels; i++) {
      g.strokeStyle = "rgba(60,36,6,.9)"; g.lineWidth = w / 520;
      g.strokeRect(i * pw + pw * 0.13, bt + bh * 0.2, pw * 0.74, bh * 0.6);
      g.strokeStyle = "rgba(70,40,8,.85)";
      arabesque(g, i * pw + pw * 0.15, bt + bh * 0.22, pw * 0.7, bh * 0.56, w / 700);
      g.strokeStyle = "rgba(255,240,190,.5)"; g.lineWidth = w / 1400;
      arabesque(g, i * pw + pw * 0.15, bt + bh * 0.22 - 1, pw * 0.7, bh * 0.56, w / 1600);
      g.strokeStyle = "rgba(60,36,6,.9)";
      rosette(g, i * pw, bt + bh / 2, bh * 0.36, w / 700);
    }
  }
  // gold trims above and below the band
  [bt - h * 0.012, bt + bh + h * 0.004].forEach((y) => { g.fillStyle = orm ? GOLD : goldStops(g, y, y + h * 0.008); g.fillRect(0, y, w, h * 0.008); });
  // the qanadeel: lamp-shaped panels below the band, and roundels at the corners
  const lamps = [0.3, 0.5, 0.7];
  lamps.forEach((fx) => {
    const lw = w * 0.11, lh = h * 0.2, top = bt + bh + h * 0.035;
    lampPath(g, w * fx, top, lw, lh);
    if (orm) { g.fillStyle = GOLD; g.fill(); return; }
    g.fillStyle = "rgba(30,20,6,.6)"; g.fill();
    g.strokeStyle = goldStops(g, top, top + lh); g.lineWidth = w / 160; g.stroke();
    g.save(); g.clip();
    g.strokeStyle = "rgba(240,205,120,.85)";
    for (let k = 0; k < 4; k++) arabesque(g, w * fx - lw * 0.42, top + lh * (0.25 + k * 0.15), lw * 0.84, lh * 0.12, w / 900);
    g.restore();
  });
  [0.075, 0.925].forEach((fx) => {
    const cy = bt + bh + h * 0.085, rr = w * 0.045;
    g.beginPath(); g.arc(w * fx, cy, rr, 0, TAU);
    if (orm) { g.fillStyle = GOLD; g.fill(); return; }
    g.fillStyle = "rgba(30,20,6,.7)"; g.fill();
    g.strokeStyle = goldStops(g, cy - rr, cy + rr); g.lineWidth = w / 220; g.stroke();
    g.strokeStyle = "rgba(240,205,120,.85)"; rosette(g, w * fx, cy, rr * 0.75, w / 900);
  });
}
function drawSitara(g, w, h, orm) {
  const GOLD = "rgb(0,80,255)";
  if (orm) { g.fillStyle = "rgb(0,200,0)"; g.fillRect(0, 0, w, h); }
  else { g.fillStyle = "#0b0b0d"; g.fillRect(0, 0, w, h); }
  const gold = (y0, y1) => orm ? GOLD : goldStops(g, y0, y1);
  // borders
  g.lineWidth = w * 0.035; g.strokeStyle = gold(0, h); g.strokeRect(w * 0.04, h * 0.02, w * 0.92, h * 0.96);
  g.lineWidth = w * 0.012; g.strokeRect(w * 0.1, h * 0.05, w * 0.8, h * 0.9);
  // horizontal registers with arabesque, and a pointed arch over the door
  const regs = [0.08, 0.2, 0.32];
  regs.forEach((fy) => {
    g.fillStyle = gold(h * fy, h * (fy + 0.09)); g.fillRect(w * 0.14, h * fy, w * 0.72, h * 0.09);
    if (!orm) { g.strokeStyle = "rgba(50,30,6,.9)"; arabesque(g, w * 0.16, h * (fy + 0.012), w * 0.68, h * 0.066, w / 260); }
  });
  g.beginPath();
  g.moveTo(w * 0.2, h * 0.94); g.lineTo(w * 0.2, h * 0.6);
  g.quadraticCurveTo(w * 0.2, h * 0.46, w * 0.5, h * 0.43);
  g.quadraticCurveTo(w * 0.8, h * 0.46, w * 0.8, h * 0.6); g.lineTo(w * 0.8, h * 0.94);
  g.lineWidth = w * 0.03; g.strokeStyle = gold(h * 0.43, h * 0.94); g.stroke();
  if (!orm) {
    g.save(); g.clip();
    g.strokeStyle = "rgba(235,200,110,.85)";
    for (let k = 0; k < 7; k++) arabesque(g, w * 0.24, h * (0.5 + k * 0.062), w * 0.52, h * 0.05, w / 300);
    g.restore();
  } else { g.fillStyle = GOLD; g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1; }
  [0.27, 0.73].forEach((fx) => { g.beginPath(); g.arc(w * fx, h * 0.46, w * 0.07, 0, TAU); g.fillStyle = gold(h * 0.4, h * 0.52); g.fill(); if (!orm) { g.strokeStyle = "rgba(50,30,6,.9)"; rosette(g, w * fx, h * 0.46, w * 0.055, w / 300); } });
}

/* =========================================================
   1. MASJID AL-HARAM
   ========================================================= */
function haram(canvas) {
  const hero = canvas.closest(".hero");
  const r = makeRenderer(canvas);
  if (!r) return fail(canvas);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x0b1322, 0.0021);
  const cam = new THREE.PerspectiveCamera(56, 1, 0.5, 5000);
  scene.environment = envMap(r, ["#0b1530", "#5a4a3a", "#2a2622", [[0, 40, 0, 40, 8, "#fff4dc", 5], [40, 12, 0, 18, 6, "#ffd9a0", 3], [-30, 14, 25, 16, 6, "#ffe2b0", 3], [10, 10, -40, 20, 5, "#ffd9a0", 2.5]]]);
  const S = sky(3200); scene.add(S.mesh);
  S.u.top.value = C("#02040c"); S.u.mid.value = C("#0a1530"); S.u.bot.value = C("#3b2f36");
  scene.add(stars(LOW ? 900 : 2000, 3000));
  const moon = glow(crescentTex(), 150, 1); moon.material.blending = THREE.NormalBlending; moon.position.set(-1500, 1350, -1700); scene.add(moon);
  const gY = glowTex("255,214,150"), gW = glowTex("255,250,235"), gG = glowTex("120,255,170");

  /* --- lights: the Haram is floodlit, brighter than many a day --- */
  scene.add(new THREE.HemisphereLight(0x6a7ba6, 0x3a3128, 0.6));
  const flood = new THREE.DirectionalLight(0xfff0d8, 2.6);
  flood.position.set(28, 90, 46);
  scene.add(flood); scene.add(flood.target);
  if (SHADOW) {
    flood.castShadow = true;
    flood.shadow.mapSize.set(SHADOW, SHADOW);
    const sc = flood.shadow.camera; sc.left = -46; sc.right = 46; sc.top = 46; sc.bottom = -46; sc.near = 20; sc.far = 220;
    flood.shadow.bias = -0.0004; flood.shadow.normalBias = 0.03;
  }
  const fill = new THREE.DirectionalLight(0xa8bcff, 0.55); fill.position.set(-60, 40, -30); scene.add(fill);

  /* --- the mataf: white marble that stays cool at night --- */
  const marble = tex(LOW ? 512 : 1024, LOW ? 512 : 1024, (g, w, h) => {
    g.fillStyle = "#eeece6"; g.fillRect(0, 0, w, h);
    const n = 6, tw = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { g.fillStyle = "rgba(" + (rand() < 0.5 ? "255,252,244" : "214,210,202") + "," + (rand() * 0.18) + ")"; g.fillRect(x * tw, y * tw, tw, tw); }
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = "rgba(150,150,158," + (0.05 + rand() * 0.16) + ")"; g.lineWidth = 0.5 + rand() * 1.8;
      let x = rand() * w, y = rand() * h; g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 9; k++) { x += (rand() - 0.3) * 60; y += (rand() - 0.5) * 60; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = "rgba(120,114,104,.42)"; g.lineWidth = 2;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * tw, 0); g.lineTo(i * tw, h); g.stroke(); g.beginPath(); g.moveTo(0, i * tw); g.lineTo(w, i * tw); g.stroke(); }
  }, { repeat: [11, 11] });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(41, 128), new THREE.MeshStandardMaterial({ map: marble, roughness: 0.2, metalness: 0, envMapIntensity: 0.8 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const outer = new THREE.Mesh(new THREE.CircleGeometry(1400, 64), new THREE.MeshStandardMaterial({ color: 0x4d4840, roughness: 0.9 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.05; scene.add(outer);

  /* --- the Kaaba --- */
  const KW = 11.6, KD = 10.4, KH = 13.1;
  const KS = LOW ? 1024 : 2048;
  const kisC = tex(KS, KS, (g, w, h) => { seed = 7; drawKiswah(g, w, h, false); });
  const kisM = tex(KS, KS, (g, w, h) => { seed = 7; drawKiswah(g, w, h, true); }, { data: true });
  const kMat = new THREE.MeshStandardMaterial({ map: kisC, roughnessMap: kisM, metalnessMap: kisM, roughness: 1, metalness: 1, envMapIntensity: 1.6 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x2b2a28, roughness: 0.85 });
  const kaaba = new THREE.Group(); scene.add(kaaba);
  const body = new THREE.Mesh(new THREE.BoxGeometry(KW, KH, KD), [kMat, kMat, roof, roof, kMat, kMat]);
  body.position.y = KH / 2 + 0.32; body.castShadow = true; body.receiveShadow = true; kaaba.add(body);
  const mStone = new THREE.MeshStandardMaterial({ color: 0xe9e3d6, roughness: 0.35, envMapIntensity: 0.7 });
  const mGold = new THREE.MeshStandardMaterial({ color: 0xd9b25e, roughness: 0.28, metalness: 1, envMapIntensity: 1.5 });
  const mSilver = new THREE.MeshStandardMaterial({ color: 0xdedfe2, roughness: 0.22, metalness: 1, envMapIntensity: 1.5 });
  // shadharwan: the marble skirt, with the brass rings the kiswah is tied to
  const sh1 = new THREE.Mesh(box(KW + 0.9, 0.22, KD + 0.9, 0, 0.11, 0), mStone);
  const sh2 = new THREE.Mesh(box(KW + 0.45, 0.14, KD + 0.45, 0, 0.29, 0), mStone);
  [sh1, sh2].forEach((m) => { m.castShadow = m.receiveShadow = true; kaaba.add(m); });
  {
    const ringG = new THREE.TorusGeometry(0.09, 0.018, 6, 12);
    const per = [], dmy = new THREE.Object3D();
    for (let x = -KW / 2 + 0.7; x < KW / 2; x += 1.2) { per.push([x, KD / 2 + 0.24, 0]); per.push([x, -KD / 2 - 0.24, Math.PI]); }
    for (let z = -KD / 2 + 0.7; z < KD / 2; z += 1.2) { per.push([KW / 2 + 0.24, z, Math.PI / 2, 1]); per.push([-KW / 2 - 0.24, z, -Math.PI / 2, 1]); }
    const rings = new THREE.InstancedMesh(ringG, mGold, per.length);
    per.forEach((p, i) => { dmy.position.set(p[3] ? p[0] : p[0], 0.33, p[3] ? p[1] : p[1]); dmy.rotation.set(0, p[2], 0); dmy.updateMatrix(); rings.setMatrixAt(i, dmy.matrix); });
    kaaba.add(rings);
  }
  // the sitara over the door, on the north-east wall near the Black Stone corner
  const sitC = tex(512, 1024, (g, w, h) => drawSitara(g, w, h, false));
  const sitM = tex(512, 1024, (g, w, h) => drawSitara(g, w, h, true), { data: true });
  const sitara = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 7.2), new THREE.MeshStandardMaterial({ map: sitC, roughnessMap: sitM, metalnessMap: sitM, roughness: 1, metalness: 1, envMapIntensity: 1.7 }));
  sitara.position.set(2.35, 2.25 + 3.6 + 0.32, KD / 2 + 0.05); kaaba.add(sitara);
  const sill = new THREE.Mesh(box(2.4, 0.18, 0.25, 2.35, 2.25 + 0.32, KD / 2 + 0.1), mGold); kaaba.add(sill);
  // al-Hajar al-Aswad in its silver frame, on the east corner
  const stone = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.12, 10, 28), mSilver); frame.scale.set(1, 1.18, 1);
  const black = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), new THREE.MeshStandardMaterial({ color: 0x1a1414, roughness: 0.25, metalness: 0.2 })); black.scale.set(1, 1.15, 0.35);
  stone.add(frame, black); stone.position.set(KW / 2 + 0.02, 1.5 + 0.32, KD / 2 + 0.02); stone.rotation.y = Math.PI / 4; kaaba.add(stone);
  // the mizab, the golden waterspout over Hijr Ismail
  const mizab = new THREE.Mesh(box(1.9, 0.28, 0.42, -KW / 2 - 0.8, KH + 0.1, 0), mGold); kaaba.add(mizab);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(KW - 0.2, 0.3, KD - 0.2), new THREE.MeshStandardMaterial({ color: 0x9c968c, roughness: 0.7 })); parapet.position.y = KH + 0.47; kaaba.add(parapet);
  // light that the floodlights throw back off the gold band
  const bandGlow = glow(gY, 26, 0.16); bandGlow.position.set(0, KH * 0.72, 0); kaaba.add(bandGlow);

  /* --- Hijr Ismail: the low semicircular wall --- */
  {
    const cx = -KW / 2, ax = 8.6, az = 5.9, t = 1.15;
    const sh = new THREE.Shape(), a0 = (100 / 180) * Math.PI, a1 = (260 / 180) * Math.PI;
    for (let i = 0; i <= 40; i++) { const a = a0 + (a1 - a0) * (i / 40); const x = cx + Math.cos(a) * ax, z = Math.sin(a) * az; i ? sh.lineTo(x, -z) : sh.moveTo(x, -z); }
    for (let i = 40; i >= 0; i--) { const a = a0 + (a1 - a0) * (i / 40); sh.lineTo(cx + Math.cos(a) * (ax - t), -Math.sin(a) * (az - t)); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 1.3, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2, curveSegments: 4 });
    geo.rotateX(-Math.PI / 2);
    const hijr = new THREE.Mesh(geo, mStone); hijr.castShadow = hijr.receiveShadow = true; scene.add(hijr);
  }
  /* --- Maqam Ibrahim: the gold and glass enclosure facing the door --- */
  const MQ = new THREE.Vector3(1.9, 0, KD / 2 + 10.5);
  {
    const g = new THREE.Group(); g.position.copy(MQ);
    const base = new THREE.Mesh(cyl(0.95, 1.15, 0.45, 8, 0.225), mStone);
    const plinth = new THREE.Mesh(cyl(0.72, 0.82, 0.25, 8, 0.57), new THREE.MeshStandardMaterial({ color: 0x2f3b35, roughness: 0.3 }));
    const glass = new THREE.Mesh(cyl(0.6, 0.6, 1.45, 8, 1.42, true), new THREE.MeshStandardMaterial({ color: 0xd9f2f4, roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.3, side: THREE.DoubleSide, envMapIntensity: 2 }));
    const bars = [];
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + TAU / 16; bars.push(box(0.05, 1.45, 0.05, Math.cos(a) * 0.6, 1.42, Math.sin(a) * 0.6)); }
    bars.push(cyl(0.66, 0.66, 0.08, 8, 0.72), cyl(0.68, 0.68, 0.12, 8, 2.15));
    const frameM = new THREE.Mesh(merge(bars), mGold);
    const domeT = tex(256, 128, (gg, w, h) => { gg.clearRect(0, 0, w, h); gg.strokeStyle = "#ffe39a"; gg.lineWidth = 3; for (let i = -8; i < 24; i++) { gg.beginPath(); gg.moveTo(i * 16, 0); gg.lineTo(i * 16 + 64, h); gg.stroke(); gg.beginPath(); gg.moveTo(i * 16 + 64, 0); gg.lineTo(i * 16, h); gg.stroke(); } });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.66, 20, 10, 0, TAU, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: domeT, color: 0xffe9b0, transparent: true, metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide, envMapIntensity: 1.6 }));
    dome.position.y = 2.2;
    const fin = new THREE.Mesh(merge([cyl(0.0, 0.09, 0.45, 8, 3.05), new THREE.SphereGeometry(0.08, 8, 6).translate(0, 2.88, 0)]), mGold);
    const foot = new THREE.Mesh(cyl(0.32, 0.36, 0.4, 16, 0.9), mGold);
    [base, plinth, glass, frameM, dome, fin, foot].forEach((m) => { m.castShadow = true; g.add(m); });
    const gl = glow(gY, 5, 0.35); gl.position.y = 1.6; g.add(gl);
    scene.add(g);
  }

  /* --- pilgrims in Tawaf --- */
  const rMin = new Float32Array(720);
  {
    const inKaaba = (x, z) => Math.abs(x) < KW / 2 + 1.1 && Math.abs(z) < KD / 2 + 1.1;
    const inHijr = (x, z) => { const dx = (x + KW / 2) / 9.9, dz = z / 7.2; return x < -KW / 2 + 0.5 && dx * dx + dz * dz < 1; };
    for (let i = 0; i < 720; i++) {
      const a = (i / 720) * TAU, ca = Math.cos(a), sa = -Math.sin(a);
      let d = 0; while (d < 30 && (inKaaba(ca * d, sa * d) || inHijr(ca * d, sa * d))) d += 0.1;
      rMin[i] = d;
    }
  }
  const NP = POSTER ? 12000 : HIGH ? 9000 : TIER === "mid" ? 5500 : 2400;
  const NU = Math.round(NP * 0.12); // on the upper floors of the mataf
  const NS = Math.round(NP * 0.06); // sitting in the arcade
  const NT = NP - NU - NS;
  const pp = { th: new Float32Array(NP), d: new Float32Array(NP), w: new Float32Array(NP), y: new Float32Array(NP), s: new Float32Array(NP), sy: new Float32Array(NP), ph: new Float32Array(NP), r: new Float32Array(NP) };
  const pilgrims = new THREE.InstancedMesh(personGeo(), new THREE.MeshStandardMaterial({ roughness: 0.75, envMapIntensity: 0.5 }), NP);
  pilgrims.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  pilgrims.castShadow = HIGH || POSTER; pilgrims.receiveShadow = false; pilgrims.frustumCulled = false;
  {
    const col = new THREE.Color(), MQa = Math.atan2(-MQ.z, MQ.x);
    for (let i = 0; i < NP; i++) {
      pp.th[i] = rand() * TAU; pp.ph[i] = rand() * TAU;
      pp.s[i] = 0.86 + rand() * 0.24; pp.sy[i] = 1;
      if (i < NT) {
        let d = -Math.log(1 - rand() * 0.995) * 6.2; if (d > 27) d = rand() * 27;
        pp.d[i] = d; pp.y[i] = 0;
        // crowded Tawaf: slower near the Kaaba
        pp.w[i] = (0.5 + rand() * 0.55 + d * 0.012) * 1.5;
      } else if (i < NT + NU) {
        const lvl = 1 + Math.floor(rand() * 3);
        pp.d[i] = -1; pp.r[i] = 45.6 + rand() * 6.8; pp.y[i] = lvl * 9; pp.w[i] = (0.5 + rand() * 0.5) * 1.3;
      } else {
        pp.d[i] = -2; pp.r[i] = 41.4 + rand() * 3.4; pp.y[i] = 0; pp.w[i] = 0; pp.sy[i] = 0.58;
      }
      const v = rand();
      if (v < 0.7) col.setRGB(0.93 + rand() * 0.05, 0.92 + rand() * 0.05, 0.88 + rand() * 0.06);
      else if (v < 0.9) col.setRGB(0.05, 0.05, 0.06);
      else col.set(["#c9b89a", "#8aa4c4", "#6b8f71", "#9a9aa2", "#d9c6a5", "#7a5f4a"][Math.floor(rand() * 6)]);
      pilgrims.setColorAt(i, col);
      if (pp.d[i] >= 0 && Math.abs(pp.th[i] - MQa) < 0.03) pp.d[i] += 2;
    }
    scene.add(pilgrims);
  }
  const PA = pilgrims.instanceMatrix.array;
  function placePilgrims(t) {
    for (let i = 0; i < NP; i++) {
      let r_, th, y = pp.y[i];
      if (pp.d[i] >= 0) {
        th = pp.th[i] + (pp.w[i] / (8 + pp.d[i])) * t;
        th = ((th % TAU) + TAU) % TAU;
        r_ = rMin[(th / TAU * 720) | 0] + pp.d[i];
        y += Math.abs(Math.sin(t * 5 + pp.ph[i])) * 0.04;
      } else if (pp.d[i] === -1) { th = pp.th[i] + (pp.w[i] / pp.r[i]) * t; r_ = pp.r[i]; }
      else { th = pp.th[i]; r_ = pp.r[i]; }
      const x = Math.cos(th) * r_, z = -Math.sin(th) * r_;
      // step around Maqam Ibrahim
      let px = x, pz = z;
      if (pp.d[i] >= 0) { const dx = x - MQ.x, dz = z - MQ.z, dd = dx * dx + dz * dz; if (dd < 2.6) { const k = 1.62 / Math.sqrt(dd + 1e-4); px = MQ.x + dx * k; pz = MQ.z + dz * k; } }
      const s = pp.s[i], o = i * 16;
      PA[o] = s; PA[o + 1] = 0; PA[o + 2] = 0; PA[o + 3] = 0;
      PA[o + 4] = 0; PA[o + 5] = s * pp.sy[i]; PA[o + 6] = 0; PA[o + 7] = 0;
      PA[o + 8] = 0; PA[o + 9] = 0; PA[o + 10] = s; PA[o + 11] = 0;
      PA[o + 12] = px; PA[o + 13] = y; PA[o + 14] = pz; PA[o + 15] = 1;
    }
    pilgrims.instanceMatrix.needsUpdate = true;
  }

  /* --- the Ottoman arcade around the mataf: arches, columns, little domes --- */
  const RP = 41.2, NB = LOW ? 64 : 88, bw = (TAU * RP) / NB;
  const stoneArc = new THREE.MeshStandardMaterial({ color: 0xe8dcc4, roughness: 0.55, envMapIntensity: 0.5 });
  const dmy = new THREE.Object3D();
  {
    const a = bw * 0.36, spring = 4.3, top = 6.6, H = 8.2;
    const sh = new THREE.Shape();
    sh.moveTo(-bw / 2, 0); sh.lineTo(-a, 0); sh.lineTo(-a, spring);
    sh.quadraticCurveTo(-a, top - 0.55, 0, top); sh.quadraticCurveTo(a, top - 0.55, a, spring);
    sh.lineTo(a, 0); sh.lineTo(bw / 2, 0); sh.lineTo(bw / 2, H); sh.lineTo(-bw / 2, H); sh.closePath();
    const archG = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.45);
    const arches = new THREE.InstancedMesh(archG, stoneArc, NB);
    const cols = new THREE.InstancedMesh(merge([cyl(0.3, 0.34, 4.3, 10, 2.15), box(0.8, 0.35, 0.8, 0, 4.45, 0), box(0.85, 0.3, 0.85, 0, 0.15, 0)]), new THREE.MeshStandardMaterial({ color: 0xcfc3ad, roughness: 0.4 }), NB);
    const domeG = merge([cyl(1.22, 1.25, 0.5, 18, 8.45), new THREE.SphereGeometry(1.24, 18, 8, 0, TAU, 0, Math.PI / 2).translate(0, 8.7, 0)]);
    const domes = new THREE.InstancedMesh(domeG, new THREE.MeshStandardMaterial({ color: 0x9da3aa, roughness: 0.45, metalness: 0.4, envMapIntensity: 0.9 }), NB);
    const fins = new THREE.InstancedMesh(merge([cyl(0.0, 0.07, 0.5, 6, 10.2), new THREE.SphereGeometry(0.07, 6, 4).translate(0, 9.95, 0)]), mGold, NB);
    const lamps = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.22, 0).scale(1, 1.5, 1), new THREE.MeshBasicMaterial({ color: 0xffd48a }), NB);
    for (let i = 0; i < NB; i++) {
      const th = (i / NB) * TAU, c = Math.cos(th), s = Math.sin(th);
      dmy.position.set(c * RP, 0, s * RP); dmy.lookAt(0, 0, 0); dmy.updateMatrix(); arches.setMatrixAt(i, dmy.matrix);
      const th2 = th + (0.5 / NB) * TAU;
      dmy.position.set(Math.cos(th2) * (RP - 0.55), 0, Math.sin(th2) * (RP - 0.55)); dmy.rotation.set(0, 0, 0); dmy.updateMatrix(); cols.setMatrixAt(i, dmy.matrix);
      dmy.position.set(c * (RP + 2.2), 0, s * (RP + 2.2)); dmy.updateMatrix(); domes.setMatrixAt(i, dmy.matrix); fins.setMatrixAt(i, dmy.matrix);
      dmy.position.set(c * (RP + 0.6), 5.5, s * (RP + 0.6)); dmy.updateMatrix(); lamps.setMatrixAt(i, dmy.matrix);
    }
    arches.castShadow = true; arches.receiveShadow = true; cols.castShadow = true;
    scene.add(arches, cols, domes, fins, lamps);
    // the lit hall behind the arches
    const hallT = tex(256, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#5a4426"); gr.addColorStop(0.5, "#c99a58"); gr.addColorStop(1, "#7a5a33");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,226,170,.55)"; for (let i = 0; i < 4; i++) g.fillRect(i * 64 + 20, 30, 24, 140);
    }, { repeat: [NB / 2, 1] });
    const hall = new THREE.Mesh(new THREE.CylinderGeometry(RP + 4.4, RP + 4.4, 8.2, NB, 1, true).translate(0, 4.1, 0), new THREE.MeshStandardMaterial({ map: hallT, emissiveMap: hallT, emissive: 0xffc27a, emissiveIntensity: 0.55, side: THREE.BackSide, roughness: 0.8 }));
    scene.add(hall);
    const ceil = new THREE.Mesh(new THREE.RingGeometry(RP - 0.5, RP + 4.5, NB, 1).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xa88a5e, emissive: 0x6b4a22, emissiveIntensity: 0.6, side: THREE.DoubleSide }));
    ceil.position.y = 8.2; scene.add(ceil);
    const parapet = new THREE.Mesh(new THREE.CylinderGeometry(RP - 0.45, RP - 0.45, 0.55, NB * 2, 1, true).translate(0, 8.47, 0), new THREE.MeshStandardMaterial({ color: 0xe2d6bd, roughness: 0.6, side: THREE.DoubleSide }));
    scene.add(parapet);
  }

  /* --- the floors of the mataf behind the arcade, busy on every level --- */
  {
    const R0 = 45.4, R1 = 54;
    const slabM = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.45, side: THREE.DoubleSide });
    const lightM = new THREE.MeshStandardMaterial({ color: 0xd8c7a6, emissive: 0xffe3b0, emissiveIntensity: 0.9, side: THREE.DoubleSide });
    const NC = LOW ? 64 : 110;
    const colsUp = new THREE.InstancedMesh(cyl(0.38, 0.38, 7.9, 10, 3.95), new THREE.MeshStandardMaterial({ color: 0xf0ece4, roughness: 0.4 }), NC * 3);
    const lampsUp = new THREE.InstancedMesh(new THREE.BoxGeometry(1.2, 0.2, 0.5), new THREE.MeshBasicMaterial({ color: 0xfff0d0 }), NC * 3);
    for (let l = 1; l <= 3; l++) {
      const y = l * 9;
      const slab = new THREE.Mesh(new THREE.RingGeometry(R0, R1, 128, 1).rotateX(-Math.PI / 2), slabM); slab.position.y = y; scene.add(slab);
      const under = new THREE.Mesh(new THREE.RingGeometry(R0, R1, 128, 1).rotateX(Math.PI / 2), lightM); under.position.y = y - 0.75; scene.add(under);
      const edge = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.8, 128, 1, true).translate(0, y - 0.35, 0), slabM); scene.add(edge);
      const rail = new THREE.Mesh(new THREE.CylinderGeometry(R0 + 0.1, R0 + 0.1, 1.1, 128, 1, true).translate(0, y + 0.55, 0), new THREE.MeshStandardMaterial({ color: 0xd9cfbd, roughness: 0.5, transparent: true, opacity: 0.85, side: THREE.DoubleSide })); scene.add(rail);
      for (let i = 0; i < NC; i++) {
        const th = ((i + (l % 2) * 0.5) / NC) * TAU;
        if (l < 3) { dmy.position.set(Math.cos(th) * (R0 + 0.6), y, Math.sin(th) * (R0 + 0.6)); dmy.rotation.set(0, 0, 0); dmy.updateMatrix(); colsUp.setMatrixAt((l - 1) * NC + i, dmy.matrix); }
        else { dmy.position.set(0, -999, 0); dmy.updateMatrix(); colsUp.setMatrixAt((l - 1) * NC + i, dmy.matrix); }
        dmy.position.set(Math.cos(th) * (R0 + 3), y - 0.9, Math.sin(th) * (R0 + 3)); dmy.lookAt(0, y - 0.9, 0); dmy.updateMatrix(); lampsUp.setMatrixAt((l - 1) * NC + i, dmy.matrix);
      }
    }
    // the bottom level rises behind the Ottoman domes
    for (let i = 0; i < NC; i++) { const th = (i / NC) * TAU; dmy.position.set(Math.cos(th) * (R0 + 0.6), 0.6, Math.sin(th) * (R0 + 0.6)); dmy.rotation.set(0, 0, 0); dmy.scale.set(1, 1.06, 1); dmy.updateMatrix(); colsUp.setMatrixAt(2 * NC + i, dmy.matrix); }
    dmy.scale.set(1, 1, 1);
    scene.add(colsUp, lampsUp);
    const backT = tex(512, 512, (g, w, h) => {
      g.fillStyle = "#3a2c1c"; g.fillRect(0, 0, w, h);
      for (let l = 0; l < 3; l++) {
        const y0 = (l / 3) * h;
        const gr = g.createLinearGradient(0, y0, 0, y0 + h / 3); gr.addColorStop(0, "#8a6a40"); gr.addColorStop(1, "#d6ae6e");
        g.fillStyle = gr; g.fillRect(0, y0 + 8, w, h / 3 - 16);
        g.fillStyle = "rgba(255,236,196,.8)";
        for (let i = 0; i < 8; i++) { const x = i * 64 + 14; g.beginPath(); g.moveTo(x, y0 + h / 3 - 14); g.lineTo(x, y0 + 60); g.quadraticCurveTo(x + 18, y0 + 30, x + 36, y0 + 60); g.lineTo(x + 36, y0 + h / 3 - 14); g.fill(); }
      }
    }, { repeat: [28, 1] });
    const back = new THREE.Mesh(new THREE.CylinderGeometry(R1, R1, 27, 128, 1, true).translate(0, 13.5, 0), new THREE.MeshStandardMaterial({ map: backT, emissiveMap: backT, emissive: 0xffd49a, emissiveIntensity: 0.75, side: THREE.BackSide, roughness: 0.9 }));
    scene.add(back);
  }

  /* --- the outer Haram: tall marble facades with lit arched windows --- */
  {
    const facT = (emit) => tex(256, 512, (g, w, h) => {
      g.fillStyle = emit ? "#000" : "#d9ccb2"; g.fillRect(0, 0, w, h);
      if (!emit) { g.fillStyle = "#c6b797"; for (let y = 0; y < h; y += 46) g.fillRect(0, y, w, 3); g.fillStyle = "#b9a985"; g.fillRect(0, 0, w, 30); }
      const win = emit ? "#ffd28c" : "#4b3a22";
      [[0.18, 0.42, 0.7], [0.5, 0.18, 0.4], [0.78, 0.12, 0.3]].forEach(([fy, fh, fw]) => {
        for (let i = 0; i < 2; i++) {
          const x = w * (0.25 + i * 0.5), ww = w * fw * 0.5, y = h * fy, hh = h * fh;
          g.fillStyle = win; g.beginPath(); g.moveTo(x - ww / 2, y + hh); g.lineTo(x - ww / 2, y + ww * 0.4); g.quadraticCurveTo(x, y - ww * 0.5, x + ww / 2, y + ww * 0.4); g.lineTo(x + ww / 2, y + hh); g.fill();
        }
      });
      if (!emit) { g.fillStyle = "#e7dcc6"; for (let x = 0; x < w; x += 22) g.fillRect(x, 0, 12, 14); }
    }, { repeat: [34, 1] });
    const out = new THREE.Mesh(new THREE.CylinderGeometry(66, 66, 40, 160, 1, true).translate(0, 20, 0), new THREE.MeshStandardMaterial({ map: facT(false), emissiveMap: facT(true), emissive: 0xffc98a, emissiveIntensity: 1.1, side: THREE.BackSide, roughness: 0.7 }));
    scene.add(out);
    const roofRing = new THREE.Mesh(new THREE.RingGeometry(54, 66, 128, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xcfc6b6, roughness: 0.7 }));
    roofRing.position.y = 27.2; scene.add(roofRing);
  }

  /* --- minarets --- */
  {
    const stoneParts = merge([
      box(6, 34, 6, 0, 17, 0), cyl(3.3, 3.7, 3, 8, 35.5), cyl(2.6, 2.95, 26, 8, 50),
      cyl(3.7, 3.0, 1.6, 16, 63.8), cyl(2.1, 2.3, 16, 16, 72.6), cyl(3.0, 2.5, 1.4, 16, 81.3),
      cyl(1.9, 1.9, 0.6, 16, 87.2), box(6.6, 1.2, 6.6, 0, 33.4, 0)
    ]);
    const goldParts = merge([new THREE.ConeGeometry(2.05, 6.5, 16).translate(0, 90.7, 0), cyl(0.16, 0.16, 3.5, 6, 95.5), new THREE.TorusGeometry(0.9, 0.16, 6, 16, Math.PI * 1.45).rotateZ(Math.PI * 0.77).translate(0, 98.2, 0)]);
    const lightParts = merge([cyl(3.75, 3.75, 1.0, 16, 65.1, true), cyl(3.05, 3.05, 0.9, 16, 82.5, true), cyl(1.8, 1.8, 4.2, 8, 84.8, true)]);
    const spots = [0.2, 0.95, 1.7, 2.3, 2.85, 3.5, 4.15, 4.9, 5.6];
    const N = spots.length;
    const mS = new THREE.InstancedMesh(stoneParts, new THREE.MeshStandardMaterial({ color: 0xe4d9c3, roughness: 0.55 }), N);
    const mG = new THREE.InstancedMesh(goldParts, mGold, N);
    const mL = new THREE.InstancedMesh(lightParts, new THREE.MeshBasicMaterial({ color: 0xfff2d6 }), N);
    spots.forEach((a, i) => {
      const R = 70 + (i % 3) * 4;
      dmy.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); dmy.rotation.set(0, a, 0); dmy.updateMatrix();
      mS.setMatrixAt(i, dmy.matrix); mG.setMatrixAt(i, dmy.matrix); mL.setMatrixAt(i, dmy.matrix);
      const gw = glow(gW, 22, 0.55); gw.position.set(Math.cos(a) * R, 98, Math.sin(a) * R); scene.add(gw);
      const gg = glow(gG, 14, 0.4); gg.position.set(Math.cos(a) * R, 82.5, Math.sin(a) * R); scene.add(gg);
    });
    scene.add(mS, mG, mL);
  }

  /* --- the clock tower, with the time in Makkah --- */
  const yaw0 = 0.9;                       // where the camera sits by default
  const towerA = yaw0 + Math.PI + 0.42;   // behind the Kaaba, to the right
  const hands = [];
  {
    const T = new THREE.Group(); T.position.set(Math.cos(towerA) * 270, 0, -Math.sin(towerA) * 270); T.rotation.y = towerA - Math.PI / 2;
    scene.add(T);
    const winT = (emit) => tex(128, 256, (g, w, h) => {
      g.fillStyle = emit ? "#000" : "#c9bb9f"; g.fillRect(0, 0, w, h);
      if (!emit) { g.fillStyle = "#b3a487"; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 4, h); g.fillStyle = "#ddd1b8"; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); }
      for (let y = 6; y < h; y += 16) for (let x = 6; x < w; x += 16) { const v = rand(); if (emit && v > 0.4) continue; g.fillStyle = emit ? "rgba(255,226,176," + (0.35 + rand() * 0.5) + ")" : "#6f6553"; g.fillRect(x, y, 6, 9); }
    }, { repeat: [3, 6] });
    const towerM = new THREE.MeshStandardMaterial({ map: winT(false), emissiveMap: winT(true), emissive: 0xffd49a, emissiveIntensity: 1.2, roughness: 0.6 });
    const add = (g, m) => { const x = new THREE.Mesh(g, m); T.add(x); return x; };
    add(box(120, 42, 80, 0, 21, 0), towerM);
    [[-48, 96, 26], [48, 104, 26], [-30, 84, 30], [30, 88, 30], [-62, 70, 20], [62, 74, 20]].forEach(([x, h, w]) => add(box(w, h, w, x, h / 2, -6 - Math.abs(x) * 0.1), towerM));
    add(box(30, 112, 30, 0, 98, 0), towerM);
    add(box(33, 6, 33, 0, 156, 0), new THREE.MeshStandardMaterial({ color: 0xb9aa90, roughness: 0.5 }));
    add(box(36, 36, 36, 0, 177, 0), new THREE.MeshStandardMaterial({ color: 0x8f8574, roughness: 0.5 }));
    add(box(30, 9, 30, 0, 199.5, 0), new THREE.MeshStandardMaterial({ color: 0x1d7d4d, emissive: 0x1fbf6a, emissiveIntensity: 1.6 }));
    add(cyl(1.4, 8, 44, 8, 226), mGold);
    add(new THREE.TorusGeometry(4.4, 0.8, 8, 24, Math.PI * 1.5).rotateZ(Math.PI * 0.75).translate(0, 254, 0), new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xffc23a, emissiveIntensity: 2.2, metalness: 0.6, roughness: 0.3 }));
    const cg = glow(gY, 70, 0.8); cg.position.set(0, 254, 0); T.add(cg);
    const gg = glow(gG, 80, 0.45); gg.position.set(0, 199.5, 0); T.add(gg);
    const faceT = tex(512, 512, (g, w, h) => {
      const c = w / 2;
      g.fillStyle = "#0e5e3a"; g.fillRect(0, 0, w, h);
      const gr = g.createRadialGradient(c, c, 20, c, c, c * 0.86); gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#e9f2ea");
      g.fillStyle = gr; g.beginPath(); g.arc(c, c, c * 0.86, 0, TAU); g.fill();
      g.strokeStyle = "#1fa35f"; g.lineWidth = 16; g.beginPath(); g.arc(c, c, c * 0.88, 0, TAU); g.stroke();
      g.strokeStyle = "#d9b25e"; g.lineWidth = 6; g.beginPath(); g.arc(c, c, c * 0.95, 0, TAU); g.stroke();
      for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, l = i % 5 ? 0.06 : 0.14; g.strokeStyle = i % 5 ? "#557a63" : "#0f3d27"; g.lineWidth = i % 5 ? 3 : 11; g.beginPath(); g.moveTo(c + Math.cos(a) * c * 0.8, c + Math.sin(a) * c * 0.8); g.lineTo(c + Math.cos(a) * c * (0.8 - l), c + Math.sin(a) * c * (0.8 - l)); g.stroke(); }
      for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; g.fillStyle = "#d9b25e"; g.beginPath(); g.arc(c + Math.cos(a) * c * 0.92, c + Math.sin(a) * c * 0.92, 10, 0, TAU); g.fill(); }
    });
    const faceM = new THREE.MeshStandardMaterial({ map: faceT, emissiveMap: faceT, emissive: 0xffffff, emissiveIntensity: 1.25, roughness: 0.5 });
    const handM = new THREE.MeshBasicMaterial({ color: 0x0b2a1b });
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU, f = new THREE.Group();
      f.position.set(Math.sin(a) * 18.1, 177, Math.cos(a) * 18.1); f.rotation.y = a; T.add(f);
      f.add(new THREE.Mesh(new THREE.PlaneGeometry(30, 30), faceM));
      const hh = new THREE.Mesh(box(1.4, 8, 0.2, 0, 3.6, 0.15), handM), mm = new THREE.Mesh(box(0.9, 12, 0.2, 0, 5.4, 0.3), handM);
      f.add(hh, mm); hands.push([hh, mm]);
    }
    const fg = glow(gW, 60, 0.35); fg.position.set(0, 177, 0); T.add(fg);
  }
  function setClock() {
    const d = new Date(), utc = d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600;
    const mk = (utc + 3) % 12, m = (d.getUTCMinutes() + d.getUTCSeconds() / 60) / 60;
    hands.forEach(([hh, mm]) => { hh.rotation.z = -(mk / 12) * TAU; mm.rotation.z = -m * TAU; });
  }
  setClock();

  /* --- Makkah around it: hotel towers and the hills --- */
  {
    const winT = (emit) => tex(128, 256, (g, w, h) => {
      g.fillStyle = emit ? "#000" : "#6d665c"; g.fillRect(0, 0, w, h);
      for (let y = 6; y < h; y += 14) for (let x = 5; x < w; x += 12) { const v = rand(); g.fillStyle = emit ? (v < 0.3 ? "rgba(255," + (200 + (rand() * 40 | 0)) + ",150," + (0.25 + rand() * 0.5) + ")" : "#000") : "#4a453d"; g.fillRect(x, y, 5, 7); }
    }, { repeat: [2, 4] });
    const NT_ = LOW ? 30 : 64;
    const towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ map: winT(false), emissiveMap: winT(true), emissive: 0xffcf8a, emissiveIntensity: 0.7, roughness: 0.7, color: 0x8a8278 }), NT_);
    let k = 0;
    while (k < NT_) {
      const a = rand() * TAU, R = 120 + rand() * 330;
      if (Math.abs(((a - towerA + Math.PI * 3) % TAU) - Math.PI) < 0.28 && R > 200) continue;
      const w = 16 + rand() * 26, h = 30 + rand() * (R > 260 ? 120 : 70);
      dmy.position.set(Math.cos(a) * R, 0, -Math.sin(a) * R); dmy.rotation.set(0, rand() * Math.PI, 0); dmy.scale.set(w, h, w * (0.7 + rand() * 0.6)); dmy.updateMatrix();
      towers.setMatrixAt(k++, dmy.matrix);
    }
    dmy.scale.set(1, 1, 1);
    scene.add(towers);
    const hillT = tex(2048, 256, (g, w, h) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = "#0b0f17";
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) { const y = h * (0.38 + 0.22 * Math.sin(x * 0.004) + 0.12 * Math.sin(x * 0.013 + 1) + 0.05 * Math.sin(x * 0.05)); g.lineTo(x, y); }
      g.lineTo(w, h); g.fill();
      for (let i = 0; i < 1600; i++) { const x = rand() * w, y = h * (0.55 + rand() * 0.45); g.fillStyle = "rgba(255," + (180 + (rand() * 60 | 0)) + ",120," + (0.25 + rand() * 0.6) + ")"; g.fillRect(x, y, 2, 2); }
    }, { repeat: [3, 1] });
    hillT.wrapT = THREE.ClampToEdgeWrapping;
    const hills = new THREE.Mesh(new THREE.CylinderGeometry(1100, 1100, 300, 96, 1, true).translate(0, 110, 0), new THREE.MeshBasicMaterial({ map: hillT, transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    hills.renderOrder = -8; scene.add(hills);
  }

  /* --- camera, composition, loop --- */
  const st = { drag: 0 };
  drag(canvas.closest(".hero") || canvas, st);
  let composer = null;
  const heroIn = hero.querySelector(".hero__in");
  const narrow = matchMedia("(max-width: 760px)");
  const place = (w, h) => {
    const tall = narrow.matches;
    if (!tall) return { x: dv("tx", w > 900 ? 0.7 : 0.62), y: dv("ty", 0.63), fov: dv("fov", 62) };
    // phones: the Kaaba fills the space left above the text, at a steady focal length
    const pt = Math.max(200, parseFloat(getComputedStyle(heroIn).paddingTop) || h * 0.3);
    const f = dv("ft", 1.4) * pt;
    return { x: 0.5, y: (pt * 0.56) / h, fov: (2 * Math.atan(h / (2 * f)) * 180) / Math.PI };
  };
  const resize = () => fit(r, cam, canvas, composer, place);
  resize(); onResize(resize);
  // the hero grows when the web fonts arrive; follow it
  if ("ResizeObserver" in window) new ResizeObserver(() => { resize(); try { kick(); } catch (err) { /* not started yet */ } }).observe(hero);
  if ((B.bloom || POSTER) && !REDUCED && innerWidth > 600) {
    bloom(r, scene, cam, canvas.clientWidth, canvas.clientHeight, 0.55, 0.5, 0.8).then((c) => { composer = c; canvas.__w = 0; resize(); kick(); }).catch(() => { composer = null; });
  }
  const target = new THREE.Vector3(0, 6.2, 0);
  let tAcc = POSTER ? 34 : 0, clockT = 0, first = true;
  function frameAt(dt) {
    tAcc += dt;
    placePilgrims(tAcc);
    const yaw = yaw0 + Math.sin(tAcc * 0.045) * 0.3 + st.drag;
    const tall = narrow.matches;
    const R = dv("cr", tall ? 39 : 37.5), Y = dv("cy", tall ? 15 : 12);
    cam.position.set(Math.cos(yaw) * R, Y, -Math.sin(yaw) * R);
    cam.lookAt(target);
    if ((clockT += dt) > 5) { clockT = 0; setClock(); }
    if (composer) composer.render(); else r.render(scene, cam);
    if (first) { first = false; hero.classList.add("is-3d"); window.UM3D.haram.ready = true; }
  }
  window.UM3D.haram = { ready: false, render: () => frameAt(0) };
  const lp = loop(canvas, (dt) => frameAt(dt), easeOff(canvas, hero, resize, () => lp)), kick = lp.kick;
  kick();
}

/* =========================================================
   2. MASJID AN-NABAWI
   ========================================================= */
const MODES = {
  dawn:  { top: "#1b2a5a", mid: "#b0708c", bot: "#ffb47a", sun: [0.75, 0.08, -0.62], sunCol: "#ff9a50", sunI: 1.9, light: "#ffb27a", hemiS: "#9fb1e0", hemiG: "#8a6448", hemiI: 0.75, fog: "#d49a80", fogD: 0.0007, lamps: 0.55, stars: 0.15, open: 1, exp: 0.95 },
  day:   { top: "#2a64b8", mid: "#6ea6e0", bot: "#cfe2f0", sun: [0.62, 0.52, 0.58], sunCol: "#fff2d0", sunI: 2.3, light: "#fff3e0", hemiS: "#bcd8ff", hemiG: "#a8977c", hemiI: 0.65, fog: "#b9d2e6", fogD: 0.00045, lamps: 0.0, stars: 0.0, open: 1, exp: 0.86 },
  night: { top: "#020615", mid: "#0b1834", bot: "#2a3555", sun: [-0.5, 0.55, -0.6], sunCol: "#3b4a7a", sunI: 0.35, light: "#9db0ff", hemiS: "#3a4a7a", hemiG: "#2a2a30", hemiI: 0.45, fog: "#141d33", fogD: 0.0014, lamps: 1.0, stars: 1.0, open: 0, exp: 1.05 }
};
function nabawi(canvas) {
  const sec = canvas.closest(".madinah"), stageEl = document.getElementById("madinahStage");
  const r = makeRenderer(canvas);
  if (!r) return fail(canvas);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xd8a184, 0.0012);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.5, 6000);
  const envs = {};
  const envFor = (k) => envs[k] || (envs[k] = envMap(r, k === "night" ? ["#0b1530", "#3a4058", "#1a1a20", [[0, 40, 0, 30, 8, "#ffe6b8", 2]]] : k === "day" ? ["#4f8fd8", "#d8e8f2", "#a89a84", [[30, 40, 20, 30, 20, "#ffffff", 4]]] : ["#3a3f74", "#f0a878", "#6a5040", [[40, 6, -30, 40, 10, "#ffb070", 4]]]));
  const S = sky(3500); scene.add(S.mesh);
  const starsM = stars(LOW ? 700 : 1600, 3300); scene.add(starsM);
  const sunS = glow(glowTex("255,220,170"), 520, 1); scene.add(sunS);
  const moonS = glow(crescentTex(), 170, 0); moonS.material.blending = THREE.NormalBlending; moonS.position.set(-1700, 1500, -2200); scene.add(moonS);
  const hemi = new THREE.HemisphereLight(0x9fb1e0, 0x8a6448, 0.75); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffb27a, 1.9); scene.add(sun); scene.add(sun.target);
  sun.target.position.set(0, 0, 40);
  if (SHADOW) {
    sun.castShadow = true; sun.shadow.mapSize.set(SHADOW, SHADOW);
    const sc = sun.shadow.camera; sc.left = -190; sc.right = 190; sc.top = 150; sc.bottom = -150; sc.near = 10; sc.far = 900;
    sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.05;
  }
  const gW = glowTex("255,244,220"), gG = glowTex("130,255,180"), gY = glowTex("255,210,140");
  const lampGlows = [];
  const lampMats = [];

  /* --- the courtyard: white marble with grey stars --- */
  const tileT = tex(LOW ? 512 : 1024, LOW ? 512 : 1024, (g, w, h) => {
    g.fillStyle = "#efece5"; g.fillRect(0, 0, w, h);
    const n = 4, tw = w / n;
    g.strokeStyle = "rgba(120,112,100,.45)"; g.lineWidth = 3;
    for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * tw, 0); g.lineTo(i * tw, h); g.stroke(); g.beginPath(); g.moveTo(0, i * tw); g.lineTo(w, i * tw); g.stroke(); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const cx = x * tw + tw / 2, cy = y * tw + tw / 2, R = tw * 0.32;
      g.fillStyle = (x + y) % 2 ? "rgba(150,146,140,.55)" : "rgba(196,170,120,.45)";
      g.beginPath();
      for (let k = 0; k <= 16; k++) { const a = (k / 16) * TAU, rr = k % 2 ? R * 0.62 : R; k ? g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr) : g.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      g.fill();
      g.strokeStyle = "rgba(150,140,125,.35)"; g.lineWidth = 2; g.strokeRect(x * tw + tw * 0.08, y * tw + tw * 0.08, tw * 0.84, tw * 0.84);
    }
    for (let i = 0; i < 40; i++) { g.strokeStyle = "rgba(160,160,165," + (0.05 + rand() * 0.1) + ")"; g.lineWidth = 1; let x = rand() * w, y = rand() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (rand() - 0.5) * 70; y += (rand() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); }
  }, { repeat: [90, 90] });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1600, 1600), new THREE.MeshStandardMaterial({ map: tileT, roughness: 0.32, envMapIntensity: 0.7 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  /* --- the mosque: arcaded facade, parapet, silver roof domes --- */
  const facade = (emit) => tex(512, 256, (g, w, h) => {
    g.fillStyle = emit ? "#000" : "#e6dcc8"; g.fillRect(0, 0, w, h);
    if (!emit) {
      g.fillStyle = "#cdbf9f"; g.fillRect(0, h * 0.06, w, h * 0.04); g.fillRect(0, h * 0.5, w, h * 0.03); g.fillRect(0, h * 0.94, w, h * 0.06);
      g.fillStyle = "#d8cbb0"; for (let x = 0; x < w; x += w / 4) g.fillRect(x - 6, 0, 12, h);
    }
    for (let i = 0; i < 4; i++) {
      const cx = (i + 0.5) * (w / 4), big = i === 1;
      // lower arch: a door or a tall window
      const aw = big ? w * 0.17 : w * 0.12, top = big ? h * 0.18 : h * 0.56, bot = h * 0.93;
      g.fillStyle = emit ? (big ? "#ffe0a8" : "#ffd08a") : big ? "#6b5434" : "#5a4a34";
      g.beginPath(); g.moveTo(cx - aw / 2, bot); g.lineTo(cx - aw / 2, top + aw * 0.5); g.quadraticCurveTo(cx - aw / 2, top, cx, top - aw * 0.18); g.quadraticCurveTo(cx + aw / 2, top, cx + aw / 2, top + aw * 0.5); g.lineTo(cx + aw / 2, bot); g.fill();
      if (!emit) { g.strokeStyle = "#b8a37a"; g.lineWidth = 5; g.stroke(); if (big) { g.strokeStyle = "rgba(200,160,80,.9)"; g.lineWidth = 2; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(cx - aw / 2 + (aw / 6) * k, top + aw * 0.3); g.lineTo(cx - aw / 2 + (aw / 6) * k, bot); g.stroke(); } } }
      if (!big) {
        const ww = w * 0.09, t2 = h * 0.16;
        g.fillStyle = emit ? "#ffcf86" : "#5a4a34";
        g.beginPath(); g.moveTo(cx - ww / 2, h * 0.44); g.lineTo(cx - ww / 2, t2 + ww * 0.5); g.quadraticCurveTo(cx, t2 - ww * 0.3, cx + ww / 2, t2 + ww * 0.5); g.lineTo(cx + ww / 2, h * 0.44); g.fill();
      }
    }
  }, { repeat: [24, 1] });
  const BW = 340, BD = 230, BH = 16;
  const facM = new THREE.MeshStandardMaterial({ map: facade(false), emissiveMap: facade(true), emissive: 0xffc27a, emissiveIntensity: 0, roughness: 0.6 });
  const sideM = facM.clone(); sideM.map = facM.map.clone(); sideM.map.repeat.set(16, 1); sideM.emissiveMap = facM.emissiveMap.clone(); sideM.emissiveMap.repeat.set(16, 1);
  lampMats.push([facM, 1.25], [sideM, 1.25]);
  const roofM = new THREE.MeshStandardMaterial({ color: 0xdcd2bf, roughness: 0.75 });
  const mosque = new THREE.Mesh(new THREE.BoxGeometry(BW, BH, BD), [sideM, sideM, roofM, roofM, facM, facM]);
  mosque.position.set(0, BH / 2, -BD / 2); mosque.castShadow = mosque.receiveShadow = true; scene.add(mosque);
  const dmy = new THREE.Object3D();
  {
    const n = Math.floor(BW / 2.2) * 1 + Math.floor(BD / 2.2) * 2;
    const merlon = new THREE.InstancedMesh(merge([box(1.1, 1.0, 0.6, 0, 0.5, 0), new THREE.ConeGeometry(0.62, 0.8, 4).rotateY(Math.PI / 4).translate(0, 1.4, 0)]), new THREE.MeshStandardMaterial({ color: 0xe9dfcc, roughness: 0.6 }), n);
    let k = 0;
    for (let x = -BW / 2 + 1; x < BW / 2 && k < n; x += 2.2) { dmy.position.set(x, BH, 0.1); dmy.updateMatrix(); merlon.setMatrixAt(k++, dmy.matrix); }
    for (let z = -2; z > -BD && k < n; z -= 2.2) { dmy.position.set(-BW / 2 + 0.1, BH, z); dmy.updateMatrix(); merlon.setMatrixAt(k++, dmy.matrix); dmy.position.set(BW / 2 - 0.1, BH, z); dmy.updateMatrix(); if (k < n) merlon.setMatrixAt(k++, dmy.matrix); }
    merlon.count = k; merlon.castShadow = true; scene.add(merlon);
    // the sliding silver domes of the roof
    const domeG = merge([cyl(7.3, 7.6, 1.6, 24, BH + 0.8), new THREE.SphereGeometry(7.3, 24, 10, 0, TAU, 0, Math.PI / 2).scale(1, 0.62, 1).translate(0, BH + 1.6, 0)]);
    const pos = [];
    for (let x = -135; x <= 135; x += 30) for (let z = -38; z >= -200; z -= 36) if (!(x > 10 && x < 60 && z > -40)) pos.push([x, z]);
    const domes = new THREE.InstancedMesh(domeG, new THREE.MeshStandardMaterial({ color: 0xc9cdd2, roughness: 0.3, metalness: 0.75, envMapIntensity: 1.1 }), pos.length);
    const fins = new THREE.InstancedMesh(merge([cyl(0, 0.18, 1.4, 8, BH + 6.5), new THREE.SphereGeometry(0.22, 8, 6).translate(0, BH + 5.9, 0)]), new THREE.MeshStandardMaterial({ color: 0xd9b25e, metalness: 1, roughness: 0.3 }), pos.length);
    pos.forEach((p, i) => { dmy.position.set(p[0], 0, p[1]); dmy.updateMatrix(); domes.setMatrixAt(i, dmy.matrix); fins.setMatrixAt(i, dmy.matrix); });
    domes.castShadow = true; scene.add(domes, fins);
  }
  /* --- the Green Dome over the Prophet's resting place ﷺ --- */
  const GD = new THREE.Vector3(32, 0, -22);
  {
    const greenT = tex(512, 256, (g, w, h) => {
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#2fae6c"); gr.addColorStop(1, "#13703f");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 32; i++) { const x = (i / 32) * w; g.fillStyle = "rgba(0,40,20,.35)"; g.fillRect(x, 0, 3, h); g.fillStyle = "rgba(160,255,200,.18)"; g.fillRect(x + 4, 0, 2, h); }
      g.fillStyle = "rgba(0,40,20,.25)"; for (let y = 0; y < h; y += 22) g.fillRect(0, y, w, 2);
    });
    const domeM = new THREE.MeshStandardMaterial({ map: greenT, emissiveMap: greenT, emissive: 0x7dffb0, emissiveIntensity: 0, roughness: 0.32, metalness: 0.35, envMapIntensity: 1.2 });
    lampMats.push([domeM, 0.75]);
    const drumT = tex(512, 128, (g, w, h) => {
      g.fillStyle = "#1a8550"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#0b3d24"; for (let i = 0; i < 16; i++) { const x = (i + 0.5) * (w / 16); g.beginPath(); g.moveTo(x - 7, h * 0.85); g.lineTo(x - 7, h * 0.4); g.quadraticCurveTo(x, h * 0.18, x + 7, h * 0.4); g.lineTo(x + 7, h * 0.85); g.fill(); }
      g.fillStyle = "#d9b25e"; g.fillRect(0, 0, w, 6); g.fillRect(0, h - 6, w, 6);
    });
    const prof = [];
    for (let i = 0; i <= 24; i++) { const t = i / 24; const rr = 8.6 * Math.sin((1 - t) * Math.PI * 0.5 + 0.0) * (1 - 0.08 * t); const y = 13.5 * Math.pow(t, 0.85); prof.push(new THREE.Vector2(Math.max(0.05, rr * (1 - Math.pow(t, 6) * 0.5)), y)); }
    const g = new THREE.Group(); g.position.copy(GD); g.scale.setScalar(1.18); g.position.y = -BH * 0.18; scene.add(g);
    const base = new THREE.Mesh(box(22, 4, 22, 0, BH + 2, 0), new THREE.MeshStandardMaterial({ color: 0xe2d7c2, roughness: 0.6 }));
    const drum = new THREE.Mesh(cyl(9, 9, 7, 32, BH + 7.5), new THREE.MeshStandardMaterial({ map: drumT, roughness: 0.45, metalness: 0.2 }));
    const dome = new THREE.Mesh(new THREE.LatheGeometry(prof, 48).translate(0, BH + 11, 0), domeM);
    const fin = new THREE.Mesh(merge([cyl(0.25, 0.3, 4.6, 8, BH + 26.6), new THREE.SphereGeometry(0.7, 12, 8).translate(0, BH + 25.4, 0), new THREE.SphereGeometry(0.5, 12, 8).translate(0, BH + 27.2, 0), new THREE.TorusGeometry(1.1, 0.2, 8, 20, Math.PI * 1.45).rotateZ(Math.PI * 0.77).translate(0, BH + 30, 0)]), new THREE.MeshStandardMaterial({ color: 0xe3be62, metalness: 1, roughness: 0.25, emissive: 0x4a3510, emissiveIntensity: 0.4 }));
    [base, drum, dome, fin].forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
    const gl = glow(gG, 52, 0); gl.position.y = BH + 16; g.add(gl); lampGlows.push([gl, 0.25]);
    const fg = glow(gY, 14, 0); fg.position.y = BH + 30; g.add(fg); lampGlows.push([fg, 0.8]);
  }
  /* --- minarets in the style of the mosque: square, octagonal, round, then a bronze crescent --- */
  {
    const panelT = tex(128, 512, (g, w, h) => { g.fillStyle = "#e9dfcb"; g.fillRect(0, 0, w, h); g.fillStyle = "#cbbd9c"; for (let y = 20; y < h; y += 96) { g.beginPath(); g.moveTo(24, y + 80); g.lineTo(24, y + 22); g.quadraticCurveTo(64, y - 6, 104, y + 22); g.lineTo(104, y + 80); g.fill(); } });
    const stone = merge([
      box(8, 32, 8, 0, 16, 0), box(9.4, 1.6, 9.4, 0, 32.4, 0),
      cyl(3.6, 4.0, 26, 8, 46.2), cyl(5.0, 4.0, 1.8, 16, 60.1),
      cyl(2.8, 3.1, 22, 16, 72), cyl(4.2, 3.2, 1.6, 16, 83.8),
      cyl(2.3, 2.3, 7, 8, 88.2), cyl(2.9, 2.6, 1, 16, 92.2)
    ]);
    const bronze = merge([new THREE.SphereGeometry(2.2, 16, 10).scale(1, 1.25, 1).translate(0, 95.2, 0), cyl(0.25, 0.35, 5, 8, 99.6), new THREE.SphereGeometry(0.6, 10, 8).translate(0, 101.3, 0), new THREE.TorusGeometry(1.4, 0.26, 8, 20, Math.PI * 1.45).rotateZ(Math.PI * 0.77).translate(0, 104, 0)]);
    const light = merge([cyl(5.05, 5.05, 1.2, 16, 61.3, true), cyl(4.25, 4.25, 1.1, 16, 84.9, true), cyl(2.35, 2.35, 5.4, 8, 88.4, true)]);
    const spots = [[-BW / 2 + 4, 0, 4], [BW / 2 - 4, 0, 4], [-64, 0, 3], [96, 0, 3], [-BW / 2 + 4, -BD + 4, 4], [BW / 2 - 4, -BD + 4, 4], [8, -8, 0.72]];
    const mS = new THREE.InstancedMesh(stone, new THREE.MeshStandardMaterial({ map: panelT, roughness: 0.55 }), spots.length);
    const mB = new THREE.InstancedMesh(bronze, new THREE.MeshStandardMaterial({ color: 0xd2a650, metalness: 1, roughness: 0.3, envMapIntensity: 1.3 }), spots.length);
    const lm = new THREE.MeshStandardMaterial({ color: 0xe9dfcb, emissive: 0xd8ffe6, emissiveIntensity: 0, roughness: 0.6 });
    lampMats.push([lm, 2.2]);
    const mL = new THREE.InstancedMesh(light, lm, spots.length);
    spots.forEach((p, i) => {
      const s = p[2] < 1 ? p[2] : 1;
      dmy.position.set(p[0], 0, p[1]); dmy.scale.set(s, s, s); dmy.updateMatrix();
      mS.setMatrixAt(i, dmy.matrix); mB.setMatrixAt(i, dmy.matrix); mL.setMatrixAt(i, dmy.matrix);
      const gl = glow(gG, 16 * s, 0); gl.position.set(p[0], 61 * s, p[1]); scene.add(gl); lampGlows.push([gl, 0.3]);
      const gw = glow(gW, 14 * s, 0); gw.position.set(p[0], 104 * s, p[1]); scene.add(gw); lampGlows.push([gw, 0.45]);
    });
    dmy.scale.set(1, 1, 1);
    mS.castShadow = true; scene.add(mS, mB, mL);
  }

  /* --- the umbrellas: open at dawn, folded at night --- */
  const UMB = [];
  for (let x = -147; x <= 147; x += 26.7) for (let z = 20; z <= 20 + 26 * (LOW ? 3 : 4); z += 26) UMB.push([x, z]);
  const NUm = UMB.length;
  const umbOpen = new Float32Array(NUm), umbFrom = new Float32Array(NUm), umbDelay = new Float32Array(NUm);
  let umbT = 99, umbTarget = 0;
  const canopyG = (() => {
    const g = new THREE.PlaneGeometry(2, 2, 16, 16); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getZ(i), rho = Math.max(Math.abs(u), Math.abs(v));
      const dip = rho > 0 ? 1.9 * rho * rho * (Math.abs(Math.abs(u) - Math.abs(v)) / rho) : 0;
      p.setXYZ(i, u * 12.7, 6.9 * Math.pow(rho, 1.35) - dip, v * 12.7);
    }
    g.computeVertexNormals();
    return g;
  })();
  const fabricT = tex(512, 512, (g, w, h) => {
    g.fillStyle = "#ece7dc"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(150,140,120,.6)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke();
    g.strokeStyle = "rgba(190,180,160,.35)"; g.lineWidth = 2;
    for (let k = 1; k < 6; k++) { const m = (k / 6) * w / 2; g.strokeRect(w / 2 - m, h / 2 - m, m * 2, m * 2); }
    g.strokeStyle = "#cbb68a"; g.lineWidth = 10; g.strokeRect(4, 4, w - 8, h - 8);
  });
  const inject = (sh) => {
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nattribute float aOpen;")
      .replace("#include <begin_vertex>", "float L_ = length(position); float rh_ = max(abs(position.x), abs(position.z)) / 12.7; vec3 fo_ = vec3(position.x / 12.7 * 0.8, rh_ * 13.5, position.z / 12.7 * 0.8); vec3 transformed = L_ > 0.001 ? normalize(mix(normalize(fo_), normalize(position), aOpen)) * mix(length(fo_), L_, aOpen) : position;");
  };
  const canopyM = new THREE.MeshStandardMaterial({ map: fabricT, roughness: 0.85, side: THREE.DoubleSide, emissive: 0xffd9a0, emissiveIntensity: 0 });
  canopyM.onBeforeCompile = inject;
  lampMats.push([canopyM, 0.28]);
  const canopies = new THREE.InstancedMesh(canopyG, canopyM, NUm);
  const aOpen = new THREE.InstancedBufferAttribute(umbOpen, 1); aOpen.setUsage(THREE.DynamicDrawUsage);
  canopies.geometry.setAttribute("aOpen", aOpen);
  const depthM = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depthM.onBeforeCompile = inject;
  canopies.customDepthMaterial = depthM;
  const masts = new THREE.InstancedMesh(merge([cyl(0.42, 0.55, 7.6, 12, 3.8), cyl(0.9, 1.1, 0.8, 12, 0.4), cyl(0.7, 0.45, 0.9, 12, 7.5)]), new THREE.MeshStandardMaterial({ color: 0xe8e2d4, roughness: 0.4, metalness: 0.2 }), NUm);
  const mastLm = new THREE.MeshBasicMaterial({ color: 0x000000 });
  const mastLamps = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, 10, 6), mastLm, NUm);
  UMB.forEach((p, i) => {
    dmy.position.set(p[0], 7.6, p[1]); dmy.rotation.set(0, 0, 0); dmy.updateMatrix(); canopies.setMatrixAt(i, dmy.matrix);
    dmy.position.set(p[0], 0, p[1]); dmy.updateMatrix(); masts.setMatrixAt(i, dmy.matrix);
    dmy.position.set(p[0], 6.2, p[1]); dmy.updateMatrix(); mastLamps.setMatrixAt(i, dmy.matrix);
    umbDelay[i] = (Math.abs(p[0]) / 147) * 1.6 + ((p[1] - 20) / 104) * 1.2 + rand() * 0.5;
  });
  canopies.castShadow = true; canopies.receiveShadow = true; masts.castShadow = true;
  canopies.frustumCulled = false;
  scene.add(canopies, masts, mastLamps);

  /* --- pilgrims crossing the courtyard --- */
  const NPp = POSTER ? 2600 : HIGH ? 2000 : TIER === "mid" ? 1300 : 600;
  const people = new THREE.InstancedMesh(personGeo(), new THREE.MeshStandardMaterial({ roughness: 0.8 }), NPp);
  people.instanceMatrix.setUsage(THREE.DynamicDrawUsage); people.frustumCulled = false;
  const pq = { x: new Float32Array(NPp), z: new Float32Array(NPp), vx: new Float32Array(NPp), vz: new Float32Array(NPp), s: new Float32Array(NPp), sy: new Float32Array(NPp), ph: new Float32Array(NPp) };
  {
    const col = new THREE.Color();
    for (let i = 0; i < NPp; i++) {
      pq.x[i] = (rand() - 0.5) * 360; pq.z[i] = 4 + Math.pow(rand(), 1.4) * 170;
      const sit = rand() < 0.18, a = rand() < 0.6 ? (rand() < 0.5 ? -Math.PI / 2 : Math.PI / 2) + (rand() - 0.5) * 0.6 : rand() * TAU, v = sit ? 0 : 0.6 + rand() * 0.8;
      pq.vx[i] = Math.cos(a) * v * 0.4; pq.vz[i] = Math.sin(a) * v;
      pq.s[i] = 0.85 + rand() * 0.25; pq.sy[i] = sit ? 0.58 : 1; pq.ph[i] = rand() * TAU;
      const c = rand();
      if (c < 0.55) col.setRGB(0.94, 0.93, 0.9); else if (c < 0.85) col.setRGB(0.05, 0.05, 0.06); else col.set(["#c9b89a", "#8aa4c4", "#6b8f71", "#d9c6a5", "#7a5f4a", "#b65a4a"][Math.floor(rand() * 6)]);
      people.setColorAt(i, col);
    }
    scene.add(people);
  }
  const PP = people.instanceMatrix.array;
  function placePeople(t, dt) {
    for (let i = 0; i < NPp; i++) {
      let x = pq.x[i] + pq.vx[i] * dt, z = pq.z[i] + pq.vz[i] * dt;
      if (z < 3) z = 178; else if (z > 180) z = 4;
      if (x < -185) x = 185; else if (x > 185) x = -185;
      pq.x[i] = x; pq.z[i] = z;
      const s = pq.s[i], o = i * 16, bob = pq.vz[i] ? Math.abs(Math.sin(t * 5 + pq.ph[i])) * 0.04 : 0;
      PP[o] = s; PP[o + 5] = s * pq.sy[i]; PP[o + 10] = s; PP[o + 15] = 1;
      PP[o + 12] = x; PP[o + 13] = bob; PP[o + 14] = z;
    }
    people.instanceMatrix.needsUpdate = true;
  }

  /* --- Madinah's pigeons: a flock on the marble, and one in the air --- */
  const NG = LOW ? 120 : 320, NF = LOW ? 24 : 60;
  const pigeonG = merge([new THREE.SphereGeometry(0.16, 8, 6).scale(1, 0.85, 1.6), new THREE.SphereGeometry(0.09, 8, 6).translate(0, 0.12, 0.2)]);
  const pigeons = new THREE.InstancedMesh(pigeonG, new THREE.MeshStandardMaterial({ color: 0x8c8f99, roughness: 0.7 }), NG);
  pigeons.instanceMatrix.setUsage(THREE.DynamicDrawUsage); pigeons.frustumCulled = false;
  const pg = { x: new Float32Array(NG), z: new Float32Array(NG), ph: new Float32Array(NG), a: new Float32Array(NG) };
  for (let i = 0; i < NG; i++) { const a = rand() * TAU, d = Math.sqrt(rand()) * 9; pg.x[i] = -28 + Math.cos(a) * d * 1.6; pg.z[i] = 58 + Math.sin(a) * d; pg.ph[i] = rand() * TAU; pg.a[i] = rand() * TAU; const c = new THREE.Color().setHSL(0.62, 0.05, 0.5 + rand() * 0.3); pigeons.setColorAt(i, c); }
  scene.add(pigeons);
  const birdG = (() => { const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0.3, -0.9, 0, -0.1, 0, 0, -0.3, 0, 0, 0.3, 0.9, 0, -0.1, 0, 0, -0.3], 3)); g.computeVertexNormals(); return g; })();
  const flock = new THREE.InstancedMesh(birdG, new THREE.MeshStandardMaterial({ color: 0x5c606a, side: THREE.DoubleSide, roughness: 0.8 }), NF);
  flock.instanceMatrix.setUsage(THREE.DynamicDrawUsage); flock.frustumCulled = false;
  const fl = { r: new Float32Array(NF), y: new Float32Array(NF), w: new Float32Array(NF), p: new Float32Array(NF), f: new Float32Array(NF) };
  for (let i = 0; i < NF; i++) { fl.r[i] = 40 + rand() * 60; fl.y[i] = 30 + rand() * 30; fl.w[i] = (0.18 + rand() * 0.12) * (rand() < 0.5 ? 1 : 1); fl.p[i] = rand() * TAU; fl.f[i] = 9 + rand() * 5; }
  scene.add(flock);
  const q = new THREE.Quaternion(), e3 = new THREE.Euler(), m4 = new THREE.Matrix4(), v3 = new THREE.Vector3(), sc3 = new THREE.Vector3();
  let flyK = 1;
  function placeBirds(t) {
    flyK = Math.max(0, 1 - cur.stars * 1.5);
    for (let i = 0; i < NG; i++) {
      const hop = Math.max(0, Math.sin(t * 3 + pg.ph[i] * 5)) * 0.08, peck = Math.sin(t * 7 + pg.ph[i]) > 0.7 ? 0.35 : 0;
      e3.set(peck, pg.a[i] + Math.sin(t * 0.3 + pg.ph[i]) * 0.6, 0); q.setFromEuler(e3);
      v3.set(pg.x[i], 0.14 + hop, pg.z[i]); sc3.set(1, 1, 1); m4.compose(v3, q, sc3); pigeons.setMatrixAt(i, m4);
    }
    pigeons.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < NF; i++) {
      const a = fl.p[i] + t * fl.w[i], cx = -20, cz = 40;
      const flap = 0.35 + Math.abs(Math.sin(t * fl.f[i] + fl.p[i])) * 0.9;
      e3.set(0, -a + Math.PI, Math.sin(t + i) * 0.25); q.setFromEuler(e3);
      v3.set(cx + Math.cos(a) * fl.r[i], fl.y[i] + Math.sin(t * 0.7 + i) * 2 + (1 - flyK) * 400, cz + Math.sin(a) * fl.r[i] * 0.6); sc3.set(0.55, flap * 0.55, 0.55); m4.compose(v3, q, sc3); flock.setMatrixAt(i, m4);
    }
    flock.instanceMatrix.needsUpdate = true;
  }

  /* --- city beyond: low hills and a few hotel towers --- */
  {
    const winT = (emit) => tex(128, 256, (g, w, h) => { g.fillStyle = emit ? "#000" : "#d9cfbc"; g.fillRect(0, 0, w, h); for (let y = 6; y < h; y += 12) for (let x = 4; x < w; x += 10) { const v = rand(); g.fillStyle = emit ? (v < 0.5 ? "rgba(255,210,150," + (0.3 + rand() * 0.7) + ")" : "#000") : "#8d8576"; g.fillRect(x, y, 6, 7); } }, { repeat: [2, 4] });
    const hm = new THREE.MeshStandardMaterial({ map: winT(false), emissiveMap: winT(true), emissive: 0xffcf8a, emissiveIntensity: 0, roughness: 0.7 });
    lampMats.push([hm, 0.45]);
    const N = LOW ? 14 : 30, towers = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), hm, N);
    for (let i = 0; i < N; i++) {
      const x = (rand() - 0.5) * 1100, z = -BD - 160 - rand() * 500;
      const w = 16 + rand() * 22, h = 16 + rand() * 34;
      dmy.position.set(x, 0, z); dmy.rotation.set(0, 0, 0); dmy.scale.set(w, h, w); dmy.updateMatrix(); towers.setMatrixAt(i, dmy.matrix);
    }
    dmy.scale.set(1, 1, 1);
    scene.add(towers);
    const hillT = tex(2048, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = "#7d6a58"; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w; x += 8) g.lineTo(x, h * (0.55 + 0.18 * Math.sin(x * 0.003) + 0.08 * Math.sin(x * 0.011 + 2))); g.lineTo(w, h); g.fill(); }, { repeat: [3, 1] });
    hillT.wrapT = THREE.ClampToEdgeWrapping;
    const hillM = new THREE.MeshBasicMaterial({ map: hillT, transparent: true, side: THREE.BackSide, depthWrite: false, color: 0xb7a48f });
    const hills = new THREE.Mesh(new THREE.CylinderGeometry(1700, 1700, 260, 96, 1, true).translate(0, 90, 0), hillM);
    hills.renderOrder = -8; scene.add(hills);
    nabHills = hillM;
  }
  var nabHills;

  /* --- times of day --- */
  const cur = {}, from = {}, to = {};
  const COLS = ["top", "mid", "bot", "sunCol", "light", "hemiS", "hemiG", "fog"], NUMS = ["sunI", "hemiI", "fogD", "lamps", "stars", "exp"];
  function snapshot(m) { const o = {}; COLS.forEach((k) => { o[k] = C(m[k]); }); NUMS.forEach((k) => { o[k] = m[k]; }); o.sun = new THREE.Vector3().fromArray(m.sun).normalize(); return o; }
  let mode = sec.getAttribute("data-t") || "dawn", mT = 1;
  Object.assign(cur, snapshot(MODES[mode])); Object.assign(to, snapshot(MODES[mode]));
  function setMode(m, instant) {
    if (!MODES[m]) return;
    mode = m;
    Object.assign(from, { ...cur, sun: cur.sun.clone() });
    COLS.forEach((k) => { from[k] = cur[k].clone(); });
    Object.assign(to, snapshot(MODES[m]));
    mT = instant ? 1 : 0;
    scene.environment = envFor(m);
    const open = MODES[m].open;
    if (open !== umbTarget) { umbTarget = open; for (let i = 0; i < NUm; i++) umbFrom[i] = umbOpen[i]; umbT = instant ? 99 : 0; }
    if (instant) { for (let i = 0; i < NUm; i++) umbOpen[i] = open; aOpen.needsUpdate = true; }
    kick();
  }
  function applyMode(dt) {
    if (mT < 1) {
      mT = Math.min(1, mT + dt / 2.2);
      const k = mT * mT * (3 - 2 * mT);
      COLS.forEach((c) => { cur[c].copy(from[c]).lerp(to[c], k); });
      NUMS.forEach((c) => { cur[c] = from[c] + (to[c] - from[c]) * k; });
      cur.sun.copy(from.sun).lerp(to.sun, k).normalize();
    } else { COLS.forEach((c) => cur[c].copy(to[c])); NUMS.forEach((c) => { cur[c] = to[c]; }); cur.sun.copy(to.sun); }
    S.u.top.value.copy(cur.top); S.u.mid.value.copy(cur.mid); S.u.bot.value.copy(cur.bot);
    S.u.sunDir.value.copy(cur.sun); S.u.sunCol.value.copy(cur.sunCol).multiplyScalar(cur.stars > 0.5 ? 0.15 : 1);
    sun.color.copy(cur.light); sun.intensity = cur.sunI;
    sun.position.copy(cur.sun).multiplyScalar(500).add(sun.target.position);
    hemi.color.copy(cur.hemiS); hemi.groundColor.copy(cur.hemiG); hemi.intensity = cur.hemiI;
    scene.fog.color.copy(cur.fog); scene.fog.density = cur.fogD;
    r.toneMappingExposure = cur.exp;
    starsM.material.opacity = cur.stars * 0.9;
    moonS.material.opacity = cur.stars;
    sunS.position.copy(cur.sun).multiplyScalar(3000); sunS.material.opacity = Math.max(0, 1 - cur.stars * 1.4) * (cur.sun.y < 0.3 ? 1 : 0.6);
    lampMats.forEach(([m, k]) => { m.emissiveIntensity = cur.lamps * k; });
    lampGlows.forEach(([s, k]) => { s.material.opacity = cur.lamps * k; });
    mastLm.color.setRGB(cur.lamps * 1.0, cur.lamps * 0.86, cur.lamps * 0.6);
    nabHills.color.copy(cur.hemiG).lerp(cur.fog, 0.5);
    // umbrellas
    if (umbT < 12) {
      umbT += dt;
      for (let i = 0; i < NUm; i++) {
        const k = Math.max(0, Math.min(1, (umbT - umbDelay[i]) / 3.2));
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        umbOpen[i] = umbFrom[i] + (umbTarget - umbFrom[i]) * e;
      }
      aOpen.needsUpdate = true;
      return true;
    }
    return mT < 1;
  }

  /* --- camera and composition --- */
  const st = { drag: 0 };
  drag(sec, st);
  let composer = null;
  const place = (w, h) => {
    const top = stageEl ? stageEl.offsetTop : h * 0.5, sh = stageEl ? stageEl.offsetHeight : h * 0.5;
    const stageFov = dv("nfov", h > w ? 23 : 30);
    const fov = (2 * Math.atan(Math.tan((stageFov / 2) * Math.PI / 180) * (h / Math.max(1, sh))) * 180) / Math.PI;
    return { x: 0.5, y: Math.min(0.95, (top + sh * 0.52) / h), fov: Math.min(fov, 100) };
  };
  const resize = () => fit(r, cam, canvas, composer, place);
  resize(); onResize(resize);
  if ("ResizeObserver" in window) new ResizeObserver(() => { canvas.__w = 0; resize(); kick(); }).observe(sec);
  if ((B.bloom || POSTER) && !REDUCED && innerWidth > 600) {
    bloom(r, scene, cam, canvas.clientWidth, canvas.clientHeight, 0.4, 0.5, 0.86).then((c) => { composer = c; canvas.__w = 0; resize(); kick(); }).catch(() => { composer = null; });
  }
  const look = new THREE.Vector3(GD.x - 10, dv("nly", 18), GD.z + 10);
  let tAcc = POSTER ? 20 : 0, first = true;
  function frameAt(dt) {
    tAcc += dt;
    applyMode(dt);
    placePeople(tAcc, dt);
    placeBirds(tAcc);
    const tall = canvas.clientHeight > canvas.clientWidth;
    const yaw = Math.sin(tAcc * 0.05) * 0.12 + st.drag * 0.5;
    const R = dv("nr", tall ? 250 : 225);
    cam.position.set(look.x + Math.sin(yaw) * R - 30, dv("ny", tall ? 30 : 27), look.z + Math.cos(yaw) * R);
    cam.lookAt(look);
    if (composer) composer.render(); else r.render(scene, cam);
    if (first) { first = false; sec.classList.add("is-3d"); window.UM3D.nabawi.ready = true; }
  }
  window.UM3D.nabawi = { ready: false, set: (m) => { setMode(m, true); frameAt(0); }, render: () => frameAt(0) };
  document.addEventListener("um:mtime", (e) => setMode(e.detail));
  const lp = loop(canvas, (dt) => frameAt(dt), easeOff(canvas, sec, resize, () => lp)), kick = lp.kick;
  setMode(mode, true);
  // the umbrellas open the first time the courtyard is seen, as they do at Fajr
  if (mode !== "night" && !POSTER && !REDUCED) {
    umbOpen.fill(0); aOpen.needsUpdate = true;
    new IntersectionObserver((e, o) => {
      if (!e[0].isIntersecting) return;
      o.disconnect();
      setTimeout(() => { if (MODES[mode].open) { umbTarget = 1; umbFrom.fill(0); umbT = 0; kick(); } }, 400);
    }, { threshold: 0.3 }).observe(stageEl || canvas);
  }
}

/* ---------------- start ---------------- */
const heroCv = document.getElementById("haram3d"), madCv = document.getElementById("nabawi3d");
if (TIER === "none") { [heroCv, madCv].forEach((c) => c && fail(c)); }
else {
  if (heroCv) { try { haram(heroCv); } catch (err) { console.warn(err); fail(heroCv); } }
  if (madCv) whenNear(madCv, () => nabawi(madCv));
}
