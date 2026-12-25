/* ============================================================
   UMRAH — animated scenes (plain 2D canvas, no WebGL)
   ------------------------------------------------------------
   1. The Kaaba at night: Masjid al-Haram, its minarets and the
      clock tower behind, and pilgrims circling in Tawaf,
      anticlockwise, the near ones passing in front.
   2. The Prophet's Mosque ﷺ in Madinah: the green dome, the
      minarets, pigeons, and the courtyard umbrellas opening.
   Both are drawn from code (no photos), render only while on
   screen, and hold a still frame for reduced motion.
   ============================================================ */
(function () {
  "use strict";
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SMALL = Math.min(screen.width, screen.height) < 700;
  var DPR = Math.min(window.devicePixelRatio || 1, SMALL ? 1.6 : 2);

  var seed = 7;
  function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
  function off(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }

  /* Run a scene only while its canvas is visible and the tab is open. */
  function runner(canvas, frame) {
    var on = false, raf = 0, last = 0;
    function tick(t) {
      raf = 0;
      if (!on || document.hidden) return;
      var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016; last = t;
      frame(dt, t / 1000);
      if (!REDUCED) raf = requestAnimationFrame(tick);
    }
    function go() { if (on && !raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; go(); }, { rootMargin: "100px" }).observe(canvas);
    else { on = true; go(); }
    document.addEventListener("visibilitychange", go);
    return { kick: function () { if (REDUCED) { on = true; } go(); } };
  }
  function sizeTo(canvas) {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    var W = Math.round(w * DPR), H = Math.round(h * DPR);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; return true; }
    return false;
  }
  // a filled crescent, horns up, like the finials on the minarets
  function crescent(c, x, y, r, col) {
    c.save(); c.fillStyle = col; c.beginPath();
    c.arc(x, y, r, -0.35, Math.PI + 0.35, false);                 // outer edge, through the bottom
    c.arc(x, y - r * 0.42, r * 0.86, Math.PI + 0.1, -0.1, true);  // inner edge, back again
    c.closePath(); c.fill(); c.restore();
  }
  function stars(g, w, h, n, maxY) {
    var list = [];
    for (var i = 0; i < n; i++) list.push({ x: rnd() * w, y: Math.pow(rnd(), 1.4) * maxY, r: (rnd() * 1.1 + 0.3) * DPR, p: rnd() * 6.28, s: 0.6 + rnd() * 1.8 });
    return list;
  }

  /* =========================================================
     1. THE KAABA AT NIGHT
     ========================================================= */
  function kaaba() {
    var cv = document.getElementById("kaabaGL");
    if (!cv || !cv.getContext) return;
    var g = cv.getContext("2d");
    var W, H, bg, kb, starList = [], walkers = [], birds = [], motes = [];
    var cx, fy, RX, RY, KS, mx = 0, my = 0, tmx = 0, tmy = 0;
    var COUNT = REDUCED ? 900 : SMALL ? 900 : 1700;

    function layout() {
      sizeTo(cv); W = cv.width; H = cv.height;
      var portrait = H > W;
      cx = W * (portrait ? 0.5 : 0.62);
      // centre of the mataf floor; on phones it sits below the headline and buttons
      fy = portrait ? H - Math.min(H * 0.2, 150 * DPR) : H * 0.73;
      RX = Math.min(W * (portrait ? 0.74 : 0.4), H * 0.95);
      RY = RX * (portrait ? 0.3 : 0.26);
      KS = RX * (portrait ? 0.3 : 0.24);             // Kaaba size
      seed = 11;
      starList = stars(g, W, H, portrait ? 160 : 260, H * 0.45);
      paintBackground(); paintKaaba();
      walkers = [];
      for (var i = 0; i < COUNT; i++) {
        var r = 0.3 + Math.pow(rnd(), 0.75) * 0.72;
        var tone = rnd();
        walkers.push({
          r: r, a: rnd() * 6.283, w: (0.1 + rnd() * 0.06) / (0.6 + r * 0.6),
          c: tone < 0.6 ? "#f4f1ea" : tone < 0.84 ? "#1b1b1f" : ["#2f6b52", "#c9b48a", "#6b4a3a", "#3a4a6b"][Math.floor(rnd() * 4)],
          p: rnd() * 6.28, z: 0.85 + rnd() * 0.3, h: rnd() < 0.55 ? "#3b2b20" : rnd() < 0.5 ? "#f4f1ea" : "#1b1b1f"
        });
      }
      motes = [];
      for (var j = 0; j < 60; j++) motes.push({ x: rnd() * W, y: H * (0.2 + rnd() * 0.6), v: 4 + rnd() * 10, p: rnd() * 6.28, r: (0.6 + rnd()) * DPR });
      birds = [];
      for (var b = 0; b < 7; b++) birds.push({ x: rnd() * W, y: H * (0.12 + rnd() * 0.2), v: (14 + rnd() * 18) * DPR, f: rnd() * 6.28, s: (3 + rnd() * 3) * DPR });
    }

    /* everything that doesn't move, painted once per resize */
    function paintBackground() {
      bg = off(W, H); var b = bg.getContext("2d");
      var sky = b.createLinearGradient(0, 0, 0, fy);
      sky.addColorStop(0, "#03070d"); sky.addColorStop(0.45, "#071420"); sky.addColorStop(0.8, "#12302d"); sky.addColorStop(1, "#3a3a2a");
      b.fillStyle = sky; b.fillRect(0, 0, W, H);
      // the moon, a thin crescent
      var mxp = W * 0.86, myp = H * 0.16, mr = Math.min(W, H) * 0.045;
      var halo = b.createRadialGradient(mxp, myp, 0, mxp, myp, mr * 5); halo.addColorStop(0, "rgba(255,240,200,.22)"); halo.addColorStop(1, "rgba(255,240,200,0)");
      b.fillStyle = halo; b.fillRect(mxp - mr * 5, myp - mr * 5, mr * 10, mr * 10);
      var moon = off(Math.ceil(mr * 3), Math.ceil(mr * 3)), m = moon.getContext("2d");
      m.fillStyle = "#fff4d4"; m.beginPath(); m.arc(mr * 1.5, mr * 1.5, mr, 0, 6.283); m.fill();
      m.globalCompositeOperation = "destination-out"; m.beginPath(); m.arc(mr * 1.5 + mr * 0.42, mr * 1.5 - mr * 0.18, mr * 0.9, 0, 6.283); m.fill();
      b.drawImage(moon, mxp - mr * 1.5, myp - mr * 1.5);

      // the clock tower, far behind
      var tx = cx + RX * 0.55, base = fy - RY * 1.6, th = H * 0.62;
      b.fillStyle = "#0b1519";
      b.fillRect(tx - th * 0.16, base - th * 0.32, th * 0.32, th * 0.32);
      b.fillRect(tx - th * 0.1, base - th * 0.62, th * 0.2, th * 0.32);
      b.fillRect(tx - th * 0.075, base - th * 0.78, th * 0.15, th * 0.17);
      b.beginPath(); b.moveTo(tx - th * 0.05, base - th * 0.78); b.lineTo(tx, base - th * 0.95); b.lineTo(tx + th * 0.05, base - th * 0.78); b.fill();
      b.fillRect(tx - th * 0.004, base - th * 1.02, th * 0.008, th * 0.08);
      // its four lit floors and the clock
      b.fillStyle = "rgba(255,226,170,.16)";
      for (var fl = 0; fl < 26; fl++) b.fillRect(tx - th * 0.095, base - th * 0.32 - fl * th * 0.011, th * 0.19, th * 0.0035);
      var cr = th * 0.06, cyc = base - th * 0.69;
      var cg = b.createRadialGradient(tx, cyc, 0, tx, cyc, cr * 3); cg.addColorStop(0, "rgba(220,255,235,.35)"); cg.addColorStop(1, "rgba(220,255,235,0)");
      b.fillStyle = cg; b.fillRect(tx - cr * 3, cyc - cr * 3, cr * 6, cr * 6);
      b.fillStyle = "#f2fff6"; b.beginPath(); b.arc(tx, cyc, cr, 0, 6.283); b.fill();
      b.strokeStyle = "#2b8a5e"; b.lineWidth = cr * 0.16; b.stroke();
      b.strokeStyle = "#0b1519"; b.lineWidth = cr * 0.12;
      b.beginPath(); b.moveTo(tx, cyc); b.lineTo(tx + cr * 0.5, cyc - cr * 0.55); b.moveTo(tx, cyc); b.lineTo(tx, cyc + cr * 0.7); b.stroke();

      // the mosque: two storeys of lit arches across the width
      var ay = fy - RY * 1.25, ah = H * 0.12;
      b.fillStyle = "#101b1c"; b.fillRect(0, ay - ah, W, ah + RY * 0.4);
      var archW = Math.max(11 * DPR, W / 64);
      for (var row = 0; row < 2; row++) {
        var ry = ay - ah + row * ah * 0.5 + ah * 0.1, rh = ah * 0.3;
        for (var x = -archW * 0.5; x < W + archW; x += archW) {
          var lit = b.createLinearGradient(0, ry, 0, ry + rh);
          lit.addColorStop(0, "rgba(255,214,150,.26)"); lit.addColorStop(1, "rgba(255,190,110,.06)");
          b.fillStyle = lit;
          b.beginPath(); b.moveTo(x + archW * 0.18, ry + rh); b.lineTo(x + archW * 0.18, ry + rh * 0.42);
          b.quadraticCurveTo(x + archW * 0.5, ry - rh * 0.12, x + archW * 0.82, ry + rh * 0.42); b.lineTo(x + archW * 0.82, ry + rh); b.fill();
        }
      }
      b.fillStyle = "rgba(255,230,190,.12)"; b.fillRect(0, ay - ah - 2 * DPR, W, 2 * DPR);
      // minarets
      var mins = [0.06, 0.2, 0.33, 0.67, 0.8, 0.94];
      mins.forEach(function (p, i) {
        var x = W * p, h = H * (0.36 + (i % 2) * 0.05), bw = Math.max(5 * DPR, W * 0.009);
        b.fillStyle = "#121f20";
        b.fillRect(x - bw, ay - ah - h * 0.62, bw * 2, h * 0.62);
        b.fillRect(x - bw * 0.75, ay - ah - h * 0.9, bw * 1.5, h * 0.28);
        b.beginPath(); b.moveTo(x - bw * 0.75, ay - ah - h * 0.9); b.lineTo(x, ay - ah - h); b.lineTo(x + bw * 0.75, ay - ah - h * 0.9); b.fill();
        [0.62, 0.9].forEach(function (k) {
          b.fillStyle = "rgba(255,222,160,.9)"; b.fillRect(x - bw * 1.35, ay - ah - h * k, bw * 2.7, 2 * DPR);
          var gl = b.createRadialGradient(x, ay - ah - h * k, 0, x, ay - ah - h * k, bw * 6); gl.addColorStop(0, "rgba(255,220,160,.28)"); gl.addColorStop(1, "rgba(255,220,160,0)");
          b.fillStyle = gl; b.fillRect(x - bw * 6, ay - ah - h * k - bw * 6, bw * 12, bw * 12);
        });
        crescent(b, x, ay - ah - h - bw * 1.2, bw * 0.75, "#e9c879");
      });

      // the mataf: white marble glowing under the lights
      var fl2 = b.createRadialGradient(0, 0, RX * 0.1, 0, 0, RX * 1.25);
      fl2.addColorStop(0, "#fbf7ee"); fl2.addColorStop(0.5, "#d9d4c6"); fl2.addColorStop(0.85, "rgba(150,146,130,.55)"); fl2.addColorStop(1, "rgba(120,118,104,0)");
      b.fillStyle = "#1a2322"; b.fillRect(0, fy - RY * 1.05, W, H);
      b.save(); b.translate(cx, fy); b.scale(1, RY / RX);
      b.fillStyle = fl2; b.beginPath(); b.arc(0, 0, RX * 1.25, 0, 6.283); b.fill();
      b.strokeStyle = "rgba(180,160,120,.18)"; b.lineWidth = 1.2 * DPR;
      for (var k2 = 1; k2 < 7; k2++) { b.beginPath(); b.arc(0, 0, RX * (0.3 + k2 * 0.13), 0, 6.283); b.stroke(); }
      b.restore();
      var fade = b.createLinearGradient(0, fy + RY * 0.6, 0, H);
      fade.addColorStop(0, "rgba(10,18,17,0)"); fade.addColorStop(1, "rgba(7,19,15,.85)");
      b.fillStyle = fade; b.fillRect(0, fy + RY * 0.6, W, H);
    }

    /* the Kaaba itself: two faces and the roof, the gold band and the door */
    var K = {};
    function paintKaaba() {
      var s = KS, fw = s * 1.0, sw = s * 0.62, kh = s * 1.12, skew = s * 0.2;
      var pad = s * 0.4;
      kb = off(Math.ceil(fw + sw + pad * 2), Math.ceil(kh + skew + pad * 2));
      var k = kb.getContext("2d");
      var x0 = pad, y0 = pad + skew;                 // top-left of the front face
      K = { w: kb.width, h: kb.height, ox: x0 + fw * 0.55, oy: y0 + kh, fw: fw, sw: sw, kh: kh, skew: skew, x0: x0, y0: y0 };
      // front face
      var fg = k.createLinearGradient(x0, 0, x0 + fw, 0);
      fg.addColorStop(0, "#151517"); fg.addColorStop(0.5, "#0b0b0d"); fg.addColorStop(1, "#121214");
      k.fillStyle = fg; k.fillRect(x0, y0, fw, kh);
      // side face (in shade)
      k.fillStyle = "#070708";
      k.beginPath(); k.moveTo(x0 + fw, y0); k.lineTo(x0 + fw + sw, y0 - skew); k.lineTo(x0 + fw + sw, y0 + kh - skew); k.lineTo(x0 + fw, y0 + kh); k.closePath(); k.fill();
      // roof
      k.fillStyle = "#1d1d20";
      k.beginPath(); k.moveTo(x0, y0); k.lineTo(x0 + sw, y0 - skew); k.lineTo(x0 + fw + sw, y0 - skew); k.lineTo(x0 + fw, y0); k.closePath(); k.fill();
      // faint woven pattern on the kiswah
      k.strokeStyle = "rgba(255,255,255,.035)"; k.lineWidth = 1;
      for (var yy = y0 + kh * 0.36; yy < y0 + kh; yy += s * 0.06) { k.beginPath(); k.moveTo(x0, yy); k.lineTo(x0 + fw, yy); k.stroke(); }
      // the gold band (hizam), front and side
      var by = y0 + kh * 0.2, bh = kh * 0.1;
      var gold = k.createLinearGradient(0, by, 0, by + bh);
      gold.addColorStop(0, "#f7dc95"); gold.addColorStop(0.5, "#c99b45"); gold.addColorStop(1, "#8a6526");
      k.fillStyle = gold; k.fillRect(x0, by, fw, bh);
      k.beginPath(); k.moveTo(x0 + fw, by); k.lineTo(x0 + fw + sw, by - skew); k.lineTo(x0 + fw + sw, by + bh - skew); k.lineTo(x0 + fw, by + bh); k.closePath();
      k.globalAlpha = 0.7; k.fill(); k.globalAlpha = 1;
      // flowing script-like ornament on the band (decorative, not text)
      k.strokeStyle = "rgba(40,24,6,.55)"; k.lineWidth = Math.max(1, s * 0.008);
      for (var ox = x0 + s * 0.03; ox < x0 + fw - s * 0.04; ox += s * 0.07) {
        k.beginPath(); k.moveTo(ox, by + bh * 0.72);
        k.bezierCurveTo(ox + s * 0.015, by + bh * 0.1, ox + s * 0.04, by + bh * 0.9, ox + s * 0.055, by + bh * 0.3); k.stroke();
        k.beginPath(); k.arc(ox + s * 0.03, by + bh * 0.25, s * 0.006, 0, 6.283); k.stroke();
      }
      // ornamented panels below the band
      k.strokeStyle = "rgba(214,174,96,.55)"; k.lineWidth = Math.max(1, s * 0.01);
      [0.2, 0.5, 0.8].forEach(function (p) {
        var px = x0 + fw * p, py = by + bh + kh * 0.07;
        k.beginPath(); k.arc(px, py + s * 0.04, s * 0.035, 0, 6.283); k.stroke();
      });
      // the door, raised, in gold
      var dw = fw * 0.2, dh = kh * 0.36, dx = x0 + fw * 0.68, dy = y0 + kh - dh - kh * 0.16;
      var dg = k.createLinearGradient(dx, dy, dx + dw, dy + dh);
      dg.addColorStop(0, "#fde7a8"); dg.addColorStop(0.5, "#d3a650"); dg.addColorStop(1, "#8f6a2a");
      k.fillStyle = dg; k.fillRect(dx, dy, dw, dh);
      k.strokeStyle = "rgba(90,60,14,.7)"; k.lineWidth = Math.max(1, s * 0.006);
      k.strokeRect(dx + dw * 0.1, dy + dh * 0.06, dw * 0.8, dh * 0.88);
      k.beginPath(); k.moveTo(dx + dw / 2, dy + dh * 0.06); k.lineTo(dx + dw / 2, dy + dh * 0.94); k.stroke();
      for (var di = 0; di < 4; di++) { k.beginPath(); k.arc(dx + dw * 0.3, dy + dh * (0.2 + di * 0.2), s * 0.008, 0, 6.283); k.arc(dx + dw * 0.7, dy + dh * (0.2 + di * 0.2), s * 0.008, 0, 6.283); k.stroke(); }
      // the curtain over the door (sitara), embroidered border
      k.fillStyle = "rgba(10,10,12,.0)";
      // the black stone corner, a silver frame glint at the front-left
      k.fillStyle = "#cfd3d6"; k.beginPath(); k.ellipse(x0 + s * 0.02, y0 + kh * 0.86, s * 0.022, s * 0.032, 0, 0, 6.283); k.fill();
      k.fillStyle = "#151515"; k.beginPath(); k.ellipse(x0 + s * 0.02, y0 + kh * 0.86, s * 0.012, s * 0.02, 0, 0, 6.283); k.fill();
      // the marble plinth (shadharwan)
      k.fillStyle = "#e8e2d4"; k.fillRect(x0 - s * 0.01, y0 + kh - s * 0.025, fw + s * 0.02, s * 0.03);
      k.beginPath(); k.moveTo(x0 + fw, y0 + kh - s * 0.025); k.lineTo(x0 + fw + sw, y0 + kh - skew - s * 0.025); k.lineTo(x0 + fw + sw, y0 + kh - skew + s * 0.005); k.lineTo(x0 + fw, y0 + kh + s * 0.005); k.closePath(); k.fillStyle = "#b9b3a6"; k.fill();
    }

    function shine(t) {
      // a slow sweep of light along the gold band and the door
      var s = KS, kx = cx - K.ox, ky = fy - K.oy;
      var p = (t * 0.07) % 1.6 - 0.3;
      var x = kx + K.x0 + K.fw * p, by = ky + K.y0 + K.kh * 0.2;
      var gr = g.createLinearGradient(x - s * 0.15, 0, x + s * 0.15, 0);
      gr.addColorStop(0, "rgba(255,248,220,0)"); gr.addColorStop(0.5, "rgba(255,248,220,.55)"); gr.addColorStop(1, "rgba(255,248,220,0)");
      g.save(); g.beginPath(); g.rect(kx + K.x0, by, K.fw, K.kh * 0.1); g.clip();
      g.fillStyle = gr; g.fillRect(x - s * 0.15, by, s * 0.3, K.kh * 0.1); g.restore();
    }

    function hijr(front) {
      // Hijr Ismail: the low curved wall on the north-west side
      g.save(); g.translate(cx + KS * 0.15, fy - RY * 0.06); g.scale(1, RY / RX);
      g.strokeStyle = front ? "rgba(250,248,240,.95)" : "rgba(235,230,220,.9)"; g.lineWidth = KS * 0.05;
      g.beginPath(); g.arc(KS * 0.7, -KS * 0.25, KS * 0.62, front ? 0 : -1.9, front ? 1.2 : 0); g.stroke();
      g.restore();
    }
    function maqam() {
      var x = cx - KS * 0.55, y = fy + RY * 0.2, r = KS * 0.07;
      var gl = g.createRadialGradient(x, y - r, 0, x, y - r, r * 5); gl.addColorStop(0, "rgba(255,225,150,.5)"); gl.addColorStop(1, "rgba(255,225,150,0)");
      g.fillStyle = gl; g.fillRect(x - r * 5, y - r * 6, r * 10, r * 10);
      g.fillStyle = "#d9b76a"; g.fillRect(x - r * 0.8, y - r * 1.6, r * 1.6, r * 1.6);
      g.beginPath(); g.arc(x, y - r * 1.6, r * 0.8, Math.PI, 0); g.fill();
      g.fillStyle = "rgba(255,255,255,.55)"; g.fillRect(x - r * 0.45, y - r * 1.4, r * 0.9, r * 1.1);
    }

    function drawWalkers(dt, t, far) {
      var base = REDUCED ? 0 : dt;
      for (var i = 0; i < walkers.length; i++) {
        var w = walkers[i];
        if (far) w.a += w.w * base;                 // move once per frame (on the far pass)
        var sa = Math.sin(w.a), ca = Math.cos(w.a);
        if (far ? sa < 0 : sa >= 0) continue;
        var depth = 0.75 + (-sa) * 0.35;             // nearer = bigger
        var x = cx + ca * w.r * RX, y = fy - sa * w.r * RY + Math.sin(t * 5 + w.p) * 0.4 * DPR;
        var sz = DPR * 1.5 * depth * w.z * (RX / 520 / DPR + 0.55);
        g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x - sz * 0.9, y + sz * 0.4, sz * 1.8, sz * 0.5);
        g.fillStyle = "rgba(60,52,40,.35)"; g.fillRect(x - sz * 0.5 + sz * 0.35, y - sz * 2.2, sz * 0.4, sz * 2.4);
        g.fillStyle = w.c; g.fillRect(x - sz * 0.5, y - sz * 2.2, sz * 0.85, sz * 2.4);
        g.fillStyle = w.h; g.fillRect(x - sz * 0.35, y - sz * 2.95, sz * 0.7, sz * 0.75);
      }
    }

    function frame(dt, t) {
      if (sizeTo(cv) || !bg) layout();
      tmx += (mx - tmx) * 0.04; tmy += (my - tmy) * 0.04;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.drawImage(bg, tmx * -8 * DPR, tmy * -4 * DPR, W + 16 * DPR * 0, H);
      // twinkling stars
      for (var i = 0; i < starList.length; i++) {
        var s = starList[i], a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p));
        g.fillStyle = "rgba(255,250,235," + (a * 0.85).toFixed(3) + ")"; g.fillRect(s.x, s.y, s.r, s.r);
      }
      // birds circling over the Haram
      if (!REDUCED) birds.forEach(function (b) {
        b.x += b.v * dt; if (b.x > W + 40) b.x = -40; b.f += dt * 9;
        var wy = Math.sin(b.f) * b.s * 0.6;
        g.strokeStyle = "rgba(230,236,240,.55)"; g.lineWidth = 1.2 * DPR;
        g.beginPath(); g.moveTo(b.x - b.s, b.y + wy); g.quadraticCurveTo(b.x - b.s * 0.4, b.y - b.s * 0.3, b.x, b.y); g.quadraticCurveTo(b.x + b.s * 0.4, b.y - b.s * 0.3, b.x + b.s, b.y + wy); g.stroke();
      });
      // light from above onto the Kaaba
      var beam = g.createRadialGradient(cx, fy - KS * 0.6, 0, cx, fy - KS * 0.6, RX * 0.9);
      beam.addColorStop(0, "rgba(255,246,220,.16)"); beam.addColorStop(1, "rgba(255,246,220,0)");
      g.fillStyle = beam; g.fillRect(cx - RX, fy - RX, RX * 2, RX * 2);
      // far side of the Tawaf, then the Kaaba, then the near side
      drawWalkers(dt, t, true);
      hijr(false);
      g.fillStyle = "rgba(0,0,0,.25)"; g.beginPath(); g.ellipse(cx + KS * 0.2, fy + KS * 0.02, KS * 0.95, KS * 0.16, 0, 0, 6.283); g.fill();
      g.drawImage(kb, cx - K.ox, fy - K.oy);
      shine(t);
      maqam();
      hijr(true);
      drawWalkers(dt, t, false);
      // drifting light in the air
      if (!REDUCED) motes.forEach(function (m) {
        m.y -= m.v * dt * DPR * 0.4; m.p += dt; if (m.y < H * 0.15) m.y = H * 0.8;
        g.fillStyle = "rgba(255,236,190," + (0.18 + 0.18 * Math.sin(m.p * 2)).toFixed(3) + ")";
        g.fillRect(m.x + Math.sin(m.p) * 6 * DPR, m.y, m.r, m.r);
      });
    }

    addEventListener("pointermove", function (e) { mx = e.clientX / innerWidth - 0.5; my = e.clientY / innerHeight - 0.5; }, { passive: true });
    addEventListener("resize", function () { bg = null; });
    var r = runner(cv, frame);
    if (REDUCED) { layout(); frame(0, 0); }
    document.documentElement.classList.add("has-kaaba");
    window.UmrahScenes = window.UmrahScenes || {};
    window.UmrahScenes.kaabaFrame = function () { layout(); frame(0, 2); return cv; };
    r.kick();
  }

  /* =========================================================
     2. THE PROPHET'S MOSQUE ﷺ
     ========================================================= */
  function madinah() {
    var cv = document.getElementById("madinahGL");
    if (!cv || !cv.getContext) return;
    var g = cv.getContext("2d");
    var W, H, FH, OY = 0, stageTop = -1, base, mode = "dawn", umb = 0, umbTarget = 1, birds = [], ground = [], people = [], starList = [];
    var SKY = {
      dawn: ["#1b2a52", "#7a5a7a", "#f0a875", "#ffd9a0"],
      day: ["#3f86c8", "#7fb5e0", "#cfe6f4", "#f4efe1"],
      night: ["#040914", "#0b1a33", "#14304a", "#2a3e4a"]
    };
    var LIT = { dawn: 0.55, day: 0, night: 1 };

    // the mosque sits in the stage below the text: H is the stage height, OY its top
    var stage = document.getElementById("madinahStage");
    function domeR() { return Math.min(W * (W < H * 1.3 ? 0.15 : 0.09), H * 0.19); }
    function layout() {
      sizeTo(cv); W = cv.width; FH = cv.height; base = null;
      stageTop = stage ? Math.round(stage.offsetTop * DPR) : 0;
      OY = stageTop;
      if (FH - OY < FH * 0.35) OY = Math.round(FH * 0.4);
      H = FH - OY;
      seed = 23;
      starList = stars(g, W, FH, 120, OY + H * 0.4);
      birds = [];
      for (var i = 0; i < (SMALL ? 16 : 28); i++) birds.push({ a: rnd() * 6.28, r: (0.08 + rnd() * 0.18) * W, cy: H * (0.18 + rnd() * 0.16), cxo: (rnd() - 0.5) * W * 0.5, v: 0.25 + rnd() * 0.35, f: rnd() * 6.28, s: (3 + rnd() * 2.5) * DPR });
      ground = [];
      for (var j = 0; j < 22; j++) ground.push({ x: rnd() * W, y: H * (0.9 + rnd() * 0.08), p: rnd() * 6.28 });
      people = [];
      for (var k = 0; k < (SMALL ? 60 : 120); k++) people.push({ x: rnd() * W, y: H * (0.8 + rnd() * 0.17), v: (rnd() - 0.5) * 14 * DPR, c: rnd() < 0.6 ? "#f4f1ea" : rnd() < 0.7 ? "#22222a" : "#6b5a48" });
    }

    function sky(m) {
      var c = SKY[m], gr = g.createLinearGradient(0, 0, 0, OY + H * 0.75);
      gr.addColorStop(0, c[0]); gr.addColorStop(0.45, c[1]); gr.addColorStop(0.8, c[2]); gr.addColorStop(1, c[3]);
      return gr;
    }

    // the mosque, painted for the current light
    function paintMosque(m) {
      base = off(W, H); var b = base.getContext("2d");
      var lit = LIT[m], day = m === "day";
      var wall = day ? "#f3efe4" : m === "dawn" ? "#d9c8b4" : "#2a3136";
      var wallShade = day ? "#e1dacb" : m === "dawn" ? "#bda894" : "#1d2428";
      var hz = H * 0.68;
      // far city
      b.fillStyle = day ? "rgba(190,200,205,.55)" : m === "dawn" ? "rgba(120,90,110,.5)" : "rgba(20,30,44,.9)";
      for (var i = 0; i < 40; i++) { var bw = W * (0.02 + (i * 37 % 7) / 200), bh = H * (0.03 + (i * 53 % 9) / 120); b.fillRect((i / 40) * W, hz - bh, bw, bh); }
      // main hall
      var top = hz - H * 0.12;
      b.fillStyle = wall; b.fillRect(0, top, W, H * 0.12 + H * 0.06);
      b.fillStyle = wallShade; b.fillRect(0, top, W, H * 0.012);
      // the arcade of arches
      var aw = Math.max(16 * DPR, W / 34);
      for (var x = 0; x < W + aw; x += aw) {
        var y0 = top + H * 0.03, ah = H * 0.075;
        b.fillStyle = lit ? "rgba(255,212,150," + (0.35 + lit * 0.5) + ")" : day ? "#cfc5b2" : "#8f7d6c";
        b.beginPath(); b.moveTo(x + aw * 0.2, y0 + ah); b.lineTo(x + aw * 0.2, y0 + ah * 0.4);
        b.quadraticCurveTo(x + aw * 0.5, y0 - ah * 0.15, x + aw * 0.8, y0 + ah * 0.4); b.lineTo(x + aw * 0.8, y0 + ah); b.fill();
        b.fillStyle = day ? "rgba(120,100,70,.25)" : "rgba(0,0,0,.18)"; b.fillRect(x + aw * 0.44, y0 + ah * 0.45, aw * 0.12, ah * 0.55);
      }
      // the small roof domes
      for (var d = 0; d < 9; d++) {
        var dx = W * (0.08 + d * 0.105), dr = W * 0.022;
        if (Math.abs(dx - W * 0.5) < W * 0.08) continue;
        b.fillStyle = day ? "#cfd4d6" : m === "dawn" ? "#a99c98" : "#39434a";
        b.beginPath(); b.arc(dx, top, dr, Math.PI, 0); b.fill();
        b.fillStyle = "#c8a75b"; b.fillRect(dx - DPR, top - dr - 5 * DPR, 2 * DPR, 5 * DPR);
      }
      // minarets
      [0.1, 0.27, 0.73, 0.9].forEach(function (p, i) {
        var x2 = W * p, mh = H * (0.5 + (i % 2) * 0.04), mw = Math.max(6 * DPR, W * 0.011);
        var mt = hz - mh;
        b.fillStyle = wall; b.fillRect(x2 - mw, mt + mh * 0.25, mw * 2, mh * 0.75);
        b.fillStyle = wallShade; b.fillRect(x2 + mw * 0.3, mt + mh * 0.25, mw * 0.7, mh * 0.75);
        b.fillStyle = wall; b.fillRect(x2 - mw * 0.8, mt + mh * 0.08, mw * 1.6, mh * 0.18);
        b.fillStyle = day ? "#9aa8ad" : "#56606a"; b.beginPath(); b.moveTo(x2 - mw * 0.8, mt + mh * 0.08); b.lineTo(x2, mt - mh * 0.04); b.lineTo(x2 + mw * 0.8, mt + mh * 0.08); b.fill();
        [0.25, 0.48, 0.08].forEach(function (k) {
          b.fillStyle = "#c8a75b"; b.fillRect(x2 - mw * 1.4, mt + mh * k, mw * 2.8, 2.4 * DPR);
          if (lit) { var gl = b.createRadialGradient(x2, mt + mh * k, 0, x2, mt + mh * k, mw * 7); gl.addColorStop(0, "rgba(255,225,165," + (0.35 * lit) + ")"); gl.addColorStop(1, "rgba(255,225,165,0)"); b.fillStyle = gl; b.fillRect(x2 - mw * 7, mt + mh * k - mw * 7, mw * 14, mw * 14); }
        });
        crescent(b, x2, mt - mh * 0.04 - mw * 1.1, mw * 0.7, "#e2c477");
      });
      // the green dome on its drum
      var gx = W * 0.5, gr = domeR(), gy = top - H * 0.035;
      b.fillStyle = wall; b.fillRect(gx - gr * 1.05, gy, gr * 2.1, H * 0.035 + 2);
      var dg = b.createLinearGradient(gx - gr, 0, gx + gr, 0);
      dg.addColorStop(0, "#1f8a5a"); dg.addColorStop(0.35, "#3fbf83"); dg.addColorStop(0.7, "#1d7a50"); dg.addColorStop(1, "#125a3a");
      b.fillStyle = dg;
      b.beginPath(); b.moveTo(gx - gr, gy); b.bezierCurveTo(gx - gr, gy - gr * 1.15, gx - gr * 0.25, gy - gr * 1.45, gx, gy - gr * 1.55);
      b.bezierCurveTo(gx + gr * 0.25, gy - gr * 1.45, gx + gr, gy - gr * 1.15, gx + gr, gy); b.closePath(); b.fill();
      b.strokeStyle = "rgba(255,255,255,.18)"; b.lineWidth = 1 * DPR;
      for (var rr = -3; rr <= 3; rr++) { b.beginPath(); b.moveTo(gx + rr * gr * 0.28, gy); b.quadraticCurveTo(gx + rr * gr * 0.18, gy - gr * 1.1, gx, gy - gr * 1.55); b.stroke(); }
      b.fillStyle = "#d9b35e"; b.fillRect(gx - 1.5 * DPR, gy - gr * 1.85, 3 * DPR, gr * 0.32);
      crescent(b, gx, gy - gr * 1.97, gr * 0.12, "#e9c879");
      // courtyard floor
      var fl = b.createLinearGradient(0, hz + H * 0.06, 0, H);
      fl.addColorStop(0, day ? "#efe9dc" : m === "dawn" ? "#c9b6a2" : "#20272b"); fl.addColorStop(1, day ? "#ddd4c2" : m === "dawn" ? "#a8927f" : "#141a1d");
      b.fillStyle = fl; b.fillRect(0, hz + H * 0.06, W, H);
      b.strokeStyle = day ? "rgba(150,130,100,.18)" : "rgba(255,255,255,.05)"; b.lineWidth = 1 * DPR;
      for (var ln = 0; ln < 14; ln++) { var yy = hz + H * 0.06 + Math.pow(ln / 14, 1.6) * H * 0.3; b.beginPath(); b.moveTo(0, yy); b.lineTo(W, yy); b.stroke(); }
      // palms at the edges
      [0.02, 0.97].forEach(function (p) {
        var px = W * p, py = hz + H * 0.08, ph = H * 0.26;
        b.strokeStyle = day ? "#7a6247" : "#3a3028"; b.lineWidth = 4 * DPR; b.beginPath(); b.moveTo(px, py); b.quadraticCurveTo(px + 8 * DPR, py - ph * 0.5, px + 2 * DPR, py - ph); b.stroke();
        b.fillStyle = day ? "#3d7a4a" : m === "dawn" ? "#2f4a3a" : "#16241c";
        for (var f = 0; f < 7; f++) { var a = -Math.PI / 2 + (f - 3) * 0.45; b.beginPath(); b.ellipse(px + 2 * DPR + Math.cos(a) * ph * 0.16, py - ph + Math.sin(a) * ph * 0.08 + ph * 0.04, ph * 0.18, ph * 0.035, a, 0, 6.283); b.fill(); }
      });
    }

    // the courtyard umbrellas: k = 0 closed, 1 open
    function umbrellas(k, m) {
      var hz = H * 0.68, n = SMALL ? 5 : 7, day = m === "day";
      for (var i = 0; i < n; i++) {
        var x = W * (0.1 + i * (0.8 / (n - 1))), y = hz + H * 0.2, ph = H * 0.24;
        var stg = Math.max(0, Math.min(1, k * 1.4 - i * 0.06));
        var e = stg < 0.5 ? 2 * stg * stg : 1 - Math.pow(-2 * stg + 2, 2) / 2;
        var span = W * (0.018 + e * 0.05), dip = ph * (0.06 + e * 0.05);
        // pole
        g.fillStyle = day ? "#d9cdb8" : m === "dawn" ? "#bba58e" : "#4a4a48"; g.fillRect(x - 2.5 * DPR, y - ph, 5 * DPR, ph);
        if (LIT[m]) { var gl = g.createRadialGradient(x, y - ph * 0.92, 0, x, y - ph * 0.92, span * 1.4); gl.addColorStop(0, "rgba(255,232,180," + (0.35 * LIT[m]) + ")"); gl.addColorStop(1, "rgba(255,232,180,0)"); g.fillStyle = gl; g.fillRect(x - span * 1.4, y - ph * 0.92 - span * 1.4, span * 2.8, span * 2.8); }
        // canopy: a petal shape that spreads as it opens
        var cy = y - ph;
        g.fillStyle = day ? "#fbf8f1" : m === "dawn" ? "#f1dfcf" : "#cfc7bb";
        g.beginPath(); g.moveTo(x - span, cy - dip * 0.2);
        g.quadraticCurveTo(x - span * 0.5, cy + dip * (0.6 - e * 0.4), x, cy + dip * (1.2 - e * 0.9));
        g.quadraticCurveTo(x + span * 0.5, cy + dip * (0.6 - e * 0.4), x + span, cy - dip * 0.2);
        g.quadraticCurveTo(x, cy - dip * (0.6 + (1 - e) * 2.2), x - span, cy - dip * 0.2); g.fill();
        g.strokeStyle = day ? "rgba(160,140,110,.45)" : "rgba(80,70,60,.45)"; g.lineWidth = 1 * DPR;
        for (var r2 = -2; r2 <= 2; r2++) { g.beginPath(); g.moveTo(x, cy + dip * (1.2 - e * 0.9)); g.lineTo(x + r2 * span * 0.45, cy - dip * 0.15); g.stroke(); }
      }
    }

    function frame(dt, t) {
      // text above can reflow (fonts, resize), so follow the stage's top
      if (sizeTo(cv) || !FH || (stage && Math.round(stage.offsetTop * DPR) !== stageTop)) layout();
      if (!base) paintMosque(mode);
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = sky(mode); g.fillRect(0, 0, W, FH);
      if (mode !== "day") for (var i = 0; i < starList.length; i++) { var s = starList[i]; var a = (mode === "night" ? 0.8 : 0.3) * (0.5 + 0.5 * Math.sin(t * s.s + s.p)); g.fillStyle = "rgba(255,250,235," + a.toFixed(3) + ")"; g.fillRect(s.x, s.y, s.r, s.r); }
      if (mode === "dawn") { var sg = g.createRadialGradient(W * 0.78, OY + H * 0.66, 0, W * 0.78, OY + H * 0.66, W * 0.4); sg.addColorStop(0, "rgba(255,200,130,.55)"); sg.addColorStop(1, "rgba(255,200,130,0)"); g.fillStyle = sg; g.fillRect(0, 0, W, FH); }
      g.save(); g.translate(0, OY);
      g.drawImage(base, 0, 0);
      // a soft breathing light around the green dome
      var gx = W * 0.5, gyr = H * 0.68 - H * 0.12 - H * 0.035, gr = domeR();
      var pulse = 0.5 + 0.5 * Math.sin(t * 0.8);
      var halo = g.createRadialGradient(gx, gyr - gr * 0.8, gr * 0.6, gx, gyr - gr * 0.8, gr * 2.6);
      halo.addColorStop(0, "rgba(120,255,190," + (0.1 + pulse * (mode === "night" ? 0.22 : 0.1)).toFixed(3) + ")"); halo.addColorStop(1, "rgba(120,255,190,0)");
      g.fillStyle = halo; g.fillRect(gx - gr * 3, gyr - gr * 3.5, gr * 6, gr * 6);
      // umbrellas ease toward open or closed
      umb += (umbTarget - umb) * Math.min(1, (REDUCED ? 1 : dt * 0.55));
      umbrellas(umb, mode);
      // people crossing the courtyard
      people.forEach(function (p) {
        if (!REDUCED) { p.x += p.v * dt; if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; }
        var sc = (0.6 + (p.y - H * 0.8) / (H * 0.17) * 0.8) * DPR;
        g.fillStyle = p.c; g.fillRect(p.x, p.y - 7 * sc, 2.6 * sc, 7 * sc); g.fillRect(p.x + 0.3 * sc, p.y - 9.2 * sc, 2 * sc, 2 * sc);
      });
      // pigeons: a flock wheeling overhead and a few on the ground
      birds.forEach(function (b) {
        if (!REDUCED) { b.a += b.v * dt; b.f += dt * 10; }
        var x = W * 0.5 + b.cxo + Math.cos(b.a) * b.r, y = b.cy + Math.sin(b.a * 2) * b.r * 0.12;
        var wy = Math.sin(b.f) * b.s * 0.7;
        g.strokeStyle = mode === "night" ? "rgba(220,225,235,.55)" : "rgba(70,70,80,.75)"; g.lineWidth = 1.3 * DPR;
        g.beginPath(); g.moveTo(x - b.s, y + wy); g.quadraticCurveTo(x - b.s * 0.4, y - b.s * 0.25, x, y); g.quadraticCurveTo(x + b.s * 0.4, y - b.s * 0.25, x + b.s, y + wy); g.stroke();
      });
      ground.forEach(function (p) {
        var peck = REDUCED ? 0 : Math.max(0, Math.sin(t * 3 + p.p)) * 2 * DPR;
        g.fillStyle = mode === "night" ? "#8a8f98" : "#7b7f88";
        g.beginPath(); g.ellipse(p.x, p.y, 4 * DPR, 2.6 * DPR, 0, 0, 6.283); g.fill();
        g.beginPath(); g.arc(p.x + 3.5 * DPR, p.y - 2 * DPR + peck, 1.7 * DPR, 0, 6.283); g.fill();
      });
      g.restore();
    }

    function setMode(m) {
      mode = m; base = null;
      umbTarget = m === "night" ? 0 : 1;
      if (m === "dawn") umb = 0;                     // watch them open at Fajr
      r.kick();
    }
    document.querySelectorAll("[data-mtime]").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("[data-mtime]").forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        setMode(b.getAttribute("data-mtime"));
      });
    });
    // open the umbrellas the first time the scene comes into view
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { umb = 0; umbTarget = 1; o.disconnect(); } }, { threshold: 0.35 }).observe(cv);
    addEventListener("resize", function () { FH = 0; });
    var r = runner(cv, frame);
    layout();
    if (REDUCED) { umb = 1; frame(0, 0); }
    r.kick();
  }

  function start() {
    [kaaba, madinah].forEach(function (fn) { try { fn(); } catch (e) { if (window.console) console.warn(e); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
