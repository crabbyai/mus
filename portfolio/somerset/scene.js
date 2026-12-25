/* ============================================================
   SOMERSET TOWERS — the 3D
   ------------------------------------------------------------
   Four scenes, each built only when it comes near the screen and
   paused when it isn't:
     1. hero     — the towers on the seafront, day / sunset / night
     2. explore  — the same towers with a band for every zone
     3. views    — the view from a chosen level: sea, coast or city
     4. plan     — the selected residence, walls and furniture,
                   built from the same data as the 2D drawings
   All geometry is generated here; there are no model files.
   ============================================================ */
import * as THREE from "three";
import { budget, pixelRatioFor, onResize } from "../js/gfx-budget.js?v=4";

const S = window.Somerset || { zones: [] };
const P = window.Plans;
const B = budget();
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LOW = B.tier === "low";
const LH = 0.5;             // one level, in scene units (~3.3 m)
const LEVELS = 46;
const BRIDGE = 31;
const GAP = 3.7;            // half the distance between tower centres
const SX = 2.25, SZ = 1.45; // tower footprint: a soft almond
const TWIST = 0.3;          // radians of turn over the full height
const H = LEVELS * LH;
const POD = 4 * LH;         // podium height
const SHORE = 3;

/* ---------------- small helpers ---------------- */
let rnd = 11;
function rand() { rnd = (rnd * 16807) % 2147483647; return (rnd - 1) / 2147483646; }
function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
const col = (h) => new THREE.Color(h);
function windowsTexture(rows, lit) {
  return canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h);
    const r = rows || 8, c = 16;
    for (let y = 0; y < r; y++) for (let x = 0; x < c; x++) {
      const v = rand();
      if (v > (lit || 0.42)) continue;
      g.fillStyle = v < 0.08 ? "#ffe6b8" : v < 0.3 ? "#ffd391" : "#f7c27a"; g.globalAlpha = 0.45 + rand() * 0.55;
      g.fillRect(x * w / c + 1, y * h / r + h / r * 0.18, w / c - 2, h / r * 0.66);
    }
    g.globalAlpha = 1;
  });
}
function glowSprite(rgb, size) {
  const t = canvasTex(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(" + rgb + ",1)"); gr.addColorStop(0.25, "rgba(" + rgb + ",.5)"); gr.addColorStop(1, "rgba(" + rgb + ",0)");
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(size);
  return s;
}
const OUT = "\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n";
const shoreZ = (x) => SHORE + Math.sin(x * 0.012 + 1) * 6 + Math.sin(x * 0.045) * 1.2;
const SHORE_GLSL = "(" + SHORE.toFixed(1) + " + sin(w.x*.012 + 1.)*6. + sin(w.x*.045)*1.2)";

/* ---------------- times of day ---------------- */
const TIMES = {
  day: {
    top: "#4f8fcf", hor: "#cfe2ee", low: "#9fb7c4", sunEl: 48, sunAz: 205, sunCol: "#fff3e0", sunI: 2.7, sunSize: 0.0012, haze: 0.6, night: 0,
    hemiS: "#d6e7ff", hemiG: "#c9b89a", hemiI: 1.1, exp: 1.0, win: 0, city: 0, glass: "#2f4a5c",
    deep: "#14506c", near: "#2f8aa0", glit: 1, fog: [180, 1500], beacon: 0
  },
  sunset: {
    top: "#33466f", hor: "#f2a57c", low: "#8a6a72", sunEl: 5, sunAz: 218, sunCol: "#ffb27a", sunI: 2.1, sunSize: 0.0016, haze: 1.4, night: 0.08,
    hemiS: "#f4c3a6", hemiG: "#4c3e4c", hemiI: 0.75, exp: 1.05, win: 0.16, city: 0.35, glass: "#8796ab",
    deep: "#22344f", near: "#6a6578", glit: 1.6, fog: [140, 1300], beacon: 0.6
  },
  night: {
    top: "#040915", hor: "#16264a", low: "#0b1424", sunEl: 16, sunAz: 196, sunCol: "#c9d4ff", sunI: 0.4, sunSize: 0.0009, haze: 0.3, night: 1,
    hemiS: "#2a3c66", hemiG: "#0b0f18", hemiI: 0.45, exp: 1.12, win: 0.85, city: 1.0, glass: "#1c2433",
    deep: "#040d1a", near: "#0b1a2c", glit: 0.55, fog: [120, 1100], beacon: 1
  }
};
const CKEYS = ["top", "hor", "low", "sunCol", "hemiS", "hemiG", "glass", "deep", "near"];
const NKEYS = ["sunI", "sunSize", "haze", "night", "hemiI", "exp", "win", "city", "glit", "beacon"];
function sunVec(t) {
  const el = THREE.MathUtils.degToRad(t.sunEl), az = THREE.MathUtils.degToRad(t.sunAz);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).normalize();
}
function preset(n) {
  const t = TIMES[n], o = {};
  CKEYS.forEach((k) => { o[k] = col(t[k]); }); NKEYS.forEach((k) => { o[k] = t[k]; });
  o.sun = sunVec(t); o.fog = t.fog.slice();
  return o;
}
function clone(o) { const c = {}; Object.keys(o).forEach((k) => { const v = o[k]; c[k] = v && v.clone ? v.clone() : Array.isArray(v) ? v.slice() : v; }); return c; }
/* A live copy of a time preset that eases to the next one. */
function timeState(name) {
  const s = preset(name);
  let from = null, to = null, k = 1;
  s.name = name;
  s.go = (n) => { if (!TIMES[n]) return; from = clone(s); to = preset(n); k = REDUCED ? 0.999 : 0; s.name = n; };
  s.step = (dt) => {
    if (!to) return false;
    k = Math.min(1, k + dt / 1.4);
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    Object.keys(to).forEach((key) => {
      const a = from[key], b = to[key];
      if (b.isColor) s[key].copy(a).lerp(b, e);
      else if (b.isVector3) s[key].copy(a).lerp(b, e).normalize();
      else if (Array.isArray(b)) s[key] = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e];
      else s[key] = a + (b - a) * e;
    });
    if (k >= 1) { to = null; return "done"; }
    return true;
  };
  return s;
}

/* ---------------- the sky ---------------- */
function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: col("#000") }, hor: { value: col("#000") }, low: { value: col("#000") }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: col("#fff") }, sunSize: { value: 0.001 }, haze: { value: 1 }, night: { value: 0 }, t: { value: 0 } },
    vertexShader: "varying vec3 vp; void main(){ vp = position; vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }",
    fragmentShader:
      "uniform vec3 top, hor, low, sunDir, sunCol; uniform float sunSize, haze, night, t; varying vec3 vp;" +
      "float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }" +
      "void main(){ vec3 d = normalize(vp); float h = d.y;" +
      " vec3 c = mix(hor, top, smoothstep(0.0, 0.5, pow(max(h, 0.), .8)));" +
      " c = mix(c, low, smoothstep(0.0, -0.08, h));" +
      " float sd = max(dot(d, sunDir), 0.);" +
      " c += sunCol * (pow(sd, 6.) * .22 + pow(sd, 48.) * .45) * haze * smoothstep(-.05, .02, h);" +
      " c += sunCol * smoothstep(1. - sunSize, 1. - sunSize * .55, sd) * 3.;" +
      " if (night > .01 && h > 0.) { vec3 q = d * 380.; vec3 f = fract(q) - .5; float s = hash(floor(q)); float tw = .55 + .45 * sin(t * 1.7 + s * 60.);" +
      "   c += vec3(1., .96, .9) * step(.994, s) * smoothstep(.22, .0, length(f)) * night * tw * smoothstep(0., .2, h) * 1.6; }" +
      " gl_FragColor = vec4(c, 1.);" + OUT + "}"
  });
}
function applySky(m, s, t) {
  const u = m.uniforms;
  u.top.value.copy(s.top); u.hor.value.copy(s.hor); u.low.value.copy(s.low); u.sunDir.value.copy(s.sun); u.sunCol.value.copy(s.sunCol);
  u.sunSize.value = s.sunSize; u.haze.value = s.haze; u.night.value = s.night; u.t.value = t || 0;
}
/* Image-based light for the glass, from the same sky. */
function skyEnv(renderer, s) {
  const pm = new THREE.PMREMGenerator(renderer), m = skyMaterial(), sc = new THREE.Scene();
  applySky(m, s, 0); sc.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 12), m));
  const rt = pm.fromScene(sc, 0.02, 0.1, 200);
  pm.dispose(); m.dispose();
  return rt;
}

