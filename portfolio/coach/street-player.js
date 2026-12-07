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
    ".me2 i{position:relative;z-index:1;font-style:normal;filter:drop-shadow(0 3px 4px rgba(0,0,0,.6));display:block}" +
    ".me2 i img.ae{width:44px!important;height:44px!important}" +
    ".me2::after{content:'';position:absolute;inset:-4px;border-radius:50%;background:radial-gradient(circle,rgba(255,240,190,.95),rgba(255,200,70,.75) 55%,rgba(255,200,70,0) 72%);box-shadow:0 0 0 3px #fff,0 0 22px 6px rgba(255,210,90,.9);animation:me2Glow 1.4s ease-in-out infinite alternate}" +
    "@keyframes me2Glow{to{box-shadow:0 0 0 3px #fff,0 0 34px 10px rgba(255,210,90,1)}}" +
    ".me2::before{content:'';position:absolute;inset:-10px;border-radius:50%;border:2px dashed rgba(255,255,255,.9);animation:me2Spin 6s linear infinite;z-index:1}" +
    ".me2 b{position:absolute;z-index:2;top:-24px;left:50%;transform:translateX(-50%);padding:1px 8px;border-radius:999px;background:#fff;color:#1a1206!important;border:2px solid #f5b52e;font:900 .62rem system-ui,sans-serif;letter-spacing:.08em;white-space:nowrap;box-shadow:0 0 10px rgba(170,90,255,.8)}" +
    ".me2.walk i{animation:me2Walk .25s ease-in-out infinite alternate}" +
    ".me2.hit i{animation:me2Hit .3s ease-out}" +
    ".me2.face-l i{transform:scaleX(-1)}" +
    "@keyframes me2Walk{to{transform:translateY(-3px) rotate(4deg)}}" +
    "@keyframes me2Hit{40%{transform:scale(1.35) rotate(-12deg)}}" +
    "@keyframes me2Spin{to{transform:rotate(360deg)}}" +
    ".me2__stinger{position:absolute;z-index:4;width:6px;height:16px;margin:-8px 0 0 -3px;border-radius:3px;background:linear-gradient(#fff3c4,#ffb347);box-shadow:0 0 10px #ffd77a;pointer-events:none}" +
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
    '<button type="button" class="mectl__sting" aria-label="Sting the crab">🦂<small>STING</small></button>' +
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
      var b = bossPos(), tx = Math.min(b.x, 0.9) - 0.06, ty = b.y, ddx = tx - x, ddy = ty - y, d = Math.hypot(ddx, ddy);
      if (d < 0.03) { var cb = dash; dash = null; cb(); }
      else { var sp = Math.min(d, dt * 2.6); x += ddx / d * sp; y += ddy / d * sp; moving = true; if (ddx < 0) me.classList.add("face-l"); else me.classList.remove("face-l"); }
    } else if (moving) { x += dx * dt * 0.55; y += dy * dt * 0.9; if (dx) me.classList.toggle("face-l", dx < 0); }
    if (moving || wasMoving || dragging) { clamp(); me.classList.toggle("walk", !!moving && !reduce); place(); }
    wasMoving = !!moving;
  }
  kick();

  function inRange() { var b = bossPos(); return Math.abs(b.x - x) < 0.22 && Math.abs(b.y - y) < 0.4; }
  function stingAnim() {
    me.classList.remove("hit"); void me.offsetWidth; me.classList.add("hit");
    var s = size(), b = bossPos(), st = document.createElement("span"); st.className = "me2__stinger";
    st.style.left = (x * s.w + 18) + "px"; st.style.top = (y * s.h) + "px"; road.appendChild(st);
    var ang = Math.atan2((b.y - y) * s.h, (b.x - x) * s.w - 18); st.style.transform = "rotate(" + (ang * 180 / Math.PI + 90) + "deg)";
    if (st.animate) st.animate([{ transform: st.style.transform + " translateY(0)" }, { transform: st.style.transform + " translateY(-" + Math.hypot((b.x - x) * s.w, (b.y - y) * s.h) + "px)", opacity: 0.2 }], { duration: 220, easing: "ease-in" });
    setTimeout(function () { st.remove(); }, 230);
    if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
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
