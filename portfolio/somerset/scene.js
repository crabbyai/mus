/* ============================================================
   SOMERSET TOWERS — the 3D
   ------------------------------------------------------------
   Three scenes, each started only when it is on screen and paused
   when it isn't:
     1. hero     — the twin towers on the seafront under a Gemini sky,
                   a zodiac halo turning round them, the moon on the sea
     2. explore  — the same towers with every level band you can tap
     3. plan     — the selected residence, walls and furniture in 3D
   All geometry is generated here; there are no model files.
   ============================================================ */
import * as THREE from "three";
import { budget, pixelRatioFor, onResize } from "../js/gfx-budget.js?v=4";

const S = window.Somerset || { zones: [], plans: [], kinds: {} };
const B = budget();
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LH = 0.5;            // one level, in scene units
const LEVELS = 46;
const BRIDGE = 31;
const GAP = 3.7;           // half the distance between tower centres
const SX = 2.25, SZ = 1.45; // tower footprint (an almond, wider than deep)
const TWIST = 0.55;        // radians of turn over the full height


/* ---------------- shared helpers ---------------- */
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
let rnd = 7;
function rand() { rnd = (rnd * 16807) % 2147483647; return (rnd - 1) / 2147483646; }

function windowsTexture() {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#0a0620"; g.fillRect(0, 0, w, h);
    const cols = 8, rows = 8, cw = w / cols, ch = h / rows;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = rand();
      g.fillStyle = k > .68 ? (k > .93 ? "#bfeeff" : "#ffd98f") : k > .4 ? "#2a1d58" : "#120a2e";
      g.globalAlpha = k > .68 ? .35 + rand() * .5 : 1;
      g.fillRect(c * cw + 2, r * ch + 5, cw - 4, ch - 8);
    }
    g.globalAlpha = 1;
    g.fillStyle = "#e9c27a"; for (let r = 0; r < rows; r++) g.fillRect(0, r * ch, w, 1.5);
  });
}
function glowSprite(color, size) {
  const t = canvasTex(128, 128, (g) => {
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, color); gr.addColorStop(.25, color.replace(/[\d.]+\)$/, ".35)")); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size);
  return s;
}
function glyphSprite(path, size) {
  const t = canvasTex(128, 128, (g) => {
    g.shadowColor = "#ffd98f"; g.shadowBlur = 14; g.strokeStyle = "#ffe9b8"; g.lineWidth = 2.2; g.lineCap = g.lineJoin = "round";
    g.translate(28, 28); g.scale(3, 3);
    if (path && window.Path2D) g.stroke(new Path2D(path));
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}

/* An almond-shaped, gently twisting, tapering tower body. */
function towerBody(levels, twist) {
  const H = levels * LH;
  const g = new THREE.CylinderGeometry(0.84, 1, H, 48, levels, true);
  g.translate(0, H / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = twist * y / H;
    let x = p.getX(i) * SX, z = p.getZ(i) * SZ;
    // pinch the ends a little so it reads as an almond, not an ellipse
    z *= 1 - 0.18 * Math.pow(Math.abs(x) / SX, 3);
    p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a));
  }
  g.computeVertexNormals();
  return g;
}
function shapeAt(y, H, twist, grow) {
  const s = new THREE.Shape(), a = twist * y / H, k = (1 - 0.16 * y / H) * (grow || 1);
  for (let i = 0; i <= 48; i++) {
    const t = i / 48 * Math.PI * 2;
    let x = Math.cos(t) * SX * k, z = Math.sin(t) * SZ * k;
    z *= 1 - 0.18 * Math.pow(Math.abs(x) / (SX * k), 3);
    const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a);
    i ? s.lineTo(X, -Z) : s.moveTo(X, -Z);
  }
  return s;
}

const rimMat = (color, power) => new THREE.ShaderMaterial({
  uniforms: { c: { value: new THREE.Color(color) }, p: { value: power || 2.2 } },
  vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
  fragmentShader: "uniform vec3 c; uniform float p; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(vN,vV)), p); gl_FragColor = vec4(c*f*1.6, f); }",
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide
});