/* ---------------- the sea ---------------- */
function seaMaterial(mirror) {
  return new THREE.ShaderMaterial({
    transparent: !!mirror, fog: false,
    uniforms: { t: { value: 0 }, deep: { value: col("#000") }, near: { value: col("#000") }, top: { value: col("#000") }, hor: { value: col("#000") }, sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: col("#fff") }, glit: { value: 1 }, fogC: { value: col("#000") }, fogR: { value: new THREE.Vector2(100, 1000) }, night: { value: 0 } },
    vertexShader: "varying vec3 w; void main(){ vec4 p = modelMatrix*vec4(position,1.); w = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }",
    fragmentShader:
      "uniform float t, glit, night; uniform vec3 deep, near, top, hor, sunDir, sunCol, fogC; uniform vec2 fogR; varying vec3 w;" +
      "float hs(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }" +
      "float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x), mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x), f.y); }" +
      "vec2 grad(vec2 p){ vec2 g = vec2(0.);" +
      "  g += vec2(.6,.8)   * cos(dot(p, vec2(.6,.8))*.55 + t*1.1) * .05;" +
      "  g += vec2(-.8,.6)  * cos(dot(p, vec2(-.8,.6))*1.3 + t*1.7) * .035;" +
      "  g += vec2(.3,-.95) * cos(dot(p, vec2(.3,-.95))*2.9 + t*2.4) * .025;" +
      "  float e = .15; vec2 q = p*1.7 + vec2(t*.35, t*.5); float a = n(q);" +
      "  g += vec2(n(q+vec2(e,0.))-a, n(q+vec2(0.,e))-a) / e * .06;" +
      "  q = p*4.3 - vec2(t*.6, t*.2); a = n(q); g += vec2(n(q+vec2(e,0.))-a, n(q+vec2(0.,e))-a) / e * .03;" +
      "  return g; }" +
      "void main(){ vec3 V = cameraPosition - w; float dist = length(V); V /= dist;" +
      "  vec2 g = grad(w.xz) * mix(1., .3, smoothstep(60., 500., dist));" +
      "  vec3 N = normalize(vec3(-g.x, 1., -g.y));" +
      "  float fres = .02 + .98 * pow(1. - max(dot(N, V), 0.), 5.);" +
      "  float sz = " + SHORE_GLSL + ";" +
      "  vec3 base = mix(near, deep, smoothstep(sz, sz + 70., w.z));" +
      "  vec3 R = reflect(-V, N); R.y = abs(R.y);" +
      "  vec3 sky = mix(hor, top, smoothstep(0., .5, R.y));" +
      "  vec3 c = mix(base, sky, fres * .9);" +
      "  float sd = max(dot(R, sunDir), 0.);" +
      "  c += sunCol * (pow(sd, 900.) * 9. + pow(sd, 120.) * .9 + pow(sd, 14.) * .06) * glit;" +
      "  float sh = w.z - sz - 1.2; float foam = smoothstep(2.4, 0., sh) * smoothstep(-.4, .2, sh) * (.55 + .45*sin(w.x*.6 + t*1.2 + sh*3.));" +
      "  c = mix(c, vec3(1.) * mix(1., .22, night), clamp(foam, 0., 1.) * .55);" +
      "  float f = smoothstep(fogR.x, fogR.y, dist); c = mix(c, fogC, f);" +
      "  float a = " + (mirror ? "clamp(.78 + f + smoothstep(14., 40., abs(w.x)) * .22, 0., 1.)" : "1.") + ";" +
      "  gl_FragColor = vec4(c, a);" + OUT + "}"
  });
}
function applySea(m, s, t) {
  const u = m.uniforms;
  u.t.value = t; u.deep.value.copy(s.deep); u.near.value.copy(s.near); u.top.value.copy(s.top); u.hor.value.copy(s.hor);
  u.sunDir.value.copy(s.sun); u.sunCol.value.copy(s.sunCol); u.glit.value = s.glit; u.fogC.value.copy(s.hor); u.fogR.value.set(s.fog[0], s.fog[1]); u.night.value = s.night;
}

/* ---------------- the towers ---------------- */
function almond(k, a) {
  const s = new THREE.Shape();
  for (let i = 0; i <= 56; i++) {
    const th = i / 56 * Math.PI * 2;
    const x = Math.cos(th) * SX * k; let z = Math.sin(th) * SZ * k;
    z *= 1 - 0.16 * Math.pow(Math.abs(x) / (SX * k), 3);
    const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a);
    i ? s.lineTo(X, -Z) : s.moveTo(X, -Z);
  }
  return s;
}
function towerBody(twist) {
  const g = new THREE.CylinderGeometry(0.88, 1, H, 56, LEVELS, true);
  g.translate(0, H / 2, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), a = twist * y / H;
    const x = p.getX(i) * SX; let z = p.getZ(i) * SZ;
    z *= 1 - 0.16 * Math.pow(Math.abs(x) / SX, 3);
    p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a));
  }
  g.computeVertexNormals();
  return g;
}
function palmGeometry() {
  const trunk = new THREE.CylinderGeometry(0.04, 0.07, 1.5, 5); trunk.translate(0, 0.75, 0);
  const crown = new THREE.ConeGeometry(0.7, 0.32, 8, 1, true); crown.translate(0, 1.42, 0);
  return { trunk, crown };
}

