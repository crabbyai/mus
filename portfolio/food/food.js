/* MoonLikeReviews · Pakistani Luxury Food Reviews
   Data (data/food-{isb,lhr,khi}.json) → podium, 100-card grid with waxing-moon scores,
   filters, search, review dialog, Moon Roulette, passport + badges, suggest form,
   the star-field sky and the moonbeam that follows the pointer. */
(function () {
  "use strict";
  var D = document, ROOT = D.documentElement;
  var $ = function (id) { return D.getElementById(id); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "16134083945";
  var SITE = "https://crabbyai.github.io/mus/";
  ROOT.classList.add("js");

  function load(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function slug(s) { return String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""); }
  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }

  /* ---------------- vocab ---------------- */
  var CITIES = { isb: ["Islamabad", "اسلام آباد"], lhr: ["Lahore", "لاہور"], khi: ["Karachi", "کراچی"] };
  var CITY_SLUG = { islamabad: "isb", lahore: "lhr", karachi: "khi" };
  var ICON = {
    desi: "M2.5 11.5h2M19.5 11.5h2M4.5 11.5h15c0 4.4-3.4 7.5-7.5 7.5s-7.5-3.1-7.5-7.5zM9 8.5c0-1.2 1-1.6 1-2.8M13.5 8.5c0-1.2 1-1.6 1-2.8",
    bbq: "M3 21L19.5 4.5M7.2 14.8l2 2M10.2 11.8l2 2M13.2 8.8l2 2M5.6 16.4a2 2 0 0 0 2.8 2.8l1.6-1.6-2.8-2.8zM8.6 13.4a2 2 0 0 0 2.8 2.8l1.6-1.6-2.8-2.8zM11.6 10.4a2 2 0 0 0 2.8 2.8l1.6-1.6-2.8-2.8z",
    nashta: "M3 11h18a9 9 0 0 1-18 0zM8 7.5c0-1.2 1-1.6 1-2.8M12 7.5c0-1.2 1-1.6 1-2.8M16 7.5c0-1.2 1-1.6 1-2.8",
    biryani: "M2 18.5h20M4 18.5c0-5 3.6-8 8-8s8 3 8 8M12 10.5V8M9.5 7.5h5M8.5 15h.01M12 13.5h.01M15.5 15h.01M10.5 16.5h.01M13.8 16.6h.01",
    steak: "M5.5 8c3-3.5 9.5-3.5 12.5 0s2.5 9-1.5 10.5-7 .5-9-1.5S2.5 11.5 5.5 8zM10 11.5a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
    italian: "M3 5.5c6-3 12-3 18 0L12 21.5zM8.5 9.5h.01M14.5 9h.01M12 14.5h.01M4.4 8.2c5-2.2 10.2-2.2 15.2 0",
    chinese: "M5 10h14l-1.6 10H6.6zM5 10l1.4-3.5h11.2L19 10M13 4.5l6-2.5M13.5 7l7-2.5",
    japanese: "M4 10a8 3.5 0 1 0 16 0 8 3.5 0 1 0-16 0zM4 10v4a8 3.5 0 0 0 16 0v-4M9 10a3 1.3 0 1 0 6 0 3 1.3 0 1 0-6 0z",
    asian: "M3 12h18a9 8 0 0 1-18 0zM13.5 9.5l6.5-7.5M10 9.5l8-7.5M8 21h8",
    arabic: "M9.5 3.5h4M11.5 3.5v2.3C8 7 7 9.8 7 13v5.5h9V13c0-2.6-.8-4.8-2.8-6M16 11.5l3.5-2.5M5.5 18.5h12",
    cafe: "M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6zM17 11h1.5a2.5 2.5 0 0 1 0 5H17M8.5 3c0 1.2-1 1.6-1 2.8M12.5 3c0 1.2-1 1.6-1 2.8",
    dessert: "M5 12h14l-2 9H7zM5 12a7 5 0 0 1 14 0M12 5.5a1.5 1.5 0 1 0 .01 0M10 12l.6 9M14 12l-.6 9",
    burger: "M4 11a8 6 0 0 1 16 0zM3 14h18M4.5 17h15v.5a2.5 2.5 0 0 1-2.5 2.5H7a2.5 2.5 0 0 1-2.5-2.5zM8.5 8h.01M12 7h.01M15.5 8h.01",
    seafood: "M2.5 12c3-4 7-6 10.5-6 4 0 6.8 2.8 8 6-1.2 3.2-4 6-8 6-3.5 0-7.5-2-10.5-6zM2.5 8l2.5 4-2.5 4M16.5 11h.01",
    buffet: "M3 17.5h18M5 17.5a7 7 0 0 1 14 0M12 8.5V6.5M10 6.5h4M2 20.5h20",
    fine: "M12 7.5a4.5 4.5 0 1 0 .01 0zM12 4a8 8 0 1 0 .01 0M2.5 3.5v5a1.5 1.5 0 0 0 3 0v-5M4 10v10.5M21.5 3.5c-1.5 1-2.2 3-2.2 6.5h2.2v10.5"
  };
  window.ML_ICONS = ICON;
  var CUI = {
    desi: ["Desi & Karahi", "دیسی"], bbq: ["BBQ & Tikka", "بار بی کیو"], nashta: ["Nashta & Nihari", "ناشتہ"], biryani: ["Biryani", "بریانی"],
    fine: ["Fine Dining", "شاہانہ"], steak: ["Steakhouse", "اسٹیک"], italian: ["Italian & Pizza", "اطالوی"], chinese: ["Chinese", "چائنیز"],
    japanese: ["Japanese & Sushi", "جاپانی"], asian: ["Thai & Pan-Asian", "ایشین"], arabic: ["Arabic, Afghan & Uzbek", "عربی"],
    seafood: ["Seafood", "سمندری"], buffet: ["Buffets", "بوفے"], burger: ["Burgers & Fried Chicken", "برگر"], cafe: ["Cafés & Brunch", "کیفے"], dessert: ["Desserts & Bakeries", "میٹھا"]
  };
  var VIBE = {
    rooftop: ["Rooftop", "چھت"], view: ["Great view", "نظارہ"], fine: ["Fine dining", "شاہانہ"], hotel: ["Five-star hotel", "ہوٹل"],
    legend: ["Legend", "پرانا نام"], family: ["Family", "خاندان"], date: ["Date night", "ڈیٹ"], late: ["Late night", "رات گئے"], "new": ["Newer spot", "نیا"]
  };
  var TIERS = [[0, "Bilkul Bakwas", "بالکل بکواس"], [1, "Bakwas", "بکواس"], [3, "Guzara", "گزارا"], [4.5, "Theek Thaak", "ٹھیک ٹھاک"], [6, "Acha", "اچھا"], [7, "Bohat Acha", "بہت اچھا"], [8, "Zabardast", "زبردست"], [8.5, "Kamaal", "کمال"], [9, "Chand Jaisa", "چاند جیسا"], [9.7, "Poora Chand", "پورا چاند"]];
  function tier(s) { var t = TIERS[0]; for (var i = 0; i < TIERS.length; i++) if (s >= TIERS[i][0] - 1e-9) t = TIERS[i]; return t; }

  /* ---------------- moon phase SVG ---------------- */
  // lit part of a waxing moon of radius r, f = 0 (new) … 1 (full)
  function litPath(f, r) {
    f = Math.max(0, Math.min(1, f));
    if (f >= .999) return "M0 " + (-r) + "A" + r + " " + r + " 0 1 1 0 " + r + "A" + r + " " + r + " 0 1 1 0 " + (-r) + "z";
    var rx = Math.abs(1 - 2 * f) * r, sw = f > .5 ? 1 : 0;
    return "M0 " + (-r) + "A" + r + " " + r + " 0 0 1 0 " + r + "A" + rx.toFixed(2) + " " + r + " 0 0 " + sw + " 0 " + (-r) + "z";
  }
  var CRATERS = [[-14, -10, 7], [12, 14, 9], [18, -18, 5], [-6, 22, 5], [26, 3, 4], [-24, 8, 4.5], [4, -28, 3.5], [-18, -28, 3], [30, -6, 2.5]];
  var mid = 0;
  function moonSVG(f, cls) {
    var id = "mc" + (++mid), d = litPath(f, 46);
    return '<svg class="' + (cls || "") + '" viewBox="-50 -50 100 100" data-mid="' + id + '" aria-hidden="true">' +
      '<circle r="46" fill="url(#gDark)"/><circle r="46.5" fill="none" stroke="rgba(255,236,190,.22)" stroke-width="1"/>' +
      '<clipPath id="' + id + '"><path class="lp" d="' + d + '"/></clipPath>' +
      '<path class="lp" d="' + d + '" fill="url(#gMoon)"/>' +
      '<g clip-path="url(#' + id + ')" fill="#857d67" opacity=".32">' + CRATERS.map(function (c) { return '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '"/>'; }).join("") + "</g></svg>";
  }
  function setMoon(svg, f) { var d = litPath(f, 46); $$(".lp", svg).forEach(function (p) { p.setAttribute("d", d); }); }

  /* one rAF queue for every number and moon animation on the page */
  var anims = [];
  function tween(dur, fn, done) { if (REDUCED) { fn(1); if (done) done(); return; } anims.push({ t0: performance.now(), dur: dur, fn: fn, done: done }); if (anims.length === 1) requestAnimationFrame(tick); }
  function tick(now) {
    for (var i = anims.length - 1; i >= 0; i--) {
      var a = anims[i], p = Math.min(1, (now - a.t0) / a.dur), e = 1 - Math.pow(1 - p, 3);
      a.fn(e); if (p >= 1) { anims.splice(i, 1); if (a.done) a.done(); }
    }
    if (anims.length) requestAnimationFrame(tick);
  }
  function countTo(el, to, dec, dur) { tween(dur || 1200, function (e) { el.textContent = dec ? fmt(to * e) : Math.round(to * e).toLocaleString(); }); }

  /* ---------------- state ---------------- */
  var DATA = {}, LOADING = {};
  var S = { city: load("ml_city", "isb"), q: "", cui: "all", vibe: "all", sort: "rank", lang: load("ml_lang", "both"), saved: false, eaten: false };
  if (!CITIES[S.city]) S.city = "isb";
  var SAVED = load("ml_saved", {}), EATEN = load("ml_eaten", {});
  if (Array.isArray(SAVED)) SAVED = {};
  function getCity(c) {
    if (DATA[c]) return Promise.resolve(DATA[c]);
    if (LOADING[c]) return LOADING[c];
    LOADING[c] = fetch("data/food-" + c + ".json").then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) {
      j.items.forEach(function (it) { it.c = c; it.id = c + "-" + slug(it.n); it.cn = CITIES[c][0]; it.blob = (it.n + " " + it.a + " " + it.m.join(" ") + " " + (CUI[it.k] || [""])[0] + " " + it.v.map(function (v) { return (VIBE[v] || [v])[0]; }).join(" ") + " " + it.h).toLowerCase(); });
      DATA[c] = j; return j;
    });
    LOADING[c].catch(function () { LOADING[c] = null; });
    return LOADING[c];
  }
  function byId(id) { var c = id.slice(0, 3); return DATA[c] && DATA[c].items.filter(function (it) { return it.id === id; })[0]; }
  function gUrl(it) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(it.n + ", " + it.a + ", " + it.cn + ", Pakistan"); }
  function dUrl(it) { return "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(it.n + ", " + it.a + ", " + it.cn + ", Pakistan"); }
  function shareUrl(it) { return SITE + "#" + it.id; }

  /* ---------------- toast + star burst ---------------- */
  var tt;
  function toast(msg) { var t = $("toast"); t.textContent = msg; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(function () { t.classList.toggle("on", false); }, 2600); }
  function burst(el) {
    if (REDUCED || !el) return;
    var r = el.getBoundingClientRect(), b = D.createElement("div"), host = (el.closest && el.closest("dialog[open]")) || D.body, o = host === D.body ? { left: 0, top: 0 } : host.getBoundingClientRect();
    b.className = "burst"; if (host !== D.body) b.style.position = "absolute";
    b.style.left = (r.left - o.left + r.width / 2) + "px"; b.style.top = (r.top - o.top + r.height / 2) + "px";
    for (var i = 0; i < 16; i++) { var s = D.createElement("i"), a = (i / 16) * Math.PI * 2, d = 40 + Math.random() * 50; s.style.setProperty("--x", Math.cos(a) * d + "px"); s.style.setProperty("--y", Math.sin(a) * d + "px"); b.appendChild(s); }
    host.appendChild(b); setTimeout(function () { b.parentNode && b.parentNode.removeChild(b); }, 1000);
  }

  /* ---------------- SKY: stars, twinkles, shooting stars ---------------- */
  (function sky() {
    var cv = $("sky"); if (!cv || !cv.getContext) return;
    var ctx = cv.getContext("2d"), W, H, DPR, stars = [], shoot = [], last = 0, nextShoot = 2500, run = true;
    function size() {
      DPR = Math.min(devicePixelRatio || 1, 1.75); W = innerWidth; H = innerHeight;
      cv.width = W * DPR; cv.height = H * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var n = Math.min(340, Math.round(W * H / 5200)); stars = [];
      for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H * 1.4, r: Math.random() < .08 ? 1.2 + Math.random() * 1.1 : .35 + Math.random() * .8, p: Math.random() * 6.28, s: .6 + Math.random() * 1.8, d: .02 + Math.random() * .1, c: Math.random() < .14 ? "255,226,160" : (Math.random() < .2 ? "170,200,255" : "255,255,255") });
      if (REDUCED) draw(0);
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      var sy = scrollY;
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i], y = ((s.y - sy * s.d) % (H * 1.4) + H * 1.4) % (H * 1.4) - H * .2;
        if (y < -4 || y > H + 4) continue;
        var a = .35 + .65 * (.5 + .5 * Math.sin(t * .001 * s.s + s.p));
        ctx.globalAlpha = a; ctx.fillStyle = "rgb(" + s.c + ")";
        ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, 6.283); ctx.fill();
        if (s.r > 1.2) { ctx.globalAlpha = a * .25; ctx.beginPath(); ctx.arc(s.x, y, s.r * 3.2, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      for (var j = shoot.length - 1; j >= 0; j--) {
        var m = shoot[j], k = (t - m.t0) / m.dur; if (k >= 1) { shoot.splice(j, 1); continue; }
        var x = m.x + m.vx * k, yy = m.y + m.vy * k, g = ctx.createLinearGradient(x, yy, x - m.vx * .18, yy - m.vy * .18);
        g.addColorStop(0, "rgba(255,248,225," + (1 - k) + ")"); g.addColorStop(1, "rgba(255,248,225,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - m.vx * .18, yy - m.vy * .18); ctx.stroke();
      }
    }
    function loop(t) {
      if (!run) return;
      requestAnimationFrame(loop);
      if (t - last < 33) return; last = t;
      if (t > nextShoot) { nextShoot = t + 3500 + Math.random() * 6000; var ang = .35 + Math.random() * .4; shoot.push({ x: Math.random() * W * .8 + W * .1, y: Math.random() * H * .4, vx: Math.cos(ang) * (W * .45), vy: Math.sin(ang) * (W * .45) * .6, t0: t, dur: 900 + Math.random() * 500 }); }
      draw(t);
    }
    size(); addEventListener("resize", size);
    if (!REDUCED) { requestAnimationFrame(loop); D.addEventListener("visibilitychange", function () { run = !D.hidden; if (run) requestAnimationFrame(loop); }); }
  })();

  /* ---------------- the moonbeam that follows the pointer ---------------- */
  (function beam() {
    var px = 0, py = 0, pend = false, tgt = null;
    addEventListener("pointermove", function (e) {
      px = e.clientX; py = e.clientY; tgt = e.target;
      if (pend) return; pend = true;
      requestAnimationFrame(function () {
        pend = false;
        ROOT.style.setProperty("--mx", px + "px"); ROOT.style.setProperty("--my", py + "px");
        var el = tgt && tgt.closest && tgt.closest(".rc, .city, .fol, .pod, .badge");
        if (el) { var r = el.getBoundingClientRect(); el.style.setProperty("--px", (px - r.left) + "px"); el.style.setProperty("--py", (py - r.top) + "px"); }
      });
    }, { passive: true });
  })();

  /* ---------------- sections light up as they arrive ---------------- */
  var litIO = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("lit"); litIO.unobserve(e.target); D.dispatchEvent(new CustomEvent("ml:lit", { detail: e.target.id })); } });
  }, { threshold: .12, rootMargin: "0px 0px -8% 0px" }) : null;
  $$(".lum").forEach(function (s) { if (litIO) litIO.observe(s); else s.classList.add("lit"); });

  /* hero numbers */
  $$(".hero__stats [data-count]").forEach(function (b, i) { var n = +b.getAttribute("data-count"); b.textContent = "0"; setTimeout(function () { countTo(b, n, false, 1600); }, 500 + i * 120); });

  /* ---------------- MOON METER ---------------- */
  (function meter() {
    var big = $("meterMoon"), rng = $("meterRange"), num = $("meterNum"), w = $("meterWord"), u = $("meterUr"), ticks = $("meterTicks");
    if (!big) return;
    big.outerHTML = moonSVG(.92, "meter__moon").replace("<svg ", '<svg id="meterMoon" ');
    big = $("meterMoon");
    var html = "";
    for (var i = 0; i <= 10; i++) html += '<li><button type="button" data-v="' + i + '" title="' + esc(tier(i)[1]) + '">' + moonSVG(i / 10) + "<span>" + i + "</span></button></li>";
    ticks.innerHTML = html;
    function show(v) {
      v = Math.max(0, Math.min(10, v)); var t = tier(v);
      setMoon(big, v / 10); num.textContent = fmt(v); w.textContent = t[1]; u.textContent = t[2];
      $$("button", ticks).forEach(function (b) { b.classList.toggle("on", +b.getAttribute("data-v") === Math.round(v)); });
    }
    rng.addEventListener("input", function () { show(+rng.value); });
    ticks.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var to = +b.getAttribute("data-v"), from = +rng.value; tween(700, function (k) { var v = from + (to - from) * k; rng.value = v; show(v); }); });
    show(0);
    D.addEventListener("ml:lit", function (e) { if (e.detail === "meter") tween(2200, function (k) { var v = 9.2 * k; rng.value = v; show(v); }); });
    if (!litIO) show(9.2);
  })();

  /* ---------------- filters UI ---------------- */
  function chipsHTML(map, counts, on, allLabel) {
    var h = '<button type="button" class="chip" data-v="all" aria-pressed="' + (on === "all") + '">' + allLabel + "</button>";
    Object.keys(map).forEach(function (k) {
      if (counts && !counts[k]) return;
      h += '<button type="button" class="chip" data-v="' + k + '" aria-pressed="' + (on === k) + '">' + (ICON[k] && map === CUI ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[k] + '"/></svg>' : "") + esc(map[k][0]) + (counts ? " <small>" + counts[k] + "</small>" : "") + "</button>";
    });
    return h;
  }
  function buildFilters() {
    var d = DATA[S.city]; if (!d) return;
    var cc = {}, vc = {};
    d.items.forEach(function (it) { cc[it.k] = (cc[it.k] || 0) + 1; it.v.forEach(function (v) { vc[v] = (vc[v] || 0) + 1; }); });
    if (S.cui !== "all" && !cc[S.cui]) S.cui = "all";
    if (S.vibe !== "all" && !vc[S.vibe]) S.vibe = "all";
    $("cuis").innerHTML = chipsHTML(CUI, cc, S.cui, "All food");
    $("vibes").innerHTML = chipsHTML(VIBE, vc, S.vibe, "Any vibe");
  }
  $("cuis").addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; S.cui = b.getAttribute("data-v"); $$(".chip", this).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render(); });
  $("vibes").addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; S.vibe = b.getAttribute("data-v"); $$(".chip", this).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); render(); });
  var qT; $("q").addEventListener("input", function () { clearTimeout(qT); var v = this.value; qT = setTimeout(function () { S.q = v.trim().toLowerCase(); render(); }, 140); });
  $("sort").addEventListener("change", function () { S.sort = this.value; render(); });
  $("savedOnly").addEventListener("click", function () { S.saved = !S.saved; S.eaten = false; this.setAttribute("aria-pressed", S.saved); render(); });
  $("barTog").addEventListener("click", function () { var o = $("bar").classList.toggle("open"); this.setAttribute("aria-expanded", o); });
  function setLang(l) { S.lang = l; save("ml_lang", l); D.body.classList.toggle("l-en", l === "en"); D.body.classList.toggle("l-ur", l === "ur"); D.body.classList.toggle("l-both", l === "both"); $$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-l") === l); }); }
  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-l")); }); });
  setLang(S.lang);

  /* ---------------- city ---------------- */
  function setCity(c, opts) {
    if (!CITIES[c]) return Promise.resolve();
    S.city = c; save("ml_city", c);
    $$(".city").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-city") === c); });
    $$(".ctabs button").forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-city") === c); });
    $("top3City").textContent = CITIES[c][0]; $("listCity").textContent = CITIES[c][0];
    return getCity(c).then(function () { S.cui = "all"; S.vibe = "all"; buildFilters(); podium(); render(); if (opts && opts.scroll) $(opts.scroll).scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); })
      .catch(function () { $("grid").innerHTML = '<p class="empty">The moon is hiding behind a cloud. Please check your connection and reload.</p>'; });
  }
  $$(".city").forEach(function (b) { b.addEventListener("click", function () { setCity(b.getAttribute("data-city"), { scroll: "top3" }); }); });
  $$(".ctabs button").forEach(function (b) { b.addEventListener("click", function () { setCity(b.getAttribute("data-city")); }); });

  /* ---------------- podium ---------------- */
  function podium() {
    var d = DATA[S.city], el = $("podium"); if (!d) return;
    var top = d.items.slice(0, 3), order = [1, 0, 2];
    el.innerHTML = order.map(function (i) {
      var it = top[i]; if (!it) return ""; var t = tier(it.ms);
      return '<button type="button" class="pod pod--' + (i + 1) + '" data-id="' + it.id + '"><span class="pod__orb"><span class="pod__rank">' + (i + 1) + '</span></span>' +
        '<span class="pod__n">' + esc(it.n) + '</span><span class="pod__a">' + esc(it.a) + '</span><span class="pod__ms"><span data-n="' + it.ms + '">' + fmt(it.ms) + "</span><small> /10</small></span>" +
        '<span class="pod__v">' + esc(t[1]) + '</span><span class="pod__hu ur" lang="ur" dir="rtl">' + esc(it.hu) + '</span><span class="pod__base" aria-hidden="true"><span>' + (i + 1) + "</span></span></button>";
    }).join("");
    $$("[data-n]", el).forEach(function (s) { countTo(s, +s.getAttribute("data-n"), true, 1500); });
  }
  $("podium").addEventListener("click", function (e) { var b = e.target.closest(".pod"); if (b) openRv(b.getAttribute("data-id")); });

  /* ---------------- the grid ---------------- */
  var LIST = [];
  function filtered() {
    var d = DATA[S.city]; if (!d) return [];
    var out = d.items.filter(function (it) {
      if (S.cui !== "all" && it.k !== S.cui) return false;
      if (S.vibe !== "all" && it.v.indexOf(S.vibe) < 0) return false;
      if (S.saved && !SAVED[it.id]) return false;
      if (S.eaten && !EATEN[it.id]) return false;
      if (S.q) { var w = S.q.split(/\s+/); for (var i = 0; i < w.length; i++) if (it.blob.indexOf(w[i]) < 0) return false; }
      return true;
    });
    var key = { taste: 0, vibe: 1, glow: 3 }[S.sort];
    if (S.sort === "az") out.sort(function (a, b) { return a.n.localeCompare(b.n); });
    else if (key != null) out.sort(function (a, b) { return b.s[key] - a.s[key] || a.r - b.r; });
    return out;
  }
  var SVG = {
    save: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 3.5a8.5 8.5 0 1 0 5 12.1A7 7 0 1 1 15.5 3.5z"/></svg>',
    eat: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.6 2.6L16.5 9"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="M8.2 10.8l7.6-4M8.2 13.2l7.6 4"/></svg>',
    dir: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    g: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" fill="currentColor"/></svg>'
  };
  function card(it) {
    var t = tier(it.ms), cu = CUI[it.k] || ["", ""], top = it.r <= 3;
    var tags = it.m.slice(0, 3).map(function (m) { return '<li class="dish">' + esc(m) + "</li>"; }).join("") + it.v.slice(0, 2).map(function (v) { return "<li>" + esc((VIBE[v] || [v])[0]) + "</li>"; }).join("");
    return '<article class="rc' + (top ? " rc--top" : "") + '" data-id="' + it.id + '">' +
      '<div class="rc__top"><span class="rc__rank" title="Rank in ' + esc(it.cn) + '">#' + it.r + '</span><svg class="rc__art" viewBox="0 0 24 24" aria-hidden="true"><path d="' + (ICON[it.k] || ICON.desi) + '"/></svg>' +
      '<div class="rc__score">' + moonSVG(0, "rc__moon") + '<div class="rc__num"><span data-n="' + it.ms + '">0.0</span><small>' + esc(t[1]) + "</small></div></div></div>" +
      '<h3 class="rc__n"><a href="#' + it.id + '">' + esc(it.n) + "</a></h3>" +
      '<p class="rc__a"><span>' + esc(it.a) + "</span><i></i><span>" + esc(cu[0]) + "</span></p>" +
      '<p class="rc__h">“' + esc(it.h) + '”</p><p class="rc__hu ur" lang="ur" dir="rtl">' + esc(it.hu) + "</p>" +
      '<p class="rc__p en">' + esc(it.en) + '</p><p class="rc__p ur" lang="ur" dir="rtl">' + esc(it.ur) + "</p>" +
      '<ul class="rc__tags" aria-label="Must order and vibe">' + tags + "</ul>" +
      '<div class="rc__acts"><a class="btn btn--sm" href="' + gUrl(it) + '" target="_blank" rel="noopener" aria-label="Google reviews for ' + esc(it.n) + '">' + SVG.g + "Google reviews</a>" +
      '<a class="ib" href="' + dUrl(it) + '" target="_blank" rel="noopener" aria-label="Directions to ' + esc(it.n) + '" title="Directions">' + SVG.dir + '</a><span class="sp"></span>' +
      '<button type="button" class="ib" data-act="save" aria-pressed="' + !!SAVED[it.id] + '" aria-label="Save ' + esc(it.n) + '" title="Save">' + SVG.save + "</button>" +
      '<button type="button" class="ib ib--eat" data-act="eat" aria-pressed="' + !!EATEN[it.id] + '" aria-label="I have eaten at ' + esc(it.n) + '" title="Eaten here">' + SVG.eat + "</button>" +
      '<button type="button" class="ib" data-act="share" aria-label="Share ' + esc(it.n) + '" title="Share">' + SVG.share + "</button></div></article>";
  }
  function dishThumb(el, it) {
    var A = window.MLArt, old = el.querySelector(".rc__art"); if (!A || !old || !it.m[0]) return;
    var w = D.createElement("span"); w.innerHTML = A.dish(it.m[0], it.k, { lite: true, cls: "rc__dish" });
    var sv = w.firstChild; sv.setAttribute("aria-hidden", "true"); sv.removeAttribute("role"); old.parentNode.replaceChild(sv, old);
  }
  var cardIO = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cardIO.unobserve(e.target);
      var el = e.target, it = byId(el.getAttribute("data-id")); if (!it) return;
      el.classList.add("is-in"); dishThumb(el, it);
      var m = el.querySelector(".rc__moon"), n = el.querySelector("[data-n]");
      tween(1300, function (k) { setMoon(m, (it.ms / 10) * k); n.textContent = fmt(it.ms * k); });
    });
  }, { threshold: .25 }) : null;
  function render() {
    var d = DATA[S.city], g = $("grid"); if (!d) return;
    LIST = filtered();
    if (cardIO) cardIO.disconnect();
    $("savedN").textContent = Object.keys(SAVED).filter(function (k) { return k.indexOf(S.city) === 0; }).length;
    var filt = S.cui !== "all" || S.vibe !== "all" || S.q || S.saved || S.eaten;
    $("count").innerHTML = "Showing <b>" + LIST.length + "</b> of " + d.items.length + " in " + CITIES[S.city][0] + (S.eaten ? " · places you've eaten at" : "") + (S.saved ? " · your saved moons" : "") + (filt ? ' <button type="button" id="clearF">Clear filters</button>' : "");
    if (!LIST.length) {
      g.innerHTML = '<div class="empty">' + moonSVG(0) + "<p><b>Bilkul bakwas</b>, there's nothing here. Try another filter, or clear them all.</p></div>";
    } else {
      g.innerHTML = LIST.map(card).join("");
      $$(".rc", g).forEach(function (el) {
        if (cardIO) cardIO.observe(el);
        else { var it = byId(el.getAttribute("data-id")); dishThumb(el, it); setMoon(el.querySelector(".rc__moon"), it.ms / 10); el.querySelector("[data-n]").textContent = fmt(it.ms); }
      });
    }
    var cf = $("clearF"); if (cf) cf.addEventListener("click", clearFilters);
  }
  function clearFilters() { S.cui = "all"; S.vibe = "all"; S.q = ""; S.saved = false; S.eaten = false; $("q").value = ""; $("savedOnly").setAttribute("aria-pressed", "false"); buildFilters(); render(); }
  $("grid").addEventListener("click", function (e) {
    var a = e.target.closest(".rc__n a");
    if (a) { e.preventDefault(); openRv(a.closest(".rc").getAttribute("data-id")); return; }
    var b = e.target.closest("[data-act]");
    if (!b) { var rc = e.target.closest(".rc"); if (rc && !e.target.closest("a,button") && !(window.getSelection && String(window.getSelection()).length)) openRv(rc.getAttribute("data-id")); return; }
    var id = b.closest(".rc").getAttribute("data-id"), act = b.getAttribute("data-act");
    if (act === "save") toggleSave(id, b);
    if (act === "eat") toggleEat(id, b);
    if (act === "share") share(byId(id));
  });

  /* ---------------- save / eaten / share ---------------- */
  function syncBtns(id) {
    $$('[data-id="' + id + '"] [data-act="save"], .rv [data-act="save"][data-for="' + id + '"]').forEach(function (b) { b.setAttribute("aria-pressed", !!SAVED[id]); });
    $$('[data-id="' + id + '"] [data-act="eat"], .rv [data-act="eat"][data-for="' + id + '"]').forEach(function (b) { b.setAttribute("aria-pressed", !!EATEN[id]); var l = b.querySelector(".lbl"); if (l) l.textContent = EATEN[id] ? "Eaten here ✓" : "I've eaten here"; });
  }
  function toggleSave(id, el) {
    var it = byId(id); if (!it) return;
    if (SAVED[id]) delete SAVED[id]; else { SAVED[id] = it.n; burst(el); }
    save("ml_saved", SAVED); syncBtns(id);
    $("savedN").textContent = Object.keys(SAVED).filter(function (k) { return k.indexOf(S.city) === 0; }).length;
    toast(SAVED[id] ? "☾ Saved " + it.n + " to your moons" : "Removed from your saved moons");
  }
  function toggleEat(id, el) {
    var it = byId(id); if (!it) return;
    var before = earned();
    if (EATEN[id]) delete EATEN[id]; else { EATEN[id] = [it.n, it.k, it.v.join(",")]; burst(el); }
    save("ml_eaten", EATEN); syncBtns(id); passport(before);
    if (EATEN[id]) { var n = Object.keys(EATEN).length, nb = earned().filter(function (b) { return before.indexOf(b) < 0; }); toast(nb.length ? "🌙 New badge: " + BADGES.filter(function (b) { return b[0] === nb[0]; })[0][1] + "!" : "✓ Stamped! " + n + " place" + (n === 1 ? "" : "s") + " in your passport"); }
    else toast("Stamp removed from your passport");
  }
  function share(it) {
    if (!it) return;
    var txt = it.n + " (" + it.cn + ") got " + fmt(it.ms) + "/10 on MoonLikeReviews 🌙 “" + it.h + "”", url = shareUrl(it);
    if (navigator.share) { navigator.share({ title: it.n + " · MoonLikeReviews", text: txt, url: url }).catch(function () {}); return; }
    window.open("https://wa.me/?text=" + encodeURIComponent(txt + " " + url), "_blank", "noopener");
  }
  function copy(t, btn) {
    var ok = function () { toast("Link copied"); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, function () { prompt("Copy this link:", t); });
    else prompt("Copy this link:", t);
  }

  /* ---------------- review dialog: pictures, menu and real-photo links ---------------- */
  function q(it) { return it.n + " " + it.a + " " + it.cn; }
  function menuUrl(it) { return "https://www.google.com/search?q=" + encodeURIComponent(q(it) + " menu"); }
  function picUrl(it) { return "https://www.google.com/search?tbm=isch&q=" + encodeURIComponent(q(it) + " food"); }
  function mapEmbed(it) { return "https://www.google.com/maps?q=" + encodeURIComponent(it.n + ", " + it.a + ", " + it.cn + ", Pakistan") + "&z=16&output=embed"; }
  var ICO = {
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z"/><circle cx="12" cy="13.2" r="3.6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h10l3 3v15H6z"/><path d="M9 9h7M9 12.5h7M9 16h4"/></svg>',
    pic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg>',
    map: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4L3.5 6v14L9 18l6 2 5.5-2V4L15 6z"/><path d="M9 4v14M15 6v14"/></svg>'
  };
  function artHTML(it) {
    var A = window.MLArt; if (!A) return "";
    return '<figure class="rv__art">' + A.table(it, it.c) + '<a class="rv__photo" href="' + gUrl(it) + '" target="_blank" rel="noopener">' + ICO.cam + "Real photos on Google</a>" + '<figcaption class="rv__cap">MoonLike illustration · not a photo</figcaption></figure>';
  }
  function menuHTML(it) {
    var A = window.MLArt;
    if (!A) return '<div class="rv__must"><b>Must order</b><ul>' + it.m.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>";
    var li = it.m.map(function (m, i) {
      var ln = A.line(m, it.k), kn = (A.names[A.kind(m, it.k)] || ["", ""]);
      return '<li style="--d:' + (.15 + i * .12) + 's">' + A.dish(m, it.k, { cls: "mm__art" }) + '<div class="mm__t"><span class="mm__no">0' + (i + 1) + '</span><b>' + esc(m) + '</b><span class="mm__k">' + esc(kn[0]) + ' · <span class="ur" lang="ur">' + esc(kn[1]) + '</span></span><p class="en">' + esc(ln[0]) + '</p><p class="ur" lang="ur" dir="rtl">' + esc(ln[1]) + "</p></div></li>";
    }).join("");
    return '<section class="rv__menu" aria-labelledby="rvMenuH"><div class="rv__menuhd"><h3 id="rvMenuH">MoonLike menu <span class="ur" lang="ur">مون لائیک مینو</span></h3><p>Our three must-order picks, illustrated</p></div><ol class="mm">' + li + '</ol><p class="mm__note">These are our picks, not the restaurant’s full menu. <a href="' + menuUrl(it) + '" target="_blank" rel="noopener">See the full menu and prices on Google ↗</a></p></section>';
  }
  function realHTML(it) {
    return '<section class="rv__real" aria-labelledby="rvRealH"><h3 id="rvRealH">Real photos &amp; full menu <span class="ur" lang="ur">اصل تصاویر اور مکمل مینو</span></h3>' +
      '<div class="rl">' +
      '<a href="' + gUrl(it) + '" target="_blank" rel="noopener">' + ICO.cam + '<b>Restaurant photos</b><small>Diners’ photos on Google Maps</small></a>' +
      '<a href="' + menuUrl(it) + '" target="_blank" rel="noopener">' + ICO.menu + '<b>Menu &amp; prices</b><small>Full menu on Google</small></a>' +
      '<a href="' + picUrl(it) + '" target="_blank" rel="noopener">' + ICO.pic + '<b>Food photos</b><small>Dishes on Google Images</small></a></div>' +
      '<div class="rv__map" id="rvMap"><button type="button" class="btn btn--moon" data-act="map">' + ICO.map + 'Show the live map &amp; Google rating</button><small>Loads Google Maps right here. Google may set cookies.</small></div></section>';
  }
  function showMap(it, b) {
    var box = $("rvMap"); if (!box || box.getAttribute("data-on")) return;
    box.setAttribute("data-on", "1");
    box.innerHTML = '<iframe title="Google map of ' + esc(it.n) + '" src="' + mapEmbed(it) + '" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe><a class="rv__mapo" href="' + gUrl(it) + '" target="_blank" rel="noopener">Open in Google Maps ↗</a>';
  }

  /* ---------------- review dialog ---------------- */
  var dlg = $("rv"), CUR = null;
  function openRv(id, noHash) {
    var it = byId(id);
    if (!it) { var c = id.slice(0, 3); if (CITIES[c] && !DATA[c]) getCity(c).then(function () { openRv(id, noHash); }); return; }
    CUR = it;
    var t = tier(it.ms), cu = CUI[it.k] || ["", ""], C = 2 * Math.PI * 52;
    var subs = [["Taste", "ذائقہ"], ["Vibe", "ماحول"], ["Service", "خدمت"], ["Glow", "چمک"]].map(function (s, i) { return '<li><span>' + s[0] + ' <span class="ur" lang="ur">' + s[1] + "</span></span><b>" + fmt(it.s[i]) + '</b><i style="--v:' + it.s[i] + ";--d:" + (.2 + i * .12) + 's"></i></li>'; }).join("");
    $("rvBody").innerHTML =
      artHTML(it) +
      '<div class="rv__hd"><div class="gauge"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="trk" cx="60" cy="60" r="52"/><circle class="val" id="rvVal" cx="60" cy="60" r="52" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + C.toFixed(1) + '"/></svg>' + moonSVG(it.ms / 10, "gauge__moon") +
      '<div class="gauge__in"><b id="rvNum">0.0</b><small>Moon Score</small></div></div>' +
      '<div><p class="rv__k">#' + it.r + " in " + esc(it.cn) + " · " + esc(cu[0]) + '</p><h2 class="rv__n" id="rvN">' + esc(it.n) + '</h2><p class="rv__a">' + esc(it.a) + ", " + esc(it.cn) + '</p><p class="rv__verdict"><b>' + esc(t[1]) + '</b><span class="ur" lang="ur" dir="rtl">' + esc(t[2]) + "</span></p></div></div>" +
      '<ul class="subs" aria-label="Score breakdown">' + subs + "</ul>" +
      '<div class="rv__body"><div lang="en"><h3>“' + esc(it.h) + '”</h3><p>' + esc(it.en) + '</p></div><div lang="ur" dir="rtl"><h3 class="ur">' + esc(it.hu) + '</h3><p class="ur">' + esc(it.ur) + "</p></div></div>" +
      menuHTML(it) +
      '<ul class="rc__tags" aria-label="Vibe">' + it.v.map(function (v) { return "<li>" + esc((VIBE[v] || [v])[0]) + " · <span class=\"ur\" lang=\"ur\">" + esc((VIBE[v] || ["", ""])[1]) + "</span></li>"; }).join("") + "</ul>" +
      '<div class="rv__acts"><a class="btn btn--moon" href="' + gUrl(it) + '" target="_blank" rel="noopener">' + SVG.g + "Google rating &amp; reviews</a>" +
      '<a class="btn" href="' + dUrl(it) + '" target="_blank" rel="noopener">' + SVG.dir + "Directions</a>" +
      '<button type="button" class="btn" data-act="eat" data-for="' + it.id + '" aria-pressed="' + !!EATEN[it.id] + '">' + SVG.eat + '<span class="lbl">' + (EATEN[it.id] ? "Eaten here ✓" : "I've eaten here") + "</span></button>" +
      '<button type="button" class="ib" data-act="save" data-for="' + it.id + '" aria-pressed="' + !!SAVED[it.id] + '" aria-label="Save" title="Save">' + SVG.save + "</button>" +
      '<button type="button" class="ib" data-act="share" data-for="' + it.id + '" aria-label="Share" title="Share">' + SVG.share + "</button>" +
      '<button type="button" class="btn btn--sm" data-act="copy" data-for="' + it.id + '">Copy link</button></div>' +
      realHTML(it) +
      '<p class="rv__fine">The Moon Score is our own opinion, not a Google rating. The pictures above are MoonLike illustrations, not photos of the restaurant or its food. For real photos, the live Google rating, the full menu, prices and opening hours, use the Google links.</p>';
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    $("rvBody").scrollTop = 0;
    var val = $("rvVal"), num = $("rvNum");
    requestAnimationFrame(function () { requestAnimationFrame(function () { val.style.strokeDashoffset = (C * (1 - it.ms / 10)).toFixed(1); }); });
    countTo(num, it.ms, true, 1500);
    if (!noHash) history.replaceState(null, "", "#" + it.id);
    D.title = it.n + " · " + fmt(it.ms) + "/10 · MoonLikeReviews";
  }
  var TITLE = D.title;
  function closeRv() { if (dlg.open) { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); } }
  dlg.addEventListener("close", function () { CUR = null; D.title = TITLE; if (/^#(isb|lhr|khi)-/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search); });
  $("rvX").addEventListener("click", closeRv);
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) { closeRv(); return; }
    var b = e.target.closest("[data-act]"); if (!b || !CUR) return;
    var act = b.getAttribute("data-act"), id = CUR.id;
    if (act === "save") toggleSave(id, b);
    if (act === "eat") toggleEat(id, b);
    if (act === "share") share(CUR);
    if (act === "copy") copy(shareUrl(CUR), b);
    if (act === "map") showMap(CUR, b);
  });
  function step(dir) {
    if (!CUR) return;
    var list = (CUR.c === S.city && LIST.length) ? LIST : DATA[CUR.c].items, i = list.indexOf(CUR);
    if (i < 0) list = DATA[CUR.c].items, i = list.indexOf(CUR);
    var nx = list[(i + dir + list.length) % list.length]; if (nx) openRv(nx.id);
  }
  $("rvPrev").addEventListener("click", function () { step(-1); });
  $("rvNext").addEventListener("click", function () { step(1); });
  dlg.addEventListener("keydown", function (e) { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); });

  /* ---------------- deep links ---------------- */
  function route() {
    var h = decodeURIComponent(location.hash.slice(1)).toLowerCase();
    if (CITY_SLUG[h]) { setCity(CITY_SLUG[h], { scroll: "list" }); return true; }
    var m = /^(isb|lhr|khi)-(.+)$/.exec(h); if (!m) return false;
    var c = m[1];
    var go = function () {
      var d = DATA[c], it = /^\d{1,3}$/.test(m[2]) ? d.items[+m[2] - 1] : d.items.filter(function (x) { return x.id === h; })[0];
      if (it) openRv(it.id, true);
    };
    if (c !== S.city) setCity(c).then(go); else getCity(c).then(go);
    return true;
  }
  addEventListener("hashchange", route);

  /* ---------------- MOON ROULETTE ---------------- */
  (function roulette() {
    var opt = { city: "cur", mood: "any", fresh: "no" };
    [["spCity", "city"], ["spMood", "mood"], ["spNew", "fresh"]].forEach(function (p) {
      $(p[0]).addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; opt[p[1]] = b.getAttribute("data-v"); $$(".chip", this).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); });
    });
    var MOOD = {
      any: function () { return true; }, desi: function (i) { return /^(desi|bbq|biryani)$/.test(i.k); }, sweet: function (i) { return /^(dessert|cafe)$/.test(i.k); },
      date: function (i) { return i.v.indexOf("date") > -1; }, view: function (i) { return i.v.indexOf("view") > -1 || i.v.indexOf("rooftop") > -1; },
      late: function (i) { return i.v.indexOf("late") > -1; }, nashta: function (i) { return i.k === "nashta"; }
    };
    var busy = false, name = $("wheelName"), sub = $("wheelSub"), wheel = $("wheel"), res = $("spinRes");
    $("spinGo").addEventListener("click", function () {
      if (busy) return; busy = true;
      var cs = opt.city === "all" ? ["isb", "lhr", "khi"] : [S.city];
      Promise.all(cs.map(getCity)).then(function () {
        var pool = [];
        cs.forEach(function (c) { DATA[c].items.forEach(function (it) { if (MOOD[opt.mood](it) && !(opt.fresh === "yes" && EATEN[it.id])) pool.push(it); }); });
        if (!pool.length) { name.textContent = "Bilkul bakwas!"; sub.textContent = "Nothing matches. Try another mood."; busy = false; return; }
        var pick = pool[Math.floor(Math.random() * pool.length)];
        res.classList.toggle("on", false); wheel.classList.add("go");
        var t0 = performance.now(), dur = REDUCED ? 0 : 2600, gap = 45, lastT = 0;
        (function flick(now) {
          var k = Math.min(1, (now - t0) / (dur || 1));
          if (k < 1) {
            if (now - lastT > gap) { lastT = now; var r = pool[Math.floor(Math.random() * pool.length)]; name.textContent = r.n; sub.textContent = r.cn; gap = 45 + 320 * k * k; }
            requestAnimationFrame(flick); return;
          }
          wheel.classList.toggle("go", false); name.textContent = pick.n; sub.textContent = pick.a + " · " + pick.cn + " · " + fmt(pick.ms) + "/10";
          burst(wheel);
          res.innerHTML = "<h3>" + esc(pick.n) + "</h3><p>“" + esc(pick.h) + '”</p><p class="ur" lang="ur" dir="rtl">' + esc(pick.hu) + '</p><div class="rc__acts" style="padding-top:.4rem"><button type="button" class="btn btn--sm btn--moon" data-open="' + pick.id + '">Read the review</button><a class="btn btn--sm" href="' + gUrl(pick) + '" target="_blank" rel="noopener">Google reviews</a><button type="button" class="btn btn--sm" id="spinAgain">Spin again</button></div>';
          res.classList.add("on"); busy = false;
        })(performance.now());
      }).catch(function () { busy = false; toast("Couldn't load the list. Please try again."); });
    });
    res.addEventListener("click", function (e) {
      var o = e.target.closest("[data-open]"); if (o) openRv(o.getAttribute("data-open"));
      if (e.target.closest("#spinAgain")) $("spinGo").click();
    });
  })();

  /* ---------------- PASSPORT ---------------- */
  function eatenBy(fn) { return Object.keys(EATEN).filter(function (id) { return fn(id, EATEN[id]); }).length; }
  var BADGES = [
    ["nm", "Naya Chand", "نیا چاند", "Your first stamp", function (t) { return t >= 1; }, .08],
    ["hilal", "Hilal", "ہلال", "5 restaurants", function (t) { return t >= 5; }, .22],
    ["aadha", "Aadha Chand", "آدھا چاند", "15 restaurants", function (t) { return t >= 15; }, .5],
    ["chaudhvin", "Chaudhvin ka Chand", "چودھویں کا چاند", "30 restaurants", function (t) { return t >= 30; }, .82],
    ["poora", "Poora Chand", "پورا چاند", "60 restaurants", function (t) { return t >= 60; }, 1],
    ["teen", "Teen Shehr", "تین شہر", "Eaten in all 3 cities", function () { return ["isb", "lhr", "khi"].every(function (c) { return eatenBy(function (id) { return id.indexOf(c) === 0; }) > 0; }); }, "fine"],
    ["nashta", "Nashta Nawab", "ناشتہ نواب", "5 nashta & nihari spots", function () { return eatenBy(function (id, e) { return e[1] === "nashta"; }) >= 5; }, "nashta"],
    ["karahi", "Karahi Khan", "کڑاہی خان", "5 desi, BBQ or biryani spots", function () { return eatenBy(function (id, e) { return /^(desi|bbq|biryani)$/.test(e[1]); }) >= 5; }, "desi"],
    ["meetha", "Meetha Maharaja", "میٹھا مہاراجہ", "5 dessert or café spots", function () { return eatenBy(function (id, e) { return /^(dessert|cafe)$/.test(e[1]); }) >= 5; }, "dessert"],
    ["burger", "Burger Baadshah", "برگر بادشاہ", "5 burger spots", function () { return eatenBy(function (id, e) { return e[1] === "burger"; }) >= 5; }, "burger"],
    ["duniya", "Duniya Ghoom", "دنیا گھوم", "5 international kitchens", function () { return eatenBy(function (id, e) { return /^(italian|chinese|japanese|asian|arabic|steak|seafood)$/.test(e[1]); }) >= 5; }, "japanese"],
    ["shahi", "Shahi Mehmaan", "شاہی مہمان", "3 fine-dining or five-star spots", function () { return eatenBy(function (id, e) { return e[1] === "fine" || /fine|hotel/.test(e[2] || ""); }) >= 3; }, "buffet"]
  ];
  function earned() { var t = Object.keys(EATEN).length; return BADGES.filter(function (b) { return b[4](t); }).map(function (b) { return b[0]; }); }
  function passport(before) {
    var t = Object.keys(EATEN).length, on = earned(), R = 36, C = 2 * Math.PI * R;
    $("passTotal").textContent = t;
    $("rings").innerHTML = ["isb", "lhr", "khi"].map(function (c) {
      var n = eatenBy(function (id) { return id.indexOf(c) === 0; });
      return '<div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle class="bg" cx="42" cy="42" r="' + R + '"/><circle class="fg" cx="42" cy="42" r="' + R + '" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - Math.min(1, n / 100))).toFixed(1) + '"/></svg><b>' + n + "/100</b>" + CITIES[c][0] + "</div>";
    }).join("");
    $("badges").innerHTML = BADGES.map(function (b) {
      var got = on.indexOf(b[0]) > -1, fresh = got && before && before.indexOf(b[0]) < 0;
      var art = typeof b[5] === "number" ? moonSVG(b[5]) : '<svg viewBox="0 0 24 24" aria-hidden="true" style="stroke:#ffe6a6;fill:none;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round"><circle cx="12" cy="12" r="11" stroke="rgba(255,236,190,.4)"/><g transform="translate(4.8 4.8) scale(.6)"><path d="' + ICON[b[5]] + '"/></g></svg>';
      return '<li class="badge' + (got ? " on" : "") + (fresh ? " new" : "") + '">' + art + "<b>" + esc(b[1]) + '</b><span class="ur" lang="ur" dir="rtl">' + esc(b[2]) + "</span><small>" + (got ? "Earned · " : "") + esc(b[3]) + "</small></li>";
    }).join("");
  }
  passport();
  $("passShare").addEventListener("click", function () {
    var t = Object.keys(EATEN).length, on = earned().map(function (id) { return BADGES.filter(function (b) { return b[0] === id; })[0][1]; });
    var txt = "My MoonLike Passport 🌙 " + t + "/300 restaurants · " + ["isb", "lhr", "khi"].map(function (c) { return CITIES[c][0] + " " + eatenBy(function (id) { return id.indexOf(c) === 0; }); }).join(" · ") + (on.length ? " · Badges: " + on.join(", ") : "") + ". Start yours:";
    if (navigator.share) navigator.share({ title: "My MoonLike Passport", text: txt, url: SITE + "#passport" }).catch(function () {});
    else window.open("https://wa.me/?text=" + encodeURIComponent(txt + " " + SITE + "#passport"), "_blank", "noopener");
  });
  $("passList").addEventListener("click", function () {
    if (!Object.keys(EATEN).length) { toast("No stamps yet. Tap ✓ on a restaurant you've eaten at."); return; }
    S.eaten = true; S.saved = false; $("savedOnly").setAttribute("aria-pressed", "false"); render(); $("list").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
  });
  $("passReset").addEventListener("click", function () {
    if (!Object.keys(EATEN).length || !confirm("Clear every stamp from your passport on this device?")) return;
    EATEN = {}; save("ml_eaten", EATEN); passport(); render(); toast("Passport cleared. A new moon begins.");
  });

  /* ---------------- SUGGEST FORM ---------------- */
  (function invite() {
    var form = $("invForm"); if (!form) return;
    var who = $("invWho"), pending = "", savedReq = null;
    who.addEventListener("click", function (e) { var b = e.target.closest(".chip"); if (!b) return; $$(".chip", who).forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); form.elements.who.value = b.getAttribute("data-v"); });
    function ref() { var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", r = new Uint32Array(6); if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r); else for (var k = 0; k < 6; k++) r[k] = Math.random() * 1e9; for (var i = 0; i < 6; i++) s += a[r[i] % a.length]; return "ML-" + s; }
    function validate() {
      var f = form.elements, err = [], bad = [];
      if (f.name.value.trim().length < 2) { err.push("your name"); bad.push(f.name); }
      var c = f.contact.value.trim();
      if (!(c.replace(/\D/g, "").length >= 7 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c))) { err.push("a WhatsApp number or email"); bad.push(f.contact); }
      if (f.restaurant.value.trim().length < 2) { err.push("the restaurant"); bad.push(f.restaurant); }
      if (!f.consent.checked) err.push("your OK to be contacted");
      $$("input", form).forEach(function (i) { i.classList.toggle("is-bad", bad.indexOf(i) > -1); });
      var e = $("invErr");
      if (err.length) { e.hidden = false; e.textContent = "Please add " + err.join(", ") + "."; (bad[0] || f.consent).focus(); return false; }
      e.hidden = true; return true;
    }
    function text(d) { return "MOONLIKEREVIEWS SUGGESTION\nReference: " + d.ref + "\nFrom: " + d.name + " (" + d.who + ")\nContact: " + d.contact + "\nRestaurant: " + d.restaurant + "\nCity: " + d.city + (d.why ? "\nWhy it glows: " + d.why : "") + "\n\nSent from " + SITE; }
    window.addEventListener("submit", function (e) {
      if (e.target !== form) return;
      e.preventDefault();
      if (!validate()) { e.stopPropagation(); pending = ""; return; }
      pending = ref(); form.elements.reference.value = pending;
    }, true);
    form.addEventListener("submit", function (e) {
      e.preventDefault(); if (!pending) return;
      var f = form.elements, d = { ref: pending, name: f.name.value.trim(), contact: f.contact.value.trim(), who: f.who.value, restaurant: f.restaurant.value.trim(), city: f.city.value, why: f.why.value.trim() };
      pending = ""; savedReq = d;
      var box = $("invDone");
      box.innerHTML = moonSVG(1, "meter__moon") + "<h3>Sent to the moon" + (d.name ? ", " + esc(d.name.split(" ")[0]) : "") + ".</h3><p>Thanks for telling us about <b>" + esc(d.restaurant) + "</b> in " + esc(d.city) + ". Your reference is <b>" + esc(d.ref) + '</b>.</p><p id="invStatus">Saving it to our inbox…</p><div class="acts"><button type="button" class="btn btn--moon btn--sm" data-a="wa">Also send on WhatsApp</button><button type="button" class="btn btn--sm" data-a="again">Suggest another</button></div>';
      form.hidden = true; box.hidden = false; box.focus({ preventScroll: true }); burst(box);
    });
    form.addEventListener("inbox:sent", function (e) { var s = $("invStatus"); if (!s) return; s.textContent = e.detail && e.detail.ok ? "✓ Saved to our inbox. WhatsApp is there too for a quicker reply." : "We couldn't reach our inbox just now, so please tap “Also send on WhatsApp”."; });
    $("invDone").addEventListener("click", function (e) {
      var b = e.target.closest("[data-a]"); if (!b || !savedReq) return;
      if (b.getAttribute("data-a") === "wa") { var t = text(savedReq); if (window.LeadRelay) window.LeadRelay.send(t); else window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(t), "_blank", "noopener"); }
      if (b.getAttribute("data-a") === "again") { form.reset(); form.elements.who.value = "Diner"; $$(".chip", who).forEach(function (x, i) { x.setAttribute("aria-pressed", i === 0); }); form.hidden = false; $("invDone").hidden = true; form.elements.restaurant.focus(); }
    });
    form.addEventListener("input", function (e) { if (e.target.classList.contains("is-bad")) e.target.classList.toggle("is-bad", false); });
  })();

  /* ---------------- nav: highlight the section you're in ---------------- */
  (function navSpy() {
    var links = $$(".mnav__links a[href^='#']"), map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    if (!("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && map[e.target.id]) { links.forEach(function (a) { a.classList.toggle("on", a === map[e.target.id]); }); } }); }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = $(id); if (s) io.observe(s); });
  })();

  /* ---------------- go ---------------- */
  var h0 = location.hash.slice(1).toLowerCase(), m0 = /^(isb|lhr|khi)-/.exec(h0);
  if (m0) S.city = m0[1]; else if (CITY_SLUG[h0]) S.city = CITY_SLUG[h0];
  setCity(S.city).then(function () { route(); });
  // warm the other cities when the browser is idle so switching is instant
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 2500); };
  idle(function () { ["isb", "lhr", "khi"].forEach(function (c) { if (c !== S.city) getCity(c).catch(function () {}); }); });
})();
