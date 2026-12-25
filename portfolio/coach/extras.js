/* ============================================================
   Extras for the coach page:
   1. Today's Hijri date under the featured hadith, with Jumu'ah,
      White Days and Ramadan reminders when they apply.
   2. A digital tasbih: tap to count 33 SubhanAllah, 33 Alhamdulillah,
      34 Allahu Akbar, with gentle vibration. Kept on this device only.
   3. "Someone from Karachi just arrived" notices, from the same live
      visitor data (no names, no IP), at most 4 per visit.
   ============================================================ */
/* After a deploy the new service worker takes over open pages. A page that
   opened in the last few seconds may have come from the old worker (a version
   behind), so it refreshes once, but never after the visitor has typed. */
(function () {
  if (!("serviceWorker" in navigator)) return;
  var hadWorker = !!navigator.serviceWorker.controller, typed = false, leaving = false;
  addEventListener("input", function () { typed = true; }, true);
  // A click on a link (a site tab, say) must never be cancelled by this refresh.
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("a[href]")) leaving = true; }, true);
  addEventListener("pointerdown", function () { leaving = true; }, true);
  addEventListener("pagehide", function () { leaving = true; });
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (!hadWorker || typed || leaving || performance.now() > 30000) return;
    try { if (sessionStorage.getItem("sw-refreshed") === location.pathname) return; sessionStorage.setItem("sw-refreshed", location.pathname); } catch (e) { return; }
    location.reload();
  });
})();

/* Tabs that open instantly: a page starts loading as soon as the pointer rests
   on its link, and a pressed tab lights up straight away so nobody clicks twice. */
(function () {
  var warmed = {};
  function warm(a) {
    if (!a || !a.href || a.target === "_blank" || a.hasAttribute("download") || a.origin !== location.origin) return;
    var u = a.href.split("#")[0];
    if (u === location.href.split("#")[0] || warmed[u]) return;
    warmed[u] = 1;
    var l = document.createElement("link"); l.rel = "prefetch"; l.href = u; document.head.appendChild(l);
  }
  var SEL = ".sites--main a, .nav a, .unav__links a, .topbar a, a.btn, a.ubtn, a.sbtn";
  document.addEventListener("pointerover", function (e) { var a = e.target.closest && e.target.closest(SEL); if (a) warm(a); }, { passive: true });
  document.addEventListener("focusin", function (e) { var a = e.target.closest && e.target.closest(".sites--main a"); if (a) warm(a); });
  try {
    if (window.HTMLScriptElement && HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
      var sr = document.createElement("script"); sr.type = "speculationrules";
      sr.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: "/*" }, { not: { selector_matches: "[target=_blank], [download], [href*='admin'], [href*='stats']" } }] }, eagerness: "moderate" }] });
      document.head.appendChild(sr);
    }
  } catch (e) { /* not supported */ }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest(".sites--main a");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    a.classList.add("is-going");
  });
  addEventListener("pageshow", function () {
    var on = document.querySelectorAll(".sites--main a.is-going");
    for (var i = 0; i < on.length; i++) on[i].classList.toggle("is-going", false);
  });
})();