/* The building. `M` keeps the shared materials so a change of time is cheap. */
function buildTowers() {
  const root = new THREE.Group();
  const win = windowsTexture(8, 0.34); win.wrapS = win.wrapT = THREE.RepeatWrapping; win.repeat.set(6, LEVELS / 8);
  const M = {
    glass: new THREE.MeshStandardMaterial({ color: 0x2f4a5c, metalness: 0.92, roughness: 0.08, emissive: 0xffffff, emissiveMap: win, emissiveIntensity: 0, envMapIntensity: 1.1 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf5f2ec, roughness: 0.45, metalness: 0.05 }),
    stone: new THREE.MeshStandardMaterial({ color: 0xe6ddcc, roughness: 0.75 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x23303a, metalness: 0.7, roughness: 0.18, emissive: 0xffc98a, emissiveIntensity: 0 }),
    lantern: new THREE.MeshStandardMaterial({ color: 0xbfd0d8, metalness: 0.6, roughness: 0.1, transparent: true, opacity: 0.78, emissive: 0xffd9a0, emissiveIntensity: 0 }),
    pool: new THREE.MeshStandardMaterial({ color: 0x3fb6d0, roughness: 0.05, metalness: 0.2, emissive: 0x2ab3d6, emissiveIntensity: 0.15 }),
    deck: new THREE.MeshStandardMaterial({ color: 0xd3c09f, roughness: 0.8 }),
    green: new THREE.MeshStandardMaterial({ color: 0x5b8a4f, roughness: 0.9, side: THREE.DoubleSide }),
    trunk: new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 0.9 }),
    court: new THREE.MeshStandardMaterial({ color: 0x3f7fa6, roughness: 0.7 }),
    red: new THREE.MeshBasicMaterial({ color: 0xff3b30 })
  };
  const towers = [];
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  const slabG = new THREE.ExtrudeGeometry(almond(1.09, 0), { depth: 0.085, bevelEnabled: false, curveSegments: 4 });
  slabG.rotateX(-Math.PI / 2);
  [-1, 1].forEach((side, ti) => {
    const t = new THREE.Group();
    t.position.x = side * GAP;
    t.rotation.y = side * 0.3;          // both towers turned toward the sea
    const twist = TWIST * side;
    const body = new THREE.Mesh(towerBody(twist), M.glass); t.add(body);
    // a white balcony slab at every residential level
    const slabs = new THREE.InstancedMesh(slabG, M.white, LEVELS - 4);
    for (let i = 0; i < LEVELS - 4; i++) {
      const y = (i + 4) * LH, k = 1 - 0.12 * y / H;
      q.setFromAxisAngle(up, -twist * y / H); sc.set(k, 1, k); ps.set(0, y, 0);
      slabs.setMatrixAt(i, m4.compose(ps, q, sc));
    }
    t.add(slabs);
    // sky gardens on 17 and 31 read as green bands
    [17, 31].forEach((lv) => {
      const kk = 1 - 0.12 * lv * LH / H;
      const g = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, LH * 0.75, 40, 1, true), M.green);
      g.scale.set(SX * kk, 1, SZ * kk); g.position.y = lv * LH + LH * 0.45; g.rotation.y = -twist * lv * LH / H; t.add(g);
    });
    // the crown: an open frame of white fins round a glass pavilion and a sky pool
    const k = 0.88, a = -twist;
    const ring = (y, grow, d) => { const m = new THREE.Mesh(new THREE.ExtrudeGeometry(almond(k * grow, a), { depth: d, bevelEnabled: false, curveSegments: 4 }), M.white); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
    t.add(ring(H, 1.07, 0.12), ring(H + 2.4, 1.07, 0.16));
    const fins = new THREE.InstancedMesh(new THREE.BoxGeometry(0.07, 2.4, 0.32), M.white, 36);
    for (let i = 0; i < 36; i++) {
      const th = i / 36 * Math.PI * 2, R = k * 1.03;
      const x = Math.cos(th) * SX * R; let z = Math.sin(th) * SZ * R; z *= 1 - 0.16 * Math.pow(Math.abs(x) / (SX * R), 3);
      const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a);
      q.setFromAxisAngle(up, -Math.atan2(Z, X)); ps.set(X, H + 1.2, Z); sc.set(1, 1, 1);
      fins.setMatrixAt(i, m4.compose(ps, q, sc));
    }
    t.add(fins);
    const pav = new THREE.Mesh(new THREE.ExtrudeGeometry(almond(k * 0.62, a), { depth: 1.9, bevelEnabled: false, curveSegments: 4 }), M.lantern);
    pav.rotation.x = -Math.PI / 2; pav.position.set(-0.25 * side, H + 0.12, -0.15); t.add(pav);
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.5), M.pool); sky.rotation.x = -Math.PI / 2; sky.position.set(0.5 * side, H + 0.14, 0.75); t.add(sky);
    const mh = ti ? 3.2 : 2.4;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, mh, 6), M.white); mast.position.y = H + 2.5 + mh / 2; t.add(mast);
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), M.red); light.position.y = H + 2.5 + mh; t.add(light);
    const halo = glowSprite("255,70,60", 1.4); halo.position.copy(light.position); halo.material.opacity = 0; t.add(halo);
    t.userData = { body, halo };
    root.add(t); towers.push(t);
  });
  // the sky bridge on level 31
  const bw = GAP * 2 - 2.8;
  const bridge = new THREE.Group(); bridge.position.y = BRIDGE * LH;
  bridge.add(new THREE.Mesh(new THREE.BoxGeometry(bw, LH * 1.7, 1.4), M.lantern));
  [-1, 1].forEach((s) => { const r = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.2, 0.1, 1.6), M.white); r.position.y = s * LH * 0.9; bridge.add(r); });
  for (let i = 0; i <= 8; i++) { const mu = new THREE.Mesh(new THREE.BoxGeometry(0.05, LH * 1.7, 1.45), M.white); mu.position.x = -bw / 2 + i * bw / 8; bridge.add(mu); }
  root.add(bridge);
  // the podium: four floors of white bands and dark glazing, rounded ends
  const PW = GAP * 2 + 7.5, PD = 8.5, R = 2.2, ps2 = new THREE.Shape();
  ps2.moveTo(-PW / 2 + R, -PD / 2); ps2.lineTo(PW / 2 - R, -PD / 2); ps2.quadraticCurveTo(PW / 2, -PD / 2, PW / 2, -PD / 2 + R); ps2.lineTo(PW / 2, PD / 2 - R); ps2.quadraticCurveTo(PW / 2, PD / 2, PW / 2 - R, PD / 2); ps2.lineTo(-PW / 2 + R, PD / 2); ps2.quadraticCurveTo(-PW / 2, PD / 2, -PW / 2, PD / 2 - R); ps2.lineTo(-PW / 2, -PD / 2 + R); ps2.quadraticCurveTo(-PW / 2, -PD / 2, -PW / 2 + R, -PD / 2);
  const pod = new THREE.Group(); pod.position.z = 1.2; root.add(pod);
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Mesh(new THREE.ExtrudeGeometry(ps2, { depth: LH * 0.62, bevelEnabled: false, curveSegments: 6 }), M.dark);
    g.rotation.x = -Math.PI / 2; g.scale.set(0.985, 0.985, 1); g.position.y = i * LH; pod.add(g);
    const b = new THREE.Mesh(new THREE.ExtrudeGeometry(ps2, { depth: LH * 0.38, bevelEnabled: false, curveSegments: 6 }), i === 0 ? M.stone : M.white);
    b.rotation.x = -Math.PI / 2; b.position.y = i * LH + LH * 0.62; pod.add(b);
  }
  // the pool deck on the podium roof (the shape is drawn in x/-z, so it lies the right way round)
  const deck = new THREE.Mesh(new THREE.ShapeGeometry(ps2, 6), M.deck); deck.rotation.x = -Math.PI / 2; deck.position.y = POD + 0.01; pod.add(deck);
  const plane = (w, d, m, x, z) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); p.rotation.x = -Math.PI / 2; p.position.set(x, POD + 0.03, z); pod.add(p); return p; };
  plane(8.5, 1.5, M.pool, 0, 3.1); plane(0.9, 3.8, M.pool, -6.9, 0.4); plane(1.1, 2.1, M.court, 5.9, 0.6); plane(1.1, 2.1, M.court, 7.6, 0.6);
  const lounger = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.06, 0.5), M.white, 14);
  for (let i = 0; i < 14; i++) { m4.makeTranslation(-3.6 + i * 0.55, POD + 0.05, 2.05); lounger.setMatrixAt(i, m4); }
  pod.add(lounger);
  const palm = palmGeometry(), PN = 22;
  const trunks = new THREE.InstancedMesh(palm.trunk, M.trunk, PN), crowns = new THREE.InstancedMesh(palm.crown, M.green, PN);
  for (let i = 0; i < PN; i++) {
    const front = i < 12, x = front ? -8.6 + i * 1.56 : (i % 2 ? -1 : 1) * (5 + (i - 12) * 0.28), z = front ? 3.95 : -2.7 + (i % 3) * 0.3;
    q.setFromAxisAngle(up, rand() * 6.28); sc.setScalar(0.8 + rand() * 0.45); ps.set(x, POD, z);
    m4.compose(ps, q, sc); trunks.setMatrixAt(i, m4); crowns.setMatrixAt(i, m4);
  }
  pod.add(trunks, crowns);
  root.userData = { towers, M };
  return root;
}
function applyTowers(root, s, t) {
  const { M, towers } = root.userData;
  M.glass.color.copy(s.glass); M.glass.emissiveIntensity = s.win;
  M.dark.emissiveIntensity = s.win * 0.55;
  M.lantern.emissiveIntensity = s.win * 1.3;
  M.pool.emissiveIntensity = 0.12 + s.win * 0.9;
  towers.forEach((tw, i) => { tw.userData.halo.material.opacity = s.beacon * (0.5 + 0.5 * Math.sin(t * 3 + i * 1.7)); });
}

