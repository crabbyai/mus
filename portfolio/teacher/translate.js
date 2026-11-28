/* Teacher page translation tools
   1. 🌐 Translate: a pop-up listing every language Google Translate supports (about 130),
      searchable, each shown in its own script. Picking one translates the whole page in place.
   2. Select any words on the page → 🔊 Listen (hear it in English), 🌐 Translate it, 📋 Copy.
   The pop-up opens by itself once per visit for visitors whose device isn't set to English. */
(function () {
  "use strict";
  var CODES = "af sq am ar hy as ay az bm eu be bn bho bs bg ca ceb ny zh-CN zh-TW co hr cs da dv doi nl en eo et ee tl fi fr fy gl ka de el gn gu ht ha haw iw hi hmn hu is ig ilo id ga it ja jw kn kk km rw gom ko kri ku ckb ky lo la lv ln lt lg lb mk mai mg ms ml mt mi mr mni-Mtei lus mn my ne no or om ps fa pl pt pa qu ro ru sm sa gd nso sr st sn sd si sk sl so es su sw sv tg ta tt te th ti ts tr tk ak uk ur ug uz vi cy xh yi yo zu".split(" ");
  var ISO = { iw: "he", jw: "jv", "zh-CN": "zh-Hans", "zh-TW": "zh-Hant", "mni-Mtei": "mni", gom: "kok", ckb: "ckb" };
  var FEATURED = ["ja", "ar", "ur", "hi", "zh-CN", "ko", "es", "fr", "pt", "tr", "fa", "ru"];
  function names(c) {
    var iso = ISO[c] || c, en = c, nat = "";
    try { en = new Intl.DisplayNames(["en"], { type: "language" }).of(iso) || c; } catch (e) {}
    try { var dn = new Intl.DisplayNames([iso], { type: "language" }); if (dn.resolvedOptions().locale.split("-")[0] === iso.split("-")[0]) nat = dn.of(iso) || ""; } catch (e) {}   /* only when the browser really knows that language */
    if (c === "zh-CN") { en = "Chinese (Simplified)"; nat = "简体中文"; } if (c === "zh-TW") { en = "Chinese (Traditional)"; nat = "繁體中文"; }
    if (c === "mni-Mtei") en = "Meitei (Manipuri)"; if (c === "ckb") en = "Kurdish (Sorani)"; if (c === "ku") en = "Kurdish (Kurmanji)";
    return { c: c, en: en, nat: nat && nat.toLowerCase() !== en.toLowerCase() ? nat : "" };
  }
  var LIST = CODES.map(names).sort(function (a, b) { return a.en.localeCompare(b.en); });
  function cur() { var m = document.cookie.match(/googtrans=\/[^/]+\/([^;]+)/); return m ? decodeURIComponent(m[1]) : "en"; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }

  var css = document.createElement("style");
  css.textContent =
    ".trb{position:fixed;z-index:945;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:.45rem;padding:.6rem 1.1rem;border-radius:999px;border:0;background:#0f1a2e;color:#fff;font:800 .95rem Manrope,system-ui,sans-serif;box-shadow:0 12px 30px -10px rgba(0,0,0,.6),0 0 0 3px rgba(188,0,45,.35);cursor:pointer}" +
    ".trb b{font-size:1.2rem}.trb small{opacity:.8;font-weight:600}" +
    ".trp{position:fixed;inset:0;z-index:2100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(10,15,30,.6);backdrop-filter:blur(6px)}.trp[hidden]{display:none}" +
    ".trp__c{width:min(720px,100%);max-height:min(86vh,760px);display:flex;flex-direction:column;background:#fbf8f2;color:#0f1a2e;border-radius:24px;overflow:hidden;box-shadow:0 30px 80px -20px rgba(0,0,0,.6);font-family:Manrope,system-ui,sans-serif}" +
    ".trp__h{padding:1.1rem 1.2rem .6rem;border-bottom:1px solid rgba(15,26,46,.1)}.trp__h h2{margin:0;font:500 1.5rem 'Playfair Display',Georgia,serif}.trp__h p{margin:.2rem 0 .7rem;color:#5d6577;font-size:.9rem}" +
    ".trp__x{float:right;border:0;background:none;font-size:1.6rem;cursor:pointer;line-height:1}" +
    ".trp__s{width:100%;padding:.75rem 1rem;border-radius:12px;border:1px solid rgba(15,26,46,.2);font:inherit;background:#fff}" +
    ".trp__f{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.7rem}.trp__f button{padding:.35rem .8rem;border-radius:999px;border:1px solid #bc002d;background:#fff;color:#bc002d;font:700 .82rem inherit;cursor:pointer}" +
    ".trp__l{overflow:auto;padding:.6rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:6px}" +
    ".trp__l button{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:.55rem .8rem;border-radius:12px;border:1px solid rgba(15,26,46,.12);background:#fff;cursor:pointer;font:600 .92rem inherit;color:#0f1a2e}" +
    ".trp__l button:hover,.trp__l button:focus-visible{border-color:#bc002d;background:#fff4f6}.trp__l button.on{background:#bc002d;color:#fff;border-color:#bc002d}" +
    ".trp__l small{font-weight:500;color:#5d6577;font-size:.82rem}.trp__l button.on small{color:#ffd1dc}" +
    ".trp__b{display:flex;justify-content:space-between;align-items:center;gap:.6rem;padding:.7rem 1.2rem;border-top:1px solid rgba(15,26,46,.1);font-size:.8rem;color:#5d6577}" +
    ".trp__b button{padding:.5rem 1rem;border-radius:999px;border:1px solid #0f1a2e;background:#fff;font:700 .85rem inherit;cursor:pointer}" +
    ".sel{position:absolute;z-index:2050;display:flex;gap:4px;padding:5px;border-radius:999px;background:#0f1a2e;box-shadow:0 10px 24px -8px rgba(0,0,0,.6);transform:translate(-50%,-110%)}" +
    ".sel button{border:0;border-radius:999px;padding:.4rem .75rem;background:rgba(255,255,255,.1);color:#fff;font:700 .82rem Manrope,system-ui,sans-serif;cursor:pointer;white-space:nowrap}.sel button:hover{background:#bc002d}" +
    /* hide Google's own banner and tooltips */
    ".goog-te-banner-frame,.skiptranslate>iframe,#goog-gt-tt,.goog-te-balloon-frame,.VIpgJd-ZVi9od-ORHb-OEVmcd,.VIpgJd-ZVi9od-aZ2wEe-wOHMyf{display:none!important}body{top:0!important}.goog-text-highlight{background:none!important;box-shadow:none!important}" +
    "@media(max-width:600px){.trb{bottom:calc(84px + env(safe-area-inset-bottom))}.trp__l{grid-template-columns:1fr 1fr}}";
  document.head.appendChild(css);

  /* ---- whole-page translation (Google Translate, in place) ---- */
  function setLang(c) {
    var host = location.hostname, v = c === "en" ? "" : "/en/" + c, exp = c === "en" ? ";expires=Thu, 01 Jan 1970 00:00:00 GMT" : "";
    document.cookie = "googtrans=" + v + ";path=/" + exp;
    if (host.indexOf(".") > 0) document.cookie = "googtrans=" + v + ";path=/;domain=." + host.split(".").slice(-2).join(".") + exp;
    try { localStorage.setItem("teach-lang", c); } catch (e) {}
    location.reload();
  }
  if (cur() !== "en") {
    var gdiv = document.createElement("div"); gdiv.id = "gte"; gdiv.style.display = "none"; document.body.appendChild(gdiv);
    window.gteInit = function () { try { new google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "gte"); } catch (e) {} };
    var s = document.createElement("script"); s.src = "https://translate.google.com/translate_a/element.js?cb=gteInit";
    s.onerror = function () {   // the in-page translator is blocked here: use Google's translated copy of the page instead
      var c = cur(); location.href = "https://translate.google.com/translate?sl=en&tl=" + encodeURIComponent(c) + "&u=" + encodeURIComponent(location.href.split("#")[0]);
    };
    document.head.appendChild(s);
  }

  /* ---- the 🌐 button and the language pop-up ---- */
  var btn = document.createElement("button"); btn.type = "button"; btn.className = "trb notranslate"; btn.setAttribute("translate", "no");
  var c0 = names(cur());
  btn.innerHTML = "<b>🌐</b> Translate <small>" + esc(cur() === "en" ? "Any language" : (c0.nat || c0.en)) + "</small>";
  document.body.appendChild(btn);
  var pop = document.createElement("div"); pop.className = "trp notranslate"; pop.hidden = true; pop.setAttribute("translate", "no"); pop.setAttribute("role", "dialog"); pop.setAttribute("aria-modal", "true"); pop.setAttribute("aria-label", "Choose a language");
  pop.innerHTML = '<div class="trp__c"><div class="trp__h"><button type="button" class="trp__x" aria-label="Close">×</button><h2>🌐 Read this page in your language</h2>' +
    '<p>翻訳 · ترجمة · ترجمہ · अनुवाद · 번역 · 翻译 · Traducir · Traduire · Tradução</p>' +
    '<input class="trp__s" type="search" placeholder="Search ' + LIST.length + ' languages… (e.g. Japanese, عربي, اردو)" aria-label="Search languages">' +
    '<div class="trp__f">' + FEATURED.map(function (c) { var n = names(c); return '<button type="button" data-l="' + c + '">' + esc(n.nat || n.en) + "</button>"; }).join("") + "</div></div>" +
    '<div class="trp__l" role="listbox"></div>' +
    '<div class="trp__b"><span>Translated automatically by Google. Lessons are taught in English.</span><button type="button" data-l="en">🇬🇧 Back to English</button></div></div>';
  document.body.appendChild(pop);
  var list = pop.querySelector(".trp__l"), search = pop.querySelector(".trp__s");
  function draw(q) {
    q = (q || "").trim().toLowerCase(); var now = cur();
    list.innerHTML = LIST.filter(function (n) { return !q || n.en.toLowerCase().indexOf(q) > -1 || n.nat.toLowerCase().indexOf(q) > -1 || n.c.toLowerCase() === q; })
      .map(function (n) { return '<button type="button" role="option" data-l="' + n.c + '"' + (n.c === now ? ' class="on" aria-selected="true"' : "") + "><span>" + esc(n.nat || n.en) + "</span>" + (n.nat ? "<small>" + esc(n.en) + "</small>" : "") + "</button>"; }).join("") || '<p style="padding:1rem">No language found.</p>';
  }
  var back = null;
  function open() { back = document.activeElement; draw(""); pop.hidden = false; search.value = ""; setTimeout(function () { search.focus(); }, 30); }
  function close() { pop.hidden = true; if (back && back.focus) back.focus(); }
  btn.addEventListener("click", open);
  search.addEventListener("input", function () { draw(search.value); });
  pop.addEventListener("click", function (e) { var b = e.target.closest("[data-l]"); if (b) { var l = b.getAttribute("data-l"); if (l === cur()) close(); else setLang(l); return; } if (e.target === pop || e.target.closest(".trp__x")) close(); });
  document.addEventListener("keydown", function (e) { if (!pop.hidden && e.key === "Escape") close(); });
  window.openTranslate = open;
  // first visit with a non-English device: offer it once
  var nav = ((navigator.languages && navigator.languages[0]) || navigator.language || "en").toLowerCase();
  var asked = false; try { asked = sessionStorage.getItem("teach-tr-asked"); sessionStorage.setItem("teach-tr-asked", "1"); } catch (e) {}
  if (!asked && cur() === "en" && nav.slice(0, 2) !== "en" && !/[?&]notr\b/.test(location.search)) setTimeout(function () { if (!document.querySelector(".welcome:not([hidden]), .lko")) open(); }, 1800);

  /* ---- selected words: listen, translate, copy ---- */
  var bubble = document.createElement("div"); bubble.className = "sel notranslate"; bubble.hidden = true; bubble.setAttribute("translate", "no");
  bubble.innerHTML = '<button type="button" data-a="say">🔊 Listen</button><button type="button" data-a="tr">🌐 Translate</button><button type="button" data-a="cp">📋 Copy</button>';
  document.body.appendChild(bubble);
  var picked = "";
  function target() { var t = cur(); if (t !== "en") return t; var n = nav.slice(0, 2); return n === "en" ? "ja" : (n === "zh" ? "zh-CN" : n); }
  function showBubble() {
    var s = window.getSelection(), t = s ? String(s).trim() : "";
    if (!t || t.length > 400 || !s.rangeCount || (s.anchorNode && s.anchorNode.parentNode && s.anchorNode.parentNode.closest && s.anchorNode.parentNode.closest("input,textarea,.trp,.sel"))) { bubble.hidden = true; return; }
    var r = s.getRangeAt(0).getBoundingClientRect(); if (!r.width && !r.height) { bubble.hidden = true; return; }
    picked = t; bubble.style.left = Math.max(110, Math.min(innerWidth - 110, r.left + r.width / 2)) + scrollX + "px"; bubble.style.top = r.top + scrollY - 6 + "px"; bubble.hidden = false;
  }
  document.addEventListener("mouseup", function () { setTimeout(showBubble, 10); });
  document.addEventListener("touchend", function () { setTimeout(showBubble, 350); });
  document.addEventListener("selectionchange", function () { var s = window.getSelection(); if (!s || !String(s).trim()) bubble.hidden = true; });
  bubble.addEventListener("mousedown", function (e) { e.preventDefault(); });
  bubble.addEventListener("click", function (e) {
    var a = e.target.closest("[data-a]"); if (!a) return; a = a.getAttribute("data-a");
    if (a === "say" && window.speechSynthesis) { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(picked); u.lang = /[぀-ヿ一-鿿]/.test(picked) ? "ja-JP" : /[؀-ۿ]/.test(picked) ? "ar-SA" : "en-US"; u.rate = 0.9; speechSynthesis.speak(u); }
    if (a === "tr") window.open("https://translate.google.com/?sl=auto&tl=" + encodeURIComponent(target()) + "&text=" + encodeURIComponent(picked) + "&op=translate", "_blank", "noopener");
    if (a === "cp") { (navigator.clipboard ? navigator.clipboard.writeText(picked) : Promise.reject()).then(function () { a = bubble.querySelector('[data-a="cp"]'); a.textContent = "✓ Copied"; setTimeout(function () { a.textContent = "📋 Copy"; }, 1400); }).catch(function () {}); }
  });
})();
