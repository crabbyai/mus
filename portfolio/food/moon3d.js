/* MoonLikeReviews hero: a cratered moon that lights up on arrival and wanes as you scroll,
   wrapped in glow, with twinkling stars, orbiting glowing food icons and shooting stars.
   Everything is procedural: no image downloads. */
import * as THREE from "three";

const cv = document.getElementById("moon3d");
const hero = cv && cv.closest(".hero");
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LOW = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(max-width: 700px)").matches || /Mobi|Android/i.test(navigator.userAgent);

function fail() { if (hero) hero.classList.add("no-gl"); }

/* ---------- procedural textures ---------- */
function hash(x, y, s) { let h = x * 374761393 + y * 668265263 + s * 982451653; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
function vnoise(x, y, s, wrap) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const X0 = ((xi % wrap) + wrap) % wrap, X1 = (X0 + 1) % wrap;
  const a = hash(X0, yi, s), b = hash(X1, yi, s), c = hash(X0, yi + 1, s), d = hash(X1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, oct, base, s) { let f = 0, amp = .5, fr = 1, n = 0; for (let i = 0; i < oct; i++) { f += amp * vnoise(x * fr, y * fr, s + i * 17, base * fr); n += amp; amp *= .5; fr *= 2; } return f / n; }
function rnd(seed) { let t = seed >>> 0; return () => { t += 0x6D2B79F5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }

function makeMoonMaps(W) {
  const H = W / 2, nW = Math.min(512, W / 2), nH = nW / 2;
  // low-res noise: albedo variation + maria
  const nc = document.createElement("canvas"); nc.width = nW; nc.height = nH;
  const nx = nc.getContext("2d"), id = nx.createImageData(nW, nH), bc = document.createElement("canvas"); bc.width = nW; bc.height = nH;
  const bx = bc.getContext("2d"), bd = bx.createImageData(nW, nH);
  for (let y = 0; y < nH; y++) for (let x = 0; x < nW; x++) {
    const u = x / nW * 8, v = y / nH * 4;
    const fine = fbm(u * 3, v * 3, 4, 24, 3), mare = fbm(u * .5, v * .5, 5, 4, 9);
    const m = Math.min(1, Math.max(0, (mare - .49) / .07)), mm = m * m * (3 - 2 * m);
    const lum = (.82 + .18 * (fine - .5)) * (1 - .36 * mm);
    const i = (y * nW + x) * 4;
    id.data[i] = lum * 246; id.data[i + 1] = lum * (240 - 8 * mm); id.data[i + 2] = lum * (224 - 6 * mm); id.data[i + 3] = 255;
    const hgt = 128 + 46 * (fine - .5) - 14 * mm;
    bd.data[i] = bd.data[i + 1] = bd.data[i + 2] = hgt; bd.data[i + 3] = 255;
  }
  nx.putImageData(id, 0, 0); bx.putImageData(bd, 0, 0);
  const col = document.createElement("canvas"); col.width = W; col.height = H;
  const bmp = document.createElement("canvas"); bmp.width = W; bmp.height = H;
  const cc = col.getContext("2d"), bb = bmp.getContext("2d");
  cc.imageSmoothingQuality = bb.imageSmoothingQuality = "high";
  cc.drawImage(nc, 0, 0, W, H); bb.drawImage(bc, 0, 0, W, H);
  // maria: the big dark "seas", soft-edged blobs, multiplied over the highlands
  const RM = rnd(1969);
  cc.globalCompositeOperation = "multiply";
  for (let c = 0; c < 9; c++) {
    const ox = RM() * W, oy = H * (.3 + RM() * .4), n = 5 + Math.floor(RM() * 5);
    for (let i = 0; i < n; i++) {
      const cx = ox + (RM() - .5) * W * .09, cy = oy + (RM() - .5) * H * .16, rr = W * (.012 + RM() * .03);
      const lat = (cy / H - .5) * Math.PI, sq = 1 / Math.max(.3, Math.cos(lat));
      for (const dx of [0, cx < rr * sq ? W : 0, cx > W - rr * sq ? -W : 0]) {
        if (dx === 0 && (cx < -rr * sq || cx > W + rr * sq)) continue;
        cc.save(); cc.translate(((cx + dx) % W + W) % W === cx + dx ? cx + dx : cx + dx, cy); cc.scale(sq * (.8 + RM() * .5), .75 + RM() * .45);
        const g = cc.createRadialGradient(0, 0, 0, 0, 0, rr);
        g.addColorStop(0, "rgba(172,174,182,.9)"); g.addColorStop(.6, "rgba(186,188,194,.7)"); g.addColorStop(1, "rgba(255,255,255,0)");
        cc.fillStyle = g; cc.beginPath(); cc.arc(0, 0, rr, 0, 6.283); cc.fill(); cc.restore();
      }
    }
  }
  cc.globalCompositeOperation = "source-over";
  // craters, squashed back into shape near the poles
  const R = rnd(622), N = LOW ? 300 : 520;
  for (let i = 0; i < N; i++) {
    const big = i < 16, x = R() * W, yN = R(), y = (yN * .86 + .07) * H;
    const lat = (y / H - .5) * Math.PI, sq = 1 / Math.max(.25, Math.cos(lat));
    const r = big ? W * (.01 + R() * .018) : W * (.0012 + Math.pow(R(), 4) * .008);
    for (const dx of [0, x < r * sq * 2 ? W : 0, x > W - r * sq * 2 ? -W : 0]) {
      if (dx === 0 && x < 0) continue;
      const cx = x + dx;
      // albedo: darker floor, bright rim on the sunward side
      cc.save(); cc.translate(cx, y); cc.scale(sq, 1);
      let g = cc.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, "rgba(90,86,76,.16)"); g.addColorStop(.7, "rgba(96,92,80,.1)"); g.addColorStop(.86, "rgba(255,252,240,.16)"); g.addColorStop(1, "rgba(255,252,240,0)");
      cc.fillStyle = g; cc.beginPath(); cc.arc(0, 0, r, 0, 6.283); cc.fill();
      if (big && R() < .3) { // bright ray crater
        cc.strokeStyle = "rgba(255,252,240,.09)"; cc.lineWidth = r * .18;
        for (let k = 0; k < 14; k++) { const a = R() * 6.283, l = r * (2.5 + R() * 5); cc.beginPath(); cc.moveTo(Math.cos(a) * r, Math.sin(a) * r); cc.lineTo(Math.cos(a) * l, Math.sin(a) * l); cc.stroke(); }
      }
      cc.restore();
      // height: bowl + raised rim
      bb.save(); bb.translate(cx, y); bb.scale(sq, 1);
      g = bb.createRadialGradient(0, 0, 0, 0, 0, r * 1.25);
      g.addColorStop(0, "rgba(0,0,0,.34)"); g.addColorStop(.62, "rgba(0,0,0,.18)"); g.addColorStop(.8, "rgba(255,255,255,.32)"); g.addColorStop(1, "rgba(255,255,255,0)");
      bb.fillStyle = g; bb.beginPath(); bb.arc(0, 0, r * 1.25, 0, 6.283); bb.fill();
      if (big) { bb.fillStyle = "rgba(255,255,255,.35)"; bb.beginPath(); bb.arc(0, 0, r * .16, 0, 6.283); bb.fill(); }
      bb.restore();
    }
  }
  return { col, bmp };
}
function glowTex(inner, outer) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d");
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, inner); g.addColorStop(.22, inner); g.addColorStop(.42, outer); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function skyTex() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const x = c.getContext("2d");
  let g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#0b1238"); g.addColorStop(.55, "#070b22"); g.addColorStop(1, "#03040b");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  g = x.createRadialGradient(360, 150, 0, 360, 150, 380); g.addColorStop(0, "rgba(60,78,170,.42)"); g.addColorStop(1, "rgba(60,78,170,0)");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  g = x.createRadialGradient(90, 420, 0, 90, 420, 260); g.addColorStop(0, "rgba(120,60,140,.16)"); g.addColorStop(1, "rgba(120,60,140,0)");
  x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function iconTex(path) {
  const c = document.createElement("canvas"); c.width = c.height = 160; const x = c.getContext("2d");
  const g = x.createRadialGradient(80, 80, 0, 80, 80, 80);
  g.addColorStop(0, "rgba(255,236,190,.42)"); g.addColorStop(.5, "rgba(242,201,107,.16)"); g.addColorStop(1, "rgba(242,201,107,0)");
  x.fillStyle = g; x.fillRect(0, 0, 160, 160);
  x.strokeStyle = "rgba(255,240,205,.55)"; x.lineWidth = 2; x.beginPath(); x.arc(80, 80, 46, 0, 6.283); x.stroke();
  x.save(); x.translate(80 - 36, 80 - 36); x.scale(3, 3);
  x.shadowColor = "rgba(255,214,130,1)"; x.shadowBlur = 6; x.strokeStyle = "#fff6dc"; x.lineWidth = 1.5; x.lineCap = "round"; x.lineJoin = "round";
  try { x.stroke(new Path2D(path)); } catch (e) {}
  x.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- scene ---------- */
function init() {
  if (!cv || !hero) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !LOW, powerPreference: "high-performance" });
    if (!renderer.getContext()) throw new Error("no gl");
  } catch (e) { fail(); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, LOW ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.2;

  const scene = new THREE.Scene();
  scene.background = skyTex();
  const cam = new THREE.PerspectiveCamera(35, 1, .1, 400); cam.position.set(0, 0, 9);

  /* stars */
  const NS = LOW ? 1400 : 2800, pos = new Float32Array(NS * 3), siz = new Float32Array(NS), ph = new Float32Array(NS), col = new Float32Array(NS * 3);
  const R = rnd(14);
  for (let i = 0; i < NS; i++) {
    const th = R() * Math.PI * 2, z = -40 - R() * 60, spread = 1 + (-z) * .62;
    pos[i * 3] = (R() - .5) * spread * 2.2; pos[i * 3 + 1] = (R() - .5) * spread * 1.4; pos[i * 3 + 2] = z + Math.sin(th);
    siz[i] = R() < .06 ? 3.4 + R() * 3 : .9 + R() * 1.8; ph[i] = R() * 6.28;
    const k = R(), c = k < .12 ? [1, .86, .6] : k < .3 ? [.7, .8, 1] : [1, 1, 1];
    col.set(c, i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute("position", new THREE.BufferAttribute(pos, 3)); sg.setAttribute("size", new THREE.BufferAttribute(siz, 1));
  sg.setAttribute("phase", new THREE.BufferAttribute(ph, 1)); sg.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const sm = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uPR: { value: renderer.getPixelRatio() } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: "attribute float size; attribute float phase; uniform float uT; uniform float uPR; varying float vA; varying vec3 vC;" +
      "void main(){ vC = color; vA = .45 + .55 * (.5 + .5 * sin(uT * (.6 + fract(phase) * 1.8) + phase * 7.0)); vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = size * uPR * (1.0 + .5 * vA); gl_Position = projectionMatrix * mv; }",
    fragmentShader: "varying float vA; varying vec3 vC; void main(){ vec2 p = gl_PointCoord - .5; float d = length(p); float a = smoothstep(.5, 0.0, d); a = a * a; gl_FragColor = vec4(vC, a * vA); }"
  });
  const stars = new THREE.Points(sg, sm); scene.add(stars);

  /* the moon */
  const rig = new THREE.Group(); scene.add(rig);
  const maps = makeMoonMaps(LOW ? 1024 : 2048);
  const mapT = new THREE.CanvasTexture(maps.col); mapT.colorSpace = THREE.SRGBColorSpace; mapT.anisotropy = 4;
  const bumpT = new THREE.CanvasTexture(maps.bmp);
  const moonMat = new THREE.MeshStandardMaterial({ map: mapT, bumpMap: bumpT, bumpScale: 1.1, roughness: 1, metalness: 0, emissive: new THREE.Color(0x3a4270), emissiveIntensity: .16 });
  const moon = new THREE.Mesh(new THREE.SphereGeometry(1, LOW ? 96 : 160, LOW ? 64 : 112), moonMat);
  moon.rotation.set(.18, -1.1, .05);
  rig.add(moon);
  // soft halo + wide glow behind the moon, rim light in front
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(255,240,205,.9)", "rgba(255,214,140,.28)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .75 }));
  halo.scale.set(4.4, 4.4, 1); halo.position.z = -.6; rig.add(halo);
  const wide = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex("rgba(150,180,255,.22)", "rgba(110,140,255,.08)"), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .9 }));
  wide.scale.set(11, 11, 1); wide.position.z = -1.2; rig.add(wide);

  const sun = new THREE.DirectionalLight(0xfff3df, 3.8); scene.add(sun);
  const fill = new THREE.HemisphereLight(0x6f86ff, 0x0a0c18, .12); scene.add(fill);

  /* glowing food icons in orbit */
  const ICONS = window.ML_ICONS || {};
  const keys = ["desi", "bbq", "biryani", "cafe", "burger", "italian", "japanese", "dessert", "nashta", "seafood"].filter((k) => ICONS[k]);
  const orbit = new THREE.Group(); orbit.rotation.set(.32, 0, -.16); rig.add(orbit);
  const sprites = keys.map((k, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: iconTex(ICONS[k]), transparent: true, depthWrite: false }));
    s.userData.a = i / keys.length * Math.PI * 2; s.userData.r = 1.78 + (i % 3) * .12; s.userData.b = .34 + (i % 2) * .06;
    orbit.add(s); return s;
  });

  /* moon dust: tiny sparkles drifting around the moon */
  const ND = LOW ? 120 : 260, dpos = new Float32Array(ND * 3), dsz = new Float32Array(ND), dph = new Float32Array(ND), dcol = new Float32Array(ND * 3);
  for (let i = 0; i < ND; i++) { const a = R() * 6.283, r = 1.25 + R() * 1.6, y = (R() - .5) * 1.8; dpos.set([Math.cos(a) * r, y, Math.sin(a) * r * .6], i * 3); dsz[i] = .8 + R() * 2.2; dph[i] = R() * 6.28; dcol.set([1, .9, .7], i * 3); }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute("position", new THREE.BufferAttribute(dpos, 3)); dg.setAttribute("size", new THREE.BufferAttribute(dsz, 1)); dg.setAttribute("phase", new THREE.BufferAttribute(dph, 1)); dg.setAttribute("color", new THREE.BufferAttribute(dcol, 3));
  const dust = new THREE.Points(dg, sm.clone()); dust.material.uniforms = { uT: { value: 0 }, uPR: { value: renderer.getPixelRatio() } }; rig.add(dust);

  /* shooting stars */
  const streakC = document.createElement("canvas"); streakC.width = 256; streakC.height = 8;
  const sx = streakC.getContext("2d"), sgd = sx.createLinearGradient(0, 0, 256, 0);
  sgd.addColorStop(0, "rgba(255,250,235,0)"); sgd.addColorStop(.85, "rgba(255,250,235,.9)"); sgd.addColorStop(1, "rgba(255,255,255,1)");
  sx.fillStyle = sgd; sx.fillRect(0, 2, 256, 4);
  const streakM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(streakC), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 });
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(4.5, .05), streakM); streak.position.z = -14; scene.add(streak);
  let shootT0 = -1, nextShoot = 1.8, sFrom = new THREE.Vector3(), sDir = new THREE.Vector3();

  /* bloom */
  let comp = null;
  if (!LOW) Promise.all([
    import("../js/vendor/three/postprocessing/EffectComposer.js"), import("../js/vendor/three/postprocessing/RenderPass.js"),
    import("../js/vendor/three/postprocessing/UnrealBloomPass.js"), import("../js/vendor/three/postprocessing/OutputPass.js")
  ]).then(([EC, RP, UB, OP]) => {
    const c = new EC.EffectComposer(renderer);
    c.addPass(new RP.RenderPass(scene, cam));
    c.bloom = new UB.UnrealBloomPass(new THREE.Vector2(256, 256), .62, .75, .62); c.addPass(c.bloom);
    c.addPass(new OP.OutputPass()); comp = c; resize(); frame(performance.now());
  }).catch(() => {});

  /* layout: moon on the right on wide screens, above the words on phones */
  let W = 1, H = 1, R0 = 1.7, base = new THREE.Vector3();
  function resize() {
    const r = hero.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    if (comp) { comp.setSize(W, H); if (comp.bloom) comp.bloom.resolution.set(W, H); }
    const halfH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * cam.position.z, halfW = halfH * cam.aspect;
    const narrow = innerWidth <= 860 || W / innerHeight < .8;
    if (narrow) {
      const top = Math.min(innerWidth * .78, innerHeight * .46) / H;
      R0 = Math.min(halfW * .62, top * halfH * .78); base.set(0, halfH * (1 - top) + .05, 0);
    } else {
      R0 = Math.min(halfH * .62, halfW * .3); base.set(halfW * .45, halfH * .04, 0);
    }
    rig.scale.setScalar(R0); rig.position.copy(base);
    if (REDUCED) frame(performance.now());
  }
  addEventListener("resize", resize);

  /* pointer + scroll */
  let pxT = 0, pyT = 0, px = 0, py = 0, scrollK = 0;
  addEventListener("pointermove", (e) => { pxT = e.clientX / innerWidth - .5; pyT = e.clientY / innerHeight - .5; }, { passive: true });
  addEventListener("scroll", () => { scrollK = Math.min(1, Math.max(0, scrollY / Math.max(1, H))); }, { passive: true });

  /* loop */
  const T0 = performance.now();
  let visible = true, running = false;
  function frame(now) {
    const t = (now - T0) / 1000;
    // the moon lights up over the first 3 seconds, then wanes a little as you scroll down
    const rise = REDUCED ? 1 : Math.min(1, t / 3.2), e = 1 - Math.pow(1 - rise, 3);
    const th = Math.PI * (1 - e) * .96 + .5 + scrollK * 1.1;
    sun.position.set(Math.sin(th) * 6, 1.6, Math.cos(th) * 6).add(rig.position);
    sun.target = moon;
    halo.material.opacity = .12 + .66 * e * (1 - scrollK * .5);
    wide.material.opacity = .25 + .65 * e;
    px += (pxT - px) * .04; py += (pyT - py) * .04;
    moon.rotation.y = -1.1 + t * .018 + px * .25; moon.rotation.x = .18 + py * .12;
    rig.position.set(base.x - px * .25, base.y + py * .18 + Math.sin(t * .5) * .04, base.z);
    cam.position.x = px * .35; cam.position.y = -py * .22; cam.lookAt(0, 0, 0);
    orbit.rotation.y = t * .11;
    sprites.forEach((s, i) => {
      const a = s.userData.a, r = s.userData.r; s.position.set(Math.cos(a) * r, Math.sin(a * 2 + t * .6) * .08, Math.sin(a) * r);
      const k = s.userData.b * (1 + .08 * Math.sin(t * 1.7 + i)) * Math.min(1, e * 1.4); s.scale.set(k, k, 1);
      s.material.opacity = .5 + .5 * Math.min(1, Math.max(0, e * 2 - 1));
    });
    sm.uniforms.uT.value = t; dust.material.uniforms.uT.value = t * 1.3; dust.rotation.y = -t * .05;
    stars.rotation.z = t * .003;
    // shooting star
    if (!REDUCED) {
      if (shootT0 < 0 && t > nextShoot) {
        shootT0 = t; const hh = 14 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) + 9 * .4;
        sFrom.set((Math.random() * 1.4 - .9) * hh * cam.aspect, hh * (.3 + Math.random() * .6), -14);
        const ang = -(.35 + Math.random() * .35); sDir.set(Math.cos(ang), Math.sin(ang), 0);
        streak.rotation.z = ang;
      }
      if (shootT0 >= 0) {
        const k = (t - shootT0) / 1.1;
        if (k >= 1) { shootT0 = -1; streakM.opacity = 0; nextShoot = t + 3 + Math.random() * 6; }
        else { streak.position.copy(sFrom).addScaledVector(sDir, k * 22); streakM.opacity = Math.sin(k * Math.PI); }
      }
    }
    if (comp) comp.render(); else renderer.render(scene, cam);
  }
  function loop(now) { if (!visible || document.hidden) { running = false; return; } frame(now); requestAnimationFrame(loop); }
  function start() { if (REDUCED) { frame(performance.now()); return; } if (!running) { running = true; requestAnimationFrame(loop); } }
  if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) start(); }, { threshold: 0 }).observe(hero);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) start(); });
  cv.addEventListener("webglcontextlost", (ev) => { ev.preventDefault(); fail(); });
  resize(); start();
  window.MLMoon = { frame: () => frame(performance.now()) };
}
try { init(); } catch (e) { fail(); }