/* ---------------- the world: sky, land, beach, sea, city, boats ---------------- */
function buildWorld(renderer, opt) {
  opt = opt || {};
  const scene = new THREE.Scene();
  const st = timeState(opt.time || "sunset");
  scene.fog = new THREE.Fog(st.hor.clone(), st.fog[0], st.fog[1]);
  const skyM = skyMaterial();
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), skyM); sky.scale.setScalar(2500); sky.frustumCulled = false; sky.renderOrder = -10;
  scene.add(sky);
  let envRT = null;
  const rebuildEnv = () => { const old = envRT; envRT = skyEnv(renderer, st); scene.environment = envRT.texture; if (old) old.dispose(); };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  // land, with streets and blocks drawn in; the streets light up after dark
  const landShape = new THREE.Shape();
  landShape.moveTo(-1600, 1600);
  for (let x = -1600; x <= 1600; x += 20) landShape.lineTo(x, -shoreZ(x) + 1.6);
  landShape.lineTo(1600, 1600);
  const streets = (glow) => canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = glow ? "#000" : "#cfc6b4"; g.fillRect(0, 0, w, h);
    if (!glow) {
      for (let i = 0; i < 500; i++) { const v = rand(); g.fillStyle = v < 0.4 ? "#c2b9a6" : v < 0.75 ? "#d9d1c0" : "#b5ad9b"; g.fillRect(rand() * w, rand() * h, 8 + rand() * 30, 8 + rand() * 30); }
      g.fillStyle = "#9fb88a"; for (let i = 0; i < 40; i++) g.fillRect(rand() * w, rand() * h, 14 + rand() * 30, 14 + rand() * 30);
    }
    g.strokeStyle = glow ? "#ffbf6a" : "#9d978c"; g.lineWidth = glow ? 2 : 3;
    for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); }
  });
  const lmap = streets(false), lglow = streets(true);
  [lmap, lglow].forEach((tx) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(0.012, 0.012); });
  const landM = new THREE.MeshStandardMaterial({ map: lmap, emissive: 0xffffff, emissiveMap: lglow, emissiveIntensity: 0, roughness: 0.95 });
  const land = new THREE.Mesh(new THREE.ShapeGeometry(landShape, 1), landM); land.rotation.x = -Math.PI / 2; land.position.y = 0.04; scene.add(land);
  const beachShape = new THREE.Shape();
  beachShape.moveTo(-1600, -shoreZ(-1600) + 1.8);
  for (let x = -1600; x <= 1600; x += 20) beachShape.lineTo(x, -shoreZ(x) + 1.8);
  for (let x = 1600; x >= -1600; x -= 20) beachShape.lineTo(x, -shoreZ(x) - 1.2);
  const beach = new THREE.Mesh(new THREE.ShapeGeometry(beachShape, 1), new THREE.MeshStandardMaterial({ color: 0xe9dcc0, roughness: 1 })); beach.rotation.x = -Math.PI / 2; beach.position.y = 0.05; scene.add(beach);
  // palms along the seafront promenade
  const palm = palmGeometry(), PN = LOW ? 40 : 90;
  const pt = new THREE.InstancedMesh(palm.trunk, new THREE.MeshStandardMaterial({ color: 0x8a7458, roughness: 0.9 }), PN);
  const pc = new THREE.InstancedMesh(palm.crown, new THREE.MeshStandardMaterial({ color: 0x55804a, roughness: 0.9, side: THREE.DoubleSide }), PN);
  for (let i = 0; i < PN; i++) { let x = -180 + i * (360 / PN) + rand(); if (Math.abs(x) < 13) x += x < 0 ? -13 : 13; ps.set(x, 0.05, shoreZ(x) - 2.6); q.setFromAxisAngle(up, rand() * 6.28); sc.setScalar(0.9 + rand() * 0.5); m4.compose(ps, q, sc); pt.setMatrixAt(i, m4); pc.setMatrixAt(i, m4); }
  scene.add(pt, pc);
  // the sea
  const seaM = seaMaterial(opt.mirror && !LOW);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(3400, 1800), seaM); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, SHORE - 12 + 900); sea.renderOrder = 2;
  scene.add(sea);
  // the city behind, and a line of seafront towers along the coast
  const CN = LOW ? 420 : 900;
  const cityWin = windowsTexture(6, 0.38); cityWin.wrapS = cityWin.wrapT = THREE.RepeatWrapping;
  const cityM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7, metalness: 0.05, emissive: 0xffffff, emissiveMap: cityWin, emissiveIntensity: 0 });
  const cityG = new THREE.BoxGeometry(1, 1, 1); cityG.translate(0, 0.5, 0);
  const city = new THREE.InstancedMesh(cityG, cityM, CN), cc = new THREE.Color();
  const tones = ["#ece7dd", "#e2dccf", "#d9d2c4", "#f2efe8", "#cfc8ba", "#e8e1d0"];
  let ci = 0;
  for (; ci < CN - 26; ci++) {
    let x, z;
    const nearby = rand() < 0.55;
    do { x = (rand() - 0.5) * (nearby ? 300 : 900); z = shoreZ(x) - 12 - Math.pow(rand(), nearby ? 1.6 : 0.8) * (nearby ? 160 : 520); } while (Math.abs(x) < 18 && z > -16);
    const far = Math.min(1, Math.abs(z) / 400);
    const h = 0.6 + Math.pow(rand(), 3.2) * (6 + far * 4) + (rand() < 0.04 ? 6 + rand() * 9 : 0);
    sc.set(1.6 + rand() * 3.4, h, 1.6 + rand() * 3.4); ps.set(x, 0.04, z); q.setFromAxisAngle(up, (rand() - 0.5) * 0.2);
    city.setMatrixAt(ci, m4.compose(ps, q, sc)); city.setColorAt(ci, cc.set(tones[ci % tones.length]));
  }
  for (let j = 0; ci < CN; ci++, j++) {
    const sgn = j % 2 ? -1 : 1, x = sgn * (26 + (j >> 1) * (11 + rand() * 6)), z = shoreZ(x) - 9 - rand() * 6, h = 9 + rand() * 11;
    sc.set(2.2 + rand() * 1.2, h, 2.2 + rand() * 1.2); ps.set(x, 0.04, z); q.setFromAxisAngle(up, rand() * 0.6 - 0.3);
    city.setMatrixAt(ci, m4.compose(ps, q, sc)); city.setColorAt(ci, cc.set(rand() < 0.5 ? "#dfe4e6" : "#cdd6da"));
  }
  scene.add(city);
  // boats, some under sail, drifting
  const boats = [];
  const hullG = new THREE.BoxGeometry(0.9, 0.18, 0.3), sailG = new THREE.ConeGeometry(0.32, 1.2, 3); sailG.translate(0, 0.7, 0);
  const hullM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Group(); b.add(new THREE.Mesh(hullG, hullM));
    if (i % 3) { const s = new THREE.Mesh(sailG, hullM); s.scale.z = 0.12; b.add(s); }
    b.position.set((rand() - 0.5) * 260, 0.08, SHORE + 30 + rand() * 180); b.rotation.y = rand() * 6.28; b.userData.v = 0.3 + rand() * 0.5;
    const lt = glowSprite("255,235,190", 1.1); lt.position.y = 0.5; lt.material.opacity = 0; b.add(lt); b.userData.lt = lt;
    scene.add(b); boats.push(b);
  }
  const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 2); scene.add(sun, sun.target);
  // the towers and, seen across the water, their reflection
  const towers = buildTowers(); scene.add(towers);
  let mirror = null;
  if (opt.mirror && !LOW) { mirror = buildTowers(); mirror.scale.y = -1; scene.add(mirror); }

  function apply(t) {
    applySky(skyM, st, t); applySea(seaM, st, t);
    scene.fog.color.copy(st.hor); scene.fog.near = st.fog[0]; scene.fog.far = st.fog[1];
    hemi.color.copy(st.hemiS); hemi.groundColor.copy(st.hemiG); hemi.intensity = st.hemiI;
    sun.color.copy(st.sunCol); sun.intensity = st.sunI; sun.position.copy(st.sun).multiplyScalar(100);
    renderer.toneMappingExposure = st.exp;
    applyTowers(towers, st, t); if (mirror) applyTowers(mirror, st, t);
    cityM.emissiveIntensity = st.city; landM.emissiveIntensity = st.city * 0.55;
    boats.forEach((b) => { b.userData.lt.material.opacity = st.night * 0.9; });
  }
  function update(dt, t) {
    if (st.step(dt) === "done") rebuildEnv();
    if (!REDUCED) boats.forEach((b) => {
      b.position.x += Math.cos(b.rotation.y) * b.userData.v * dt; b.position.z -= Math.sin(b.rotation.y) * b.userData.v * dt;
      if (Math.abs(b.position.x) > 160 || b.position.z < SHORE + 20 || b.position.z > SHORE + 260) b.rotation.y += Math.PI;
      b.position.y = 0.08 + Math.sin(t * 1.3 + b.position.x) * 0.03;
    });
    apply(t);
  }
  apply(0); rebuildEnv();
  return { scene, st, update, setTime: (n) => { st.go(n); } };
}