/* The pair of towers, podium, bridge and crowns. */
function buildTowers(opt) {
  opt = opt || {};
  const root = new THREE.Group();
  const H = LEVELS * LH;
  const win = windowsTexture();
  win.wrapS = win.wrapT = THREE.RepeatWrapping; win.repeat.set(5, LEVELS / 8);
  const glass = new THREE.MeshStandardMaterial({ color: 0x2a1d5c, metalness: .35, roughness: .22, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: opt.lit || 1.15 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xe9c27a, metalness: .9, roughness: .3, emissive: 0x8a5a14, emissiveIntensity: .6 });
  const slabG = new THREE.ExtrudeGeometry(shapeAt(0, H, 0, 1.06), { depth: 0.05, bevelEnabled: false, curveSegments: 4 });
  slabG.rotateX(-Math.PI / 2);
  const towers = [];
  [-1, 1].forEach((side, ti) => {
    const t = new THREE.Group();
    t.position.x = side * GAP;
    t.rotation.y = side * 0.32; // turned toward the sea and away from each other
    const twist = TWIST * side;
    const body = new THREE.Mesh(towerBody(LEVELS, twist), glass);
    t.add(body);
    if (opt.rim !== false) { const rim = new THREE.Mesh(body.geometry, rimMat(ti ? 0x7ff3ff : 0xc25cff, 2.6)); rim.scale.set(1.015, 1, 1.015); t.add(rim); }
    // balcony slabs every other level, twisting with the tower
    const n = Math.floor(LEVELS / 2);
    const slabs = new THREE.InstancedMesh(slabG, gold, n);
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const y = (i * 2 + 1) * LH, k = 1 - 0.16 * y / H;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), -twist * y / H);
      sc.set(k, 1, k); ps.set(0, y, 0);
      slabs.setMatrixAt(i, m.compose(ps, q, sc));
    }
    t.add(slabs);
    // the Celestial Crown: a glass lantern, a gold halo and a spire
    const top = H, k = 0.84;
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(SX * k * .62, SX * k * .8, 1.6, 40, 1), new THREE.MeshStandardMaterial({ color: 0xffe3a3, emissive: 0xffc46b, emissiveIntensity: 1.4, transparent: true, opacity: .85 }));
    lantern.scale.z = SZ / SX; lantern.position.y = top + .8; lantern.rotation.y = -twist; t.add(lantern);
    const halo = new THREE.Mesh(new THREE.TorusGeometry(SX * k * 1.02, .06, 8, 64), gold);
    halo.rotation.x = Math.PI / 2; halo.scale.y = SZ / SX * 1.05; halo.position.y = top + .05; t.add(halo);
    const halo2 = halo.clone(); halo2.position.y = top + 1.7; halo2.scale.multiplyScalar(.78); t.add(halo2);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xdfe7ff, metalness: .8, roughness: .25, emissive: 0x3a4a9a, emissiveIntensity: .5 }));
    dome.position.set(side * -.5, top + 1.6, 0); t.add(dome);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(.12, ti ? 4.2 : 3.4, 8), gold);
    spire.position.y = top + 1.6 + (ti ? 2.1 : 1.7); t.add(spire);
    const beacon = glowSprite("rgba(255,233,170,1)", 2.2); beacon.position.y = top + 1.6 + (ti ? 4.3 : 3.5); t.add(beacon);
    t.userData = { body, beacon };
    root.add(t); towers.push(t);
  });
  // Orion Sky Bridge
  const by = BRIDGE * LH;
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 - 2.6, LH * 1.6, 1.5), new THREE.MeshStandardMaterial({ color: 0x9ff6ff, emissive: 0x3fd8ff, emissiveIntensity: 1.1, metalness: .3, roughness: .1, transparent: true, opacity: .9 }));
  bridge.position.set(0, by, 0); root.add(bridge);
  const bridgeRim = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 - 2.4, .08, 1.7), gold); bridgeRim.position.y = by - LH * .85; root.add(bridgeRim);
  const bridgeTop = bridgeRim.clone(); bridgeTop.position.y = by + LH * .85; root.add(bridgeTop);
  // podium with the Aquarius Deck on its roof
  const podH = 4 * LH;
  const pod = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 + 7, podH, 8), new THREE.MeshStandardMaterial({ color: 0x1c1440, metalness: .2, roughness: .6, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: .5 }));
  pod.position.set(0, podH / 2, 1.2); root.add(pod);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 + 7.2, .08, 8.2), gold); deck.position.set(0, podH, 1.2); root.add(deck);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.6), new THREE.MeshStandardMaterial({ color: 0x38f0ff, emissive: 0x18c8ff, emissiveIntensity: 1.2, roughness: .1 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, podH + .06, 4.3); root.add(pool);
  [-1, 1].forEach((s) => {
    const court = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.6), new THREE.MeshStandardMaterial({ color: 0x2f9a6a, emissive: 0x0d4a30, emissiveIntensity: .6 }));
    court.rotation.x = -Math.PI / 2; court.position.set(s * 7.4, podH + .06, 3.4); root.add(court);
  });
  const treeG = new THREE.ConeGeometry(.28, .9, 6), treeM = new THREE.MeshStandardMaterial({ color: 0x1f6b4a, emissive: 0x0b3322, emissiveIntensity: .7 });
  const trees = new THREE.InstancedMesh(treeG, treeM, 18), tm = new THREE.Matrix4();
  for (let i = 0; i < 18; i++) { tm.makeTranslation(-8.4 + i, podH + .45, 5 + (i % 2) * .4); trees.setMatrixAt(i, tm); }
  root.add(trees);
  root.userData = { towers, bridge, glass, H };
  return root;
}

