/* Scorpion Street 2D: your own scorpion.
   A clear, medium-size purple-glowing scorpion marked "YOU" walks the street.
   Move it by dragging it, with the arrow keys / WASD, or the ◀ ▲ ▼ ▶ buttons.
   Sting: tap the crab, press Space, or the 🦂 Sting button. If you're too far away,
   your scorpion dashes to the crab first, then stings (using the game's own crab hit). */
(function () {
  "use strict";
  var road = document.getElementById("road"), boss = document.getElementById("boss");
  if (!road || !boss) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent =
    ".me2{position:absolute;z-index:4;left:0;top:0;width:58px;height:58px;margin:-29px 0 0 -29px;display:grid;place-items:center;font-size:44px;line-height:1;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;transition:transform .12s}" +
    ".me2 i{position:relative;z-index:1;font-style:normal;filter:hue-rotate(250deg) saturate(1.7) brightness(.95) drop-shadow(1px 0 0 #fff) drop-shadow(-1px 0 0 #fff) drop-shadow(0 3px 4px rgba(0,0,0,.6));display:block}" +
    ".me2 i img.ae{width:44px!important;height:44px!important}" +
    ".me2::after{content:'';position:absolute;inset:-4px;border-radius:50%;background:radial-gradient(circle,rgba(250,242,255,.97),rgba(214,180,255,.8) 55%,rgba(170,90,255,0) 72%);box-shadow:0 0 0 3px #fff,0 0 22px 6px rgba(170,90,255,.85);animation:me2Glow 1.4s ease-in-out infinite alternate}" +
    "@keyframes me2Glow{to{box-shadow:0 0 0 3px #fff,0 0 34px 10px rgba(170,90,255,1)}}" +
    ".me2::before{content:'';position:absolute;inset:-10px;border-radius:50%;border:2px dashed rgba(255,255,255,.9);animation:me2Spin 6s linear infinite;z-index:1}" +
    ".me2 b{position:absolute;z-index:2;top:-24px;left:50%;transform:translateX(-50%);padding:1px 8px;border-radius:999px;background:#fff;color:#1a1206!important;border:2px solid #a855f7;font:900 .62rem system-ui,sans-serif;letter-spacing:.08em;white-space:nowrap;box-shadow:0 0 10px rgba(170,90,255,.8)}" +
    ".me2.walk i{animation:me2Walk .25s ease-in-out infinite alternate}" +
    ".me2.hit i{animation:me2Hit .3s ease-out}" +
    ".me2.face-l i{transform:scaleX(-1)}" +
    "@keyframes me2Walk{to{transform:translateY(-3px) rotate(4deg)}}" +
    "@keyframes me2Hit{40%{transform:scale(1.35) rotate(-12deg)}}" +
    "@keyframes me2Spin{to{transform:rotate(360deg)}}" +
    ".me2__stinger{position:absolute;z-index:4;width:7px;height:20px;margin:-10px 0 0 -3.5px;border-radius:4px;background:linear-gradient(#f6ecff,#a855f7);box-shadow:0 0 10px #c084fc;pointer-events:none}" +
    ".me2__fx{position:absolute;z-index:5;left:0;top:0;pointer-events:none}" +
    ".me2__move{position:absolute;z-index:6;left:0;top:0;padding:2px 10px;border-radius:999px;background:linear-gradient(135deg,#6d28d9,#c026d3);color:#fff!important;font:900 .72rem system-ui,sans-serif;letter-spacing:.06em;white-space:nowrap;pointer-events:none;opacity:0;box-shadow:0 0 0 2px #fff,0 0 14px rgba(190,110,255,.9);text-shadow:0 1px 0 rgba(0,0,0,.35)}" +
    ".me2__spark{width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:#fff;box-shadow:0 0 8px 3px #c084fc}" +
    ".me2__ring{width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;border:3px solid #ead5ff;box-shadow:0 0 12px #a855f7,inset 0 0 8px #a855f7}" +
    ".me2__slash{width:84px;height:84px;margin:-42px 0 0 -42px;border-radius:50%;border:7px solid transparent;border-top-color:#f6ecff;border-right-color:rgba(192,132,252,.85);filter:drop-shadow(0 0 6px #a855f7)}" +
    ".me2__venom{width:15px;height:15px;margin:-7.5px 0 0 -7.5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#f3e8ff,#a855f7 55%,#4c1d95);box-shadow:0 0 8px #a855f7}" +
    ".me2__claw{width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;border:8px solid transparent;border-top-color:#9333ea;border-left-color:#9333ea;filter:drop-shadow(0 0 1px #fff) drop-shadow(0 0 5px #d8b4fe)}" +
    ".me2__whirl{width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;border:4px dashed #e9d5ff;box-shadow:0 0 14px #a855f7}" +
    ".me2__wave{width:30px;height:12px;margin:-6px 0 0 -15px;border-radius:50%;border:3px solid #e9d5ff;box-shadow:0 0 10px #a855f7}" +
    ".mectl__sting i{font-style:normal;filter:hue-rotate(250deg) saturate(1.7) drop-shadow(0 0 1px #fff) drop-shadow(0 0 1px #fff)}" +
    "#scorpion-street h3 em{display:inline-block;filter:hue-rotate(250deg) saturate(1.7)}" +
    ".mectl{display:flex;justify-content:center;align-items:center;gap:.8rem;margin-top:.7rem;flex-wrap:wrap}" +
    ".mectl__pad{display:grid;grid-template-columns:repeat(3,48px);grid-template-rows:repeat(2,44px);gap:4px}" +
    ".mectl button{border:1px solid rgba(232,200,126,.6);background:rgba(10,15,30,.75);color:#ffe7a3;border-radius:12px;font-size:1.1rem;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none}" +
    ".mectl button.on{background:rgba(232,200,126,.3)}" +
    ".mectl__up{grid-column:2}.mectl__l{grid-column:1;grid-row:2}.mectl__dn{grid-column:2;grid-row:2}.mectl__r{grid-column:3;grid-row:2}" +
    ".mectl__sting{width:78px;height:78px;border-radius:50%!important;background:radial-gradient(circle at 35% 30%,#9b5cff,#3a0f6e)!important;border:2px solid #e2c2ff!important;color:#fff!important;font-size:1.8rem!important;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;box-shadow:0 0 18px rgba(170,90,255,.7)}" +
    ".mectl__sting small{font:800 .58rem system-ui,sans-serif;letter-spacing:.08em;margin-top:2px}" +
    ".mectl__hint{flex-basis:100%;text-align:center;font-size:.78rem;color:var(--muted,#8b93a7);margin:0}" +
    "@media(prefers-reduced-motion:reduce){.me2::before,.me2.walk i{animation:none}}";
  document.head.appendChild(css);

  var me = document.createElement("span");
  me.className = "me2"; me.setAttribute("role", "img"); me.setAttribute("aria-label", "Your scorpion");
  me.innerHTML = "<b>⭐ YOU</b><i>🦂</i>";
  road.appendChild(me);

  var ctl = document.createElement("div"); ctl.className = "mectl";
  ctl.innerHTML = '<div class="mectl__pad" aria-label="Move your scorpion">' +
    '<button type="button" class="mectl__up" data-k="up" aria-label="Up">▲</button><button type="button" class="mectl__l" data-k="left" aria-label="Left">◀</button>' +
    '<button type="button" class="mectl__dn" data-k="down" aria-label="Down">▼</button><button type="button" class="mectl__r" data-k="right" aria-label="Right">▶</button></div>' +
    '<button type="button" class="mectl__sting" aria-label="Sting the crab"><i>🦂</i><small>STING</small></button>' +
    '<p class="mectl__hint">⭐ You are the glowing scorpion marked YOU: drag it or use the arrows (arrow keys on a computer), then sting the crab.</p>';
  var acts = document.querySelector("#scorpion-street .street__acts");
  (acts || road).parentNode.insertBefore(ctl, acts || road.nextSibling);

  var x = 0.18, y = 0.5, keys = {}, dash = null, last = 0;   // position as a fraction of the road
  function size() { return { w: road.clientWidth, h: road.clientHeight }; }
  function place() { var s = size(); me.style.transform = "translate(" + (x * s.w) + "px," + (y * s.h) + "px)"; }
  function bossPos() { var r = road.getBoundingClientRect(), b = boss.getBoundingClientRect(); return { x: (b.left + b.width * 0.35 - r.left) / r.width, y: (b.top + b.height / 2 - r.top) / r.height }; }
  function clamp() { x = Math.max(0.05, Math.min(0.92, x)); y = Math.max(0.15, Math.min(0.85, y)); }
  place();

  // Only animate while the street is on screen, and only move the scorpion when it's actually moving:
  // the old loop re-measured the street every frame forever, which kept phones busy on the whole page.
  var onScreen = !("IntersectionObserver" in window), running = false, wasMoving = true;
  function kick() { if (!running && onScreen && !document.hidden) { running = true; last = 0; requestAnimationFrame(loop); } }
  if (!onScreen) new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; kick(); }, { rootMargin: "100px" }).observe(road);
  document.addEventListener("visibilitychange", kick);
  addEventListener("resize", function () { place(); });
  function loop(ts) {
    if (!onScreen || document.hidden) { running = false; return; }
    requestAnimationFrame(loop);
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    var dx = (keys.right ? 1 : 0) - (keys.left ? 1 : 0), dy = (keys.down ? 1 : 0) - (keys.up ? 1 : 0), moving = dx || dy;
    if (dash) {
      var b = bossPos(), tx = Math.min(b.x, 0.9) - 0.13, ty = b.y, ddx = tx - x, ddy = ty - y, d = Math.hypot(ddx, ddy);
      if (d < 0.03) { var cb = dash; dash = null; cb(); }
      else { var sp = Math.min(d, dt * 2.6); x += ddx / d * sp; y += ddy / d * sp; moving = true; if (ddx < 0) me.classList.add("face-l"); else me.classList.remove("face-l"); }
    } else if (moving) { x += dx * dt * 0.55; y += dy * dt * 0.9; if (dx) me.classList.toggle("face-l", dx < 0); }
    if (moving || wasMoving || dragging) { clamp(); me.classList.toggle("walk", !!moving && !reduce); place(); }
    wasMoving = !!moving;
  }
  kick();

  function inRange() { var b = bossPos(); return Math.abs(b.x - x) < 0.22 && Math.abs(b.y - y) < 0.4; }
  // ---- attack moves: each sting is the next move in a combo ----
  var face = me.querySelector("i"), crabEl = boss.querySelector(".boss__crab") || boss;
  var label = document.createElement("span"); label.className = "me2__move"; label.setAttribute("aria-hidden", "true"); road.appendChild(label);
  var moveIx = 0, combo = 0, lastHit = 0;
  function A(el, kf, o) { try { return el.animate ? el.animate(kf, o) : null; } catch (e) { return null; } }
  function geo() {
    var s = size(), r = road.getBoundingClientRect(), c = crabEl.getBoundingClientRect(), mx = x * s.w, my = y * s.h, cx = c.left - r.left + c.width / 2;
    return { s: s, mx: mx, my: my, cx: cx, cy: c.top - r.top + c.height / 2, cr: Math.max(18, Math.min(c.width, c.height) * 0.42), dir: cx >= mx ? 1 : -1 };
  }
  function fx(cls, l, t, ms) { var el = document.createElement("span"); el.className = "me2__fx " + cls; el.style.left = l + "px"; el.style.top = t + "px"; road.appendChild(el); setTimeout(function () { el.remove(); }, ms); return el; }
  function later(ms, f) { setTimeout(f, ms); }
  // did the game score this sting as a MISS? (it pops "MISS" on the road)
  function snap() { return [].slice.call(road.querySelectorAll(".dmg2")); }
  function wasMiss(before) { return [].some.call(road.querySelectorAll(".dmg2--miss"), function (d) { return before.indexOf(d) < 0; }); }
  function impact(g, before, big) {
    if (wasMiss(before)) {   // the crab hops out of the way
      A(crabEl, [{ translate: "0 0" }, { translate: (g.dir * 6) + "px -26px", offset: 0.4 }, { translate: "0 0" }], { duration: 360, easing: "ease-out" });
      var w = fx("me2__ring", g.cx - g.dir * g.cr, g.cy, 400); A(w, [{ transform: "scale(.4)", opacity: 0.8 }, { transform: "scale(1.6)", opacity: 0 }], { duration: 380 });
      return;
    }
    A(crabEl, [{ translate: "0 0", rotate: "0deg" }, { translate: (g.dir * (big ? 16 : 9)) + "px -4px", rotate: (g.dir * 9) + "deg", offset: 0.3 }, { translate: (-g.dir * 4) + "px 0", rotate: (-g.dir * 3) + "deg", offset: 0.65 }, { translate: "0 0", rotate: "0deg" }], { duration: 340, easing: "ease-out" });
    var ring = fx("me2__ring", g.cx - g.dir * g.cr * 0.4, g.cy, 450);
    A(ring, [{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(" + (big ? 4.2 : 2.6) + ")", opacity: 0 }], { duration: 420, easing: "ease-out" });
    for (var k = 0, n = big ? 12 : 8; k < n; k++) {
      var a = (k / n) * Math.PI * 2 + Math.random() * 0.4, d = (big ? 46 : 30) + Math.random() * 22, sp = fx("me2__spark", g.cx - g.dir * g.cr * 0.4, g.cy, 520);
      A(sp, [{ transform: "translate(0,0) scale(1)", opacity: 1 }, { transform: "translate(" + (Math.cos(a) * d) + "px," + (Math.sin(a) * d) + "px) scale(.2)", opacity: 0 }], { duration: 480 + Math.random() * 60, easing: "cubic-bezier(.2,.7,.3,1)" });
    }
  }
  function shot(cls, g, from, delay, dur, arc, spin) {   // a projectile from the scorpion to the crab
    later(delay, function () {
      var tx = g.cx - g.dir * g.cr * 0.5 - from[0], ty = g.cy + (from[2] || 0) - from[1], el = fx(cls, from[0], from[1], dur + 30);
      var rot = Math.atan2(ty, tx) * 180 / Math.PI + 90;
      A(el, [{ transform: "translate(0,0) rotate(" + rot + "deg)", opacity: 1 },
        { transform: "translate(" + tx / 2 + "px," + (ty / 2 - (arc || 0)) + "px) rotate(" + (rot + (spin || 0) / 2) + "deg)", offset: 0.5 },
        { transform: "translate(" + tx + "px," + ty + "px) rotate(" + (rot + (spin || 0)) + "deg)", opacity: 0.85 }], { duration: dur, easing: arc ? "linear" : "ease-in" });
    });
  }
  function lunge(g, px, ms) { A(me, [{ translate: "0 0" }, { translate: (g.dir * px) + "px -2px", offset: 0.35 }, { translate: "0 0" }], { duration: ms || 300, easing: "ease-out" }); }
  var MOVES = [
    ["STING!", function (g, b) {
      me.classList.remove("hit"); void me.offsetWidth; me.classList.add("hit");
      shot("me2__stinger", g, [g.mx + g.dir * 18, g.my], 0, 220);
      later(220, function () { impact(g, b); });
    }],
    ["TAIL WHIP!", function (g, b) {
      lunge(g, 22, 320); A(face, [{ rotate: "0deg" }, { rotate: (-g.dir * 35) + "deg", offset: 0.3 }, { rotate: (g.dir * 25) + "deg", offset: 0.6 }, { rotate: "0deg" }], { duration: 340, easing: "ease-in-out" });
      later(130, function () {
        var sl = fx("me2__slash", g.cx - g.dir * g.cr * 0.3, g.cy, 360);
        A(sl, [{ transform: "rotate(" + (g.dir > 0 ? -80 : 170) + "deg) scale(.6)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "rotate(" + (g.dir > 0 ? 100 : -10) + "deg) scale(1.15)", opacity: 0 }], { duration: 330, easing: "ease-out" });
        impact(g, b);
      });
    }],
    ["VENOM SPIT!", function (g, b) {
      A(face, [{ scale: "1" }, { scale: "1.2 .85", offset: 0.4 }, { scale: "1" }], { duration: 260 });
      for (var k = 0; k < 3; k++) shot("me2__venom", g, [g.mx + g.dir * 16, g.my - 8, (k - 1) * 12], k * 70, 300, 46 + k * 8, 200);
      later(330, function () {
        impact(g, b);
        for (var k = 0; k < 5; k++) { var dr = fx("me2__venom", g.cx - g.dir * g.cr * 0.5, g.cy, 620), dx = (Math.random() - 0.5) * 60;
          A(dr, [{ transform: "translate(0,0) scale(.8)" }, { transform: "translate(" + dx * 0.6 + "px,-24px) scale(.7)", offset: 0.35 }, { transform: "translate(" + dx + "px,30px) scale(.4)", opacity: 0 }], { duration: 600, easing: "ease-in" }); }
      });
    }],
    ["PINCER SNAP!", function (g, b) {
      lunge(g, 14, 260);
      var px = g.cx - g.dir * g.cr * 0.7;
      [-1, 1].forEach(function (u) {
        var c = fx("me2__claw", px, g.cy + u * 16, 380), base = g.dir > 0 ? (u < 0 ? 135 : 225) : (u < 0 ? 45 : -45);
        A(c, [{ transform: "rotate(" + (base - u * g.dir * 55) + "deg) scale(.7)", opacity: 0 }, { opacity: 1, offset: 0.3 }, { transform: "rotate(" + base + "deg) translateY(" + (u * 6) + "px) scale(1.05)", opacity: 1, offset: 0.6 }, { transform: "rotate(" + base + "deg) scale(1)", opacity: 0 }], { duration: 360, easing: "cubic-bezier(.5,0,.2,1.4)" });
      });
      later(200, function () { impact(g, b); });
    }],
    ["SPIN ATTACK!", function (g, b) {
      A(face, [{ rotate: "0deg" }, { rotate: (g.dir * 720) + "deg" }], { duration: 400, easing: "cubic-bezier(.3,0,.3,1)" });
      var wh = fx("me2__whirl", g.mx, g.my, 420); A(wh, [{ transform: "scale(.5) rotate(0deg)", opacity: 0.9 }, { transform: "scale(1.5) rotate(" + (g.dir * 300) + "deg)", opacity: 0 }], { duration: 400, easing: "ease-out" });
      shot("me2__slash", g, [g.mx + g.dir * 20, g.my], 220, 200, 0, g.dir * 540);
      later(420, function () { impact(g, b); });
    }],
    ["LEAP STRIKE!", function (g, b) {
      var jx = (g.cx - g.dir * g.cr * 1.1) - g.mx, jy = g.cy - g.my;
      A(me, [{ translate: "0 0" }, { translate: (jx * 0.5) + "px " + (jy * 0.5 - 60) + "px", offset: 0.32 }, { translate: jx + "px " + jy + "px", offset: 0.55 }, { translate: (jx * 0.4) + "px " + (jy * 0.4 - 26) + "px", offset: 0.78 }, { translate: "0 0" }], { duration: 560, easing: "ease-in-out" });
      A(face, [{ rotate: "0deg" }, { rotate: (g.dir * -25) + "deg", offset: 0.3 }, { rotate: (g.dir * 20) + "deg", offset: 0.55 }, { rotate: "0deg" }], { duration: 560 });
      later(300, function () {
        var wv = fx("me2__wave", g.cx - g.dir * g.cr * 0.6, g.cy + g.cr * 0.8, 520);
        A(wv, [{ transform: "scale(.5)", opacity: 1 }, { transform: "scale(5,3)", opacity: 0 }], { duration: 500, easing: "ease-out" });
        impact(g, b, true);
      });
    }],
    ["TRIPLE STING!", function (g, b) {
      me.classList.remove("hit"); void me.offsetWidth; me.classList.add("hit");
      for (var k = 0; k < 3; k++) shot("me2__stinger", g, [g.mx + g.dir * 18, g.my, (k - 1) * 22], k * 80, 200);
      later(200, function () { impact(g, b); });
      later(360, function () { var g2 = geo(); impact(g2, b, true); });
    }]
  ];
  function stingAnim() {
    var g = geo(), before = snap(), now = Date.now();
    combo = now - lastHit < 1600 ? combo + 1 : 1; lastHit = now;
    var mv = MOVES[moveIx++ % MOVES.length];
    me.classList.toggle("face-l", g.dir < 0);
    label.textContent = mv[0] + (combo > 1 ? "  ×" + combo : "");
    label.style.left = g.mx + "px"; label.style.top = Math.max(12, g.my - 64) + "px";
    A(label, [{ transform: "translate(-50%,-50%) scale(.5)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.12)", opacity: 1, offset: 0.18 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.7 }, { transform: "translate(-50%,-90%) scale(1)", opacity: 0 }], { duration: 900, easing: "ease-out" });
    if (reduce) { var fl = fx("me2__ring", g.cx, g.cy, 400); A(fl, [{ opacity: 1 }, { opacity: 0 }], { duration: 380 }); }
    else mv[1](g, before);
    if (navigator.vibrate) try { navigator.vibrate(combo % 7 ? 10 : [10, 40, 20]); } catch (e) {}
  }
  var busyClick = false;
  function sting() {
    if (dash) return;
    var go = function () { stingAnim(); busyClick = true; boss.click(); busyClick = false; };
    if (inRange()) go(); else dash = go;   // too far: dash over to the crab, then sting
  }
  // tapping the crab: your scorpion does the stinging
  boss.addEventListener("click", function (e) {
    if (busyClick || !e.isTrusted) return;
    if (!inRange()) { e.stopImmediatePropagation(); e.preventDefault(); if (!dash) dash = function () { stingAnim(); busyClick = true; boss.click(); busyClick = false; }; }
    else stingAnim();
  }, true);

  // drag your scorpion
  var dragging = false, offX = 0, offY = 0;
  me.addEventListener("pointerdown", function (e) { e.preventDefault(); dragging = true; dash = null; var r = road.getBoundingClientRect(); offX = x - (e.clientX - r.left) / r.width; offY = y - (e.clientY - r.top) / r.height; try { me.setPointerCapture(e.pointerId); } catch (er) {} me.style.cursor = "grabbing"; });
  me.addEventListener("pointermove", function (e) { if (!dragging) return; var r = road.getBoundingClientRect(), nx = (e.clientX - r.left) / r.width + offX; if (nx < x) me.classList.add("face-l"); else if (nx > x) me.classList.remove("face-l"); x = nx; y = (e.clientY - r.top) / r.height + offY; clamp(); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { me.addEventListener(ev, function () { dragging = false; me.style.cursor = ""; }); });

  // on-screen buttons
  [].forEach.call(ctl.querySelectorAll("[data-k]"), function (b) {
    var k = b.getAttribute("data-k");
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); keys[k] = 1; dash = null; b.classList.add("on"); try { b.setPointerCapture(e.pointerId); } catch (er) {} });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { b.addEventListener(ev, function () { delete keys[k]; b.classList.remove("on"); }); });
    b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  });
  var sb = ctl.querySelector(".mectl__sting"), hold = 0;
  sb.addEventListener("pointerdown", function (e) { e.preventDefault(); sting(); clearInterval(hold); hold = setInterval(sting, 320); try { sb.setPointerCapture(e.pointerId); } catch (er) {} });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (ev) { sb.addEventListener(ev, function () { clearInterval(hold); }); });
  sb.addEventListener("click", function (e) { if (e.detail === 0) sting(); });
  sb.addEventListener("contextmenu", function (e) { e.preventDefault(); });

  // keyboard, only while the street is on screen and not typing
  function onStreet() { var r = road.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  var MAP = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down" };
  document.addEventListener("keydown", function (e) {
    if (!onStreet() || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "") || document.querySelector(".ct, .welcome:not([hidden]), .lko")) return;
    if (MAP[e.key]) { keys[MAP[e.key]] = 1; dash = null; e.preventDefault(); }
    else if (e.key === " " && !(window.__jg && window.__jg.playing)) { var r = document.getElementById("jg"); if (r) { var rr = r.getBoundingClientRect(); if (rr.bottom > 0 && rr.top < innerHeight) return; } sting(); e.preventDefault(); }
  });
  document.addEventListener("keyup", function (e) { if (MAP[e.key]) delete keys[MAP[e.key]]; });
  window.addEventListener("resize", place);
})();
