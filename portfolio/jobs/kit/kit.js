/* ============================================================
   TEAM KIT — templates that fill themselves in, an application
   tracker, the daily report, leads, and tracked recruiting links.
   Everything the assistant types is kept in localStorage.
   ============================================================ */
(function () {
  "use strict";
  var P = window.PRO, $ = P.$, $$ = P.$$, S = P.store;
  var SITE = "https://crabbyai.github.io/mus";
  var U = {
    cv_teacher: SITE + "/cv/?for=teacher", pdf_teacher: SITE + "/cv/adeel-ahmed-rahman-cv-english-teacher.pdf",
    cv_actor: SITE + "/cv/?for=actor", pdf_actor: SITE + "/cv/adeel-ahmed-rahman-cv-actor.pdf",
    cv_business: SITE + "/cv/?for=business", pdf_business: SITE + "/cv/adeel-ahmed-rahman-cv-business.pdf",
    cv: SITE + "/cv/"
  };

  /* ---------------- me ---------------- */
  var me = S.get("kit_me", null) || {};
  if (!me.id) {
    try {
      var app = JSON.parse(localStorage.getItem("jobs_app") || "null");
      if (app && app.id) { me.id = app.id; var nm = /Name: (.+)/.exec(app.text || ""); if (nm) me.name = nm[1].trim(); var wa = /WhatsApp: (.+)/.exec(app.text || ""); if (wa) me.wa = wa[1].trim(); }
    } catch (e) { /* nothing saved */ }
  }
  function myName() { return (me.name || "").trim(); }
  function sign() { return myName() || "[your name]"; }
  function renderMe() {
    $("#meName").value = me.name || ""; $("#meId").value = me.id || "";
    $("#meHi").textContent = myName() ? "Salam, " + myName().split(" ")[0] + "! 👋" : "Your details";
    $("#meApply").hidden = !!me.id;
    $("#d-name").value = $("#d-name").value || me.name || "";
    $("#d-id").value = $("#d-id").value || me.id || "";
    $("#d-wa").value = $("#d-wa").value || me.wa || "";
    $("#ld-me").value = me.name || ""; $("#ld-meid").value = me.id || "";
    if (!$("#l-ref").value) $("#l-ref").value = me.id || me.name || "";
  }
  ["#meName", "#meId"].forEach(function (s) {
    $(s).addEventListener("input", function () {
      me.name = $("#meName").value; me.id = $("#meId").value.toUpperCase().trim(); S.set("kit_me", me);
      $("#d-name").value = me.name; $("#d-id").value = me.id; $("#ld-me").value = me.name; $("#ld-meid").value = me.id;
      $("#l-ref").value = me.id || me.name; $("#meHi").textContent = myName() ? "Salam, " + myName().split(" ")[0] + "! 👋" : "Your details";
      renderTpls(); buildLink();
    });
  });

  /* ---------------- templates ---------------- */
  var T = {
    japan: [
      { t: "Cover letter in Adeel's voice (paste into application forms)", subj: "Application: {role|English Teacher}, Adeel Ahmed Rahman", mail: true,
        b: "Dear {contact|Hiring Manager},\n\nI am writing to apply for the {role|English Teacher} position at {company|your school}.{linkline}\n\nI am a Canadian-born native English speaker with a BA in English from the University of Waterloo and an MBA from Carleton University. I specialise in teaching Japanese learners, and I build my lessons around the sounds and grammar they find hardest: L and R, TH, V and B, katakana vowels, articles and plurals. I prepare students for Eiken, TOEIC, TOEFL and IELTS, and I teach every age group, from children's phonics to business English for professionals.\n\nIn class I am warm, patient and well prepared. I arrive on time, plan every lesson around one clear goal, and keep students speaking from the first minute.\n\nI would love to bring this to {company|your school}, and I am open to relocating to Japan. My CV is attached, and it is also online at {cv_teacher}. I am happy to interview on Zoom at any time that suits Japan time.\n\nThank you for your time and consideration.\n\nKind regards,\nAdeel Ahmed Rahman\nadeelahmedrahman@gmail.com · WhatsApp +1 613 408 3945" },
      { t: "Email from you, on Adeel's behalf", subj: "Application: {role|English Teacher}, Adeel Ahmed Rahman (native English speaker, Canada)", mail: true,
        b: "Dear {contact|Hiring Manager},\n\nMy name is {me}, and I am writing on behalf of Adeel Ahmed Rahman to apply for the {role|English Teacher} position at {company|your school}.{linkline}\n\nAdeel is a Canadian-born native English speaker with a BA in English (University of Waterloo) and an MBA (Carleton University). He specialises in teaching Japanese learners, from children's phonics to Eiken, TOEIC and business English, and he is open to relocating to Japan.\n\nCV (PDF): {pdf_teacher}\nOnline CV: {cv_teacher}\n\nYou can reach Adeel directly at adeelahmedrahman@gmail.com or on WhatsApp at +1 613 408 3945. He is happy to interview on Zoom at a time that suits Japan time.\n\nThank you for considering him.\n\nBest regards,\n{me}\nOn behalf of Adeel Ahmed Rahman" },
      { t: "Short note (job-board message or LinkedIn, under 300 characters)", wa: true,
        b: "Hello {contact|there}! I'm Adeel Rahman, a Canadian native English speaker (BA English, Waterloo; MBA, Carleton) who specialises in teaching Japanese learners. I'd love to apply for {role|your English teacher role}. My CV: {cv_teacher}" }
    ],
    film: [
      { t: "Message to a director, producer or casting team (English)", wa: true, mail: true, subj: "Actor for {role|your next project}: Adeel Ahmed Rahman",
        b: "Assalam o Alaikum {contact|Sir/Madam},\n\nI'm reaching out on behalf of Adeel Ahmed Rahman, a Canadian-born actor based in Karachi and Lahore, for {role|your upcoming project}{atcompany}.\n\nAdeel is bilingual on camera in Urdu and English. He plays professionals, power roles and the overseas Pakistani for real, with no borrowed accent. He holds an MBA from Carleton University, and he is punctual, prepared and off-book.\n\nActor CV: {cv_actor}\nProfile: https://crabbyai.github.io/mus/actor/\n\nHe'd be glad to audition or send a self-tape. You can reach him on WhatsApp at +1 613 408 3945.\n\nThank you!\n{me}" },
      { t: "Same message in Urdu", wa: true, lang: "ur",
        b: "السلام علیکم {contact|صاحب}،\n\nمیں عدیل احمد رحمان کی طرف سے رابطہ کر رہا/رہی ہوں۔ عدیل کینیڈا میں پیدا ہونے والے اداکار ہیں جو کراچی اور لاہور میں کام کرتے ہیں۔ وہ کیمرے پر اردو اور انگریزی دونوں روانی سے بولتے ہیں، اور پروفیشنل، بااثر کرداروں اور بیرونِ ملک پاکستانی کا کردار حقیقی انداز میں نبھاتے ہیں۔\n\n{role|آپ کے نئے پراجیکٹ} کے لیے وہ آڈیشن دینے یا سیلف ٹیپ بھیجنے کو تیار ہیں۔\n\nسی وی: {cv_actor}\nپروفائل: https://crabbyai.github.io/mus/actor/\nواٹس ایپ: ‎+1 613 408 3945\n\nشکریہ،\n{me}" },
      { t: "Comment on a casting call", wa: false,
        b: "Hi! Adeel Ahmed Rahman, a Canadian-born actor in Karachi and Lahore, bilingual in Urdu and English, would love to be considered. CV: {cv_actor}. WhatsApp: +1 613 408 3945" }
    ],
    mango: [
      { t: "Message to a mango farmer (Urdu)", wa: true, lang: "ur",
        b: "السلام علیکم {contact|بھائی جان}،\n\nمیرا نام {me} ہے، اور میں عدیل احمد رحمان کی طرف سے بات کر رہا/رہی ہوں۔ عدیل ملتانی مینگوز چلاتے ہیں اور ملتان کے چونسہ، انور رٹول، سندھڑی اور لنگڑا آم کینیڈا، امریکہ، برطانیہ، آسٹریلیا اور دبئی کے گاہکوں تک پہنچاتے ہیں۔\n\nوہ ملتان کے آم کے کاشتکاروں اور باغ مالکان کے ساتھ لمبے عرصے کی شراکت چاہتے ہیں۔ کیا آپ اس سیزن کے بارے میں بات کرنا چاہیں گے؟\n\nتفصیل: https://crabbyai.github.io/mus/mangoes/\nعدیل کا واٹس ایپ: ‎+1 613 408 3945\n\nشکریہ،\n{me}" },
      { t: "Message to a mango farmer (English / WhatsApp)", wa: true,
        b: "Assalam o Alaikum {contact|bhai}! I'm {me}, contacting you for Adeel Ahmed Rahman. Adeel runs Multani Mangoes and sells Chaunsa, Anwar Ratol, Sindhri and Langra from Multan to customers in Canada, the USA, the UK, Australia and Dubai.\n\nHe's looking for Multani mango farmers and orchard owners for a long-term partnership. Could we talk about this season?\n\nAbout Adeel: {cv_business}\nMangoes: https://crabbyai.github.io/mus/mangoes/\nAdeel's WhatsApp: +1 613 408 3945" },
      { t: "Questions to ask (then send it as a lead below)", wa: false,
        b: "1. Your name and WhatsApp number\n2. Where is the orchard? (village / tehsil)\n3. How many acres?\n4. Which varieties? (Chaunsa, Anwar Ratol, Sindhri, Langra, other)\n5. Roughly how much fruit each season?\n6. Do you sell to exporters or the mandi now?\n7. Best time for Adeel to call?" }
    ],
    mind: [
      { t: "Friendly intro (only where the group allows it)", wa: true,
        b: "Hi {contact|there}! I saw your post about manifestation and synchronicities, and it reminded me of Adeel Ahmed Rahman. He's a consciousness coach who helps people get clear on what they truly want and go after it with focus, certainty and prayer (dhikr and dua). It's open to everyone.\n\nIf you're curious, his page is here: https://crabbyai.github.io/mus/\nYou can also message him directly on WhatsApp: +1 613 408 3945" },
      { t: "Short comment reply", wa: false,
        b: "This really resonates 🤍 If you ever want help going deeper with manifestation, Adeel Ahmed Rahman coaches people 1:1: https://crabbyai.github.io/mus/" }
    ],
    mkt: [
      { t: "Post about Adeel (all pages)", wa: true,
        b: "Meet Adeel Ahmed Rahman 🇨🇦🇵🇰\n\n• Native English teacher for Japanese learners: crabbyai.github.io/mus/teacher/\n• Actor in Karachi & Lahore: crabbyai.github.io/mus/actor/\n• Multani mangoes shipped to Canada, the USA, the UK, Australia & Dubai: crabbyai.github.io/mus/mangoes/\n• Real estate in Islamabad & Lahore: crabbyai.github.io/mus/realtor/\n• Manifestation & dua coaching: crabbyai.github.io/mus/\n\nMessage him on WhatsApp: +1 613 408 3945" },
      { t: "Mango post", wa: true,
        b: "🥭 Real Multani mangoes, delivered abroad.\nChaunsa, Anwar Ratol, Sindhri & Langra, hand-picked in Multan and shipped to Canada, the USA, the UK, Australia & Dubai.\n\nOrder: https://crabbyai.github.io/mus/mangoes/" },
      { t: "English lessons post", wa: true,
        b: "Learning English? 🇯🇵 Adeel Rahman is a Canadian native English teacher (BA English, University of Waterloo) who specialises in Japanese learners: Eiken, TOEIC, conversation and pronunciation. Free trial lesson: https://crabbyai.github.io/mus/teacher/" }
    ],
    gsd: [
      { t: "Message to a stud owner or kennel", wa: true,
        b: "Assalam o Alaikum / Hello {contact|there}!\n\nI'm contacting you for Adeel Ahmed Rahman. He's looking for a German Shepherd stud for his 8-year-old black purebred female, who has papers. Is your male available for stud?\n\nWhat he asks for: registration papers, hip and elbow results, a calm, confident temperament and a recent vet check.\n\nDetails, and a form to send photos and papers: https://crabbyai.github.io/mus/german-shepherd/\nWhatsApp: +1 613 408 3945\n\n{me}" }
    ]
  };

  var mission = S.get("kit_mission", "japan");
  var VARS = ["company", "role", "contact", "link"];
  var vars = S.get("kit_vars", {}) || {};
  VARS.forEach(function (k) { var el = $("#v-" + k); el.value = vars[k] || ""; el.addEventListener("input", function () { vars[k] = el.value; S.set("kit_vars", vars); renderTpls(); }); });

  function fill(s) {
    var v = { company: (vars.company || "").trim(), role: (vars.role || "").trim(), contact: (vars.contact || "").trim(), link: (vars.link || "").trim(), me: sign() };
    for (var k in U) v[k] = U[k];
    v.linkline = v.link ? " (Job link: " + v.link + ")" : "";
    v.atcompany = v.company ? " at " + v.company : "";
    return s.replace(/\{(\w+)(?:\|([^}]*))?\}/g, function (m, key, dflt) { var x = v[key]; return x ? x : (dflt != null ? dflt : ""); });
  }
  function tplHTML(o, i) {
    var body = fill(o.b), subj = o.subj ? fill(o.subj) : "";
    var btns = '<button type="button" class="btn btn--gold btn--sm" data-tcopy="' + i + '">Copy</button>';
    if (o.wa) btns += '<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(body) + '">WhatsApp</a>';
    if (o.mail) btns += '<a class="btn btn--ghost btn--sm" href="mailto:?subject=' + encodeURIComponent(subj) + "&body=" + encodeURIComponent(body) + '">Email</a>';
    return '<div class="tpl"><div class="tpl__h"><b>' + P.esc(o.t) + "</b>" + btns + "</div>" +
      (subj ? '<pre class="subj"><b>Subject:</b> ' + P.esc(subj) + "</pre>" : "") +
      "<pre" + (o.lang ? ' lang="' + o.lang + '" dir="rtl"' : "") + ">" + P.esc(body) + "</pre></div>";
  }
  function renderTpls() {
    $$("#mtabs [data-m]").forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.m === mission)); });
    $("#tpls").innerHTML = (T[mission] || []).map(tplHTML).join("");
  }
  $("#mtabs").addEventListener("click", function (e) { var b = e.target.closest("[data-m]"); if (!b) return; mission = b.dataset.m; S.set("kit_mission", mission); renderTpls(); P.ga("kit_mission", { mission: mission }); });
  $("#tpls").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tcopy]"); if (!b) return;
    var o = T[mission][+b.dataset.tcopy];
    P.copy((o.subj ? "Subject: " + fill(o.subj) + "\n\n" : "") + fill(o.b), b, "Message copied ✓");
    P.ga("kit_copy", { mission: mission, tpl: +b.dataset.tcopy });
  });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-copy]"); if (b) P.copy(b.dataset.copy, b, "Link copied ✓"); });

  /* ---------------- tracker ---------------- */
  var log = S.get("kit_log", []) || [];
  var STATUSES = ["Applied", "Replied", "Interview", "Offer", "Rejected"];
  function today() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function saveLog() { S.set("kit_log", log); renderLog(); }
  function renderLog() {
    var tb = $("#log tbody");
    tb.innerHTML = log.map(function (r, i) {
      return "<tr><td>" + P.esc(r.d.slice(5)) + "</td><td>" + (r.link ? '<a href="' + P.esc(r.link) + '" target="_blank" rel="noopener">' + P.esc(r.co) + "</a>" : P.esc(r.co)) + "</td><td>" + P.esc(r.role || "") + "</td><td><select data-st=\"" + i + "\" aria-label=\"Status\">" +
        STATUSES.map(function (s) { return "<option" + (s === r.st ? " selected" : "") + ">" + s + "</option>"; }).join("") + '</select></td><td><button type="button" class="x" data-rm="' + i + '" aria-label="Remove">×</button></td></tr>';
    }).join("");
    $("#lempty").hidden = log.length > 0;
    var t = today(), wk = Date.now() - 7 * 864e5, nT = 0, nW = 0, nR = 0;
    log.forEach(function (r) { if (r.d === t) nT++; if (new Date(r.d).getTime() >= wk) nW++; if (r.st !== "Applied" && r.st !== "Rejected") nR++; });
    $("#lstats").innerHTML = log.length ? "<span>Today <b>" + nT + "</b></span><span>Last 7 days <b>" + nW + "</b></span><span>All time <b>" + log.length + "</b></span><span>Replies &amp; interviews <b>" + nR + "</b></span>" : "";
  }
  $("#addrow").addEventListener("submit", function (e) {
    e.preventDefault();
    var co = $("#r-co").value.trim(); if (!co) return;
    var link = $("#r-link").value.trim(); if (link && !/^https?:\/\//i.test(link)) link = "https://" + link;
    log.unshift({ d: today(), co: co, role: $("#r-role").value.trim(), link: link, st: "Applied" });
    if (log.length > 2000) log.length = 2000;
    $("#r-co").value = ""; $("#r-link").value = ""; $("#r-co").focus();
    saveLog(); P.toast("Logged ✓");
  });
  $("#log").addEventListener("change", function (e) { var s = e.target.closest("[data-st]"); if (s) { log[+s.dataset.st].st = s.value; saveLog(); } });
  $("#log").addEventListener("click", function (e) { var b = e.target.closest("[data-rm]"); if (b) { log.splice(+b.dataset.rm, 1); saveLog(); } });
  $("#lclear").addEventListener("click", function () { if (log.length && confirm("Delete every application in your tracker? This can't be undone.")) { log = []; saveLog(); } });
  $("#lcsv").addEventListener("click", function () {
    var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var csv = "Date,Company,Job,Link,Status\n" + log.map(function (r) { return [r.d, r.co, r.role, r.link, r.st].map(q).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv" })); a.download = "applications-" + today() + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  });
  $("#fromlog").addEventListener("click", function () {
    var t = today(), rows = log.filter(function (r) { return r.d === t; });
    if (!rows.length) { P.toast("Nothing logged today yet"); return; }
    $("#d-apps").value = rows.map(function (r) { return [r.co, r.role, r.link].filter(Boolean).join(" · "); }).join("\n").slice(0, 1800);
    $("#d-count").value = rows.length; P.toast(rows.length + " added ✓");
  });

  /* ---------------- daily report ---------------- */
  $("#d-date").value = today();
  var hist = S.get("kit_reports", []) || [];
  function reportText() {
    var g = function (id) { return $(id).value.trim(); };
    var L = ["📋 Daily report · " + g("#d-date"), "Name: " + g("#d-name") + (g("#d-id") ? " (" + g("#d-id") + ")" : ""), "Hours: " + g("#d-hours"), "Applications sent: " + g("#d-count")];
    if (g("#d-apps")) L.push("", "Applications:", g("#d-apps"));
    if (g("#d-replies")) L.push("", "Replies / interviews / leads:", g("#d-replies"));
    if (g("#d-mkt")) L.push("", "Marketing:", g("#d-mkt"));
    L.push("", "People invited: " + (g("#d-rec") || "0"), "Day: " + g("#d-mood"));
    if (g("#d-notes")) L.push("", "Questions / problems: " + g("#d-notes"));
    return L.join("\n");
  }
  function renderHist() {
    $("#hist").innerHTML = hist.length ? hist.map(function (h, i) {
      return "<li><span><b>" + P.esc(h.d) + "</b> · " + P.esc(h.n) + " applications</span><span class=\"row\"><button type=\"button\" class=\"btn btn--ghost btn--sm\" data-hcopy=\"" + i + "\">Copy</button><a class=\"btn btn--wa btn--sm\" target=\"_blank\" rel=\"noopener\" href=\"" + P.wa(h.text) + "\">Resend</a></span></li>";
    }).join("") : '<li class="note">No reports yet.</li>';
  }
  $("#hist").addEventListener("click", function (e) { var b = e.target.closest("[data-hcopy]"); if (b) P.copy(hist[+b.dataset.hcopy].text, b, "Report copied ✓"); });
  $("#rf").addEventListener("submit", function (e) {
    e.preventDefault();
    var text = reportText(), link = P.wa(text);
    me.wa = $("#d-wa").value.trim(); if (!me.name) me.name = $("#d-name").value.trim(); S.set("kit_me", me);
    hist.unshift({ d: $("#d-date").value, n: $("#d-count").value || "0", text: text }); if (hist.length > 30) hist.length = 30; S.set("kit_reports", hist);
    renderHist();
    $("#rwa").href = link; $("#rok").hidden = false;
    P.ga("kit_report", { count: +$("#d-count").value || 0 });
    window.open(link, "_blank", "noopener");
    ["#d-apps", "#d-replies", "#d-mkt", "#d-notes"].forEach(function (s) { $(s).value = ""; }); $("#d-count").value = ""; $("#d-rec").value = "0";
  });

  /* ---------------- leads ---------------- */
  $("#lf").addEventListener("submit", function (e) {
    e.preventDefault();
    var l = $("#ld-link"); if (l.value && !/^https?:\/\//i.test(l.value)) l.value = "https://" + l.value;
    $("#lok").hidden = false; P.toast("Lead sent ✓"); P.ga("kit_lead", { type: $("#ld-type").value });
    setTimeout(function () { e.target.reset(); renderMe(); }, 50);
  });
  // Fix up bare links before validation runs, so "example.com" isn't rejected.
  $("#ld-link").addEventListener("blur", function () { if (this.value && !/^https?:\/\//i.test(this.value)) this.value = "https://" + this.value; });

  /* ---------------- recruiting links ---------------- */
  function slug(s) { return String(s || "").toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30); }
  function trackUrl(src, lang) {
    var q = ["src=" + src];
    if (lang) q.push("lang=" + lang);
    var r = slug($("#l-ref").value); if (r) q.push("ref=" + r);
    return SITE + "/jobs/?" + q.join("&");
  }
  var ADS = [
    { t: "LinkedIn post", src: "linkedin",
      b: "We're hiring: remote Job Application & Marketing Assistant (salaried, work from home) 💼\n\nI'm looking for organised, honest people to:\n• apply to English-teaching jobs in Japan for me\n• find Multani mango farmers to partner with\n• pitch me to film and drama directors in Karachi\n• reach people interested in manifestation\n• market my websites\n\n✅ Fixed monthly salary · 100% remote · flexible hours\n✅ Open to Pakistan, India and everywhere else\n✅ CV, templates and training provided\n\nSign up in 2 minutes: {link}\n\n#remotejobs #workfromhome #hiring #pakistanjobs #indiajobs #virtualassistant" },
    { t: "LinkedIn connection note (under 300 characters)", src: "linkedin",
      b: "Hi! I'm hiring a salaried, remote Job Application & Marketing Assistant (work from home, flexible hours). Your profile looks like a great fit. Details and a 2-minute sign-up: {link}" },
    { t: "Facebook group post", src: "facebook",
      b: "💼 Work from home, paid monthly\n\nI need a Job Application & Marketing Assistant: apply to jobs for me, do polite outreach and share my pages. Part-time or full-time, from your phone or laptop. Pakistan, India and worldwide.\n\nNo fees, ever. Sign up here: {link}" },
    { t: "WhatsApp / Facebook post in Urdu", src: "whatsapp", lang: "ur", rtl: true,
      b: "📢 گھر بیٹھے ماہانہ تنخواہ والی نوکری!\n\nریموٹ جاب ایپلیکیشن اور مارکیٹنگ اسسٹنٹ چاہیے:\n• میری طرف سے جاپان میں انگریزی ٹیچنگ کی نوکریوں پر اپلائی کرنا\n• ملتان کے آم کے کاشتکار ڈھونڈنا\n• کراچی کے ڈائریکٹرز سے رابطہ\n• میری ویب سائٹس کی مارکیٹنگ\n\n✅ مقررہ ماہانہ تنخواہ ✅ مکمل گھر سے ✅ لچکدار اوقات\nکوئی فیس نہیں۔\n\n2 منٹ میں سائن اپ کریں: {link}" },
    { t: "WhatsApp post in Hindi", src: "whatsapp", lang: "hi",
      b: "📢 घर बैठे महीने की सैलरी वाली नौकरी!\n\nरिमोट जॉब एप्लिकेशन और मार्केटिंग असिस्टेंट चाहिए:\n• मेरी तरफ़ से जापान में इंग्लिश टीचिंग जॉब्स पर अप्लाई करना\n• मुल्तान के आम किसानों को ढूँढना\n• कराची के डायरेक्टर्स से संपर्क\n• मेरी वेबसाइट्स की मार्केटिंग\n\n✅ तय मासिक सैलरी ✅ पूरी तरह घर से ✅ फ्लेक्सिबल समय\nकोई फ़ीस नहीं।\n\n2 मिनट में साइन अप करें: {link}" },
    { t: "WhatsApp Status / Telegram (short)", src: "whatsapp",
      b: "Work from home job, paid monthly 💼 Apply to jobs and market websites for me. Pakistan, India and worldwide. No fees. Sign up: {link}" },
    { t: "Instagram / TikTok caption", src: "instagram",
      b: "Need a remote job? 💼 I'm hiring salaried assistants to apply to jobs for me and market my pages. Work from your phone, flexible hours, paid monthly. Link to sign up 👉 {link}\n#workfromhome #remotejob #onlinejobs #pakistan #india" },
    { t: "Rozee.pk / Indeed job ad", src: "rozee",
      b: "Job title: Remote Job Application & Marketing Assistant (Work From Home)\n\nAbout the role:\nApply to English-teaching jobs in Japan on my behalf using my real CV, contact Multani mango farmers and Karachi film directors, and market my websites on social media. You'll get my CV, message templates and target lists, and send a short report every day.\n\nRequirements:\n• Good written English (Urdu, Punjabi or Saraiki a plus)\n• Smartphone or laptop with reliable internet\n• WhatsApp, and honest daily reporting\n\nWe offer:\n• Fixed monthly salary, agreed before you start\n• 100% remote, part-time or full-time\n• Long-term work and real experience in outreach and marketing\n\nApply: {link}" },
    { t: "Upwork job post (hire and pay on Upwork)", src: "upwork", nolink: true,
      b: "Title: Remote Job Application & Outreach Assistant (long-term)\n\nI need a reliable assistant to:\n1. Apply to English-teaching jobs in Japan for me (GaijinPot, Ohayo Sensei, Indeed Japan and others), using my real CV and cover letter\n2. Contact film and drama directors and casting teams in Karachi with my actor profile\n3. Find Multani mango farmers for my export business (Urdu, Punjabi or Saraiki a plus)\n4. Post about my websites on social media\n\nYou'll log every application and send a short daily report. Long-term, with a fixed monthly budget.\n\nTo apply, tell me in one line which mission you'd be best at, and why." },
    { t: "Message to a Fiverr seller (keep it on Fiverr)", src: "fiverr", nolink: true,
      b: "Hi! I'm looking for a long-term assistant to apply to English-teaching jobs in Japan for me, plus some polite outreach and social media posting. It's ongoing work every week. Could you send me a custom offer for about [hours] hours a day? Thank you!" }
  ];
  function adsHTML() {
    return ADS.map(function (a, i) {
      var url = trackUrl(a.src, a.lang), body = a.b.replace("{link}", url);
      var share = a.src === "linkedin" ? '<a class="btn btn--li btn--sm" target="_blank" rel="noopener" href="https://www.linkedin.com/feed/?shareActive=true&text=' + encodeURIComponent(body) + '">Open LinkedIn</a>' :
        a.src === "whatsapp" ? '<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent(body) + '">WhatsApp</a>' :
        a.src === "facebook" ? '<a class="btn btn--fb btn--sm" target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '">Facebook</a>' :
        a.src === "upwork" ? '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.upwork.com/hire/">Open Upwork</a>' :
        a.src === "fiverr" ? '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.fiverr.com/search/gigs?query=job%20application%20assistant">Open Fiverr</a>' :
        a.src === "rozee" ? '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.rozee.pk/">Open Rozee.pk</a>' : "";
      return '<div class="tpl"><div class="tpl__h"><b>' + P.esc(a.t) + '</b><button type="button" class="btn btn--gold btn--sm" data-acopy="' + i + '">Copy</button>' + share + "</div>" +
        (a.nolink ? '<p class="note" style="margin:0;padding:10px 16px 0">Fiverr and Upwork don\'t allow moving people off their site before you hire, so keep the chat and payment there.</p>' : "") +
        "<pre" + (a.rtl ? ' lang="ur" dir="rtl"' : a.lang ? ' lang="' + a.lang + '"' : "") + ">" + P.esc(body) + "</pre></div>";
    }).join("");
  }
  function buildLink() {
    var u = trackUrl($("#l-src").value, $("#l-lang").value);
    $("#l-url").value = u;
    var msg = "Work from home, paid monthly 💼 Sign up here: " + u;
    $("#l-wa").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    $("#l-li").href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(u);
    $("#l-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(u);
    P.qrInto($("#l-qr"), u);
    $("#ads").innerHTML = adsHTML();
  }
  ["#l-src", "#l-lang"].forEach(function (s) { $(s).addEventListener("change", buildLink); });
  $("#l-ref").addEventListener("input", buildLink);
  $("#l-copy").addEventListener("click", function () { P.copy($("#l-url").value, this, "Link copied ✓"); P.ga("kit_link", { src: $("#l-src").value }); });
  $("#l-url").addEventListener("focus", function () { this.select(); });
  $("#l-qrdl").addEventListener("click", function () { P.qrPng($("#l-url").value, "WE'RE HIRING · Remote · Salaried", "hiring-qr.png"); });
  $("#ads").addEventListener("click", function (e) {
    var b = e.target.closest("[data-acopy]"); if (!b) return;
    var a = ADS[+b.dataset.acopy]; P.copy(a.b.replace("{link}", trackUrl(a.src, a.lang)), b, "Ad copied ✓"); P.ga("kit_ad", { src: a.src });
  });

  renderMe(); renderTpls(); renderLog(); renderHist(); buildLink();
})();