function makeRenderer(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: B.tier !== "low", alpha: !!alpha, powerPreference: "high-performance" });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  return r;
}
/* Runs a scene only while its canvas is on screen and the tab is visible. */
function loop(canvas, frame) {
  let on = false, raf = 0, last = performance.now();
  const tick = (t) => { raf = 0; if (!on || document.hidden) return; const dt = Math.min(.05, (t - last) / 1000); last = t; frame(dt, t / 1000); raf = requestAnimationFrame(tick); };
  const go = () => { if (on && !raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { on = e[0].isIntersecting; go(); }, { rootMargin: "80px" }).observe(canvas);
  document.addEventListener("visibilitychange", go);
  return { kick: go };
}
/* Drag to orbit, with a little inertia. */
function drag(el, state) {
  let down = false, px = 0, py = 0;
  el.addEventListener("pointerdown", (e) => { down = true; px = e.clientX; py = e.clientY; state.moved = 0; if (e.pointerType === "mouse") el.setPointerCapture(e.pointerId); });
  addEventListener("pointermove", (e) => {
    if (!down) return;
    const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY;
    state.moved += Math.abs(dx) + Math.abs(dy);
    state.vy = dx * .005; state.yaw += dx * .005;
    if (state.pitch !== undefined) state.pitch = Math.max(state.pmin, Math.min(state.pmax, state.pitch + dy * .003));
  }, { passive: true });
  addEventListener("pointerup", () => { down = false; });
  addEventListener("pointercancel", () => { down = false; });
}
function fit(renderer, camera, canvas, composer, share) {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const pr = pixelRatioFor(w, h, share);
  if (canvas.__w === w && canvas.__h === h && canvas.__pr === pr) return;
  canvas.__w = w; canvas.__h = h; canvas.__pr = pr;
  renderer.setPixelRatio(pr); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (composer) { composer.setPixelRatio(pr); composer.setSize(w, h); }
}

function start() {
  hero();
  explore();
  plan();
}

/* =========================================================
   1. HERO
   ========================================================= */
function hero() {
  const canvas = document.getElementById("heroGL");
  if (!canvas) return;
  const renderer = makeRenderer(canvas);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x07041a);
  scene.fog = new THREE.FogExp2(0x0c0628, 0.006);
  const camera = new THREE.PerspectiveCamera(42, 1, .1, 900);

  // sky dome: violet at the top, deep blue at the horizon, a glow behind the towers
  const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { t: { value: 0 } },
    vertexShader: "varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying vec3 p; uniform float t; void main(){ float h = clamp(p.y,0.,1.); vec3 top = vec3(.05,.02,.16); vec3 mid = vec3(.20,.07,.42); vec3 hor = vec3(.42,.14,.48);" +
      "vec3 c = mix(hor, mid, smoothstep(0.,.18,h)); c = mix(c, top, smoothstep(.15,.7,h));" +
      "float g = exp(-pow(length(vec2(p.x*1.4, (p.y-.08)*2.6)),2.)*3.); c += vec3(.55,.3,.75)*g*.35;" +
      "float n = sin(p.x*9.+t*.05)*sin(p.y*14.-t*.04)*sin(p.z*7.); c += vec3(.25,.1,.4)*smoothstep(.55,1.,n)*.18*(1.-h);" +
      "if(p.y<0.) c = vec3(.03,.02,.09); gl_FragColor = vec4(c,1.); }"
  }));
  scene.add(sky);

  // stars that twinkle
  const N = B.tier === "low" ? 1400 : 3200;
  const sp = new Float32Array(N * 3), ss = new Float32Array(N), sph = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const th = rand() * Math.PI * 2, ph = Math.acos(1 - rand() * .95), r = 330;
    sp[i * 3] = r * Math.sin(ph) * Math.cos(th); sp[i * 3 + 1] = r * Math.cos(ph) - 10; sp[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    ss[i] = rand() < .04 ? 3 + rand() * 3 : .8 + rand() * 1.6; sph[i] = rand() * 6.28;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(sp, 3)); sg.setAttribute("size", new THREE.BufferAttribute(ss, 1)); sg.setAttribute("ph", new THREE.BufferAttribute(sph, 1));
  const starMat = new THREE.ShaderMaterial({
    uniforms: { t: { value: 0 }, pr: { value: 1 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: "attribute float size; attribute float ph; uniform float t; uniform float pr; varying float a; void main(){ a = .55+.45*sin(t*1.6+ph*3.); vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = size*pr*(.7+.5*a); gl_Position = projectionMatrix*mv; }",
    fragmentShader: "varying float a; void main(){ float d = length(gl_PointCoord-.5); float k = smoothstep(.5,0.,d); gl_FragColor = vec4(vec3(1.,.95,.85)*k*a, k*a); }"
  });
  scene.add(new THREE.Points(sg, starMat));

  // the Gemini constellation, high over the towers
  const G = [[0, 10], [3, 9.4], [-.2, 7.2], [3.3, 6.8], [-.9, 4.2], [3.7, 3.8], [-1.8, 1], [4.6, .6], [-3, 4.4], [1.5, 7], [6.2, 4.3], [-2.4, -.6], [5.6, -.8]];
  const GL = [[0, 2], [2, 4], [4, 6], [6, 11], [1, 3], [3, 5], [5, 7], [7, 12], [2, 9], [9, 3], [4, 8], [5, 10]];
  const cg = new THREE.Group();
  const lp = [];
  GL.forEach(([a, b]) => { lp.push(G[a][0], G[a][1], 0, G[b][0], G[b][1], 0); });
  const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(lp, 3));
  cg.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: .45, fog: false })));
  G.forEach((p, i) => { const s = glowSprite(i < 2 ? "rgba(255,236,190,1)" : "rgba(190,225,255,1)", i < 2 ? 3.6 : 1.7); s.material.fog = false; s.position.set(p[0], p[1], 0); cg.add(s); });
  cg.position.set(10, 32, -120); cg.scale.setScalar(3.4); cg.rotation.z = -.18;
  scene.add(cg);

  // crescent moon
  const moonT = canvasTex(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 40, 128, 128, 128); gr.addColorStop(0, "rgba(255,230,180,.35)"); gr.addColorStop(1, "rgba(255,230,180,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#fff1cc"; g.beginPath(); g.arc(128, 128, 46, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = "destination-out"; g.beginPath(); g.arc(150, 116, 42, 0, Math.PI * 2); g.fill();
  });
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonT, transparent: true, depthWrite: false, fog: false }));
  moon.scale.setScalar(26); moon.position.set(62, 52, -170); scene.add(moon);

  // the towers, and their reflection in the sea
  const towers = buildTowers();
  scene.add(towers);
  const mirror = buildTowers({ rim: false, lit: .9 }); mirror.scale.y = -1; scene.add(mirror);

  // the zodiac halo: three armillary rings and the twelve signs
  const halo = new THREE.Group();
  const ringM = new THREE.MeshBasicMaterial({ color: 0xffd98f, transparent: true, opacity: .75, fog: false });
  const r1 = new THREE.Mesh(new THREE.TorusGeometry(10.5, .045, 6, 160), ringM); r1.rotation.x = Math.PI / 2; halo.add(r1);
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(11.6, .025, 6, 160), new THREE.MeshBasicMaterial({ color: 0x7ff3ff, transparent: true, opacity: .45 })); r2.rotation.x = Math.PI / 2; halo.add(r2);
  const ticks = new THREE.Group();
  for (let i = 0; i < 72; i++) {
    const a = i / 72 * Math.PI * 2, L = i % 6 ? .25 : .7;
    const tk = new THREE.Mesh(new THREE.BoxGeometry(.03, .03, L), ringM); tk.position.set(Math.cos(a) * 11, 0, Math.sin(a) * 11); tk.rotation.y = Math.atan2(Math.cos(a), Math.sin(a)); ticks.add(tk);
  }
  halo.add(ticks);
  const signs = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
  const glyphs = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, g = glyphSprite((S.glyphs || {})[signs[i]], 1.5);
    g.position.set(Math.cos(a) * 12.6, 0, Math.sin(a) * 12.6); halo.add(g); glyphs.push(g);
  }
  halo.position.y = 19.5; halo.rotation.z = .12; halo.rotation.x = .1;
  scene.add(halo);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(14.5, .02, 6, 200), new THREE.MeshBasicMaterial({ color: 0xc25cff, transparent: true, opacity: .4 }));
  orbit.position.y = 14; orbit.rotation.set(Math.PI / 2 - .5, .3, 0); scene.add(orbit);
  const comet = glowSprite("rgba(200,150,255,1)", 2); scene.add(comet);

  // stardust rising round the towers
  const DN = 260, dp = new Float32Array(DN * 3);
  for (let i = 0; i < DN; i++) { dp[i * 3] = (rand() - .5) * 26; dp[i * 3 + 1] = rand() * 30; dp[i * 3 + 2] = (rand() - .5) * 14; }
  const dg = new THREE.BufferGeometry(); dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xffe3a3, size: .09, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(dust);

  // the city behind: low blocks with lit windows
  const CN = B.tier === "low" ? 160 : 340;
  const city = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x120c2c, emissive: 0xffffff, emissiveMap: windowsTexture(), emissiveIntensity: .35 }), CN);
  const cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), cs = new THREE.Vector3(), cp = new THREE.Vector3();
  for (let i = 0; i < CN; i++) {
    const x = (rand() - .5) * 260, z = -40 - rand() * 110, h = .8 + Math.pow(rand(), 3) * (Math.abs(x) > 40 ? 9 : 4);
    cs.set(1.4 + rand() * 2.6, h, 1.4 + rand() * 2.6); cp.set(x, h / 2, z);
    city.setMatrixAt(i, cm.compose(cp, cq, cs));
  }
  scene.add(city);

  // the sea: moon path, tower light streaks and slow swell
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(600, 400, 1, 1), new THREE.ShaderMaterial({
    transparent: true, fog: false,
    uniforms: { t: { value: 0 }, moon: { value: new THREE.Vector2(62, -170) } },
    vertexShader: "varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }",
    fragmentShader: "varying vec3 w; uniform float t; uniform vec2 moon;" +
      "float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }" +
      "float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }" +
      "void main(){ vec2 p = w.xz; float d = length(p - vec2(0., 40.));" +
      "float wv = n(p*vec2(.35,1.4)+vec2(t*.15, t*.5)) * n(p*vec2(.9,3.)-vec2(t*.3,t*.2));" +
      "vec3 c = mix(vec3(.10,.05,.24), vec3(.03,.02,.10), smoothstep(-160., 60., p.y));" +
      // moonlight path from the moon to the viewer
      "float mx = mix(moon.x, 0., clamp((p.y - moon.y)/(40.-moon.y), 0., 1.)); float mp = exp(-pow((p.x-mx)/(4.+ (p.y-moon.y)*.035),2.));" +
      "c += vec3(1.,.86,.6)*mp*smoothstep(.35,.9,wv)*1.6 + vec3(.5,.4,.6)*mp*.12;" +
      // gold and cyan light from each tower
      "float tl = exp(-pow((p.x+3.7)/1.6,2.)) + exp(-pow((p.x-3.7)/1.6,2.)); float near = smoothstep(-30., 6., p.y)*smoothstep(30.,4.,p.y);" +
      "c += vec3(1.,.75,.4)*tl*near*smoothstep(.25,.85,wv)*1.1;" +
      "c += vec3(.5,.2,.8)*smoothstep(.8,1.,wv)*.15;" +
      "float a = mix(.74, .93, smoothstep(0., 25., abs(p.x)));" +
      "gl_FragColor = vec4(c, a); }"
  }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, 40); sea.renderOrder = 2;
  scene.add(sea);

  // light
  scene.add(new THREE.HemisphereLight(0x8a6cff, 0x10082a, 1.1));
  const key = new THREE.DirectionalLight(0xffe0b0, 1.6); key.position.set(-30, 40, 30); scene.add(key);
  const fill = new THREE.PointLight(0x7ff3ff, 30, 40); fill.position.set(0, 16, 6); scene.add(fill);

  let composer = null;
  const wantBloom = B.bloom && !REDUCED && innerWidth > 700;
  if (wantBloom) {
    Promise.all([
      import("../js/vendor/three/postprocessing/EffectComposer.js"),
      import("../js/vendor/three/postprocessing/RenderPass.js"),
      import("../js/vendor/three/postprocessing/UnrealBloomPass.js"),
      import("../js/vendor/three/postprocessing/OutputPass.js")
    ]).then(([EC, RP, UB, OP]) => {
      const c = new EC.EffectComposer(renderer);
      c.addPass(new RP.RenderPass(scene, camera));
      c.addPass(new UB.UnrealBloomPass(new THREE.Vector2(canvas.clientWidth, canvas.clientHeight), .85, .55, .55));
      c.addPass(new OP.OutputPass());
      composer = c; canvas.__w = 0; resize();
    }).catch(() => { composer = null; });
  }

  const st = { yaw: -.25, vy: 0, moved: 0 };
  drag(canvas, st);
  let mx = 0, my = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });

  function resize() { fit(renderer, camera, canvas, composer, 1); starMat.uniforms.pr.value = renderer.getPixelRatio(); }
  resize(); onResize(resize);

  const heroEl = canvas.closest(".hero");
  let first = true;
  loop(canvas, (dt, t) => {
    if (!REDUCED) { st.yaw += st.vy; st.vy *= .94; if (Math.abs(st.vy) < .0005) st.yaw += dt * .05; }
    const sc = Math.min(1, scrollY / innerHeight);
    // On a phone the words sit over the lower half, so the towers go up top.
    const narrow = camera.aspect < .9;
    const R = narrow ? 62 + (0.9 - camera.aspect) * 30 : 40;
    const cx = Math.sin(st.yaw) * R, cz = Math.cos(st.yaw) * R;
    camera.position.set(cx + mx * 3, (narrow ? 5 : 7) + sc * 8 - my * 2, cz + 6);
    camera.lookAt(narrow ? 0 : -3.5, (narrow ? 2.5 : 13) + sc * 4, 0);
    halo.rotation.y = t * .06; glyphs.forEach((g) => { g.material.opacity = .65 + .35 * Math.sin(t * 1.4 + g.position.x); });
    orbit.rotation.z = t * .03;
    const ca = t * .35; comet.position.set(Math.cos(ca) * 14.5, 14 + Math.sin(ca) * 6.5, Math.sin(ca) * 13.5 * Math.cos(.5));
    const pa = dust.geometry.attributes.position;
    if (!REDUCED) { for (let i = 0; i < DN; i++) { let y = pa.getY(i) + dt * .5; if (y > 30) y = 0; pa.setY(i, y); } pa.needsUpdate = true; }
    starMat.uniforms.t.value = t; sea.material.uniforms.t.value = t; sky.material.uniforms.t.value = t;
    towers.userData.towers.forEach((tw, i) => { tw.userData.beacon.material.opacity = .6 + .4 * Math.sin(t * 2 + i * 2); });
    if (composer) composer.render(); else renderer.render(scene, camera);
    if (first) { first = false; heroEl.classList.add("is-gl"); }
  });
}