/* ---------------- rendering plumbing ---------------- */
function makeRenderer(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: !LOW, alpha: !!alpha, powerPreference: "high-performance" });
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1;
  return r;
}
/* Runs a scene only while its canvas is on screen and the tab is visible. */
function loop(canvas, frame) {
  let on = false, raf = 0, last = performance.now();
  const tick = (t) => { raf = 0; if (!on || document.hidden) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; frame(dt, t / 1000); raf = requestAnimationFrame(tick); };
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
    state.vy = dx * 0.005; state.yaw += dx * 0.005;
    if (state.ymin !== undefined) state.yaw = Math.max(state.ymin, Math.min(state.ymax, state.yaw));
    if (state.pitch !== undefined) state.pitch = Math.max(state.pmin, Math.min(state.pmax, state.pitch + dy * 0.003));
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
function whenNear(el, fn) {
  let done = false;
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting && !done) { done = true; o.disconnect(); fn(); } }, { rootMargin: "300px" }).observe(el);
}
function bloom(renderer, scene, camera, canvas) {
  return Promise.all([
    import("../js/vendor/three/postprocessing/EffectComposer.js"),
    import("../js/vendor/three/postprocessing/RenderPass.js"),
    import("../js/vendor/three/postprocessing/UnrealBloomPass.js"),
    import("../js/vendor/three/postprocessing/OutputPass.js")
  ]).then(([EC, RP, UB, OP]) => {
    const c = new EC.EffectComposer(renderer);
    c.addPass(new RP.RenderPass(scene, camera));
    c.bloomPass = new UB.UnrealBloomPass(new THREE.Vector2(canvas.clientWidth, canvas.clientHeight), 0.4, 0.45, 0.88);
    c.addPass(c.bloomPass); c.addPass(new OP.OutputPass());
    return c;
  });
}

/* =========================================================
   1. HERO
   ========================================================= */
function hero() {
  const canvas = document.getElementById("heroGL");
  if (!canvas) return;
  const renderer = makeRenderer(canvas);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 4000);
  const W = buildWorld(renderer, { mirror: true, time: "sunset" });
  let composer = null;
  const resize = () => fit(renderer, camera, canvas, composer, 1);
  if (B.bloom && !REDUCED && innerWidth > 700) bloom(renderer, W.scene, camera, canvas).then((c) => { composer = c; canvas.__w = 0; resize(); }).catch(() => { composer = null; });
  const st = { yaw: -0.35, vy: 0, moved: 0 };
  drag(canvas, st);
  let mx = 0, my = 0;
  addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
  document.addEventListener("somerset:time", (e) => { W.setTime(e.detail); kick(); });
  resize(); onResize(resize);
  const heroEl = canvas.closest(".hero");
  let first = true;
  function place() {
    const sc = Math.min(1, scrollY / innerHeight), narrow = camera.aspect < 0.9;
    const R = narrow ? 66 + (0.9 - camera.aspect) * 34 : 54;
    camera.position.set(Math.sin(st.yaw) * R + mx * 3, (narrow ? 7 : 9) + sc * 6 - my * 2, Math.cos(st.yaw) * R + 8);
    camera.lookAt(narrow ? 0 : -5, (narrow ? 7.5 : 12) + sc * 3, 0);
  }
  const { kick } = loop(canvas, (dt, t) => {
    if (!REDUCED) { st.yaw += st.vy; st.vy *= 0.94; if (Math.abs(st.vy) < 0.0005) st.yaw += dt * 0.03; }
    if (st.yaw > 1.2) { st.yaw = 1.2; st.vy = -Math.abs(st.vy); } else if (st.yaw < -1.2) { st.yaw = -1.2; st.vy = Math.abs(st.vy); }
    W.update(dt, t);
    if (composer) composer.bloomPass.strength = 0.22 + W.st.night * 0.45;
    place();
    if (composer) composer.render(); else renderer.render(W.scene, camera);
    if (first) { first = false; heroEl.classList.add("is-gl"); }
  });
  window.SomersetScene = { snapshot() { place(); renderer.render(W.scene, camera); return canvas.toDataURL("image/jpeg", 0.88); } };
}

/* =========================================================
   2. EXPLORE — tap a zone
   ========================================================= */
function explore() {
  const canvas = document.getElementById("exploreGL");
  if (!canvas) return;
  whenNear(canvas, () => {
    const renderer = makeRenderer(canvas, true);
    renderer.setClearColor(0x000000, 0);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 500);
    const day = timeState("day");
    scene.environment = skyEnv(renderer, day).texture;
    const towers = buildTowers(); applyTowers(towers, day, 0); scene.add(towers);
    scene.add(new THREE.HemisphereLight(0xe8f1ff, 0xd8ccb4, 1.3));
    const key = new THREE.DirectionalLight(0xfff4e6, 2.2); key.position.set(-30, 40, 35); scene.add(key);
    const ground = new THREE.Mesh(new THREE.CircleGeometry(19, 72), new THREE.MeshStandardMaterial({ color: 0xeae5da, roughness: 1 })); ground.rotation.x = -Math.PI / 2; scene.add(ground);
    const seaHalf = new THREE.Mesh(new THREE.CircleGeometry(19, 72, Math.PI * 1.08, Math.PI * 0.84), new THREE.MeshStandardMaterial({ color: 0x9cc6d6, roughness: 0.3, metalness: 0.1 }));
    seaHalf.rotation.x = -Math.PI / 2; seaHalf.position.set(0, 0.02, 4.6); scene.add(seaHalf);
    const rim = new THREE.Mesh(new THREE.RingGeometry(18.8, 19, 96), new THREE.MeshBasicMaterial({ color: 0xb4976a, side: THREE.DoubleSide })); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.03; scene.add(rim);

    const bands = [];
    S.zones.forEach((z) => {
      const y0 = z.from * LH, y1 = z.id === "crown" ? H + 2.6 : (z.to + 1) * LH;
      const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(z.color), transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide });
      const parts = [];
      if (z.id === "bridge") {
        const b = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 - 2.4, LH * 2.4, 2), mat); b.position.y = BRIDGE * LH; scene.add(b); parts.push(b);
      } else if (z.id === "podium" || z.id === "deck") {
        const b = new THREE.Mesh(new THREE.BoxGeometry(GAP * 2 + 8, y1 - y0 + 0.1, 9), mat); b.position.set(0, (y0 + y1) / 2, 1.2); scene.add(b); parts.push(b);
      } else {
        towers.userData.towers.forEach((tw, ti) => {
          const mid = (y0 + y1) / 2, k = 1 - 0.12 * Math.min(mid, H) / H;
          const g = new THREE.CylinderGeometry(1.12, 1.12, y1 - y0, 48, 1, true); g.scale(SX * k, 1, SZ * k);
          const b = new THREE.Mesh(g, mat); b.position.set(tw.position.x, mid, 0); b.rotation.y = tw.rotation.y - (ti ? 1 : -1) * TWIST * Math.min(mid, H) / H;
          scene.add(b); parts.push(b);
        });
      }
      parts.forEach((p) => { p.userData.zone = z.id; });
      bands.push({ id: z.id, mat, parts, y: (y0 + y1) / 2 });
    });
    const pickables = bands.flatMap((b) => b.parts);
    const st = { yaw: 0.45, vy: 0, pitch: 0.12, pmin: -0.05, pmax: 0.6, moved: 0 };
    drag(canvas, st);
    let target = 15, cur = 15, dist = 44, curDist = 44, sel = "bridge", hover = null;
    function choose(id) { sel = id; const b = bands.find((x) => x.id === id); if (!b) return; target = b.y; dist = id === "podium" || id === "deck" ? 34 : id === "crown" ? 30 : 40; }
    document.addEventListener("somerset:zone", (e) => { choose(e.detail); kick(); });
    choose("bridge");
    const ray = new THREE.Raycaster(), v = new THREE.Vector2();
    const hit = (e) => { const r = canvas.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v, camera); return ray.intersectObjects(pickables, false)[0]; };
    canvas.addEventListener("click", (e) => { if (st.moved > 8) return; const h = hit(e); if (h) { choose(h.object.userData.zone); document.dispatchEvent(new CustomEvent("somerset:pick", { detail: h.object.userData.zone })); } });
    canvas.addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; const h = hit(e); hover = h ? h.object.userData.zone : null; canvas.style.cursor = hover ? "pointer" : "grab"; });
    canvas.addEventListener("pointerleave", () => { hover = null; });
    const resize = () => fit(renderer, camera, canvas, null, 0.6);
    resize(); onResize(resize);
    const load = document.getElementById("exploreLoad"); if (load) load.remove();
    const { kick } = loop(canvas, (dt, t) => {
      if (!REDUCED) { st.yaw += st.vy; st.vy *= 0.93; if (Math.abs(st.vy) < 0.0005) st.yaw += dt * 0.07; }
      cur += (target - cur) * Math.min(1, dt * 3); curDist += (dist - curDist) * Math.min(1, dt * 3);
      const d = curDist * (camera.aspect < 1 ? 1.35 : 1);
      camera.position.set(Math.sin(st.yaw) * d * Math.cos(st.pitch), cur + 4 + Math.sin(st.pitch) * d, Math.cos(st.yaw) * d * Math.cos(st.pitch));
      camera.lookAt(0, cur, 0);
      bands.forEach((b) => { const to = b.id === sel ? 0.42 + 0.1 * Math.sin(t * 3) : b.id === hover ? 0.26 : 0.06; b.mat.opacity += (to - b.mat.opacity) * Math.min(1, dt * 6); });
      renderer.render(scene, camera);
    });
  });
}

