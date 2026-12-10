/* ============================================================
   GERMAN SHEPHERD BREEDING PLANNER — heat → fertile window →
   pregnancy milestones → due date, and a puppy care schedule.
   Typical canine reproduction timings; always defer to the vet.
   Dates are kept as local noon to dodge daylight-saving edges.
   ============================================================ */
(function () {
  "use strict";
  var P = window.PRO, $ = P.$, $$ = P.$$;
  var PAGE = "https://crabbyai.github.io/mus/german-shepherd/calculator/";
  var DAY = 864e5;

  function parse(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ""); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; }
  function iso(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function add(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return x; }
  function addMonths(d, n) { var x = new Date(d.getTime()); x.setMonth(x.getMonth() + n); return x; }
  function fmt(d, short) { return d.toLocaleDateString("en-GB", short ? { day: "numeric", month: "short" } : { weekday: "short", day: "numeric", month: "short", year: "numeric" }); }
  function md(d) { return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  function span(a, b) {
    var y = b.getFullYear();
    if (a.getFullYear() !== y) return md(a) + " " + a.getFullYear() + " – " + md(b) + " " + y;
    if (a.getMonth() === b.getMonth()) return a.getDate() + "–" + md(b) + " " + y;
    return md(a) + " – " + md(b) + " " + y;
  }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate(), 12); }
  function days(a, b) { return Math.round((b - a) / DAY); }

  /* ---------- pregnancy ---------- */
  var mode = "heat", lastPreg = null, lastPup = null;
  function pregPlan(date, md, name) {
    var who = name || "her", list = [], heat = null, mate;
    if (md === "heat") {
      heat = date; mate = add(heat, 11);
      list.push({ i: "🩸", t: "Heat starts", a: heat, d: "Day 1: swelling and bloody discharge." });
      list.push({ i: "🧪", t: "Start progesterone tests", a: add(heat, 5), b: add(heat, 7), d: "Every 2 to 3 days. Your vet pinpoints ovulation from the results." });
      list.push({ i: "💛", t: "Likely fertile days", a: add(heat, 9), b: add(heat, 14), d: "When " + who + " usually accepts the male. Varies from dog to dog." });
      list.push({ i: "🐕", t: "Suggested matings", a: add(heat, 11), b: add(heat, 13), d: "Two matings, two days apart, timed by the progesterone results." });
    } else {
      mate = date;
      list.push({ i: "🐕", t: "Mating", a: mate, d: "Day 0 of the count." });
    }
    var due = add(mate, 63), lo = add(mate, 58), hi = add(mate, 68);
    list.push({ i: "🔍", t: "Ultrasound to confirm pregnancy", a: add(mate, 25), b: add(mate, 30), d: "Your vet can see the puppies' heartbeats." });
    list.push({ i: "🍖", t: "Slowly increase her food", a: add(mate, 42), d: "Move to a puppy or high-energy food over the last 3 weeks, as your vet advises." });
    list.push({ i: "🩻", t: "X-ray to count puppies", a: add(mate, 55), d: "So you know when the last puppy has arrived." });
    list.push({ i: "📦", t: "Whelping box ready", a: add(mate, 56), d: "Warm, quiet room. Let " + who + " get used to it." });
    list.push({ i: "🌡️", t: "Take her temperature twice a day", a: add(mate, 57), d: "A drop below 37.2 °C (99 °F) usually means puppies within 24 hours." });
    list.push({ i: "🐾", t: "Due date", a: due, d: "Most litters arrive between " + span(lo, hi) + ".", key: 1 });
    list.push({ i: "📞", t: "Call the vet if no puppies by", a: hi, d: "Or straight away if she strains hard for 30 minutes with no puppy." });
    list.push({ i: "🏡", t: "Puppies ready for new homes", a: add(due, 56), d: "At 8 weeks, after a vet check, first vaccine and deworming." });
    list.push({ i: "🔁", t: "Her next heat (roughly)", a: addMonths(heat || add(mate, -11), 6), d: "About 6 months later. Older females are often less regular." });
    return { list: list, due: due, lo: lo, hi: hi, mate: mate, heat: heat };
  }
  function statusPreg(r, name) {
    var t = today(), who = name || "She";
    if (r.heat && t < r.mate) { var n = days(t, r.mate); return n > 0 ? "Likely mating days in about " + n + " day" + (n === 1 ? "" : "s") + "." : ""; }
    if (t >= r.mate && t < r.lo) { var d = days(r.mate, t); return "Today is day " + d + " after mating · about " + days(t, r.due) + " days to go."; }
    if (t >= r.lo && t <= r.hi) return "🐾 " + who + " is in her whelping window now. Watch her temperature closely.";
    if (t > r.hi) {
      var dd = days(r.due, t), w = Math.floor(dd / 7);
      if (w < 1) return "The due date was " + dd + " days ago. If there are no puppies yet, call your vet today.";
      return w < 30 ? "If the puppies came on time, they're about " + w + " week" + (w === 1 ? "" : "s") + " old." : "";
    }
    return "";
  }

  /* ---------- puppies ---------- */
  function pupPlan(b) {
    return [
      { i: "🐣", t: "Born", a: b, d: "Weigh each puppy daily for the first two weeks." },
      { i: "👀", t: "Eyes open", a: add(b, 10), b: add(b, 14), d: "Keep the light soft." },
      { i: "👂", t: "Ears open", a: add(b, 14), b: add(b, 18), d: "They start reacting to sounds." },
      { i: "💊", t: "First deworming", a: add(b, 14), d: "Then every 2 weeks: at 4, 6 and 8 weeks." },
      { i: "🥣", t: "Start weaning", a: add(b, 21), b: add(b, 28), d: "Soaked puppy food, a little at a time, alongside mum's milk." },
      { i: "💊", t: "Deworming", a: add(b, 28), d: "4 weeks." },
      { i: "💊", t: "Deworming", a: add(b, 42), d: "6 weeks." },
      { i: "💉", t: "Vet check & first vaccine", a: add(b, 42), b: add(b, 56), d: "Your vet sets the exact vaccine plan." },
      { i: "🔖", t: "Microchip", a: add(b, 49), d: "Before they go home, where available." },
      { i: "💊", t: "Deworming", a: add(b, 56), d: "8 weeks." },
      { i: "🏡", t: "Ready for new homes", a: add(b, 56), d: "8 weeks old at the earliest.", key: 1 },
      { i: "💉", t: "Second vaccine", a: add(b, 70), b: add(b, 84), d: "10 to 12 weeks." },
      { i: "💉", t: "Third vaccine (and rabies, by local law)", a: add(b, 98), b: add(b, 112), d: "14 to 16 weeks." },
      { i: "🧠", t: "Socialisation window closes", a: add(b, 112), d: "By 16 weeks. Keep meeting new people, places and sounds." },
      { i: "🍽️", t: "Switch to adult food", a: add(b, 365), b: add(b, 548), d: "Large breeds switch between 12 and 18 months." }
    ];
  }

  /* ---------- render ---------- */
  function tl(el, list) {
    var t = today(), nowDone = false;
    el.innerHTML = list.map(function (m) {
      var end = m.b || m.a, cls = end < t ? "past" : "";
      if (!cls && !nowDone) { cls = "now"; nowDone = true; }
      return '<li class="' + cls + '"><i aria-hidden="true">' + m.i + "</i><div><b>" + P.esc(m.t) + "</b><time datetime=\"" + iso(m.a) + "\">" + (m.b ? span(m.a, m.b) : fmt(m.a)) + "</time><span>" + P.esc(m.d) + "</span></div></li>";
    }).join("");
  }
  function summary(list, head, url) {
    return head + "\n\n" + list.map(function (m) { return m.i + " " + m.t + ": " + (m.b ? span(m.a, m.b) : fmt(m.a)); }).join("\n") + "\n\nWork out yours (free): " + url;
  }
  function ics(list, prefix, file) {
    var stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
    var esc = function (s) { return String(s).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); };
    var ymd = function (d) { return iso(d).replace(/-/g, ""); };
    var L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//pakistani.luxury//GSD planner//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
    list.forEach(function (m, i) {
      L.push("BEGIN:VEVENT", "UID:" + Date.now() + "-" + i + "@pakistani.luxury", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + ymd(m.a), "DTEND;VALUE=DATE:" + ymd(add(m.b || m.a, 1)),
        "SUMMARY:" + esc(prefix + m.t), "DESCRIPTION:" + esc(m.d + "\n" + PAGE));
      if (m.key) L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(prefix + m.t), "TRIGGER:-P3D", "END:VALARM");
      L.push("END:VEVENT");
    });
    L.push("END:VCALENDAR");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\r\n") + "\r\n"], { type: "text/calendar" })); a.download = file; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  function setMode(m) {
    mode = m;
    $$('input[name="mode"]').forEach(function (r) { r.checked = r.value === m; });
    $("#c-label").textContent = m === "heat" ? "First day of heat (first bleeding or swelling)" : "Mating date (the first mating if there were two)";
  }
  function runPreg(push) {
    var d = parse($("#c-date").value), name = $("#c-name").value.trim();
    if (!d) { $("#c-out").hidden = true; return; }
    var r = pregPlan(d, mode, name);
    lastPreg = { r: r, name: name };
    $("#c-due").textContent = fmt(r.due);
    $("#c-range").textContent = "Usually between " + span(r.lo, r.hi) + (name ? " · " + name : "");
    var s = statusPreg(r, name); $("#c-status").textContent = s; $("#c-status").hidden = !s;
    tl($("#c-tl"), r.list);
    $("#c-out").hidden = false;
    var url = PAGE + "?" + mode + "=" + iso(d) + (name ? "&name=" + encodeURIComponent(name) : "");
    lastPreg.url = url;
    $("#c-wa").href = "https://wa.me/?text=" + encodeURIComponent(summary(r.list, "🐕 " + (name ? name + "'s" : "German Shepherd") + " breeding plan · puppies due around " + fmt(r.due), url));
    P.store.set("gsd_calc", { mode: mode, date: iso(d), name: name });
    if (push) { if (history.replaceState) history.replaceState(null, "", "?" + mode + "=" + iso(d) + (name ? "&name=" + encodeURIComponent(name) : "")); P.ga("gsd_calc", { mode: mode }); }
  }
  function runPup(push) {
    var b = parse($("#u-date").value), name = $("#u-name").value.trim();
    if (!b) { $("#u-out").hidden = true; return; }
    var list = pupPlan(b), t = today(), age = days(b, t);
    lastPup = { list: list, name: name };
    var s = age >= 0 && age < 400 ? "The puppies are " + (age < 14 ? age + " day" + (age === 1 ? "" : "s") : Math.floor(age / 7) + " weeks") + " old today." : "";
    $("#u-status").textContent = s; $("#u-status").hidden = !s;
    tl($("#u-tl"), list);
    $("#u-out").hidden = false;
    $("#u-wa").href = "https://wa.me/?text=" + encodeURIComponent(summary(list, "🐶 " + (name || "Puppy") + " care schedule (born " + fmt(b) + ")", PAGE));
    P.store.set("gsd_pup", { date: iso(b), name: name });
    if (push) P.ga("gsd_pup_schedule");
  }

  /* ---------- events ---------- */
  $$('input[name="mode"]').forEach(function (r) { r.addEventListener("change", function () { setMode(r.value); runPreg(true); }); });
  $("#c-go").addEventListener("click", function () { if (!$("#c-date").value) { $("#c-date").focus(); P.toast("Pick a date first"); return; } runPreg(true); $("#c-out").scrollIntoView({ behavior: "smooth", block: "start" }); });
  $("#c-date").addEventListener("change", function () { runPreg(true); });
  $("#c-name").addEventListener("input", function () { if ($("#c-date").value) runPreg(false); });
  $("#c-ics").addEventListener("click", function () { if (lastPreg) { ics(lastPreg.r.list, "🐕 " + (lastPreg.name ? lastPreg.name + ": " : ""), "german-shepherd-breeding-plan.ics"); P.ga("gsd_calc_ics"); } });
  $("#c-link").addEventListener("click", function () { if (lastPreg) P.copy(lastPreg.url, this, "Link copied ✓"); });
  $("#c-print").addEventListener("click", function () { window.print(); });
  $("#u-go").addEventListener("click", function () { if (!$("#u-date").value) { $("#u-date").focus(); P.toast("Pick the birth date first"); return; } runPup(true); });
  $("#u-date").addEventListener("change", function () { runPup(true); });
  $("#u-name").addEventListener("input", function () { if ($("#u-date").value) runPup(false); });
  $("#u-ics").addEventListener("click", function () { if (lastPup) { ics(lastPup.list, "🐶 " + (lastPup.name ? lastPup.name + ": " : ""), "puppy-care-schedule.ics"); P.ga("gsd_pup_ics"); } });
  $("#u-print").addEventListener("click", function () { window.print(); });

  var tabs = [["#t-preg", "#p-preg"], ["#t-pup", "#p-pup"]];
  function tab(i) { tabs.forEach(function (t, j) { $(t[0]).setAttribute("aria-selected", String(i === j)); $(t[1]).hidden = i !== j; }); }
  tabs.forEach(function (t, i) {
    $(t[0]).addEventListener("click", function () { tab(i); });
    $(t[0]).addEventListener("keydown", function (e) { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = (i + 1) % 2; tab(n); $(tabs[n][0]).focus(); } });
  });

  /* ---------- start: link params, then last-used values ---------- */
  var q = new URLSearchParams(location.search), saved = P.store.get("gsd_calc", null), pup = P.store.get("gsd_pup", null);
  var qd = q.get("heat") || q.get("mating");
  if (qd && parse(qd)) { setMode(q.get("heat") ? "heat" : "mating"); $("#c-date").value = qd; $("#c-name").value = (q.get("name") || "").slice(0, 30); }
  else if (saved && parse(saved.date)) { setMode(saved.mode === "mating" ? "mating" : "heat"); $("#c-date").value = saved.date; $("#c-name").value = saved.name || ""; }
  if ($("#c-date").value) runPreg(false);
  if (pup && parse(pup.date)) { $("#u-date").value = pup.date; $("#u-name").value = pup.name || ""; runPup(false); }
  if (q.get("tab") === "puppy") tab(1);
})();