/* =========================================================
   2. EXPLORE — tap a level band
   ========================================================= */
function explore() {
  const canvas = document.getElementById("exploreGL");
  if (!canvas) return;
  let built = false;
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !built) { built = true; o.disconnect(); build(); } }, { rootMargin: "300px" }).observe(canvas);

  function build() {
    const renderer = makeRenderer(canvas, true);
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, .1, 400);
    const towers = buildTowers({ lit: .9 });
    scene.add(towers);
    scene.add(new THREE.HemisphereLight(0xb8a2ff, 0x140a33, 1.4));
    const key = new THREE.DirectionalLight(0xfff0d0, 1.8); key.position.set(-20, 30, 25); scene.add(key);
    // ground disc with a compass of zodiac ticks
    const ground = new THREE.Mesh(new THREE.CircleGeometry(18, 64), new THREE.MeshBasicMaterial({ color: 0x1a0f40, transparent: true, opacity: .8 }));
    ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const gring = new THREE.Mesh(new THREE.RingGeometry(17.6, 18, 96), new THREE.MeshBasicMaterial({ color: 0xe9c27a, side: THREE.DoubleSide })); gring.rotation.x = -Math.PI / 2; gring.position.y = .01; scene.add(gring);
    const seaHalf = new THREE.Mesh(new THREE.RingGeometry(0, 17.6, 64, 1, -Math.PI * .1, -Math.PI * .8), new THREE.MeshBasicMaterial({ color: 0x1b5ea8, transparent: true, opacity: .55, side: THREE.DoubleSide }));
    seaHalf.rotation.x = -Math.PI / 2; seaHalf.position.y = .02; scene.add(seaHalf);

    // the level bands
    const bands = [];
    const H = LEVELS * LH;
    S.zones.forEach((z) => {
      const y0 = z.from * LH, y1 = (z.to + 1) * LH, col = new THREE.Color(z.color);
      const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide });
      const parts = [];
      if (z.id === "orion") {
        const b = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 - 2.2, LH * 2.2, 2), mat); b.position.y = BRIDGE * LH; scene.add(b); parts.push(b);
      } else if (z.id === "podium" || z.id === "aquarius") {
        const b = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 + 7.6, y1 - y0 + .1, 8.6), mat); b.position.set(0, (y0 + y1) / 2, 1.2); scene.add(b); parts.push(b);
      } else {
        towers.userData.towers.forEach((tw, ti) => {
          const g = new THREE.CylinderGeometry(1.08, 1.1, y1 - y0, 40, 1, true);
          g.scale(SX, 1, SZ); const b = new THREE.Mesh(g, mat);
          b.position.set(tw.position.x, (y0 + y1) / 2, 0); b.rotation.y = tw.rotation.y - (ti ? 1 : -1) * TWIST * ((y0 + y1) / 2) / H; b.scale.setScalar(1 - .16 * ((y0 + y1) / 2) / H); b.scale.y = 1;
          scene.add(b); parts.push(b);
        });
      }
      parts.forEach((p) => { p.userData.zone = z.id; });
      bands.push({ id: z.id, mat, parts, y: (y0 + y1) / 2 });
    });
    const pickables = bands.flatMap((b) => b.parts);

    const st = { yaw: .5, vy: 0, pitch: .12, pmin: -.1, pmax: .55, moved: 0 };
    drag(canvas, st);
    let target = 15, cur = 15, dist = 44, curDist = 44, sel = "orion";
    function choose(id) {
      sel = id;
      const b = bands.find((x) => x.id === id); if (!b) return;
      target = b.y; dist = id === "podium" || id === "aquarius" ? 34 : id === "crown" ? 30 : 38;
    }
    document.addEventListener("somerset:zone", (e) => { choose(e.detail); kick(); });
    choose("orion");

    const ray = new THREE.Raycaster(), v = new THREE.Vector2();
    canvas.addEventListener("click", (e) => {
      if (st.moved > 8) return;
      const r = canvas.getBoundingClientRect();
      v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v, camera);
      const hit = ray.intersectObjects(pickables, false)[0];
      if (hit) { choose(hit.object.userData.zone); document.dispatchEvent(new CustomEvent("somerset:pick", { detail: hit.object.userData.zone })); }
    });
    let hover = null;
    canvas.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v, camera);
      const hit = ray.intersectObjects(pickables, false)[0];
      hover = hit ? hit.object.userData.zone : null;
    });
    canvas.addEventListener("pointerleave", () => { hover = null; });

    const resize = () => fit(renderer, camera, canvas, null, .6);
    resize(); onResize(resize);
    const load = document.getElementById("exploreLoad"); if (load) load.remove();

    const { kick } = loop(canvas, (dt, t) => {
      if (!REDUCED) { st.yaw += st.vy; st.vy *= .93; if (Math.abs(st.vy) < .0005) st.yaw += dt * .08; }
      cur += (target - cur) * Math.min(1, dt * 3); curDist += (dist - curDist) * Math.min(1, dt * 3);
      const d = curDist * (camera.aspect < 1 ? 1.35 : 1);
      camera.position.set(Math.sin(st.yaw) * d * Math.cos(st.pitch), cur + 4 + Math.sin(st.pitch) * d, Math.cos(st.yaw) * d * Math.cos(st.pitch));
      camera.lookAt(0, cur, 0);
      bands.forEach((b) => { const on = b.id === sel, hv = b.id === hover; const to = on ? .42 + .1 * Math.sin(t * 3) : hv ? .26 : .08; b.mat.opacity += (to - b.mat.opacity) * Math.min(1, dt * 6); });
      renderer.render(scene, camera);
    });
  }
}