/* =========================================================
   3. VIEWS — from a chosen level
   ========================================================= */
function views() {
  const canvas = document.getElementById("viewGL");
  if (!canvas) return;
  whenNear(canvas, () => {
    const renderer = makeRenderer(canvas);
    const camera = new THREE.PerspectiveCamera(58, 1, 0.05, 4000);
    const W = buildWorld(renderer, { time: "sunset" });
    W.scene.add(camera);
    // the balcony in front of you: slab edge, glass balustrade, handrail
    const fg = new THREE.Group(); camera.add(fg);
    const whiteM = new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.5 });
    const glassM = new THREE.MeshStandardMaterial({ color: 0xb9d4dc, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.4, depthWrite: false });
    const slab = new THREE.Mesh(new THREE.BoxGeometry(8, 0.06, 1.2), whiteM); slab.position.set(0, -1.02, -1.35); fg.add(slab);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(8, 0.5), glassM); pane.position.set(0, -0.82, -1.62); fg.add(pane);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(8, 0.025, 0.04), new THREE.MeshStandardMaterial({ color: 0xd8d2c6, metalness: 0.7, roughness: 0.25 })); rail.position.set(0, -0.56, -1.62); fg.add(rail);
    // where you stand, by direction: the tower, which way you face, how far down you look
    const DIRS = {
      sea: { tower: -1, dir: new THREE.Vector3(-0.3, 0, 1).normalize(), down: 0.12 },
      coast: { tower: 1, dir: new THREE.Vector3(1, 0, 0.55).normalize(), down: 0.1 },
      city: { tower: -1, dir: new THREE.Vector3(-0.3, 0, -1).normalize(), down: 0.1 }
    };
    let level = 25, lvCur = 25, dirName = "sea", snap = true;
    const st = { yaw: 0, vy: 0, moved: 0, ymin: -0.7, ymax: 0.7 };
    drag(canvas, st);
    const pos = new THREE.Vector3(), look = new THREE.Vector3(), posCur = new THREE.Vector3(), lookCur = new THREE.Vector3();
    function aim() {
      const d = DIRS[dirName], y = lvCur * LH + 0.28, k = 1 - 0.12 * y / H, reach = SX * k * 1.12;
      pos.set(d.tower * GAP + d.dir.x * reach, y, d.dir.z * reach);
      const a = Math.atan2(d.dir.x, d.dir.z) + st.yaw;
      look.set(pos.x + Math.sin(a) * 100, y - Math.tan(d.down) * 100, pos.z + Math.cos(a) * 100);
    }
    document.addEventListener("somerset:viewset", (e) => {
      const o = e.detail || {};
      if (o.level) level = o.level;
      if (o.dir) { dirName = o.dir; st.yaw = 0; st.vy = 0; snap = true; }
      if (o.time) W.setTime(o.time);
      kick();
    });
    const resize = () => fit(renderer, camera, canvas, null, 0.8);
    resize(); onResize(resize);
    const { kick } = loop(canvas, (dt, t) => {
      lvCur += (level - lvCur) * Math.min(1, dt * 2.5);
      if (!REDUCED) { st.yaw += st.vy; st.vy *= 0.9; st.yaw = Math.max(st.ymin, Math.min(st.ymax, st.yaw)); }
      aim();
      if (snap) { posCur.copy(pos); lookCur.copy(look); snap = false; }
      posCur.lerp(pos, Math.min(1, dt * 4)); lookCur.lerp(look, Math.min(1, dt * 4));
      camera.position.copy(posCur); camera.lookAt(lookCur);
      W.update(dt, t);
      renderer.render(W.scene, camera);
    });
  });
}

/* =========================================================
   4. PLAN — the selected residence in 3D
   ========================================================= */