(function () {
  "use strict";
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  var css = document.createElement("style");
  css.textContent =
    /* Hijri line */
    ".hj{max-width:1120px;margin:.7rem auto 0;padding:0 16px;display:flex;flex-wrap:wrap;justify-content:center;gap:.35rem .8rem;font:600 .82rem system-ui,sans-serif;color:#e8c87e;text-align:center;position:relative;z-index:2}" +
    ".hj__ar{font-family:'Noto Naskh Arabic',serif;font-size:.95rem;color:#f3eee3}" +
    ".hj__x{flex-basis:100%;color:#f3eee3;font-weight:700}" +
    ".hj__x a{color:#e8c87e;border-bottom:1px solid rgba(232,200,126,.4)}" +
    /* tasbih button and sheet */
    ".tsb-fab{position:fixed;z-index:25;inset-inline-start:16px;bottom:calc(84px + env(safe-area-inset-bottom));width:52px;height:52px;border-radius:50%;border:1px solid #c9a45c;background:radial-gradient(circle at 35% 30%,#2a2440,#0a0f1e);color:#fff;font-size:1.5rem;cursor:pointer;box-shadow:0 14px 34px -10px rgba(0,0,0,.7),0 0 18px rgba(232,200,126,.25);transition:transform .15s;touch-action:manipulation}" +
    ".tsb-fab:hover{transform:scale(1.08)}.tsb-fab b{position:absolute;top:-4px;inset-inline-end:-4px;min-width:20px;padding:0 5px;border-radius:999px;background:#e8c87e;color:#1a1206;font:800 .62rem/18px system-ui,sans-serif}" +
    ".tsb{position:fixed;inset:0;z-index:110;display:flex;align-items:flex-end;justify-content:center;background:rgba(5,8,18,.6)}" +
    ".tsb[hidden]{display:none}" +
    ".tsb__card{width:min(420px,100%);margin:0 auto;padding:1.1rem 1.2rem calc(1.2rem + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;border:1px solid #c9a45c;border-bottom:0;background:linear-gradient(180deg,#141d36,#0a0f1e);color:#f3eee3;text-align:center;font-family:system-ui,sans-serif;animation:tsbUp .22s ease-out}" +
    "@keyframes tsbUp{from{transform:translateY(40px);opacity:0}}" +
    ".tsb__top{display:flex;justify-content:space-between;align-items:center;font:700 .7rem system-ui;letter-spacing:.16em;text-transform:uppercase;color:#e8c87e}" +
    ".tsb__top button{background:none;border:0;color:#f3eee3;font-size:1.4rem;cursor:pointer;padding:0 .3rem}" +
    ".tsb__ar{font:700 1.7rem/1.6 'Noto Naskh Arabic',serif;color:#e8c87e;margin:.5rem 0 0}" +
    ".tsb__tr{margin:0;font-weight:700}.tsb__mn{margin:.1rem 0 .6rem;font-size:.8rem;color:#8b93a7}" +
    ".tsb__tap{position:relative;width:200px;height:200px;margin:.2rem auto .6rem;border-radius:50%;border:0;background:radial-gradient(circle at 40% 35%,#2b3a66,#0d1428);color:#fff;cursor:pointer;display:grid;place-items:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-select:none;box-shadow:inset 0 0 0 1px rgba(232,200,126,.35),0 0 40px rgba(232,200,126,.12);transition:transform .06s}" +
    ".tsb__tap:active,.tsb__tap.hit{transform:scale(.96)}" +
    ".tsb__tap svg{position:absolute;inset:0;width:100%;height:100%;transform:rotate(-90deg)}" +
    ".tsb__tap circle{fill:none;stroke-width:8}.tsb__tap .bg{stroke:rgba(255,255,255,.08)}.tsb__tap .fg{stroke:#e8c87e;stroke-linecap:round;transition:stroke-dashoffset .15s}" +
    ".tsb__n{font:900 3.2rem/1 system-ui,sans-serif}.tsb__n small{display:block;font-size:.8rem;font-weight:700;color:#8b93a7;margin-top:.3rem}" +
    ".tsb__steps{display:flex;justify-content:center;gap:6px;margin-bottom:.6rem}.tsb__steps i{width:34px;height:5px;border-radius:3px;background:rgba(255,255,255,.12)}.tsb__steps i.on{background:#e8c87e}" +
    ".tsb__row{display:flex;justify-content:space-between;align-items:center;font-size:.78rem;color:#8b93a7}" +
    ".tsb__row button{background:none;border:1px solid rgba(201,164,92,.5);border-radius:999px;padding:.35rem .8rem;color:#f3eee3;font:600 .78rem system-ui;cursor:pointer}" +
    ".tsb__done{margin:.2rem 0 .6rem;font-weight:800;color:#3dff7a}" +
    /* arrival notices */
    ".arv{position:fixed;z-index:90;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;gap:.5rem;max-width:calc(100vw - 32px);padding:.5rem .9rem;border-radius:999px;border:1px solid rgba(110,230,140,.45);background:rgba(6,22,14,.92);color:#e9fff0;font:600 .8rem system-ui,sans-serif;box-shadow:0 14px 30px -12px rgba(0,0,0,.8);animation:arvIn .3s ease-out;pointer-events:none}" +
    ".arv.out{opacity:0;transform:translate(-50%,-8px);transition:opacity .3s,transform .3s}" +
    ".arv i{width:8px;height:8px;border-radius:50%;background:#3dff7a;box-shadow:0 0 8px #3dff7a;flex:none}" +
    "@keyframes arvIn{from{opacity:0;transform:translate(-50%,-10px)}}" +
    /* big beads button on computers, the same on every page */
    "@media(min-width:900px){.tsb-fab{width:78px;height:78px;font-size:2.4rem;inset-inline-start:24px;bottom:calc(96px + env(safe-area-inset-bottom));box-shadow:0 16px 40px -10px rgba(0,0,0,.75),0 0 28px rgba(232,200,126,.45);animation:tsbGlow 2.4s ease-in-out infinite alternate}.tsb-fab b{min-width:24px;font-size:.72rem;line-height:22px}}" +
    "@keyframes tsbGlow{to{box-shadow:0 16px 40px -10px rgba(0,0,0,.75),0 0 44px rgba(232,200,126,.8)}}" +
    ".tsb-fab::after{content:'Tasbih';position:absolute;left:50%;bottom:-1.35em;transform:translateX(-50%);font:700 .62rem system-ui,sans-serif;letter-spacing:.08em;color:#e8c87e;text-transform:uppercase;white-space:nowrap;pointer-events:none}" +
    "@media(prefers-reduced-motion:reduce){.tsb__card,.arv,.tsb-fab{animation:none}}";
  document.head.appendChild(css);

  (function () {   // Google Analytics 4 on every page, plus the actions that matter as events
    var C = window.COACH || {}, GA = (C.googleAnalytics || "").trim(), GTM = (C.googleTagManager || "").trim();
    var hasGA = /^G-[A-Z0-9]{4,}$/i.test(GA), hasGTM = /^GTM-[A-Z0-9]{4,}$/i.test(GTM);
    if ((!hasGA && !hasGTM) || window.__gaOn) return; window.__gaOn = 1;
    if (/bot|crawl|spider|headless|lighthouse/i.test(navigator.userAgent || "")) return;
    window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
    var owner = false; try { owner = localStorage.getItem("coach-owner") === "1"; } catch (e) {}
    function load(src) { var s = document.createElement("script"); s.async = true; s.src = src; document.head.appendChild(s); }
    if (hasGTM) {   // Google Tag Manager: tags (Google Analytics etc.) are set up at tagmanager.google.com
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js", traffic_type: owner ? "internal" : "visitor", page_section: (location.pathname.match(/\/(actor|realtor|mangoes|saleem|stats|teacher|jobs|german-shepherd|cv|share)\//) || [0, "coach"])[1] });
      load("https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(GTM));
    }
    if (hasGA) { load("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA)); gtag("js", new Date()); gtag("config", GA, { anonymize_ip: true, traffic_type: owner ? "internal" : undefined }); }
    function ev(name, p) { try { if (hasGA) gtag("event", name, p || {}); if (hasGTM) { var o = { event: name }; for (var k in (p || {})) o[k] = p[k]; window.dataLayer.push(o); } } catch (e) {} }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href],button"); if (!a) return;
      var h = a.getAttribute("href") || "";
      if (/wa\.me|whatsapp/i.test(h)) ev("whatsapp_click", { link_text: (a.textContent || "").trim().slice(0, 60) });
      else if (/docs\.google\.com\/forms/.test(h)) ev("order_form_click", { link_text: (a.textContent || "").trim().slice(0, 60) });
      else if (/paypal\.me/i.test(h)) ev("paypal_click", { value: Number((h.match(/(\d+)USD/) || [])[1] || 0), currency: "USD" });
      else if (/^mailto:/i.test(h)) ev("email_click");
      else if (/^tel:|^sms:/i.test(h)) ev("call_click");
      else if (a.matches(".jg__go,.playcta__btn,.g3__go")) ev("game_start", { game: a.matches(".jg__go") ? "jester" : "scorpion_street" });
    }, true);
    document.addEventListener("submit", function (e) { var f = e.target; if (f && f.id) ev(f.id === "orderForm" ? "mango_order_submit" : f.id === "joinForm" ? "mango_list_join" : "form_submit", { form_id: f.id }); }, true);
  })();

  /* ---------- Word of mouth: remember who referred this visitor, credit them in WhatsApp messages
     to Adeel, and offer "share this page / refer Adeel" at the foot of every page ---------- */
  (function () {
    var KEY = "ar_ref", KEEP = 90 * 864e5;
    function mine() { try { var m = JSON.parse(store("share_me") || "null"); return (m && m.code) || ""; } catch (e) { return ""; } }
    var got = ((location.search.match(/[?&]ref=([^&#]+)/) || [])[1] || "").toLowerCase();
    try { got = decodeURIComponent(got); } catch (e) { got = ""; }
    if (/^[a-z0-9][a-z0-9-]{1,23}$/.test(got) && got !== mine()) {
      store(KEY, JSON.stringify({ c: got, p: location.pathname, t: Date.now() }));
      try { if (window.gtag) gtag("event", "ref_visit", { ref: got }); } catch (e) {}
    }
    function ref() {
      try { var o = JSON.parse(store(KEY) || "null"); if (o && o.c && Date.now() - o.t < KEEP && o.c !== mine()) return o.c; } catch (e) {}
      return "";
    }
    window.AR_REF = ref;
    function tag(u) {
      var c = ref();
      if (!c || typeof u !== "string" || !/(wa\.me\/|phone=)16134083945/.test(u) || /Ref(%3A|:)/i.test(u)) return u;
      var note = "\n\n(Ref: " + c + ")";
      if (/[?&]text=/.test(u)) return u.replace(/([?&]text=)([^&#]*)/, function (m, a, b) {
        var t; try { t = decodeURIComponent(b.replace(/\+/g, " ")); } catch (e) { t = b; }
        return a + encodeURIComponent(t + note);
      });
      return u + (u.indexOf("?") > -1 ? "&" : "?") + "text=" + encodeURIComponent("Hi Adeel!" + note);
    }
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href*="16134083945"]'); if (!a) return;
      var h = a.getAttribute("href"), t = tag(h); if (t !== h) a.setAttribute("href", t);
    }, true);
    var wo = window.open;
    if (wo) window.open = function (u) { var a = [].slice.call(arguments); a[0] = tag(u); return wo.apply(window, a); };

    var me = document.querySelector('script[src*="coach/extras.js"]');
    var ROOT = me ? me.src.replace(/coach\/extras\.js.*$/, "") : "/";
    // path inside the site, whether it's served at / or at /mus/ (GitHub Pages)
    var base = "/"; try { base = new URL(ROOT, location.href).pathname; } catch (e) {}
    var path = location.pathname.replace(/index\.html$/, "");
    if (path.indexOf(base) === 0) path = "/" + path.slice(base.length);
    if (/^\/(admin|stats|mystery|share|coach)\/|^\/jobs\/(kit|hq)\/|ping\.html$|^\/404|offline\.html$/.test(path)) return;
    var key = path.replace(/^\//, "") + ((location.search.match(/[?&](for=[a-z]+)/) || [])[1] ? "?" + location.search.match(/[?&](for=[a-z]+)/)[1] : "");
    var st = document.createElement("style");
    st.textContent =
      ".rfb{max-width:1120px;margin:30px auto;padding:0 16px;position:relative;z-index:2;font-family:Manrope,system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left}" +
      ".rfb__in{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px 20px;padding:18px 22px;border-radius:20px;background:linear-gradient(135deg,#171c3a,#0c1022);border:1px solid rgba(232,200,126,.38);box-shadow:0 18px 40px -24px rgba(0,0,0,.75);color:#f4efe4}" +
      ".rfb__t{margin:0!important;flex:1 1 280px;font-size:.96rem!important;line-height:1.5!important;color:#bdb7cc!important}" +
      ".rfb__t b{color:#fff!important;font-weight:800}" +
      ".rfb__b{display:flex;flex-wrap:wrap;gap:8px}" +
      ".rfb__b a,.rfb__b button{display:inline-flex;align-items:center;gap:.4rem;min-height:44px;margin:0;padding:.6rem 1.05rem;border-radius:999px;font:800 .9rem/1 Manrope,system-ui,sans-serif;cursor:pointer;text-decoration:none!important;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#f4efe4!important;box-shadow:none;text-transform:none;letter-spacing:0}" +
      ".rfb__b .rfb__s{background:linear-gradient(135deg,#f6dfa4,#e8c87e 55%,#c9a45c);border-color:transparent;color:#1a1206!important}" +
      ".rfb__b a:hover,.rfb__b button:hover{transform:translateY(-1px)}" +
      "@media(max-width:600px){.rfb__b{width:100%}.rfb__b a,.rfb__b button{flex:1 1 auto;justify-content:center}}" +
      /* social row: reactions with live counts, views and shares, follow links */
      ".rfb__soc{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding-top:12px;margin-top:2px;border-top:1px solid rgba(255,255,255,.08)}" +
      ".rfb__rx{display:flex;flex-wrap:wrap;gap:6px}" +
      ".rfb__rx button{display:inline-flex;align-items:center;gap:.35rem;min-height:38px;margin:0;padding:.35rem .75rem;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.05);color:#f4efe4!important;font:700 .88rem/1 Manrope,system-ui,sans-serif;cursor:pointer;transition:transform .15s,background .2s,border-color .2s}" +
      ".rfb__rx button:hover{transform:translateY(-1px)}.rfb__rx button[aria-pressed=\"true\"]{background:rgba(232,200,126,.2);border-color:#e8c87e}" +
      ".rfb__rx button.pop{animation:rfbPop .4s ease-out}@keyframes rfbPop{40%{transform:scale(1.18)}}" +
      ".rfb__rx b{font-weight:800;color:#e8c87e;min-width:.6em}.rfb__rx b:empty{display:none}" +
      ".rfb__stats{display:flex;flex-wrap:wrap;gap:12px;font:600 .82rem Manrope,system-ui,sans-serif;color:#bdb7cc}.rfb__stats b{color:#fff}" +
      ".rfb__fol{flex:1 1 100%;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;font:700 .8rem Manrope,system-ui,sans-serif;color:#bdb7cc}" +
      ".rfb__fol a{display:inline-flex;align-items:center;gap:.3rem;padding:.3rem .7rem;border-radius:999px;border:1px solid rgba(255,255,255,.14);color:#f4efe4!important;text-decoration:none!important;font-weight:700}" +
      ".rfb__fol a:hover{border-color:#e8c87e}.rfb__fol a.rfb__all{background:rgba(232,200,126,.14);border-color:rgba(232,200,126,.5)}" +
      "@media(prefers-reduced-motion:reduce){.rfb__rx button.pop{animation:none}}" +
      "@media print{.rfb{display:none!important}}";
    document.head.appendChild(st);
    /* live counts in the site's own database (the one visitor stats already use); if it can't be reached,
       reactions still work on this device and the numbers simply stay hidden */
    var DB = ((window.COACH || {}).live || {}).databaseURL || "";
    var SK = (key.split("?")[0].replace(/\/$/, "").replace(/\.html$/, "") || "home").replace(/[.#$\[\]\/]/g, "_").slice(0, 60);
    var RX = [["love", "❤️", "Love it"], ["fire", "🔥", "Fire"], ["clap", "👏", "Applause"], ["ameen", "🤲", "Ameen"]];
    var FOLLOW = [["https://www.tiktok.com/@humiliator", "🎵 TikTok"], ["https://www.instagram.com/adeelrahman.realestate/", "📸 Instagram"], ["https://www.snapchat.com/add/androgenic", "👻 Snapchat"], ["https://www.linkedin.com/in/employer", "in LinkedIn"], ["https://wa.me/16134083945", "💬 WhatsApp"]];
    var bot = /bot|crawl|spider|slurp|headless|lighthouse|preview/i.test(navigator.userAgent || "") || navigator.webdriver, owner = store("coach-owner") === "1";
    var counts = null, live = !!DB;
    function fmt(n) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "k" : String(n); }
    function mineRx() { try { return JSON.parse(store("rx:" + SK) || "[]"); } catch (e) { return []; } }
    function bump(sub, by) {
      if (!live) return Promise.resolve();
      return fetch(DB + "/social/" + SK + "/" + sub + ".json", { method: "PUT", body: JSON.stringify({ ".sv": { increment: by || 1 } }), keepalive: true })
        .then(function (r) { if (!r.ok) live = false; }).catch(function () { live = false; });
    }
    function paint(box) {
      var mine = mineRx();
      RX.forEach(function (x) {
        var b = box.querySelector('[data-rx="' + x[0] + '"]'); if (!b) return;
        b.setAttribute("aria-pressed", String(mine.indexOf(x[0]) > -1));
        var n = counts && counts.r ? +counts.r[x[0]] || 0 : 0;
        b.querySelector("b").textContent = live && counts && n > 0 ? fmt(n) : "";
      });
      var v = counts ? +counts.v || 0 : 0, sh = counts ? +counts.s || 0 : 0, out = [];
      if (live && counts && v >= 5) out.push("👁 <b>" + fmt(v) + "</b> views");
      if (live && counts && sh >= 1) out.push("↗ <b>" + fmt(sh) + "</b> shares");
      box.querySelector(".rfb__stats").innerHTML = out.map(function (t) { return "<span>" + t + "</span>"; }).join("");
    }
    function social(box) {
      var soc = document.createElement("div"); soc.className = "rfb__soc";
      soc.innerHTML = '<div class="rfb__rx" role="group" aria-label="React to this page">' + RX.map(function (x) { return '<button type="button" data-rx="' + x[0] + '" aria-pressed="false" aria-label="' + x[2] + '" title="' + x[2] + '">' + x[1] + " <b></b></button>"; }).join("") + '</div><div class="rfb__stats" aria-live="polite"></div>' +
        '<div class="rfb__fol"><span>Follow Adeel:</span>' + FOLLOW.map(function (f) { return '<a href="' + f[0] + '" target="_blank" rel="noopener">' + f[1] + "</a>"; }).join("") + '<a class="rfb__all" href="' + ROOT + 'links/">🔗 All my links</a></div>';
      box.querySelector(".rfb__in").appendChild(soc);
      soc.querySelector(".rfb__rx").addEventListener("click", function (e) {
        var b = e.target.closest("[data-rx]"); if (!b) return;
        var k = b.getAttribute("data-rx"), mine = mineRx(), on = mine.indexOf(k) < 0;
        if (on) mine.push(k); else mine.splice(mine.indexOf(k), 1);
        store("rx:" + SK, JSON.stringify(mine));
        counts = counts || { r: {} }; counts.r = counts.r || {}; counts.r[k] = Math.max(0, (+counts.r[k] || 0) + (on ? 1 : -1));
        b.classList.remove("pop"); void b.offsetWidth; if (on) b.classList.add("pop");
        paint(box); bump("r/" + k, on ? 1 : -1);
        try { if (on && window.gtag) gtag("event", "react", { reaction: k, item_id: SK }); } catch (x) {}
      });
      paint(box);
      if (!live) return;
      var seen = false; try { seen = sessionStorage.getItem("sv:" + SK) === "1"; sessionStorage.setItem("sv:" + SK, "1"); } catch (e) {}
      (bot || owner || seen ? Promise.resolve() : bump("v")).then(function () {
        return fetch(DB + "/social/" + SK + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); });
      }).then(function (d) { if (d && d.error) throw 0; counts = d || {}; paint(box); }).catch(function () { live = false; paint(box); });
    }
    function build() {
      if (document.querySelector(".rfb")) return;
      var box = document.createElement("aside"); box.className = "rfb"; box.setAttribute("aria-label", "Share or refer");
      box.innerHTML = '<div class="rfb__in"><p class="rfb__t"><b>Know someone who\'d want this?</b> Share this page, or refer Adeel to them. He\'ll know it came from you.</p>' +
        '<div class="rfb__b"><button type="button" class="rfb__s">↗ Share this page</button><a href="' + ROOT + "share/?p=" + encodeURIComponent(key) + '#refer">🙋 Refer Adeel</a><a href="' + ROOT + "share/?p=" + encodeURIComponent(key) + '">🔗 More ways</a></div></div>';
      var foots = [].filter.call(document.querySelectorAll("footer"), function (f) { return f.parentElement === document.body || (f.parentElement && f.parentElement.tagName === "MAIN"); });
      var foot = foots[foots.length - 1];
      if (foot) foot.parentNode.insertBefore(box, foot); else (document.querySelector("main") || document.body).appendChild(box);
      social(box);
      box.querySelector(".rfb__s").addEventListener("click", function () {
        bump("s"); if (counts) { counts.s = (+counts.s || 0) + 1; paint(box); }
        var code = mine(), u = "https://crabbyai.github.io/mus" + path + (key.indexOf("?") > -1 ? key.slice(key.indexOf("?")) : "");   // the address that works when shared
        u += (u.indexOf("?") > -1 ? "&" : "?") + (code ? "ref=" + code + "&" : "") + "utm_source=share-button";
        var d = document.querySelector('meta[name="description"]');
        try { if (window.gtag) gtag("event", "share", { method: "page-button", content_type: "page", item_id: path }); } catch (e) {}
        if (navigator.share) navigator.share({ title: document.title, text: d ? d.content.slice(0, 160) : "", url: u }).catch(function () {});
        else location.href = ROOT + "share/?p=" + encodeURIComponent(key);
      });
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  })();

  (function () {   // Apple-style emojis on every device
    var me = document.querySelector('script[src*="coach/extras.js"]'); if (!me || document.querySelector('script[src*="apple-emoji.js"]')) return;
    var s = document.createElement("script"); s.src = me.src.replace(/extras\.js.*$/, "apple-emoji.js?v=2"); document.head.appendChild(s);
  })();

  /* ---------- 0. Site-wide: one big WhatsApp button, a reading-progress bar, no sideways wobble ---------- */
  (function () {
    var css2 = document.createElement("style");
    css2.textContent =
      "html,body{overflow-x:clip}" +
      ".fab-wa,.wa-fab,.float-wa,.whatsapp-fab{display:none!important}" +
      ".wab{position:fixed;z-index:940;right:16px;bottom:calc(18px + var(--wab-lift,0px) + env(safe-area-inset-bottom));display:flex;align-items:center;gap:.6rem;padding:.75rem 1.25rem .75rem .85rem;border-radius:999px;background:linear-gradient(135deg,#2be06f,#128c4a);color:#fff!important;text-decoration:none;font:800 1.08rem/1 system-ui,sans-serif;box-shadow:0 14px 34px -10px rgba(0,0,0,.7),0 0 0 3px rgba(255,255,255,.18);animation:wabPulse 2.4s ease-in-out infinite;transition:transform .2s}" +
      ".wab:hover{transform:translateY(-3px) scale(1.04)}" +
      ".wab svg{width:36px;height:36px;flex:none;fill:#fff}" +
      ".wab small{display:block;font:600 .68rem system-ui,sans-serif;opacity:.9;margin-top:2px}" +
      ".wab i{position:absolute;top:-3px;right:-3px;width:14px;height:14px;border-radius:50%;background:#ff3b4a;border:2px solid #fff;animation:wabDot 1.4s ease-in-out infinite}" +
      "@keyframes wabPulse{0%,100%{box-shadow:0 14px 34px -10px rgba(0,0,0,.7),0 0 0 0 rgba(43,224,111,.55)}50%{box-shadow:0 14px 34px -10px rgba(0,0,0,.7),0 0 0 14px rgba(43,224,111,0)}}" +
      "@keyframes wabDot{50%{transform:scale(1.25)}}" +
      "@media(max-width:700px){.wab{padding:.7rem;right:12px}.wab span{display:none}.wab svg{width:40px;height:40px}}" +
      ".jg-playing .wab{display:none!important}" +
      ".sprog{position:fixed;left:0;top:0;height:3px;width:100%;z-index:960;transform-origin:0 50%;transform:scaleX(0);background:linear-gradient(90deg,#c9a45c,#ffe7a3,#c48bff);pointer-events:none}" +
      "@media(prefers-reduced-motion:reduce){.wab,.wab i{animation:none}}";
    document.head.appendChild(css2);
    var old = document.querySelector(".whatsapp-fab,.wa-fab,.fab-wa,.float-wa");
    var a = document.createElement("a");
    a.className = "wab"; a.target = "_blank"; a.rel = "noopener"; a.setAttribute("aria-label", "Chat with Adeel on WhatsApp");
    a.href = (old && old.getAttribute("href")) || "https://wa.me/16134083945?text=" + encodeURIComponent("Assalam-o-alaikum Adeel, I found your website.");
    if (old) { var keepSync = function () { var h = old.getAttribute("href"); if (h && h !== a.href) a.href = h; }; setTimeout(keepSync, 1500); }   // pages that build a message in the visitor's language
    a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.1-1.2-.2-.2-.5-.3Z"/></svg><span>WhatsApp<small dir="ltr">+1 613 408 3945</small></span><i aria-hidden="true"></i>';
    var land = document.createElement("aside"); land.setAttribute("aria-label", "Contact Adeel");   // a landmark, so screen-reader users can find it
    land.appendChild(a); document.body.appendChild(land);
    // stay above any bar fixed along the bottom of the screen (the phone CTA rails)
    function lift() {
      var h = 0; [].forEach.call(document.body.children, function (el) {
        if (el === a || el.classList.contains("tsb") || el.classList.contains("tsb-fab")) return;
        var cs = getComputedStyle(el); if (cs.position !== "fixed" || cs.display === "none" || cs.visibility === "hidden") return;
        var r = el.getBoundingClientRect(); if (r.width > innerWidth * 0.8 && r.bottom >= innerHeight - 2 && r.height < 140 && r.height > 20) h = Math.max(h, r.height);
      });
      a.style.setProperty("--wab-lift", h + "px");
      document.documentElement.style.setProperty("--wab-lift", h + "px");   // the Ask AI button sits above it
    }
    lift(); setTimeout(lift, 1200); setTimeout(lift, 4000); addEventListener("resize", lift); addEventListener("scroll", function () { clearTimeout(lift.t); lift.t = setTimeout(lift, 300); }, { passive: true });
    // thin reading-progress bar across the very top
    var bar = document.createElement("div"); bar.className = "sprog"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar);
    function prog() { var m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = "scaleX(" + (m > 0 ? Math.min(1, scrollY / m) : 0) + ")"; }
    addEventListener("scroll", prog, { passive: true }); prog();
  })();

  /* ---------- 1. Hijri date ---------- */
  (function () {
    var strip = document.querySelector(".fh-strip"); if (!strip) return;
    var d = new Date(), en = "", ar = "", day = 0, month = 0;
    try {
      en = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(d);
      ar = new Intl.DateTimeFormat("ar-SA-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(d);
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", { day: "numeric", month: "numeric" }).formatToParts(d);
      parts.forEach(function (p) { if (p.type === "day") day = +p.value; if (p.type === "month") month = +p.value; });
    } catch (e) { return; }
    if (!en || en.indexOf("AH") < 0 && !/14\d\d/.test(en)) return;   // calendar not supported
    var notes = [];
    if (d.getDay() === 5) notes.push('🕌 Jumu’ah Mubarak: read <a href="https://quran.com/18" target="_blank" rel="noopener">Surah Al-Kahf</a> and send salawat on the Prophet ﷺ');
    if (month === 9) notes.push("🌙 Ramadan Mubarak: may Allah accept your fasts and your duas");
    else if (day >= 13 && day <= 15) notes.push("🤍 The White Days (13th–15th): a Sunnah day to fast");
    if (month === 12 && day >= 1 && day <= 10) notes.push("🕋 The best ten days of the year: increase your dhikr, takbir and dua");
    var el = document.createElement("div");
    el.className = "hj";
    el.innerHTML = "<span>🌙 " + esc(en) + '</span><span class="hj__ar" lang="ar" dir="rtl">' + esc(ar) + "</span>" + notes.map(function (n) { return '<span class="hj__x">' + n + "</span>"; }).join("");
    strip.parentNode.insertBefore(el, strip.nextSibling);
  })();

  /* ---------- 2. Tasbih ---------- */
  (function () {
    if (!/\/(course|forum|library)\.html$/.test(location.pathname)) return;   // only on the coaching pages (the coach home is hidden for now)
    var STEPS = [
      { ar: "سُبْحَانَ ٱللَّٰهِ", tr: "SubhanAllah", mn: "Glory be to Allah", n: 33 },
      { ar: "ٱلْحَمْدُ لِلَّٰهِ", tr: "Alhamdulillah", mn: "All praise is for Allah", n: 33 },
      { ar: "ٱللَّٰهُ أَكْبَرُ", tr: "Allahu Akbar", mn: "Allah is the Greatest", n: 34 }
    ];
    var today = new Date().toDateString(), saved = {};
    try { saved = JSON.parse(store("coach-tasbih") || "{}") || {}; } catch (e) {}
    if (saved.d !== today) { saved = { d: today, step: 0, n: 0, day: 0, all: saved.all || 0 }; }
    function save() { store("coach-tasbih", JSON.stringify(saved)); }

    var fab = document.createElement("button");
    fab.type = "button"; fab.className = "tsb-fab"; fab.setAttribute("aria-label", "Open tasbih counter");
    fab.innerHTML = '📿<b hidden></b>';
    var sheet = document.createElement("div");
    sheet.className = "tsb"; sheet.hidden = true; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.setAttribute("aria-label", "Tasbih counter");
    var R = 90, C = 2 * Math.PI * R;
    sheet.innerHTML = '<div class="tsb__card"><div class="tsb__top"><span>📿 Tasbih</span><button type="button" data-x aria-label="Close">×</button></div>' +
      '<p class="tsb__ar" lang="ar" dir="rtl"></p><p class="tsb__tr"></p><p class="tsb__mn"></p>' +
      '<button type="button" class="tsb__tap" aria-label="Count"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="bg" cx="100" cy="100" r="' + R + '"/><circle class="fg" cx="100" cy="100" r="' + R + '" stroke-dasharray="' + C + '" stroke-dashoffset="' + C + '"/></svg><span class="tsb__n" aria-live="polite"></span></button>' +
      '<div class="tsb__steps"><i></i><i></i><i></i></div><p class="tsb__done" hidden>✨ MashaAllah! 100 complete. SubhanAllahi wa bihamdihi 🤍</p>' +
      '<div class="tsb__row"><span class="tsb__tot"></span><button type="button" data-r>Start again</button></div></div>';
    document.body.appendChild(fab); document.body.appendChild(sheet);
    var $ = function (s) { return sheet.querySelector(s); }, tap = $(".tsb__tap"), badge = fab.querySelector("b");

    function paint() {
      var s = STEPS[Math.min(saved.step, 2)], done = saved.step > 2;
      $(".tsb__ar").textContent = done ? "سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ" : s.ar;
      $(".tsb__tr").textContent = done ? "SubhanAllahi wa bihamdihi" : s.tr;
      $(".tsb__mn").textContent = done ? "Glory be to Allah and all praise is His" : s.mn;
      $(".tsb__n").innerHTML = (done ? 100 : saved.n) + "<small>" + (done ? "complete" : "of " + s.n) + "</small>";
      $(".fg").setAttribute("stroke-dashoffset", String(done ? 0 : C * (1 - saved.n / s.n)));
      [].forEach.call($(".tsb__steps").children, function (i, k) { i.classList.toggle("on", k < saved.step || (k === saved.step && saved.n > 0)); });
      $(".tsb__done").hidden = !done;
      $(".tsb__tot").textContent = "Today " + saved.day + " · all time " + saved.all;
      badge.hidden = !saved.day; badge.textContent = saved.day > 999 ? "999+" : saved.day;
    }
    function buzz(p) { if (navigator.vibrate) try { navigator.vibrate(p); } catch (e) {} }
    function count() {
      if (saved.step > 2) return;
      saved.n++; saved.day++; saved.all++;
      if (saved.n >= STEPS[saved.step].n) { saved.step++; saved.n = 0; buzz(saved.step > 2 ? [120, 60, 120, 60, 200] : 180); }
      else buzz(12);
      if (!reduce) { tap.classList.add("hit"); setTimeout(function () { tap.classList.remove("hit"); }, 70); }
      save(); paint();
    }
    var back = null;
    function open() { back = document.activeElement; sheet.hidden = false; paint(); tap.focus(); }
    function close() { sheet.hidden = true; if (back && back.focus) back.focus(); }
    fab.addEventListener("click", open);
    tap.addEventListener("pointerdown", function (e) { e.preventDefault(); count(); });
    tap.addEventListener("click", function (e) { if (e.detail === 0) count(); });   // keyboard Enter / Space
    $("[data-x]").addEventListener("click", close);
    $("[data-r]").addEventListener("click", function () { saved.step = 0; saved.n = 0; save(); paint(); tap.focus(); });
    sheet.addEventListener("click", function (e) { if (e.target === sheet) close(); });
    document.addEventListener("keydown", function (e) { if (!sheet.hidden && e.key === "Escape") close(); });
    paint();
  })();

  /* ---------- 3. Arrival notices ---------- */
  (function () {
    var DB = ((window.COACH && window.COACH.live && window.COACH.live.databaseURL) || "").replace(/\/+$/, "");
    if (!DB || !window.fetch || !document.getElementById("liveNow")) return;   // the coach page only
    var known = null, shown = 0, MAX = 4, offset = 0;   // newest entry stands in for the server clock
    function flag(c) { return c && /^[A-Z]{2}$/.test(c) ? c.replace(/./g, function (ch) { return String.fromCodePoint(127397 + ch.charCodeAt(0)); }) : "🌍"; }
    function cname(c) { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(c); } catch (e) { return c; } }
    function toast(txt) {
      if (document.querySelector(".welcome:not([hidden]),.rmd:not([hidden]),.xit:not([hidden]),.tsb:not([hidden]),.lko")) return false;
      var t = document.createElement("div"); t.className = "arv"; t.setAttribute("role", "status");
      t.innerHTML = "<i></i><span>" + txt + "</span>";
      document.body.appendChild(t);
      setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 350); }, 4500);
      return true;
    }
    function poll() {
      if (document.hidden || shown >= MAX) return;
      fetch(DB + "/presence.json").then(function (r) { return r.json(); }).then(function (all) {
        all = all || {};
        var newest = 0; Object.keys(all).forEach(function (k) { newest = Math.max(newest, (all[k] && all[k].t) || 0); });
        var now = Math.max(newest, Date.now() + offset), live = Object.keys(all).filter(function (k) { return all[k] && now - (all[k].t || 0) < 70000; });
        if (known === null) { known = {}; live.forEach(function (k) { known[k] = 1; }); return; }   // only announce people who arrive after us
        var me = window.__coachPid;
        live.forEach(function (k) {
          if (known[k]) return; known[k] = 1;
          if (k === me || shown >= MAX) return;
          var v = all[k]; if (v.o) return; var where = v.ci ? esc(v.ci) + (v.c ? ", " + esc(cname(v.c)) : "") : v.z ? esc(v.z) + (v.c ? ", " + esc(cname(v.c)) : "") : (v.c ? esc(cname(v.c)) : "somewhere");
          if (toast(flag(v.c) + " Someone from " + where + " just arrived · " + live.length + " online")) shown++;
        });
      }).catch(function () {});
    }
    setTimeout(poll, 6000); setInterval(poll, 20000);
  })();

  /* Pause the looping animations of sections that are off screen: nobody can see them, but they keep
     phones busy and slow the page down. They start again just before the section scrolls back into view.
     Sections holding anything fixed on screen (pop-ups, bars, players) are left alone. */
  (function () {
    if (!("IntersectionObserver" in window)) return;
    function setup() {
      var st = document.createElement("style");
      st.textContent = ".anim-off,.anim-off::before,.anim-off::after,.anim-off *,.anim-off *::before,.anim-off *::after{animation-play-state:paused!important}";
      document.head.appendChild(st);
      var fixed = function (el) { var p = getComputedStyle(el).position; return p === "fixed" || p === "sticky"; };
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle("anim-off", !e.isIntersecting); });
      }, { rootMargin: "300px 0px" });
      [].forEach.call(document.querySelectorAll("section,article,footer"), function (sec) {
        if (sec.parentElement && sec.parentElement.closest("section,article,footer")) return;   // outermost only
        if (sec.offsetHeight < 240 || fixed(sec)) return;
        var all = sec.getElementsByTagName("*");
        for (var i = 0; i < all.length; i++) if (fixed(all[i])) return;
        io.observe(sec);
      });
    }
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 200); };
    if (document.readyState === "complete") idle(setup, { timeout: 3000 });
    else addEventListener("load", function () { idle(setup, { timeout: 3000 }); });
  })();

  /* iPhone giveaway parachute drops (settings in config.js → giveaway) */
  (function () {
    var me = document.currentScript || document.querySelector('script[src*="coach/extras.js"]');
    if (!me || !window.COACH || !COACH.giveaway) return;
    var g = document.createElement("script"); g.src = me.src.replace(/extras\.js.*$/, "giveaway.js?v=2"); g.defer = true;
    document.head.appendChild(g);
  })();

  /* Ask AI: answers from the sites' own pages (on-device search, plus the browser's built-in AI where available) */
  (function () {
    var me = document.querySelector('script[src*="coach/extras.js"]');
    if (!me || document.querySelector('script[src*="coach/ai.js"]')) return;
    var go = function () { var s = document.createElement("script"); s.src = me.src.replace(/extras\.js.*$/, "ai.js?v=10"); s.defer = true; document.head.appendChild(s); };
    var idle = window.requestIdleCallback || function (f) { setTimeout(f, 300); };
    if (document.readyState === "complete") idle(go, { timeout: 2500 }); else addEventListener("load", function () { idle(go, { timeout: 2500 }); });
  })();

  (function () {   // 💼 "Work for me" in the top bar opens a menu: job openings, apply, team kit, share & refer, Hiring HQ
    var btns = document.querySelectorAll(".sites a.s-work"); if (!btns.length) return;
    var me = document.querySelector('script[src*="coach/extras.js"]'); if (!me) return;
    var root = me.src.replace(/coach\/extras\.js.*$/, "");
    var ITEMS = [
      ["💼", "Job openings", "Paid monthly · work from home", "jobs/"],
      ["✍️", "Apply in 2 minutes", "Sign up, then message me on WhatsApp", "jobs/#apply"],
      ["🧰", "Team kit", "CVs, job boards and the daily report", "jobs/kit/"],
      ["🤝", "Share & refer", "Help spread the word", "share/"],
      ["🔒", "Hiring HQ", "Only for Adeel · passcode", "jobs/hq/", 1]
    ];
    var st = document.createElement("style");
    st.textContent =
      ".wm{position:fixed;z-index:1001;width:min(320px,calc(100vw - 24px));padding:8px;border-radius:18px;background:rgba(10,14,30,.97);border:1px solid rgba(159,240,207,.45);box-shadow:0 24px 60px -18px rgba(0,0,0,.85),0 0 30px rgba(60,220,160,.18);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);font-family:system-ui,sans-serif;text-align:left;animation:wmIn .16s ease-out}" +
      "@keyframes wmIn{from{opacity:0;transform:translateY(-6px)}}" +
      ".wm__h{margin:.25rem .7rem .4rem;font:800 .68rem/1.4 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#9ff0cf}" +
      ".wm a{display:flex;align-items:center;gap:.7rem;padding:.6rem .7rem;border-radius:12px;color:#f4efe4!important;text-decoration:none!important}" +
      ".wm a:hover,.wm a:focus-visible{background:rgba(159,240,207,.13);outline:none}" +
      ".wm a b{display:block;font-size:.93rem;line-height:1.25}.wm a small{display:block;font-size:.75rem;line-height:1.3;color:#b9b4c6}" +
      ".wm__e{font-size:1.35rem;line-height:1;width:1.7rem;text-align:center;flex:none}.wm__e img{width:1.35rem;height:1.35rem}" +
      ".wm a.wm--own{margin-top:4px;border-top:1px solid rgba(255,255,255,.1);border-radius:0 0 12px 12px;opacity:.85}" +
      ".sites a.s-work[aria-expanded=\"true\"]{outline:2px solid #9ff0cf;outline-offset:2px}" +
      "@media(prefers-reduced-motion:reduce){.wm{animation:none}}";
    document.head.appendChild(st);
    var panel = null, owner = null;
    function place() {
      if (!panel) return;
      var r = owner.getBoundingClientRect(), w = panel.offsetWidth;
      panel.style.left = Math.round(Math.min(Math.max(12, r.left + r.width / 2 - w / 2), innerWidth - w - 12)) + "px";
      panel.style.top = Math.round(r.bottom + 8) + "px";
    }
    function onDoc(e) { if (panel && !panel.contains(e.target) && !owner.contains(e.target)) close(); }
    function onKey(e) { if (e.key === "Escape") close(true); }
    function onScroll() { close(); }
    function close(focus) {
      if (!panel) return;
      panel.remove(); panel = null; owner.setAttribute("aria-expanded", "false");
      document.removeEventListener("click", onDoc, true); document.removeEventListener("keydown", onKey);
      removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll);
      if (focus) owner.focus();
    }
    function open(b, kb) {
      owner = b;
      panel = document.createElement("div"); panel.className = "wm"; panel.id = "wmMenu";
      panel.setAttribute("role", "navigation"); panel.setAttribute("aria-label", "Work for me");
      panel.innerHTML = '<p class="wm__h">💼 Work for me</p>' + ITEMS.map(function (it) {
        return '<a href="' + esc(root + it[3]) + '"' + (it[4] ? ' class="wm--own"' : "") + '><span class="wm__e" aria-hidden="true">' + it[0] + "</span><span><b>" + esc(it[1]) + "</b><small>" + esc(it[2]) + "</small></span></a>";
      }).join("");
      document.body.appendChild(panel); place(); b.setAttribute("aria-expanded", "true");
      document.addEventListener("click", onDoc, true); document.addEventListener("keydown", onKey);
      setTimeout(function () { addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); }, 250);
      if (kb) { var f = panel.querySelector("a"); if (f) f.focus(); }
    }
    [].forEach.call(btns, function (b) {
      b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "wmMenu");
      b.addEventListener("click", function (e) {
        e.preventDefault();
        if (panel && owner === b) { close(); return; }
        close(); open(b, e.detail === 0);
      });
    });
  })();
})();
