/* ============================================================
   SOMERSET TOWERS — page interactions
   ------------------------------------------------------------
   Levels, residences, compare table, amenities, payment planner,
   location, brochure. The 3D lives in scene.js and the registration
   in register.js; they talk through window.Somerset and a few
   "somerset:*" events, so each part works on its own.
   ============================================================ */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var emit = function (name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var P = window.Plans;
  var num = function (n) { return Math.round(n).toLocaleString("en-US"); };

  /* ---------------- levels ---------------- */
  var ZONES = [
    { id: "crown", name: "Rooftop", lv: "L43–46", from: 43, to: 46,
      text: "The top of each tower: a heated sky pool, a lounge and terrace, and a restaurant with the city on one side and the sea on the other.",
      items: ["Rooftop sky pool", "Sky lounge and terrace", "Sky dining", "Sunset deck", "Private event lounge", "Celebration roof"] },
    { id: "upper", name: "Signature residences", lv: "L32–42", from: 32, to: 42,
      text: "Three-bedroom homes on the upper floors, with the widest sea views and windows on two sides.",
      items: ["3 bedroom residences", "Separate family lounge", "Maid's room and laundry", "Private lift lobbies"] },
    { id: "bridge", name: "Sky bridge", lv: "L31", from: 31, to: 31,
      text: "The glass bridge between the towers: city on one side, sea on the other.",
      items: ["Sky lounge and café", "Private cinema", "Open-air deck", "Glass-floor walkway", "Library lounge", "Games room"] },
    { id: "middle", name: "Panorama residences", lv: "L19–30", from: 19, to: 30,
      text: "Two-bedroom corner homes, both bedrooms with their own bathroom and the living room on the balcony.",
      items: ["2 bedroom residences", "Corner windows", "Guest powder room", "Smart-home wiring"] },
    { id: "wellness", name: "Wellness levels", lv: "L17–18", from: 17, to: 18,
      text: "Two floors of wellness halfway up, with separate spa areas for men and women.",
      items: ["Sea-view gym", "Yoga studio", "Steam, sauna and jacuzzi", "Massage rooms", "Ladies' gym", "Physio room"] },
    { id: "lower", name: "City residences", lv: "L5–16", from: 5, to: 16,
      text: "Studios and one-bedroom homes on the lower residential floors: easy to live in and easy to let.",
      items: ["Studios", "1 bedroom residences", "Furnished-ready layouts", "Letting help on request"] },
    { id: "deck", name: "Pool deck", lv: "L4", from: 4, to: 4,
      text: "The podium roof: pools, gardens and courts in the open air, facing the sea.",
      items: ["Infinity pool", "Lap pool", "Kids' splash pad", "Padel courts", "Jogging track", "Barbecue terraces"] },
    { id: "podium", name: "Lobby & podium", lv: "G–L3", from: 0, to: 3,
      text: "A double-height lobby, shops and cafés, prayer halls and parking.",
      items: ["Grand lobby and concierge", "Retail and cafés", "Supermarket", "Prayer halls", "Kids' club", "Parking with EV charging"] }
  ];
  var COLORS = { crown: "#c9a46a", upper: "#b4976a", bridge: "#5aa4c0", middle: "#a99a83", wellness: "#8fb3a2", lower: "#9aa7b4", deck: "#4fb3c9", podium: "#c8b79a" };
  ZONES.forEach(function (z) { z.color = COLORS[z.id]; });

  window.Somerset = window.Somerset || {};
  var S = window.Somerset;
  S.zones = ZONES; S.plans = P.list; S.kinds = P.kinds;

  /* ---------------- shared store: favourites ---------------- */
  var FAV_KEY = "st_favs_v1";
  var favs = [];
  try { favs = JSON.parse(localStorage.getItem(FAV_KEY) || "[]") || []; } catch (e) { favs = []; }
  S.favs = function () { return favs.slice(); };
  S.toggleFav = function (name, on) {
    var i = favs.indexOf(name);
    if (on === undefined) on = i < 0;
    if (on && i < 0) favs.push(name); else if (!on && i >= 0) favs.splice(i, 1);
    try { localStorage.setItem(FAV_KEY, JSON.stringify(favs)); } catch (e) { /* private mode */ }
    $$('[data-fav]').forEach(function (b) { b.setAttribute("aria-pressed", favs.indexOf(b.getAttribute("data-fav")) >= 0); });
    emit("somerset:favs", favs.slice());
  };

  /* ---------------- counters ---------------- */
  var counted = false;
  function countUp() {
    if (counted || REDUCED) return; counted = true;
    $$("[data-count]").forEach(function (el) {
      var to = +el.getAttribute("data-count"), plus = el.hasAttribute("data-plus"), t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1300), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v + (plus && k === 1 ? "+" : ""); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  var facts = document.querySelector(".facts");
  if (facts && "IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { countUp(); o.disconnect(); } }, { threshold: .4 }).observe(facts);

  /* ---------------- hero time of day ---------------- */
  var timeBox = document.querySelector(".hero__time");
  timeBox.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    $$("button", timeBox).forEach(function (x) { x.classList.toggle("is-on", x === b); });
    emit("somerset:time", b.getAttribute("data-time"));
  });

  /* ---------------- explorer list ---------------- */
  var zonesEl = $("zones"), zoneInfo = $("zoneInfo");
  zonesEl.innerHTML = ZONES.map(function (z) {
    return '<li><button type="button" data-zone="' + z.id + '"><i></i><em>' + esc(z.name) + "</em><span>" + z.lv + "</span></button></li>";
  }).join("");
  function selectZone(id, fromScene) {
    var z = ZONES.filter(function (x) { return x.id === id; })[0]; if (!z) return;
    $$("button", zonesEl).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-zone") === id); });
    zoneInfo.innerHTML = "<h3>" + esc(z.name) + '</h3><p class="zone__lv">' + z.lv + " · both towers</p><p>" + esc(z.text) + "</p><ul>" + z.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
    if (!fromScene) emit("somerset:zone", id);
  }
  zonesEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) selectZone(b.getAttribute("data-zone")); });
  document.addEventListener("somerset:pick", function (e) { selectZone(e.detail, true); });
  selectZone("bridge", true);

  /* ---------------- residences ---------------- */
  var cur = P.list[2], curRoom = null, view = "2d";
  var tabs = $("resTabs");
  tabs.innerHTML = P.list.map(function (p) {
    var a = P.area(p);
    return '<button type="button" role="tab" data-plan="' + p.id + '" aria-selected="false"><b>TYPE ' + p.code + "</b>" + esc(p.name) + "<small>~" + num(a.total) + " sq ft</small></button>";
  }).join("");
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) showPlan(b.getAttribute("data-plan")); });

  function info(p) {
    var a = P.area(p), fav = "Home: " + p.name;
    return '<p class="res__code">TYPE ' + p.code + " · " + esc(p.zone.toUpperCase()) + "</p>" +
      "<h3>" + esc(p.long) + "</h3>" +
      '<p class="res__meta"><span><b>' + (p.beds || "Studio") + "</b>" + (p.beds ? " bedroom" + (p.beds > 1 ? "s" : "") : "") + "</span><span><b>" + p.baths + "</b> bathroom" + (p.baths > 1 ? "s" : "") + "</span><span>Levels <b>" + p.levels.replace(/L/g, "") + "</b></span></p>" +
      "<p>" + esc(p.text) + "</p>" +
      '<table class="area"><tr><td>Suite area</td><td>' + num(a.suite) + " sq ft</td><td>" + a.suiteM + " m²</td></tr><tr><td>Balcony</td><td>" + num(a.balcony) + " sq ft</td><td>" + a.balconyM + " m²</td></tr><tr><td>Total area</td><td>" + num(a.total) + " sq ft</td><td>" + a.totalM + " m²</td></tr></table>" +
      '<ul class="res__rooms">' + p.rooms.map(function (r, i) { return '<li><button type="button" data-room="' + i + '">' + esc(r[0]) + "</button></li>"; }).join("") + "</ul>" +
      '<div class="res__key">' + P.keyPlan(p, 110) + "<p><strong>Key plan.</strong> One of six homes on a typical floor. " + esc(p.best) + "</p></div>" +
      '<div class="res__acts"><a class="sbtn sbtn--solid" href="#register" data-want="' + esc(p.name) + '">Register for a ' + esc(p.name) + '</a><button type="button" class="sbtn sbtn--ghost heart" data-fav="' + esc(fav) + '" aria-pressed="' + (favs.indexOf(fav) >= 0) + '">♡ Shortlist</button></div>';
  }
  function pickRoom(i) {
    curRoom = i;
    $$("#planSVG .rm").forEach(function (r) { r.classList.toggle("is-on", +r.getAttribute("data-i") === i); });
    $$("#resInfo [data-room]").forEach(function (b) { b.classList.toggle("is-on", +b.getAttribute("data-room") === i); });
    emit("somerset:room", i);
  }
  function showPlan(id) {
    cur = P.list.filter(function (p) { return p.id === id; })[0] || P.list[0];
    $$("button", tabs).forEach(function (b) { var on = b.getAttribute("data-plan") === cur.id; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on); });
    $("planSVG").innerHTML = P.svg(cur);
    $("planSVG").setAttribute("aria-label", cur.long + " floor plan");
    $("resInfo").innerHTML = info(cur);
    curRoom = null;
    emit("somerset:plan", cur.id);
  }
  document.addEventListener("click", function (e) {
    var r = e.target.closest("#planSVG .rm, #resInfo [data-room]");
    if (r) pickRoom(+(r.getAttribute("data-i") || r.getAttribute("data-room")));
    var w = e.target.closest("[data-want]");
    if (w) emit("somerset:want", w.getAttribute("data-want"));
    var f = e.target.closest("[data-fav]");
    if (f) S.toggleFav(f.getAttribute("data-fav"));
    var c = e.target.closest("[data-show-plan]");
    if (c) { showPlan(c.getAttribute("data-show-plan")); $("residences").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }
  });
  document.addEventListener("somerset:roompick", function (e) { pickRoom(e.detail); });
  var viewBox = document.querySelector(".res__view");
  viewBox.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    view = b.getAttribute("data-view");
    $$("button", viewBox).forEach(function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    $("planSVG").hidden = view === "3d";
    $("planGL").hidden = view !== "3d";
    $("planGL").parentNode.classList.toggle("is-3d", view === "3d");
    emit("somerset:view", view);
  });
  $("planDl").addEventListener("click", function () {
    var b = this; b.textContent = "Preparing…";
    P.download(cur, function (ok) { b.textContent = ok ? "Downloaded ✓" : "Try again"; setTimeout(function () { b.textContent = "Download plan"; }, 2200); });
  });
  S.current = function () { return cur; };
  S.room = function () { return curRoom; };
  showPlan("two");

  // compare table
  $("cmpTable").innerHTML = "<thead><tr><th>Residence</th><th>Bedrooms</th><th>Bathrooms</th><th>Suite</th><th>Balcony</th><th>Total</th><th>Levels</th><th></th></tr></thead><tbody>" +
    P.list.map(function (p) {
      var a = P.area(p);
      return '<tr><th scope="row"><small>TYPE ' + p.code + "</small>" + esc(p.long) + "</th><td>" + (p.beds || "Studio") + "</td><td>" + p.baths + "</td><td>" + num(a.suite) + " sq ft</td><td>" + num(a.balcony) + " sq ft</td><td><strong>" + num(a.total) + " sq ft</strong><br><small>" + a.totalM + " m²</small></td><td>" + p.levels.replace(/L/g, "") + '</td><td><button type="button" data-show-plan="' + p.id + '">View plan</button></td></tr>';
    }).join("") + "</tbody>";

  /* ---------------- amenities ---------------- */
  var ICON = {
    water: "M2 17c2 0 2-1.4 4-1.4s2 1.4 4 1.4 2-1.4 4-1.4 2 1.4 4 1.4 2-1.4 4-1.4M2 21c2 0 2-1.4 4-1.4s2 1.4 4 1.4 2-1.4 4-1.4 2 1.4 4 1.4 2-1.4 4-1.4M8 14V5.5a2 2 0 0 1 4 0M14 14V5.5a2 2 0 0 1 4 0M8 8.5h6M8 11.5h6",
    well: "M6 7v10M18 7v10M3 9.5v5M21 9.5v5M6 12h12",
    family: "M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16.5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 20c0-3.2 2.4-5.4 5.5-5.4s5.5 2.2 5.5 5.4M13.5 20c.3-2.6 1.6-4.2 3.9-4.2s3.6 1.6 4 4.2",
    sky: "M5 21V3.5h4V21M15 21V3.5h4V21M9 10h6M9 13h6M2 21h20",
    sport: "M14.6 4.4a5 5 0 1 1-7.1 7.1 5 5 0 0 1 7.1-7.1zM7.5 11.5 3 17l1.6 1.6L10 14M19 19.5a1.6 1.6 0 1 0 0-3.2 1.6 1.6 0 0 0 0 3.2z",
    daily: "M3.5 18h17M5.5 18a6.5 6.5 0 0 1 13 0M12 11.5V9M10 9h4",
    safe: "M12 3l8 3v6c0 4.6-3.4 8-8 9-4.6-1-8-4.4-8-9V6zM8.8 12l2.2 2.2 4.2-4.4",
    green: "M5 19c0-8.5 6-14 15-14 0 9-6 15-14 15M5 19l8.5-8.5"
  };
  var AM = [
    ["water", "Sea-facing infinity pool", "An edge pool on the pool deck that seems to run into the sea.", "Pool deck · L4", 1],
    ["water", "Lap pool", "25 metres for proper swimming, away from the splash.", "Pool deck · L4"],
    ["water", "Kids' splash pad", "Fountains and shallow water, in view of the parents' loungers.", "Pool deck · L4"],
    ["water", "Jacuzzi and plunge pools", "Warm and cold pools beside the spa.", "Wellness · L17–18"],
    ["water", "Seafront promenade access", "A walking route from the towers to the seafront.", "Site"],
    ["well", "Sea-view gym", "Cardio by the windows, weights, functional training and trainers on call.", "Wellness · L17–18"],
    ["well", "Yoga and meditation studio", "A quiet studio and an open-air deck for sunrise classes.", "Wellness · L17–18"],
    ["well", "Steam and sauna", "Separate areas for men and women.", "Wellness · L17–18"],
    ["well", "Spa and massage rooms", "Treatment rooms and a relaxation lounge.", "Wellness · L17–18"],
    ["well", "Ladies-only gym", "A private gym and studio for women.", "Wellness · L17–18"],
    ["well", "Salt room", "A calm salt therapy room in the spa.", "Wellness · L17–18"],
    ["well", "Clinic and physio room", "A visiting doctor and physiotherapy on site.", "Podium"],
    ["family", "Kids' club", "Indoor play, crafts and a soft-play room, supervised.", "Podium"],
    ["family", "Outdoor playground", "Shaded play equipment in the podium garden.", "Pool deck · L4"],
    ["family", "Daycare space", "A space for a daycare operator inside the building.", "Podium"],
    ["family", "Teens' games lounge", "Gaming, table tennis and snooker.", "Sky bridge · L31"],
    ["family", "Barbecue terraces", "Bookable family terraces with grills.", "Pool deck · L4"],
    ["family", "Community hall", "For weddings, dholkis, birthdays and Eid gatherings.", "Podium"],
    ["family", "Pet park", "A small fenced run for dogs and cats.", "Pool deck · L4"],
    ["sky", "Sky bridge lounge", "A lounge and café on the glass bridge between the towers.", "Sky bridge · L31", 1],
    ["sky", "Rooftop sky pool", "A heated pool on the roof of each tower, facing the sea.", "Rooftop · L43–46", 1],
    ["sky", "Rooftop lounge", "A lounge and terrace at the very top, lit warm after dark.", "Rooftop · L43–46", 1],
    ["sky", "Sky dining", "A restaurant at the top with city and sea on both sides.", "Rooftop · L43–46"],
    ["sky", "Sunset deck", "A west-facing deck for the evening breeze.", "Rooftop · L43–46"],
    ["sky", "Glass-floor walkway", "A walkway on the bridge with the sea far below.", "Sky bridge · L31", 1],
    ["sky", "Celebration roof", "A rooftop for New Year and Independence Day fireworks.", "Rooftop · L43–46"],
    ["sport", "Padel courts", "Two covered courts, floodlit at night.", "Pool deck · L4"],
    ["sport", "Squash and badminton", "Indoor courts for year-round play.", "Podium"],
    ["sport", "Half-court basketball", "A multi-sport court on the podium roof.", "Pool deck · L4"],
    ["sport", "Jogging track", "A loop round the podium garden, with the seafront close by.", "Pool deck · L4"],
    ["sport", "Table tennis and snooker", "In the games lounge on the sky bridge.", "Sky bridge · L31"],
    ["sport", "Bike storage and repair", "Secure bike rooms with a repair stand.", "Podium"],
    ["daily", "Grand lobby and concierge", "A double-height lobby with a concierge desk round the clock.", "Podium"],
    ["daily", "Prayer halls", "Separate prayer halls for men and women, with wudu areas.", "Podium"],
    ["daily", "Supermarket", "Groceries and essentials downstairs.", "Podium"],
    ["daily", "Cafés and restaurants", "On the podium and up on the sky bridge.", "Podium"],
    ["daily", "Retail podium", "Shops, a pharmacy, a salon and a dry cleaner.", "Podium"],
    ["daily", "Co-working and meeting rooms", "Desks, private booths and bookable meeting rooms.", "Sky bridge · L31"],
    ["daily", "Private cinema", "A small screening room to book for family nights.", "Sky bridge · L31"],
    ["daily", "Library lounge", "Books, newspapers and a quiet reading room.", "Sky bridge · L31"],
    ["daily", "Show kitchen", "A demonstration kitchen for cooking classes and dawats.", "Sky bridge · L31"],
    ["daily", "Laundry and housekeeping", "On-call cleaning and laundry service.", "Podium"],
    ["daily", "Parcel room", "Smart lockers so deliveries wait for you.", "Podium"],
    ["daily", "Shuttle service", "A shuttle to nearby schools, malls and the beach.", "Podium"],
    ["safe", "24/7 security", "Guarded gates, CCTV and patrols round the clock.", "Whole site"],
    ["safe", "Smart access", "Card and phone access to lifts and floors, with video intercom.", "Whole site"],
    ["safe", "Parking and valet", "Multi-level parking, valet at the lobby and EV charging.", "Podium"],
    ["safe", "Fast lifts", "High-speed lifts with destination control, plus service lifts.", "Both towers"],
    ["safe", "Full power backup", "Generators for every home and common area.", "Whole site"],
    ["safe", "Water treatment and storage", "A filtration plant and large storage tanks.", "Whole site"],
    ["safe", "Fire safety", "Sprinklers, pressurised stairs and refuge floors.", "Both towers"],
    ["safe", "Building app", "Book amenities, pay service charges, call maintenance.", "Whole site"],
    ["safe", "On-site maintenance", "A resident team for repairs and upkeep.", "Whole site"],
    ["safe", "First-aid room", "First aid and a defibrillator on every amenity level.", "Whole site"],
    ["green", "Solar canopies", "Solar panels on the roofs and car-park canopies.", "Rooftop and podium"],
    ["green", "Sky gardens", "Planted terraces every few floors for shade and air.", "Both towers", 1],
    ["green", "Breeze-led design", "Towers turned to catch the sea breeze and cut the heat.", "Both towers", 1],
    ["green", "Heat-control glass", "Double-glazed façades to keep homes cool.", "Both towers"],
    ["green", "Waste sorting", "Recycling on every floor.", "Whole site"],
    ["green", "Rainwater harvesting", "Monsoon water stored for the gardens.", "Whole site"],
    ["green", "EV-ready parking", "Charging points with room to add more.", "Podium"]
  ];
  S.amenities = AM;
  var CATS = [["all", "All"], ["water", "Pools"], ["well", "Wellness"], ["family", "Family"], ["sky", "Sky levels"], ["sport", "Sport"], ["daily", "Everyday"], ["safe", "Services"], ["green", "Sustainability"]];
  var ic = function (cat) { return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICON[cat] + '"/></svg>'; };
  $("amenFeat").innerHTML =
    '<article class="feat feat--pool"><svg class="art" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150c40 0 40-12 80-12s40 12 80 12 40-12 80-12 40 12 80 12 40-12 80-12V240H0z" fill="#fff" opacity=".5"/><path d="M0 185c40 0 40-10 80-10s40 10 80 10 40-10 80-10 40 10 80 10 40-10 80-10" stroke="#fff" fill="none" stroke-width="2"/></svg><span>Pool deck · Level 4</span><h3>Infinity pool</h3><p>An edge pool that seems to run straight into the Arabian Sea.</p></article>' +
    '<article class="feat feat--bridge"><svg class="art" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true"><rect x="70" y="20" width="60" height="220" fill="#fff" opacity=".35"/><rect x="270" y="10" width="60" height="230" fill="#fff" opacity=".35"/><rect x="130" y="96" width="140" height="22" fill="#fff" opacity=".7"/></svg><span>Sky bridge · Level 31</span><h3>A lounge between the towers</h3><p>Café, cinema, games and a glass-floor walkway high above the shore.</p></article>' +
    '<article class="feat feat--roof"><svg class="art" viewBox="0 0 400 240" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200h40v-30h30v-50h20v50h30v-20h40v-60h18v60h30v-40h30v40h40v-25h40v45h82V240H0z" fill="#fff" opacity=".35"/></svg><span>Rooftop · Levels 43–46</span><h3>Sky pool &amp; lounge</h3><p>A heated pool, lounge and restaurant at the top of each tower.</p></article>';
  $("amenFilters").innerHTML = CATS.map(function (c, i) { return '<button type="button" data-cat="' + c[0] + '"' + (i ? "" : ' class="is-on"') + ">" + c[1] + (c[0] === "all" ? " · " + AM.length : "") + "</button>"; }).join("");
  function renderAm(cat) {
    $("amenGrid").innerHTML = AM.filter(function (a) { return cat === "all" || a[0] === cat; }).map(function (a) {
      var on = favs.indexOf(a[1]) >= 0;
      return '<article class="am' + (a[4] ? " is-sig" : "") + '">' + ic(a[0]) + "<h3>" + esc(a[1]) + "</h3><p>" + esc(a[2]) + '</p><span class="am__deck">' + esc(a[3]) + '</span><button type="button" class="am__fav" data-fav="' + esc(a[1]) + '" aria-pressed="' + on + '" aria-label="Add ' + esc(a[1]) + ' to my favourites">♡</button></article>';
    }).join("");
  }
  $("amenFilters").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    $$("button", this).forEach(function (x) { x.classList.toggle("is-on", x === b); });
    renderAm(b.getAttribute("data-cat"));
  });
  renderAm("all");

  /* ---------------- payment planner ---------------- */
  function money(n) {
    if (!isFinite(n)) return "–";
    var a = Math.abs(n);
    if (a >= 1e7) return "PKR " + (n / 1e7).toFixed(a >= 1e9 ? 0 : 2).replace(/\.?0+$/, "") + " crore";
    if (a >= 1e5) return "PKR " + (n / 1e5).toFixed(2).replace(/\.?0+$/, "") + " lakh";
    return "PKR " + num(n);
  }
  S.money = money;
  var payState = null, lastKey = "";
  function calc() {
    var raw = parseFloat(String($("payPrice").value).replace(/[^0-9.]/g, "")), unit = +$("payUnit").value;
    var price = raw * unit, down = +$("payDown").value, years = +$("payYears").value, freq = +$("payFreq").value, poss = +$("payPoss").value;
    var out = $("payOut");
    if (!(price > 0)) { out.innerHTML = '<p class="lead">Enter a price to see the plan.</p>'; payState = null; lastKey = ""; return; }
    if (down + poss >= 100) poss = Math.max(0, 100 - down);
    // A blur after typing fires "change" with nothing new; re-drawing then would swallow the click on "Add".
    var key = [price, down, years, freq, poss].join("|");
    if (key === lastKey && payState) return;
    lastKey = key;
    var n = years * freq, b = price * down / 100, z = price * poss / 100, inst = price - b - z, each = n ? inst / n : 0;
    var everyLabel = freq === 12 ? "month" : freq === 4 ? "quarter" : "6 months";
    payState = { price: price, down: down, years: years, freq: freq, poss: poss, n: n, each: each, b: b, z: z };
    // chart: booking, n instalments, possession; with a running total
    var W = 600, H = 150, pad = 8, bars = n + 2, bw = (W - pad * 2) / bars, max = Math.max(b, each, z) || 1, s = "", run = 0, pts = [];
    var amounts = [b].concat(Array(n).fill(each)).concat([z]);
    amounts.forEach(function (v, i) {
      var h = Math.max(v > 0 ? 2 : 0, (H - 40) * v / max), x = pad + i * bw, col = i === 0 ? "#1f1e1b" : i === bars - 1 ? "#b4976a" : "#9fb7c3";
      s += '<rect x="' + (x + bw * 0.15).toFixed(1) + '" y="' + (H - 18 - h).toFixed(1) + '" width="' + Math.max(1, bw * 0.7).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + col + '"/>';
      run += v; pts.push((x + bw / 2).toFixed(1) + "," + (H - 18 - (H - 40) * run / price).toFixed(1));
    });
    s += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#2b6f8f" stroke-width="1.5" stroke-dasharray="3 3"/>';
    for (var y = 1; y <= years; y++) { var xx = pad + (1 + y * freq) * bw - bw / 2; s += '<text x="' + xx.toFixed(1) + '" y="' + (H - 4) + '" font-size="10" text-anchor="middle" fill="#8a857b">Yr ' + y + "</text>"; }
    s += '<text x="' + (pad + bw / 2) + '" y="' + (H - 4) + '" font-size="10" text-anchor="middle" fill="#8a857b">Now</text>';
    var sched = '<tr><td>On booking</td><td>' + money(b) + "</td></tr>";
    for (var i = 1; i <= n; i++) sched += "<tr><td>Instalment " + i + " · month " + Math.round(i * 12 / freq) + "</td><td>" + money(each) + "</td></tr>";
    if (z > 0) sched += "<tr><td>On possession</td><td>" + money(z) + "</td></tr>";
    out.innerHTML =
      '<div class="pay__cards"><div><span>Booking · ' + down + "%</span><b>" + money(b) + "</b></div><div><span>" + n + " instalments</span><b>" + money(each) + "</b><small>every " + everyLabel + "</small></div><div><span>On possession · " + poss + "%</span><b>" + money(z) + "</b></div><div><span>Total</span><b>" + money(price) + "</b><small>over " + years + " years + handover</small></div></div>" +
      '<svg class="pay__chart" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="Payments over time">' + s + "</svg>" +
      '<div class="pay__legend"><span><i style="background:#1f1e1b"></i>Booking</span><span><i style="background:#9fb7c3"></i>Instalments</span><span><i style="background:#b4976a"></i>On possession</span><span><i style="background:none;border-top:2px dashed #2b6f8f;height:0;width:1rem"></i>Paid so far</span></div>' +
      '<details class="pay__sched"><summary>Full schedule (' + (n + 1 + (z > 0 ? 1 : 0)) + " payments)</summary><table>" + sched + "</table></details>" +
      '<div class="pay__use"><p>An estimate to help you plan, not an offer. Somerset\'s own plan comes with the price list.</p><button type="button" class="sbtn sbtn--solid" id="payUse">Add to my registration</button></div>';
  }
  S.planText = function () {
    if (!payState) return "";
    var p = payState;
    return money(p.price) + ": " + p.down + "% booking (" + money(p.b) + "), " + p.n + " × " + money(p.each) + " over " + p.years + " years, " + p.poss + "% on possession";
  };
  $("payPrice").addEventListener("input", calc);
  ["payUnit", "payDown", "payYears", "payFreq", "payPoss"].forEach(function (id) { $(id).addEventListener("change", calc); });
  $("payOut").addEventListener("click", function (e) {
    if (e.target.id !== "payUse") return;
    emit("somerset:plan-estimate", S.planText());
    e.target.textContent = "Added ✓";
    setTimeout(function () { $("register").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }, 350);
  });
  calc();

  /* ---------------- location ---------------- */
  var LOC = [["Do Darya restaurants", "5 min"], ["DHA Creek Club", "10–15 min"], ["Sea View & Clifton Beach", "10–15 min"], ["Dolmen Mall Clifton", "15–20 min"], ["I.I. Chundrigar Road (business district)", "30–40 min"], ["Jinnah International Airport", "35–45 min"]];
  $("locList").innerHTML = LOC.map(function (l) { return "<li><span>" + esc(l[0]) + "</span><b>" + l[1] + "</b></li>"; }).join("");

  /* ---------------- views: pre-rendered panoramas ----------------
     27 images (3 levels × 3 directions × 3 times) rendered from the same
     model as the 3D scenes, so the view works on any phone, with or without
     WebGL. Two stacked images crossfade; dragging slides the panorama. */
  var vA = $("viewA"), vB = $("viewB"), stage = $("viewStage"), hint = $("viewHint");
  var VIEW = { lvl: 24, dir: "sea", time: "sunset" };
  var START = { sea: 62, coast: 30, city: 50 };      // where each panorama opens, % across
  var DIRWORD = { sea: "the Arabian Sea", coast: "the coastline", city: "the city" };
  var TIMEWORD = { day: "by day", sunset: "at sunset", night: "at night" };
  var pan = START.sea, front = vA, back = vB, want = "";
  function viewSrc(o) { return "views/" + o.dir + "-" + o.time + "-" + o.lvl + ".webp"; }
  function zoneFor(l) { var z = ZONES.filter(function (x) { return l >= x.from && l <= x.to; })[0]; return z ? z.name : "Residences"; }
  function setPan(p) { pan = Math.max(0, Math.min(100, p)); vA.style.objectPosition = vB.style.objectPosition = pan + "% 50%"; }
  function preload(o) { var i = new Image(); i.decoding = "async"; i.src = viewSrc(o); }
  function showView(o, keepPan) {
    var src = viewSrc(o);
    want = src;
    $("viewZone").textContent = "Level " + o.lvl + " · " + zoneFor(o.lvl);
    if (!keepPan) setPan(START[o.dir]);
    stage.classList.add("is-loading");
    back.onload = function () {
      if (back.getAttribute("src") !== want) return;
      back.alt = "View of " + DIRWORD[o.dir] + " " + TIMEWORD[o.time] + " from level " + o.lvl + " of Somerset Towers";
      back.setAttribute("aria-hidden", "false"); front.setAttribute("aria-hidden", "true"); front.alt = "";
      back.classList.add("is-on"); front.classList.toggle("is-on", false);
      var t = front; front = back; back = t;
      stage.classList.toggle("is-loading", false);
      // warm the cache with the other times of day for this spot
      ["day", "sunset", "night"].forEach(function (tm) { if (tm !== o.time) preload({ lvl: o.lvl, dir: o.dir, time: tm }); });
    };
    back.onerror = function () { stage.classList.toggle("is-loading", false); };
    back.src = src;
  }
  $$(".views__seg").forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      $$("button", g).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      var dirChange = b.hasAttribute("data-dir");
      if (b.hasAttribute("data-vlvl")) VIEW.lvl = +b.getAttribute("data-vlvl");
      if (dirChange) VIEW.dir = b.getAttribute("data-dir");
      if (b.hasAttribute("data-vtime")) VIEW.time = b.getAttribute("data-vtime");
      showView(VIEW, !dirChange);
    });
    // fetch on hover/focus so the swap feels instant
    ["pointerover", "focusin"].forEach(function (ev) {
      g.addEventListener(ev, function (e) {
        var b = e.target.closest && e.target.closest("button"); if (!b) return;
        var o = { lvl: VIEW.lvl, dir: VIEW.dir, time: VIEW.time };
        if (b.hasAttribute("data-vlvl")) o.lvl = +b.getAttribute("data-vlvl");
        if (b.hasAttribute("data-dir")) o.dir = b.getAttribute("data-dir");
        if (b.hasAttribute("data-vtime")) o.time = b.getAttribute("data-vtime");
        preload(o);
      });
    });
  });
  $$(".views__seg button").forEach(function (x) { x.setAttribute("aria-pressed", x.classList.contains("is-on") ? "true" : "false"); });
  // drag (mouse or touch) and arrow keys slide the panorama
  (function () {
    var down = false, sx = 0, sp = 0, moved = false;
    function hidden() { return Math.max(1, vA.clientHeight * 2.4 - vA.clientWidth); }  // px of panorama off-screen
    function gone() { hint.classList.add("is-gone"); }
    stage.addEventListener("pointerdown", function (e) {
      if (!e.target.closest(".views__pano")) return;
      down = true; moved = false; sx = e.clientX; sp = pan;
      stage.classList.add("is-drag");
    });
    addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (Math.abs(dx) > 3 && !moved) { moved = true; gone(); }
      setPan(sp - dx / hidden() * 100);
    }, { passive: true });
    function up() { down = false; stage.classList.toggle("is-drag", false); }
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    stage.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault(); gone();
      setPan(pan + (e.key === "ArrowLeft" ? -6 : 6));
    });
  })();
  setPan(pan);

  /* ---------------- nav highlight ---------------- */
  var links = $$(".stnav__links a[href^='#']");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("href") === "#" + en.target.id); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) io.observe(s); });
  }

  /* ---------------- brochure ---------------- */
  $("brochureBtn").addEventListener("click", function () {
    var shot = "";
    try { shot = (window.SomersetScene && window.SomersetScene.snapshot()) || ""; } catch (e) { shot = ""; }
    var h = '<div class="bro">';
    h += '<section class="bro__page bro__cover"><div><p class="bro__k">Karachi waterfront</p><p class="bro__t">SOMERSET TOWERS</p></div>' + (shot ? '<img src="' + shot + '" alt="">' : "") +
      "<div><p>Twin residential towers on the Arabian Sea, joined by a sky bridge. Studio, one, two and three bedroom residences. 2 towers · 46 levels · 6 homes per floor · 60+ amenities.</p><p>Presented by Adeel Rahman · WhatsApp +1 613 408 3945 · crabbyai.github.io/mus/somerset/</p></div></section>";
    P.list.forEach(function (p) {
      var a = P.area(p);
      h += '<section class="bro__page"><p class="bro__k">Type ' + p.code + " · " + esc(p.zone) + "</p><h2>" + esc(p.long) + '</h2><div class="bro__plan">' + P.svg(p) + "</div><table><tr><td>Suite area</td><td>" + num(a.suite) + " sq ft (" + a.suiteM + " m²)</td></tr><tr><td>Balcony</td><td>" + num(a.balcony) + " sq ft (" + a.balconyM + " m²)</td></tr><tr><th>Total area</th><th>" + num(a.total) + " sq ft (" + a.totalM + " m²)</th></tr><tr><td>Levels</td><td>" + p.levels.replace(/L/g, "") + "</td></tr></table></section>";
    });
    h += '<section class="bro__page"><p class="bro__k">Amenities</p><h2>Everything, without leaving home</h2><div class="bro__grid">' + AM.map(function (x) { return "<p><strong>" + esc(x[1]) + "</strong> · " + esc(x[2]) + "</p>"; }).join("") + "</div></section>";
    h += '<section class="bro__page"><p class="bro__k">Location</p><table>' + LOC.map(function (l) { return "<tr><td>" + esc(l[0]) + "</td><td>" + l[1] + "</td></tr>"; }).join("") + "</table><p>Concept design. Images are computer-generated; plans, areas and amenities are indicative and may change.</p></section></div>";
    $("brochure").innerHTML = h;
    document.body.classList.add("printing");
    var done = function () { document.body.classList.remove("printing"); removeEventListener("afterprint", done); };
    addEventListener("afterprint", done);
    setTimeout(function () { window.print(); setTimeout(done, 1500); }, 60);
  });
})();
