/* ============================================================
   SOMERSET TOWERS — page interactions (no 3D here; see scene.js)
   ------------------------------------------------------------
   Data for the levels, the four residences and the amenities lives
   here and is shared with scene.js through window.Somerset, so the
   3D explorer and the floor-plan viewer read the same numbers as
   the lists and cards.
   ============================================================ */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Zodiac glyphs drawn as paths, so they look the same on every phone
     (the font characters turn into coloured emoji on some devices). */
  var GLYPH = {
    Aries: "M12 21V9M12 9C12 5 9.5 3 7 3S3 5 3 7.5 4.8 11 7 11M12 9c0-4 2.5-6 5-6s4 2 4 4.5-1.8 3.5-4 3.5",
    Taurus: "M12 21a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM4 3c0 4.5 3.5 8 8 8s8-3.5 8-8",
    Gemini: "M4 3c4 1.6 12 1.6 16 0M4 21c4-1.6 12-1.6 16 0M8.5 4.3v15.4M15.5 4.3v15.4",
    Cancer: "M20 8.5C18.5 5.5 15.5 4 12 4 7.5 4 4 6 4 9M4 15.5C5.5 18.5 8.5 20 12 20c4.5 0 8-2 8-5M7 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM17 17.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
    Leo: "M7 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM10 16c0-5-3-7-3-9.5a4.5 4.5 0 0 1 9 0c0 3.5-3 6-3 10 0 2.2 1.8 4 4 4 1.7 0 3-1.2 3-2.5",
    Virgo: "M3 5c1.5 0 2.5 1 2.5 3v12M5.5 8c0-2 1-3 2.5-3s2.5 1 2.5 3v12M10.5 8c0-2 1-3 2.5-3s2.5 1 2.5 3v8c0 3 1.5 5 4.5 5M15.5 15.5c1.5-2 5-2.5 5 .5s-3 4-5 3",
    Libra: "M3 20h18M3 16h5.5a4.5 4.5 0 1 1 7 0H21",
    Scorpio: "M3 5c1.5 0 2.5 1 2.5 3v12M5.5 8c0-2 1-3 2.5-3s2.5 1 2.5 3v12M10.5 8c0-2 1-3 2.5-3s2.5 1 2.5 3v10c0 1.4.8 2 2 2h3.5M18.5 17.5 21 20l-2.5 2.5",
    Sagittarius: "M4 20 20 4M12 4h8v8M7 11l6 6",
    Capricorn: "M3 5c2 0 3 2 3 5v9M6 10c0-3 1.8-5 4-5s3.5 2 3.5 5c0 4 .5 7 2.5 9M13.5 14c1-2 3-3 5-2.6 2 .5 2.8 2.4 2.3 4.2-.6 2-3 3-5 2.2",
    Aquarius: "M3 10l3-3 3 3 3-3 3 3 3-3 3 3M3 17l3-3 3 3 3-3 3 3 3-3 3 3",
    Pisces: "M5 3c3 3 4 6 4 9s-1 6-4 9M19 3c-3 3-4 6-4 9s1 6 4 9M7 12h10"
  };
  function ico(star, cls) { return '<svg class="zg' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + GLYPH[star] + '"/></svg>'; }

  /* ---------------- levels (concept) ---------------- */
  var ZONES = [
    { id: "crown", name: "Celestial Crown", lv: "L43–46", from: 43, to: 46, color: "#ffe3a3",
      text: "The top of each tower, lit gold at night. Built for watching the sky and the city.",
      items: ["Stargazing terrace", "Telescope room", "Sky dining", "Sunset deck", "Private event lounge", "Helipad-ready roof"] },
    { id: "leo", name: "Leo residences", lv: "L32–42", from: 32, to: 42, color: "#ffb86b",
      text: "Three-bedroom homes on the upper floors, with wraparound balconies and the widest sea views.",
      items: ["3 bed residences", "Family lounge in every home", "Maid's room and laundry", "Two lifts per floor"] },
    { id: "orion", name: "Orion Sky Bridge", lv: "L31", from: 31, to: 31, color: "#7ff3ff",
      text: "The bridge between Castor and Pollux: city on one side, sea on the other.",
      items: ["Sky lounge and café", "Private cinema", "Open-air deck", "Glass-floor walkway", "Library lounge", "Games room"] },
    { id: "gemini", name: "Gemini residences", lv: "L19–30", from: 19, to: 30, color: "#c9a7ff",
      text: "Two-bedroom homes, both bedrooms with their own bathroom, living room on the balcony.",
      items: ["2 bed residences", "En-suite bedrooms", "Sea-facing living rooms", "Smart-home wiring"] },
    { id: "lyra", name: "Lyra Wellness", lv: "L17–18", from: 17, to: 18, color: "#ff8fd8",
      text: "Two floors of wellness halfway up the tower, with separate spa areas for men and women.",
      items: ["Sea-view gym", "Yoga and meditation studio", "Steam, sauna and jacuzzi", "Massage rooms", "Ladies' gym", "Physio room"] },
    { id: "taurus", name: "Aries & Taurus residences", lv: "L5–16", from: 5, to: 16, color: "#9fb4ff",
      text: "Studios and one-bedroom homes on the lower residential floors, easy to live in and easy to let.",
      items: ["Studios", "1 bed residences", "Furnished-ready layouts", "Concierge letting help"] },
    { id: "aquarius", name: "Aquarius Deck", lv: "L4", from: 4, to: 4, color: "#5ee8ff",
      text: "The podium roof: pools, gardens and courts in the open air, facing the sea.",
      items: ["Infinity pool", "Lap pool", "Kids' splash pad", "Padel courts", "Jogging track", "Barbecue terraces"] },
    { id: "podium", name: "Podium & lobby", lv: "G–L3", from: 0, to: 3, color: "#e9c27a",
      text: "A double-height lobby, shops and cafés, prayer halls and parking.",
      items: ["Grand lobby and concierge", "Retail and cafés", "Supermarket", "Prayer halls", "Kids' club", "Parking with EV charging"] }
  ];

  /* ---------------- residences (concept layouts, feet) ----------------
     Each room: [name, kind, x, y, w, h]. Balconies face y = 0 (the sea). */
  var PLANS = [
    { id: "studio", sign: "♈︎", star: "Aries", name: "Studio", beds: 0, baths: 1, w: 20, h: 26, area: 520,
      text: "One open room that sleeps and lives, a kitchenette and a full bathroom, with the bed by the balcony glass.",
      best: "First homes, students' parents buying ahead, and short lets.",
      rooms: [["Balcony", "out", 0, 0, 20, 5], ["Living & sleeping", "live", 0, 5, 14, 13], ["Kitchenette", "kit", 14, 5, 6, 8], ["Wardrobe", "svc", 14, 13, 6, 5], ["Bathroom", "bath", 0, 18, 8, 8], ["Entry", "svc", 8, 18, 12, 8]] },
    { id: "one", sign: "♉︎", star: "Taurus", name: "1 bed", beds: 1, baths: 1, w: 25, h: 34, area: 850,
      text: "Living, dining and the bedroom all open to the balcony. The bedroom has its own bathroom and a walk-in closet.",
      best: "Young couples, professionals, and investors who want steady rent.",
      rooms: [["Balcony", "out", 0, 0, 25, 5], ["Living & dining", "live", 0, 5, 15, 15], ["Bedroom", "bed", 15, 5, 10, 15], ["Kitchen", "kit", 0, 20, 9, 14], ["Foyer", "svc", 9, 20, 6, 14], ["En-suite", "bath", 15, 20, 10, 7], ["Walk-in closet", "svc", 15, 27, 10, 7]] },
    { id: "two", sign: "♊︎", star: "Gemini", name: "2 bed", beds: 2, baths: 2, w: 36, h: 37.5, area: 1350,
      text: "Two bedrooms, each with a bathroom, a separate dining area and a kitchen big enough to cook in.",
      best: "Small families and buyers who want a guest room or a home office.",
      rooms: [["Balcony", "out", 0, 0, 36, 6], ["Living", "live", 0, 6, 16, 15], ["Dining", "live", 16, 6, 8, 15], ["Bedroom 2", "bed", 24, 6, 12, 15], ["Kitchen", "kit", 0, 21, 10, 16.5], ["Foyer", "svc", 10, 21, 6, 16.5], ["Main bedroom", "bed", 16, 21, 14, 16.5], ["En-suite", "bath", 30, 21, 6, 8], ["Bathroom 2", "bath", 30, 29, 6, 8.5]] },
    { id: "three", sign: "♌︎", star: "Leo", name: "3 bed", beds: 3, baths: 3, w: 42, h: 46.5, area: 1950,
      text: "A full family home in the sky: living, dining and a separate family lounge, three en-suite bedrooms, a maid's room and laundry.",
      best: "Families moving up, and overseas buyers who want a Karachi base.",
      rooms: [["Balcony", "out", 0, 0, 42, 6.5], ["Living", "live", 0, 6.5, 18, 16], ["Dining", "live", 18, 6.5, 10, 16], ["Bedroom 2", "bed", 28, 6.5, 14, 16], ["Kitchen", "kit", 0, 22.5, 12, 12], ["Family lounge", "live", 12, 22.5, 16, 12], ["Bath 2", "bath", 28, 22.5, 6, 12], ["Bath 3", "bath", 34, 22.5, 8, 12], ["Maid's room", "svc", 0, 34.5, 8, 12], ["Laundry", "svc", 8, 34.5, 4, 12], ["Main bedroom", "bed", 12, 34.5, 16, 12], ["En-suite", "bath", 28, 34.5, 6, 12], ["Bedroom 3", "bed", 34, 34.5, 8, 12]] }
  ];
  var KIND = { out: ["#2fd4c0", "Outdoor"], live: ["#e9c27a", "Living"], bed: ["#9b7bff", "Bedroom"], kit: ["#ff9f5a", "Kitchen"], bath: ["#5ed0ff", "Bathroom"], svc: ["#8a86a8", "Service"] };

  window.Somerset = { zones: ZONES, plans: PLANS, kinds: KIND, glyphs: GLYPH };

  /* ---------------- counters ---------------- */
  var counted = false;
  function countUp() {
    if (counted || REDUCED) return; counted = true;
    Array.prototype.forEach.call(document.querySelectorAll("[data-count]"), function (el) {
      var to = +el.getAttribute("data-count"), plus = el.hasAttribute("data-plus"), t0 = performance.now();
      (function step(t) { var k = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v + (plus && k === 1 ? "+" : ""); if (k < 1) requestAnimationFrame(step); })(t0);
    });
  }
  var facts = document.querySelector(".facts");
  if (facts && "IntersectionObserver" in window) new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { countUp(); o.disconnect(); } }, { threshold: .4 }).observe(facts);

  /* ---------------- tilt (3D cards) ---------------- */
  if (!REDUCED && matchMedia("(pointer: fine)").matches) {
    document.addEventListener("pointermove", function (e) {
      var c = e.target.closest && e.target.closest(".tilt");
      document.querySelectorAll(".tilt.is-tilt").forEach(function (x) { if (x !== c) { x.style.transform = ""; x.classList.remove("is-tilt"); } });
      if (!c) return;
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      c.style.transform = "rotateY(" + (x * 12).toFixed(2) + "deg) rotateX(" + (-y * 10).toFixed(2) + "deg)";
      c.classList.add("is-tilt");
    });
  }

  /* ---------------- explorer list ---------------- */
  var zonesEl = $("zones"), zoneInfo = $("zoneInfo");
  zonesEl.innerHTML = ZONES.map(function (z) {
    return '<li><button type="button" data-zone="' + z.id + '"><i style="color:' + z.color + ";background:" + z.color + '"></i><em>' + esc(z.name) + "</em><span>" + z.lv + "</span></button></li>";
  }).join("");
  function selectZone(id, fromScene) {
    var z = ZONES.filter(function (x) { return x.id === id; })[0]; if (!z) return;
    Array.prototype.forEach.call(zonesEl.querySelectorAll("button"), function (b) { b.classList.toggle("is-on", b.getAttribute("data-zone") === id); });
    zoneInfo.innerHTML = "<h3>" + esc(z.name) + '</h3><p class="zone__lv">' + z.lv + " · both towers</p><p>" + esc(z.text) + "</p><ul>" + z.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>";
    if (!fromScene) document.dispatchEvent(new CustomEvent("somerset:zone", { detail: id }));
  }
  zonesEl.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) selectZone(b.getAttribute("data-zone")); });
  document.addEventListener("somerset:pick", function (e) { selectZone(e.detail, true); });
  selectZone("orion", true);

  /* ---------------- residences ---------------- */
  var cur = PLANS[2], curRoom = null, view = "2d";
  var tabs = $("resTabs");
  tabs.innerHTML = PLANS.map(function (p) {
    return '<button type="button" role="tab" data-plan="' + p.id + '" aria-selected="false"><b>' + ico(p.star) + "</b>" + esc(p.name) + "<small>" + p.star + " · ~" + p.area.toLocaleString("en-US") + " sq ft</small></button>";
  }).join("");
  tabs.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) showPlan(b.getAttribute("data-plan")); });

  function svgPlan(p) {
    var pad = 4, W = p.w + pad * 2, H = p.h + pad * 2 + 2;
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + (-pad) + " " + (-pad - 2) + " " + W + " " + H + '">';
    s += '<text x="' + p.w / 2 + '" y="-3.2" class="d">▲ sea view</text>';
    p.rooms.forEach(function (r, i) {
      var c = KIND[r[1]][0];
      s += '<rect class="rm" data-i="' + i + '" x="' + r[2] + '" y="' + r[3] + '" width="' + r[4] + '" height="' + r[5] + '" fill="' + c + '" fill-opacity="' + (r[1] === "out" ? .35 : .55) + '" rx=".3"><title>' + esc(r[0]) + "</title></rect>";
      var small = r[4] < 7 || r[5] < 6;
      s += '<text x="' + (r[2] + r[4] / 2) + '" y="' + (r[3] + r[5] / 2 - (small ? 0 : .3)) + '"' + (small ? ' style="font-size:.85px"' : "") + ">" + esc(r[0]) + "</text>";
      if (!small) s += '<text class="d" x="' + (r[2] + r[4] / 2) + '" y="' + (r[3] + r[5] / 2 + 1.3) + '">' + Math.round(r[4]) + "′ × " + Math.round(r[5]) + "′</text>";
    });
    s += '<line class="dim" x1="0" x2="' + p.w + '" y1="' + (p.h + 1.6) + '" y2="' + (p.h + 1.6) + '"/><text class="dimt" x="' + p.w / 2 + '" y="' + (p.h + 3.1) + '" text-anchor="middle">' + p.w + " ft</text>";
    return s + "</svg>";
  }
  function info(p) {
    return "<h3><small>" + ico(p.star) + " " + p.star + " residence</small>" + esc(p.name === "Studio" ? "Studio" : p.name + "room") + "</h3>" +
      '<div class="res__kv"><div><span>Approx. area</span><b>' + p.area.toLocaleString("en-US") + ' sq ft</b></div><div><span>Bedrooms</span><b>' + (p.beds || "Studio") + "</b></div>" +
      "<div><span>Bathrooms</span><b>" + p.baths + "</b></div><div><span>Tower floors</span><b>" + ({ studio: "L5–16", one: "L5–16", two: "L19–30", three: "L32–42" })[p.id] + "</b></div></div>" +
      "<p>" + esc(p.text) + "</p><p><strong>Suits:</strong> " + esc(p.best) + "</p>" +
      '<ul class="res__rooms">' + p.rooms.map(function (r, i) { return '<li><button type="button" data-room="' + i + '"><i style="background:' + KIND[r[1]][0] + '"></i>' + esc(r[0]) + "</button></li>"; }).join("") + "</ul>" +
      '<a class="sbtn sbtn--gold" href="#register" data-want="' + esc(p.name) + '">Register interest in a ' + esc(p.name) + "</a>";
  }
  function pickRoom(i) {
    curRoom = i;
    Array.prototype.forEach.call(document.querySelectorAll("#planSVG .rm"), function (r) { r.classList.toggle("is-on", +r.getAttribute("data-i") === i); });
    Array.prototype.forEach.call(document.querySelectorAll("#resInfo [data-room]"), function (b) { b.classList.toggle("is-on", +b.getAttribute("data-room") === i); });
    document.dispatchEvent(new CustomEvent("somerset:room", { detail: i }));
  }
  function showPlan(id) {
    cur = PLANS.filter(function (p) { return p.id === id; })[0] || PLANS[0];
    Array.prototype.forEach.call(tabs.querySelectorAll("button"), function (b) { var on = b.getAttribute("data-plan") === cur.id; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on); });
    var host = $("planSVG"); host.outerHTML = svgPlan(cur).replace("<svg ", '<svg id="planSVG" class="plan2d" role="img" aria-label="' + esc(cur.name) + ' floor plan" ' + (view === "3d" ? "hidden " : ""));
    $("resInfo").innerHTML = info(cur);
    curRoom = null;
    document.dispatchEvent(new CustomEvent("somerset:plan", { detail: cur.id }));
  }
  document.addEventListener("click", function (e) {
    var r = e.target.closest("#planSVG .rm, #resInfo [data-room]");
    if (r) pickRoom(+(r.getAttribute("data-i") || r.getAttribute("data-room")));
    var w = e.target.closest("[data-want]");
    if (w) setUnit(w.getAttribute("data-want"));
  });
  var viewBox = document.querySelector(".res__view");
  viewBox.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    view = b.getAttribute("data-view");
    Array.prototype.forEach.call(viewBox.querySelectorAll("button"), function (x) { var on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on); });
    $("planSVG").toggleAttribute("hidden", view === "3d");
    $("planGL").toggleAttribute("hidden", view !== "3d");
    document.dispatchEvent(new CustomEvent("somerset:view", { detail: view }));
  });
  document.addEventListener("somerset:roompick", function (e) { pickRoom(e.detail); });
  window.Somerset.current = function () { return cur; };
  window.Somerset.room = function () { return curRoom; };
  showPlan("two");

  // size comparison bars
  var max = PLANS[PLANS.length - 1].area;
  $("resCompare").innerHTML = PLANS.map(function (p) {
    return '<div><div class="bar" style="height:' + Math.round(40 + 110 * p.area / max) + 'px"></div><b>' + esc(p.name) + "</b><span>~" + p.area.toLocaleString("en-US") + " sq ft</span></div>";
  }).join("");

  /* ---------------- amenities ---------------- */
  var AM = [
    ["water", "🏊", "Sea-facing infinity pool", "An edge pool on the Aquarius Deck that seems to run into the sea.", "Aquarius Deck"],
    ["water", "🏊‍♂️", "Lap pool", "25 metres for proper swimming, away from the splash.", "Aquarius Deck"],
    ["water", "💦", "Kids' splash pad", "Fountains and shallow water, in view of the parents' loungers.", "Aquarius Deck"],
    ["water", "🛁", "Jacuzzi and plunge pools", "Warm and cold pools beside the spa.", "Lyra Wellness"],
    ["well", "🏋️", "Sea-view gym", "Cardio by the windows, weights, functional training and trainers on call.", "Lyra Wellness"],
    ["well", "🧘", "Yoga and meditation studio", "A quiet studio and an open-air deck for sunrise classes.", "Lyra Wellness"],
    ["well", "♨️", "Steam and sauna", "Separate areas for men and women.", "Lyra Wellness"],
    ["well", "💆", "Spa and massage rooms", "Treatment rooms and a relaxation lounge.", "Lyra Wellness"],
    ["well", "🚺", "Ladies-only gym", "A private gym and studio for women.", "Lyra Wellness"],
    ["well", "🩺", "Clinic and physio room", "A visiting doctor and physiotherapy on site.", "Podium"],
    ["family", "🧸", "Kids' club", "Indoor play, crafts and a soft-play room, supervised.", "Podium"],
    ["family", "🛝", "Outdoor playground", "Shaded play equipment in the podium garden.", "Aquarius Deck"],
    ["family", "👶", "Daycare space", "A space for a daycare operator inside the building.", "Podium"],
    ["family", "🎮", "Teens' games lounge", "Gaming, table tennis and snooker.", "Orion Sky Bridge"],
    ["family", "🍖", "Barbecue terraces", "Bookable family terraces with grills.", "Aquarius Deck"],
    ["family", "🎉", "Community hall", "For weddings, dholkis, birthdays and Eid gatherings.", "Podium"],
    ["sky", "🌉", "Orion Sky Bridge", "A lounge and café on the bridge between the two towers.", "L31", 1],
    ["sky", "🔭", "Rooftop observatory", "A telescope room and guided stargazing nights.", "Celestial Crown", 1],
    ["sky", "🌌", "Stargazing terrace", "Low-light loungers at the top of each tower.", "Celestial Crown", 1],
    ["sky", "🍽️", "Sky dining", "A restaurant at the crown with city and sea on both sides.", "Celestial Crown", 1],
    ["sky", "🌅", "Sunset deck", "A west-facing deck for the evening breeze.", "Celestial Crown"],
    ["sky", "🪟", "Glass-floor walkway", "A walkway on the bridge with the sea far below.", "L31", 1],
    ["sport", "🎾", "Padel courts", "Two covered courts, floodlit at night.", "Aquarius Deck"],
    ["sport", "🏸", "Squash and badminton", "Indoor courts for year-round play.", "Podium"],
    ["sport", "🏀", "Half-court basketball", "A multi-sport court on the podium roof.", "Aquarius Deck"],
    ["sport", "🏃", "Jogging track", "A loop around the podium garden, plus the seafront close by.", "Aquarius Deck"],
    ["sport", "🚴", "Bike storage and repair", "Secure bike rooms with a repair stand.", "Podium"],
    ["daily", "🛎️", "Grand lobby and concierge", "A double-height lobby with a concierge desk around the clock.", "Podium"],
    ["daily", "🕌", "Prayer halls", "Separate prayer halls for men and women, with wudu areas.", "Podium"],
    ["daily", "🛒", "Supermarket", "Groceries and essentials downstairs.", "Podium"],
    ["daily", "☕", "Cafés and restaurants", "On the podium and up on the sky bridge.", "Podium"],
    ["daily", "🛍️", "Retail podium", "Shops, a pharmacy, a salon and a dry cleaner.", "Podium"],
    ["daily", "💼", "Co-working and meeting rooms", "Desks, private booths and bookable meeting rooms.", "Orion Sky Bridge"],
    ["daily", "🎬", "Private cinema", "A small screening room to book for family nights.", "Orion Sky Bridge"],
    ["daily", "📚", "Library lounge", "Books, newspapers and a quiet reading room.", "Orion Sky Bridge"],
    ["daily", "🧺", "Laundry and housekeeping", "On-call cleaning and laundry service.", "Podium"],
    ["daily", "📦", "Parcel room", "Smart lockers so deliveries wait for you.", "Podium"],
    ["safe", "🛡️", "24/7 security", "Guarded gates, CCTV and patrols around the clock.", "Whole site"],
    ["safe", "🔑", "Smart access", "Card and phone access to lifts and floors, with video intercom.", "Whole site"],
    ["safe", "🚗", "Parking and valet", "Multi-level parking, valet at the lobby and EV charging.", "Podium"],
    ["safe", "🛗", "Fast lifts", "High-speed lifts with destination control, plus service lifts.", "Both towers"],
    ["safe", "⚡", "Full power backup", "Generators for every home and common area.", "Whole site"],
    ["safe", "💧", "Water treatment and storage", "A filtration plant and large storage tanks.", "Whole site"],
    ["safe", "🔥", "Fire safety", "Sprinklers, pressurised stairs and refuge floors.", "Both towers"],
    ["safe", "📱", "Building app", "Book amenities, pay service charges, call maintenance.", "Whole site"],
    ["safe", "🧰", "On-site maintenance", "A resident team for repairs and upkeep.", "Whole site"],
    ["green", "☀️", "Solar canopies", "Solar panels on the roofs and car-park canopies.", "Crown and podium"],
    ["green", "🪴", "Sky gardens", "Planted terraces every few floors for shade and air.", "Both towers", 1],
    ["green", "🌬️", "Breeze-led design", "Towers turned to catch the sea breeze and cut the heat.", "Both towers", 1],
    ["green", "🧊", "Heat-control glass", "Double-glazed façades to keep homes cool.", "Both towers"],
    ["green", "♻️", "Waste sorting", "Recycling on every floor.", "Whole site"],
    ["green", "🌧️", "Rainwater harvesting", "Monsoon water stored for the gardens.", "Whole site"],
    ["family", "🐾", "Pet park", "A small fenced run for dogs and cats.", "Aquarius Deck"],
    ["sky", "🎆", "Celebration roof", "A rooftop for New Year and Independence Day fireworks.", "Celestial Crown"],
    ["daily", "🚌", "Shuttle service", "A shuttle to nearby schools, malls and the beach.", "Podium"],
    ["daily", "🧑‍🍳", "Show kitchen", "A demonstration kitchen for cooking classes and dawats.", "Orion Sky Bridge"],
    ["well", "🧖", "Salt room", "A calm salt therapy room in the spa.", "Lyra Wellness"],
    ["sport", "🏓", "Table tennis and snooker", "In the games lounge on the sky bridge.", "Orion Sky Bridge"],
    ["water", "🌊", "Seafront promenade access", "A walking route from the towers to the seafront, subject to site.", "Site"],
    ["safe", "🏥", "First-aid room", "First aid and a defibrillator on every amenity deck.", "Whole site"],
    ["green", "🔌", "EV-ready parking", "Charging points with room to add more.", "Podium"]
  ];
  var CATS = [["all", "All"], ["water", "Pools & water"], ["well", "Wellness"], ["family", "Family"], ["sky", "Sky & stars"], ["sport", "Sport"], ["daily", "Everyday"], ["safe", "Services & safety"], ["green", "Green"]];
  $("amenFilters").innerHTML = CATS.map(function (c, i) { return '<button type="button" data-cat="' + c[0] + '"' + (i ? "" : ' class="is-on"') + ">" + c[1] + (c[0] === "all" ? " (" + AM.length + ")" : "") + "</button>"; }).join("");
  function renderAm(cat) {
    $("amenGrid").innerHTML = AM.filter(function (a) { return cat === "all" || a[0] === cat; }).map(function (a) {
      return '<article class="am tilt' + (a[5] ? " is-new" : "") + '"><span class="am__orb" aria-hidden="true">' + a[1] + "</span><h3>" + esc(a[2]) + "</h3><p>" + esc(a[3]) + '</p><span class="am__deck">' + esc(a[4]) + "</span></article>";
    }).join("");
  }
  $("amenFilters").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    Array.prototype.forEach.call(this.querySelectorAll("button"), function (x) { x.classList.toggle("is-on", x === b); });
    renderAm(b.getAttribute("data-cat"));
  });
  renderAm("all");

  /* ---------------- zodiac ---------------- */
  var SIGNS = [
    ["♈︎", "Aries", "Fire", "studio", "Aquarius Deck padel courts", "Bold first moves suit a studio you can step into straight away, with the padel courts four floors down."],
    ["♉︎", "Taurus", "Earth", "one", "Lyra spa", "You like comfort done properly: a 1 bed with a walk-in closet, and the spa on your way home."],
    ["♊︎", "Gemini", "Air", "two", "Orion Sky Bridge", "The towers are named for you. A 2 bed for two lives at once, and the bridge that joins the twins."],
    ["♋︎", "Cancer", "Water", "three", "Kids' club and splash pad", "Home is everything: a 3 bed with a family lounge, and the kids' club below."],
    ["♌︎", "Leo", "Fire", "three", "Sky dining at the crown", "Only the upper floors will do: a Leo 3 bed with the widest views and dinner at the crown."],
    ["♍︎", "Virgo", "Earth", "one", "Co-working on the bridge", "Order and calm: a tidy 1 bed and a desk on the sky bridge."],
    ["♎︎", "Libra", "Air", "two", "Library lounge", "Balance in every room: a 2 bed with matching en-suites, and the library lounge for a quiet hour."],
    ["♏︎", "Scorpio", "Water", "two", "Infinity pool at night", "Depth and privacy: a 2 bed high up, and the infinity pool after dark."],
    ["♐︎", "Sagittarius", "Fire", "studio", "Rooftop observatory", "Always heading somewhere: a lock-and-leave studio, and the telescopes on the roof."],
    ["♑︎", "Capricorn", "Earth", "three", "Business centre", "Building for the long run: a 3 bed that holds its value, and meeting rooms downstairs."],
    ["♒︎", "Aquarius", "Air", "one", "Aquarius Deck", "The deck carries your name: a 1 bed near the pools and the sea breeze."],
    ["♓︎", "Pisces", "Water", "two", "Sea-facing balcony", "Dreamers need the sea: a 2 bed with the living room right on the balcony."]
  ];
  var wheel = $("zWheel"), card = $("zCard"), zi = 2;
  wheel.innerHTML = '<span class="zodiac__core" id="zCore"></span>' + SIGNS.map(function (s, i) {
    var a = i / 12 * Math.PI * 2 - Math.PI / 2, r = 40;
    return '<button type="button" role="radio" aria-checked="false" aria-label="' + s[1] + '" data-i="' + i + '" style="left:calc(50% + ' + (Math.cos(a) * r).toFixed(2) + "%);top:calc(50% + " + (Math.sin(a) * r).toFixed(2) + '%)">' + ico(s[1]) + "</button>";
  }).join("");
  function sign(i) {
    zi = (i + 12) % 12;
    var s = SIGNS[zi], p = PLANS.filter(function (x) { return x.id === s[3]; })[0];
    Array.prototype.forEach.call(wheel.querySelectorAll("button"), function (b) { var on = +b.getAttribute("data-i") === zi; b.classList.toggle("is-on", on); b.setAttribute("aria-checked", on); });
    wheel.style.transform = "rotateX(28deg) rotateZ(" + (-zi * 30) + "deg)";
    Array.prototype.forEach.call(wheel.querySelectorAll("button, .zodiac__core"), function (b) { b.style.transform = "rotateZ(" + (zi * 30) + "deg)"; });
    $("zCore").innerHTML = ico(s[1]);
    card.innerHTML = '<p class="el">' + s[2] + " sign</p><h3>" + ico(s[1], "big") + s[1] + "</h3><p>" + esc(s[5]) + '</p><div class="pick"><div>Your residence: <b>' + esc(p.name) + "</b> (~" + p.area.toLocaleString("en-US") + ' sq ft)</div><div>Your deck: <b>' + esc(s[4]) + "</b></div></div>" +
      '<p><a href="#residences" data-plan-link="' + p.id + '">See the ' + esc(p.name) + " plan →</a></p>";
  }
  wheel.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) sign(+b.getAttribute("data-i")); });
  wheel.addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowDown") { sign(zi + 1); e.preventDefault(); } if (e.key === "ArrowLeft" || e.key === "ArrowUp") { sign(zi - 1); e.preventDefault(); } });
  card.addEventListener("click", function (e) { var a = e.target.closest("[data-plan-link]"); if (a) showPlan(a.getAttribute("data-plan-link")); });
  sign(2);

  /* ---------------- nav highlight ---------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".stnav__links a[href^='#']"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) links.forEach(function (a) { a.classList.toggle("is-on", a.getAttribute("href") === "#" + en.target.id); }); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (a) { var s = document.querySelector(a.getAttribute("href")); if (s) io.observe(s); });
  }

  /* ---------------- register interest ---------------- */
  var form = $("regForm");
  function setUnit(name) {
    Array.prototype.forEach.call(form.querySelectorAll('[data-name="units"] button'), function (b) { if (b.getAttribute("data-v") === name) b.classList.add("is-on"); });
  }
  form.addEventListener("click", function (e) {
    var b = e.target.closest(".chips button, .seg button"); if (!b) return;
    if (b.parentNode.classList.contains("chips")) b.classList.toggle("is-on");
    else Array.prototype.forEach.call(b.parentNode.querySelectorAll("button"), function (x) { x.classList.toggle("is-on", x === b); });
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.website.value) return;
    var name = form.elements.name.value.trim();
    if (!name) { $("regErr").hidden = false; form.elements.name.focus(); return; }
    $("regErr").hidden = true;
    var units = Array.prototype.map.call(form.querySelectorAll('[data-name="units"] .is-on'), function (b) { return b.getAttribute("data-v"); });
    var pick = function (n) { var b = form.querySelector('[data-name="' + n + '"] .is-on'); return b ? b.getAttribute("data-v") : ""; };
    var msg = "SOMERSET TOWERS: REGISTER INTEREST\nHello Adeel, please keep me posted about Somerset Towers.\n\n" +
      "Name: " + name +
      (form.elements.phone.value.trim() ? "\nWhatsApp: " + form.elements.phone.value.trim() : "") +
      (units.length ? "\nInterested in: " + units.join(", ") : "") +
      "\nBuying to: " + pick("goal") + "\nI live in: " + pick("from") +
      (form.elements.notes.value.trim() ? "\nI'd like to see: " + form.elements.notes.value.trim() : "");
    $("regOk").hidden = false;
    if (window.LeadRelay) window.LeadRelay.send(msg);
    else window.open("https://wa.me/16134083945?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });
})();