function plan() {
  const canvas = document.getElementById("planGL");
  if (!canvas || !P) return;
  let ctx = null;
  document.addEventListener("somerset:view", (e) => { if (e.detail === "3d") { if (!ctx) ctx = build(); ctx.show(S.current && S.current()); } });
  document.addEventListener("somerset:plan", () => { if (ctx && !canvas.hidden) ctx.show(S.current()); });
  document.addEventListener("somerset:room", (e) => { if (ctx) ctx.highlight(e.detail); });

  function build() {
    const renderer = makeRenderer(canvas, true);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !LOW; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.5, 2000);
    scene.environment = skyEnv(renderer, timeState("day")).texture;
    scene.add(new THREE.HemisphereLight(0xf4f6ff, 0xd9cfbd, 0.75));
    renderer.toneMappingExposure = 0.92;
    const sun = new THREE.DirectionalLight(0xfff1dc, 2.0); sun.position.set(-30, 60, -45); sun.castShadow = renderer.shadowMap.enabled;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 200 }); sun.shadow.bias = -0.0005;
    scene.add(sun);
    const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.ShadowMaterial({ opacity: 0.12 })); shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.position.y = -0.62; shadowFloor.receiveShadow = true; scene.add(shadowFloor);
    const seaStrip = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(64, 256, (g) => {
      const gr = g.createLinearGradient(0, 256, 0, 0); gr.addColorStop(0, "rgba(78,150,180,.55)"); gr.addColorStop(1, "rgba(78,150,180,0)");
      g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
      g.strokeStyle = "rgba(255,255,255,.4)"; for (let y = 30; y < 256; y += 28) { g.beginPath(); for (let x = 0; x <= 64; x += 4) g.lineTo(x, y + Math.sin(x / 6 + y) * 2); g.stroke(); }
    }) }));
    seaStrip.rotation.x = -Math.PI / 2; seaStrip.position.y = -0.64; scene.add(seaStrip);
    const unit = new THREE.Group(); scene.add(unit);

    // floor finishes
    const wood = canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { const v = 206 + Math.floor(rand() * 18); g.fillStyle = "rgb(" + v + "," + (v - 30) + "," + (v - 66) + ")"; g.fillRect(0, i * 32, w, 32); g.fillStyle = "rgba(120,90,60,.22)"; g.fillRect(0, i * 32, w, 1.2); g.fillRect(rand() * w, i * 32, 1.2, 32); } });
    const tile = canvasTex(256, 256, (g, w, h) => { g.fillStyle = "#e4e1db"; g.fillRect(0, 0, w, h); g.strokeStyle = "rgba(140,135,125,.55)"; g.lineWidth = 2; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } });
    const teak = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 16; i++) { const v = 172 + Math.floor(rand() * 20); g.fillStyle = "rgb(" + v + "," + (v - 40) + "," + (v - 80) + ")"; g.fillRect(i * 16, 0, 15, h); } });
    [wood, tile, teak].forEach((t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; });
    const FLOOR = { live: wood, bed: wood, kit: tile, bath: tile, svc: tile, out: teak };
    const TILE = { live: 6, bed: 6, kit: 4, bath: 4, svc: 4, out: 4 };

    const WH = 4.8, DOORH = 7, INT = 0.42;   // a cutaway: walls cut at 4.8 ft so the rooms read from above
    const wallSide = new THREE.MeshStandardMaterial({ color: 0xfbfaf7, roughness: 0.85 });
    const wallExt = new THREE.MeshStandardMaterial({ color: 0xeeeae2, roughness: 0.8 });
    const wallTop = new THREE.MeshStandardMaterial({ color: 0x2a2926, roughness: 0.9 });
    const glassM = new THREE.MeshStandardMaterial({ color: 0xbfdbe4, transparent: true, opacity: 0.28, roughness: 0.04, metalness: 0.3, depthWrite: false });
    const frameM = new THREE.MeshStandardMaterial({ color: 0x3a3a38, metalness: 0.6, roughness: 0.35 });
    const M = {
      oak: new THREE.MeshStandardMaterial({ color: 0xcdb898, roughness: 0.7 }),
      walnut: new THREE.MeshStandardMaterial({ color: 0x7a5a40, roughness: 0.6 }),
      fabric: new THREE.MeshStandardMaterial({ color: 0xd9d1c4, roughness: 0.95 }),
      linen: new THREE.MeshStandardMaterial({ color: 0xfbfaf6, roughness: 0.95 }),
      accent: new THREE.MeshStandardMaterial({ color: 0xb4976a, roughness: 0.85 }),
      white: new THREE.MeshStandardMaterial({ color: 0xfdfdfc, roughness: 0.3 }),
      stone: new THREE.MeshStandardMaterial({ color: 0x3b3936, roughness: 0.35 }),
      marble: new THREE.MeshStandardMaterial({ color: 0xf1eee8, roughness: 0.2 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xc8cacb, metalness: 0.8, roughness: 0.3 }),
      black: new THREE.MeshStandardMaterial({ color: 0x1d1d1d, roughness: 0.4 }),
      mirror: new THREE.MeshStandardMaterial({ color: 0xdfe7ea, metalness: 1, roughness: 0.05 }),
      leaf: new THREE.MeshStandardMaterial({ color: 0x5f8a54, roughness: 0.9 }),
      pot: new THREE.MeshStandardMaterial({ color: 0xc9b9a0, roughness: 0.8 }),
      slab: new THREE.MeshStandardMaterial({ color: 0xf2efe9, roughness: 0.9 })
    };
    let floors = [], ox = 0, oz = 0, size = 40;
    const sh = (m) => { m.castShadow = true; m.receiveShadow = true; return m; };
    function box(w, h, d, mat, x, y, z, parent) { const b = sh(new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.01, w), Math.max(0.01, h), Math.max(0.01, d)), mat)); b.position.set(x, y, z); (parent || unit).add(b); return b; }
    const X = (x) => ox + x, Z = (y) => oz + y;   // plan feet → scene
    function wallBox(r, y0, y1, ext) {
      const side = ext ? wallExt : wallSide;
      const m = sh(new THREE.Mesh(new THREE.BoxGeometry(r.w, y1 - y0, r.h), [side, side, wallTop, side, side, side]));
      m.position.set(X(r.x + r.w / 2), (y0 + y1) / 2, Z(r.y + r.h / 2)); unit.add(m); return m;
    }
    const opening = (a, at, s, e, t) => a === "h" ? { x: s, y: at - t / 2, w: e - s, h: t } : { x: at - t / 2, y: s, w: t, h: e - s };

    function furniture3d(o) {
      if (o.k === "round") { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(o.r, o.r, 0.1, 20), M.marble)); c.position.set(X(o.cx), 1.6, Z(o.cy)); unit.add(c); box(0.2, 1.55, 0.2, M.black, X(o.cx), 0.78, Z(o.cy)); return; }
      if (o.k === "plant") { const p = sh(new THREE.Mesh(new THREE.CylinderGeometry(o.r * 0.7, o.r * 0.55, 1.4, 14), M.pot)); p.position.set(X(o.cx), 0.7, Z(o.cy)); unit.add(p); const l = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(o.r * 1.25, 1), M.leaf)); l.position.set(X(o.cx), 2.3, Z(o.cy)); unit.add(l); return; }
      const cx = X(o.x + o.w / 2), cz = Z(o.y + o.h / 2), wall = { N: "S", S: "N", W: "E", E: "W" }[o.face];
      const horiz = wall === "N" || wall === "S";
      const along = horiz ? o.w : o.h, deep = horiz ? o.h : o.w;
      // a point on the wall side of the item, d feet in from its back
      const back = (d) => wall === "N" ? [cx, Z(o.y) + d] : wall === "S" ? [cx, Z(o.y + o.h) - d] : wall === "W" ? [X(o.x) + d, cz] : wall === "E" ? [X(o.x + o.w) - d, cz] : [cx, cz];
      const bx = (a, h, d, mat, px, py, pz) => horiz ? box(a, h, d, mat, px, py, pz) : box(d, h, a, mat, px, py, pz);
      switch (o.k) {
        case "bed": {
          box(o.w, 1.1, o.h, M.oak, cx, 0.55, cz); box(o.w - 0.2, 0.7, o.h - 0.2, M.linen, cx, 1.45, cz);
          const hb = back(0.2); bx(along, 3.6, 0.4, M.fabric, hb[0], 1.8, hb[1]);
          const np = o.single ? 1 : 2;
          for (let i = 0; i < np; i++) { const off = (i - (np - 1) / 2) * (along / np), pp = back(1.2); bx(along / np - 0.6, 0.45, 1.2, M.linen, pp[0] + (horiz ? off : 0), 2.0, pp[1] + (horiz ? 0 : off)); }
          const ft = back(deep * 0.82); bx(along - 0.1, 0.12, deep * 0.3, M.accent, ft[0], 1.86, ft[1]);
          break;
        }
        case "side": box(o.w, 1.8, o.h, M.walnut, cx, 0.9, cz); break;
        case "robe": box(o.w, 7.2, o.h, M.oak, cx, 3.6, cz); break;
        case "sofa": {
          box(o.w, 1.4, o.h, M.fabric, cx, 0.7, cz);
          const b = back(0.35); bx(along, 2.7, 0.7, M.fabric, b[0], 1.35, b[1]);
          [-1, 1].forEach((s) => { bx(0.6, 2, deep, M.fabric, horiz ? cx + s * (along / 2 - 0.3) : cx, 1, horiz ? cz : cz + s * (along / 2 - 0.3)); });
          break;
        }
        case "table": box(o.w, 1.3, o.h, M.walnut, cx, 0.65, cz); break;
        case "console": box(o.w, 2.6, o.h, M.walnut, cx, 1.3, cz); break;
        case "tv": { box(o.w, 1.6, o.h, M.walnut, cx, 0.8, cz); const b = back(0.15); bx(along * 0.85, 2.6, 0.12, M.black, b[0], 3.4, b[1]); break; }
        case "dining": {
          box(o.w, 0.16, o.h, o.out ? M.oak : M.marble, cx, 2.45, cz); box(0.5, 2.3, 0.5, M.black, cx, 1.15, cz);
          const hz = o.w >= o.h, n = o.seats || 6, per = Math.max(1, Math.round((n - 2) / 2));
          const chair = (x, z) => { box(1.3, 1.4, 1.3, M.oak, x, 0.7, z); box(1.4, 0.2, 1.4, M.fabric, x, 1.5, z); };
          for (let k = 0; k < per; k++) {
            const t = (k + 0.5) / per;
            if (hz) { chair(X(o.x + o.w * t), Z(o.y) - 0.85); chair(X(o.x + o.w * t), Z(o.y + o.h) + 0.85); }
            else { chair(X(o.x) - 0.85, Z(o.y + o.h * t)); chair(X(o.x + o.w) + 0.85, Z(o.y + o.h * t)); }
          }
          if (n >= 6) { if (hz) { chair(X(o.x) - 0.85, cz); chair(X(o.x + o.w) + 0.85, cz); } else { chair(cx, Z(o.y) - 0.85); chair(cx, Z(o.y + o.h) + 0.85); } }
          break;
        }
        case "counter": box(o.w, 2.85, o.h, M.white, cx, 1.425, cz); box(o.w + 0.05, 0.14, o.h + 0.05, M.stone, cx, 2.92, cz); break;
        case "fridge": box(o.w, 6.6, o.h, M.steel, cx, 3.3, cz); break;
        case "hob": box(o.w, 0.05, o.h, M.black, cx, 3.02, cz); break;
        case "sink": box(o.w, 0.05, o.h, M.steel, cx, 3.02, cz); break;
        case "vanity": { box(o.w, 2.8, o.h, M.white, cx, 1.4, cz); box(o.w + 0.05, 0.1, o.h + 0.05, M.marble, cx, 2.85, cz); const b = back(0.06); bx(along * 0.9, 2.6, 0.06, M.mirror, b[0], 4.6, b[1]); break; }
        case "wc": { box(o.w * 0.7, 1.4, o.h * 0.7, M.white, cx, 0.7, cz); const b = back(0.35); bx(along * 0.85, 2.6, 0.6, M.white, b[0], 1.3, b[1]); break; }
        case "shower": { box(o.w, 0.18, o.h, M.white, cx, 0.09, cz); const g = new THREE.Mesh(new THREE.BoxGeometry(o.w, 6.6, o.h), glassM); g.position.set(cx, 3.4, cz); unit.add(g); break; }
        case "tub": box(o.w, 1.8, o.h, M.white, cx, 0.9, cz); box(o.w - 0.5, 0.05, o.h - 0.5, M.marble, cx, 1.82, cz); break;
        case "washer": box(o.w, 2.8, o.h, M.white, cx, 1.4, cz); break;
        case "lounger": box(o.w, 0.9, o.h, M.oak, cx, 0.45, cz); box(o.w - 0.2, 0.25, o.h * 0.6, M.linen, cx, 1.0, Z(o.y + o.h * 0.65)); break;
        default: break;
      }
    }

    function show(p) {
      if (!p) return;
      unit.clear(); floors = [];
      ox = -p.w / 2; oz = -p.h / 2; size = Math.max(p.w, p.h);
      seaStrip.scale.set(p.w * 2.2, size * 1.2, 1); seaStrip.position.z = oz - size * 0.6;
      p.rooms.forEach((r, i) => {
        const [name, kind, x, y, w, h] = r;
        const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
        for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * w / TILE[kind], uv.getY(j) * h / TILE[kind]);
        const m = new THREE.MeshStandardMaterial({ map: FLOOR[kind], roughness: kind === "bath" || kind === "kit" ? 0.35 : 0.7, emissive: 0xb4976a, emissiveIntensity: 0 });
        const f = new THREE.Mesh(g, m); f.rotation.x = -Math.PI / 2; f.position.set(X(x + w / 2), 0.02, Z(y + h / 2)); f.receiveShadow = true;
        f.userData = { i, name }; unit.add(f); floors.push(f);
      });
      box(p.w + 1.5, 0.6, p.h + 1.5, M.slab, 0, -0.31, 0);
      P.walls(p).forEach((wl) => { wallBox(P.rect(wl), 0, WH, wl.ext); });
      p.doors.forEach((d) => {
        if (d.a === "h" && d.at === p.bal) return; // the glass line handles itself
        const ext = (d.a === "v" && (d.at === 0 || d.at === p.w)) || (d.a === "h" && d.at === p.h);
        if (WH > DOORH) wallBox(opening(d.a, d.at, d.s, d.e, ext ? P.EXT : INT), DOORH, WH, ext);   // lintel, when walls are full height
        if (d.t === "door" || d.t === "entry") {
          const L = d.e - d.s - 0.15, hp = d.hinge === "e" ? d.e : d.s, sg = d.hinge === "e" ? -1 : 1;
          let hx, hz, c, o;
          if (d.a === "h") { hx = hp; hz = d.at; c = [sg, 0]; o = [0, d.sw]; } else { hx = d.at; hz = hp; c = [0, sg]; o = [d.sw, 0]; }
          const th = 1.15, dx = c[0] * Math.cos(th) + o[0] * Math.sin(th), dz = c[1] * Math.cos(th) + o[1] * Math.sin(th);
          const leaf = box(L, Math.min(DOORH, WH) - 0.1, 0.14, d.t === "entry" ? M.walnut : M.white, X(hx + dx * L / 2), (Math.min(DOORH, WH) - 0.1) / 2, Z(hz + dz * L / 2));
          leaf.rotation.y = -Math.atan2(dz, dx);
        } else if (d.t === "slide") {
          const L = d.e - d.s;
          if (d.a === "h") box(L * 0.55, DOORH - 0.1, 0.12, M.oak, X(d.s + L * 0.3), (DOORH - 0.1) / 2, Z(d.at) + 0.18);
          else box(0.12, DOORH - 0.1, L * 0.55, M.oak, X(d.at) + 0.18, (DOORH - 0.1) / 2, Z(d.s + L * 0.3));
        }
      });
      p.windows.forEach((w) => {
        const r = opening(w.a, w.at, w.s, w.e, P.EXT);
        wallBox(r, 0, 1.2, true);
        const g = new THREE.Mesh(new THREE.BoxGeometry(w.a === "h" ? r.w : 0.08, WH - 1.2, w.a === "h" ? 0.08 : r.h), glassM);
        g.position.set(X(r.x + r.w / 2), 1.2 + (WH - 1.2) / 2, Z(r.y + r.h / 2)); unit.add(g);
        box(w.a === "h" ? r.w : 0.14, 0.1, w.a === "h" ? 0.14 : r.h, frameM, X(r.x + r.w / 2), WH - 0.05, Z(r.y + r.h / 2));
      });
      // the glass wall onto the balcony, with slim mullions and a head
      const gl = new THREE.Mesh(new THREE.BoxGeometry(p.w, WH, 0.1), glassM); gl.position.set(0, WH / 2, Z(p.bal)); unit.add(gl);
      box(p.w + P.EXT, 0.12, 0.3, frameM, 0, WH - 0.06, Z(p.bal));
      const nm = Math.max(2, Math.round(p.w / 5));
      for (let i = 0; i <= nm; i++) box(0.18, WH, 0.22, frameM, X(i * p.w / nm), WH / 2, Z(p.bal));
      // the balcony balustrade
      const bal = p.rooms.find((r) => r[1] === "out");
      if (bal) {
        const rail = (len, x, z, rot) => { const g = new THREE.Group(); const gp = new THREE.Mesh(new THREE.BoxGeometry(len, 3.4, 0.06), glassM); gp.position.y = 1.9; g.add(gp); box(len, 0.12, 0.22, frameM, 0, 3.6, 0, g); box(len, 0.2, 0.3, wallExt, 0, 0.1, 0, g); g.position.set(x, 0, z); g.rotation.y = rot || 0; unit.add(g); };
        rail(p.w, 0, Z(0) + 0.1);
        rail(bal[5], X(0) + 0.1, Z(bal[5] / 2), Math.PI / 2);
        rail(bal[5], X(p.w) - 0.1, Z(bal[5] / 2), Math.PI / 2);
      }
      P.furniture(p).items.forEach(furniture3d);
      st.yaw = -0.4; st.pitch = 0.95;
      canvas.__w = 0; resize(); kick();
    }
    function highlight(i) { floors.forEach((f) => { const on = f.userData.i === i; f.material.color.set(on ? 0xf0c98a : 0xffffff); f.material.emissiveIntensity = on ? 0.35 : 0; }); kick(); }
    const st = { yaw: -0.4, vy: 0, pitch: 0.95, pmin: 0.35, pmax: 1.4, moved: 0 };
    drag(canvas, st);
    const ray = new THREE.Raycaster(), v = new THREE.Vector2();
    canvas.addEventListener("click", (e) => {
      if (st.moved > 8) return;
      const r = canvas.getBoundingClientRect();
      v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
      ray.setFromCamera(v, camera);
      const hit = ray.intersectObjects(floors, false)[0];
      if (hit) document.dispatchEvent(new CustomEvent("somerset:roompick", { detail: hit.object.userData.i }));
    });
    const resize = () => fit(renderer, camera, canvas, null, 0.5);
    onResize(resize);
    const { kick } = loop(canvas, (dt) => {
      if (!REDUCED) { st.yaw += st.vy; st.vy *= 0.92; if (Math.abs(st.vy) < 0.0005) st.yaw += dt * 0.05; }
      const d = Math.max(size, 34) * (camera.aspect < 1 ? 2.7 : 1.95);
      camera.position.set(Math.sin(st.yaw) * d * Math.cos(st.pitch), Math.sin(st.pitch) * d, Math.cos(st.yaw) * d * Math.cos(st.pitch));
      camera.lookAt(0, 0, -size * 0.04);
      renderer.render(scene, camera);
    });
    return { show, highlight };
  }
}

/* ---------------- go ---------------- */
if (B.tier === "none") {
  const l = document.getElementById("exploreLoad");
  if (l) l.textContent = "3D isn't available on this device. The list shows every zone.";
  const vz = document.getElementById("viewZone"); if (vz) vz.textContent = "3D isn't available on this device";
} else {
  [hero, explore, views, plan].forEach((fn) => { try { fn(); } catch (e) { console.warn(e); } });
}