/* =========================================================
   3. PLAN — the selected residence in 3D
   ========================================================= */
function plan() {
  const canvas = document.getElementById("planGL");
  if (!canvas) return;
  let ctx = null;
  document.addEventListener("somerset:view", (e) => { if (e.detail === "3d") { if (!ctx) ctx = build(); ctx.show(S.current && S.current()); } });
  document.addEventListener("somerset:plan", () => { if (ctx && !canvas.hidden) ctx.show(S.current()); });
  document.addEventListener("somerset:room", (e) => { if (ctx) ctx.highlight(e.detail); });

  function build() {
    const renderer = makeRenderer(canvas, true);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = B.tier !== "low"; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, .1, 600);
    scene.add(new THREE.HemisphereLight(0xd8ccff, 0x1a0f40, 1.5));
    const sun = new THREE.DirectionalLight(0xfff0d8, 2.2); sun.position.set(-20, 40, -30); sun.castShadow = renderer.shadowMap.enabled;
    sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 120 });
    scene.add(sun);
    const unit = new THREE.Group(); scene.add(unit);
    // a soft glow under the home, and the sea beyond the balcony
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(256, 256, (g) => {
      const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128); gr.addColorStop(0, "rgba(140,100,255,.55)"); gr.addColorStop(.6, "rgba(90,50,200,.18)"); gr.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    }) }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = -.05; scene.add(disc);
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(64, 256, (g) => {
      const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "rgba(127,243,255,.55)"); gr.addColorStop(1, "rgba(60,120,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      g.strokeStyle = "rgba(255,255,255,.35)"; for (let y = 20; y < 256; y += 26) { g.beginPath(); for (let x = 0; x <= 64; x += 4) g.lineTo(x, y + Math.sin(x / 6 + y) * 2); g.stroke(); }
    }) }));
    sea.rotation.x = -Math.PI / 2; sea.position.y = -.1; scene.add(sea);

    const st = { yaw: -.35, vy: 0, pitch: .9, pmin: .35, pmax: 1.35, moved: 0 };
    drag(canvas, st);
    let floors = [], size = 40;
    const wallM = new THREE.MeshStandardMaterial({ color: 0xf4efff, roughness: .7 });
    const extM = new THREE.MeshStandardMaterial({ color: 0xe9c27a, roughness: .4, metalness: .6 });
    const glassM = new THREE.MeshStandardMaterial({ color: 0x9ff6ff, transparent: true, opacity: .35, roughness: .05 });
    const furnM = new THREE.MeshStandardMaterial({ color: 0x3b2a6e, roughness: .8 });
    const softM = new THREE.MeshStandardMaterial({ color: 0xd9cfff, roughness: .9 });

    function box(w, h, d, m, x, y, z) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; unit.add(b); return b;
    }
    function show(p) {
      if (!p) return;
      unit.clear(); floors = [];
      const ox = -p.w / 2, oz = -p.h / 2, WH = 3.2, T = .35;
      size = Math.max(p.w, p.h);
      disc.scale.set(size * 2.4, size * 2.4, 1);
      sea.scale.set(p.w * 1.6, size * .9, 1); sea.position.z = oz - size * .45;
      p.rooms.forEach((r, i) => {
        const [name, kind, x, y, w, h] = r;
        const col = new THREE.Color(S.kinds[kind][0]);
        const f = box(w - .1, .3, h - .1, new THREE.MeshStandardMaterial({ color: col, roughness: .6, emissive: col, emissiveIntensity: .12 }), ox + x + w / 2, .15, oz + y + h / 2);
        f.userData.i = i; floors.push(f);
        const cx = ox + x + w / 2, cz = oz + y + h / 2;
        if (kind === "out") return;
        // inner walls on every edge (shared edges overlap harmlessly)
        box(w, WH, .18, wallM, cx, WH / 2, oz + y);
        box(w, WH, .18, wallM, cx, WH / 2, oz + y + h);
        box(.18, WH, h, wallM, ox + x, WH / 2, cz);
        box(.18, WH, h, wallM, ox + x + w, WH / 2, cz);
        // a hint of furniture
        if (kind === "bed") { const bw = Math.min(5.5, w - 2), bl = Math.min(6.6, h - 2.5); box(bw, .9, bl, softM, cx, .75, cz + .6); box(bw, 1.6, .35, furnM, cx, 1.1, cz + .6 + bl / 2); }
        if (kind === "live" && w > 9) { box(Math.min(8, w - 3), 1, 2.8, furnM, cx, .8, cz + h / 2 - 2.4); box(3.6, .5, 2.2, softM, cx, .55, cz - .6); }
        if (kind === "live" && w <= 9) { box(Math.min(5, w - 2), .9, 3, furnM, cx, .75, cz); }
        if (kind === "kit") { box(2, 1.6, h - 1, furnM, ox + x + 1.2, 1.1, cz); if (w > 9) box(w * .45, 1.4, 2.2, softM, cx + 1, 1, cz); }
        if (kind === "bath") { box(Math.min(5, w - 1.2), .9, 2.4, softM, cx, .75, oz + y + 1.5); }
      });
      // exterior: gold edge and the balcony glass
      box(p.w + T, WH + .2, T, extM, 0, (WH + .2) / 2, oz + p.h);
      box(T, WH + .2, p.h, extM, ox, (WH + .2) / 2, 0);
      box(T, WH + .2, p.h, extM, ox + p.w, (WH + .2) / 2, 0);
      const bal = p.rooms.find((r) => r[1] === "out");
      if (bal) {
        box(p.w, 1.4, .12, glassM, 0, .95, oz);
        box(p.w, .14, .3, extM, 0, 1.7, oz);
        box(p.w, WH, .16, glassM, 0, WH / 2, oz + bal[5]);
      }
      st.yaw = -.35; st.pitch = .9;
      canvas.__w = 0; resize(); kick();
    }
    function highlight(i) {
      floors.forEach((f) => { const on = f.userData.i === i; f.material.emissiveIntensity = on ? .85 : .12; f.position.y = on ? .45 : .15; });
      kick();
    }
    const ray = new THREE.Raycaster(), v = new THREE.Vector2();
    canvas.addEventListener("click", (e) => {
      if (st.moved > 8) return;
      const r = canvas.getBoundingClientRect();
      v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v, camera);
      const hit = ray.intersectObjects(floors, false)[0];
      if (hit) document.dispatchEvent(new CustomEvent("somerset:roompick", { detail: hit.object.userData.i }));
    });
    const resize = () => fit(renderer, camera, canvas, null, .5);
    onResize(resize);
    const { kick } = loop(canvas, (dt) => {
      if (!REDUCED) { st.yaw += st.vy; st.vy *= .92; if (Math.abs(st.vy) < .0005) st.yaw += dt * .06; }
      const d = size * (camera.aspect < 1 ? 3 : 2.25);
      camera.position.set(Math.sin(st.yaw) * d * Math.cos(st.pitch), Math.sin(st.pitch) * d, Math.cos(st.yaw) * d * Math.cos(st.pitch));
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    });
    return { show, highlight };
  }
}

if (B.tier === "none") {
  const l = document.getElementById("exploreLoad");
  if (l) l.textContent = "3D isn't available on this device. The list shows every level.";
} else {
  start();
}
