/* ============================================================
   PERSONAL TRAINING — page tools
   Plan builder · exercise library (3D stage, 2D fallback) ·
   calories & macros · 1-rep max & plate loader · interval
   timer · progress log · consult form (inbox + WhatsApp).
   Everything a visitor enters stays on their own phone.
   ============================================================ */
(function () {
  "use strict";
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WA = "16134083945";
  var EX = window.PT_EX || [], BY = window.PT_EXBY || {}, MUS = window.PT_MUSCLES || {}, EQ = window.PT_EQUIP || {}, PAT = window.PT_PATTERNS || {};
  function $(id) { return document.getElementById(id); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  function wa(text) { if (window.LeadRelay) window.LeadRelay.send(text); else window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text), "_blank", "noopener"); }
  function copy(text, btn) {
    var label = btn && btn.textContent;
    function ok() { if (btn) { btn.textContent = "Copied ✓"; setTimeout(function () { btn.textContent = label; }, 1800); } else toast("Copied"); }
    function fallback() { var t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); } catch (e) { /* ignore */ } document.body.removeChild(t); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, function () { fallback(); ok(); }); else { fallback(); ok(); }
  }
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "ptoast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("is-on");
    clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.toggle("is-on", false); }, 2200);
  }
  function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* ignore */ } }
  function go(id) { var el = $(id); if (el) el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" }); }
  /* segmented buttons: one on (or several with data-multi) */
  function seg(el, onChange) {
    if (!el) return { get: function () { return ""; }, set: function () {} };
    var multi = el.hasAttribute("data-multi");
    el.setAttribute("role", "group");
    function sync() { $$("button", el).forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false"); }); }
    sync();
    el.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !el.contains(b)) return;
      if (multi) {
        var none = b.getAttribute("data-v") === "none";
        if (none) $$("button", el).forEach(function (x) { x.classList.toggle("is-on", x === b); });
        else { b.classList.toggle("is-on"); var n = el.querySelector('[data-v="none"]'); if (n) n.classList.toggle("is-on", false); if (!$$("button.is-on", el).length) (n || b).classList.add("is-on"); }
      } else $$("button", el).forEach(function (x) { x.classList.toggle("is-on", x === b); });
      sync(); if (onChange) onChange(api.get());
    });
    var api = {
      get: function () { var on = $$("button.is-on", el).map(function (b) { return b.getAttribute("data-v"); }); return multi ? on : on[0]; },
      set: function (v) { var vals = [].concat(v).map(String); $$("button", el).forEach(function (b) { b.classList.toggle("is-on", vals.indexOf(b.getAttribute("data-v")) > -1); }); sync(); }
    };
    return api;
  }

  /* ---------------- section nav + reveal ---------------- */
  (function () {
    var links = $$(".pnav__links a[href^='#']"), map = {};
    links.forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          links.forEach(function (a) { a.classList.toggle("is-here", a === map[e.target.id]); });
          var a = map[e.target.id];
          if (a && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - 40, behavior: REDUCED ? "auto" : "smooth" });
        });
      }, { rootMargin: "-45% 0px -50% 0px" });
      $$("main > section[id]").forEach(function (s) { io.observe(s); });
      var rv = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("is-in"); rv.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
      $$(".sec__head, .prg__c, .fmt__box, .how__steps li, .faq details").forEach(function (el, i) { el.classList.add("reveal"); el.style.transitionDelay = (i % 4) * 70 + "ms"; rv.observe(el); });
    }
  })();

  /* ============================================================
     1. PLAN BUILDER
     ============================================================ */
  var HAVE = { gym: ["none", "dumbbell", "kettlebell", "barbell", "bench", "bar", "box"], dumbbell: ["none", "dumbbell", "box"], kettlebell: ["none", "kettlebell", "box"], none: ["none", "box"] };
  var NEEDS_ALL = { bench: ["dumbbell", "bench"] };
  var SLOT = {
    squat: ["backsquat", "goblet", "squat"], hinge: ["deadlift", "rdl", "swing", "bridge"], lunge: ["splitsquat", "lunge", "stepup"],
    hpush: ["bench", "pushup"], vpush: ["ohp", "pushup"], hpull: ["row", "invrow"], vpull: ["pullup", "invrow", "row"],
    arms: ["curl", "lateral"], delts: ["lateral"], core: ["plank", "deadbug", "sideplank", "birddog"], calves: ["calf"],
    carry: ["carry", "walk"], power: ["swing", "climber", "jacks"], cond: ["climber", "jacks", "walk"], walk: ["walk"],
    mob: ["catcow", "hipflexor", "birddog"], bridge: ["bridge"], stepup: ["stepup", "lunge"]
  };
  var AVOID = { knees: ["backsquat", "lunge", "splitsquat", "jacks", "climber"], back: ["deadlift", "backsquat", "swing", "rdl"], shoulders: ["ohp", "lateral", "pullup", "bench"] };
  var EASY_NOTE = {
    knees: { squat: "Pain-free depth; squat to a chair if you need to", goblet: "Pain-free depth; sit to a box if you need to", stepup: "Use a low step", walk: "Flat ground first, then gentle hills" },
    back: { bridge: "Squeeze your glutes; keep your ribs down", deadbug: "Back stays flat on the floor", plank: "Stop before your hips sag" },
    shoulders: { pushup: "Hands on a bench or wall; pain-free range only", row: "Keep your shoulders down and back", invrow: "Stop short of any pinch" }
  };
  var TPL = {
    FA: { name: "Full body A", slots: ["squat", "hpush", "hpull", "lunge", "core", "arms"] },
    FB: { name: "Full body B", slots: ["hinge", "vpush", "vpull", "lunge:1", "core:1", "carry"] },
    FC: { name: "Full body C", slots: ["squat:1", "hpush:1", "hpull:1", "hinge:1", "core:2", "calves"] },
    UP: { name: "Upper body A", slots: ["hpush", "hpull", "vpush", "vpull", "arms", "arms:1", "core"] },
    LO: { name: "Lower body A", slots: ["squat", "hinge", "lunge", "calves", "core:1", "carry"] },
    UP2: { name: "Upper body B", slots: ["vpush", "vpull", "hpush:1", "hpull:1", "arms:1", "arms", "core:2"] },
    LO2: { name: "Lower body B", slots: ["hinge", "squat:1", "lunge:1", "bridge", "calves", "core:3"] },
    PU: { name: "Push", slots: ["hpush", "vpush", "hpush:1", "delts", "core", "core:1"] },
    PL: { name: "Pull", slots: ["vpull", "hpull", "hinge:1", "arms", "carry", "core:2"] },
    LG: { name: "Legs", slots: ["squat", "hinge", "lunge", "calves", "core:1", "bridge"] },
    CA: { name: "Strength circuit A", circuit: true, slots: ["squat", "hpush", "hpull", "hinge", "core", "lunge"], fin: "cond" },
    CB: { name: "Strength circuit B", circuit: true, slots: ["lunge", "vpush", "hpull:1", "hinge:1", "core:1", "carry"], fin: "power" },
    CO: { name: "Cardio & core", cardio: true, slots: ["walk", "core", "core:1", "core:3", "mob"] },
    WK: { name: "Brisk walk", cardio: true, slots: ["walk", "calves", "mob:1"] },
    WL: { name: "Long walk", cardio: true, long: true, slots: ["walk", "mob", "mob:1"] },
    UA: { name: "Legs & back A", slots: ["squat", "stepup", "calves", "bridge", "core:3", "carry"] },
    UB: { name: "Legs & back B", slots: ["lunge", "hinge", "calves", "hpull", "core:1", "mob:1"] },
    MO: { name: "Mobility & core A", mob: true, slots: ["mob", "mob:1", "bridge", "core:3", "core:1", "walk"] },
    MO2: { name: "Mobility & core B", mob: true, slots: ["mob:1", "mob", "bridge", "core", "core:2", "walk"] }
  };
  var SPLIT = {
    muscle: { 2: ["FA", "FB"], 3: ["FA", "FB", "FC"], 4: ["UP", "LO", "UP2", "LO2"], 5: ["UP", "LO", "PU", "PL", "LG"], 6: ["PU", "PL", "LG", "PU", "PL", "LG"] },
    fatloss: { 2: ["CA", "CB"], 3: ["CA", "CB", "CA"], 4: ["CA", "CB", "CO", "CA"], 5: ["CA", "CB", "CO", "CA", "CB"], 6: ["CA", "CB", "CO", "CA", "CB", "CO"] },
    fitness: { 2: ["FA", "FB"], 3: ["FA", "CO", "FB"], 4: ["FA", "FB", "CO", "FC"], 5: ["FA", "FB", "CO", "FC", "WK"], 6: ["FA", "FB", "CO", "FC", "WK", "MO"] },
    umrah: { 2: ["UA", "WL"], 3: ["UA", "WK", "UB"], 4: ["UA", "WK", "UB", "WL"], 5: ["UA", "WK", "UB", "WK", "WL"], 6: ["UA", "WK", "UB", "WK", "WL", "MO"] },
    mobility: { 2: ["MO", "MO2"], 3: ["MO", "MO2", "MO"], 4: ["MO", "MO2", "MO", "MO2"], 5: ["MO", "MO2", "MO", "MO2", "MO"], 6: ["MO", "MO2", "MO", "MO2", "MO", "MO2"] }
  };
  var WEEK = { 2: ["Mon", "Thu"], 3: ["Mon", "Wed", "Fri"], 4: ["Mon", "Tue", "Thu", "Fri"], 5: ["Mon", "Tue", "Wed", "Fri", "Sat"], 6: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] };
  var GOALS = { muscle: "Muscle & strength", fatloss: "Fat loss", fitness: "General fitness", umrah: "Umrah walking prep", mobility: "Mobility & back" };
  var EQUIPS = { gym: "full gym", dumbbell: "dumbbells", kettlebell: "a kettlebell", none: "no equipment" };
  var SIDED = { lunge: 1, splitsquat: 1, stepup: 1, deadbug: 1, birddog: 1, sideplank: 1, hipflexor: 1 };
  var COMPOUND = { backsquat: 1, goblet: 1, squat: 1, deadlift: 1, rdl: 1, bench: 1, ohp: 1, pullup: 1, row: 1, pushup: 1, splitsquat: 1, invrow: 1 };

  var bState = load("pt_plan_v1", null) || { goal: "muscle", level: "1", days: "3", mins: "45", equip: "gym", easy: ["none"], ram: false };
  var bSeg = {};
  ["goal", "level", "days", "mins", "equip", "easy"].forEach(function (n) {
    bSeg[n] = seg(document.querySelector('#bldForm .seg[data-name="' + n + '"]'), function (v) { bState[n] = v; build(); });
    bSeg[n].set(bState[n]);
  });
  var ram = $("bRam"); if (ram) { ram.checked = !!bState.ram; ram.addEventListener("change", function () { bState.ram = ram.checked; build(); }); }

  function avail(ex, eq) {
    var h = HAVE[eq] || HAVE.gym;
    if (NEEDS_ALL[ex.id]) return NEEDS_ALL[ex.id].every(function (k) { return h.indexOf(k) > -1; });
    return ex.equip.some(function (k) { return h.indexOf(k) > -1; });
  }
  function candidates(slot, st) {
    var lvl = +st.level, easy = st.easy || [], out = [];
    (SLOT[slot] || []).forEach(function (id) {
      var ex = BY[id]; if (!ex || !avail(ex, st.equip)) return;
      if (easy.some(function (k) { return AVOID[k] && AVOID[k].indexOf(id) > -1; })) return;
      if (ex.lvl > lvl + (lvl >= 2 ? 1 : 0)) return;
      out.push({ ex: ex, stretch: ex.lvl > lvl });
    });
    return out;
  }
  function pick(slotSpec, st, used, shift) {
    var parts = slotSpec.split(":"), slot = parts[0], v = (+parts[1] || 0) + (shift || 0);
    var list = candidates(slot, st).filter(function (c) { return !used[c.ex.id]; });
    if (!list.length) return null;
    return list[Math.min(v, list.length - 1)];
  }
  function rx(ex, st, i, tpl) {
    var g = st.goal, lvl = +st.level, id = ex.id, sets, reps, rest = "60 s", side = SIDED[id] ? " each side" : "";
    if (id === "walk") {
      var mins = tpl.long ? "40–60 min easy pace" : tpl.cardio ? (g === "umrah" ? "25–40 min brisk" : "20–30 min brisk") : tpl.mob ? "10–15 min easy" : "5–10 min easy";
      return { txt: mins, rest: "" };
    }
    if (id === "plank") return { txt: (st.ram ? 2 : 3) + " × " + ["20–30 s", "30–45 s", "45–60 s"][lvl - 1], rest: "45 s" };
    if (id === "sideplank") return { txt: "2 × " + ["20–30 s", "30–40 s", "40–60 s"][lvl - 1] + side, rest: "30 s" };
    if (id === "hipflexor") return { txt: "2 × 30–45 s" + side, rest: "" };
    if (id === "catcow") return { txt: "2 × 8 slow", rest: "" };
    if (id === "jacks" || id === "climber") return { txt: "3 × 30 s", rest: "30 s" };
    if (id === "carry") return { txt: (st.ram ? 2 : 3) + " × 30–40 m", rest: "60 s" };
    if (id === "calf") return { txt: (st.ram ? 2 : 3) + " × 12–20", rest: "45 s" };
    if (id === "swing" && !tpl.circuit) return { txt: (st.ram ? 3 : lvl >= 2 ? 5 : 4) + " × 15", rest: "60 s" };
    if (tpl.circuit) return { txt: (id === "deadbug" || id === "birddog" ? "8–10" : "12–15") + side, rest: "", circ: true };
    if (g === "muscle") {
      if (i === 0 && COMPOUND[id]) { sets = [3, 4, 4][lvl - 1]; reps = ["8–10", "6–8", "4–6"][lvl - 1]; rest = ["90 s", "2 min", "2–3 min"][lvl - 1]; }
      else if (COMPOUND[id]) { sets = 3; reps = "8–12"; rest = "90 s"; }
      else { sets = 3; reps = "10–15"; rest = "60 s"; }
    } else if (g === "umrah") { sets = lvl === 1 ? 2 : 3; reps = id === "stepup" ? "10" : "10–12"; rest = "60 s"; }
    else if (g === "mobility") { sets = 2; reps = "8–10 slow"; rest = "30 s"; }
    else { sets = 3; reps = i === 0 && COMPOUND[id] ? "8–10" : "10–12"; rest = i === 0 ? "90 s" : "60 s"; }
    if (id === "deadbug" || id === "birddog") reps = "8–10";
    if (id === "bridge") reps = "12–15";
    if (id === "pullup" && lvl < 3) reps = "3–6";
    if (st.ram) sets = Math.max(2, sets - 1);
    return { txt: sets + " × " + reps + side, rest: rest };
  }
  function note(ex, st, stretch) {
    var n = [];
    (st.easy || []).forEach(function (k) { if (EASY_NOTE[k] && EASY_NOTE[k][ex.id]) n.push(EASY_NOTE[k][ex.id]); });
    if (stretch && ex.easier) n.push("New to it? Start with: " + ex.easier.toLowerCase());
    if (ex.id === "stepup" && st.goal === "umrah") n.push("Stairs at home are perfect");
    if (ex.id === "carry" && st.goal === "umrah") n.push("Or walk with a loaded backpack");
    if (ex.id === "invrow" && st.equip !== "gym") n.push("Under a sturdy table");
    if (ex.id === "stepup" && st.equip !== "gym") n.push("Use a stair");
    return n.join(" · ");
  }
  var plan = null;
  function build() {
    var st = bState; save("pt_plan_v1", st);
    var d = +st.days, mins = +st.mins, goal = st.goal;
    if (st.ram) mins = Math.min(mins, 45);
    var keys = SPLIT[goal][d], seen = {};
    var maxMain = mins <= 30 ? 4 : mins <= 45 ? 5 : 6;
    var days = keys.map(function (k, di) {
      var tpl = TPL[k], used = {}, shift = seen[k] ? 1 : 0, items = [];
      seen[k] = (seen[k] || 0) + 1;
      var limit = tpl.cardio || tpl.mob ? tpl.slots.length : maxMain;
      tpl.slots.forEach(function (s) {
        if (items.length >= limit) return;
        var c = pick(s, st, used, shift) || pick(s, st, used, 0);
        if (!c) return;
        used[c.ex.id] = 1;
        var r = rx(c.ex, st, items.length, tpl);
        items.push({ id: c.ex.id, name: c.ex.name, rx: r.txt, rest: r.rest, note: note(c.ex, st, c.stretch) });
      });
      var warm = [];
      if (!tpl.cardio && !tpl.mob) {
        warm.push({ id: (st.easy || []).indexOf("knees") > -1 ? "walk" : "jacks", name: (st.easy || []).indexOf("knees") > -1 ? "Brisk walk" : "Jumping jacks", rx: "3–5 min", rest: "" });
        warm.push({ id: "catcow", name: "Cat-cow", rx: "× 8", rest: "" });
      }
      var fin = null;
      if (tpl.fin && !st.ram) {
        var fc = pick(tpl.fin, st, used, 0);
        if (fc) fin = { id: fc.ex.id, name: fc.ex.name, rx: fc.ex.id === "swing" ? "EMOM 6 min × 12" : fc.ex.id === "walk" ? "10 min fast" : "Tabata 20/10 × 8", preset: fc.ex.id === "swing" ? "emom" : "tabata" };
      } else if (goal === "fitness" && !tpl.cardio && !tpl.mob && mins >= 60 && !st.ram) {
        var fc2 = pick("cond", st, used, 0);
        if (fc2) fin = { id: fc2.ex.id, name: fc2.ex.name, rx: "HIIT 40/20 × 6", preset: "hiit" };
      }
      var rounds = tpl.circuit ? (mins <= 30 ? 3 : mins <= 45 ? (st.ram ? 3 : 4) : (st.ram ? 3 : 5)) : 0;
      return { key: k, name: tpl.name + (shift ? " (2)" : ""), day: WEEK[d][di], items: items, warm: warm, fin: fin, rounds: rounds, cardio: !!tpl.cardio, mob: !!tpl.mob };
    });
    plan = { st: st, days: days };
    render(plan);
  }
  function minutesFor(day, st) {
    if (day.cardio || day.mob) return day.items.some(function (x) { return x.id === "walk" && /40–60/.test(x.rx); }) ? "50–70 min" : st.goal === "mobility" ? "20–30 min" : "30–45 min";
    return (st.ram ? Math.min(+st.mins, 45) : +st.mins) + " min";
  }
  function render(p) {
    var st = p.st;
    $("bTitle").textContent = GOALS[st.goal] + " · " + st.days + " days";
    $("bKicker").textContent = (st.ram ? "Ramadan · " : "") + "Your week · " + ["Beginner", "Some experience", "Experienced"][+st.level - 1];
    var easy = (st.easy || []).filter(function (k) { return k !== "none"; });
    $("bSum").innerHTML = esc(WEEK[st.days].join(", ")) + " · with " + esc(EQUIPS[st.equip]) + (easy.length ? " · easy on your " + esc(easy.join(" and ").replace("back", "lower back")) : "") +
      ". Leave 2–3 reps in the tank on every set for the first two weeks. Tap any exercise to see it in 3D." +
      (st.ram ? " <b>Ramadan:</b> train 60–90 minutes after iftar, or an hour before suhoor; drink water steadily between iftar and suhoor." : "");
    $("bDays").innerHTML = p.days.map(function (d, i) {
      var h = '<article class="day" style="animation-delay:' + i * 60 + 'ms"><div class="day__h"><h4>Day ' + (i + 1) + " · " + esc(d.name) + "</h4><span>" + esc(d.day) + " · " + esc(minutesFor(d, st)) + "</span></div><ol>";
      if (d.warm.length) h += '<li class="day__sec">Warm-up</li>' + d.warm.map(function (x) { return row(x, "is-warm"); }).join("");
      h += '<li class="day__sec">' + (d.rounds ? "Circuit · " + d.rounds + " rounds · 30 s between moves, 90 s between rounds" : d.cardio ? "Session" : d.mob ? "Slow and controlled" : "Main work") + "</li>";
      h += d.items.map(function (x) { return row(x, ""); }).join("");
      if (d.fin) h += '<li class="day__sec">Finisher</li>' + row(d.fin, "is-fin");
      return h + "</ol></article>";
    }).join("");
    function row(x, cls) {
      return '<li class="' + cls + '"><div><button type="button" class="day__ex" data-ex="' + esc(x.id) + '">' + esc(x.name) + "</button>" + (x.note ? '<span class="day__note">' + esc(x.note) + "</span>" : "") +
        (x.preset ? '<span class="day__note"><button type="button" class="ulink" data-timer="' + x.preset + '" style="padding:0;color:var(--volt)">Start the timer ›</button></span>' : "") +
        '</div><span class="day__rx">' + esc(x.rx) + (x.rest ? "<small>rest " + esc(x.rest) + "</small>" : "") + "</span></li>";
    }
    var PROG = {
      muscle: ["<b>Week 1:</b> learn the moves. Pick weights you could lift 3 more times.", "<b>Week 2:</b> same weights, one or two more reps on each set.", "<b>Week 3:</b> when you hit the top of the rep range on every set, add a little weight (2.5–5%).", "<b>Week 4:</b> lighter week: one set fewer on everything. Then we review and progress."],
      fatloss: ["<b>Week 1:</b> learn the circuit at an easy pace; walk 6,000+ steps a day.", "<b>Week 2:</b> add a round, or cut the rest between moves to 20 s.", "<b>Week 3:</b> add a little weight or a harder version of one move; 8,000+ steps.", "<b>Week 4:</b> keep it steady and check your weight and waist trend with the progress log."],
      fitness: ["<b>Week 1:</b> learn the moves and find your pace.", "<b>Week 2:</b> one or two more reps per set.", "<b>Week 3:</b> add weight or a harder version; push the cardio day a little.", "<b>Week 4:</b> lighter week, then we review together."],
      umrah: ["<b>Week 1:</b> walk 20–30 minutes on your walk days, at a pace you can still talk.", "<b>Week 2–3:</b> add about 10% each week; include stairs or a hill once a week.", "<b>Week 4–6:</b> build the long walk to 60–90 minutes, in the shoes you'll wear. Sa'i alone is seven laps between Safa and Marwah, about 3.15 km.", "<b>Last week before you fly:</b> ease off, keep walking daily, rest your legs."],
      mobility: ["<b>Week 1:</b> move slowly through a range that feels easy.", "<b>Week 2:</b> add 10 s to each hold or 2 reps to each move.", "<b>Week 3:</b> add the harder version of one move.", "<b>Week 4:</b> keep the routine daily; even 10 minutes counts. Pain that's sharp or worsening needs a physio."]
    };
    $("bProg").innerHTML = "<h4>The next four weeks</h4><ol>" + PROG[st.goal].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol>";
  }
  function planText(p) {
    p = p || plan; var st = p.st;
    var t = "MY TRAINING PLAN · " + GOALS[st.goal].toUpperCase() + "\n" + st.days + " days a week · " + EQUIPS[st.equip] + " · " + ["beginner", "some experience", "experienced"][+st.level - 1] + (st.ram ? " · Ramadan" : "");
    var easy = (st.easy || []).filter(function (k) { return k !== "none"; });
    if (easy.length) t += "\nEasy on: " + easy.join(", ");
    p.days.forEach(function (d, i) {
      t += "\n\nDAY " + (i + 1) + " · " + d.day + " · " + d.name + (d.rounds ? " (" + d.rounds + " rounds)" : "");
      d.warm.forEach(function (x) { t += "\n  warm-up: " + x.name + " " + x.rx; });
      d.items.forEach(function (x) { t += "\n  • " + x.name + ": " + x.rx + (x.rest ? " (rest " + x.rest + ")" : ""); });
      if (d.fin) t += "\n  finisher: " + d.fin.name + " " + d.fin.rx;
    });
    return t;
  }
  if ($("bldForm")) {
    build();
    $("bDays").addEventListener("click", function (e) {
      var b = e.target.closest("[data-ex]"); if (b) { show(b.getAttribute("data-ex"), true); return; }
      var tb = e.target.closest("[data-timer]"); if (tb && window.PTTimer) { window.PTTimer.preset(tb.getAttribute("data-timer")); go("timer"); }
    });
    $("bCopy").addEventListener("click", function () { copy(planText() + "\n\n" + location.href.split("#")[0], $("bCopy")); });
    $("bPrint").addEventListener("click", function () { window.print(); });
    $("bSend").addEventListener("click", function () { wa("Hi Adeel, I built this plan on your training page. Can you check it for me?\n\n" + planText() + "\n\nSent from " + location.href.split("#")[0]); });
    $("bUse").addEventListener("click", function () { attachPlan(); go("start"); });
    $$("[data-build]").forEach(function (b) {
      b.addEventListener("click", function () {
        var k = b.getAttribute("data-build"), P = {
          muscle: { goal: "muscle" }, fatloss: { goal: "fatloss" }, busy: { goal: "fitness", days: "3", mins: "30" }, beginner: { goal: "fitness", level: "1", days: "3" },
          ramadan: { goal: "fitness", days: "3", mins: "30", ram: true }, umrah: { goal: "umrah" }, mobility: { goal: "mobility", days: "3", mins: "30" }, group: { goal: "fitness", days: "2" }
        }[k] || {};
        if (k !== "ramadan") P.ram = false;
        for (var x in P) { bState[x] = P[x]; if (bSeg[x]) bSeg[x].set(P[x]); }
        if (ram) ram.checked = !!bState.ram;
        build(); go("builder");
        var map = { muscle: "Muscle &amp; strength", fatloss: "Fat loss", busy: "General fitness", beginner: "Beginner / comeback", ramadan: "Ramadan fitness", umrah: "Umrah walking prep", mobility: "Mobility &amp; back care", group: "General fitness" };
        document.dispatchEvent(new CustomEvent("pt:goal", { detail: map[k].replace("&amp;", "&") }));
      });
    });
  }
  function attachPlan() {
    var f = $("ptForm"); if (!f || !plan) return;
    f.elements.plan.value = planText();
    var p = $("ptPlanned"); p.hidden = false; p.textContent = "✓ Your plan from the builder is attached (" + GOALS[plan.st.goal] + ", " + plan.st.days + " days).";
    toast("Plan attached to your consult");
  }

  /* ============================================================
     2. EXERCISE LIBRARY
     ============================================================ */
  var cur = "squat", glowOn = true, speed = 1, playing = !REDUCED, view = null;
  var GROUP = { squat: ["squat", "lower"], conditioning: ["conditioning", "carry"] };
  function nameToId(n) { n = String(n || "").toLowerCase(); for (var i = 0; i < EX.length; i++) if (n.indexOf(EX[i].name.toLowerCase()) === 0) return EX[i].id; return null; }
  function muscleSVG(ex) {
    var P = {}, k;
    (ex.m.s || []).forEach(function (x) { P[x] = 0.45; }); (ex.m.p || []).forEach(function (x) { P[x] = 1; });
    if (P.reardelts) P.delts = Math.max(P.delts || 0, P.reardelts);
    function f(key) { var v = P[key] || 0; return v ? 'fill="#e2b65a" fill-opacity="' + (0.25 + v * 0.75) + '"' : 'fill="#2c2530"'; }
    var body = 'fill="#1b1e23" stroke="#3a3f47" stroke-width=".8"';
    function fig(x, back) {
      var g = '<g transform="translate(' + x + ',0)">';
      g += '<circle cx="25" cy="9" r="7" ' + body + "/>";
      g += '<path d="M14 19h22l3 14-2 24h-24l-2-24z" ' + body + "/>";
      g += '<path d="M13 57h24l-1 30-4 30h-5l-2-28-2 28h-5l-4-30z" ' + body + "/>";
      g += '<path d="M14 20l-6 4-3 22 2 18h4l1-18 3-14zM36 20l6 4 3 22-2 18h-4l-1-18-3-14z" ' + body + "/>";
      if (!back) {
        g += '<ellipse cx="12" cy="23" rx="4.5" ry="4" ' + f("delts") + '/><ellipse cx="38" cy="23" rx="4.5" ry="4" ' + f("delts") + "/>";
        g += '<path d="M16 24h8.5v8H18z M25.5 24H34l-2 8h-6.5z" ' + f("chest") + "/>";
        g += '<rect x="20" y="34" width="10" height="20" rx="3" ' + f("abs") + "/>";
        g += '<path d="M15 35l4 0 0 18-3 0z M35 35l-4 0 0 18 3 0z" ' + f("obliques") + "/>";
        g += '<ellipse cx="7.5" cy="34" rx="2.6" ry="6" ' + f("biceps") + '/><ellipse cx="42.5" cy="34" rx="2.6" ry="6" ' + f("biceps") + "/>";
        g += '<ellipse cx="7" cy="53" rx="2.4" ry="7" ' + f("forearms") + '/><ellipse cx="43" cy="53" rx="2.4" ry="7" ' + f("forearms") + "/>";
        g += '<ellipse cx="18.5" cy="61" rx="3.4" ry="3" ' + f("hipflex") + '/><ellipse cx="31.5" cy="61" rx="3.4" ry="3" ' + f("hipflex") + "/>";
        g += '<ellipse cx="19" cy="76" rx="4.6" ry="11" ' + f("quads") + '/><ellipse cx="31" cy="76" rx="4.6" ry="11" ' + f("quads") + "/>";
      } else {
        g += '<ellipse cx="12" cy="23" rx="4.5" ry="4" ' + f("delts") + '/><ellipse cx="38" cy="23" rx="4.5" ry="4" ' + f("delts") + "/>";
        g += '<path d="M17 20h16l-2 9h-12z" ' + f("upperback") + "/>";
        g += '<path d="M16 30h7l-1 15-5-4z M34 30h-7l1 15 5-4z" ' + f("lats") + "/>";
        g += '<rect x="21" y="44" width="8" height="12" rx="2" ' + f("lowback") + "/>";
        g += '<ellipse cx="7.5" cy="34" rx="2.6" ry="6" ' + f("triceps") + '/><ellipse cx="42.5" cy="34" rx="2.6" ry="6" ' + f("triceps") + "/>";
        g += '<ellipse cx="19.5" cy="63" rx="5.4" ry="5.5" ' + f("glutes") + '/><ellipse cx="30.5" cy="63" rx="5.4" ry="5.5" ' + f("glutes") + "/>";
        g += '<ellipse cx="19" cy="80" rx="4.3" ry="9" ' + f("hams") + '/><ellipse cx="31" cy="80" rx="4.3" ry="9" ' + f("hams") + "/>";
        g += '<ellipse cx="19.5" cy="100" rx="3.4" ry="7" ' + f("calves") + '/><ellipse cx="30.5" cy="100" rx="3.4" ry="7" ' + f("calves") + "/>";
      }
      return g + "</g>";
    }
    return '<svg viewBox="0 0 104 120" aria-hidden="true">' + fig(0, false) + fig(54, true) + '<text x="25" y="119" fill="#7c848f" font-size="6" text-anchor="middle" font-family="system-ui">FRONT</text><text x="79" y="119" fill="#7c848f" font-size="6" text-anchor="middle" font-family="system-ui">BACK</text></svg>';
  }
  function info(ex) {
    var box = $("exInfo"); if (!box) return;
    var swap = function (label, txt) { var id = nameToId(txt); return "<div><b>" + label + "</b>" + (id && id !== ex.id ? '<button type="button" data-ex="' + id + '">' + esc(txt) + " ›</button>" : esc(txt)) + "</div>"; };
    box.innerHTML = "<h3>" + esc(ex.name) + "</h3>" +
      '<div class="exl__tags"><span class="t-lvl">' + ["Beginner", "Intermediate", "Advanced"][ex.lvl - 1] + "</span><span>" + esc(PAT[ex.pattern] || ex.pattern) + "</span>" + ex.equip.map(function (k) { return "<span>" + esc(EQ[k] || k) + "</span>"; }).join("") + "</div>" +
      '<div class="exl__mus">' + muscleSVG(ex) + "<div><p><b>Main:</b> <span class=\"k-p\">" + esc(ex.m.p.map(function (k) { return MUS[k] || k; }).join(", ")) + "</span></p>" + (ex.m.s && ex.m.s.length ? "<p><b>Also:</b> " + esc(ex.m.s.map(function (k) { return MUS[k] || k; }).join(", ")) + "</p>" : "") + "</div></div>" +
      "<h4>How to do it</h4><ol class=\"exl__cues\">" + ex.cues.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ol>" +
      (ex.avoid && ex.avoid.length ? "<h4>Avoid</h4><ul class=\"exl__avoid\">" + ex.avoid.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="exl__swap">' + swap("Easier", ex.easier) + swap("Harder", ex.harder) + "</div>";
  }
  function show(id, scroll) {
    var ex = BY[id]; if (!ex) return;
    cur = id; view = null;
    $$(".exl__ctl [data-view]").forEach(function (b) { b.classList.toggle("is-on", false); });
    info(ex);
    var nm = $("sName"); if (nm) nm.textContent = ex.name;
    $$("#exList button").forEach(function (b) { b.setAttribute("aria-current", b.getAttribute("data-ex") === id ? "true" : "false"); });
    if (window.PT3D && window.PT3D.stage && window.PT3D.stage.set) window.PT3D.stage.set(id);
    t2d = 0;
    if (scroll) go("exercises");
  }
  window.PT = { show: show };
  // the list, each with a small figure
  function thumbs() {
    var ul = $("exList"); if (!ul || !window.PTRig) return;
    ul.innerHTML = EX.map(function (e) {
      return '<li data-pat="' + e.pattern + '"><button type="button" data-ex="' + e.id + '" aria-current="' + (e.id === cur ? "true" : "false") + '"><canvas width="92" height="92" aria-hidden="true"></canvas><span><b>' + esc(e.name) + "</b><small>" + esc(e.m.p.map(function (k) { return MUS[k] || k; }).slice(0, 2).join(" · ")) + "</small></span></button></li>";
    }).join("");
    $$("#exList li").forEach(function (li, i) {
      var e = EX[i], c = li.querySelector("canvas"), g = c.getContext("2d");
      try {
        var pl = window.PTRig.player(e), k0 = e.keys[0], res = pl.at((k0.hold || 0) + (k0.d == null ? 1 : k0.d) + 0.01);
        var b = bounds(res, e), s = Math.min(80 / Math.max(0.5, b.w), 80 / Math.max(0.5, b.h));
        var hot = {}; (e.m.p || []).forEach(function (k) { hot[k] = 1; });
        window.PTRig.draw2D(g, res, { w: 92, h: 92, scale: s, cx: 46 - (b.x0 + b.w / 2) * s, fy: 86 + b.y0 * s, hot: hot });
        drawProps2D(g, res, e, s, 46 - (b.x0 + b.w / 2) * s, 86 + b.y0 * s);
      } catch (err) { /* thumbnail is decoration */ }
    });
  }
  function bounds(res, e) {
    var x0 = 9, x1 = -9, y0 = 0, y1 = -9;
    for (var k in res.P) { var p = res.P[k], x = p[0] + p[2] * 0.18; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    if (e._bar) { y1 = Math.max(y1, e._bar[1] + 0.05); }
    return { x0: x0 - 0.12, w: x1 - x0 + 0.24, y0: y0, h: y1 - y0 + 0.15 };
  }
  function drawProps2D(g, res, e, s, cx, fy) {
    var X = function (x) { return cx + x * s; }, Y = function (y) { return fy - y * s; };
    g.fillStyle = "#2c2530"; g.strokeStyle = "#e2b65a"; g.lineWidth = Math.max(1, s * 0.02);
    if (e._bench) { g.fillRect(X(e._bench[0] - 0.6), Y(e._bench[1]), 1.2 * s, 0.07 * s); g.fillRect(X(e._bench[0] - 0.5), Y(e._bench[1]), 0.06 * s, e._bench[1] * s); g.fillRect(X(e._bench[0] + 0.44), Y(e._bench[1]), 0.06 * s, e._bench[1] * s); }
    if (e._box) { g.fillStyle = "#8a6a45"; g.fillRect(X(e._box[0] - 0.25), Y(e._box[1]), 0.5 * s, e._box[1] * s); }
    if (e._bar) { g.fillStyle = "#d9dde3"; g.beginPath(); g.arc(X(e._bar[0]), Y(e._bar[1]), Math.max(1.5, 0.03 * s), 0, Math.PI * 2); g.fill(); }
  }
  // 2D stage, for devices without 3D
  var t2d = 0, c2d = $("stage2d"), run2d = false;
  function start2d() {
    if (run2d || !c2d || !window.PTRig) return; run2d = true;
    var g = c2d.getContext("2d"), last = performance.now(), on = true;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; if (on) { last = performance.now(); requestAnimationFrame(tick); } }).observe(c2d);
    function tick(t) {
      if (!on) return;
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (playing) t2d += dt * speed;
      var dpr = Math.min(2, devicePixelRatio || 1), W = c2d.clientWidth, H = c2d.clientHeight;
      if (c2d.width !== Math.round(W * dpr)) { c2d.width = Math.round(W * dpr); c2d.height = Math.round(H * dpr); }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      var e = BY[cur], pl = window.PTRig.player(e), res = pl.at(t2d), ref = pl.at(0), b = bounds(ref, e), b2 = bounds(res, e);
      var w = Math.max(b.w, b2.w, 1), h = Math.max(b.h, b2.h, 1.2), s = Math.min((W * 0.6) / w, (H * 0.52) / h);
      var hot = {}; if (glowOn) { (e.m.s || []).forEach(function (k) { hot[k] = 0.4; }); (e.m.p || []).forEach(function (k) { hot[k] = 0.6 + 0.4 * (res.effort || 0); }); }
      var cx = W / 2 - (b.x0 + b.w / 2) * s, fy = H * 0.8;
      window.PTRig.draw2D(g, res, { w: W, h: H, scale: s, cx: cx, fy: fy, hot: hot });
      drawProps2D(g, res, e, s, cx, fy);
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  document.addEventListener("pt:no3d", function (e) { if (e.detail === "stage3d") start2d(); });
  document.addEventListener("pt:stage", function () { if (window.PT3D.stage) { window.PT3D.stage.set(cur); window.PT3D.stage.glow(glowOn); window.PT3D.stage.speed(speed); window.PT3D.stage.play(playing); } });
  // if the module never loads (old browser, blocked), draw in 2D
  setTimeout(function () { if (!window.PT3D) { var sec = $("exercises"); if (sec && !sec.classList.contains("is-3d")) { sec.classList.add("no3d"); start2d(); } } }, 6000);
  (function () {
    var ctl = document.querySelector(".exl__ctl"); if (!ctl) return;
    var pb = $("sPlay");
    if (!playing) { pb.textContent = "Play"; pb.setAttribute("aria-pressed", "false"); }
    ctl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var S = window.PT3D && window.PT3D.stage;
      if (b === pb) { playing = !playing; pb.textContent = playing ? "Pause" : "Play"; pb.setAttribute("aria-pressed", playing ? "true" : "false"); if (S) S.play(playing); }
      if (b.hasAttribute("data-speed")) { speed = +b.getAttribute("data-speed"); $$("[data-speed]", ctl).forEach(function (x) { x.classList.toggle("is-on", x === b); }); if (S) S.speed(speed); if (!playing) pb.click(); }
      if (b.hasAttribute("data-view")) { view = b.getAttribute("data-view"); $$("[data-view]", ctl).forEach(function (x) { x.classList.toggle("is-on", x === b); }); if (S) S.view(view); }
      if (b.id === "sGlow") { glowOn = !glowOn; b.classList.toggle("is-on", glowOn); b.setAttribute("aria-pressed", glowOn ? "true" : "false"); if (S) S.glow(glowOn); }
    });
    var patSeg = seg($("exPat"), filter), q = $("exQ");
    function filter() {
      var p = patSeg.get(), s = (q.value || "").trim().toLowerCase();
      $$("#exList li").forEach(function (li, i) {
        var e = EX[i], okP = p === "all" || (GROUP[p] || [p]).indexOf(e.pattern) > -1;
        var hay = (e.name + " " + e.m.p.concat(e.m.s || []).map(function (k) { return MUS[k] || k; }).join(" ") + " " + e.equip.map(function (k) { return EQ[k] || k; }).join(" ") + " " + (PAT[e.pattern] || "")).toLowerCase();
        li.hidden = !(okP && (!s || hay.indexOf(s) > -1));
      });
    }
    q.addEventListener("input", filter);
    $("exList").addEventListener("click", function (e) { var b = e.target.closest("[data-ex]"); if (b) show(b.getAttribute("data-ex"), false); });
    $("exInfo").addEventListener("click", function (e) { var b = e.target.closest("[data-ex]"); if (b) show(b.getAttribute("data-ex"), false); });
    thumbs(); info(BY[cur]);
    var h = (location.hash || "").match(/^#ex-([a-z]+)$/); if (h && BY[h[1]]) show(h[1], true);
  })();

  /* ============================================================
     3. CALORIES & MACROS
     ============================================================ */
  (function () {
    var form = $("fuelForm"); if (!form) return;
    var st = load("pt_fuel_v1", { units: "metric", sex: "m", act: "1.375", fgoal: "lose" });
    var S = {};
    ["units", "sex", "act", "fgoal"].forEach(function (n) { S[n] = seg(form.querySelector('.seg[data-name="' + n + '"]'), function (v) { st[n] = v; if (n === "units") units(); calc(); }); S[n].set(st[n]); });
    ["fAge", "fCm", "fFt", "fIn", "fWt", "fWaist"].forEach(function (id) { if (st[id] != null && $(id)) $(id).value = st[id]; $(id).addEventListener("input", calc); });
    $("fRam").checked = !!st.ram; $("fRam").addEventListener("change", calc);
    function units() {
      var imp = st.units === "imperial";
      $$(".u-metric", form).forEach(function (el) { el.hidden = imp; }); $$(".u-imp", form).forEach(function (el) { el.hidden = !imp; });
      $$(".u-wt", form).forEach(function (el) { el.textContent = imp ? "lb" : "kg"; }); $$(".u-len", form).forEach(function (el) { el.textContent = imp ? "in" : "cm"; });
    }
    units();
    function calc() {
      var imp = st.units === "imperial", age = +$("fAge").value, wt = +$("fWt").value, cm = imp ? ((+$("fFt").value || 0) * 12 + (+$("fIn").value || 0)) * 2.54 : +$("fCm").value;
      var kg = imp ? wt * 0.453592 : wt, waist = +$("fWaist").value, waistCm = imp ? waist * 2.54 : waist;
      ["fAge", "fCm", "fFt", "fIn", "fWt", "fWaist"].forEach(function (id) { st[id] = $(id).value; }); st.ram = $("fRam").checked; save("pt_fuel_v1", st);
      var out = $("fuelOut");
      if (!(age >= 15 && age <= 90 && kg >= 30 && kg <= 300 && cm >= 120 && cm <= 230)) { out.innerHTML = '<div class="kcal"><p style="grid-column:1/-1;margin:0">Enter your age (15–90), height and weight to see your numbers.</p></div>'; return; }
      var bmr = 10 * kg + 6.25 * cm - 5 * age + (st.sex === "m" ? 5 : -161), tdee = bmr * +st.act;
      var adj = { lose: 0.8, keep: 1, gain: 1.1 }[st.fgoal], kcal = Math.round(tdee * adj / 10) * 10;
      var floor = st.sex === "m" ? 1500 : 1200, low = false; if (kcal < floor) { kcal = floor; low = true; }
      var pPerKg = st.fgoal === "keep" ? 1.6 : st.fgoal === "lose" ? 2.0 : 1.8, prot = Math.round(kg * pPerKg / 5) * 5;
      var fat = Math.round(kcal * 0.27 / 9 / 5) * 5, carbs = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4 / 5) * 5);
      var water = Math.round(kg * 0.035 * 10) / 10, bmi = kg / Math.pow(cm / 100, 2);
      var C = 2 * Math.PI * 70, tot = prot * 4 + fat * 9 + carbs * 4 || 1, segs = [[prot * 4, "#e2b65a"], [carbs * 4, "#7fb4ff"], [fat * 9, "#d0643c"]], off = 0;
      var ring = segs.map(function (s) { var L = (s[0] / tot) * C, c = '<circle cx="85" cy="85" r="70" stroke="' + s[1] + '" stroke-dasharray="' + Math.max(0, L - 3).toFixed(1) + " " + (C - Math.max(0, L - 3)).toFixed(1) + '" stroke-dashoffset="' + (-off).toFixed(1) + '"/>'; off += L; return c; }).join("");
      var whr = waistCm ? waistCm / cm : 0;
      var h = '<div class="kcal"><div class="kcal__ring"><svg viewBox="0 0 170 170"><circle cx="85" cy="85" r="70" stroke="rgba(255,255,255,.06)"/>' + ring + '</svg><div class="kcal__mid"><b>' + kcal.toLocaleString() + "</b><span>calories a day</span></div></div>" +
        '<div class="kcal__mac"><div class="mac"><i style="background:#e2b65a"></i><span>Protein</span><b>' + prot + ' g</b></div><div class="mac"><i style="background:#7fb4ff"></i><span>Carbs</span><b>' + carbs + ' g</b></div><div class="mac"><i style="background:#d0643c"></i><span>Fat</span><b>' + fat + " g</b></div>" +
        '<p style="margin:.3rem 0 0;color:var(--mute);font-size:.86rem">' + { lose: "About 20% under your estimated maintenance of " + Math.round(tdee).toLocaleString() + " kcal. Aim to lose around 0.5–1% of your body weight a week.", keep: "Your estimated maintenance. Expect your weight to hold within a kilo or so.", gain: "About 10% over your maintenance of " + Math.round(tdee).toLocaleString() + " kcal. Aim to gain around 0.25–0.5% of your body weight a week." }[st.fgoal] + (low ? " (Raised to a safe minimum: don't go lower without medical advice.)" : "") + "</p></div></div>";
      h += '<div class="fuel__cards"><div><b>' + Math.round(bmr).toLocaleString() + "</b><span>kcal your body uses at rest (BMR)</span></div><div><b>" + water + " L</b><span>water a day, roughly (more in heat and training)</span></div><div><b>" + (whr ? whr.toFixed(2) : bmi.toFixed(1)) + "</b><span>" + (whr ? "waist-to-height ratio; under 0.5 is the usual guide" : "BMI, a rough guide that doesn't know your muscle; add your waist for a better one") + "</span></div></div>";
      var meals = st.ram || $("fRam").checked ? [["Suhoor", 0.35, "Eggs or yogurt, oats or paratha, dates, water"], ["Iftar", 0.2, "Dates and water, then soup or fruit"], ["Dinner", 0.35, "Chicken, fish, daal or beef with rice or roti, and salad"], ["Before bed", 0.1, "Yogurt or milk"]] :
        [["Breakfast", 0.25, "Eggs, yogurt or oats"], ["Lunch", 0.3, "Chicken, daal or fish with rice or roti"], ["Snack", 0.15, "Fruit with yogurt, nuts or a shake"], ["Dinner", 0.3, "Protein, vegetables and a fist of carbs"]];
      h += '<div class="fuel__meals"><h4>' + (st.ram ? "Ramadan split" : "A simple day") + '</h4><table><tbody>' + meals.map(function (m) { return "<tr><th>" + m[0] + "<small>" + m[2] + "</small></th><td>" + Math.round(kcal * m[1] / 10) * 10 + " kcal<br>" + Math.round(prot * m[1]) + " g protein</td></tr>"; }).join("") + "</tbody></table>" +
        '<p class="fuel__src">Protein, roughly: 1 egg ≈ 6 g · 100 g cooked chicken breast ≈ 31 g · 1 cup cooked daal ≈ 18 g · 200 g plain yogurt ≈ 7 g. Estimates from the Mifflin-St Jeor equation; your real needs can differ. Not for pregnancy, under-18s or medical conditions: ask your doctor.</p></div>';
      out.innerHTML = h;
    }
    calc();
  })();

  /* ============================================================
     4. 1-REP MAX + PLATE LOADER
     ============================================================ */
  (function () {
    var f = $("rmForm"); if (!f) return;
    var st = load("pt_rm_v1", { u: "kg" }), U = seg(f.querySelector('.seg[data-name="rmu"]'), function (v) { st.u = v; bar(); calc(); plates(); });
    U.set(st.u);
    if (st.w) $("rmW").value = st.w; if (st.r) $("rmR").value = st.r; if (st.lift) $("rmLift").value = st.lift;
    ["rmW", "rmR", "rmLift"].forEach(function (id) { $(id).addEventListener("input", calc); });
    var oneRm = 0;
    function calc() {
      var w = +$("rmW").value, r = Math.round(+$("rmR").value), o = $("rmOut");
      st.w = $("rmW").value; st.r = $("rmR").value; st.lift = $("rmLift").value; save("pt_rm_v1", st);
      if (!(w > 0 && r >= 1 && r <= 15)) { o.innerHTML = "<p>Enter a weight and 1–15 reps.</p>"; return; }
      var ep = w * (1 + r / 30), br = w * 36 / (37 - r), rm = r === 1 ? w : (ep + br) / 2; oneRm = rm;
      var step = st.u === "kg" ? 2.5 : 5, rnd = function (x) { return Math.round(x / step) * step; };
      var rows = [[100, 1, "Max: test with a spotter"], [95, 2, ""], [90, 3, "Strength"], [85, 5, "Strength"], [80, 7, "Strength & size"], [75, 9, "Muscle"], [70, 11, "Muscle"], [65, 14, "Muscle & technique"], [60, 17, "Technique & warm-up"]];
      o.innerHTML = '<div class="str__big"><b>' + rnd(rm) + " " + st.u + "</b><span>estimated 1-rep max on the " + esc($("rmLift").value.toLowerCase()) + " (Epley " + rnd(ep) + ", Brzycki " + rnd(br) + ")</span></div>" +
        '<table class="str__tbl"><thead><tr><th>% of max</th><th>Weight</th><th>About</th><th>Good for</th></tr></thead><tbody>' +
        rows.map(function (x) { var you = Math.abs(x[1] - r) <= 0 || (r > 1 && x[1] === r); return '<tr class="' + (you ? "is-you" : "") + '"><td>' + x[0] + "%</td><td>" + rnd(rm * x[0] / 100) + " " + st.u + "</td><td>" + x[1] + (x[1] === 1 ? " rep" : " reps") + "</td><td>" + x[2] + "</td></tr>"; }).join("") +
        '</tbody></table><p style="color:var(--dim);font-size:.8rem;margin:.6rem 0 0">Estimates are most accurate from sets of 2–10 reps. Never test a true max without a spotter or safety bars. <button type="button" class="ulink" id="rmLoad" style="padding:0">Load ' + rnd(rm * 0.8) + " " + st.u + " (80%) on the bar ›</button></p>";
    }
    f.addEventListener("click", function (e) { if (e.target.id === "rmLoad") { $("plT").value = Math.round(oneRm * 0.8 / (st.u === "kg" ? 2.5 : 5)) * (st.u === "kg" ? 2.5 : 5); plates(); } });
    // plate loader
    var KG = [[25, "#e0433a", 96], [20, "#3f7be0", 96], [15, "#f0c330", 88], [10, "#3fb36b", 78], [5, "#e8ebef", 60], [2.5, "#e0433a", 48], [1.25, "#c9ced6", 40]];
    var LB = [[45, "#3f7be0", 96], [35, "#f0c330", 90], [25, "#3fb36b", 80], [10, "#e8ebef", 64], [5, "#e0433a", 52], [2.5, "#c9ced6", 42]];
    function bar() {
      var sel = $("plBar"), v = sel.value;
      sel.innerHTML = st.u === "kg" ? '<option value="20">20 kg bar</option><option value="15">15 kg bar</option><option value="10">10 kg bar</option>' : '<option value="45">45 lb bar</option><option value="35">35 lb bar</option><option value="15">15 lb bar</option>';
      if (sel.querySelector('option[value="' + v + '"]')) sel.value = v;
    }
    bar();
    ["plT", "plBar"].forEach(function (id) { $(id).addEventListener("input", plates); $(id).addEventListener("change", plates); });
    function plates() {
      var T = +$("plT").value, B = +$("plBar").value, set = st.u === "kg" ? KG : LB, side = (T - B) / 2, list = [], left = side;
      if (!(T >= B)) { $("plTxt").innerHTML = "The bar alone weighs " + B + " " + st.u + "."; draw([]); return; }
      set.forEach(function (p) { while (left >= p[0] - 1e-6) { list.push(p); left -= p[0]; } });
      left = Math.round(left * 100) / 100;
      draw(list);
      var counts = {}; list.forEach(function (p) { counts[p[0]] = (counts[p[0]] || 0) + 1; });
      $("plTxt").innerHTML = "Each side: <b>" + (list.length ? Object.keys(counts).sort(function (a, b) { return b - a; }).map(function (k) { return counts[k] + " × " + k; }).join(" + ") : "nothing") + "</b> " + st.u + (left > 0 ? " · " + left + " " + st.u + " left over per side: closest load is " + (T - left * 2) + " " + st.u : "") + ".";
    }
    function draw(list) {
      var s = '<rect x="0" y="69" width="520" height="12" rx="3" fill="#8e949c"/><rect x="0" y="69" width="520" height="3" fill="#c9ced6"/><rect x="40" y="58" width="16" height="34" rx="3" fill="#c9ced6"/><rect x="464" y="58" width="16" height="34" rx="3" fill="#c9ced6"/>';
      var x = 58;
      list.slice(0, 12).forEach(function (p) { var w = p[0] >= 20 || p[0] >= 45 ? 22 : p[0] >= 10 ? 18 : 12, h = p[2]; s += '<rect x="' + x + '" y="' + (75 - h / 2 * 1.4) + '" width="' + w + '" height="' + h * 1.4 + '" rx="4" fill="' + p[1] + '" stroke="#0b0c0f" stroke-width="1.5"/>'; x += w + 2; });
      x = 462;
      list.slice(0, 12).forEach(function (p) { var w = p[0] >= 20 || p[0] >= 45 ? 22 : p[0] >= 10 ? 18 : 12, h = p[2]; x -= w; s += '<rect x="' + x + '" y="' + (75 - h / 2 * 1.4) + '" width="' + w + '" height="' + h * 1.4 + '" rx="4" fill="' + p[1] + '" stroke="#0b0c0f" stroke-width="1.5"/>'; x -= 2; });
      $("plSvg").innerHTML = s;
    }
    calc(); plates();
  })();

  /* ============================================================
     5. INTERVAL TIMER
     ============================================================ */
  (function () {
    var root = document.querySelector(".tm"); if (!root) return;
    var P = { tabata: [20, 10, 8], hiit: [40, 20, 10], emom: [60, 0, 10], circuit: [45, 15, 12] }, cfg = P.tabata.slice(), pre = "tabata";
    var phase = "ready", left = 0, round = 1, timer = 0, lastT = 0, sound = load("pt_snd", true), lock = null, actx = null, total = 0, elapsed = 0;
    var preSeg = seg($("tmPre"), function (v) { setPre(v); });
    function setPre(v) { pre = v; $("tmCustom").hidden = v !== "custom"; cfg = v === "custom" ? [+$("tmW").value || 30, +$("tmRst").value || 0, +$("tmN").value || 10] : P[v].slice(); reset(); }
    ["tmW", "tmRst", "tmN"].forEach(function (id) { $(id).addEventListener("input", function () { if (pre === "custom") setPre("custom"); }); });
    function fmt(s) { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
    function names() {
      if (!$("tmUse").checked || !plan) return null;
      var d = plan.days[0]; return d.items.map(function (x) { return x.name; });
    }
    function paint() {
      var dur = phase === "rest" ? cfg[1] : phase === "work" ? cfg[0] : phase === "get" ? 5 : cfg[0];
      $("tmNum").textContent = fmt(phase === "ready" ? cfg[0] : phase === "done" ? 0 : left);
      $("tmPhase").textContent = { ready: "Ready", get: "Get ready", work: "Work", rest: "Rest", done: "Done!" }[phase];
      $("tmRound").textContent = phase === "done" ? cfg[2] + " rounds complete" : "Round " + round + " of " + cfg[2];
      var n = names(); $("tmEx").textContent = n && n.length && phase !== "done" ? (phase === "rest" ? "Next: " : "") + n[(round - 1 + (phase === "rest" ? 1 : 0)) % n.length] : "";
      var frac = phase === "work" || phase === "rest" || phase === "get" ? left / dur : 1;
      $("tmProg").style.strokeDashoffset = (603.2 * (1 - frac)).toFixed(1);
      root.classList.toggle("is-rest", phase === "rest" || phase === "get");
      var rem = phase === "ready" ? total : Math.max(0, total - elapsed);
      $("tmTotal").textContent = "Total " + fmt(total) + (phase !== "ready" && phase !== "done" ? " · " + fmt(rem) + " to go" : "") + " · " + cfg[0] + " s work" + (cfg[1] ? " / " + cfg[1] + " s rest" : "") + " × " + cfg[2];
    }
    function beep(f, d, n) {
      if (!sound) return;
      try {
        actx = actx || new (window.AudioContext || window.webkitAudioContext)();
        for (var i = 0; i < (n || 1); i++) {
          var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * (d + 0.08);
          o.type = "square"; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
          o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + d + 0.02);
        }
      } catch (e) { /* no audio */ }
    }
    function wake(on) {
      try {
        if (on && "wakeLock" in navigator && !lock) navigator.wakeLock.request("screen").then(function (l) { lock = l; l.addEventListener("release", function () { lock = null; }); }).catch(function () {});
        if (!on && lock) { lock.release(); lock = null; }
      } catch (e) { /* ignore */ }
    }
    function reset() { stop(); phase = "ready"; round = 1; left = cfg[0]; elapsed = 0; total = cfg[2] * cfg[0] + (cfg[2] - 1) * cfg[1]; paint(); $("tmGo").textContent = "Start"; root.classList.toggle("is-go", false); }
    function stop() { cancelAnimationFrame(timer); timer = 0; wake(false); }
    var prevSec = -1;
    function tick(t) {
      var dt = Math.min(0.5, (t - lastT) / 1000); lastT = t;
      left -= dt; if (phase === "work" || phase === "rest") elapsed += dt;
      var sec = Math.ceil(left);
      if (sec !== prevSec && sec <= 3 && sec > 0) beep(660, 0.09);
      prevSec = sec;
      if (left <= 0) {
        if (phase === "get") { phase = "work"; left += cfg[0]; beep(990, 0.32); vibrate(300); }
        else if (phase === "work") {
          if (round >= cfg[2]) { phase = "done"; paint(); beep(990, 0.18, 3); vibrate([200, 100, 200, 100, 400]); stop(); $("tmGo").textContent = "Again"; root.classList.toggle("is-go", false); return; }
          if (cfg[1] > 0) { phase = "rest"; left += cfg[1]; beep(440, 0.32); vibrate(150); } else { round++; left += cfg[0]; beep(990, 0.32); vibrate(300); }
        } else if (phase === "rest") { phase = "work"; round++; left += cfg[0]; beep(990, 0.32); vibrate(300); }
      }
      paint();
      timer = requestAnimationFrame(tick);
    }
    $("tmGo").addEventListener("click", function () {
      if (timer) { stop(); $("tmGo").textContent = "Resume"; root.classList.toggle("is-go", false); return; }
      if (phase === "done" || phase === "ready") { round = 1; elapsed = 0; phase = "get"; left = 5; prevSec = -1; }
      beep(880, 0.06); wake(true); lastT = performance.now(); timer = requestAnimationFrame(tick);
      $("tmGo").textContent = "Pause"; root.classList.add("is-go");
    });
    $("tmReset").addEventListener("click", reset);
    var sb = $("tmSound");
    function sndLabel() { sb.textContent = sound ? "Sound on" : "Sound off"; sb.setAttribute("aria-pressed", sound ? "true" : "false"); }
    sndLabel(); sb.addEventListener("click", function () { sound = !sound; save("pt_snd", sound); sndLabel(); if (sound) beep(880, 0.06); });
    $("tmUse").addEventListener("change", paint);
    document.addEventListener("visibilitychange", function () { if (!document.hidden && timer) wake(true); });
    window.PTTimer = { preset: function (v) { preSeg.set(v); setPre(v); } };
    reset();
  })();

  /* ============================================================
     6. PROGRESS LOG
     ============================================================ */
  (function () {
    var f = $("pgForm"); if (!f) return;
    var KEY = "pt_log_v1", log = load(KEY, []), show = "w";
    $("pgD").value = new Date().toISOString().slice(0, 10);
    var showSeg = seg($("pgShow"), function (v) { show = v; chart(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var d = $("pgD").value, w = +$("pgW").value, wa_ = +$("pgWaist").value, l = +$("pgL").value, err = $("pgErr");
      if (!d || !(w || wa_ || l)) { err.hidden = false; err.textContent = "Add a date and at least one number."; return; }
      err.hidden = true;
      log = log.filter(function (x) { return x.d !== d || x.lift !== $("pgLift").value; });
      log.push({ d: d, w: w || null, waist: wa_ || null, lift: $("pgLift").value, l: l || null, n: $("pgN").value.trim() });
      log.sort(function (a, b) { return a.d < b.d ? -1 : 1; });
      save(KEY, log); ["pgW", "pgWaist", "pgL", "pgN"].forEach(function (id) { $(id).value = ""; });
      draw(); toast("Logged ✓");
    });
    $("pgBody").addEventListener("click", function (e) { var b = e.target.closest("[data-del]"); if (!b) return; log.splice(+b.getAttribute("data-del"), 1); save(KEY, log); draw(); });
    $("pgClear").addEventListener("click", function () { if (!log.length) return; if (confirm("Delete every entry in your progress log on this phone?")) { log = []; save(KEY, log); draw(); } });
    $("pgCsv").addEventListener("click", function () {
      if (!log.length) { toast("Nothing logged yet"); return; }
      var csv = "date,body_weight,waist,lift,best_set,notes\n" + log.map(function (x) { return [x.d, x.w || "", x.waist || "", x.lift, x.l || "", '"' + String(x.n || "").replace(/"/g, '""') + '"'].join(","); }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "training-log.csv"; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 500);
    });
    $("pgSend").addEventListener("click", function () {
      if (!log.length) { toast("Nothing logged yet"); return; }
      var first = log[0], last = log[log.length - 1], ws = log.filter(function (x) { return x.w; });
      var t = "Hi Adeel, here's my training log (" + log.length + " entries, " + first.d + " to " + last.d + ").";
      if (ws.length > 1) t += "\nBody weight: " + ws[0].w + " → " + ws[ws.length - 1].w + " (" + (ws[ws.length - 1].w - ws[0].w > 0 ? "+" : "") + (ws[ws.length - 1].w - ws[0].w).toFixed(1) + ")";
      var wst = log.filter(function (x) { return x.waist; }); if (wst.length > 1) t += "\nWaist: " + wst[0].waist + " → " + wst[wst.length - 1].waist;
      t += "\n\nLast 8 entries:\n" + log.slice(-8).map(function (x) { return x.d + " · " + [x.w ? "weight " + x.w : "", x.waist ? "waist " + x.waist : "", x.l ? x.lift.toLowerCase() + " " + x.l : "", x.n].filter(Boolean).join(" · "); }).join("\n");
      wa(t);
    });
    function series() {
      return log.filter(function (x) { return show === "lift" ? x.l && x.lift === $("pgLift").value : x[show]; }).map(function (x) { return { d: x.d, v: show === "lift" ? x.l : x[show] }; });
    }
    $("pgLift").addEventListener("change", function () { if (show === "lift") chart(); });
    function chart() {
      var s = series(), svg = $("pgChart"), W = 600, H = 240, L = 46, R = 14, T = 18, B = 30;
      if (s.length < 2) { svg.innerHTML = '<text x="300" y="120" text-anchor="middle" fill="#7c848f" font-size="14" font-family="system-ui">' + (s.length ? "One more entry and your chart appears" : "Log a few weeks to see your trend") + "</text>"; return; }
      var t0 = Date.parse(s[0].d), t1 = Date.parse(s[s.length - 1].d) || t0 + 1, v0 = Infinity, v1 = -Infinity;
      s.forEach(function (p) { v0 = Math.min(v0, p.v); v1 = Math.max(v1, p.v); });
      var pad = (v1 - v0) * 0.15 || 1; v0 -= pad; v1 += pad;
      var X = function (d) { return L + ((Date.parse(d) - t0) / Math.max(1, t1 - t0)) * (W - L - R); }, Y = function (v) { return T + (1 - (v - v0) / (v1 - v0)) * (H - T - B); };
      var h = "";
      for (var i = 0; i <= 4; i++) { var v = v0 + (v1 - v0) * i / 4, y = Y(v); h += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y + '" y2="' + y + '" stroke="rgba(255,255,255,.06)"/><text x="' + (L - 8) + '" y="' + (y + 4) + '" text-anchor="end" fill="#7c848f" font-size="11" font-family="system-ui">' + (Math.round(v * 10) / 10) + "</text>"; }
      var pts = s.map(function (p) { return X(p.d).toFixed(1) + "," + Y(p.v).toFixed(1); });
      h += '<defs><linearGradient id="pgG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e2b65a" stop-opacity=".35"/><stop offset="1" stop-color="#e2b65a" stop-opacity="0"/></linearGradient></defs>';
      h += '<path d="M' + pts[0].split(",")[0] + "," + (H - B) + " L" + pts.join(" L") + " L" + pts[pts.length - 1].split(",")[0] + "," + (H - B) + 'Z" fill="url(#pgG)"/>';
      h += '<polyline points="' + pts.join(" ") + '" fill="none" stroke="#e2b65a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
      s.forEach(function (p) { h += '<circle cx="' + X(p.d).toFixed(1) + '" cy="' + Y(p.v).toFixed(1) + '" r="4" fill="#0c0d16" stroke="#e2b65a" stroke-width="2"><title>' + p.d + ": " + p.v + "</title></circle>"; });
      h += '<text x="' + L + '" y="' + (H - 8) + '" fill="#7c848f" font-size="11" font-family="system-ui">' + s[0].d + '</text><text x="' + (W - R) + '" y="' + (H - 8) + '" text-anchor="end" fill="#7c848f" font-size="11" font-family="system-ui">' + s[s.length - 1].d + "</text>";
      var diff = s[s.length - 1].v - s[0].v;
      h += '<text x="' + (W - R) + '" y="14" text-anchor="end" fill="#e2b65a" font-size="13" font-weight="700" font-family="system-ui">' + (diff > 0 ? "+" : "") + (Math.round(diff * 10) / 10) + " since " + s[0].d + "</text>";
      svg.innerHTML = h;
    }
    function draw() {
      $("pgBody").innerHTML = log.length ? log.map(function (x, i) { return "<tr><td>" + esc(x.d) + "</td><td>" + (x.w || "–") + "</td><td>" + (x.waist || "–") + "</td><td>" + (x.l ? esc(x.lift.replace(" (reps)", "")) + " " + x.l : "–") + "</td><td>" + esc(x.n || "") + '</td><td><button type="button" data-del="' + i + '" aria-label="Delete the entry for ' + esc(x.d) + '">×</button></td></tr>'; }).reverse().join("") : '<tr><td colspan="6" class="pg__empty">No entries yet. Your first one is the most important.</td></tr>';
      chart();
    }
    draw();
    showSeg.set("w");
  })();

  /* ============================================================
     7. CONSULT FORM
     ============================================================ */
  (function () {
    var form = $("ptForm"); if (!form) return;
    var KEY = "pt_req_v1", saved = load(KEY, null), pendingRef = "";
    var CHIPS = ["goal", "format", "exp", "days", "time", "lang"], C = {};
    CHIPS.forEach(function (n) { C[n] = seg(form.querySelector('.chips[data-name="' + n + '"]')); });
    var HQ = $$("#hcList li");
    HQ.forEach(function (li) {
      var yn = li.querySelector(".yn");
      $$("button", yn).forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-on") ? "true" : "false"); });
      yn.setAttribute("role", "group"); yn.setAttribute("aria-label", li.querySelector("span").textContent);
      yn.addEventListener("click", function (e) {
        var b = e.target.closest("button"); if (!b) return;
        $$("button", yn).forEach(function (x) { x.classList.toggle("is-on", x === b); x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        hcNote();
      });
    });
    function yes() { return HQ.filter(function (li) { var on = li.querySelector(".yn .is-on"); return on && on.getAttribute("data-v") === "Yes"; }); }
    function hcNote() { $("hcNote").hidden = !yes().length; }
    function health() { var y = yes(); return y.length ? "YES to: " + y.map(function (li) { return li.querySelector("span").textContent.replace(/\?$/, ""); }).join(" | ") : "No to all questions"; }
    function sync() { CHIPS.forEach(function (n) { var v = C[n].get(); form.elements[n].value = [].concat(v).join(", "); }); form.elements.health.value = health(); }
    function newRef() {
      var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", r = new Uint32Array(6);
      if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r); else for (var k = 0; k < 6; k++) r[k] = Math.random() * 1e9;
      for (var i = 0; i < 6; i++) s += a[r[i] % a.length];
      return "PT-" + s;
    }
    function validate() {
      var f = form.elements, err = [], bad = [];
      if (f.name.value.trim().length < 2) { err.push("your name"); bad.push(f.name); }
      if (f.phone.value.replace(/\D/g, "").length < 7) { err.push("a WhatsApp number"); bad.push(f.phone); }
      if (f.email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value.trim())) { err.push("a valid email (or leave it empty)"); bad.push(f.email); }
      if (f.age.value && !(+f.age.value >= 12 && +f.age.value <= 95)) { err.push("an age between 12 and 95 (or leave it empty)"); bad.push(f.age); }
      if (!f.consent.checked) err.push("your OK to be contacted");
      $$("input", form).forEach(function (i) { i.classList.toggle("is-bad", bad.indexOf(i) > -1); });
      var e = $("ptErr");
      if (err.length) { e.hidden = false; e.textContent = "Please add " + err.join(", ") + "."; (bad[0] || f.consent).focus(); return false; }
      e.hidden = true; return true;
    }
    var ROWS = [["goal", "Goal"], ["format", "Format"], ["exp", "Experience"], ["days", "Days a week"], ["time", "Best time"], ["health", "Health check"], ["injuries", "Injuries / pain"], ["name", "Name"], ["phone", "WhatsApp"], ["email", "Email"], ["city", "Based in"], ["age", "Age"], ["lang", "Language"], ["notes", "Notes"], ["plan", "Plan from the builder"]];
    function collect(ref) { var f = form.elements, d = { ref: ref, at: new Date().toISOString() }; ROWS.forEach(function (r) { d[r[0]] = (f[r[0]].value || "").trim(); }); return d; }
    function text(d) {
      var t = "PERSONAL TRAINING CONSULT\nReference: " + d.ref + "\nHi Adeel, I'd like to start personal training.\n";
      ROWS.forEach(function (r) { if (d[r[0]]) t += "\n" + r[1] + ": " + d[r[0]]; });
      return t + "\n\nSent from " + location.href.split("#")[0];
    }
    function done(d) {
      var first = esc((d.name || "").split(" ")[0]), box = $("ptDone");
      box.innerHTML = '<span class="start__ref">REFERENCE ' + esc(d.ref) + "</span><h3>Thanks" + (first ? ", " + first : "") + ". Let's get to work.</h3>" +
        "<p>I'll message you on WhatsApp" + (d.lang === "Urdu" ? " in Urdu" : "") + " to set up your consult and quote your plan. Keep your reference handy.</p>" +
        (/YES/.test(d.health) ? '<p class="hc__note">You answered yes to a health question. Please check with your doctor before we start; I\'ll plan around whatever they advise.</p>' : "") +
        '<p class="start__status" id="ptStatus">Sending to my inbox…</p>' +
        '<table class="start__sum">' + ROWS.filter(function (r) { return d[r[0]] && r[0] !== "plan"; }).map(function (r) { return "<tr><th>" + r[1] + "</th><td>" + esc(d[r[0]]) + "</td></tr>"; }).join("") + (d.plan ? "<tr><th>Plan</th><td>Attached ✓</td></tr>" : "") + "</table>" +
        '<div class="start__acts"><button type="button" class="pbtn pbtn--volt pbtn--sm" data-act="wa">Send on WhatsApp</button><button type="button" class="pbtn pbtn--ghost pbtn--sm" data-act="copy">Copy</button>' +
        (navigator.share ? '<button type="button" class="pbtn pbtn--ghost pbtn--sm" data-act="share">Share with a training partner</button>' : "") +
        '<button type="button" class="pbtn pbtn--ghost pbtn--sm" data-act="edit">Edit</button></div>';
      box.hidden = false; form.hidden = true; $("startBack").hidden = true;
    }
    $("ptDone").addEventListener("click", function (e) {
      var b = e.target.closest("[data-act]"); if (!b || !saved) return;
      var act = b.getAttribute("data-act"), t = text(saved);
      if (act === "wa") wa(t);
      if (act === "copy") copy(t, b);
      if (act === "share") navigator.share({ title: "Personal training with Adeel", text: "I'm starting personal training. Train with me:", url: location.href.split("#")[0] }).catch(function () {});
      if (act === "edit") { fill(saved); form.hidden = false; $("ptDone").hidden = true; go("start"); }
    });
    function fill(d) {
      var f = form.elements;
      ["name", "phone", "email", "city", "age", "notes", "injuries", "plan"].forEach(function (k) { if (d[k] != null && d[k] !== "") f[k].value = d[k]; });
      CHIPS.forEach(function (n) { if (d[n]) C[n].set(String(d[n]).split(", ")); });
      if (d.health && /YES to: /.test(d.health)) { var ys = d.health.replace("YES to: ", "").split(" | "); HQ.forEach(function (li) { var q = li.querySelector("span").textContent.replace(/\?$/, ""), y = ys.indexOf(q) > -1; $$(".yn button", li).forEach(function (b) { var on = (b.getAttribute("data-v") === "Yes") === y; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }); hcNote(); }
      f.consent.checked = true;
      if (d.plan) { var p = $("ptPlanned"); p.hidden = false; p.textContent = "✓ Your plan from the builder is attached."; }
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
      var box = $("ptDone"); box.focus({ preventScroll: true }); box.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
    });
    form.addEventListener("inbox:sent", function (e) {
      var s = $("ptStatus"); if (!s) return;
      if (e.detail && e.detail.ok) { s.textContent = "✓ Saved to my inbox. WhatsApp is there too for a quicker reply."; s.className = "start__status ok"; }
      else s.textContent = "Couldn't reach my inbox just now, so please tap \"Send on WhatsApp\" to make sure I get it.";
    });
    form.addEventListener("input", function (e) { if (e.target.classList.contains("is-bad")) e.target.classList.toggle("is-bad", false); });
    document.addEventListener("pt:goal", function (e) { C.goal.set(e.detail); });
    if (saved && saved.ref) {
      var back = $("startBack");
      back.innerHTML = "<p>Welcome back" + (saved.name ? ", " + esc(saved.name.split(" ")[0]) : "") + ". You sent your consult request on " + new Date(saved.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + " · reference <strong>" + esc(saved.ref) + "</strong>.</p>" +
        '<button type="button" class="pbtn pbtn--volt pbtn--sm" data-back="view">View</button><button type="button" class="pbtn pbtn--ghost pbtn--sm" data-back="edit">Update</button>';
      back.hidden = false;
      back.addEventListener("click", function (e) {
        var b = e.target.closest("[data-back]"); if (!b) return;
        if (b.getAttribute("data-back") === "view") { done(saved); var s = $("ptStatus"); if (s) s.textContent = "Already sent. Tap \"Send on WhatsApp\" if you'd like to send it again."; }
        else { fill(saved); back.hidden = true; }
      });
    }
  })();
})();
