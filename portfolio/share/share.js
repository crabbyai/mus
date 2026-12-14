/* ============================================================
   SHARE & REFER hub — /share/
   Sharer codes, the share studio (every app, every page, four
   languages), status pictures, QR, PDF + contact-card sharing,
   referrals, recommendations and a local impact tracker.
   ============================================================ */
(function () {
  "use strict";
  var P = window.PRO, $ = P.$, $$ = P.$$, esc = P.esc;
  var PAGES = window.AR_PAGES || [], GROUPS = window.AR_GROUPS || {}, WHERE = window.AR_WHERE || [];
  var BASE = "https://crabbyai.github.io/mus/", ROOT = "../";
  var BYK = {}; PAGES.forEach(function (p) { BYK[p.k] = p; });
  var LANGS = { en: "English", ur: "اردو", ja: "日本語" };
  var enc = encodeURIComponent;

  var me = P.store.get("share_me", null);
  var log = P.store.get("share_log", null) || { n: 0, ch: {}, pg: {}, days: {}, last: [] };
  var st = P.store.get("share_state", null) || {};
  st.k = BYK[st.k] ? st.k : "cv"; st.lang = st.lang || "en"; st.tone = st.tone || "l"; st.fmt = st.fmt || "story";
  var qs = new URLSearchParams(location.search);

  /* ---------- who invited this visitor (stored site-wide by extras.js) ---------- */
  function inviter() {
    try {
      var r = JSON.parse(localStorage.getItem("ar_ref") || "null");
      return r && r.c && (!me || r.c !== me.code) ? r.c : "";
    } catch (e) { return ""; }
  }

  /* ---------- page from ?p= (a key, or a path sent by the site-wide band) ---------- */
  (function () {
    var q = qs.get("p") || qs.get("page");
    if (q == null) return;
    q = q.replace(/^\/+/, "").replace(/index\.html$/, "");
    var hit = BYK[q];
    if (!hit) PAGES.forEach(function (p) { if (p.p === q) hit = p; });
    if (!hit) { var best = ""; PAGES.forEach(function (p) { if (p.p && q.indexOf(p.p.split("?")[0]) === 0 && p.p.length > best.length) { best = p.p; hit = p; } }); }
    if (!hit && q === "") hit = BYK.coach;
    if (hit) st.k = hit.k;
  })();

  /* ---------- codes ---------- */
  function slug(n) {
    var s = String(n || "").toLowerCase();
    try { s = s.normalize("NFKD").replace(/[̀-ͯ]/g, ""); } catch (e) { /* old browser */ }
    s = (s.replace(/[^a-z0-9]+/g, " ").trim().split(" ")[0] || "").slice(0, 10);
    return s.length >= 2 ? s : "friend";
  }
  function rnd() {
    var a = "abcdefghjkmnpqrstuvwxyz23456789", o = "", b = new Uint8Array(3);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b); else for (var i = 0; i < 3; i++) b[i] = Math.random() * 256;
    for (var j = 0; j < 3; j++) o += a[b[j] % a.length];
    return o;
  }
  var pendingCode = me && me.code;
  function codeFor(name) {
    if (me && me.code) return me.code;
    if (!pendingCode || pendingCode.split("-")[0] !== slug(name)) pendingCode = slug(name) + "-" + rnd();
    return pendingCode;
  }

  /* ---------- links + messages ---------- */
  function cur() { return BYK[st.k] || PAGES[0]; }
  function link(p, ch) {
    var u = BASE + p.p, q = [];
    if (me && me.code) q.push("ref=" + me.code);
    if (ch) q.push("utm_source=" + ch);
    return q.length ? u + (u.indexOf("?") > -1 ? "&" : "?") + q.join("&") : u;
  }
  function pretty(u) { return u.replace(/^https:\/\//, "").replace(/[?&]utm_source=[^&]*$/, ""); }
  function texts(p, lang) { return p[lang || st.lang] || p.en; }
  function langsOf(p) { return Object.keys(LANGS).filter(function (l) { return p[l]; }); }
  var dirty = false;
  function body() { return $("#stMsg").value.trim(); }
  function compose(ch) {
    var p = cur(), u = link(p, ch), t = body(), short = /^(x|threads|bluesky)$/.test(ch);
    if (short && !dirty) t = texts(p).s;
    var tags = p.tags || "";
    if (ch === "x") return { text: t + "\n\n" + tags.split(" ").slice(0, 2).join(" "), url: u };
    if (short) return { text: t + "\n\n" + u + "\n\n" + tags.split(" ").slice(0, 3).join(" "), url: u };
    if (ch === "linkedin") return { text: t + "\n\n" + u + "\n\n" + tags, url: u };
    return { text: t + "\n\n" + u, url: u };
  }

  /* ---------- the impact log (this phone only) ---------- */
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function logShare(ch, k) {
    k = k || st.k;
    log.n++; log.ch[ch] = (log.ch[ch] || 0) + 1; log.pg[k] = (log.pg[k] || 0) + 1;
    var d = day(); log.days[d] = (log.days[d] || 0) + 1;
    log.last.unshift({ k: k, ch: ch, t: Date.now() }); log.last = log.last.slice(0, 12);
    P.store.set("share_log", log);
    P.ga("share", { method: ch, content_type: "page", item_id: k });
    paintMine(); paintMe();
  }

  /* ---------- hero ---------- */
  function paintMe() {
    var on = !!(me && me.code);
    $("#meBar").hidden = !on;
    $("#joinCta").hidden = on;
    if (on) {
      $("#meName").textContent = me.name.split(" ")[0];
      $("#meCode").textContent = me.code;
      $("#meCount").textContent = log.n ? "· " + log.n + " share" + (log.n === 1 ? "" : "s") : "";
    }
  }
  (function hello() {
    var hi = (qs.get("hi") || "").replace(/[<>"&\/\\{}=;:]/g, "").slice(0, 30).trim();
    if (!hi) return;
    $("#hiText").innerHTML = "<b>Hi " + esc(hi) + "!</b> Adeel asked if you'd help share his CV and pages. It takes 30 seconds: get your links below, then share in one tap. Thank you 🙏";
    $("#hiCard").hidden = false;
    if (!me) $("#j-name").value = hi;
  })();
  $("#meEdit").addEventListener("click", function () {
    $("#jf").hidden = false; $("#jOk").hidden = true;
    location.hash = "join"; $("#j-name").focus();
  });
  $("#quickCv").addEventListener("click", function () {
    st.k = "cv"; renderAll();
    var p = BYK.cv, c = compose("native");
    if (navigator.share) {
      navigator.share({ title: p.h, text: c.text.replace(/\n\n\S+$/, ""), url: c.url }).then(function () { logShare("native", "cv"); }).catch(function () {});
    } else { document.getElementById("studio").scrollIntoView({ behavior: "smooth" }); }
  });

  /* ---------- join ---------- */
  function fillJoin() {
    if (me) {
      $("#j-name").value = me.name || ""; $("#j-wa").value = me.wa || ""; $("#j-city").value = me.city || ""; $("#j-email").value = me.email || "";
    } else {
      var kit = P.store.get("kit_me", null);
      if (kit && kit.name && !$("#j-name").value) $("#j-name").value = kit.name;
    }
    $("#j-code").value = codeFor($("#j-name").value);
    $("#j-inv").value = inviter();
  }
  $("#j-name").addEventListener("input", function () { $("#j-code").value = codeFor(this.value); });
  $("#jf").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = this, v = function (n) { var el = f.elements[n]; return el ? String(el.value || "").trim() : ""; };
    var all = function (n) { return $$('input[name="' + n + '"]:checked', f).map(function (i) { return i.value; }).join(", "); };
    var code = $("#j-code").value || codeFor(v("name"));
    me = { name: v("name"), wa: v("whatsapp"), city: v("location"), email: v("email"), code: code, joined: (me && me.joined) || Date.now() };
    P.store.set("share_me", me);
    var lines = ["Hi Adeel! I'd like to help share your CV and pages.", "", "Name: " + me.name, "WhatsApp: " + me.wa, "From: " + me.city, "My sharer code: " + code];
    if (all("channels")) lines.push("I can share on: " + all("channels"));
    if (all("interests")) lines.push("I'll share: " + all("interests"));
    lines.push("Language: " + v("language"));
    if (v("message")) lines.push("", v("message"));
    var url = P.wa(lines.join("\n"));
    window.open(url, "_blank", "noopener");
    $("#jOkWa").href = url; $("#jOkCode").textContent = code;
    f.hidden = true; $("#jOk").hidden = false;
    P.ga("sharer_join", { code: code });
    renderAll();
  });

  /* ---------- studio ---------- */
  function renderPages() {
    var by = {};
    PAGES.forEach(function (p) { (by[p.g] = by[p.g] || []).push(p); });
    $("#stPages").innerHTML = Object.keys(GROUPS).map(function (g) {
      if (!by[g]) return "";
      return '<div class="st-g"><b>' + esc(GROUPS[g]) + '</b><div class="tabs" role="tablist">' + by[g].map(function (p) {
        return '<button type="button" role="tab" data-k="' + p.k + '" aria-selected="' + (p.k === st.k) + '">' + p.e + " " + esc(p.n) + "</button>";
      }).join("") + "</div></div>";
    }).join("");
  }
  $("#stPages").addEventListener("click", function (e) {
    var b = e.target.closest("[data-k]"); if (!b) return;
    st.k = b.getAttribute("data-k"); dirty = false; renderAll();
  });

  var CH = [
    { k: "whatsapp", n: "WhatsApp", c: "#25d366", i: '<svg viewBox="0 0 24 24"><use href="#i-wa"/></svg>', big: 1, go: function (c) { return "https://wa.me/?text=" + enc(c.text); } },
    { k: "linkedin", n: "LinkedIn", c: "#0a66c2", i: '<svg viewBox="0 0 24 24"><use href="#i-li"/></svg>', copy: 1, go: function (c) { return "https://www.linkedin.com/feed/?shareActive=true&text=" + enc(c.text); } },
    { k: "facebook", n: "Facebook", c: "#1877f2", i: "f", copy: 1, go: function (c) { return "https://www.facebook.com/sharer/sharer.php?u=" + enc(c.url); } },
    { k: "telegram", n: "Telegram", c: "#229ed9", i: "✈", go: function (c) { return "https://t.me/share/url?url=" + enc(c.url) + "&text=" + enc(c.text.replace(/\n\n\S+$/, "")); } },
    { k: "x", n: "X", c: "#111", i: "𝕏", go: function (c) { return "https://x.com/intent/post?text=" + enc(c.text) + "&url=" + enc(c.url); } },
    { k: "threads", n: "Threads", c: "#333", i: "@", go: function (c) { return "https://www.threads.net/intent/post?text=" + enc(c.text); } },
    { k: "bluesky", n: "Bluesky", c: "#1185fe", i: "🦋", go: function (c) { return "https://bsky.app/intent/compose?text=" + enc(c.text); } },
    { k: "reddit", n: "Reddit", c: "#ff4500", i: "r", copy: 1, go: function (c) { return "https://www.reddit.com/submit?url=" + enc(c.url) + "&title=" + enc(cur().h); } },
    { k: "pinterest", n: "Pinterest", c: "#e60023", i: "P", go: function (c) { return "https://www.pinterest.com/pin/create/button/?url=" + enc(c.url) + "&media=" + enc(BASE + "assets/share/" + cur().img) + "&description=" + enc(c.text.replace(/\n\n\S+$/, "")); } },
    { k: "email", n: "Email", c: "#8a6d3b", i: "✉", self: 1, go: function (c) { return "mailto:?subject=" + enc(cur().h) + "&body=" + enc(c.text); } },
    { k: "sms", n: "Text message", c: "#34c759", i: "💬", self: 1, go: function (c) { return "sms:?&body=" + enc(c.text); } },
    { k: "copy", n: "Copy message", c: "#5b5470", i: "⧉" }
  ];
  if (navigator.share) CH.push({ k: "native", n: "More apps…", c: "#6246be", i: "⋯" });
  $("#stChan").innerHTML = CH.map(function (c) {
    return '<button type="button" class="ch' + (c.big ? " ch--big" : "") + '" data-ch="' + c.k + '" style="--c:' + c.c + '"><i aria-hidden="true">' + c.i + "</i>" + (c.big ? "Share on WhatsApp" : esc(c.n)) + "</button>";
  }).join("");
  $("#stChan").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ch]"); if (!b) return;
    var k = b.getAttribute("data-ch"), ch = CH.filter(function (c) { return c.k === k; })[0], c = compose(k);
    if (k === "copy") { P.copy(c.text, b, "Message and link copied ✓"); logShare("copy"); return; }
    if (k === "native") {
      navigator.share({ title: cur().h, text: c.text.replace(/\n\n\S+$/, ""), url: c.url }).then(function () { logShare("native"); }).catch(function () {});
      return;
    }
    if (ch.copy) P.copy(c.text, null, k === "linkedin" ? "Copied too, in case LinkedIn doesn't fill it in" : "Message copied: paste it into your post");
    var url = ch.go(c);
    if (ch.self) location.href = url; else window.open(url, "_blank", "noopener");
    b.classList.add("is-done"); setTimeout(function () { b.classList.remove("is-done"); }, 1600);
    logShare(k);
  });

  function renderLang() {
    var p = cur(), ls = langsOf(p);
    if (ls.indexOf(st.lang) < 0) st.lang = "en";
    $("#stLang").innerHTML = ls.map(function (l) {
      return '<button type="button" role="tab" data-l="' + l + '" aria-selected="' + (l === st.lang) + '"' + (l === "ur" ? ' class="ur"' : "") + ">" + LANGS[l] + "</button>";
    }).join("");
  }
  $("#stLang").addEventListener("click", function (e) { var b = e.target.closest("[data-l]"); if (!b) return; st.lang = b.getAttribute("data-l"); dirty = false; renderAll(); });
  $("#stTone").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tone]"); if (!b) return; st.tone = b.getAttribute("data-tone"); dirty = false;
    $$("#stTone [data-tone]").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); renderAll();
  });
  $("#stMsg").addEventListener("input", function () { dirty = true; $("#stReset").hidden = false; });
  $("#stReset").addEventListener("click", function () { dirty = false; renderAll(); });
  $("#stCopyLink").addEventListener("click", function () { P.copy(link(cur(), "copy"), this, "Link copied ✓"); logShare("link"); });

  function renderStudio() {
    var p = cur(), t = texts(p);
    $("#pvImg").src = ROOT + "assets/share/" + p.img; $("#pvImg").alt = p.h;
    $("#pvT").textContent = p.h; $("#pvD").textContent = p.d;
    if (!dirty) { $("#stMsg").value = t[st.tone] || t.l; $("#stReset").hidden = true; }
    var rtl = st.lang === "ur";
    $("#stMsg").classList.toggle("is-rtl", rtl); $("#stMsg").dir = rtl ? "rtl" : "ltr"; $("#stMsg").lang = st.lang;
    $$("#stTone [data-tone]").forEach(function (x) { x.setAttribute("aria-selected", x.getAttribute("data-tone") === st.tone); });
    $("#stLink").value = link(p, "copy");
    $("#stPdf").hidden = !p.pdf;
    P.qrInto($("#stQr"), link(p, "qr"));
    var all = PAGES.filter(function (x) { return x.k !== "share"; }).map(function (x) { return x.e + " " + x.n + ": " + link(x); });
    $("#allLinks").value = all.join("\n");
    $("#embed").value = '<a href="' + link(p, "embed") + '" target="_blank" rel="noopener"><img src="' + BASE + "assets/share/" + p.img + '" alt="' + esc(p.h) + '" width="600" style="max-width:100%;height:auto;border-radius:12px"></a>';
    $("#sig").value = "P.S. " + p.h.replace(/\?$/, "?") + (/\?$/.test(p.h) ? " " : " · ") + pretty(link(p, "email-signature"));
  }
  $("#stQrDl").addEventListener("click", function () { P.qrPng(link(cur(), "qr"), cur().h, "adeel-" + cur().k + "-qr.png"); logShare("qr"); });
  $("#copyAll").addEventListener("click", function () { P.copy($("#allLinks").value, this, "All links copied ✓"); });
  $("#copyEmbed").addEventListener("click", function () { P.copy($("#embed").value, this, "Code copied ✓"); logShare("embed"); });
  $("#copySig").addEventListener("click", function () { P.copy($("#sig").value, this, "Copied: paste it into your email settings"); logShare("signature"); });

  /* ---------- files: the PDF itself and a contact card ---------- */
  function shareFile(file, text, fallbackHref, ch) {
    var data = { files: [file], title: cur().h, text: text };
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share(data).then(function () { logShare(ch); }).catch(function (e) { if (e && e.name !== "AbortError") download(fallbackHref, file.name); });
    }
    download(fallbackHref, file.name); logShare(ch);
    return Promise.resolve();
  }
  function download(href, name) {
    var a = document.createElement("a"); a.href = href; a.download = name || ""; document.body.appendChild(a); a.click(); a.remove();
    P.toast("Saved: attach it in any app");
  }
  $("#stPdf").addEventListener("click", function () {
    var p = cur(), url = ROOT + p.pdf, name = p.pdf.split("/").pop(), btn = this;
    btn.disabled = true;
    fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      return shareFile(new File([b], name, { type: "application/pdf" }), compose("pdf").text, url, "pdf");
    }).catch(function () { download(url, name); }).then(function () { btn.disabled = false; });
  });
  function vcard() {
    return ["BEGIN:VCARD", "VERSION:3.0", "N:Rahman;Adeel Ahmed;;;", "FN:Adeel Ahmed Rahman", "TITLE:English Teacher · Actor · MBA",
      "TEL;TYPE=CELL:+16134083945", "EMAIL;TYPE=INTERNET:adeelahmedrahman@gmail.com", "URL:" + link(BYK.cv, "vcard"),
      "X-SOCIALPROFILE;TYPE=linkedin:https://www.linkedin.com/in/employer",
      "NOTE:CV: " + link(BYK.cv, "vcard") + (me && me.name ? " · Shared by " + me.name.replace(/[\r\n;]/g, " ") : ""), "END:VCARD"].join("\r\n");
  }
  $("#stVcf").addEventListener("click", function () {
    var blob = new Blob([vcard()], { type: "text/vcard" }), file = new File([blob], "Adeel Ahmed Rahman.vcf", { type: "text/vcard" });
    var href = URL.createObjectURL(blob);
    shareFile(file, "Adeel Ahmed Rahman's contact: " + link(BYK.cv, "vcard"), href, "vcard").then(function () { setTimeout(function () { URL.revokeObjectURL(href); }, 4000); });
  });

  /* ---------- picture maker ---------- */
  var FMT = { story: [1080, 1920], post: [1080, 1080], flyer: [1240, 1754] };
  var imgCache = {};
  function loadImg(src) {
    if (!imgCache[src]) imgCache[src] = new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
    return imgCache[src];
  }
  var fontsP, urP;
  function fonts(ur) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    if (!fontsP) fontsP = Promise.all(['600 80px "Playfair Display"', '800 40px "Manrope"', '600 40px "Manrope"'].map(function (f) { return document.fonts.load(f, "Aa").catch(function () {}); }));
    /* The Urdu font is big (≈230K), so it is fetched only when an Urdu picture is drawn. */
    if (ur && !urP) urP = document.fonts.load('400 40px "Noto Nastaliq Urdu"', "ا").catch(function () {});
    return ur ? Promise.all([fontsP, urP]) : fontsP;
  }
  function wrap(x, text, maxW) {
    var out = [];
    String(text).split("\n").forEach(function (para) {
      var line = "";
      para.split(/\s+/).forEach(function (w) {
        if (!w) return;
        var t = line ? line + " " + w : w;
        if (x.measureText(t).width <= maxW) { line = t; return; }
        if (line) out.push(line);
        if (x.measureText(w).width > maxW) {
          var c = ""; Array.from(w).forEach(function (ch) { if (x.measureText(c + ch).width > maxW) { out.push(c); c = ch; } else c += ch; });
          line = c;
        } else line = w;
      });
      if (line) out.push(line);
    });
    return out;
  }
  function lines(x, arr, X, Y, lh, max) {
    arr = arr.slice(0, max);
    arr.forEach(function (l, i) { x.fillText(l, X, Y + i * lh); });
    return Y + arr.length * lh;
  }
  function round(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function qrDraw(x, text, X, Y, size, dark) {
    var q = P.qrMatrix(text), n = q.getModuleCount(), pad = Math.round(size * 0.07), cell = (size - pad * 2) / n;
    x.fillStyle = "#fff"; round(x, X, Y, size, size, Math.round(size * 0.07)); x.fill();
    x.fillStyle = dark || "#0a0d1a";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(Math.floor(X + pad + c * cell), Math.floor(Y + pad + r * cell), Math.ceil(cell), Math.ceil(cell));
  }
  var drawing = 0;
  function draw() {
    var my = ++drawing;
    var p = cur(), f = st.fmt, W = FMT[f][0], H = FMT[f][1], cv = $("#mkCv");
    return Promise.all([P.loadQR(), fonts(st.lang === "ur"), loadImg(ROOT + "assets/share/" + p.img)]).then(function (r) {
      if (my !== drawing) return;
      var img = r[2], light = f === "flyer", u = link(p, f === "flyer" ? "flyer" : "status"), lang = st.lang, rtl = lang === "ur";
      cv.width = W; cv.height = H;
      var x = cv.getContext("2d"), M = f === "flyer" ? 80 : 70, TW = W - M * 2;
      var body = lang === "ur" ? '"Noto Nastaliq Urdu", serif' : lang === "ja" ? '"Hiragino Sans","Noto Sans JP","Yu Gothic",sans-serif' : '"Manrope", system-ui, sans-serif';
      var ink = light ? "#14121c" : "#ffffff", soft = light ? "#3a3646" : "#d9d4e6", gold = light ? "#9a6f22" : "#f1c98a";
      /* background */
      if (light) { x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); }
      else {
        var g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#151a36"); g.addColorStop(1, "#090b16"); x.fillStyle = g; x.fillRect(0, 0, W, H);
        var rg = x.createRadialGradient(W * 0.85, H * 0.55, 10, W * 0.85, H * 0.55, W * 0.9); rg.addColorStop(0, "rgba(232,200,126,.16)"); rg.addColorStop(1, "rgba(232,200,126,0)"); x.fillStyle = rg; x.fillRect(0, 0, W, H);
      }
      /* the page's picture */
      var y;
      if (light) {
        var ih = 470, sh = Math.round(1200 * ih / TW);   // a wide crop, so the words get room
        if (img) { x.save(); round(x, M, M, TW, ih, 28); x.clip(); x.drawImage(img, 0, Math.round((630 - sh) / 2), 1200, sh, M, M, TW, ih); x.restore(); }
        y = M + ih + 64;
      } else {
        var h2 = Math.round(W * 630 / 1200);
        if (img) {
          x.drawImage(img, 0, 0, W, h2);
          var fade = x.createLinearGradient(0, h2 * 0.55, 0, h2); fade.addColorStop(0, "rgba(21,26,54,0)"); fade.addColorStop(1, "#151a36"); x.fillStyle = fade; x.fillRect(0, 0, W, h2 + 2);
        }
        y = h2 + (f === "post" ? 40 : 70);
      }
      /* kicker */
      x.textBaseline = "top"; x.textAlign = "left"; x.direction = "ltr";
      x.fillStyle = gold; x.font = '800 ' + (f === "post" ? 26 : 32) + 'px "Manrope", sans-serif';
      var kick = (me && me.name ? "RECOMMENDED BY " + me.name.split(" ")[0].toUpperCase() : "PAKISTANI.LUXURY").split("").join(String.fromCharCode(8202));
      x.fillText(kick, M, y); y += f === "post" ? 50 : 62;
      /* headline */
      if (f === "post") {
        var qs2 = 290, colW = TW - qs2 - 40;
        x.fillStyle = ink; x.font = '600 60px "Playfair Display", serif';
        var yEnd = lines(x, wrap(x, p.h, colW), M, y, 70, 3);
        x.fillStyle = soft; x.font = "600 30px " + body;
        x.fillText(pretty(u).slice(0, 44), M, Math.max(yEnd + 24, H - 110));
        qrDraw(x, u, W - M - qs2, H - M - qs2, qs2);
        return;
      }
      x.fillStyle = ink; x.font = '600 ' + (light ? 82 : 78) + 'px "Playfair Display", serif';
      y = lines(x, wrap(x, p.h, TW), M, y, light ? 94 : 90, 3) + 26;
      /* QR + link sit at the bottom; the pitch fills what's left above them */
      var qsz = light ? 400 : 420, qy = H - qsz - (light ? 240 : 300), qx = (W - qsz) / 2;
      var t = texts(p).s, lh = rtl ? 92 : 58, room = Math.max(0, Math.floor((qy - 50 - y) / lh));
      x.fillStyle = soft; x.font = (rtl ? "400 " : "600 ") + "40px " + body;
      var pl = wrap(x, t, TW);
      if (pl.length > room && room > 0) { pl = pl.slice(0, room); var last = pl[room - 1]; while (last.length > 1 && x.measureText(last + "…").width > TW) last = last.slice(0, -1); pl[room - 1] = last.replace(/[\s,،、]+$/, "") + "…"; }
      if (rtl) { x.direction = "rtl"; x.textAlign = "right"; lines(x, pl, W - M, y, lh, room); x.direction = "ltr"; x.textAlign = "left"; }
      else lines(x, pl, M, y, lh, room);
      qrDraw(x, u, qx, qy, qsz);
      x.textAlign = "center"; x.fillStyle = ink; x.font = '800 ' + (light ? 40 : 38) + 'px "Manrope", sans-serif';
      x.fillText(light ? "Scan with your phone camera" : "Scan, or tap the link in my caption", W / 2, qy + qsz + 36);
      x.fillStyle = gold; x.font = '700 ' + (light ? 34 : 32) + 'px "Manrope", sans-serif';
      x.fillText(pretty(u), W / 2, qy + qsz + 96);
      if (light) { x.fillStyle = soft; x.font = '600 28px "Manrope", sans-serif'; x.fillText("WhatsApp Adeel: +1 613 408 3945", W / 2, H - 90); }
    });
  }
  function canvasBlob() { return new Promise(function (res) { $("#mkCv").toBlob(res, "image/png"); }); }
  function fileName() { return "adeel-" + cur().k + "-" + st.fmt + ".png"; }
  $("#mkFmt").addEventListener("click", function (e) {
    var b = e.target.closest("[data-f]"); if (!b) return; st.fmt = b.getAttribute("data-f");
    $$("#mkFmt [data-f]").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); save(); draw();
  });
  $("#mkDl").addEventListener("click", function () {
    draw().then(canvasBlob).then(function (b) { var h = URL.createObjectURL(b); download(h, fileName()); setTimeout(function () { URL.revokeObjectURL(h); }, 4000); logShare("picture"); });
  });
  $("#mkShare").addEventListener("click", function () {
    draw().then(canvasBlob).then(function (b) {
      var file = new File([b], fileName(), { type: "image/png" }), h = URL.createObjectURL(b);
      shareFile(file, compose("status").text, h, "picture");
    });
  });
  if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) {
    $("#mkCopy").hidden = false;
    $("#mkCopy").addEventListener("click", function () {
      var btn = this;
      navigator.clipboard.write([new ClipboardItem({ "image/png": draw().then(canvasBlob) })]).then(function () { P.toast("Picture copied ✓"); btn.classList.add("is-done"); setTimeout(function () { btn.classList.remove("is-done"); }, 1500); logShare("picture-copy"); }).catch(function () { P.toast("Couldn't copy. Use Download instead."); });
    });
  }

  /* ---------- refer ---------- */
  var NEED = [["cv-teacher", "🍎 An English teacher"], ["cv-actor", "🎬 An actor"], ["cv-business", "💼 A business partner"], ["mangoes", "🥭 Mangoes"],
    ["realtor", "🏡 A property agent"], ["coach", "🤲 Dua & dhikr help"], ["jobs", "💻 A work-from-home job"], ["gsd", "🐕 A German Shepherd stud or puppy"], ["saleem", "📈 An economist"], ["cv", "📄 Adeel's CV"]];
  $("#rfNeed").innerHTML = NEED.map(function (n, i) {
    return '<label><input type="radio" name="need_k" value="' + n[0] + '"' + (i === 0 ? " checked" : "") + " /><span>" + esc(n[1]) + "</span></label>";
  }).join("");
  (function preselect() { var want = qs.get("p") ? st.k : ""; var el = want && $('#rfNeed input[value="' + want + '"]'); if (el) el.checked = true; })();
  function needK() { var el = $('#rfNeed input:checked'); return el ? el.value : "cv"; }
  function needLabel() { var k = needK(); var n = NEED.filter(function (x) { return x[0] === k; })[0]; return n ? n[1].replace(/^\S+\s/, "") : k; }
  function fillRefer() {
    if (me) { if (!$("#rf-n").value) $("#rf-n").value = me.name || ""; if (!$("#rf-w").value) $("#rf-w").value = me.wa || ""; }
    $("#rf-code").value = (me && me.code) || "";
  }
  function waNum(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (/^00/.test(d)) d = d.slice(2);
    else if (/^03\d{9}$/.test(d)) d = "92" + d.slice(1);   // Pakistani mobile written locally
    return d.length >= 8 ? d : "";
  }
  if ("contacts" in navigator && navigator.contacts && navigator.contacts.select) {
    $("#rfPick").hidden = false;
    $("#rfPick").addEventListener("click", function () {
      navigator.contacts.select(["name", "tel", "email"], { multiple: false }).then(function (c) {
        c = c && c[0]; if (!c) return;
        if (c.name && c.name[0]) $("#rf-fn").value = c.name[0];
        if (c.tel && c.tel[0]) $("#rf-fp").value = c.tel[0];
        if (c.email && c.email[0]) $("#rf-fe").value = c.email[0];
      }).catch(function () {});
    });
  }
  function greet(lang, first) {
    if (lang === "ur") return "السلام علیکم" + (first ? " " + first : "") + "!";
    if (lang === "ja") return first ? first + "さん、こんにちは！" : "こんにちは！";
    return "Hi" + (first ? " " + first : "") + "!";
  }
  var rfMode = "link";
  $$('#rf [data-mode]').forEach(function (b) {
    b.addEventListener("click", function () {
      rfMode = b.getAttribute("data-mode");
      var p = BYK[needK()] || BYK.cv;
      $("#rf-mode").value = rfMode === "intro" ? "Introduce to Adeel" : "Sent them the link";
      $("#rf-need").value = needLabel();
      $("#rf-link").value = link(p, "referral");
      fillRefer();
      var intro = rfMode === "intro";
      ["#rf-ok", "#rf-fn", "#rf-n", "#rf-w"].forEach(function (s) { $(s).required = intro; });
      if (!intro) {   // their number stays between you and them
        var anon = !(me && me.code) && !$("#rf-n").value.trim(), form = $("#rf");
        $("#rf-fp").disabled = true; $("#rf-fe").disabled = true;
        if (anon) form.removeAttribute("data-inbox");   // nothing useful to tell Adeel
        setTimeout(function () { $("#rf-fp").disabled = false; $("#rf-fe").disabled = false; form.setAttribute("data-inbox", "share:referral"); }, 0);
      }
    });
  });
  $("#rf").addEventListener("submit", function (e) {
    e.preventDefault();
    var p = BYK[needK()] || BYK.cv, fn = $("#rf-fn").value.trim(), first = fn.split(" ")[0];
    var lang = st.lang && p[st.lang] ? st.lang : "en", url, refs = P.store.get("share_refs", []);
    if (rfMode === "intro") {
      var lines = ["Hi Adeel! I'd like to introduce someone.", "", "They need: " + needLabel(), "Name: " + fn];
      if ($("#rf-fp").value.trim()) lines.push("WhatsApp: " + $("#rf-fp").value.trim());
      if ($("#rf-fe").value.trim()) lines.push("Email: " + $("#rf-fe").value.trim());
      if ($("#rf-fc").value.trim()) lines.push("Where: " + $("#rf-fc").value.trim());
      lines.push("How I know them: " + $("#rf-rel").value);
      if ($("#rf-note").value.trim()) lines.push("Looking for: " + $("#rf-note").value.trim());
      lines.push("", "From: " + $("#rf-n").value.trim() + (me && me.code ? " (sharer code " + me.code + ")" : ""), "They're happy for you to contact them.");
      url = P.wa(lines.join("\n"));
      $("#rfOkT").textContent = "🤝 Sent to Adeel. Thank you!";
      $("#rfOkP").textContent = "He'll reach out to " + (first || "them") + ". You can also send them the link yourself so they know he's coming.";
      var to = waNum($("#rf-fp").value);
      $("#rfOkWa").href = "https://wa.me/" + to + "?text=" + enc(greet(lang, first) + "\n\n" + texts(p, lang).l + "\n\n" + link(p, "referral"));
      $("#rfOkWaT").textContent = "Send " + (first || "them") + " the link";
      P.ga("referral_intro", { need: needK() });
    } else {
      var hi = greet(lang, first);
      url = "https://wa.me/" + waNum($("#rf-fp").value) + "?text=" + enc(hi + "\n\n" + texts(p, lang).l + "\n\n" + link(p, "referral"));
      $("#rfOkT").textContent = "💬 WhatsApp is open with your message to " + (first || "them") + ".";
      $("#rfOkP").textContent = "Adeel gets a note that you referred someone, so he knows to look out for them.";
      $("#rfOkWa").href = url; $("#rfOkWaT").textContent = "Open WhatsApp again";
      P.ga("referral_link", { need: needK() });
    }
    window.open(url, "_blank", "noopener");
    if (rfMode === "intro") $("#rfOkWa").setAttribute("data-intro", "1");
    refs.unshift({ n: fn, k: p.k, m: rfMode, t: Date.now() }); P.store.set("share_refs", refs.slice(0, 30));
    logShare(rfMode === "intro" ? "intro" : "referral", p.k);
    this.hidden = true; $("#rfOk").hidden = false;
  });
  $("#rfAgain").addEventListener("click", function () {
    ["#rf-fn", "#rf-fp", "#rf-fe", "#rf-fc", "#rf-note"].forEach(function (s) { $(s).value = ""; });
    $("#rf-ok").checked = false; $("#rf").hidden = false; $("#rfOk").hidden = true; $("#rf-fn").focus();
  });

  /* ---------- recommend ---------- */
  $("#rcf").addEventListener("submit", function (e) {
    e.preventDefault();
    var t = $("#rc-t").value.trim(), who = $("#rc-n").value.trim() + ", " + $("#rc-r").value.trim();
    var about = ($('#rcf input[name="about"]:checked') || {}).value || "";
    $("#rcWa").href = P.wa("Hi Adeel! Here's my recommendation (" + about.toLowerCase() + "):\n\n\"" + t + "\"\n\n— " + who);
    P.copy(t, null, "Your text is copied ✓");
    this.hidden = true; $("#rcOk").hidden = false;
    P.ga("recommendation_sent", { about: about });
  });
  $("#rcCopy").addEventListener("click", function () { P.copy($("#rc-t").value.trim(), this); });

  /* ---------- where ---------- */
  $("#whereGrid").innerHTML = WHERE.map(function (w) {
    var q = enc(w.q);
    return '<div class="card"><div class="ico" aria-hidden="true">' + w.e + "</div><h3>" + esc(w.t) + "</h3><p>" + esc(w.d) + '</p><div class="row">' +
      '<button type="button" class="btn btn--gold" data-go="' + w.k + '">Share this page</button>' +
      '<a class="btn btn--fb" target="_blank" rel="noopener" href="https://www.facebook.com/search/groups/?q=' + q + '">Facebook groups</a>' +
      '<a class="btn btn--li" target="_blank" rel="noopener" href="https://www.linkedin.com/search/results/content/?keywords=' + q + '">LinkedIn</a>' +
      '<a class="btn btn--ghost" target="_blank" rel="noopener" href="https://www.reddit.com/search/?q=' + q + '">Reddit</a></div></div>';
  }).join("");
  $("#whereGrid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]"); if (!b) return;
    st.k = b.getAttribute("data-go"); dirty = false; renderAll();
    document.getElementById("studio").scrollIntoView({ behavior: "smooth" });
  });

  /* ---------- your impact ---------- */
  var BADGES = [[1, "🌱", "First share"], [5, "🔗", "Connector"], [15, "📣", "Promoter"], [40, "🏆", "Champion"], [100, "👑", "Legend"]];
  var CHN = { whatsapp: "WhatsApp", linkedin: "LinkedIn", facebook: "Facebook", telegram: "Telegram", x: "X", threads: "Threads", bluesky: "Bluesky", reddit: "Reddit", pinterest: "Pinterest", email: "Email", sms: "Text", copy: "Copied", native: "Phone share", link: "Link copied", qr: "QR code", pdf: "PDF", vcard: "Contact card", picture: "Picture", "picture-copy": "Picture", embed: "Website", signature: "Email signature", referral: "Referral", intro: "Introduction" };
  function streak() {
    var n = 0, d = new Date();
    if (!log.days[day(d)]) d.setDate(d.getDate() - 1);
    while (log.days[day(d)]) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  function ago(t) { var s = (Date.now() - t) / 1000; return s < 60 ? "just now" : s < 3600 ? Math.round(s / 60) + " min ago" : s < 86400 ? Math.round(s / 3600) + " h ago" : Math.round(s / 86400) + " d ago"; }
  function paintMine() {
    $("#sTotal").textContent = log.n; $("#sPages").textContent = Object.keys(log.pg).length;
    $("#sApps").textContent = Object.keys(log.ch).length; $("#sStreak").textContent = streak();
    $("#badges").innerHTML = BADGES.map(function (b) { return '<span class="badge' + (log.n >= b[0] ? " on" : "") + '">' + b[1] + " " + b[2] + " <small>(" + b[0] + ")</small></span>"; }).join("");
    $("#hist").innerHTML = log.last.length ? log.last.map(function (h) {
      var p = BYK[h.k]; return "<li><span>" + (p ? p.e + " " + esc(p.n) : esc(h.k)) + " · " + esc(CHN[h.ch] || h.ch) + "</span><time>" + ago(h.t) + "</time></li>";
    }).join("") : '<li><span>Your shares will show here.</span></li>';
  }

  /* ---------- glue ---------- */
  function save() { P.store.set("share_state", { k: st.k, lang: st.lang, tone: st.tone, fmt: st.fmt }); }
  function renderAll() {
    renderPages(); renderLang(); renderStudio(); fillJoin(); fillRefer(); paintMe(); save();
    $$("#mkFmt [data-f]").forEach(function (x) { x.setAttribute("aria-selected", x.getAttribute("data-f") === st.fmt); });
    clearTimeout(renderAll.t); renderAll.t = setTimeout(draw, 120);
  }
  if (me && me.code) { $("#jf").hidden = true; $("#jOk").hidden = false; $("#jOkCode").textContent = me.code; $("#jOkWa").href = P.wa("Hi Adeel! It's " + me.name + " (sharer code " + me.code + ")."); }
  renderAll(); paintMine();
  if (qs.get("p") && !location.hash) setTimeout(function () { document.getElementById("studio").scrollIntoView(); }, 50);
})();
