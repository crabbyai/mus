/* ============================================================
   UMRAH — page tools
   Hijri date · 622 clock · the road map · Umrah steps with
   duas · Tawaf/Sa'i counter · places · gift watch · planner ·
   packing list · Plan-my-Umrah form (inbox + WhatsApp).
   Everything a visitor ticks is kept on their own phone.
   ============================================================ */
(function () {
  "use strict";
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "16134083945";
  function $(id) { return document.getElementById(id); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function wa(text) { if (window.LeadRelay) window.LeadRelay.send(text); else window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text), "_blank", "noopener"); }
  function copy(text, btn) {
    var label = btn && btn.textContent;
    function ok() { if (btn) { btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = label; }, 1800); } else toast("Copied"); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, function () { fallback(); ok(); }); else { fallback(); ok(); }
    function fallback() { var t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) { /* ignore */ } document.body.removeChild(t); }
  }
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "utoast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.toggle("is-on", false); }, 2200);
  }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ } }

  /* ---------- Hijri date: years since 622 ---------- */
  (function () {
    var el = $("hijriLine"); if (!el) return;
    try {
      var f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" });
      var parts = f.formatToParts(new Date()), y = "", txt = f.format(new Date());
      parts.forEach(function (p) { if (p.type === "year") y = p.value; });
      txt = txt.replace(/\s*AH$/, "");
      if (y) el.textContent = "Today is " + txt + " AH · the year " + parseInt(y, 10) + " of the Hijra, counted from 622";
    } catch (e) { /* keep the default line */ }
  })();

  /* ---------- the 622 clock ---------- */
  (function () {
    var box = $("clock622"), t = $("clock622t"); if (!box) return;
    var h = box.querySelector(".clock622__h"), m = box.querySelector(".clock622__m");
    // the face always rests at 6:22
    h.style.transform = "rotate(" + (6 * 30 + 22 * 0.5) + "deg)";
    m.style.transform = "rotate(" + 22 * 6 + "deg)";
    function tick() {
      var now = new Date(), hr = now.getHours(), mi = now.getMinutes();
      if ((hr === 6 || hr === 18) && mi === 22) { box.classList.add("is-now"); t.textContent = "It's 6:22 right now. Make your dua."; return; }
      box.classList.toggle("is-now", false);
      var next = new Date(now); next.setSeconds(0, 0);
      var cands = [6, 18].map(function (H) { var d = new Date(now); d.setHours(H, 22, 0, 0); if (d <= now) d.setDate(d.getDate() + 1); return d; });
      next = cands[0] < cands[1] ? cands[0] : cands[1];
      var diff = Math.round((next - now) / 60000), hh = Math.floor(diff / 60), mm = diff % 60;
      t.textContent = "The next 6:22 on your clock is in " + (hh ? hh + " h " : "") + mm + " min";
    }
    tick(); setInterval(tick, 20000);
  })();

  /* ---------- reveal on scroll + section highlight ---------- */
  (function () {
    var els = $$(".sec__head, .pk__city, .pkc, .pk__box, .pk__how li, .ccard, .calling__story, .hijra__steps li, .step, .place, .guide__grid article, .pack, .road__grid, .gifts__in, .planner__grid, .faq details");
    if (!("IntersectionObserver" in window) || REDUCED) return;
    els.forEach(function (e) { e.classList.add("reveal"); });
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (e) { io.observe(e); });
    var links = $$(".unav__links a[href^='#']");
    var secs = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { var i = secs.indexOf(e.target); links.forEach(function (a, j) { a.classList.toggle("is-here", j === i); }); var a = links[i]; if (a && a.scrollIntoView && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - 40, behavior: "smooth" }); } });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { if (s) so.observe(s); });
  })();

  /* =========================================================
     THE ROAD
     ========================================================= */
  var STOPS = [
    { id: "makkah", m: "hijra", x: 330, y: 600, big: 1, side: "r", name: "Makkah", sub: "622 · leaving home", when: "Rabi' al-Awwal, 622 CE",
      text: "The Prophet ﷺ left at night, with Abu Bakr (may Allah be pleased with him), while those who had plotted against him waited at his door. Looking back at the city, he said: \"You are the most beloved land of Allah to me. Had your people not driven me out, I would never have left.\"", src: "Tirmidhi", facts: ["Left at night", "With Abu Bakr", "Ali stayed behind in his bed"] },
    { id: "thawr", m: "hijra", x: 338, y: 652, side: "r", name: "Cave Thawr", sub: "3 nights in hiding", when: "South of Makkah",
      text: "They hid for three nights in a cave on Mount Thawr while the Quraysh searched for them. Asma bint Abi Bakr brought them food, tied with her own waistband torn in two. When the trackers stood at the mouth of the cave, the Prophet ﷺ comforted Abu Bakr:", ar: "لَا تَحْزَنْ إِنَّ اللَّهَ مَعَنَا", tr: "\"Do not grieve; indeed, Allah is with us.\" Qur'an 9:40", facts: ["3 nights", "Asma, Dhat an-Nitaqayn", "Qur'an 9:40"] },
    { id: "coast", m: "hijra", x: 205, y: 600, side: "r", name: "The coast road", sub: "an unexpected route", when: "Heading west, then north",
      text: "Their guide led them toward the Red Sea and up a little-used coastal route, away from the usual caravan road. Suraqah ibn Malik rode after them for the reward on their heads; three times his horse's legs sank into the sand, until he asked for safety and turned back.", src: "Bukhari", facts: ["Hired guide", "Suraqah's chase", "Over a week of travel"] },
    { id: "qudayd", m: "hijra", x: 205, y: 420, side: "r", name: "Qudayd", sub: "Umm Ma'bad's tent", when: "On the road north",
      text: "The books of Sirah tell of Umm Ma'bad, who had nothing to offer travellers but a thin goat with no milk. The Prophet ﷺ stroked its udder, said Bismillah, and it gave enough milk for everyone. Her description of him is one of the most beautiful we have.", facts: ["Sirah", "Hospitality", "Barakah"] },
    { id: "quba", m: "hijra", x: 395, y: 160, side: "l", name: "Quba", sub: "the first mosque", when: "Arrived on a Monday",
      text: "On the edge of Madinah he stopped at Quba, stayed with the people of Banu 'Amr ibn 'Awf, and laid the foundation of the first mosque in Islam.", facts: ["First mosque", "Edge of Madinah"] },
    { id: "madinah", m: "hijra", x: 400, y: 125, big: 1, side: "r", name: "Madinah", sub: "a new beginning", when: "1 AH",
      text: "The people of Madinah had gone out every morning to wait for him. He let his camel walk free, and where she knelt he built his mosque, working with his own hands beside the Companions. He paired every Muhajir with a brother from the Ansar. A community, a home and a new life began, and the calendar counts every year from it.", facts: ["Masjid an-Nabawi founded", "Muhajirun & Ansar", "Year 1 of the Hijri calendar"] },

    { id: "t-makkah", m: "today", x: 330, y: 600, big: 1, side: "r", name: "Makkah", sub: "Haramain station", when: "Start or finish here",
      text: "Most pilgrims land in Jeddah, perform Umrah in Makkah first and then travel to Madinah. The Haramain station in Makkah is a short ride from the Haram.", facts: ["Umrah here", "Haram nearby"] },
    { id: "t-jeddah", m: "today", x: 195, y: 560, side: "r", name: "Jeddah", sub: "airport & station", when: "Gateway by air",
      text: "King Abdulaziz International Airport has its own Haramain train station. If you fly in for Umrah, you'll usually cross the miqat in the air before landing, so put on ihram before or during the flight.", facts: ["Ihram before landing", "Airport station"] },
    { id: "t-kaec", m: "today", x: 185, y: 365, side: "r", name: "KAEC", sub: "Rabigh", when: "On the line",
      text: "King Abdullah Economic City, near Rabigh on the Red Sea coast, is a stop on the high-speed line, close to the old coastal road of the caravans.", facts: ["Train stop", "Red Sea coast"] },
    { id: "t-badr", m: "today", x: 262, y: 228, side: "r", name: "Badr", sub: "optional detour by road", when: "2 AH",
      text: "By road you can stop at Badr, where 313 believers met an army three times their size in Ramadan, 2 AH: \"Allah had already given you victory at Badr while you were few.\" (Qur'an 3:123)", facts: ["By road only", "17 Ramadan 2 AH"] },
    { id: "t-miqat", m: "today", x: 420, y: 175, side: "r", name: "Dhul Hulayfah", sub: "miqat · Abyar Ali", when: "Leaving Madinah for Umrah",
      text: "If you travel from Madinah to Makkah for Umrah, this is your miqat, set by the Prophet ﷺ for the people of Madinah. Put on ihram here, or in your hotel, and make your intention before the train or bus passes it.", src: "Bukhari", facts: ["Miqat of Madinah", "Ihram & intention"] },
    { id: "t-madinah", m: "today", x: 400, y: 125, big: 1, side: "l", name: "Madinah", sub: "~450 km · ~2½ h by train", when: "The city of the Prophet ﷺ",
      text: "The Haramain High-Speed Railway, opened in 2018, links Makkah, Jeddah and Madinah in around two and a half hours. By road it's roughly 450 km, about four and a half to five hours by car or bus.", facts: ["Train ~2½ h", "Road ~4½–5 h", "~450 km"] }
  ];
  (function () {
    var sec = $("road"), g = $("mapStops"), list = $("roadList"), card = $("roadCard"); if (!sec || !g) return;
    var mode = "hijra", NS = "http://www.w3.org/2000/svg";
    STOPS.forEach(function (s) {
      var el = document.createElementNS(NS, "g");
      el.setAttribute("class", "stop" + (s.big ? " stop--big" : ""));
      el.setAttribute("tabindex", "0"); el.setAttribute("role", "button"); el.setAttribute("aria-label", s.name + ", " + s.sub);
      el.setAttribute("data-id", s.id);
      var dx = s.side === "l" ? -14 : 14, anchor = s.side === "l" ? "end" : "start";
      el.innerHTML = '<circle class="stop__halo" cx="' + s.x + '" cy="' + s.y + '" r="26"/><circle class="stop__dot" cx="' + s.x + '" cy="' + s.y + '" r="' + (s.big ? 8 : 6) + '"/>' +
        '<text x="' + (s.x + dx) + '" y="' + (s.y - 2) + '" text-anchor="' + anchor + '">' + esc(s.name) + '</text><text class="stop__sub" x="' + (s.x + dx) + '" y="' + (s.y + 12) + '" text-anchor="' + anchor + '">' + esc(s.sub) + "</text>";
      el.addEventListener("click", function () { pick(s.id); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(s.id); } });
      g.appendChild(el); s.el = el;
    });
    function show(s) {
      card.innerHTML = '<span class="rc__when">' + esc(s.when) + "</span><h3>" + esc(s.name) + "</h3><p>" + esc(s.text) + (s.src ? " <em>(" + esc(s.src) + ")</em>" : "") + "</p>" +
        (s.ar ? '<p lang="ar" dir="rtl">' + s.ar + '</p><p class="rc__tr">' + esc(s.tr) + "</p>" : "") +
        (s.facts ? '<div class="rc__facts">' + s.facts.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + "</div>" : "");
      card.style.animation = "none"; void card.offsetWidth; card.style.animation = "";
    }
    function pick(id) {
      var s = STOPS.filter(function (x) { return x.id === id; })[0]; if (!s) return;
      STOPS.forEach(function (x) { x.el.classList.toggle("is-on", x === s); });
      $$("button", list).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-id") === id); b.setAttribute("aria-pressed", b.getAttribute("data-id") === id ? "true" : "false"); });
      show(s);
    }
    function setMode(m) {
      mode = m; sec.setAttribute("data-mode", m);
      $$("[data-mode]", sec).forEach(function (b) { if (b.tagName === "BUTTON") { b.classList.toggle("is-on", b.getAttribute("data-mode") === m); b.setAttribute("aria-pressed", b.getAttribute("data-mode") === m ? "true" : "false"); } });
      STOPS.forEach(function (s) { s.el.classList.toggle("is-off", s.m !== m); s.el.setAttribute("tabindex", s.m === m ? "0" : "-1"); });
      list.innerHTML = STOPS.filter(function (s) { return s.m === m; }).map(function (s) { return '<li><button type="button" data-id="' + s.id + '" aria-pressed="false">' + esc(s.name) + "</button></li>"; }).join("");
      // replay the line drawing
      $$(".map__hpath, .map__rail", sec).forEach(function (p) { p.style.animation = "none"; void p.getBoundingClientRect(); p.style.animation = ""; });
      pick(m === "hijra" ? "makkah" : "t-madinah");
    }
    list.addEventListener("click", function (e) { var b = e.target.closest("button[data-id]"); if (b) pick(b.getAttribute("data-id")); });
    $$(".road__mode button", sec).forEach(function (b) { b.addEventListener("click", function () { setMode(b.getAttribute("data-mode")); }); });
    sec.setAttribute("data-mode", "none");
    // start drawing when the map scrolls into view
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { setMode(mode); o.disconnect(); } }, { threshold: 0.25 }).observe(sec.querySelector(".road__map"));
    else setMode(mode);
    // fill the list straight away so it's usable before the map is seen
    list.innerHTML = STOPS.filter(function (s) { return s.m === mode; }).map(function (s) { return '<li><button type="button" data-id="' + s.id + '" aria-pressed="false">' + esc(s.name) + "</button></li>"; }).join("");
    STOPS.forEach(function (s) { s.el.classList.toggle("is-off", s.m !== mode); });
    show(STOPS[0]);
  })();

  /* =========================================================
     UMRAH STEP BY STEP
     ========================================================= */
  var STEPS = [
    { t: "Ihram at the miqat", w: "Before the miqat · at home, on the plane or at Dhul Hulayfah",
      p: "Ihram is the sacred state you enter for Umrah. Shower, then men put on the two white sheets and women wear loose, modest clothes. Make your intention for Umrah before you cross the miqat.",
      li: ["Intention: <em>Labbayka Allāhumma ʿumrah</em> (Here I am, O Allah, for Umrah)", "From now: no perfume, no cutting hair or nails, no arguing; men don't cover the head", "Say the Talbiyah often, men aloud, women softly, until you begin Tawaf"],
      ar: "لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ، لَبَّيْكَ لَا شَرِيكَ لَكَ لَبَّيْكَ، إِنَّ الْحَمْدَ وَالنِّعْمَةَ لَكَ وَالْمُلْكَ، لَا شَرِيكَ لَكَ",
      tr: "Labbayk Allāhumma labbayk, labbayka lā sharīka laka labbayk, inna l-ḥamda wa n-niʿmata laka wa l-mulk, lā sharīka lak",
      en: "Here I am, O Allah, here I am. Here I am, You have no partner, here I am. All praise, all blessings and all sovereignty are Yours. You have no partner." },
    { t: "Tawaf: seven rounds", w: "Around the Kaaba · al-Masjid al-Haram",
      p: "Enter the Haram with your right foot. Begin at the corner of the Black Stone, raise your right hand toward it and say <em>Bismillāh, Allāhu akbar</em>. Walk seven rounds anticlockwise, with the Kaaba on your left. Make any dua you like, in any language.",
      li: ["Men: the right shoulder uncovered (idtiba') for this Tawaf, and a brisk walk (raml) in the first three rounds if there's room", "Use the counter below so you never lose a round", "Between the Yemeni corner and the Black Stone, say:"],
      ar: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ",
      tr: "Rabbanā ātinā fi d-dunyā ḥasanatan wa fi l-ākhirati ḥasanatan wa qinā ʿadhāba n-nār",
      en: "Our Lord, give us good in this world and good in the Hereafter, and protect us from the punishment of the Fire. (Qur'an 2:201)" },
    { t: "Two rak'ahs & Zamzam", w: "Behind Maqam Ibrahim · then the Zamzam coolers",
      p: "After the seventh round, cover your shoulder again and pray two short rak'ahs behind Maqam Ibrahim if you can, or anywhere in the Haram if it's crowded. Then drink Zamzam and make dua: the Prophet ﷺ said Zamzam is for whatever it is drunk for (Ibn Majah).",
      ar: "وَاتَّخِذُوا مِن مَّقَامِ إِبْرَاهِيمَ مُصَلًّى",
      tr: "Wattakhidhū min maqāmi Ibrāhīma muṣallā",
      en: "And take the standing place of Ibrahim as a place of prayer. (Qur'an 2:125)" },
    { t: "Sa'i: Safa to Marwah", w: "Seven laps · al-Mas'a",
      p: "Climb Safa, face the Kaaba, praise Allah and make dua. Walk to Marwah: that's lap one. Marwah back to Safa is lap two. You finish on Marwah after the seventh. Remember Hajar, running between these hills for her son Ismail, until Allah brought out Zamzam.",
      li: ["Men walk briskly between the green lights", "Wudu isn't required for Sa'i, but it's better", "Use the counter below in Sa'i mode"],
      ar: "إِنَّ الصَّفَا وَالْمَرْوَةَ مِن شَعَائِرِ اللَّهِ",
      tr: "Inna ṣ-ṣafā wa l-marwata min shaʿā'iri llāh",
      en: "Indeed, Safa and Marwah are among the symbols of Allah. (Qur'an 2:158)" },
    { t: "Halq or taqsir", w: "After Sa'i · then your Umrah is complete",
      p: "Men shave the head (halq, the better choice) or trim the hair all over (taqsir). Women trim a fingertip's length from the end of their hair. With that, your Umrah is complete, al-hamdu lillah, and the restrictions of ihram are lifted.",
      li: ["The Prophet ﷺ made dua three times for those who shave, and once for those who trim (Bukhari & Muslim)", "Now: Madinah, and the rest of your Hijra"] }
  ];
  (function () {
    var list = $("stepsList"); if (!list) return;
    var done = load("um_steps", []);
    list.innerHTML = STEPS.map(function (s, i) {
      return '<li class="step" id="step' + (i + 1) + '"><span class="step__n" aria-hidden="true">' + (i + 1) + "</span><div>" +
        '<p class="step__where">' + esc(s.w) + "</p><h3>" + esc(s.t) + "</h3><p>" + s.p + "</p>" +
        (s.li ? "<ul>" + s.li.map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" : "") +
        (s.ar ? '<div class="dua"><p lang="ar" dir="rtl">' + s.ar + '</p><p class="dua__tr">' + esc(s.tr) + '</p><p class="dua__en">' + esc(s.en) + '</p><div class="dua__acts"><button type="button" data-copy="' + i + '">Copy dua</button></div></div>' : "") +
        '<label class="step__tick"><input type="checkbox" data-step="' + i + '"' + (done.indexOf(i) > -1 ? " checked" : "") + "> Done, al-hamdu lillah</label></div></li>";
    }).join("");
    function sync() {
      done = $$("input[data-step]", list).filter(function (c) { return c.checked; }).map(function (c) { return +c.getAttribute("data-step"); });
      $$(".step", list).forEach(function (li, i) { li.classList.toggle("is-done", done.indexOf(i) > -1); });
      $("stepsBar").style.setProperty("--p", (done.length / STEPS.length * 100) + "%");
      $("stepsTxt").textContent = done.length === STEPS.length ? "Umrah complete. Taqabbal Allahu minna wa minkum" : done.length + " of " + STEPS.length + " done";
      save("um_steps", done);
    }
    list.addEventListener("change", function (e) { if (e.target.matches("input[data-step]")) { sync(); if (e.target.checked) vibrate(30); } });
    list.addEventListener("click", function (e) {
      var b = e.target.closest("[data-copy]"); if (!b) return;
      var s = STEPS[+b.getAttribute("data-copy")]; copy(s.ar + "\n" + s.tr + "\n" + s.en, b);
    });
    $("stepsReset").addEventListener("click", function () { $$("input[data-step]", list).forEach(function (c) { c.checked = false; }); sync(); });
    sync();
  })();

  /* =========================================================
     TAWAF & SA'I COUNTER
     ========================================================= */
  (function () {
    var sec = $("counter"), tap = $("cTap"); if (!sec || !tap) return;
    var st = load("um_count", { mode: "tawaf", n: 0 }), lock = null;
    var prog = $("cProg"), me = $("cMe"), ticks = $("cTicks"), NS = "http://www.w3.org/2000/svg";
    for (var i = 0; i < 7; i++) {
      var a = -Math.PI / 2 - i / 7 * Math.PI * 2, l = document.createElementNS(NS, "line");
      l.setAttribute("x1", 160 + Math.cos(a) * 126); l.setAttribute("y1", 160 + Math.sin(a) * 126);
      l.setAttribute("x2", 160 + Math.cos(a) * 154); l.setAttribute("y2", 160 + Math.sin(a) * 154);
      ticks.appendChild(l);
    }
    var TAWAF = ["Start at the Black Stone corner. Keep the Kaaba on your left.",
      "Round 1 done. Keep going; men walk briskly in the first three if there's room.",
      "Round 2 done. Make dua for the people who asked you to.",
      "Round 3 done. From now, walk at a normal pace.",
      "Round 4 done. More than halfway.",
      "Round 5 done. Two to go.",
      "Round 6 done. One last round.",
      "Tawaf complete. Pray two rak'ahs behind Maqam Ibrahim, then drink Zamzam. Next: Sa'i."];
    var SAI = ["Start on Safa. Face the Kaaba and make dua.",
      "Lap 1 done: you're on Marwah. Now walk back to Safa.",
      "Lap 2 done: back on Safa. Walk to Marwah.",
      "Lap 3 done: on Marwah. Walk to Safa.",
      "Lap 4 done: on Safa. Walk to Marwah.",
      "Lap 5 done: on Marwah. Walk to Safa.",
      "Lap 6 done: on Safa. The last lap ends on Marwah.",
      "Sa'i complete on Marwah. Now shave or trim, and your Umrah is done."];
    function render(bump) {
      var n = st.n, sai = st.mode === "sai";
      sec.setAttribute("data-cmode", st.mode);
      $$("[data-cmode]", sec).forEach(function (b) { if (b.tagName === "BUTTON") { b.classList.toggle("is-on", b.getAttribute("data-cmode") === st.mode); b.setAttribute("aria-pressed", b.getAttribute("data-cmode") === st.mode ? "true" : "false"); } });
      $("cNum").textContent = n;
      $("cLabel").textContent = n >= 7 ? (sai ? "Sa'i complete" : "Tawaf complete") : sai ? (n % 2 ? "Walk to Safa" : "Walk to Marwah") : "Tap after each round";
      $("cHint").textContent = (sai ? SAI : TAWAF)[Math.min(n, 7)];
      prog.style.strokeDashoffset = 7 - n;
      $("cHills").style.display = sai ? "" : "none"; $("cKaaba").style.display = sai ? "none" : "";
      var ang = -Math.PI / 2 - n / 7 * Math.PI * 2;      // anticlockwise, like the Tawaf
      me.setAttribute("cx", 160 + Math.cos(ang) * 140); me.setAttribute("cy", 160 + Math.sin(ang) * 140);
      sec.classList.toggle("is-full", n >= 7);
      tap.setAttribute("aria-label", (sai ? "Sa'i lap " : "Tawaf round ") + n + " of 7. Tap to count the next.");
      if (bump) { tap.classList.toggle("is-bump", false); void tap.offsetWidth; tap.classList.add("is-bump"); }
      save("um_count", st);
    }
    tap.addEventListener("click", function () {
      if (st.n >= 7) { toast(st.mode === "sai" ? "Sa'i is complete. Reset to start again." : "Tawaf is complete. Switch to Sa'i when you're ready."); return; }
      st.n++; vibrate(st.n >= 7 ? [60, 80, 60, 80, 160] : 40); render(true);
    });
    $("cUndo").addEventListener("click", function () { if (st.n > 0) { st.n--; render(); } });
    $("cReset").addEventListener("click", function () { st.n = 0; render(); });
    $$(".counter__mode button", sec).forEach(function (b) { b.addEventListener("click", function () { if (st.mode !== b.getAttribute("data-cmode")) { st.mode = b.getAttribute("data-cmode"); st.n = 0; render(); } }); });
    var wake = $("cWake");
    if (!("wakeLock" in navigator)) wake.parentNode.hidden = true;
    wake.addEventListener("change", function () {
      if (wake.checked) navigator.wakeLock.request("screen").then(function (l) { lock = l; l.addEventListener("release", function () { lock = null; }); }).catch(function () { wake.checked = false; toast("Your phone didn't allow it"); });
      else if (lock) { lock.release(); lock = null; }
    });
    document.addEventListener("visibilitychange", function () { if (!document.hidden && wake.checked && !lock && navigator.wakeLock) navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {}); });
    render();
  })();

  /* =========================================================
     PLACES
     ========================================================= */
  var ART = {
    haram: '<rect width="300" height="140" fill="#0a1a24"/><g fill="#f6d98f" opacity=".7"><rect x="20" y="70" width="4" height="50"/><rect x="276" y="70" width="4" height="50"/></g><path d="M0 100h300v40H0z" fill="#e9e3d4"/><g fill="#ffcf86" opacity=".55">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<path d="M' + (i * 30 + 6) + ' 100v-12q9-12 18 0v12z"/>'; }).join("") + '</g><rect x="128" y="62" width="44" height="50" fill="#0b0b0d"/><rect x="128" y="72" width="44" height="5" fill="#d9b35e"/><rect x="155" y="88" width="8" height="18" fill="#e9c879"/><ellipse cx="150" cy="122" rx="90" ry="10" fill="none" stroke="#fff" stroke-dasharray="2 4" opacity=".6"/>',
    mount: '<rect width="300" height="140" fill="#0d1a2a"/><circle cx="240" cy="34" r="14" fill="#fff4d4"/><circle cx="246" cy="30" r="12" fill="#0d1a2a"/><path d="M0 140 90 50l40 30 40-50 130 110z" fill="#3a3122"/><path d="M90 50l40 30 40-50 30 30-60 20-50-10z" fill="#4b3f2c"/><circle cx="168" cy="44" r="4" fill="#ffd98a"/>',
    plain: '<rect width="300" height="140" fill="#d8b98a"/><rect width="300" height="70" fill="#e9c999"/><path d="M110 110q40-70 80 0z" fill="#8c6a44"/><rect x="148" y="52" width="4" height="14" fill="#f4efe3"/><g fill="#fff" opacity=".9">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return '<path d="M' + (i * 26 + 4) + ' 132l9-14 9 14z"/>'; }).join("") + "</g>",
    dome: '<rect width="300" height="140" fill="#14304a"/><rect y="96" width="300" height="44" fill="#e9e3d4"/><rect x="40" y="30" width="8" height="70" fill="#e9e3d4"/><rect x="252" y="30" width="8" height="70" fill="#e9e3d4"/><path d="M120 96q0-50 30-60 30 10 30 60z" fill="#2fae72"/><rect x="149" y="22" width="2" height="16" fill="#e9c879"/><g fill="#ffd590" opacity=".6">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (i) { return '<rect x="' + (i * 30 + 10) + '" y="104" width="10" height="16" rx="5"/>'; }).join("") + "</g>",
    garden: '<rect width="300" height="140" fill="#123d2c"/><g fill="#2f8f5f">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<path d="M' + (i * 54 + 10) + ' 140q20-60 40 0z"/>'; }).join("") + '</g><g fill="#f6d98f" opacity=".8"><rect x="40" y="20" width="6" height="90"/><rect x="254" y="20" width="6" height="90"/></g><path d="M60 40h180" stroke="#f6d98f" stroke-width="2" opacity=".5"/>',
    white: '<rect width="300" height="140" fill="#9fc7e6"/><rect y="100" width="300" height="40" fill="#efe9dc"/><rect x="70" y="60" width="160" height="44" fill="#fbf8f1"/><path d="M130 60q0-30 20-36 20 6 20 36z" fill="#fbf8f1"/><path d="M95 60q0-18 12-22 12 4 12 22zM181 60q0-18 12-22 12 4 12 22z" fill="#fbf8f1"/><rect x="58" y="22" width="8" height="82" fill="#fbf8f1"/><rect x="234" y="22" width="8" height="82" fill="#fbf8f1"/><g fill="#c9b48a">' + [0, 1, 2, 3, 4].map(function (i) { return '<rect x="' + (86 + i * 28) + '" y="76" width="10" height="20" rx="5"/>'; }).join("") + "</g>",
    palms: '<rect width="300" height="140" fill="#e6d3ae"/><rect y="98" width="300" height="42" fill="#cdb68b"/>' + [40, 120, 200, 260].map(function (x) { return '<path d="M' + x + ' 100q4-40 0-60" stroke="#6d5236" stroke-width="5" fill="none"/><g fill="#3d7a4a"><ellipse cx="' + (x - 14) + '" cy="40" rx="18" ry="5" transform="rotate(-20 ' + x + ' 40)"/><ellipse cx="' + (x + 14) + '" cy="40" rx="18" ry="5" transform="rotate(20 ' + x + ' 40)"/><ellipse cx="' + x + '" cy="34" rx="5" ry="16"/></g>'; }).join(""),
    dunes: '<rect width="300" height="140" fill="#f0c98e"/><circle cx="60" cy="40" r="18" fill="#fff1c4"/><path d="M0 100q60-40 120 0t180-10v50H0z" fill="#d9a86a"/><path d="M0 120q80-30 160 0t140-6v26H0z" fill="#c38f55"/>',
    train: '<rect width="300" height="140" fill="#cfe2ee"/><rect y="100" width="300" height="40" fill="#e3d2b1"/><path d="M20 96h220q30 0 40-20H40q-20 0-20 20z" fill="#fbf8f1"/><path d="M40 82h220" stroke="#1f8a5a" stroke-width="5"/><g fill="#2a3e4a">' + [0, 1, 2, 3, 4, 5].map(function (i) { return '<rect x="' + (60 + i * 30) + '" y="78" width="18" height="8" rx="2"/>'; }).join("") + '</g><path d="M0 100h300" stroke="#8a7a62" stroke-width="2"/>'
  };
  var PLACES = [
    { c: "makkah", a: "haram", n: "Masjid al-Haram & the Kaaba", t: "The first house of worship built for mankind, and the qiblah of every prayer. A prayer here is worth a hundred thousand prayers elsewhere.", s: "Qur'an 3:96 · Ibn Majah" },
    { c: "makkah", a: "mount", n: "Jabal an-Nur · Cave Hira", t: "Where the first revelation came down in 610 CE: \"Read in the name of your Lord who created.\" It's a steep climb, so we go early, in the cool, and only if your knees agree.", s: "Bukhari · Qur'an 96:1" },
    { c: "makkah", a: "mount", n: "Jabal Thawr", t: "The cave of the Hijra, where the Prophet ﷺ and Abu Bakr hid for three nights: \"Do not grieve; indeed, Allah is with us.\"", s: "Qur'an 9:40 · Bukhari" },
    { c: "makkah", a: "plain", n: "Mina, Muzdalifah & Arafat", t: "The plains of Hajj, quiet outside the season. We stand where the Farewell Sermon was given and make dua at Jabal ar-Rahmah for the Hajj still to come.", s: "Visiting isn't a rite of Umrah" },
    { c: "road", a: "train", n: "Haramain High-Speed Railway", t: "Makkah to Madinah through Jeddah and KAEC in around two and a half hours, opened in 2018. The fastest way to follow the road of the Hijra today.", s: "~450 km" },
    { c: "road", a: "dunes", n: "Badr", t: "Where 313 believers met a far larger army in Ramadan, 2 AH, and Allah gave them victory. A stop for those travelling by road.", s: "Qur'an 3:123" },
    { c: "road", a: "white", n: "Dhul Hulayfah · Abyar Ali", t: "The miqat of the people of Madinah, set by the Prophet ﷺ. If you go from Madinah to Makkah for Umrah, this is where ihram begins.", s: "Bukhari" },
    { c: "madinah", a: "dome", n: "Masjid an-Nabawi", t: "The mosque the Prophet ﷺ built with his own hands in 1 AH. We'll give salam at his grave ﷺ and to Abu Bakr and 'Umar beside him. A prayer here is better than a thousand elsewhere, except al-Masjid al-Haram.", s: "Bukhari & Muslim" },
    { c: "madinah", a: "garden", n: "Ar-Rawdah ash-Sharifah", t: "\"Between my house and my minbar is a garden from the gardens of Paradise.\" Visits are booked through the Nusuk app, so we'll plan your slot together.", s: "Bukhari & Muslim" },
    { c: "madinah", a: "white", n: "Masjid Quba", t: "The first mosque in Islam, built on the Hijra. Whoever purifies himself at home and prays in it has a reward like an Umrah. The Prophet ﷺ visited it every Saturday.", s: "Ibn Majah · Bukhari & Muslim" },
    { c: "madinah", a: "mount", n: "Mount Uhud", t: "\"Uhud is a mountain that loves us, and we love it.\" Here, in 3 AH, Hamzah (may Allah be pleased with him) and the martyrs of Uhud were laid to rest.", s: "Bukhari & Muslim" },
    { c: "madinah", a: "white", n: "Masjid al-Qiblatayn", t: "The mosque of the two qiblahs, linked to the moment the qiblah turned from Jerusalem to the Kaaba: \"So turn your face toward al-Masjid al-Haram.\"", s: "Qur'an 2:144" },
    { c: "madinah", a: "palms", n: "Jannat al-Baqi'", t: "The resting place of thousands of the Companions and the family of the Prophet ﷺ, who would go out to Baqi' and pray for its people.", s: "Muslim" }
  ];
  (function () {
    var grid = $("placeGrid"), f = $("placeFilters"); if (!grid) return;
    var CITY = { makkah: "Makkah", road: "On the road", madinah: "Madinah" };
    f.innerHTML = '<button type="button" data-f="all" class="is-on" aria-pressed="true">All</button>' + Object.keys(CITY).map(function (k) { return '<button type="button" data-f="' + k + '" aria-pressed="false">' + CITY[k] + "</button>"; }).join("");
    grid.innerHTML = PLACES.map(function (p) {
      return '<article class="place" data-c="' + p.c + '"><div class="place__art" aria-hidden="true"><svg viewBox="0 0 300 140" preserveAspectRatio="xMidYMid slice">' + ART[p.a] + '</svg></div><div class="place__body"><span class="place__city">' + CITY[p.c] + "</span><h3>" + esc(p.n) + "</h3><p>" + esc(p.t) + '</p><p class="place__src">' + esc(p.s) + "</p></div></article>";
    }).join("");
    f.addEventListener("click", function (e) {
      var b = e.target.closest("[data-f]"); if (!b) return;
      var k = b.getAttribute("data-f");
      $$("[data-f]", f).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$(".place", grid).forEach(function (p) { p.hidden = k !== "all" && p.getAttribute("data-c") !== k; if (!p.hidden) p.classList.add("is-in"); });
    });
  })();

  /* ---------- the gift watch: hands sweep to 6:22 ---------- */
  (function () {
    var w = document.querySelector(".gifts__watch"); if (!w) return;
    var tk = w.querySelector(".gifts__ticks"), NS = "http://www.w3.org/2000/svg";
    for (var m = 0; m < 60; m++) {
      if (m % 5 === 0) continue;
      var am = m / 60 * Math.PI * 2, t = document.createElementNS(NS, "line");
      t.setAttribute("x1", Math.sin(am) * 43); t.setAttribute("y1", -Math.cos(am) * 43); t.setAttribute("x2", Math.sin(am) * 45); t.setAttribute("y2", -Math.cos(am) * 45);
      t.setAttribute("stroke-width", "0.6"); tk.appendChild(t);
    }
    for (var i = 0; i < 12; i++) {
      if (i === 3) continue; // the date window sits at three
      var deg = i * 30, g = document.createElementNS(NS, "g"), big = i % 3 === 0;
      g.setAttribute("transform", "rotate(" + deg + ")");
      var r = document.createElementNS(NS, "rect");
      if (i === 0) { r = document.createElementNS(NS, "path"); r.setAttribute("d", "M-4.5 -43L4.5 -43L0 -34Z"); }
      else { r.setAttribute("x", big ? -2.2 : -1.6); r.setAttribute("y", -43); r.setAttribute("width", big ? 4.4 : 3.2); r.setAttribute("height", big ? 9 : 7); r.setAttribute("rx", 0.8); }
      r.setAttribute("fill", "url(#goldG)"); r.setAttribute("stroke", "#6d5022"); r.setAttribute("stroke-width", "0.5");
      g.appendChild(r);
      var lume = document.createElementNS(NS, "circle"); lume.setAttribute("cy", i === 0 ? -39.5 : -40); lume.setAttribute("r", 1.1); lume.setAttribute("fill", "#eafff4"); g.appendChild(lume);
      tk.appendChild(g);
    }
    var svg = w.ownerSVGElement;
    [[96, 120], [320, 160], [130, 330], [362, 240], [70, 230]].forEach(function (p, i) {
      var s = document.createElementNS(NS, "path");
      s.setAttribute("d", "M" + p[0] + " " + (p[1] - 8) + "l2 6 6 2-6 2-2 6-2-6-6-2 6-2z");
      s.setAttribute("class", "gifts__sparkle"); s.style.animationDelay = (i * 0.55) + "s";
      svg.appendChild(s);
    });
    var hh = w.querySelector(".gifts__hh"), mh = w.querySelector(".gifts__mh");
    function set(h, m) { hh.style.transform = "rotate(" + ((h % 12) * 30 + m * 0.5) + "deg)"; mh.style.transform = "rotate(" + m * 6 + "deg)"; }
    var now = new Date(); set(now.getHours(), now.getMinutes());
    function go() { set(6, 22); }
    if (REDUCED || !("IntersectionObserver" in window)) return go();
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { setTimeout(go, 400); o.disconnect(); } }, { threshold: 0.5 }).observe(svg);
  })();

  /* =========================================================
     MADINAH — time of day (the 3D scene listens; the stills follow the attribute)
     ========================================================= */
  (function () {
    var sec = $("madinah"); if (!sec) return;
    $$("[data-mtime]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-mtime");
        $$("[data-mtime]").forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        sec.setAttribute("data-t", t);
        document.dispatchEvent(new CustomEvent("um:mtime", { detail: t }));
      });
    });
    function near() { sec.classList.add("is-near"); }
    if (!("IntersectionObserver" in window)) return near();
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { near(); o.disconnect(); } }, { rootMargin: "600px" }).observe(sec);
  })();

  /* =========================================================
     PACKAGE BUILDER (was the day-by-day planner)
     ========================================================= */
  var PKG = {
    essential: { name: "Essential Umrah", mk: 4, md: 3, pace: "standard", guide: "rites", room: "double", ziy: ["mk", "md", "rawdah"] },
    family:    { name: "Family Umrah", mk: 5, md: 5, pace: "gentle", guide: "full", room: "quad", ziy: ["mk", "md", "rawdah", "gifts"] },
    ramadan:   { name: "Ramadan Umrah", mk: 10, md: 4, pace: "standard", guide: "full", room: "double", ziy: ["mk", "md", "rawdah"] },
    custom:    { name: "Custom & group", mk: 5, md: 4, pace: "standard", guide: "full", room: "triple", travel: "car", ziy: ["mk", "md", "rawdah", "badr", "taif"] }
  };
  var LBL = {
    travel: { train: "Haramain train", road: "Coach", car: "Private car" },
    hotel: { front: "0–5 min walk to the Haram", near: "5–10 min walk to the Haram", value: "Value hotel with a shuttle" },
    room: { double: "Double room", triple: "Triple room", quad: "Quad room" },
    guide: { full: "Guided all trip", rites: "Guided Umrah & ziyarat", remote: "Guided on WhatsApp" },
    ziy: { mk: "Makkah ziyarat", md: "Madinah ziyarat", rawdah: "Rawdah visit", badr: "Badr on the road", taif: "Taif day trip", gifts: "Gift market" }
  };
  var plan = { pkg: "essential", mk: 4, md: 3, order: "makkah", travel: "train", pace: "standard", hotel: "near", room: "double", guide: "rites", ziy: ["mk", "md", "rawdah"], text: "" };
  var setPkg = function () {};
  (function () {
    var out = $("pDays"); if (!out) return;
    var saved = load("um_plan", null); if (saved) for (var k in saved) if (k in plan && k !== "text") plan[k] = saved[k];
    if (!Array.isArray(plan.ziy)) plan.ziy = ["mk", "md", "rawdah"];
    if (!PKG[plan.pkg]) plan.pkg = "essential";
    function has(z) { return plan.ziy.indexOf(z) > -1; }
    function paintSegs() {
      $("pMk").value = plan.mk; $("pMd").value = plan.md;
      $$(".seg", $("planForm")).forEach(function (sg) {
        var n = sg.getAttribute("data-name"), multi = sg.hasAttribute("data-multi");
        $$("button", sg).forEach(function (b) { var v = b.getAttribute("data-v"), on = multi ? plan[n].indexOf(v) > -1 : v === plan[n]; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
      });
      $$(".pkc", $("pkGrid")).forEach(function (c) { c.classList.toggle("is-picked", c.getAttribute("data-pkg") === plan.pkg); });
    }
    function day(n, cls, h, p) { return { n: n, c: cls, h: h, p: p }; }
    function build() {
      var D = [], n = 1, g = plan.pace === "gentle", train = plan.travel === "train", ram = plan.pkg === "ramadan";
      var roadT = plan.travel === "car" ? "Private car" : "Coach";
      function makkah(arrive, fromMadinah) {
        if (arrive) D.push(day(n++, "mk", fromMadinah ? "Ihram at Dhul Hulayfah → Makkah" : "Fly in · ihram before the miqat → Makkah",
          (fromMadinah ? "Put on ihram in Madinah or at Dhul Hulayfah and make your intention before you pass the miqat. " + (train ? "Haramain train to Makkah (~2½ h)." : roadT + " to Makkah (~4½–5 h).") : "Put on ihram before the plane crosses the miqat, land in Jeddah and travel to Makkah.") +
          (g ? " Check in, eat and rest; perform Umrah after you've slept." : ram ? " Check in and break your fast in the Haram; perform Umrah after Taraweeh, when it's cooler." : " Check in, then perform your Umrah: Tawaf, two rak'ahs, Zamzam, Sa'i, halq or taqsir.")));
        if (g) D.push(day(n++, "mk", "Umrah, at your pace", "After Fajr and a good rest, perform Umrah with wheelchairs or breaks as needed: Tawaf, two rak'ahs, Zamzam, Sa'i, then halq or taqsir."));
        var mk = [];
        if (ram) mk.push(["Suhoor, Fajr & rest", "Suhoor near the hotel, Fajr in the Haram, then sleep through the heat. Qur'an after Dhuhr."], ["Iftar in the Haram", "Dates and Zamzam on the mats with thousands of strangers, then Maghrib, Isha and Taraweeh."], ["An odd night of the last ten", "Qiyam in the last third of the night, and the dua the Prophet ﷺ taught Aisha: Allahumma innaka 'afuwwun tuhibbul 'afwa fa'fu 'anni."]);
        if (has("mk")) mk.push(["Ziyarat: Hira, Thawr, Mina & Arafat", "An early start to see where the Qur'an began, the cave of the Hijra, and the plains of Hajj. Home by Dhuhr."]);
        if (has("taif")) mk.push(["Taif day trip", "Up the mountain road to the city the Prophet ﷺ visited in 619 and made his famous dua: the mosque of Ibn Abbas, the old town, and the rose farms in spring."]);
        mk.push(["Prayers in the Haram", "Fajr in the Haram, rest through the heat, and back for Maghrib and Isha. Extra Tawaf if your feet allow."], ["Qur'an & dua day", "A quiet day: recite, make your long dua list, and drink Zamzam with an intention for each person."], ["A night Tawaf", "The Haram at its most beautiful: Tawaf after Isha, when the marble is cool."]);
        if (ram) mk.push(["Another odd night", "Rest by day, worship by night. If you're making i'tikaf, this is your corner of the Haram."]);
        mk.push(["Free day in Makkah", "Pray, rest, and spend time with your family in the Haram."]);
        var left = plan.mk - (g ? 1 : 0);
        for (var i = 1; i < left; i++) { var x = mk[Math.min(i - 1, mk.length - 1)]; D.push(day(n++, "mk", x[0], x[1] + (g && i % 2 ? " Afternoon rest built in." : ""))); }
      }
      function madinah(arrive, fromMakkah, last) {
        if (arrive) D.push(day(n++, fromMakkah ? "tr" : "md", fromMakkah ? (train ? "Haramain train to Madinah · the Hijra road" : roadT + " to Madinah" + (has("badr") ? ", via Badr" : "")) : "Fly in to Madinah",
          fromMakkah ? (train ? "Farewell Tawaf, then the Haramain train (~2½ h). On the way, the story of the Hijra stop by stop." : "Farewell Tawaf, then the road north (~4½–5 h)" + (has("badr") ? " with a stop at Badr, where the first great battle was won in 2 AH." : ", with the story of the Hijra on the way.")) + " Check in and give salam at the Prophet's Mosque ﷺ."
            : "Land at Madinah's airport, check in, and give salam at the Prophet's Mosque ﷺ."));
        var md = [];
        if (has("rawdah")) md.push(["The Rawdah", "Your Nusuk-booked visit to the Rawdah, then the five prayers in the Prophet's Mosque ﷺ."]);
        if (has("md")) md.push(["Quba, Qiblatayn & Uhud", "Pray two rak'ahs in Quba (ideally on a Saturday), see the mosque of the two qiblahs, and give salam to the martyrs of Uhud."], ["Baqi' & the old city", "After Fajr, visit Baqi' and pray for its people. Learn the story of the Hijra where it ended."]);
        md.push(["Prayers in the Prophet's Mosque ﷺ", "All five prayers under the umbrellas, salawat in between, and a quiet hour with the Qur'an."]);
        if (ram) md.push(["Iftar in the Prophet's Mosque ﷺ", "The courtyard laid with dates, yoghurt and bread by Madinah's families, who invite every stranger."]);
        var gift = ["Gifts for home", "Ajwa dates, attar, prayer mats, and the green bag from the Rolex boutique on King Fahd Road for those who want one."];
        var left = plan.md - 1;
        for (var i = 0; i < left; i++) {
          var x = md[Math.min(i, md.length - 1)];
          if (has("gifts") && i === left - 1 && left > 1) x = gift;
          else if (i >= md.length) x = ["Free day in Madinah", "Pray, send salawat, and rest before the journey."];
          D.push(day(n++, "md", x[0], x[1] + (g && i % 2 ? " Afternoon rest built in." : "")));
        }
        if (last) D.push(day(n++, "md", ram ? "Eid, then home" : "Fly home", (ram ? "Eid prayer with the city, " : "") + "A last salam at the Prophet's Mosque ﷺ, then the airport. Your 40-day Hijra plan starts tomorrow."));
      }
      if (plan.order === "makkah") { makkah(true, false); madinah(true, true, true); }
      else {
        madinah(true, false, false);
        makkah(true, true);
        D.push(day(n++, "mk", "Farewell Tawaf & fly home", "A last Tawaf, then Jeddah airport. Your 40-day Hijra plan starts tomorrow."));
      }
      return D;
    }
    function summary() {
      return PKG[plan.pkg].name + " · " + (plan.mk + plan.md + 1) + " days · " + plan.mk + " nights in Makkah, " + plan.md + " in Madinah";
    }
    function lines() {
      return [
        ["Package", PKG[plan.pkg].name],
        ["Nights", plan.mk + " Makkah + " + plan.md + " Madinah"],
        ["Order", plan.order === "madinah" ? "Madinah first, Umrah after" : "Umrah in Makkah first"],
        ["Hotel", LBL.hotel[plan.hotel]],
        ["Room", LBL.room[plan.room]],
        ["Between the cities", LBL.travel[plan.travel]],
        ["Guiding", LBL.guide[plan.guide]],
        ["Pace", plan.pace === "gentle" ? "Gentle, rest built in" : "Standard"],
        ["Ziyarat & extras", plan.ziy.map(function (z) { return LBL.ziy[z]; }).join(", ") || "None"]
      ];
    }
    function render() {
      var D = build();
      $("pMkV").textContent = plan.mk; $("pMdV").textContent = plan.md;
      $("pSum").textContent = summary() + (plan.pace === "gentle" ? " · gentle pace" : "");
      var hint = $("pHint"), badrTrain = has("badr") && plan.travel === "train";
      hint.hidden = !badrTrain; if (badrTrain) hint.textContent = "Badr is on the road, not the train line, so choose a coach or a private car to stop there.";
      $("pCard").innerHTML = '<div class="pkcard__top"><span class="pkcard__ic" aria-hidden="true">' + (plan.pkg === "ramadan" ? "☾" : plan.pkg === "family" ? "👪" : plan.pkg === "custom" ? "✦" : "🕋") + '</span><div><p class="pkcard__k">Your Umrah package</p><h3>' + esc(PKG[plan.pkg].name) + '</h3><p class="pkcard__d">' + (plan.mk + plan.md + 1) + " days · " + (plan.mk + plan.md) + " nights</p></div></div>" +
        '<div class="pkcard__bar" aria-hidden="true"><span class="mk" style="flex:' + plan.mk + '">Makkah · ' + plan.mk + '</span><span class="md" style="flex:' + plan.md + '">Madinah · ' + plan.md + "</span></div>" +
        '<dl class="pkcard__dl">' + lines().slice(2).map(function (l) { return "<div><dt>" + esc(l[0]) + "</dt><dd>" + esc(l[1]) + "</dd></div>"; }).join("") + "</dl>" +
        '<p class="pkcard__note">Quoted personally on WhatsApp. Visa, flights and hotels are booked through Nusuk or a licensed Umrah provider.</p>';
      out.innerHTML = D.map(function (d) { return '<li class="pday pday--' + d.c + '"><b>Day<span>' + d.n + "</span></b><div><h4>" + esc(d.h) + "</h4><p>" + esc(d.p) + "</p></div></li>"; }).join("");
      plan.text = "MY UMRAH PACKAGE\n" + lines().map(function (l) { return l[0] + ": " + l[1]; }).join("\n") + "\n\nDAY BY DAY\n" + D.map(function (d) { return "Day " + d.n + ": " + d.h; }).join("\n");
      save("um_plan", { pkg: plan.pkg, mk: plan.mk, md: plan.md, order: plan.order, travel: plan.travel, pace: plan.pace, hotel: plan.hotel, room: plan.room, guide: plan.guide, ziy: plan.ziy });
    }
    setPkg = function (k, scroll) {
      var P = PKG[k]; if (!P) return;
      plan.pkg = k; plan.mk = P.mk; plan.md = P.md; plan.pace = P.pace; plan.guide = P.guide; plan.room = P.room; plan.ziy = P.ziy.slice();
      if (P.travel) plan.travel = P.travel; else if (plan.travel === "car" && k !== "custom") plan.travel = "train";
      paintSegs(); render();
      if (scroll) $("planner").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    };
    $("pMk").addEventListener("input", function () { plan.mk = +this.value; render(); });
    $("pMd").addEventListener("input", function () { plan.md = +this.value; render(); });
    $("planForm").addEventListener("click", function (e) {
      var b = e.target.closest(".seg button"); if (!b) return;
      var sg = b.parentNode, n = sg.getAttribute("data-name"), v = b.getAttribute("data-v");
      if (n === "pkg") return setPkg(v);
      if (sg.hasAttribute("data-multi")) { var i = plan[n].indexOf(v); if (i > -1) plan[n].splice(i, 1); else plan[n].push(v); }
      else plan[n] = v;
      paintSegs(); render();
    });
    var grid = $("pkGrid");
    if (grid) grid.addEventListener("click", function (e) { var b = e.target.closest("[data-build]"); if (b) { setPkg(b.getAttribute("data-build"), true); toast(PKG[b.getAttribute("data-build")].name + " loaded into the builder"); } });
    $("pCopy").addEventListener("click", function () { copy(plan.text, this); });
    $("pWa").addEventListener("click", function () { wa("Assalamu alaikum Adeel, here's the Umrah package I built on your site. Could you send me a quote?\n\n" + plan.text + "\n\n" + location.href.split("#")[0]); });
    $("pUse").addEventListener("click", function () {
      var f = $("umForm"); f.elements.itinerary.value = plan.text;
      document.dispatchEvent(new CustomEvent("um:package", { detail: PKG[plan.pkg].name }));
      var p = $("umPlanned"); p.hidden = false; p.textContent = "✓ Your package is attached: " + summary();
      $("plan").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" });
      toast("Package added to your quote request");
    });
    paintSegs(); render();
  })();

  /* =========================================================
     PACKING & HEART CHECKLIST
     ========================================================= */
  var PACK = [
    ["🛂", "Documents", ["Passport valid well beyond your return date", "Umrah visa, through Nusuk or a licensed provider", "Any vaccination certificates your visa requires", "Flight, hotel and train bookings", "Copies of everything on your phone and on paper", "The Nusuk app installed and signed in"]],
    ["⚪", "Ihram & clothes", ["Men: two ihram sheets, plus a spare set", "Ihram belt with a zip pouch", "Women: loose, modest clothes and comfortable hijabs", "Comfortable sandals you've already walked in", "A light jacket: Madinah evenings can be cool in winter", "Clothes for after ihram"]],
    ["💊", "Health", ["Your medicines, with prescriptions", "Unscented soap, shampoo and deodorant for ihram", "Unscented balm for chafing on long walks", "Refillable water bottle", "Plasters and pain relief", "Sunglasses and an umbrella for the sun"]],
    ["🎒", "Practical", ["A small backpack or cross-body bag", "Shoe bag for the masjid", "Power bank and travel adaptor", "Scissors for trimming after Sa'i", "Foldable prayer mat", "Some cash as well as cards"]],
    ["🤲", "Heart", ["Write down your intention", "A dua list with the names of everyone who asked", "Learn the Talbiyah by heart", "Forgive, and ask forgiveness, before you leave", "Write down or settle any debts", "A daily dhikr plan for the journey"]]
  ];
  (function () {
    var grid = $("packGrid"); if (!grid) return;
    var got = load("um_pack", {});
    grid.innerHTML = PACK.map(function (g, gi) {
      return '<div class="pack"><h3><span aria-hidden="true">' + g[0] + "</span>" + esc(g[1]) + "</h3>" + g[2].map(function (x, i) { var id = gi + "-" + i; return '<label><input type="checkbox" data-k="' + id + '"' + (got[id] ? " checked" : "") + "><span>" + esc(x) + "</span></label>"; }).join("") + "</div>";
    }).join("");
    var total = PACK.reduce(function (s, g) { return s + g[2].length; }, 0);
    function sync() {
      got = {}; $$("input[data-k]", grid).forEach(function (c) { if (c.checked) got[c.getAttribute("data-k")] = 1; });
      var n = Object.keys(got).length;
      $("packBar").style.setProperty("--p", (n / total * 100) + "%");
      $("packTxt").textContent = n === total ? "All packed, bismillah" : n + " of " + total + " ready";
      save("um_pack", got);
    }
    grid.addEventListener("change", sync);
    $("packReset").addEventListener("click", function () { $$("input[data-k]", grid).forEach(function (c) { c.checked = false; }); sync(); });
    $("packShare").addEventListener("click", function () {
      var t = "MY UMRAH CHECKLIST\n";
      PACK.forEach(function (g, gi) { t += "\n" + g[1].toUpperCase() + "\n" + g[2].map(function (x, i) { return (got[gi + "-" + i] ? "✅ " : "⬜ ") + x; }).join("\n") + "\n"; });
      t += "\nFrom " + location.href.split("#")[0];
      if (navigator.share) navigator.share({ title: "My Umrah checklist", text: t }).catch(function () {}); else wa(t);
    });
    sync();
  })();

  /* =========================================================
     PLAN MY UMRAH — form
     ========================================================= */
  (function () {
    var form = $("umForm"); if (!form) return;
    var KEY = "um_req_v1", saved = load(KEY, null), pendingRef = "";
    var CHIPS = ["pkg", "when", "who", "first", "help", "lang"];
    function chips(n) { return form.querySelector('.chips[data-name="' + n + '"]'); }
    function chipVal(n) { return $$("button.is-on", chips(n)).map(function (b) { return b.getAttribute("data-v"); }).join(", "); }
    function setChips(n, v) { var vals = String(v).split(", "); $$("button", chips(n)).forEach(function (b) { b.classList.toggle("is-on", vals.indexOf(b.getAttribute("data-v")) > -1); b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false"); }); }
    CHIPS.forEach(function (n) {
      var c = chips(n), multi = c.hasAttribute("data-multi");
      c.setAttribute("role", "group");
      $$("button", c).forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false"); });
      c.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        if (multi) { b.classList.toggle("is-on"); if (!$$("button.is-on", c).length) b.classList.add("is-on"); }
        else $$("button", c).forEach(function (x) { x.classList.toggle("is-on", x === b); });
        $$("button", c).forEach(function (x) { x.setAttribute("aria-pressed", x.classList.contains("is-on") ? "true" : "false"); });
        if (n === "who") { var ppl = form.elements.people; var map = { "Just me": 1, "Couple": 2 }; if (map[b.getAttribute("data-v")]) ppl.value = map[b.getAttribute("data-v")]; else if (+ppl.value < 3) ppl.value = b.getAttribute("data-v") === "A group" ? 8 : 4; }
      });
    });
    form.addEventListener("click", function (e) {
      var b = e.target.closest("[data-step]"); if (!b || b.tagName !== "BUTTON") return;
      var i = form.elements.people; i.value = Math.max(1, Math.min(60, (+i.value || 1) + +b.getAttribute("data-step")));
    });
    function sync() { CHIPS.forEach(function (n) { form.elements[n].value = chipVal(n); }); }
    function newRef() {
      var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", r = new Uint32Array(6);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r); else for (var k = 0; k < 6; k++) r[k] = Math.random() * 1e9;
      for (var i = 0; i < 6; i++) s += a[r[i] % a.length];
      return "UM-" + s;
    }
    function validate() {
      var f = form.elements, err = [], bad = [];
      if (f.name.value.trim().length < 2) { err.push("your name"); bad.push(f.name); }
      if (f.phone.value.replace(/\D/g, "").length < 7) { err.push("a WhatsApp number"); bad.push(f.phone); }
      if (f.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) { err.push("a valid email (or leave it empty)"); bad.push(f.email); }
      if (!f.consent.checked) err.push("your OK to be contacted");
      $$("input", form).forEach(function (i) { i.classList.toggle("is-bad", bad.indexOf(i) > -1); });
      var e = $("umErr");
      if (err.length) { e.hidden = false; e.textContent = "Please add " + err.join(", ") + "."; (bad[0] || f.consent).focus(); return false; }
      e.hidden = true; return true;
    }
    var ROWS = [["pkg", "Package"], ["when", "When"], ["who", "Travelling"], ["people", "People"], ["first", "First Umrah"], ["help", "Help with"], ["lang", "Language"], ["name", "Name"], ["phone", "WhatsApp"], ["email", "Email"], ["city", "From"], ["notes", "Notes"], ["itinerary", "Package details"]];
    function collect(ref) {
      var f = form.elements, d = { ref: ref, at: new Date().toISOString() };
      ROWS.forEach(function (r) { d[r[0]] = (f[r[0]].value || "").trim(); });
      return d;
    }
    function text(d) {
      var t = "UMRAH PACKAGE REQUEST · 622\nReference: " + d.ref + "\nAssalamu alaikum Adeel, I'd like a quote for an Umrah package.\n";
      ROWS.forEach(function (r) { if (d[r[0]]) t += "\n" + r[1] + ": " + d[r[0]]; });
      return t + "\n\nSent from " + location.href.split("#")[0];
    }
    function done(d) {
      var first = esc((d.name || "").split(" ")[0]);
      var box = $("umDone");
      box.innerHTML = '<span class="plan__ref">REFERENCE ' + esc(d.ref) + "</span><h3>JazakAllahu khayran" + (first ? ", " + first : "") + ".</h3>" +
        "<p>I'll message you on WhatsApp" + (d.lang === "Urdu" ? " in Urdu" : "") + " with your package quote and plan, in sha Allah. Keep your reference handy.</p>" +
        '<p class="plan__status" id="umStatus">Sending to my inbox…</p>' +
        '<table class="plan__sum">' + ROWS.filter(function (r) { return d[r[0]]; }).map(function (r) { return "<tr><th>" + r[1] + "</th><td>" + esc(d[r[0]]) + "</td></tr>"; }).join("") + "</table>" +
        '<div class="plan__acts"><button type="button" class="ubtn ubtn--gold" data-act="wa">Send on WhatsApp</button><button type="button" class="ubtn ubtn--ghost" data-act="copy">Copy</button>' +
        (navigator.share ? '<button type="button" class="ubtn ubtn--ghost" data-act="share">Share this page</button>' : "") +
        '<button type="button" class="ubtn ubtn--ghost" data-act="edit">Edit</button></div>';
      box.hidden = false; form.hidden = true; $("planBack").hidden = true;
    }
    $("umDone").addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || !saved) return;
      var act = b.getAttribute("data-act"), t = text(saved);
      if (act === "wa") wa(t);
      if (act === "copy") copy(t, b);
      if (act === "share") navigator.share({ title: "Umrah Package · Makkah & Madinah · 622", text: "Planning my Umrah package, Makkah and Madinah. Have a look:", url: location.href.split("#")[0] }).catch(function () {});
      if (act === "edit") { fill(saved); form.hidden = false; $("umDone").hidden = true; form.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); }
    });
    function fill(d) {
      var f = form.elements;
      ["name", "phone", "email", "city", "notes", "people", "itinerary"].forEach(function (k) { if (d[k] != null && d[k] !== "") f[k].value = d[k]; });
      CHIPS.forEach(function (n) { if (d[n]) setChips(n, d[n]); });
      f.consent.checked = true;
      if (d.itinerary) { var p = $("umPlanned"); p.hidden = false; p.textContent = "✓ Your package details are attached."; }
    }
    // window capture runs before shared/inbox.js (document capture): bad requests never reach the inbox
    window.addEventListener("submit", function (e) {
      if (e.target !== form) return;
      e.preventDefault(); sync();
      if (!validate()) { e.stopPropagation(); pendingRef = ""; return; }
      pendingRef = (saved && saved.ref) || newRef();
      form.elements.reference.value = pendingRef;
    }, true);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!pendingRef) return;
      var d = collect(pendingRef); pendingRef = ""; saved = d; save(KEY, d);
      done(d);
      wa(text(d));
      var box = $("umDone"); box.focus({ preventScroll: true }); box.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    });
    form.addEventListener("inbox:sent", function (e) {
      var s = $("umStatus"); if (!s) return;
      if (e.detail && e.detail.ok) { s.textContent = "✓ Saved to my inbox. WhatsApp is there too for a quicker reply."; s.className = "plan__status ok"; }
      else s.textContent = "Couldn't reach my inbox just now, so please tap \"Send on WhatsApp\" to make sure I get it.";
    });
    document.addEventListener("um:package", function (e) { setChips("pkg", e.detail); sync(); });
    form.addEventListener("input", function (e) { if (e.target.classList.contains("is-bad")) e.target.classList.toggle("is-bad", false); });
    if (saved && saved.ref) {
      var back = $("planBack");
      back.innerHTML = "<p>Welcome back" + (saved.name ? ", " + esc(saved.name.split(" ")[0]) : "") + ". You sent your package request on " + new Date(saved.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + " · reference <strong>" + esc(saved.ref) + "</strong>.</p>" +
        '<button type="button" class="ubtn ubtn--gold" data-back="view">View</button><button type="button" class="ubtn ubtn--ghost" data-back="edit">Update</button>';
      back.hidden = false;
      back.addEventListener("click", function (e) {
        var b = e.target.closest("[data-back]"); if (!b) return;
        if (b.getAttribute("data-back") === "view") { done(saved); var s = $("umStatus"); if (s) s.textContent = "Already sent. Tap \"Send on WhatsApp\" if you'd like to send it again."; }
        else { fill(saved); back.hidden = true; }
      });
    }
  })();
})();
