/* Hiring HQ: the owner's one-page view of everything for jobs.
   Passcode first (same keypad as the mango page). Applicants come from the same inbox as /admin/
   and use the same sign-in (the token stays in this browser's localStorage, never the password). */
(function () {
  "use strict";
  var API = "https://adeel-inbox.adeelrahman.workers.dev";
  var SITE = "https://crabbyai.github.io/mus";
  var TOKEN_KEY = "ar-admin-token", STAGE_KEY = "ar-admin-stages";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function get(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function put(k, v) { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* private mode */ } }
  function toast(t) { var el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 2200); }
  function copy(text, done) {
    function ok() { toast(done || "Copied"); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, fb); else fb();
    function fb() { var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Couldn't copy"); } ta.remove(); }
  }
  function ago(ms) {
    var s = (Date.now() - ms) / 1000;
    if (s < 3600) return Math.max(1, Math.round(s / 60)) + " min ago";
    if (s < 86400) return Math.round(s / 3600) + " h ago";
    if (s < 86400 * 7) return Math.round(s / 86400) + " d ago";
    return new Date(ms).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  }
  function phone(v) {
    var x = String(v || "").replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, "").replace(/\D/g, "");
    if (/^03\d{9}$/.test(x)) x = "92" + x.slice(1);
    return x.length >= 9 ? x : "";
  }

  /* ---------- your job pages ---------- */
  var PAGES = [
    { e: "💼", t: "Jobs page", who: "For people who want the job", p: "/jobs/", d: "The job ad and the 2-minute sign-up: CV upload, writing test, in English, Urdu and Hindi.", s: "Remote job, paid monthly, work from home. Sign up in 2 minutes:" },
    { e: "✍️", t: "Sign-up form (direct)", who: "For someone you're already talking to", p: "/jobs/#apply", d: "Opens straight at the form, so they can apply right away.", s: "Here's the sign-up form for the remote job (2 minutes):" },
    { e: "🧰", t: "Team kit", who: "For people you've hired", p: "/jobs/kit/", d: "Your CVs, cover letters, job boards, an application tracker and the daily report form.", s: "Welcome to the team! Everything you need is here:" },
    { e: "📄", t: "Your CV", who: "For employers", p: "/cv/", d: "Four versions (main, English teacher, actor, business), each with a PDF.", s: "Here's my CV:" },
    { e: "🤝", t: "Share & refer", who: "For friends and supporters", p: "/share/", d: "Lets people share your CV and pages, refer you, and write you a recommendation.", s: "If you'd like to help me get hired, everything is here:" },
    { e: "🔗", t: "All my links", who: "For your TikTok, Instagram and WhatsApp bio", p: "/links/", d: "One page with WhatsApp, call, CV, jobs, every site, your socials, a save-contact button and a QR code.", s: "Everything about me in one place:" },
    { e: "📋", t: "Applicants board", who: "Only you", p: "/admin/#team", d: "Every applicant with stages, CV downloads, private notes, daily reports and CSV export.", own: 1 }
  ];
  function renderPages() {
    $("pagelist").innerHTML = PAGES.map(function (g, i) {
      var url = SITE + g.p;
      return '<article class="card pg"><div class="pg__h"><span class="pg__e" aria-hidden="true">' + g.e + '</span><div><p class="pg__who">' + esc(g.who) + '</p><p class="pg__t">' + esc(g.t) + "</p></div></div>" +
        "<p>" + esc(g.d) + '</p><span class="pg__url">' + esc(url.replace(/^https:\/\//, "")) + "</span>" +
        '<div class="row"><a class="btn btn--sm" href="../..' + esc(g.p) + '">Open</a>' +
        (g.own ? "" : '<button type="button" class="btn btn--o btn--sm" data-copy="' + i + '">Copy link</button><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(g.s + " " + url) + '">WhatsApp</a>') +
        "</div></article>";
    }).join("");
    $("pagelist").addEventListener("click", function (e) { var b = e.target.closest("[data-copy]"); if (b) copy(SITE + PAGES[+b.dataset.copy].p, "Link copied"); });
  }

  /* ---------- find more people ---------- */
  var ADS = {
    en: "💼 Remote job: Job Application & Marketing Assistant (salaried, work from home)\n\nPaid every month. Work from home in Pakistan, India or anywhere. Apply to jobs for me every day until I'm hired, find partners and clients, and market my websites. Freelancers from LinkedIn, Fiverr and Upwork are welcome.\n\nSign up in 2 minutes: " + SITE + "/jobs/",
    ur: "💼 گھر بیٹھے ماہانہ تنخواہ والی نوکری\n\nپاکستان، بھارت یا کہیں سے بھی گھر بیٹھے کام کریں۔ نوکری ملنے تک روزانہ میری طرف سے نوکریوں کے لیے اپلائی کریں، پارٹنر اور کلائنٹ ڈھونڈیں، اور میری ویب سائٹس کی مارکیٹنگ کریں۔ لنکڈاِن، فائیور اور اپ ورک کے فری لانسرز بھی خوش آمدید۔\n\n۲ منٹ میں سائن اپ کریں:\n" + SITE + "/jobs/?lang=ur",
    hi: "💼 घर बैठे महीने की सैलरी वाली नौकरी\n\nपाकिस्तान, भारत या कहीं से भी घर बैठे काम करें। नौकरी मिलने तक रोज़ मेरी ओर से नौकरियों के लिए अप्लाई करें, पार्टनर और क्लाइंट ढूँढें, और मेरी वेबसाइटों की मार्केटिंग करें। LinkedIn, Fiverr और Upwork के फ्रीलांसर भी स्वागत हैं।\n\n2 मिनट में साइन अप करें: " + SITE + "/jobs/?lang=hi"
  };
  var lang = "en";
  function adText() { return $("ad").value.trim(); }
  function adLinks() {
    var t = adText(), u = (t.match(/https:\/\/\S+/) || [SITE + "/jobs/"])[0];
    $("adWa").href = "https://wa.me/?text=" + encodeURIComponent(t);
    $("adLi").href = "https://www.linkedin.com/feed/?shareActive=true&text=" + encodeURIComponent(t);
    $("adFb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(u);
  }
  function setLang(l) {
    lang = l; $("ad").value = ADS[l]; $("ad").dir = l === "ur" ? "rtl" : "ltr"; $("ad").lang = l;
    [].forEach.call(document.querySelectorAll(".tab"), function (b) { b.setAttribute("aria-selected", String(b.dataset.l === l)); });
    adLinks();
  }
  function initAd() {
    document.querySelector(".tabs").addEventListener("click", function (e) { var b = e.target.closest(".tab"); if (b) setLang(b.dataset.l); });
    $("ad").addEventListener("input", adLinks);
    $("adCopy").addEventListener("click", function () { copy(adText(), "Message copied"); });
    $("adFb").addEventListener("click", function () { copy(adText(), "Message copied: paste it into your post"); });
    if (navigator.share) { $("adShare").hidden = false; $("adShare").addEventListener("click", function () { navigator.share({ text: adText() }).catch(function () {}); }); }
    setLang("en");
  }

  /* ---------- who applied ---------- */
  var live, showAll = false, items = [];
  function api(path, opts) {
    opts = opts || {}; var h = {};
    if (get(TOKEN_KEY)) h.authorization = "Bearer " + get(TOKEN_KEY);
    if (opts.json !== undefined) h["content-type"] = "application/json";
    return fetch(API + path, { method: opts.method || "GET", headers: h, body: opts.json !== undefined ? JSON.stringify(opts.json) : undefined }).then(function (r) {
      if (r.status === 401) { put(TOKEN_KEY, ""); var e = new Error("signin"); e.signin = 1; throw e; }
      return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || "HTTP " + r.status); return d; });
    });
  }
  function d(it, k) { return (it.data && it.data[k]) || ""; }
  function stage(it) { var s = {}; try { s = JSON.parse(get(STAGE_KEY) || "{}"); } catch (e) {} return (s[it.id] && s[it.id].stage) || (it.status === "done" ? "contacted" : "new"); }
  var STAGE = { "new": "🆕 New", contacted: "💬 Contacted", trial: "🧪 On trial", hired: "✅ Hired", no: "✖ Not a fit" };

  function msg(html, err) { live.innerHTML = '<p class="msg' + (err ? " err" : "") + '">' + html + "</p>"; }
  function signIn(note) {
    $("refresh").hidden = true;
    live.innerHTML = '<p class="msg">' + (note || "Sign in with your admin password to see your applicants here.") + '</p>' +
      '<form class="si" id="si"><input type="password" name="password" autocomplete="current-password" placeholder="Admin password" aria-label="Admin password" required><button class="btn" type="submit">Sign in</button></form>';
    $("si").addEventListener("submit", function (e) {
      e.preventDefault(); var b = e.target.querySelector("button"); b.disabled = true; b.textContent = "Signing in…";
      api("/api/admin/login", { method: "POST", json: { password: new FormData(e.target).get("password") } })
        .then(function (r) { put(TOKEN_KEY, r.token); load(); })
        .catch(function (x) { signIn(x.signin || /password|invalid|wrong/i.test(x.message) ? "That password didn't work. Try again." : "Couldn't sign in right now: " + esc(x.message)); });
    });
  }
  function start() {
    live = $("live");
    if (get(TOKEN_KEY)) return load();
    msg("Checking…");
    api("/api/admin/status").then(function (s) {
      if (!s.hasPassword) msg('Your admin password isn\'t set yet. <a href="../../admin/">Set it once on the admin page</a>, then come back.');
      else signIn();
    }).catch(function () { msg("Can't reach your inbox right now. Your job pages below still work. Try again in a minute.", true); });
  }
  function load() {
    msg("Loading your applicants…");
    Promise.all(["?site=hiring", "?site=other", "?site=share", ""].map(function (q) { return api("/api/admin/enquiries" + q).catch(function (x) { if (x.signin) throw x; return {}; }); })).then(function (rs) {
      var seen = {}; items = [];
      rs.forEach(function (r) { (r.items || []).forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; items.push(it); } }); });
      items.sort(function (a, b) { return b.created - a.created; });
      $("refresh").hidden = false; render();
    }).catch(function (x) { if (x.signin) signIn("You've been signed out. Sign in again with your admin password."); else msg("Couldn't load right now: " + esc(x.message), true); });
  }
  function render() {
    var apps = items.filter(function (it) { return it.kind === "job-signup"; });
    var count = function (k) { return items.filter(function (it) { return it.kind === k; }).length; };
    var week = Date.now() - 7 * 86400000;
    var k = [["Applicants", apps.length], ["New, not contacted", apps.filter(function (it) { return stage(it) === "new"; }).length], ["This week", apps.filter(function (it) { return it.created > week; }).length],
      ["Hired / on trial", apps.filter(function (it) { return /hired|trial/.test(stage(it)); }).length], ["Daily reports", count("daily-report")], ["Sharers", count("sharer")]];
    var html = '<div class="kpis">' + k.map(function (x) { return '<div class="kpi"><b>' + x[1] + "</b><span>" + x[0] + "</span></div>"; }).join("") + "</div>";
    if (!apps.length) html += '<p class="msg">No one has applied yet. Send your jobs page with the ready message below and the first sign-ups will show up here.</p>';
    else {
      var list = showAll ? apps : apps.slice(0, 12);
      html += '<div class="apps">' + list.map(card).join("") + "</div>";
      if (apps.length > 12) html += '<p style="margin:.8rem 0 0"><button type="button" class="btn btn--o btn--sm" id="more">' + (showAll ? "Show fewer" : "Show all " + apps.length) + "</button></p>";
    }
    live.innerHTML = html;
    var m = $("more"); if (m) m.addEventListener("click", function () { showAll = !showAll; render(); });
  }
  function card(it) {
    var st = stage(it), num = phone(d(it, "whatsapp") || it.contact), first = String(it.name || "").trim().split(/\s+/)[0];
    var where = [d(it, "city"), d(it, "country")].filter(Boolean).join(", ") || [it.city, it.country].filter(Boolean).join(", ");
    var what = [d(it, "missions"), d(it, "hours") ? d(it, "hours") + " h/day" : "", d(it, "start") ? "starts " + d(it, "start") : "", d(it, "pay") ? d(it, "pay") + " " + d(it, "currency") + "/month" : ""].filter(Boolean).join(" · ");
    var hello = "Assalam o Alaikum " + first + "! Adeel here. Thank you for signing up for the remote job on my website. Do you have 5 minutes to talk on WhatsApp today?";
    return '<article class="app' + (st === "new" ? " is-new" : "") + '"><div class="app__top"><span class="badge' + (st === "new" ? " badge--new" : "") + '">' + esc(STAGE[st] || st) + "</span>" +
      (d(it, "applicant_id") ? "<span>" + esc(d(it, "applicant_id")) + "</span>" : "") + (where ? "<span>📍 " + esc(where) + "</span>" : "") + "<span>" + esc(ago(it.created)) + "</span>" + (it.file_key ? "<span>📎 CV attached</span>" : "") + "</div>" +
      '<p class="app__name">' + esc(it.name || "No name") + "</p>" + (what ? '<p class="app__what">' + esc(what) + "</p>" : "") +
      '<div class="row">' + (num ? '<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="https://wa.me/' + num + "?text=" + encodeURIComponent(hello) + '">WhatsApp hello</a>' : "") +
      (d(it, "email") ? '<a class="btn btn--o btn--sm" href="mailto:' + esc(d(it, "email")) + '">Email</a>' : "") +
      '<a class="btn btn--o btn--sm" href="../../admin/#team">Open in board</a></div></article>';
  }

  /* ---------- passcode ---------- */
  var opened = false;
  function show() {
    if (opened) return; opened = true;
    $("gate").hidden = true; $("app").hidden = false;
    renderPages(); initAd(); start();
    $("refresh").addEventListener("click", load);
  }
  function ask() { if (window.coachLock && window.coachLock.open) window.coachLock.open(show, function () {}); }
  $("unlock").addEventListener("click", ask);
  var ok = 0; try { ok = +sessionStorage.getItem("hq-ok") || 0; sessionStorage.removeItem("hq-ok"); } catch (e) {}
  if (Date.now() - ok < 60000) show(); else ask();
})();
