/* ============================================================
   iPhone giveaway: parachute airdrops that drift down through every page,
   one per colour. Tap a drop to catch it and open the "Enter to win" form.
   Settings, draw date and rules text: COACH.giveaway in coach/config.js.
   Official rules + entry form also live at /giveaway/.
   ============================================================ */
(function () {
  "use strict";
  var C = window.COACH || {}, G = C.giveaway;
  if (!G || window.__gw) return; window.__gw = 1;
  var me = document.currentScript && document.currentScript.src || "";
  var ROOT = me ? me.replace(/coach\/giveaway\.js.*$/, "") : "/";
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(ev, p) { try { if (window.gtag) gtag("event", ev, p || {}); } catch (e) {} }

  if (/[?&]giveaway=preview/.test(location.search)) ss("gw-preview", "1");
  var LIVE = !!(G.drawDate && G.formAction);
  var PREVIEW = !LIVE && (ss("gw-preview") === "1" || ls("coach-owner") === "1");
  var CLOSED = !!(G.drawDate && Date.now() > Date.parse(G.drawDate + "T20:00:00-05:00"));
  var ON_PAGE = !!document.getElementById("gw-inline");          // the /giveaway/ page renders the form inline
  if (!LIVE && !PREVIEW && !ON_PAGE) return;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var DATE = G.drawDate ? new Date(G.drawDate + "T12:00:00Z").toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : "the draw date (coming soon)";
  var PRIZE = G.prize || "PTA-Approved iPhone 18 Pro";
  var RULES = ROOT + "giveaway/";
  var COLS = [
    { k: "blue", n: "Blue", a: "#7fa6d3", b: "#eef4fb", g: "rgba(140,180,230,.65)" },
    { k: "silver", n: "Silver", a: "#b9bdc4", b: "#ffffff", g: "rgba(235,235,240,.7)" },
    { k: "burgundy", n: "Burgundy", a: "#7d2433", b: "#f6e3e6", g: "rgba(200,70,95,.6)" },
    { k: "black", n: "Black", a: "#1e1e22", b: "#e8c87e", g: "rgba(232,200,126,.55)" }
  ];
  function img(k) { return ROOT + "assets/giveaway/iphone-" + k + ".webp"; }
  COLS.forEach(function (c) { var i = new Image(); i.src = img(c.k); });   // preload so drops never appear empty

  var css = document.createElement("style");
  css.textContent = `
.gwd{position:fixed;left:0;top:0;z-index:95;pointer-events:none;will-change:transform;contain:layout style}
.gwd__chute{display:block;overflow:visible;filter:drop-shadow(0 10px 14px rgba(0,0,0,.35));transform-origin:50% 91%}
.gwd__load{position:absolute;left:50%;top:calc(var(--w) * 1.0);width:calc(var(--w) * .5);margin-left:calc(var(--w) * -.25);padding:0;border:0;background:none;cursor:pointer;pointer-events:auto;transform-origin:50% 0;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.gwd__load:focus-visible{outline:2px solid #e8c87e;outline-offset:6px;border-radius:12px}
.gwd__straps{display:block;width:100%;height:calc(var(--w) * .1);overflow:visible}
.gwd__ph{position:relative;display:block}
.gwd__ph img{display:block;width:100%;height:auto;filter:drop-shadow(0 14px 18px rgba(0,0,0,.5)) drop-shadow(0 0 16px var(--glow));pointer-events:none;user-select:none;-webkit-user-drag:none}
.gwd__ph::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.35) 45%,transparent 60%);background-size:250% 100%;mix-blend-mode:overlay;animation:gwShine 3.2s ease-in-out infinite;-webkit-mask:var(--m) center/100% 100% no-repeat;mask:var(--m) center/100% 100% no-repeat;pointer-events:none}
@keyframes gwShine{0%,40%{background-position:150% 0}75%,100%{background-position:-60% 0}}
.gwd__tw{position:absolute;width:10px;height:10px;pointer-events:none;background:radial-gradient(circle,#fff 0 18%,transparent 60%);animation:gwTw 1.8s ease-in-out infinite}
.gwd__tw::before,.gwd__tw::after{content:"";position:absolute;left:50%;top:50%;width:2px;height:14px;margin:-7px 0 0 -1px;background:linear-gradient(transparent,#fff,transparent);border-radius:2px}
.gwd__tw::after{transform:rotate(90deg)}
@keyframes gwTw{0%,100%{transform:scale(.2) rotate(0);opacity:0}50%{transform:scale(1) rotate(45deg);opacity:1}}
.gwd__tag{position:absolute;left:50%;top:calc(100% + 8px);transform:translateX(-50%);white-space:nowrap;padding:.32rem .7rem;border-radius:999px;background:linear-gradient(180deg,#ffe7a3,#e8c87e 55%,#c9973f);color:#1a1206;font:800 .72rem/1 system-ui,-apple-system,sans-serif;box-shadow:0 6px 16px -4px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.5) inset;animation:gwTag 1.6s ease-in-out infinite}
@keyframes gwTag{50%{transform:translateX(-50%) scale(1.07)}}
.gwd.caught .gwd__chute{transition:transform .7s cubic-bezier(.3,0,.6,1),opacity .7s;transform:translateY(-160px) scale(.6) rotate(-14deg)!important;opacity:0}
.gwd.caught .gwd__load{transition:transform .45s cubic-bezier(.2,1.6,.4,1);transform:scale(1.35)!important}
.gwd.caught .gwd__tag{opacity:0;transition:opacity .2s}
.gwb{position:fixed;z-index:10060;pointer-events:none;width:0;height:0}
.gwb i{position:absolute;left:0;top:0;width:8px;height:8px;border-radius:2px;background:var(--c);transform:translate(-50%,-50%);animation:gwBurst .9s cubic-bezier(.15,.7,.3,1) forwards}
@keyframes gwBurst{to{transform:translate(calc(-50% + var(--x)),calc(-50% + var(--y))) rotate(var(--r));opacity:0}}
.gwchip{position:fixed;z-index:95;left:50%;bottom:calc(150px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:.5rem;padding:.35rem .4rem .35rem .9rem;border-radius:999px;border:1px solid #c9a45c;background:#0d1020;color:#fff;font:700 .85rem system-ui,sans-serif;box-shadow:0 10px 30px -8px rgba(0,0,0,.7)}
.gwchip button{border:0;cursor:pointer;font:inherit}.gwchip .go{padding:.4rem .8rem;border-radius:999px;background:#e8c87e;color:#1a1206}.gwchip .x{background:none;color:#aaa;font-size:1.1rem;padding:0 .4rem}
.gwm{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:16px;background:radial-gradient(ellipse at 50% 30%,rgba(40,28,70,.75),rgba(3,4,10,.88));-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);animation:gwFade .25s ease-out;overflow-y:auto}
@keyframes gwFade{from{opacity:0}}
.gwm__card{position:relative;width:min(440px,100%);max-height:calc(100dvh - 32px);overflow-y:auto;margin:auto;padding:1.1rem 1.2rem 1.2rem;border-radius:28px;border:1px solid rgba(232,200,126,.45);background:linear-gradient(180deg,#171329,#0b0a14 70%);color:#f3eee3;font:400 .95rem/1.5 system-ui,-apple-system,sans-serif;box-shadow:0 40px 90px -30px rgba(0,0,0,.9),0 0 60px rgba(232,200,126,.12);animation:gwPop .45s cubic-bezier(.2,1.4,.4,1)}
@keyframes gwPop{from{transform:translateY(30px) scale(.92);opacity:0}}
.gwm.gw-inline{position:static;inset:auto;z-index:auto;display:block;padding:0;background:none;-webkit-backdrop-filter:none;backdrop-filter:none;animation:none;overflow:visible}
.gw-inline .gwm__card{animation:none;max-height:none;margin:0 auto}
.gwm__x{position:absolute;top:10px;right:12px;width:36px;height:36px;border:0;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;font-size:1.3rem;cursor:pointer}
.gwm__stage{position:relative;height:190px;display:flex;align-items:center;justify-content:center;margin:.2rem 0 .3rem}
.gwm__stage::before{content:"";position:absolute;width:210px;height:210px;border-radius:50%;background:radial-gradient(circle,var(--glow) 0,transparent 65%);filter:blur(8px);transition:background .4s}
.gwm__stage::after{content:"";position:absolute;inset:-20% 10%;background:conic-gradient(from 0deg,transparent 0 8%,rgba(255,231,163,.18) 10%,transparent 12% 33%,rgba(255,231,163,.14) 35%,transparent 37% 58%,rgba(255,231,163,.18) 60%,transparent 62% 83%,rgba(255,231,163,.14) 85%,transparent 87%);border-radius:50%;animation:gwRays 14s linear infinite;-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%)}
@keyframes gwRays{to{transform:rotate(360deg)}}
.gwm__stage img{position:relative;z-index:1;height:180px;width:auto;filter:drop-shadow(0 18px 24px rgba(0,0,0,.6));animation:gwFloat 3.6s ease-in-out infinite}
@keyframes gwFloat{50%{transform:translateY(-8px) rotate(-2deg)}}
.gwm__k{margin:0;text-align:center;font:800 .68rem system-ui;letter-spacing:.2em;color:#e8c87e}
.gwm h1,.gwm h2{margin:.2rem 0 .1rem;text-align:center;font:600 1.55rem/1.2 "Playfair Display",Georgia,serif;background:linear-gradient(180deg,#fff6d6,#e8c87e 60%,#b98a3a);-webkit-background-clip:text;background-clip:text;color:transparent}
.gwm__sub{margin:0 0 .8rem;text-align:center;color:#c9c2d6;font-size:.88rem}
.gwm form{display:grid;gap:.55rem}
.gwm [hidden]{display:none!important}
.gwm label.f{display:grid;gap:.2rem;font-size:.78rem;font-weight:700;color:#d8d0e6}
.gwm input[type=text],.gwm input[type=email],.gwm input[type=tel]{width:100%;box-sizing:border-box;padding:.7rem .85rem;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font:500 1rem system-ui,sans-serif;outline:none;transition:border-color .15s,box-shadow .15s}
.gwm input:focus{border-color:#e8c87e;box-shadow:0 0 0 3px rgba(232,200,126,.2)}
.gwm__sw{display:flex;gap:.5rem;justify-content:center;border:0;margin:0 0 .1rem;padding:0}
.gwm__sw legend{width:100%;text-align:center;font-size:.78rem;font-weight:700;color:#d8d0e6;margin-bottom:.3rem}
.gwm__sw label{position:relative;cursor:pointer}
.gwm__sw input{position:absolute;opacity:0;inset:0}
.gwm__sw span{display:block;width:30px;height:30px;border-radius:50%;background:var(--s);box-shadow:0 0 0 2px #0b0a14,0 0 0 3px rgba(255,255,255,.25);transition:box-shadow .15s,transform .15s}
.gwm__sw input:checked+span{box-shadow:0 0 0 2px #0b0a14,0 0 0 4px #e8c87e;transform:scale(1.1)}
.gwm__sw input:focus-visible+span{outline:2px solid #fff;outline-offset:4px}
.gwm__ck{display:flex;gap:.55rem;align-items:flex-start;font-size:.8rem;color:#d8d0e6;cursor:pointer}
.gwm__ck input{margin-top:.2rem;width:18px;height:18px;accent-color:#e8c87e;flex:none}
.gwm a{color:#e8c87e}
.gwm__go{margin-top:.2rem;padding:.9rem 1rem;border:0;border-radius:16px;background:linear-gradient(180deg,#ffe7a3,#e8c87e 50%,#c9973f);color:#1a1206;font:900 1.02rem system-ui,sans-serif;cursor:pointer;box-shadow:0 12px 30px -10px rgba(232,200,126,.7);transition:transform .1s}
.gwm__go:active{transform:scale(.98)}.gwm__go[disabled]{opacity:.6;cursor:wait}
.gwm__err{min-height:1em;margin:0;color:#ff9d8a;font-size:.82rem;text-align:center}
.gwm__fine{margin:.3rem 0 0;font-size:.7rem;line-height:1.45;color:#8f88a0;text-align:center}
.gwm__pv{margin:.2rem 0 0;padding:.45rem .7rem;border-radius:12px;background:rgba(255,200,80,.1);border:1px dashed rgba(255,200,80,.5);color:#ffd77a;font-size:.75rem;text-align:center}
.gwm__done{text-align:center;padding:.4rem 0 .2rem}
.gwm__done h3{margin:.3rem 0;font:600 1.5rem "Playfair Display",Georgia,serif;color:#fff3c8}
.gwm__done .row{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:.9rem}
.gwm__done .row a,.gwm__done .row button{padding:.65rem 1rem;border-radius:999px;border:1px solid rgba(232,200,126,.5);background:none;color:#f3eee3;font:700 .85rem system-ui;text-decoration:none;cursor:pointer}
.gwm__done .row .wa{background:#25d366;border-color:#25d366;color:#04210f}
.gwm__snz{display:block;margin:.7rem auto 0;border:0;background:none;color:#8f88a0;font:600 .75rem system-ui;cursor:pointer;text-decoration:underline}
@media(max-width:420px){.gwm__stage{height:160px}.gwm__stage img{height:150px}.gwm h1,.gwm h2{font-size:1.35rem}}
`;
  document.head.appendChild(css);

  /* ---------------- the parachute ---------------- */
  var uid = 0, N = 8, APX = 100, APY = 7, RING = { x: 100, y: 200 };
  function rim(i, t, seed) {   // hem point i (0..N): cosine spacing gives the dome its perspective
    var u = i / N, x = APX - 82 * Math.cos(Math.PI * u), y = 62 + 9 * Math.sin(Math.PI * u);
    return [x + 1.6 * Math.sin(t * 3.1 + i * 1.7 + seed), y + 1.2 * Math.sin(t * 4.3 + i * 2.1 + seed)];
  }
  function chuteFrame(d, t) {
    var P = [], i;
    for (i = 0; i <= N; i++) P.push(rim(i, t, d.seed));
    for (i = 0; i < N; i++) {
      var a = P[i], b = P[i + 1], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 + 7 + 2.2 * Math.sin(t * 5 + i * 1.3 + d.seed);   // scalloped, fluttering hem
      var ca = [APX + (a[0] - APX) * 1.18, 16], cb = [APX + (b[0] - APX) * 1.18, 16];
      d.gores[i].setAttribute("d", "M" + APX + " " + APY + "Q" + ca[0].toFixed(1) + " " + ca[1] + " " + a[0].toFixed(1) + " " + a[1].toFixed(1) +
        "Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " + b[0].toFixed(1) + " " + b[1].toFixed(1) + "Q" + cb[0].toFixed(1) + " " + cb[1] + " " + APX + " " + APY + "Z");
    }
    var outline = "M" + APX + " " + APY;
    outline += "Q" + (APX - 97) + " 16 " + P[0][0].toFixed(1) + " " + P[0][1].toFixed(1);
    for (i = 0; i < N; i++) { var a2 = P[i], b2 = P[i + 1]; outline += "Q" + ((a2[0] + b2[0]) / 2).toFixed(1) + " " + ((a2[1] + b2[1]) / 2 + 7 + 2.2 * Math.sin(t * 5 + i * 1.3 + d.seed)).toFixed(1) + " " + b2[0].toFixed(1) + " " + b2[1].toFixed(1); }
    outline += "Q" + (APX + 97) + " 16 " + APX + " " + APY + "Z";
    d.shade.setAttribute("d", outline); d.hi.setAttribute("d", outline); if (d.edge) d.edge.setAttribute("d", outline);
    var cords = "";
    for (i = 0; i <= N; i++) cords += "M" + P[i][0].toFixed(1) + " " + P[i][1].toFixed(1) + "Q" + ((P[i][0] + RING.x) / 2 + (P[i][0] - RING.x) * .06).toFixed(1) + " " + ((P[i][1] + RING.y) / 2) + " " + RING.x + " " + RING.y;
    d.cords.setAttribute("d", cords);
  }
  function buildDrop(col) {
    var id = "gw" + (++uid), w = innerWidth < 600 ? 136 : 172;
    var el = document.createElement("div");
    el.className = "gwd"; el.style.setProperty("--w", w + "px"); el.style.setProperty("--glow", col.g);
    var g = "";
    for (var i = 0; i < N; i++) g += '<path fill="' + (i % 2 ? col.b : col.a) + '"/>';
    el.innerHTML =
      '<svg class="gwd__chute" width="' + w + '" height="' + (w * 1.1) + '" viewBox="0 0 200 220" aria-hidden="true">' +
        '<defs><radialGradient id="' + id + 'h" cx="34%" cy="18%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="' + id + 's" x1="0" y1="0" x2="0" y2="1"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></linearGradient>' +
        '<linearGradient id="' + id + 'e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".35"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".4"/></linearGradient></defs>' +
        '<path class="c" fill="none" stroke="rgba(245,239,224,.85)" stroke-width=".9"/>' +
        '<g class="g" stroke="rgba(0,0,0,.18)" stroke-width=".6">' + g + "</g>" +
        '<path class="s" fill="url(#' + id + 's)"/><path class="e" fill="url(#' + id + 'e)"/><path class="hl" fill="url(#' + id + 'h)"/>' +
        '<ellipse cx="100" cy="8.5" rx="7" ry="2.2" fill="rgba(0,0,0,.35)"/>' +
        '<circle cx="100" cy="200" r="3.6" fill="none" stroke="#e8c87e" stroke-width="1.8"/>' +
      "</svg>" +
      '<button type="button" class="gwd__load" aria-label="Enter to win a ' + esc(PRIZE) + ' (' + col.n + ')">' +
        '<svg class="gwd__straps" viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0L8 20M50 0L92 20" stroke="rgba(245,239,224,.9)" stroke-width="1.4" fill="none" vector-effect="non-scaling-stroke"/></svg>' +
        '<span class="gwd__ph" style="--m:url(' + img(col.k) + ')"><img src="' + img(col.k) + '" alt="" width="360" height="442" draggable="false">' +
        '<i class="gwd__tw" style="left:-6%;top:12%;animation-delay:.2s"></i><i class="gwd__tw" style="right:-4%;top:46%;animation-delay:1s"></i><i class="gwd__tw" style="left:30%;bottom:-4%;animation-delay:1.6s"></i></span>' +
        '<span class="gwd__tag">🎁 Tap to enter</span>' +
      "</button>";
    var svg = el.firstChild;
    var d = {
      el: el, svg: svg, load: el.querySelector(".gwd__load"), col: col, w: w, seed: Math.random() * 10,
      gores: svg.querySelectorAll(".g path"), shade: svg.querySelector(".s"), hi: svg.querySelector(".hl"), cords: svg.querySelector(".c")
    };
    d.edge = svg.querySelector(".e");
    var h = w * 1.95, vh = innerHeight;
    d.h = h; d.x0 = 12 + Math.random() * Math.max(10, innerWidth - w - 24); d.y = -h - 10; d.t = 0;
    d.vt = (vh + h) / (12.5 + Math.random() * 3.5);            // terminal descent: crosses the screen in ~12-16 s
    d.ax = Math.min(70, innerWidth * .1); d.p = [Math.random() * 6, Math.random() * 6, Math.random() * 6, Math.random() * 6];
    d.load.addEventListener("click", function () { catchDrop(d); });
    document.body.appendChild(el);
    chuteFrame(d, 0);
    return d;
  }
  var drops = [], raf = 0, last = 0, chk = 0, held = false;
  function tick(now) {
    var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (now - chk > 400) {   // another pop-up opened while drops are mid-air: hide and pause them until it closes
      chk = now; var h2 = otherPopup();
      if (h2 !== held) { held = h2; drops.forEach(function (d) { d.el.style.visibility = held ? "hidden" : ""; }); }
    }
    if (held) { raf = requestAnimationFrame(tick); return; }
    for (var i = drops.length - 1; i >= 0; i--) {
      var d = drops[i];
      if (d.caught) continue;
      d.t += dt; var t = d.t;
      var open = 1 - Math.exp(-5.5 * t) * Math.cos(8 * t) * .86;           // canopy snaps open with a little overshoot
      var v = d.vt + (340 - d.vt) * Math.exp(-t / .55);                     // free-fall, then the canopy brakes it
      d.y += v * dt;
      var x = d.x0 + d.ax * Math.sin(.33 * t + d.p[0]) + 14 * Math.sin(.95 * t + d.p[1]);
      var vx = d.ax * .33 * Math.cos(.33 * t + d.p[0]) + 14 * .95 * Math.cos(.95 * t + d.p[1]);
      var tilt = vx * .09 + 2.6 * Math.sin(1.15 * t + d.p[2]);
      var swing = 8.5 * Math.sin(1.7 * t + d.p[3]) * (1 - Math.exp(-t / 1.1)) - 20 * Math.exp(-2.2 * t) * Math.cos(5.5 * t) - vx * .12;   // pendulum lag + deploy jolt
      var br = Math.sin(2.5 * t + d.seed);
      d.el.style.transform = "translate3d(" + x.toFixed(1) + "px," + d.y.toFixed(1) + "px,0) rotate(" + tilt.toFixed(2) + "deg)";
      d.svg.style.transform = "scale(" + (open * (1 + .03 * br)).toFixed(3) + "," + (open * (1 - .025 * br)).toFixed(3) + ")";
      d.load.style.transform = "rotate(" + swing.toFixed(2) + "deg)";
      chuteFrame(d, t);
      if (d.y > innerHeight + 30) { d.el.remove(); drops.splice(i, 1); }
    }
    raf = drops.length ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  }
  function launch(col) { drops.push(buildDrop(col)); if (!raf) raf = requestAnimationFrame(tick); }
  function burst(x, y, n) {
    var b = document.createElement("div"); b.className = "gwb"; b.style.left = x + "px"; b.style.top = y + "px";
    var cs = ["#ffe7a3", "#e8c87e", "#fff", "#c9973f", "#ff9dbb", "#9fd3ff"], h = "";
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, r = 60 + Math.random() * 120; h += '<i style="--c:' + cs[i % cs.length] + ";--x:" + (Math.cos(a) * r).toFixed(0) + "px;--y:" + (Math.sin(a) * r - 30).toFixed(0) + "px;--r:" + (Math.random() * 720 - 360).toFixed(0) + "deg;width:" + (5 + Math.random() * 6).toFixed(0) + "px\"></i>"; }
    b.innerHTML = h; document.body.appendChild(b); setTimeout(function () { b.remove(); }, 1000);
  }
  function catchDrop(d) {
    if (d.caught) return; d.caught = 1;
    var r = d.load.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 28);
    d.el.classList.add("caught"); ga("giveaway_drop_tap", { colour: d.col.k });
    setTimeout(function () { openModal(d.col.k); d.el.style.transition = "opacity .3s"; d.el.style.opacity = "0"; setTimeout(function () { d.el.remove(); var k = drops.indexOf(d); if (k > -1) drops.splice(k, 1); }, 320); }, 420);
  }

  /* ---------------- entry form ---------------- */
  function entered() { return !!ls("gw-entered"); }
  function formHTML(pick, inline) {
    var sw = COLS.map(function (c) { return '<label title="' + c.n + '"><input type="radio" name="colour" value="' + c.n + '"' + (c.k === pick ? " checked" : "") + ' aria-label="' + c.n + '"><span style="--s:' + (c.k === "black" ? "#26262b" : c.a) + '"></span></label>'; }).join("");
    var col = COLS.filter(function (c) { return c.k === pick; })[0] || COLS[0];
    return '<div class="gwm__card" style="--glow:' + col.g + '">' +
      '<button type="button" class="gwm__x" aria-label="Close">×</button>' +
      '<div class="gwm__stage"><img src="' + img(col.k) + '" alt="' + esc(PRIZE) + ' in ' + col.n + '"></div>' +
      '<p class="gwm__k">🎁 FREE GIVEAWAY · 1 WINNER</p>' +
      (inline ? '<h1 id="gwm-t">' : '<h2 id="gwm-t">') + "Win a " + esc(PRIZE) + (inline ? "</h1>" : "</h2>") +   // the page's main heading on /giveaway/
      (!LIVE && !PREVIEW ? '<p class="gwm__sub">Entries open soon. Check back here, or message ' + esc(C.whatsappName || "us") + ' on WhatsApp to hear when it starts.</p></div>' :
      CLOSED ? '<p class="gwm__sub">This giveaway has ended. The winner was drawn on ' + esc(DATE) + " and contacted directly. Thanks to everyone who entered!</p></div>" :
      '<p class="gwm__sub">Free to enter. One winner drawn at random on <b>' + esc(DATE) + "</b>.</p>" +
      (entered() ? '<div class="gwm__done"><h3>You\'re already entered ✓</h3><p>We\'ll contact the winner by WhatsApp and email after the draw on ' + esc(DATE) + ".</p></div></div>" :
      '<form novalidate>' +
        '<label class="f">Full name<input type="text" name="name" autocomplete="name" required maxlength="80"></label>' +
        '<label class="f">Email<input type="email" name="email" autocomplete="email" required maxlength="120"></label>' +
        '<label class="f">WhatsApp number (with country code)<input type="tel" name="whatsapp" autocomplete="tel" inputmode="tel" placeholder="+92 300 1234567" required maxlength="24"></label>' +
        '<fieldset class="gwm__sw"><legend>Colour you\'d like</legend>' + sw + "</fieldset>" +
        '<label class="f">Skill-testing question: ' + esc(G.skillQuestion) + '<input type="text" name="answer" inputmode="numeric" autocomplete="off" required maxlength="10"></label>' +
        '<label class="gwm__ck"><input type="checkbox" name="rules" required><span>I\'m 18 or older and I agree to the <a href="' + RULES + '#rules" target="_blank" rel="noopener">Official Rules</a>.</span></label>' +
        '<label class="gwm__ck"><input type="checkbox" name="updates"><span>Optional: send me future giveaways and mango shipment news on WhatsApp or email. I can unsubscribe anytime.</span></label>' +
        '<p class="gwm__err" role="alert"></p>' +
        '<button class="gwm__go" type="submit">Enter the draw →</button>' +
        (PREVIEW ? '<p class="gwm__pv">Preview only: visitors can\'t see this yet and entries aren\'t being saved. It goes live once the draw date and Google Form are set.</p>' : "") +
        '<p class="gwm__fine">No purchase necessary. One entry per person. Odds depend on the number of eligible entries. Apple is not a sponsor of this giveaway and isn\'t involved in it. Your details are used only to run the giveaway and contact the winner (and for updates only if you tick the box). <a href="' + RULES + '#rules" target="_blank" rel="noopener">Official Rules</a></p>' +
      "</form>" +
      '<div class="gwm__done" hidden><h3>You\'re entered! 🎉</h3><p>Good luck! The winner is drawn on <b>' + esc(DATE) + "</b> and contacted by WhatsApp and email.</p>" +
        '<div class="row"><a class="wa" href="https://wa.me/' + esc(C.whatsapp || "") + "?text=" + encodeURIComponent("Assalam-o-alaikum! I just entered the iPhone 18 Pro giveaway 🎁 https://crabbyai.github.io/mus/giveaway/") + '" target="_blank" rel="noopener">💬 Say salam on WhatsApp</a>' +
        '<button type="button" class="sh">📤 Tell a friend</button></div></div>' +
      '<button type="button" class="gwm__snz">Not now · hide the drops for a day</button></div>'));
  }
  function wire(root, pick, onClose) {
    var card = root.querySelector(".gwm__card"), form = root.querySelector("form"), stage = root.querySelector(".gwm__stage img");
    var x = root.querySelector(".gwm__x"); if (x) x.onclick = onClose;
    var snz = root.querySelector(".gwm__snz"); if (snz) snz.onclick = function () { ls("gw-snooze", String(Date.now() + 864e5)); ga("giveaway_snooze"); onClose(); };
    if (!form) return;
    form.addEventListener("change", function (e) {
      if (e.target.name !== "colour") return;
      var c = COLS.filter(function (x) { return x.n === e.target.value; })[0];
      stage.src = img(c.k); stage.alt = PRIZE + " in " + c.n; card.style.setProperty("--glow", c.g);
    });
    var err = form.querySelector(".gwm__err"), btn = form.querySelector(".gwm__go");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements, name = f.name.value.trim(), email = f.email.value.trim(), wa = f.whatsapp.value.trim(), digits = wa.replace(/\D/g, "");
      var colour = (form.querySelector("input[name=colour]:checked") || {}).value || "";
      function bad(msg, el) { err.textContent = msg; if (el) el.focus(); }
      if (name.length < 2) return bad("Please enter your name.", f.name);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad("Please enter a valid email.", f.email);
      if (digits.length < 8 || digits.length > 15) return bad("Please enter your WhatsApp number with the country code.", f.whatsapp);
      if (f.answer.value.replace(/\s/g, "") !== String(G.skillAnswer)) return bad("That's not the right answer to the skill-testing question. Try again.", f.answer);
      if (!f.rules.checked) return bad("Please confirm you're 18+ and agree to the Official Rules.", f.rules);
      err.textContent = ""; btn.disabled = true; btn.textContent = "Entering…";
      function done() {
        if (LIVE) ls("gw-entered", JSON.stringify({ t: Date.now() }));   // preview test entries don't switch the drops off
        ga("giveaway_entry_submit", { colour: colour, updates: f.updates.checked ? "yes" : "no" });
        form.hidden = true; if (snz) snz.hidden = true;
        var ok = root.querySelector(".gwm__done"); ok.hidden = false;
        var r = card.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 120, 46);
        drops.forEach(function (d) { d.el.remove(); }); drops = []; stopScheduler();
        var sh = ok.querySelector(".sh");
        if (sh) sh.onclick = function () {
          var url = new URL(RULES, location.href).href, msg = "Free iPhone 18 Pro giveaway. Enter here:";
          if (navigator.share) navigator.share({ title: "iPhone 18 Pro giveaway", text: msg, url: url }).catch(function () {});
          else window.open("https://wa.me/?text=" + encodeURIComponent(msg + " " + url), "_blank", "noopener");
        };
      }
      if (!LIVE) { setTimeout(done, 500); return; }      // preview: nothing is sent
      var F = G.fields || {}, p = new URLSearchParams();
      p.append(F.name, name); p.append(F.email, email); p.append(F.whatsapp, wa);
      if (F.colour && colour) p.append(F.colour, colour);
      p.append(F.answer, f.answer.value.trim());
      p.append(F.rules, "I agree");
      if (F.updates) p.append(F.updates, f.updates.checked ? "Yes" : "No");
      fetch(G.formAction, { method: "POST", mode: "no-cors", body: p }).then(done).catch(function () {
        btn.disabled = false; btn.textContent = "Enter the draw →"; bad("Couldn't send your entry. Check your connection and try again.");
      });
    });
  }
  var modal = null, lastFocus = null;
  function openModal(pick) {
    if (modal) return;
    lastFocus = document.activeElement;
    modal = document.createElement("div"); modal.className = "gwm";
    modal.setAttribute("role", "dialog"); modal.setAttribute("aria-modal", "true"); modal.setAttribute("aria-labelledby", "gwm-t");
    modal.innerHTML = formHTML(pick || COLS[0].k);
    document.body.appendChild(modal);
    wire(modal, pick, closeModal);
    modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener("keydown", onKey, true);
    var first = modal.querySelector("input[name=name]") || modal.querySelector(".gwm__x"); setTimeout(function () { first.focus({ preventScroll: true }); }, 60);
  }
  function onKey(e) { if (e.key === "Escape") closeModal(); }
  function closeModal() {
    if (!modal) return; document.removeEventListener("keydown", onKey, true);
    modal.remove(); modal = null; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  window.gwOpen = openModal;

  /* ---------------- /giveaway/ page: inline form, no drops ---------------- */
  if (ON_PAGE) {
    var box = document.getElementById("gw-inline"); box.classList.add("gwm", "gw-inline");
    box.innerHTML = formHTML("blue", true); box.querySelector(".gwm__x").remove();
    var s2 = box.querySelector(".gwm__snz"); if (s2) s2.remove();
    wire(box, "blue", function () {});
    return;
  }

  /* ---------------- scheduler: drops through every page ---------------- */
  var timer = 0, count = 0, order = COLS.slice(), next = Math.floor(Math.random() * 4);
  function snoozed() { return +(ls("gw-snooze") || 0) > Date.now(); }
  function blocked() { return !!(modal || document.hidden || otherPopup()); }
  function otherPopup() {   // another pop-up, the lock keypad or the full-screen game is actually showing
    var els = document.querySelectorAll('[aria-modal="true"],[role="dialog"],.g3--full,.lko');
    for (var i = 0; i < els.length; i++) if (!els[i].hidden && els[i].getClientRects().length && getComputedStyle(els[i]).visibility !== "hidden") return true;
    return false;
  }
  function stopScheduler() { clearTimeout(timer); timer = 0; }
  function schedule(ms) { stopScheduler(); timer = setTimeout(step, ms); }
  function step() {
    if (CLOSED || entered() || snoozed()) return;
    if (blocked()) return schedule(3000);
    var max = innerWidth < 700 ? 1 : 2;
    if (drops.length >= max) return schedule(2500);
    launch(order[next % 4]); next++; count++;
    schedule(count < 8 ? 7000 + Math.random() * 3000 : 40000 + Math.random() * 15000);   // two full rounds of colours, then now and then
  }
  if (CLOSED || entered() || snoozed()) return;
  if (reduce) {   // no falling motion: a small static invitation instead
    var chip = document.createElement("div"); chip.className = "gwchip";
    chip.innerHTML = '<span>🎁 Win a ' + esc(PRIZE) + '</span><button type="button" class="go">Enter</button><button type="button" class="x" aria-label="Hide">×</button>';
    chip.querySelector(".go").onclick = function () { openModal(COLS[0].k); };
    chip.querySelector(".x").onclick = function () { chip.remove(); ls("gw-snooze", String(Date.now() + 864e5)); };
    setTimeout(function () { document.body.appendChild(chip); }, 5000);
    return;
  }
  schedule(5500);
})();
