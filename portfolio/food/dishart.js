/* MoonLikeReviews dish art: original, procedural SVG illustrations of every must-order dish
   (biryani, karahi, nihari, tikka, naan, burgers, sushi, chai, kulfi…) on gold-rimmed plates
   under moonlight, and a moonlit "table" scene for each restaurant.
   These are illustrations, not photos: real photos and menus stay on Google (linked).
   API: MLArt.kind(name, cuisine) · MLArt.dish(name, cuisine, {lite}) · MLArt.table(item, city)
        MLArt.line(name, cuisine) → [english, urdu] */
(function () {
  "use strict";

  /* ---------- tiny helpers ---------- */
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var t = seed >>> 0; return function () { t += 0x6D2B79F5; var r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; }
  function n1(v) { return Math.round(v * 10) / 10; }
  function at(a) { var s = ""; for (var k in a) if (a[k] != null) s += " " + k + '="' + a[k] + '"'; return s; }
  function C(x, y, r, f, a) { return "<circle" + at({ cx: n1(x), cy: n1(y), r: n1(r), fill: f }) + (a || "") + "/>"; }
  function E(x, y, rx, ry, f, rot, a) { if (typeof rot === "string") { a = rot; rot = 0; } return "<ellipse" + at({ cx: n1(x), cy: n1(y), rx: n1(rx), ry: n1(ry), fill: f, transform: rot ? "rotate(" + n1(rot) + " " + n1(x) + " " + n1(y) + ")" : null }) + (a || "") + "/>"; }
  function P(d, f, a) { return '<path d="' + d + '" fill="' + f + '"' + (a || "") + "/>"; }
  function L(d, s, w, a) { return '<path d="' + d + '" fill="none" stroke="' + s + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (a || "") + "/>"; }
  function Rr(x, y, w, h, rx, f, rot, a) { if (typeof rot === "string") { a = rot; rot = 0; } return "<rect" + at({ x: n1(x), y: n1(y), width: n1(w), height: n1(h), rx: n1(rx), fill: f, transform: rot ? "rotate(" + n1(rot) + " " + n1(x + w / 2) + " " + n1(y + h / 2) + ")" : null }) + (a || "") + "/>"; }
  function G(inner, t, a) { return '<g transform="' + t + '"' + (a || "") + ">" + inner + "</g>"; }
  function op(o) { return ' opacity="' + o + '"'; }
  function disc(r, R) { var a = r() * 6.2832, d = Math.sqrt(r()) * R; return [Math.cos(a) * d, Math.sin(a) * d]; }
  function pick(r, arr) { return arr[Math.floor(r() * arr.length)]; }
  function many(n, fn) { var s = ""; for (var i = 0; i < n; i++) s += fn(i); return s; }
  function blob(cx, cy, R, r, k, wob) { // irregular rounded blob
    k = k || 9; wob = wob == null ? .22 : wob; var pts = [];
    for (var i = 0; i < k; i++) { var a = i / k * 6.2832, rr = R * (1 - wob / 2 + r() * wob); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    var d = "M" + n1((pts[0][0] + pts[k - 1][0]) / 2) + " " + n1((pts[0][1] + pts[k - 1][1]) / 2);
    for (var j = 0; j < k; j++) { var p = pts[j], q = pts[(j + 1) % k]; d += "Q" + n1(p[0]) + " " + n1(p[1]) + " " + n1((p[0] + q[0]) / 2) + " " + n1((p[1] + q[1]) / 2); }
    return d + "Z";
  }

  /* ---------- shared gradients (added to the page once) ---------- */
  var DEFS = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
    '<radialGradient id="daBg" cx=".72" cy=".22" r=".95"><stop offset="0" stop-color="#2d3a80"/><stop offset=".55" stop-color="#131a4a"/><stop offset="1" stop-color="#070a1d"/></radialGradient>' +
    '<linearGradient id="daGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2c8"/><stop offset=".5" stop-color="#f2c96b"/><stop offset="1" stop-color="#9c6a1c"/></linearGradient>' +
    '<radialGradient id="daPlate" cx=".64" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#e8ebf4"/><stop offset="1" stop-color="#aab2c9"/></radialGradient>' +
    '<radialGradient id="daWell" cx=".6" cy=".38" r=".75"><stop offset="0" stop-color="#fbfcff"/><stop offset="1" stop-color="#d8dce8"/></radialGradient>' +
    '<radialGradient id="daIron" cx=".64" cy=".32" r=".85"><stop offset="0" stop-color="#62626c"/><stop offset=".6" stop-color="#2a2a31"/><stop offset="1" stop-color="#101013"/></radialGradient>' +
    '<radialGradient id="daClay" cx=".64" cy=".32" r=".85"><stop offset="0" stop-color="#d3885a"/><stop offset="1" stop-color="#6a3016"/></radialGradient>' +
    '<radialGradient id="daGlaze" cx=".64" cy=".3" r=".85"><stop offset="0" stop-color="#3b4d86"/><stop offset=".7" stop-color="#1a2450"/><stop offset="1" stop-color="#0c1230"/></radialGradient>' +
    '<linearGradient id="daWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b47a45"/><stop offset="1" stop-color="#5a361a"/></linearGradient>' +
    '<linearGradient id="daSlate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#454b58"/><stop offset="1" stop-color="#191c23"/></linearGradient>' +
    '<linearGradient id="daSilver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6fb"/><stop offset=".5" stop-color="#b9c0d0"/><stop offset="1" stop-color="#6c7386"/></linearGradient>' +
    '<radialGradient id="daShine" cx=".4" cy=".35" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="daShade" cx=".5" cy=".5" r=".5"><stop offset=".55" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="daGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe6a6" stop-opacity=".9"/><stop offset="1" stop-color="#ffe6a6" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="daGlass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".42"/><stop offset=".18" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity=".3"/></linearGradient>' +
    '<linearGradient id="daBun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3b862"/><stop offset="1" stop-color="#b0642a"/></linearGradient>' +
    '<linearGradient id="daCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8b064"/><stop offset="1" stop-color="#a0602a"/></linearGradient>' +
    '<linearGradient id="daSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070b24"/><stop offset=".55" stop-color="#16205a"/><stop offset="1" stop-color="#2b2660"/></linearGradient>' +
    '<linearGradient id="daTable" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2414"/><stop offset="1" stop-color="#120a05"/></linearGradient>' +
    '<radialGradient id="daMoon" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fffdf4"/><stop offset=".7" stop-color="#efe6cc"/><stop offset="1" stop-color="#c9bd9c"/></radialGradient>' +
    "</defs></svg>";
  function ensureDefs() { if (document.getElementById("daBg")) return; var d = document.createElement("div"); d.innerHTML = DEFS; document.body.appendChild(d.firstChild); }

  /* ---------- reusable pieces ---------- */
  function shadow(cx, cy, rx, ry) { return E(cx, cy, rx, ry, "url(#daShade)"); }
  function plate(R) { R = R || 84; return shadow(104, 109, R + 6, R + 6) + C(100, 100, R, "url(#daPlate)") + C(100, 100, R - 1.5, "none", ' stroke="url(#daGold)" stroke-width="2.4"') + C(100, 100, R * .72, "url(#daWell)", ' stroke="#8c96b4" stroke-opacity=".22"'); }
  function bowl(R, glaze) { R = R || 80; return shadow(104, 110, R + 6, R + 6) + C(100, 100, R, glaze ? "url(#daGlaze)" : "url(#daPlate)") + C(100, 100, R - 1.5, "none", ' stroke="url(#daGold)" stroke-width="2.4"') + C(100, 100, R - 8, glaze ? "#0e1533" : "#d7dbe6", op(.5)); }
  function wok() { return C(16, 100, 11, "none", ' stroke="#2c2c33" stroke-width="6"') + C(184, 100, 11, "none", ' stroke="#2c2c33" stroke-width="6"') + shadow(104, 110, 86, 86) + C(100, 100, 80, "url(#daIron)") + C(100, 100, 79, "none", ' stroke="#fff" stroke-opacity=".18" stroke-width="2"'); }
  function clay() { return shadow(104, 110, 86, 86) + C(100, 100, 80, "url(#daClay)") + C(100, 100, 78, "none", ' stroke="#f0b080" stroke-opacity=".6" stroke-width="3"'); }
  function board(round) { return round ? shadow(104, 110, 92, 92) + C(100, 100, 88, "url(#daWood)") + C(100, 100, 86, "none", ' stroke="#3a2210" stroke-opacity=".5" stroke-width="2"') + many(5, function (i) { return C(100, 100, 20 + i * 15, "none", ' stroke="#3a2210" stroke-opacity=".12"'); })
    : shadow(104, 112, 92, 60) + Rr(14, 48, 172, 108, 18, "url(#daWood)", -8) + many(6, function (i) { return L("M24 " + (66 + i * 16) + "Q100 " + (60 + i * 16) + " 176 " + (54 + i * 16), "#3a2210", 1, op(.18)); }); }
  function slate() { return shadow(104, 112, 92, 58) + Rr(14, 52, 172, 100, 10, "url(#daSlate)", -10) + Rr(16, 54, 168, 96, 9, "none", -10, ' stroke="#fff" stroke-opacity=".1"'); }
  function saucer(y, w) { y = y || 160; w = w || 74; return E(102, y + 6, w + 6, 16, "url(#daShade)") + E(100, y, w, 15, "url(#daPlate)") + E(100, y, w - 1, 14, "none", 0, ' stroke="url(#daGold)" stroke-width="2"') + E(100, y - 2, w * .55, 8, "#cfd4e2", 0, op(.6)); }
  function shine(cx, cy, rx, ry, o) { return E(cx, cy, rx, ry, "url(#daShine)", -20, op(o == null ? .55 : o)); }
  function lemon(x, y, s, rot) { s = s || 1; return G(P("M-18 0A18 18 0 0 1 18 0Z", "#f4d03f") + P("M-14 0A14 14 0 0 1 14 0Z", "#fbe78a") + many(5, function (i) { var a = Math.PI * (i + .5) / 5; return L("M0 0L" + n1(-Math.cos(a) * 13) + " " + n1(-Math.sin(a) * 13), "#f4d03f", 1); }), "translate(" + x + " " + y + ") rotate(" + (rot || 0) + ") scale(" + s + ")"); }
  function chili(x, y, len, rot, col) { return G(L("M0 0Q" + n1(len * .5) + " " + n1(-len * .18) + " " + len + " 0", col || "#3f8f2f", 4.2) + L("M-1 0l-5 -3", "#2a5a1e", 2), "translate(" + x + " " + y + ") rotate(" + (rot || 0) + ")"); }
  function ginger(r, n, R) { return many(n, function () { var p = disc(r, R), a = r() * 180; return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "l" + n1(Math.cos(a) * 9) + " " + n1(Math.sin(a) * 9), "#f5dfa4", 1.6); }); }
  function leaves(r, n, R, cols, cx, cy) { cols = cols || ["#4f9a3a", "#3c7f2c", "#6db34a"]; cx = cx == null ? 100 : cx; cy = cy == null ? 100 : cy; return many(n, function () { var p = disc(r, R); return E(cx + p[0], cy + p[1], 4.6, 2.4, pick(r, cols), r() * 180); }); }
  function onions(x, y, s) { return G(E(0, 0, 16, 11, "none", -15, ' stroke="#f4d6e2" stroke-width="2.6"') + E(10, 8, 13, 9, "none", 20, ' stroke="#e9b8cc" stroke-width="2.4"') + E(-8, 10, 10, 7, "none", 5, ' stroke="#f4d6e2" stroke-width="2"'), "translate(" + x + " " + y + ") scale(" + (s || 1) + ")"); }
  function dip(x, y, col, R) { R = R || 15; return shadow(x + 2, y + 3, R + 3, R + 3) + C(x, y, R, "url(#daPlate)") + C(x, y, R - 3.5, col) + shine(x - 3, y - 3, R * .45, R * .3, .5); }
  function sesame(r, n, R, cx, cy) { return many(n, function () { var p = disc(r, R); return E((cx || 100) + p[0], (cy || 100) + p[1], 1.8, .9, "#fff6dc", r() * 180); }); }
  function steam(x, y) { return many(3, function (i) { var xx = x - 16 + i * 16; return L("M" + xx + " " + y + "c-6 -8 6 -14 0 -22c-6 -8 6 -14 0 -22", "#fff", 2.2, op(.32)); }); }
  function chopsticks(rot) { return G(Rr(0, -2, 150, 4, 2, "#d9b27a") + Rr(0, 6, 150, 4, 2, "#c99d60"), "translate(30 40) rotate(" + (rot || 28) + ")"); }
  function chunks(r, n, R, cols, sz) { sz = sz || 8; return many(n, function () { var p = disc(r, R), s = sz * (.75 + r() * .5); return P(blob(100 + p[0], 100 + p[1], s, r, 7, .35), pick(r, cols)) + E(100 + p[0] - s * .3, 100 + p[1] - s * .35, s * .4, s * .22, "#fff", -25, op(.25)); }); }

  /* ---------- classify a dish ---------- */
  var RULES = [
    ["tea", /hi-?tea|high tea|afternoon tea/],
    ["buffet", /buffet|station|spread|dessert bar|dessert counter/],
    ["fries", /fries|^chips$|nachos|onion rings/],
    ["glass", /iced|cold |cold$|blended|chiller|shake|\blassi\b|juice|soda|mocktail|margarita|drink|fresh coconut|frapp/],
    ["nihari", /nihari|paye|paya|siri|nalli|maghaz|hareesa|haleem/],
    ["breakfast", /halwa puri|nashta|brunch|puri paratha|desi breakfast|breakfast|eggs|pancake|waffle$|nutella waffle|french toast|benedict|avocado toast|full english/],
    ["icecream", /ice cream|gelato|kulfi|kulfa|sundae|waffle cone|falooda/],
    ["mithai", /gulab jamun|ras ?malai|rasgulla|cham cham|barfi|jalebi|halwa|kheer|phirni|rabri|lab-e-shireen|kunafa|mithai|^truffles?$|chocolate truffles|free truffle/],
    ["cup", /chai|tea latte|doodh patti|cappuccino|flat white|\blatte\b|mocha|macchiato|coffee|hot chocolate|earl grey|espresso/],
    ["pizza", /pizza|margherita|pepperoni|new york slice|crown crust/],
    ["burger", /burger|bun kebab|double double|thickburger|broadway special|ranchers special|mr\. burger|^fries & bun/],
    ["stirfry", /lettuce wraps/],
    ["wrap", /shawarma|wrap|paratha roll|kebab roll|boti roll|sandwich|panini|quesadilla|cheesesteak|chicken croissant/],
    ["mezze", /mezze|hummus|fattoush|falafel|halloumi/],
    ["cake", /cake|brownie|fondant|pastr|\btarts?\b|banoffee|muffin|cupcake|éclair|eclair|macaron|cookie|cannoli|tiramisu|panna cotta|brûlée|brulee|pudding|cinnamon roll|croissant|scone|timbits|matcha dessert|^desserts$|cream rolls|pot pie/],
    ["sushi", /sushi|nigiri|sashimi|california roll|dragon roll|tuna roll/],
    ["dumpling", /dumpling|dim sum|bao|wonton|manti|samsa|samosa|patties|puffs/],
    ["noodles", /ramen|noodle|chow mein|pad thai|soup|hotpot|tom yum|tom kha|miso/],
    ["rice", /biryani|pulao|plov|fried rice|spicy rice|sticky rice/],
    ["pasta", /pasta|alfredo|lasagna|spaghetti|penne|risotto|mac and cheese|fettuccine/],
    ["curry", /masala|karahi|handi|balti|curry|butter chicken|makhani|cholay|channay|^chana$|daal|^dal |tagine|tarkari|gosht/],
    ["stirfry", /manchurian|kung pao|szechuan|chilli dry|black bean|oyster sauce|cashew|sweet and sour|mongolian|black pepper beef|teriyaki chicken|chicken teriyaki|crispy beef|crispy chilli|lettuce wraps|cumin lamb|thai chicken|pad kra pao|ginsoy|beef in|chicken in/],
    ["steak", /steak|tenderloin|ribeye|brisket|wagyu|teppanyaki|beef slices|cordon bleu|parmigiana|frites|pulled chicken|grilled chicken with/],
    ["seafood", /fish|pomfret|salmon|\bcod\b|prawn|shrimp|lobster|tempura|seafood/],
    ["roast", /sajji|charga|chargha|whole|raan|half chicken|steam roast|peri-peri chicken|batair|duck/],
    ["fried", /wings|broast|crispy chicken|fried chicken|katsu|hand-breaded|nuggets/],
    ["grill", /tikka|boti|kebab|seekh|bbq|grill|chops|kata ?kat|taka tak|platter|sausages/],
    ["bread", /naan|roti|kulcha|sheermal|paratha|bread|loaf|knots|kaak/],
    ["sides", /salad|coleslaw|raita|chutney|sauce|mayo|dip|nimko|bhujia|chaat|corn|mashed potatoes/]
  ];
  var BY_CUISINE = { desi: "curry", bbq: "grill", nashta: "nihari", biryani: "rice", steak: "steak", italian: "pasta", chinese: "stirfry", japanese: "sushi", asian: "noodles", arabic: "wrap", cafe: "cup", dessert: "cake", burger: "burger", seafood: "seafood", buffet: "buffet", fine: "steak" };
  function kind(name, cuisine) {
    var n = String(name).toLowerCase();
    for (var i = 0; i < RULES.length; i++) if (RULES[i][1].test(n)) return RULES[i][0];
    return BY_CUISINE[cuisine] || "curry";
  }

  /* ---------- the dishes ---------- */
  var D = {};

  D.rice = function (n, r, lite) {
    var bir = /biryani/.test(n), fried = /fried rice|spicy rice/.test(n), sticky = /sticky/.test(n);
    var base = bir ? "#efcf8f" : fried ? (/spicy/.test(n) ? "#e0a060" : "#ead39c") : sticky ? "#f6f1e4" : "#d6b47a";
    var grains = bir ? ["#fff7e4", "#ffe6ad", "#f3a33a", "#e5822a", "#fff7e4", "#fff2d2"] : fried ? ["#f4e2b4", "#e8cd8c", "#fff3d2"] : sticky ? ["#ffffff", "#f6f1e4"] : ["#e9d1a0", "#d4b072", "#f2e2bd", "#c99c5a"];
    var s = plate() + P(blob(100, 100, 56, r, 11, .14), base) + many(lite ? 55 : 170, function () { var p = disc(r, 53); return E(100 + p[0], 100 + p[1], 3.5, 1.3, pick(r, grains), r() * 180); });
    if (sticky) s += many(5, function (i) { return E(126, 70 + i * 13, 22, 7, i % 2 ? "#f7b02c" : "#f5a51f", -30 + i * 4) + E(122, 68 + i * 13, 12, 2.5, "#fff", -30, op(.35)); });
    else if (fried) s += many(lite ? 8 : 22, function () { var p = disc(r, 48); return pick(r, [C(100 + p[0], 100 + p[1], 2.4, "#5fae3a"), Rr(100 + p[0], 100 + p[1], 4, 4, 1, "#f08a24", r() * 90), E(100 + p[0], 100 + p[1], 4, 2.5, "#fbe17a")]); });
    else s += chunks(r, lite ? 3 : 6, 34, ["#7a3a1c", "#8a4422", "#6a3016"], 10);
    if (bir || /pulao|plov/.test(n)) s += many(lite ? 4 : 12, function () { var p = disc(r, 46); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "q4 -5 9 0", "#5a2a0e", 1.8); }) + leaves(r, lite ? 2 : 6, 40, ["#3f8a3a", "#58a548"]);
    if (/pulao|plov|afghan|kabuli|uzbek/.test(n)) s += many(lite ? 3 : 8, function () { var p = disc(r, 42); return E(100 + p[0], 100 + p[1], 3, 1.6, "#f08a24", r() * 180); }) + many(lite ? 3 : 8, function () { var p = disc(r, 42); return E(100 + p[0], 100 + p[1], 2.4, 1.6, "#3a1a10", r() * 180); });
    if (bir) s += G(E(0, 0, 11, 8, "#fbfbf6") + C(1, 0, 5, "#f7b500"), "translate(66 72) rotate(-20)");
    return s + (sticky ? "" : lemon(150, 146, .9, -35)) + shine(82, 80, 30, 18);
  };

  D.curry = function (n, r, lite) {
    var vessel = /karahi|balti/.test(n) ? "wok" : /handi|tagine|channay|cholay/.test(n) ? "clay" : "bowl";
    var col = /butter|makhani|tikka masala/.test(n) ? ["#d9662a", "#f2a35a"] : /green curry/.test(n) ? ["#7f9a35", "#b5c766"] : /red curry|prawn curry/.test(n) ? ["#d24a24", "#ee8a48"]
      : /dal|daal|tarkari/.test(n) ? ["#d49a2a", "#f0c656"] : /chana|cholay|channay/.test(n) ? ["#a8602a", "#d08a44"] : /namkeen/.test(n) ? ["#c49a62", "#e4c48e"] : /tagine/.test(n) ? ["#a85a24", "#d58a3a"] : ["#ae3218", "#de5a26"];
    var meat = /mutton|gosht|lamb|beef/.test(n) ? ["#6e321a", "#7e3c20"] : /prawn/.test(n) ? null : /dal|daal|chana|cholay|channay|tarkari/.test(n) ? null : ["#d08a4c", "#c27a3e", "#dc9a5a"];
    var s = vessel === "wok" ? wok() : vessel === "clay" ? clay() : bowl(80);
    var R = vessel === "bowl" ? 64 : 66;
    s += C(100, 100, R, col[0]) + many(lite ? 8 : 26, function () { var p = disc(r, R - 10); return E(100 + p[0], 100 + p[1], 9 + r() * 7, 5 + r() * 4, col[1], r() * 180, op(.55)); });
    if (meat) s += chunks(r, lite ? 4 : 8, R - 18, meat, 11);
    if (/prawn/.test(n)) s += many(lite ? 3 : 6, function () { var p = disc(r, R - 20); return G(L("M0 0a10 10 0 1 1 14 6", "#f2804a", 6) + L("M0 0a10 10 0 1 1 14 6", "#ffb27c", 2), "translate(" + n1(100 + p[0]) + " " + n1(100 + p[1]) + ") rotate(" + n1(r() * 360) + ")"); });
    if (/chana|cholay|channay|murgh/.test(n)) s += many(lite ? 8 : 22, function () { var p = disc(r, R - 8); return C(100 + p[0], 100 + p[1], 4, "#d9b072") + C(100 + p[0] - 1, 100 + p[1] - 1, 1.6, "#f3d8a2"); });
    if (/tagine/.test(n)) s += many(5, function () { var p = disc(r, R - 16); return C(100 + p[0], 100 + p[1], 6, "#f0a040"); });
    s += many(lite ? 3 : 9, function () { var p = disc(r, R - 10); return E(100 + p[0], 100 + p[1], 6, 2.5, "#ffc35a", r() * 180, op(.55)); });
    if (/butter|makhani|masala|dal/.test(n)) s += L("M86 92c6 -10 22 -6 20 6s-20 14 -24 0c-3 -12 14 -24 30 -14", "#fff3dc", 3.2, op(.9));
    if (!/green curry|red curry/.test(n)) s += chili(64, 70, 40, 20) + chili(118, 128, 36, -30) + ginger(r, lite ? 4 : 12, 44);
    else s += leaves(r, 8, 40, ["#2f7a2a", "#3c8f34"]);
    return s + leaves(r, lite ? 3 : 9, R - 12) + shine(80, 76, 28, 16);
  };

  D.nihari = function (n, r, lite) {
    var haleem = /haleem|hareesa/.test(n);
    var s = bowl(80, true), R = 64;
    s += C(100, 100, R, haleem ? "#a8743a" : "#5e2410") + C(100, 100, R - 6, haleem ? "#bb8648" : "#7a3214", op(.6));
    if (haleem) s += many(lite ? 8 : 24, function () { var p = disc(r, R - 8); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "q5 -4 10 0", "#8a5a28", 2); }) + (/hareesa/.test(n) ? E(100, 100, 18, 12, "#f6c64a", -10, op(.85)) : "");
    else s += many(lite ? 4 : 10, function () { var p = disc(r, R - 14); return E(100 + p[0], 100 + p[1], 10 + r() * 12, 5 + r() * 6, "#c8441c", r() * 180, op(.6)); }) + chunks(r, lite ? 2 : 4, 30, ["#4a1a0a", "#5a2410"], 14);
    if (/nalli|paye|paya|siri/.test(n)) s += G(Rr(-22, -7, 44, 14, 7, "#efe1c4") + C(-22, 0, 9, "#efe1c4") + C(22, 0, 9, "#efe1c4") + C(-22, 0, 4, "#9a4a24"), "translate(108 92) rotate(-25)");
    if (/maghaz/.test(n)) s += P(blob(96, 96, 16, r, 10, .3), "#e7c2b0") + L("M88 92q8 -6 16 2", "#c79a8a", 1.6);
    s += ginger(r, lite ? 5 : 16, 48) + many(lite ? 2 : 6, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 3.4, "none", ' stroke="#4f9a3a" stroke-width="1.8"'); }) + leaves(r, lite ? 2 : 6, 46);
    s += many(lite ? 3 : 10, function () { var p = disc(r, 50); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "q3 -4 7 0", "#3a1404", 1.8); });
    return s + lemon(150, 52, .8, 40) + shine(80, 76, 28, 14, .45);
  };

  function seekh(r, y, rot, lite) { return G(L("M-70 0L70 0", "#c9ced9", 2) + Rr(-58, -8, 116, 16, 8, "#7a3518") + many(lite ? 4 : 10, function () { return E(-50 + r() * 100, -3 + r() * 6, 3 + r() * 3, 1.6, "#3a1406", r() * 30); }) + L("M-54 -4L54 -4", "#b8622e", 2, op(.6)), "translate(100 " + y + ") rotate(" + rot + ")"); }
  function skewer(r, y, rot, col, lite) {
    var s = L("M-74 0L74 0", "#c9ced9", 2);
    for (var i = 0; i < 5; i++) { var x = -56 + i * 28; s += Rr(x - 9, -9, 18, 18, 4, col[0], r() * 16 - 8) + E(x - 3, -4, 5, 3, col[1], 0, op(.5)) + many(lite ? 1 : 3, function () { return C(x - 7 + r() * 14, -7 + r() * 14, 1.8, "#3a1406", op(.7)); }); if (i < 4) s += Rr(x + 9, -6, 6, 12, 2, pick(r, ["#4f8a2e", "#c22d1f", "#f2dce4"])); }
    return G(s, "translate(100 " + y + ") rotate(" + rot + ")");
  }
  D.grill = function (n, r, lite) {
    var s = /bbq platter|mixed|platter|station|grill$/.test(n) && !/chicken platter/.test(n) ? board(true) : plate(), v;
    if (/seekh|gola|bihari|behari|sultani|fry kebab|^kebab$|bun kebab|reshmi kebab|pulao kebab/.test(n) && !/malai|tikka/.test(n)) v = "seekh";
    else if (/chapli|shami/.test(n)) v = "patty";
    else if (/chops/.test(n)) v = "chops";
    else if (/kata ?kat|taka tak/.test(n)) v = "tawa";
    else if (/platter|mixed|bbq$|grill/.test(n) && !/tikka|boti/.test(n)) v = "combo";
    else if (/sausage/.test(n)) v = "sausage";
    else v = "tikka";
    var pale = /malai|reshmi/.test(n), fish = /fish/.test(n);
    var tik = pale ? ["#e3bf88", "#fff0d2"] : fish ? ["#e08a3a", "#ffd08a"] : /mutton|beef/.test(n) ? ["#7a3418", "#b8622e"] : ["#c8461c", "#f08a4a"];
    if (v === "seekh") s += seekh(r, 82, -18, lite) + seekh(r, 104, -18, lite) + seekh(r, 126, -18, lite);
    else if (v === "patty") s += many(3, function (i) { var x = [74, 122, 98][i], y = [86, 84, 126][i], R = /shami/.test(n) ? 22 : 28; return shadow(x + 2, y + 3, R + 3, R + 3) + P(blob(x, y, R, r, 10, .16), /shami/.test(n) ? "#a8652a" : "#8a3a1a") + many(lite ? 3 : 10, function () { var p = disc(r, R - 6); return C(x + p[0], y + p[1], 1.8, pick(r, ["#c22d1f", "#4f9a3a", "#f3d7a0"])); }) + shine(x - 6, y - 8, R * .5, R * .3, .35); });
    else if (v === "chops") s += many(3, function (i) { return G(Rr(18, -4, 40, 8, 4, "#efe3cf") + C(58, 0, 6, "#efe3cf") + P(blob(0, 0, 22, r, 9, .2), "#7a3418") + E(-4, -6, 10, 5, "#b8622e", 0, op(.5)) + many(4, function (k) { return L("M" + (-16 + k * 9) + " -14l-6 26", "#3a1406", 2.4, op(.6)); }), "translate(" + [78, 110, 86][i] + " " + [76, 100, 128][i] + ") rotate(" + [-20, 10, 30][i] + ")"); });
    else if (v === "tawa") s = C(100, 100, 86, "url(#daIron)") + chunks(r, lite ? 14 : 40, 62, ["#7a3a1c", "#9a4a22", "#5a2410", "#b8622e"], 7) + chili(70, 80, 30, 10) + chili(120, 120, 30, -40) + E(100, 100, 16, 9, "#f6c64a", -10, op(.6));
    else if (v === "combo") s += G(seekh(r, 0, 0, lite), "translate(0 -26) scale(.85) translate(18 70)") + G(skewer(r, 0, 0, tik, lite), "translate(14 82) scale(.86)") + P(blob(70, 132, 16, r, 9, .2), "#8a3a1a") + P(blob(104, 138, 15, r, 9, .2), "#a8652a") + chunks(r, 4, 14, ["#c8461c"], 9).replace(/100 \+/g, "");
    else if (v === "sausage") s += many(4, function (i) { return Rr(52, 66 + i * 18, 96, 14, 7, "#9a4a22", -8) + L("M60 " + (70 + i * 18) + "L140 " + (58 + i * 18), "#d08a5a", 1.6, op(.6)); });
    else s += skewer(r, 84, -14, tik, lite) + skewer(r, 118, -14, tik, lite);
    if (v !== "tawa") s += onions(146, 146, .9) + lemon(56, 148, .8, 20) + (lite ? "" : dip(154, 58, "#4c9a3c", 14));
    return s;
  };

  D.bread = function (n, r, lite) {
    var s = plate(), v = /paratha|roti|kulcha|sheermal|puri/.test(n) ? "round" : /loaf|breads|kaak|sourdough/.test(n) ? "loaf" : /knots/.test(n) ? "knots" : "naan";
    if (v === "naan") { [[-16, -10, -24], [16, 12, 20]].forEach(function (o, i) { if (lite && i) return; s += G(P("M-42 36C-58 0 -40 -46 2 -48C42 -50 56 -6 44 26C34 52 -28 58 -42 36Z", "#e6b874") + P("M-30 26C-40 0 -28 -34 2 -36C30 -36 40 -6 32 18C24 38 -20 42 -30 26Z", "#f1cf94", op(.7)) + many(lite ? 5 : 14, function () { var x = -34 + r() * 66, y = -36 + r() * 66; return E(x, y, 3 + r() * 4, 2 + r() * 3, "#6b3a18", r() * 180, op(.8)) + E(x - 1, y - 1, 1.6, 1, "#c88a4a"); }) + (/garlic/.test(n) ? leaves(r, 10, 30, null, 0, 0) + many(8, function () { var p = disc(r, 28); return C(p[0], p[1], 2, "#fff6dc"); }) : "") + (/roghni|sesame/.test(n) ? sesame(r, 30, 30, 0, 0) : "") + shine(-8, -14, 22, 12, .4), "translate(" + (100 + o[0]) + " " + (100 + o[1]) + ") rotate(" + o[2] + ") scale(.78)"); }); }
    else if (v === "round") { var col = /sheermal/.test(n) ? "#e08a34" : /puri/.test(n) ? "#e8a446" : /paratha/.test(n) ? "#dfa252" : "#d9b07a"; s += C(108, 108, 50, col, op(.85)) + C(96, 96, 52, col) + many(lite ? 3 : 7, function (i) { return L("M" + (96 - 44 + i * 4) + " 96a" + (44 - i * 5) + " " + (44 - i * 5) + " 0 0 1 " + (88 - i * 10) + " 0", "#b8762c", 1.4, op(.45)); }) + many(lite ? 5 : 14, function () { var p = disc(r, 44); return E(96 + p[0], 96 + p[1], 3 + r() * 3, 2, /sheermal/.test(n) ? "#b85a1a" : "#7a4a1a", r() * 180, op(.6)); }) + (/kulcha/.test(n) ? many(20, function () { var p = disc(r, 40); return C(96 + p[0], 96 + p[1], 1.2, "#1a1a1a"); }) : "") + shine(84, 82, 22, 12, .4); }
    else if (v === "loaf") s += C(100, 100, 56, "#b8772f") + C(96, 94, 48, "#c98a40", op(.7)) + L("M70 80Q100 66 130 82M66 100Q100 86 134 102M72 120Q100 108 128 122", "#f0d29a", 4) + many(lite ? 8 : 24, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 1.4, "#fff", op(.7)); });
    else s += many(5, function (i) { var x = [72, 118, 96, 70, 124][i], y = [78, 80, 104, 128, 126][i]; return C(x, y, 15, "#e0aa5a") + L("M" + (x - 8) + " " + y + "a8 8 0 1 1 8 8a4 4 0 1 1 -4 -4", "#b8762c", 2) + leaves(r, 2, 8, null, x, y); });
    return s + (/butter/.test(n) ? E(92, 90, 12, 8, "#f8dc6a", -12) + shine(88, 86, 6, 3, .8) : "");
  };

  D.burger = function (n, r, lite) {
    var chick = /zinger|crispy|chicken|hand-breaded|jugnu/.test(n), fish = /fish/.test(n), dbl = /double|thick/.test(n);
    var s = saucer(160, 78);
    if (!lite) s += many(6, function (i) { return Rr(150 + i * 3, 104 + i * 2, 7, 44, 2, "#f2c14e", 14 - i * 5) + Rr(150 + i * 3, 104 + i * 2, 7, 6, 2, "#d99a2e", 14 - i * 5); });
    s += P("M40 140h120c0 14 -10 18 -20 18H60c-10 0 -20 -4 -20 -18Z", "#cf8538");
    var y = 128;
    function patty(yy) { return chick || fish ? P(blob(100, yy, 1, r, 3, 0).replace(/.*/, "M34 " + (yy - 9) + "q66 -10 132 0q6 9 0 18q-66 10 -132 0q-6 -9 0 -18Z"), fish ? "#e2b060" : "#d69a48") + many(lite ? 6 : 18, function () { return C(36 + r() * 128, yy - 8 + r() * 16, 2.2, pick(r, ["#e9b45a", "#b8742a"])); }) : Rr(32, yy - 10, 136, 20, 10, "#5a2a14") + many(lite ? 6 : 16, function () { return C(38 + r() * 124, yy - 6 + r() * 12, 1.8, "#2e1206"); }); }
    s += patty(y);
    if (dbl) { s += P("M34 " + (y - 12) + "l10 10l10 -10l12 12l12 -12l12 12l12 -12l12 12l12 -12l12 12l12 -12l10 10l0 -6H34Z", "#f7c331"); y -= 20; s += patty(y); }
    s += P("M32 " + (y - 12) + "l10 12l12 -10l12 14l12 -12l12 12l12 -12l12 14l12 -12l12 12l12 -10l10 8v-8H32Z", "#f7c331");
    if (/jalape/.test(n)) s += many(4, function (i) { return C(56 + i * 28, y - 15, 6, "#4f9a2a") + C(56 + i * 28, y - 15, 3, "#a8d86a"); });
    if (/egg|anda|aussie/.test(n)) s += E(100, y - 16, 40, 6, "#fbfbf6") + E(104, y - 18, 10, 4, "#f7b500");
    if (/beetroot|aussie/.test(n)) s += Rr(40, y - 22, 120, 5, 2, "#8a1a3a");
    if (/mushroom/.test(n)) s += many(5, function (i) { return E(52 + i * 24, y - 16, 10, 5, "#a88a62"); });
    s += P("M30 " + (y - 16) + "q14 -8 24 0t24 0t24 0t24 0t24 0t24 0v6H30Z", "#5fae3a") + Rr(40, y - 24, 120, 6, 3, "#d8402a");
    s += P("M34 " + (y - 22) + "C34 " + (y - 82) + " 166 " + (y - 82) + " 166 " + (y - 22) + "Z", "url(#daBun)") + many(lite ? 6 : 16, function () { return E(52 + r() * 96, y - 66 + r() * 34, 3, 1.4, "#fff6dc", r() * 180); }) + shine(78, y - 58, 30, 12, .45);
    return s;
  };

  D.fries = function (n, r, lite) {
    if (/onion rings/.test(n)) return plate() + many(6, function (i) { var x = [76, 112, 96, 70, 126, 100][i], y = [80, 76, 102, 124, 118, 136][i]; return C(x + 2, y + 3, 20, "#000", op(.18)) + C(x, y, 19, "none", ' stroke="#d99a48" stroke-width="10"') + C(x, y, 19, "none", ' stroke="#f0c46a" stroke-width="3" stroke-dasharray="2 3"'); }) + dip(150, 150, "#c23a1f", 14);
    if (/nachos/.test(n)) return plate() + many(9, function () { var p = disc(r, 40); return P("M-16 10L0 -18L16 10Z", "#f0b84a", ' transform="translate(' + n1(100 + p[0]) + " " + n1(100 + p[1]) + ") rotate(" + n1(r() * 360) + ')"'); }) + L("M66 86q10 -10 20 0t20 0t20 0M70 112q10 -10 20 0t20 0t20 0", "#f7a51a", 5) + many(6, function () { var p = disc(r, 36); return C(100 + p[0], 100 + p[1], 3.5, "#4f9a2a"); });
    var s = shadow(102, 172, 56, 10);
    s += many(lite ? 8 : 16, function () { var x = 58 + r() * 76, h = 50 + r() * 40, rot = r() * 24 - 12; return Rr(x, 104 - h, 9, h + 10, 2, /curly/.test(n) ? "#e7a63a" : "#f2c14e", rot) + Rr(x, 104 - h, 9, 6, 2, "#d99a2e", rot); });
    s += P("M54 168L146 168L158 96L42 96Z", "#c8202a") + many(4, function (i) { return P("M" + (58 + i * 24) + " 168l10 0l" + (4 - i * 1.5) + " -72l-10 0Z", "#fff", op(.92)); }) + P("M42 96h116l-2 10H44Z", "#a0141e");
    if (/cheese|loaded|pizza/.test(n)) s += L("M56 94q12 -16 24 -2t24 -4t24 2t20 -6", "#f7b731", 6);
    if (/loaded|jalape|pizza/.test(n)) s += C(78, 86, 5, "#4f9a2a") + C(118, 84, 5, "#4f9a2a") + C(98, 78, 4, "#c22d1f");
    if (/masala|peri|lahori/.test(n)) s += many(14, function () { return C(60 + r() * 80, 40 + r() * 52, 1.4, "#c22d1f"); });
    if (/truffle/.test(n)) s += many(10, function () { return E(60 + r() * 80, 44 + r() * 50, 2.4, 1.2, "#2a1a10", r() * 180); });
    if (/dip|mayo|garlic/.test(n)) s += dip(160, 150, "#fff3dc", 14);
    return s;
  };

  D.pizza = function (n, r, lite) {
    var s = board(true) + C(100, 100, 78, "#d69a52") + many(lite ? 8 : 26, function () { var a = r() * 6.28; return C(100 + Math.cos(a) * 73, 100 + Math.sin(a) * 73, 2.5 + r() * 2, "#8a4a1a", op(.55)); }) + C(100, 100, 66, "#c23a1c");
    s += many(lite ? 8 : 20, function () { var p = disc(r, 56); return P(blob(100 + p[0], 100 + p[1], 9 + r() * 6, r, 7, .4), pick(r, ["#f6e1a0", "#fbefc6", "#f2d585"])); });
    if (/margherita|neapolitan|wood/.test(n)) s += many(5, function () { var p = disc(r, 46); return P(blob(100 + p[0], 100 + p[1], 11, r, 8, .3), "#fffaf0"); }) + leaves(r, lite ? 3 : 7, 46, ["#2f8a2e", "#3fa33a"]);
    else if (/pepperoni/.test(n)) s += many(lite ? 6 : 12, function () { var p = disc(r, 54); return C(100 + p[0], 100 + p[1], 8.5, "#b0281a") + C(100 + p[0] - 2, 100 + p[1] - 2, 3, "#d8503a", op(.6)); });
    else if (/tikka|behari|bihari|chicken/.test(n)) s += chunks(r, lite ? 6 : 12, 52, ["#d0702a", "#b8541c"], 6) + many(lite ? 4 : 10, function () { var p = disc(r, 52); return Rr(100 + p[0], 100 + p[1], 7, 5, 1, "#4f9a2a", r() * 90); }) + many(5, function () { var p = disc(r, 50); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "q5 -5 10 0", "#e8c0d0", 2); });
    else s += many(lite ? 6 : 10, function () { var p = disc(r, 52); return pick(r, [C(100 + p[0], 100 + p[1], 6, "#b0281a"), C(100 + p[0], 100 + p[1], 4, "#2a2a2a"), Rr(100 + p[0], 100 + p[1], 7, 5, 1, "#4f9a2a", r() * 90)]); });
    s += many(8, function (i) { var a = i * Math.PI / 4; return L("M100 100L" + n1(100 + Math.cos(a) * 78) + " " + n1(100 + Math.sin(a) * 78), "#7a3a12", 1.4, op(.5)); });
    return s + shine(80, 76, 30, 18, .35);
  };

  D.pasta = function (n, r, lite) {
    var red = /arrabbiata|bolognese|parmigiana|lasagna/.test(n), pesto = /pesto/.test(n);
    var sauce = red ? "#c6402a" : pesto ? "#86ab44" : "#f0dba6", nood = red ? "#f2d28c" : pesto ? "#e9d690" : "#f8e8bf";
    var s = plate();
    if (/lasagna/.test(n)) return s + Rr(56, 62, 88, 76, 8, "#c6402a") + many(4, function (i) { return Rr(56, 62 + i * 19, 88, 7, 3, "#f2d28c"); }) + Rr(56, 56, 88, 16, 8, "#e9b44a") + many(10, function () { return C(60 + r() * 80, 58 + r() * 12, 3, "#b8742a", op(.7)); }) + leaves(r, 3, 10, null, 100, 64);
    if (/mac and cheese/.test(n)) return s + C(100, 100, 52, "#f2b23a") + many(lite ? 20 : 50, function () { var p = disc(r, 46); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "a5 5 0 0 1 8 2", "#fbd774", 3.4); }) + many(10, function () { var p = disc(r, 44); return C(100 + p[0], 100 + p[1], 3, "#c27a1a", op(.6)); });
    if (/risotto/.test(n)) return s + P(blob(100, 100, 52, r, 10, .12), "#efdcaa") + many(lite ? 40 : 120, function () { var p = disc(r, 48); return E(100 + p[0], 100 + p[1], 2.6, 1.4, "#fbf1d0", r() * 180); }) + many(6, function () { var p = disc(r, 40); return E(100 + p[0], 100 + p[1], 8, 5, "#b89a6a", r() * 180) + E(100 + p[0], 100 + p[1] + 2, 6, 2, "#8a6a42", r() * 180); }) + leaves(r, 4, 30);
    s += P(blob(100, 100, 50, r, 10, .14), sauce, op(.9));
    s += many(lite ? 14 : 34, function () { var a = r() * 6.28, rr = 8 + r() * 40, sw = 1 + r() * 2.2; return L("M" + n1(100 + Math.cos(a) * rr) + " " + n1(100 + Math.sin(a) * rr) + "A" + n1(rr) + " " + n1(rr * .8) + " 0 0 1 " + n1(100 + Math.cos(a + sw) * rr) + " " + n1(100 + Math.sin(a + sw) * rr), nood, 3.4) + ""; });
    if (red) s += many(lite ? 4 : 14, function () { var p = disc(r, 40); return C(100 + p[0], 100 + p[1], 2.6, "#7a2a14"); });
    if (/chicken/.test(n)) s += chunks(r, 5, 36, ["#e2b070", "#d49a5a"], 7);
    if (/truffle/.test(n)) s += many(8, function () { var p = disc(r, 36); return E(100 + p[0], 100 + p[1], 5, 3, "#2e2218", r() * 180) + E(100 + p[0], 100 + p[1], 3, 1, "#5a4636", r() * 180); });
    if (/mushroom/.test(n)) s += many(6, function () { var p = disc(r, 36); return E(100 + p[0], 100 + p[1], 7, 4.5, "#b89a6a", r() * 180); });
    return s + many(lite ? 6 : 18, function () { var p = disc(r, 42); return Rr(100 + p[0], 100 + p[1], 2.6, 2.6, .6, "#fffaf0", r() * 90); }) + leaves(r, 2, 20, ["#2f8a2e"]) + shine(82, 80, 26, 14, .45);
  };

  D.sushi = function (n, r, lite) {
    var s = slate(), roll = !/nigiri|sashimi/.test(n) || /platter|selection|signature/.test(n);
    function maki(x, y, kind) { var outer = kind === "ca" ? "#f7f5ee" : "#1d2b22"; return C(x + 1.5, y + 2, 14, "#000", op(.3)) + C(x, y, 14, outer) + (kind === "ca" ? many(10, function () { var a = r() * 6.28; return C(x + Math.cos(a) * 11, y + Math.sin(a) * 11, 1.4, "#f07a2a"); }) + C(x, y, 9.5, "#1d2b22") + C(x, y, 8, "#f7f5ee") : C(x, y, 11.5, "#f7f5ee")) + C(x - 1.5, y, 4.5, kind === "tuna" ? "#c8283a" : "#f28b5b") + C(x + 3, y + 2.5, 2.6, "#8bbf4a") + many(4, function () { return E(x - 8 + r() * 16, y - 8 + r() * 16, 1.6, .8, "#fff", r() * 180, op(.8)); }); }
    function nigiri(x, y, col) { return G(E(2, 4, 24, 11, "#000", 0, op(.3)) + E(0, 0, 23, 10, "#f7f5ee") + P("M-26 -4C-20 -16 20 -16 26 -4C20 4 -20 4 -26 -4Z", col) + many(4, function (k) { return L("M" + (-16 + k * 10) + " -12l6 12", "#ffd6c2", 1.8, op(.8)); }), "translate(" + x + " " + y + ") rotate(-10)"); }
    var kind = /california/.test(n) ? "ca" : /tuna/.test(n) ? "tuna" : "salmon";
    if (roll) { var pts = [[50, 86], [80, 81], [110, 76], [56, 114], [86, 109], [116, 104]]; pts.forEach(function (p, i) { if (lite && i > 3) return; s += maki(p[0], p[1], /dragon/.test(n) ? "salmon" : kind); }); if (/dragon/.test(n)) s += many(6, function (i) { return E(46 + i * 14, 70 - i * 2, 9, 4, "#8fc25a", -20, op(.85)); }); }
    if (!roll || /platter|selection|signature/.test(n)) s += nigiri(146, 82, "#f07a48") + nigiri(140, 116, /tuna/.test(n) ? "#c8283a" : "#f28b5b");
    if (/sashimi/.test(n)) s += many(4, function (i) { return G(P("M-20 0C-14 -12 14 -12 20 0C14 8 -14 8 -20 0Z", "#f28b5b") + L("M-10 -6l6 10M2 -7l6 10", "#ffd6c2", 1.6), "translate(" + (64 + i * 16) + " " + (96 + i * 3) + ") rotate(" + (-30 + i * 8) + ")"); });
    s += P(blob(150, 140, 7, r, 7, .3), "#8ccf4a") + many(3, function (i) { return E(160 + i * 4, 132 - i * 3, 7, 4, "#f4b6b0", 30 + i * 20, op(.9)); });
    return s + G(Rr(0, 0, 130, 4, 2, "#d9b27a") + Rr(0, 8, 130, 4, 2, "#c99d60"), "translate(40 158) rotate(-6)");
  };

  D.dumpling = function (n, r, lite) {
    var steam = /dim sum|dumpling|bao|wonton|manti/.test(n) && !/chilli oil|fried/.test(n), s;
    if (/chilli oil/.test(n)) s = bowl(80, true) + C(100, 100, 64, "#b8301a") + many(14, function () { var p = disc(r, 56); return C(100 + p[0], 100 + p[1], 2, "#3a0a04"); });
    else if (steam) s = shadow(104, 110, 90, 90) + C(100, 100, 84, "#c9a060") + many(5, function (i) { return C(100, 100, 84 - i * 3, "none", ' stroke="#9a7038" stroke-width="1"'); }) + C(100, 100, 68, "#efe2bd") + many(24, function (i) { var a = i / 24 * 6.28; return L("M" + n1(100 + Math.cos(a) * 70) + " " + n1(100 + Math.sin(a) * 70) + "L" + n1(100 + Math.cos(a) * 82) + " " + n1(100 + Math.sin(a) * 82), "#9a7038", 1); });
    else s = plate();
    var pos = [[78, 78], [122, 78], [100, 104], [74, 126], [126, 126]];
    pos.forEach(function (p, i) {
      if (lite && i > 2) return; var x = p[0], y = p[1];
      if (/samsa|samosa/.test(n)) s += G(P("M-22 16L0 -22L22 16Z", "#dca04a") + P("M-14 10L0 -14L14 10Z", "#eabe6a", op(.6)) + many(6, function () { return C(-12 + r() * 24, -6 + r() * 18, 1.2, "#a8682a"); }), "translate(" + x + " " + y + ") rotate(" + n1(r() * 40 - 20) + ")");
      else if (/patties|puffs/.test(n)) s += G(Rr(-22, -15, 44, 30, 6, "#e2ae58") + many(4, function (k) { return L("M-20 " + (-9 + k * 6) + "h40", "#f6d696", 1.4); }), "translate(" + x + " " + y + ") rotate(" + n1(r() * 30 - 15) + ")");
      else if (/bao/.test(n)) s += G(E(0, 0, 22, 15, "#fbf7ee") + P("M-20 0Q0 -8 20 0Q0 6 -20 0Z", "#7a3a1c") + L("M-16 -1q16 -4 32 0", "#5fae3a", 2.4) + shine(-6, -8, 12, 5, .7), "translate(" + x + " " + y + ") rotate(" + n1(r() * 30 - 15) + ")");
      else if (/wonton|fried/.test(n)) s += G(P(blob(0, 0, 16, r, 8, .4), "#e8b45a") + P("M-6 -6l12 -10l4 12Z", "#f2c876"), "translate(" + x + " " + y + ")");
      else s += C(x + 2, y + 3, 18, "#000", op(.18)) + C(x, y, 17, /dim sum/.test(n) && i % 2 ? "#f6e3a0" : "#f8f3e6") + (/dim sum/.test(n) && i % 2 ? C(x, y, 7, "#e88a4a") + C(x, y, 2.5, "#f05a2a") : many(7, function (k) { var a = k / 7 * 6.28; return L("M" + x + " " + y + "L" + n1(x + Math.cos(a) * 12) + " " + n1(y + Math.sin(a) * 12), "#d9cfb8", 1.4); }) + C(x, y, 3, "#e9dfc6")) + shine(x - 5, y - 6, 8, 4, .6);
    });
    if (/manti/.test(n)) s += L("M70 100q30 -20 60 0", "#fff6ea", 8, op(.85)) + L("M74 112q26 -14 52 0", "#d8502a", 3);
    return s + (steam ? "" : dip(152, 152, "#5a1a0a", 13));
  };

  D.noodles = function (n, r, lite) {
    var dry = /chow mein|pad thai|hand-pulled|szechuan noodles/.test(n);
    var s = dry ? plate() : bowl(82, true);
    var broth = /tom yum|spicy|hotpot/.test(n) ? "#d8542a" : /tom kha|corn/.test(n) ? "#f0d27a" : /miso/.test(n) ? "#c9a46a" : /hot and sour/.test(n) ? "#8a3c1c" : /french onion/.test(n) ? "#9a5a2a" : /mushroom/.test(n) ? "#c9b089" : "#d39a52";
    var nood = /pad thai/.test(n) ? "#f0c27a" : dry ? "#e9b85e" : "#f4d78e";
    if (!dry) s += C(100, 100, 66, broth) + C(100, 100, 60, "#fff", op(.06));
    if (/french onion/.test(n)) s += P(blob(100, 100, 52, r, 10, .2), "#e9b44a") + many(16, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 3, "#a8642a", op(.7)); });
    var noodly = dry || /ramen|noodle/.test(n);
    if (noodly) s += many(lite ? 10 : 28, function () { var x0 = 50 + r() * 70, y0 = 58 + r() * 70; return L("M" + n1(x0) + " " + n1(y0) + "q8 -8 16 0t16 0t16 0", nood, 3); });
    if (/ramen/.test(n)) s += G(E(0, 0, 14, 11, "#fbfbf6") + C(1, 1, 7, "#f39a1a") + C(1, 1, 4, "#f6b84a"), "translate(124 82)") + many(3, function (i) { return E(70 + i * 6, 120 + i * 4, 14, 8, "#c88a6a", 20) + E(70 + i * 6, 120 + i * 4, 10, 4, "#e8b8a0", 20); }) + Rr(128, 104, 26, 30, 2, "#1a2a1c", 12);
    if (/tom yum|tom kha|szechuan|spicy/.test(n)) s += many(4, function () { var p = disc(r, 40); return G(L("M0 0a9 9 0 1 1 12 5", "#f2804a", 5), "translate(" + n1(100 + p[0]) + " " + n1(100 + p[1]) + ") rotate(" + n1(r() * 360) + ")"); }) + many(8, function () { var p = disc(r, 50); return C(100 + p[0], 100 + p[1], 2, "#b8201a"); });
    if (/corn/.test(n)) s += many(lite ? 10 : 30, function () { var p = disc(r, 52); return C(100 + p[0], 100 + p[1], 2.4, "#f7c331"); }) + many(8, function () { var p = disc(r, 46); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "q6 -4 12 0", "#fffaf0", 2.2); });
    if (/miso/.test(n)) s += many(8, function () { var p = disc(r, 40); return Rr(100 + p[0], 100 + p[1], 7, 7, 1, "#fbf8ee"); });
    if (/pad thai/.test(n)) s += many(10, function () { var p = disc(r, 40); return E(100 + p[0], 100 + p[1], 3, 2, "#c8904a"); }) + lemon(146, 140, .8, -20) + many(3, function () { var p = disc(r, 40); return G(L("M0 0a9 9 0 1 1 12 5", "#f2804a", 5), "translate(" + n1(100 + p[0]) + " " + n1(100 + p[1]) + ")"); });
    if (dry) s += many(lite ? 4 : 12, function () { var p = disc(r, 44); return Rr(100 + p[0], 100 + p[1], 10, 3, 1, pick(r, ["#f08a24", "#4f9a2a", "#e8e4cc", "#c22d1f"]), r() * 180); });
    s += many(lite ? 4 : 12, function () { var p = disc(r, 50); return C(100 + p[0], 100 + p[1], 3, "none", ' stroke="#5fae3a" stroke-width="1.6"'); });
    return s + (dry ? "" : chopsticks(22)) + shine(80, 76, 26, 14, .4);
  };

  D.steak = function (n, r, lite) {
    var chick = /chicken|cordon|parmigiana|pulled/.test(n), sliced = /ribeye|tenderloin|medium|wagyu|beef slices|brisket|teppanyaki beef/.test(n);
    var s = /teppanyaki/.test(n) ? shadow(104, 112, 92, 64) + Rr(12, 44, 176, 112, 10, "url(#daIron)") : /board|brisket|frites/.test(n) ? board(false) : plate();
    if (/teppanyaki/.test(n)) {
      var col = /prawn/.test(n) ? ["#f2804a", "#ffb27c"] : /chicken/.test(n) ? ["#e0aa62", "#f6d090"] : ["#7a3418", "#c8645a"];
      s += many(lite ? 8 : 18, function () { var x = 30 + r() * 120, y = 60 + r() * 72; return Rr(x, y, 14, 12, 3, col[0], r() * 40) + Rr(x + 3, y + 3, 6, 4, 2, col[1], 0, op(.7)); }) + many(8, function () { return E(40 + r() * 120, 60 + r() * 80, 3, 2, "#f3e2b0"); }) + chili(60, 140, 40, -10, "#5fae3a");
      return s;
    }
    if (sliced) s += many(5, function (i) { return G(P("M-12 -30C-4 -34 8 -34 14 -30L12 30C4 34 -6 34 -14 30Z", /brisket/.test(n) ? "#5a2a18" : "#4a1c0e") + P("M-8 -24C-2 -27 6 -27 9 -24L8 24C2 27 -4 27 -9 24Z", /brisket/.test(n) ? "#b85a4a" : "#d0606a") + P("M-5 -18C0 -20 4 -20 6 -18L5 18C1 20 -3 20 -6 18Z", "#ee98a0", op(.8)), "translate(" + (64 + i * 17) + " 96) rotate(" + (-12 + i * 2) + ")"); });
    else {
      s += P(blob(94, 96, 46, r, 10, .2), chick ? "#d9a050" : "#5a2414") + P(blob(90, 92, 36, r, 9, .2), chick ? "#e8b868" : "#6e2e18", op(.8));
      s += many(4, function (k) { return L("M" + (58 + k * 18) + " 58l-20 74", chick ? "#8a5a20" : "#22090a", 5, op(.7)); }) + many(3, function (k) { return L("M50 " + (76 + k * 20) + "l90 -12", chick ? "#8a5a20" : "#22090a", 4, op(.45)); });
      if (/parmigiana/.test(n)) s += P(blob(94, 96, 38, r, 9, .3), "#c6402a", op(.85)) + P(blob(94, 94, 28, r, 9, .4), "#f8e4a8");
      if (/cordon/.test(n)) s += E(100, 98, 20, 12, "#f4b0a8") + E(100, 98, 12, 6, "#f7d35a");
    }
    if (/pepper/.test(n) || (!chick && !/frites/.test(n))) s += P(blob(140, 128, 20, r, 8, .3), /mushroom/.test(n) ? "#a88a62" : "#6e4428", op(.9)) + many(lite ? 4 : 12, function () { return C(128 + r() * 24, 118 + r() * 20, 1.2, "#1a0c06"); });
    if (/mushroom/.test(n)) s += many(4, function () { return E(130 + r() * 20, 120 + r() * 18, 6, 4, "#c9b089", r() * 180); });
    if (/frites|fries/.test(n)) s += many(8, function (i) { return Rr(124 + i * 5, 110, 7, 44, 2, "#f2c14e", 50 + i * 4); });
    else s += P(blob(146, 76, 18, r, 9, .2), "#f3e4bf") + E(144, 72, 6, 4, "#f8d860") + many(3, function (i) { return Rr(44 + i * 8, 136, 4, 34, 2, "#4f8a2e", 70); });
    return s + L("M60 150q20 -10 40 0", "#3c7f2c", 2.4) + leaves(r, 4, 6, ["#3c7f2c"], 80, 148) + shine(80, 76, 24, 12, .3);
  };

  D.seafood = function (n, r, lite) {
    var s = plate();
    if (/prawn|shrimp|tempura/.test(n)) {
      var batter = /tempura|crispy|dynamite/.test(n);
      s += many(lite ? 3 : 5, function (i) { var x = [74, 120, 98, 70, 126][i], y = [78, 80, 104, 126, 124][i]; return G((batter ? P(blob(0, 0, 20, r, 10, .35), "#e9b85a") + many(8, function () { return C(-14 + r() * 28, -12 + r() * 24, 2.4, "#f6d488"); }) : L("M0 0a14 14 0 1 1 20 8", "#e2632a", 10) + L("M0 0a14 14 0 1 1 20 8", "#f7a06a", 4) + many(4, function (k) { return L("M" + (2 + k * 4) + " " + (-12 + k) + "l-3 6", "#b8421a", 1.4); })) + P("M18 6l10 -2l-4 10Z", "#d8502a"), "translate(" + x + " " + y + ") rotate(" + n1(r() * 360) + ")"); });
      if (/dynamite/.test(n)) s += L("M62 96q20 -14 40 0t40 0", "#f07a2a", 5, op(.9)) + many(6, function () { var p = disc(r, 40); return C(100 + p[0], 100 + p[1], 3, "none", ' stroke="#5fae3a" stroke-width="1.6"'); });
      if (/garlic|chilli/.test(n)) s += many(10, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 2.4, pick(r, ["#fff6dc", "#c22d1f"])); });
    } else if (/lobster/.test(n)) {
      s += G(E(0, 0, 18, 46, "#c8301a") + many(5, function (k) { return L("M-16 " + (-24 + k * 12) + "q16 6 32 0", "#8a1a0a", 2); }) + P("M-14 40l14 14l14 -14Z", "#c8301a") + L("M-10 -40l-22 -30M10 -40l22 -30", "#c8301a", 7) + E(-34, -74, 12, 8, "#d8402a", -30) + E(34, -74, 12, 8, "#d8402a", 30), "translate(100 108) scale(.9)");
    } else if (/salmon|cod|fillet|pan-seared/.test(n)) {
      var dark = /black cod|teriyaki/.test(n);
      s += P("M52 84C70 62 136 62 150 84C156 102 140 124 104 126C66 128 44 108 52 84Z", dark ? "#7a3a14" : "#f08a5a") + many(5, function (k) { return L("M" + (66 + k * 16) + " 70q-8 26 4 52", dark ? "#b8682a" : "#ffd0b8", 2.4, op(.8)); }) + (dark ? L("M60 86q40 -18 84 0", "#f0b050", 2, op(.6)) + sesame(r, 10, 30, 100, 94) : "") + shine(84, 80, 22, 10, .5);
      s += P(blob(138, 140, 16, r, 8, .2), "#f3e4bf") + many(3, function (i) { return Rr(52 + i * 8, 130, 4, 30, 2, "#4f8a2e", 70); });
    } else {
      var col = /steamed/.test(n) ? ["#ece2c8", "#fff8e6"] : /grilled/.test(n) ? ["#c98a4a", "#e8b070"] : /pomfret/.test(n) ? ["#d8a040", "#f0c060"] : ["#d6702a", "#f09a4a"];
      if (/chips/.test(n)) { s += G(P(blob(0, 0, 1, r, 3, 0).replace(/.*/, "M-48 -16C-30 -30 30 -30 48 -12C52 8 30 24 -6 24C-40 24 -56 4 -48 -16Z"), "#e2a84a") + many(14, function () { return C(-40 + r() * 80, -18 + r() * 36, 2.6, "#f2c870"); }), "translate(88 88) rotate(-12)") + many(7, function (i) { return Rr(116 + i * 6, 108, 8, 46, 2, "#f2c14e", 40 + i * 5); }) + dip(64, 140, "#f3ecd0", 14); return s + lemon(148, 70, .8, 30); }
      s += G(P("M-60 0C-40 -30 30 -32 46 -6L70 -24L66 0L70 24L46 6C30 32 -40 30 -60 0Z", col[0]) + P("M-50 0C-34 -20 22 -22 36 -4C22 18 -34 20 -50 0Z", col[1], op(.6)) + (/steamed/.test(n) ? "" : many(4, function (k) { return L("M" + (-30 + k * 16) + " -16q6 16 0 32", "#8a3a14", 2.4, op(.6)); })) + C(-44, -4, 4, "#fff") + C(-44, -4, 2, "#111") + L("M-20 -24q10 -10 24 -6", col[0], 4) + (/fried|lahori|tikka/.test(n) ? many(lite ? 8 : 22, function () { return C(-44 + r() * 84, -14 + r() * 28, 1.6, "#a8201a", op(.8)); }) : ""), "translate(96 100) rotate(-14)");
      if (/steamed/.test(n)) s += ginger(r, 12, 30) + many(8, function () { var p = disc(r, 34); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "l10 -4", "#5fae3a", 2.2); }) + E(100, 138, 40, 8, "#4a2a14", -8, op(.5));
    }
    return s + lemon(150, 150, .8, -30) + leaves(r, 3, 8, ["#3c7f2c"], 50, 146);
  };

  D.roast = function (n, r, lite) {
    var s = /sajji/.test(n) ? board(true) : plate();
    if (/duck/.test(n)) return s + many(7, function (i) { return G(P("M-8 -26C0 -30 8 -26 10 -20L8 26C2 30 -6 30 -10 26Z", "#7a2e12") + P("M-5 -20C0 -22 5 -20 6 -16L5 20C1 22 -3 22 -6 20Z", "#f2d2b8"), "translate(" + (58 + i * 13) + " " + (92 + Math.abs(i - 3) * 4) + ") rotate(" + (-24 + i * 8) + ")"); }) + many(3, function (i) { return C(60 + i * 40, 142, 14, "#fbf7ee") + C(60 + i * 40, 142, 14, "none", ' stroke="#e6dcc6"'); }) + many(4, function (i) { return Rr(124 + i * 6, 52, 4, 26, 2, "#7fbf5a", 20); }) + dip(150, 112, "#3a1a0e", 12);
    if (/raan/.test(n)) return s + G(P("M-56 -26C-20 -46 40 -30 44 0C48 30 -10 46 -50 26C-70 16 -70 -16 -56 -26Z", "#7a3418") + P("M-40 -16C-14 -30 26 -18 28 0C30 20 -10 30 -38 16Z", "#a8522a", op(.6)) + Rr(40, -8, 40, 14, 7, "#efe3cf") + C(80, -1, 9, "#efe3cf") + many(10, function () { return L("M" + n1(-50 + r() * 80) + " " + n1(-20 + r() * 40) + "l6 -8", "#3a1406", 2, op(.7)); }), "translate(92 100) rotate(-10)") + onions(60, 150, .8) + lemon(150, 150, .8, -30);
    if (/batair/.test(n)) return s + many(3, function (i) { return G(E(0, 0, 22, 16, "#a8521c") + E(-4, -4, 12, 7, "#d0783a", 0, op(.6)) + L("M14 6l14 8M10 10l12 12", "#a8521c", 5), "translate(" + [76, 124, 100][i] + " " + [86, 86, 124][i] + ") rotate(" + [-20, 20, 0][i] + ")"); }) + lemon(150, 150, .8, -30);
    var col = /charga|chargha|peri|piri/.test(n) ? ["#c8401a", "#e8702a"] : /steam/.test(n) ? ["#e0a85a", "#f4cc8a"] : ["#c8782a", "#e8a24a"];
    s += G(P("M-52 0C-52 -40 52 -40 52 0C52 40 -52 40 -52 0Z", col[0]) + P("M-40 -6C-40 -32 40 -32 40 -6C40 18 -40 18 -40 -6Z", col[1], op(.6)) + G(P("M0 -10C20 -16 34 -6 30 6C26 16 6 14 0 6Z", col[0]) + C(36, 8, 6, "#efe3cf"), "translate(40 18) rotate(30)") + G(P("M0 -10C20 -16 34 -6 30 6C26 16 6 14 0 6Z", col[0]) + C(36, 8, 6, "#efe3cf"), "translate(40 -18) rotate(-30) scale(1 -1)") + many(lite ? 6 : 18, function () { return C(-40 + r() * 76, -24 + r() * 46, 1.6, "#7a1a0a", op(.7)); }) + shine(-12, -16, 26, 12, .5), "translate(92 100) rotate(-8)");
    if (/sajji/.test(n)) s += L("M20 100L180 100", "#c9ced9", 3) + many(16, function () { var p = disc(r, 70); return E(100 + p[0], 100 + p[1], 3, 1.2, "#fff6e0", r() * 180); });
    return s + onions(62, 150, .8) + lemon(150, 152, .8, -30);
  };

  D.fried = function (n, r, lite) {
    var s = plate();
    if (/katsu/.test(n)) return s + many(6, function (i) { return G(Rr(-9, -32, 18, 64, 4, "#d9a048") + Rr(-6, -29, 12, 58, 3, "#fbf2de") + many(6, function () { return C(-8 + r() * 16, -30 + r() * 60, 1.8, "#e8b860"); }), "translate(" + (62 + i * 15) + " 96) rotate(-12)"); }) + L("M54 82q50 -12 100 0M56 100q50 -12 100 0", "#4a2410", 3.4) + many(16, function () { return L("M" + n1(120 + r() * 40) + " " + n1(130 + r() * 20) + "l10 -2", "#d8e8b0", 1.6); });
    var wings = /wings/.test(n), korean = /korean/.test(n);
    var glaze = korean ? "#b82418" : /buffalo/.test(n) ? "#d0502a" : /bbq/.test(n) ? "#6e2410" : /honey/.test(n) ? "#d08a24" : null;
    var pos = wings ? [[72, 78], [112, 72], [136, 102], [96, 108], [66, 126], [112, 136]] : [[78, 82], [124, 88], [92, 126]];
    pos.forEach(function (p, i) {
      if (lite && i > 3) return; var sc = wings ? .62 : 1;
      s += G(P("M-28 -16C-10 -34 26 -28 30 -6C34 14 14 30 -10 26L-30 36C-38 40 -44 32 -38 26L-28 16C-40 6 -40 -6 -28 -16Z", glaze || "#c98a3a") + (glaze ? E(-4, -10, 16, 8, "#fff", -20, op(.3)) : many(lite ? 6 : 18, function () { return C(-24 + r() * 50, -24 + r() * 44, 2.6 + r() * 2, pick(r, ["#e0a84a", "#a8682a", "#d89a40"])); })) + (wings ? "" : C(-40, 31, 6, "#efe3cf")), "translate(" + p[0] + " " + p[1] + ") rotate(" + n1(r() * 360) + ") scale(" + sc + ")");
    });
    if (korean) s += sesame(r, 30, 50) + many(6, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 3, "none", ' stroke="#5fae3a" stroke-width="1.6"'); });
    if (/buffalo|wings/.test(n)) s += many(3, function (i) { return Rr(140 + i * 7, 128, 6, 34, 3, "#a8d47a", 30); }) + dip(54, 150, "#f6f0e0", 13);
    else s += dip(150, 150, "#c23a1f", 13);
    return s;
  };

  D.wrap = function (n, r, lite) {
    var s = saucer(162, 76);
    if (/sandwich|panini|club|cheesesteak|cuban|pastrami|deli|croissant/.test(n)) {
      var croiss = /croissant/.test(n);
      function half(x, rot) {
        var body = croiss ? P("M-40 0C-40 -30 40 -30 40 0Z", "#d9902a") + many(4, function (k) { return L("M" + (-28 + k * 18) + " -2q4 -18 10 -20", "#a8601a", 2); }) : P("M-42 20L0 -40L42 20Z", "#e2ac62") + P("M-36 16L0 -32L36 16Z", "#f6e2b8");
        var fill = croiss ? Rr(-40, -2, 80, 8, 4, "#5fae3a") + Rr(-38, 4, 76, 6, 3, "#f4b0a8") + Rr(-40, 10, 80, 10, 5, "#d9902a")
          : Rr(-42, 18, 84, 6, 3, "#5fae3a") + Rr(-42, 23, 84, 6, 2, /cheesesteak|pastrami|steak/.test(n) ? "#7a3418" : "#f4b0a8") + Rr(-42, 28, 84, 5, 2, "#f7c331") + Rr(-42, 33, 84, 6, 3, "#e2ac62");
        return G(body + fill + (/panini|grilled/.test(n) ? many(3, function (k) { return L("M" + (-26 + k * 18) + " 8l12 -24", "#8a5a20", 3, op(.6)); }) : ""), "translate(" + x + " 122) rotate(" + rot + ")");
      }
      s += half(76, -8) + half(126, 10) + (/club/.test(n) ? L("M100 58V120", "#d9b27a", 2.4) + C(100, 56, 5, "#4f9a2a") : "");
      return s;
    }
    if (/quesadilla/.test(n)) return plate() + many(4, function (i) { var a = i * 90 + 20; return G(P("M0 0L60 -18A62 62 0 0 1 60 18Z", "#e9b45a") + L("M48 -10q6 10 0 20", "#f7c331", 4) + many(4, function () { return C(20 + r() * 36, -8 + r() * 16, 2, "#8a4a1a", op(.6)); }), "translate(100 100) rotate(" + a + ")"); }) + dip(100, 100, "#c23a1f", 14);
    var par = /paratha/.test(n), skin = par ? "#d9a050" : "#ecd2a0";
    function roll(x, rot) {
      return G(Rr(-18, -48, 36, 90, 16, skin) + (par ? many(5, function (k) { return L("M-16 " + (-36 + k * 16) + "q16 -6 32 0", "#b8762c", 1.6, op(.6)); }) : "") + Rr(-19, 4, 38, 40, 6, "#f3ecdc") + many(3, function (k) { return L("M-18 " + (12 + k * 10) + "h36", "#c8202a", 2, op(.7)); }) +
        E(0, -46, 18, 9, "#f3e8d0") + E(0, -46, 15, 7, "#e2b070") + many(6, function () { return C(-12 + r() * 24, -50 + r() * 8, 2.4, pick(r, ["#c8702a", "#5fae3a", "#f4f0e8", "#c8202a", "#a8521c"])); }), "translate(" + x + " 116) rotate(" + rot + ")");
    }
    return s + roll(80, -10) + roll(120, 12) + (/garlic|shawarma/.test(n) ? dip(156, 150, "#fff6ea", 12) : "");
  };

  D.cake = function (n, r, lite) {
    var s;
    if (/croissant/.test(n)) { s = plate(); s += G(many(7, function (k) { var d = Math.abs(k - 3), a = (k - 3) * .42, x = Math.sin(a) * 50, y = 26 - Math.cos(a) * 40; return E(x, y, 12 - d * 1.6, 25 - d * 4.4, k % 2 ? "#d0842a" : "#e4a446", a * 57.3) + E(x - 2, y - 6, 4 - d * .4, 10 - d * 1.6, "#f6cf80", a * 57.3, op(.6)); }), "translate(100 104) rotate(-8)"); if (/almond/.test(n)) s += many(14, function () { var p = disc(r, 40); return E(100 + p[0], 100 + p[1], 4, 2, "#f3e2c0", r() * 180); }) + many(30, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], .9, "#fff"); }); return s + shine(84, 86, 22, 10, .4); }
    if (/cinnamon/.test(n)) { s = plate(); return s + C(100, 100, 46, "#d48a34") + L("M100 100a6 6 0 1 1 6 6a14 14 0 1 1 -14 -14a22 22 0 1 1 22 22a30 30 0 1 1 -30 -30a38 38 0 1 1 38 38", "#9a5418", 4) + L("M64 82q20 10 40 -2t36 6M66 112q22 8 44 -4t30 6", "#fbf4e6", 4, op(.9)); }
    if (/cookie/.test(n)) { s = plate(); return s + many(3, function (i) { var x = [80, 122, 100][i], y = [84, 88, 126][i]; return C(x, y, 26, "#d39a52") + C(x - 4, y - 4, 20, "#e0aa62", op(.6)) + many(7, function () { var p = disc(r, 20); return P(blob(x + p[0], y + p[1], 3.4, r, 6, .4), "#3a1c0c"); }); }); }
    if (/macaron/.test(n)) { s = saucer(160, 70); return s + many(3, function (i) { var y = 140 - i * 26, c = ["#f2a2b8", "#b8d68a", "#f3e3c0"][i]; return E(100, y + 6, 32, 9, c) + Rr(70, y - 2, 60, 8, 4, "#fff6ea") + E(100, y - 6, 32, 10, c) + E(94, y - 9, 14, 3, "#fff", 0, op(.5)); }); }
    if (/muffin|cupcake/.test(n)) { s = saucer(162, 60); var blue = /blueberry/.test(n), choc = /chocolate/.test(n); s += P("M66 108L134 108L126 156L74 156Z", /cupcake/.test(n) ? "#c9a0d6" : "#e8c07a") + many(6, function (k) { return L("M" + (72 + k * 11) + " 110l" + (-2 + k * .8) + " 44", "#fff", 1.6, op(.4)); }); s += /cupcake/.test(n) ? P("M62 110C58 90 80 84 84 74C88 60 112 60 116 74C120 84 142 90 138 110Z", "#f6b8c8") + L("M70 100q30 -10 60 0M80 84q20 -8 40 0", "#fbd6e0", 3) + C(100, 64, 6, "#c8202a") : P("M60 112C52 78 148 78 140 112Z", choc ? "#5a2e1a" : "#d9a052") + many(blue ? 8 : 5, function () { return C(70 + r() * 60, 92 + r() * 16, blue ? 3.4 : 2.4, blue ? "#3a3a8a" : choc ? "#2a140a" : "#a8682a"); }); return s; }
    if (/brownie|fondant|lava|molten/.test(n)) { s = plate(); var dome = /fondant|lava|molten/.test(n); s += dome ? E(116, 124, 34, 11, "#4a1c0c") + E(108, 120, 12, 3, "#8a4a2a", 0, op(.7)) + E(100, 110, 40, 9, "#2e160a") + P("M60 110C60 62 140 62 140 110Z", "#3b1d10") + P("M70 100C72 76 96 68 108 70", "none", ' stroke="#6a3a22" stroke-width="3" stroke-linecap="round" opacity=".7"') + many(16, function () { return C(64 + r() * 72, 72 + r() * 34, .9, "#fff", op(.6)); }) : Rr(58, 62, 64, 64, 6, "#3b1d10", -8) + many(10, function () { return L("M" + n1(64 + r() * 50) + " " + n1(68 + r() * 50) + "l8 2", "#6a3a22", 2); }); s += C(130, 82, 18, "#fbf3e0") + P("M114 86q16 14 32 0v6q-16 10 -32 0Z", "#fbf3e0") + E(126, 76, 7, 4, "#fff", 0, op(.8)) + leaves(r, 2, 4, ["#3c8f34"], 132, 66); return s + many(12, function () { var p = disc(r, 60); return C(100 + p[0], 100 + p[1], 1, "#fff", op(.7)); }); }
    if (/tiramisu|brûlée|brulee|panna cotta|pudding|matcha/.test(n)) {
      s = plate();
      if (/brûlée|brulee/.test(n)) return s + C(100, 100, 50, "#fbfbf6") + C(100, 100, 42, "#d9952e") + L("M78 90l16 10l10 -14M104 100l18 8", "#8a4a10", 1.6) + C(116, 84, 6, "#7a1a3a") + leaves(r, 2, 4, ["#3c8f34"], 122, 80);
      if (/tiramisu/.test(n)) return s + Rr(58, 62, 84, 76, 6, "#6b3a1e") + many(3, function (i) { return Rr(58, 72 + i * 20, 84, 9, 2, "#f4e6c8"); }) + many(40, function () { return C(60 + r() * 80, 62 + r() * 10, 1.4, "#3a1a0a"); });
      var pc = /matcha/.test(n) ? "#a8c46a" : /rose/.test(n) ? "#f2b6c2" : /toffee/.test(n) ? "#8a4a1a" : "#fbf4e6";
      return s + P("M62 120C62 72 138 72 138 120Z", pc) + E(100, 120, 38, 8, pc) + P("M80 82q20 -14 40 0q-6 20 -20 16q-14 4 -20 -16Z", /toffee/.test(n) ? "#c8782a" : "#b8203a", op(.85)) + shine(86, 92, 12, 18, .5) + (/toffee/.test(n) ? E(124, 132, 16, 6, "#fbf3e0") : leaves(r, 2, 4, ["#3c8f34"], 104, 76));
    }
    if (/tart|pie/.test(n) && !/banoffee/.test(n)) {
      s = plate(); var lemonT = /lemon/.test(n), pot = /pot pie/.test(n);
      s += many(24, function (i) { var a = i / 24 * 6.28; return C(100 + Math.cos(a) * 50, 100 + Math.sin(a) * 50, 7, "#d9a060"); }) + C(100, 100, 50, "#d9a060") + C(100, 100, 42, pot ? "#e0aa52" : lemonT ? "#f6d84a" : "#fbf1d8");
      if (pot) s += many(4, function (k) { return L("M" + (70 + k * 20) + " 62v76M62 " + (70 + k * 20) + "h76", "#b8762c", 5); });
      else if (lemonT) s += many(6, function () { var p = disc(r, 30); return P("M0 -8C6 -8 8 0 0 8C-8 0 -6 -8 0 -8Z", "#fffaf0", ' transform="translate(' + n1(100 + p[0]) + " " + n1(100 + p[1]) + ')"'); });
      else s += many(lite ? 6 : 14, function () { var p = disc(r, 34); return pick(r, [C(100 + p[0], 100 + p[1], 5, "#c8203a"), C(100 + p[0], 100 + p[1], 4, "#3a3a8a"), C(100 + p[0], 100 + p[1], 7, "#8fc25a") + C(100 + p[0], 100 + p[1], 2, "#2a2a1a")]); });
      return s + shine(84, 82, 22, 12, .4);
    }
    if (/éclair|eclair|cannoli|cream rolls|scone|timbits|pastr/.test(n) && !/pastries/.test(n) || /éclair|eclair|cannoli|cream rolls|scone|timbits/.test(n)) {
      s = plate();
      if (/scone/.test(n)) return s + many(2, function (i) { var x = 78 + i * 46; return C(x, 96, 24, "#d9a052") + C(x - 4, 90, 18, "#e8bc72", op(.6)); }) + dip(100, 136, "#b81a2a", 14) + dip(140, 136, "#fbf3e0", 12);
      if (/timbits/.test(n)) return s + many(8, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 12, pick(r, ["#c88a3a", "#5a2e1a", "#f0d090"])) + shine(100 + p[0] - 3, 100 + p[1] - 4, 6, 3, .6); });
      return s + many(3, function (i) { return G(Rr(-38, -11, 76, 22, 11, /cannoli|cream rolls/.test(n) ? "#d9a052" : "#e0aa5a") + (/cannoli|cream rolls/.test(n) ? E(-38, 0, 8, 11, "#fbf6ea") + E(38, 0, 8, 11, "#fbf6ea") + C(-40, 0, 2.4, "#8fc25a") + C(40, 0, 2.4, "#8fc25a") : Rr(-36, -11, 72, 10, 5, "#3b1d10") + E(-12, -8, 14, 2, "#fff", 0, op(.3))), "translate(100 " + (74 + i * 26) + ") rotate(-8)"); });
    }
    // a slice of cake (cheesecake, chocolate, pistachio, carrot, fresh cream, banoffee, pastries…)
    s = saucer(160, 74);
    var cheese = /cheesecake/.test(n), choc = /chocolate|fudge|ferrero/.test(n), pist = /pistachio/.test(n), carrot = /carrot/.test(n), lotus = /lotus/.test(n), ban = /banoffee/.test(n);
    var sponge = choc ? "#5a2e1a" : pist ? "#a8c47a" : carrot ? "#c8823a" : ban ? "#c89a5a" : "#f1d6a0", cream = choc ? "#8a4a2a" : "#fff3dc";
    if (cheese) s += P("M40 150L140 150L160 132L62 122Z", "#b8803a") + P("M40 150L40 96L140 96L140 150Z", "#f6e7c2") + P("M40 96L62 68L160 78L140 96Z", "#fbefd2") + P("M140 96L160 78L160 132L140 150Z", "#e8d4a6") + (lotus ? P("M42 96L62 70L160 80L140 98Z", "#b8752a") + Rr(84, 60, 26, 14, 4, "#a8642a", 8) : P("M42 96L62 70L160 80L140 98Z", "#9a1a3a") + many(4, function () { return C(70 + r() * 70, 76 + r() * 12, 4, "#c8203a"); }));
    else {
      s += P("M40 150L40 92L140 92L140 150Z", sponge) + many(3, function (k) { return Rr(40, 104 + k * 14, 100, 5, 0, cream); }) + P("M140 92L162 72L162 132L140 150Z", sponge, op(.8)) + P("M40 92L66 66L162 72L140 92Z", choc ? "#3b1d10" : ban ? "#fbf3e0" : "#fff6e4");
      if (choc) s += L("M44 92v10M62 92v16M84 92v8M108 92v14M130 92v10", "#3b1d10", 5);
      if (ban) s += many(5, function (i) { return C(70 + i * 16, 80, 6, "#f6e6a0") + C(70 + i * 16, 80, 2, "#e8d080"); }) + many(10, function () { return Rr(60 + r() * 80, 72 + r() * 12, 3, 1.6, 0, "#3b1d10", r() * 90); });
      else s += C(110, 66, 8, pist ? "#7fae4a" : "#c8203a") + leaves(r, 2, 4, ["#3c8f34"], 116, 60);
    }
    return s + G(Rr(0, 0, 50, 4, 2, "#c9ced9") + Rr(-12, -3, 16, 10, 3, "#c9ced9"), "translate(130 168) rotate(-12)");
  };

  D.icecream = function (n, r, lite) {
    var col = function (x) { return /mango/.test(x) ? "#f7b733" : /pista|pistachio/.test(x) ? "#b9d68a" : /chocolate|ferrero|brownie/.test(x) ? "#6b3a1e" : /peshawari/.test(x) ? "#f3e3b0" : null; };
    var s;
    if (/falooda/.test(n)) { s = shadow(102, 168, 40, 8); return s + P("M66 54L134 54L126 162C126 168 74 168 74 162Z", "url(#daGlass)", ' stroke="#fff" stroke-opacity=".45"') + P("M70 120L130 120L126 162C126 166 74 166 74 162Z", "#e05a7a") + many(14, function () { return L("M" + n1(74 + r() * 50) + " " + n1(96 + r() * 26) + "q6 -6 12 0", "#fff6ea", 1.8); }) + P("M69 86L131 86L130 120L70 120Z", "#f6e6d0", op(.85)) + many(14, function () { return C(74 + r() * 52, 90 + r() * 26, 1.2, "#1a1a1a"); }) + C(100, 52, 24, /kulfi/.test(n) ? "#f3dfa8" : "#fbf1d8") + many(6, function () { return E(86 + r() * 28, 40 + r() * 16, 2.4, 1.2, "#7fae4a", r() * 180); }) + L("M112 30L124 2", "#e05a7a", 4); }
    if (/kulfi|kulfa/.test(n) && !/ice cream/.test(n)) { s = plate(); return s + G(P("M-16 -44C-16 -52 16 -52 16 -44L10 34C8 40 -8 40 -10 34Z", "#f3dfa8") + many(10, function () { return E(-10 + r() * 20, -40 + r() * 70, 2.4, 1.2, /pista/.test(n) ? "#7fae4a" : "#e8a040", r() * 180); }) + Rr(-3, 36, 6, 30, 2, "#d9b27a") + shine(-6, -20, 6, 16, .5), "translate(92 92) rotate(-30)") + many(5, function () { var p = disc(r, 30); return L("M" + n1(130 + p[0] / 2) + " " + n1(130 + p[1] / 2) + "q6 -6 12 0", "#fff6ea", 1.8); }); }
    if (/sundae/.test(n)) { s = shadow(102, 170, 44, 8); return s + P("M56 70L144 70L118 128L82 128Z", "url(#daGlass)", ' stroke="#fff" stroke-opacity=".45"') + Rr(94, 128, 12, 30, 2, "#c9d2e2", 0, op(.6)) + E(100, 162, 30, 6, "#c9d2e2", 0, op(.6)) + C(84, 70, 20, "#fbf1d8") + C(116, 70, 20, /brownie/.test(n) ? "#6b3a1e" : "#f2a2b8") + C(100, 52, 20, "#6b3a1e") + L("M76 60q10 14 24 4t24 6", "#3b1d10", 4) + C(100, 30, 7, "#c8102a") + L("M100 24q4 -12 12 -16", "#3c7f2c", 2); }
    s = shadow(102, 172, 30, 6) + P("M70 96L130 96L100 172Z", "url(#daCone)") + many(5, function (k) { return L("M" + (72 + k * 12) + " 98L" + (100 + (k - 2) * 3) + " 168", "#8a4a1a", 1.4, op(.5)) + L("M" + (128 - k * 12) + " 98L" + (100 - (k - 2) * 3) + " 168", "#8a4a1a", 1.4, op(.5)); });
    var c1 = col(n) || pick(r, ["#fbf1d8", "#f2a2b8", "#6b3a1e"]), c2 = /mixed/.test(n) ? "#b9d68a" : c1;
    s += C(84, 90, 20, c2) + C(116, 90, 20, /mixed/.test(n) ? "#f2a2b8" : c1) + C(100, 66, 22, c1) + P("M80 100q4 8 8 0M110 102q4 10 8 0", c1) + shine(92, 58, 10, 6, .6);
    if (/ferrero/.test(n)) s += C(100, 46, 9, "#a8703a") + C(100, 46, 9, "none", ' stroke="#f2c96b" stroke-width="1.4"');
    if (/pista|peshawari/.test(n)) s += many(8, function () { return E(84 + r() * 32, 52 + r() * 30, 2.4, 1.2, "#7fae4a", r() * 180); });
    return s;
  };

  D.mithai = function (n, r, lite) {
    var s;
    if (/jalebi/.test(n)) { s = plate(); return s + many(lite ? 4 : 7, function () { var p = disc(r, 34), x = 100 + p[0], y = 100 + p[1]; return L("M" + n1(x) + " " + n1(y) + "m-3 0a3 3 0 1 1 6 0a7 7 0 1 1 -14 0a11 11 0 1 1 22 0a15 15 0 1 1 -30 0", "#f08a1a", 5) + L("M" + n1(x) + " " + n1(y) + "m-3 0a3 3 0 1 1 6 0a7 7 0 1 1 -14 0a11 11 0 1 1 22 0", "#ffc04a", 1.6, op(.8)); }); }
    if (/barfi|mithai box|^truffles?$|chocolate truffles|free truffle/.test(n)) { var tr = /truffle/.test(n); s = shadow(104, 112, 86, 70) + Rr(20, 36, 160, 128, 10, tr ? "#2a1408" : "#f3e4c2") + Rr(26, 42, 148, 116, 8, tr ? "#3b1d10" : "#c8202a", 0, op(tr ? 1 : .15)); for (var i = 0; i < 3; i++) for (var j = 0; j < 4; j++) { var x = 46 + j * 36, y = 62 + i * 36; s += tr ? C(x, y, 13, pick(r, ["#5a2e1a", "#3b1d10", "#8a5a3a"])) + shine(x - 4, y - 4, 5, 3, .5) : Rr(x - 14, y - 14, 28, 28, 4, pick(r, ["#f6efe0", "#f3c6d0", "#cfe6a8", "#f7d68a"])) + Rr(x - 10, y - 10, 20, 8, 2, "#e8ecf4", 0, op(.7)) + C(x + 6, y + 6, 2.4, "#7fae4a"); } return s; }
    if (/halwa/.test(n)) { var gajar = /gajar/.test(n); s = plate(); if (/habshi/.test(n)) return s + many(5, function (i) { var x = [72, 110, 90, 68, 120][i], y = [78, 76, 104, 128, 122][i]; return Rr(x - 16, y - 14, 32, 28, 4, "#4a2410", r() * 20 - 10) + Rr(x - 12, y - 10, 20, 6, 2, "#7a4a2a", 0, op(.6)); }); return s + P(blob(100, 100, 50, r, 10, .14), gajar ? "#d8501e" : "#f0a530") + many(lite ? 20 : 60, function () { var p = disc(r, 46); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "l6 2", gajar ? "#f07a3a" : "#f8c060", 1.8); }) + many(10, function () { var p = disc(r, 40); return E(100 + p[0], 100 + p[1], 4, 2, pick(r, ["#f3e2c0", "#7fae4a"]), r() * 180); }) + shine(84, 82, 22, 12, .4); }
    if (/kunafa/.test(n)) { s = clay(); return s + C(100, 100, 66, "#d99a3a") + many(lite ? 30 : 90, function () { var p = disc(r, 62); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "q3 -4 7 0", "#f2c060", 1.4); }) + C(100, 100, 18, "#8fc25a") + many(16, function () { var p = disc(r, 16); return C(100 + p[0], 100 + p[1], 1.6, "#5a8a2a"); }); }
    if (/kheer|phirni|rabri|lab-e-shireen|rose milk/.test(n)) { s = /phirni/.test(n) ? clay() : bowl(80, true); var lab = /lab-e/.test(n); s += C(100, 100, 62, lab ? "#f6e6c8" : "#f8efd8") + many(lite ? 20 : 60, function () { var p = disc(r, 56); return E(100 + p[0], 100 + p[1], 2.4, 1.2, "#fffaf0", r() * 180); }); if (lab) s += many(12, function () { var p = disc(r, 50); return Rr(100 + p[0], 100 + p[1], 6, 6, 1, pick(r, ["#e0402a", "#5fae3a", "#f7c331"]), r() * 90); }); return s + many(lite ? 6 : 14, function () { var p = disc(r, 30); return E(100 + p[0], 100 + p[1], 4, 1.6, pick(r, ["#7fae4a", "#f3e2c0"]), r() * 180); }) + many(6, function () { var p = disc(r, 30); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "l4 3", "#e0741a", 1.4); }); }
    // gulab jamun, ras malai, rasgulla, cham cham
    s = bowl(80, true);
    var rm = /malai/.test(n), jam = /jamun/.test(n), cham = /cham/.test(n);
    s += C(100, 100, 62, rm ? "#f4dc9a" : jam ? "#c88a2a" : "#e9dcb6", op(jam ? .85 : 1));
    [[80, 82], [120, 84], [100, 116], [74, 118], [126, 118]].forEach(function (p, i) { if ((jam || cham) && i > 3) return; s += cham ? E(p[0], p[1], 16, 10, i % 2 ? "#f2b6c2" : "#f6e2a0", 30) + many(8, function () { return C(p[0] - 10 + r() * 20, p[1] - 6 + r() * 12, 1.2, "#fff"); }) : rm ? E(p[0], p[1], 16, 12, "#fffaf0") + E(p[0] - 3, p[1] - 3, 8, 4, "#fff", 0, op(.8)) : C(p[0], p[1], 15, jam ? "#5a2410" : "#fffcf4") + shine(p[0] - 5, p[1] - 6, 6, 4, .8); });
    return s + many(lite ? 6 : 14, function () { var p = disc(r, 44); return E(100 + p[0], 100 + p[1], 3.4, 1.4, rm ? "#7fae4a" : "#f3e2c0", r() * 180); }) + (rm ? many(6, function () { var p = disc(r, 40); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "l4 3", "#e0741a", 1.4); }) : "");
  };

  D.cup = function (n, r, lite) {
    var kulhar = /karak|doodh patti/.test(n), kash = /kashmiri|pink/.test(n);
    var liq = kash ? "#e8a2b0" : /chai|tea latte/.test(n) ? "#c69060" : /earl grey/.test(n) ? "#b8641e" : /hot chocolate/.test(n) ? "#5a2e1a" : /mocha/.test(n) ? "#7a4a2a" : /pistachio/.test(n) ? "#c4c88a" : "#a8703a";
    var s = saucer(158, 70) + steam(100, 74);
    if (kulhar) s += P("M64 96L136 96L126 150C124 156 76 156 74 150Z", "url(#daClay)") + E(100, 96, 36, 8, "#e0a070");
    else s += L("M138 108c22 -4 22 30 -4 30", "#f4f5fa", 7) + P("M60 96L140 96L132 140C130 154 70 154 68 140Z", "url(#daPlate)") + L("M62 108h76", "url(#daGold)", 2);
    s += E(100, 96, kulhar ? 32 : 38, 7, liq);
    if (/latte|cappuccino|flat white|macchiato|specialty|coffee|pistachio/.test(n) && !kulhar) s += P("M100 102c-10 -4 -10 -10 -4 -10c3 0 4 2 4 3c0 -1 1 -3 4 -3c6 0 6 6 -4 10Z", "#fbf1e0");
    if (/cappuccino|mocha/.test(n)) s += many(10, function () { return C(80 + r() * 40, 92 + r() * 8, .9, "#3a1a0a"); });
    if (/hot chocolate/.test(n)) s += Rr(86, 88, 10, 8, 2, "#fbf6ee", 10) + Rr(102, 90, 10, 8, 2, "#f6d6e2", -10);
    if (kash) s += many(8, function () { return E(84 + r() * 32, 93 + r() * 6, 2, 1, "#7fae4a", r() * 180); });
    if (/earl grey/.test(n)) s += lemon(150, 156, .6, -20);
    if (/caramel/.test(n)) s += L("M84 96q8 -6 16 0t16 0", "#d08a24", 2);
    return s + (kulhar ? "" : shine(80, 116, 10, 16, .5));
  };

  D.glass = function (n, r, lite) {
    var coconut = /coconut/.test(n);
    if (coconut) return shadow(102, 168, 50, 10) + C(100, 112, 54, "#4f8a2e") + C(92, 100, 40, "#6fae46", op(.6)) + E(100, 66, 26, 8, "#f6f0dc") + L("M108 66L132 14", "#e05a7a", 5) + shine(80, 96, 18, 26, .4);
    var liq = /chocolate|nutella/.test(n) ? ["#6b3a1e", "#8a5a3a"] : /lassi/.test(n) ? ["#f6efe0", "#fffaf0"] : /juice/.test(n) ? ["#f5a623", "#f8c050"] : /lime|soda/.test(n) ? ["#d8f0b0", "#eefad8"] : /mint/.test(n) ? ["#8fd06a", "#c0e8a0"] : /mocktail/.test(n) ? ["#e8556a", "#f5a623"] : /cold drink/.test(n) ? ["#3a1408", "#5a2410"] : /brew/.test(n) ? ["#3a1d0e", "#5a3418"] : /mocha|chiller/.test(n) ? ["#8a5a3a", "#c49a7a"] : ["#b8865a", "#f0e0c8"];
    var s = shadow(102, 170, 40, 8) + P("M64 46L136 46L128 162C128 168 72 168 72 162Z", "url(#daGlass)", ' stroke="#fff" stroke-opacity=".5" stroke-width="1.4"');
    s += P("M67 76L133 76L128 160C127 164 73 164 72 160Z", liq[0]);
    if (/latte|coffee|spanish|capp|mocktail/.test(n)) s += P("M67 76L133 76L131 108L69 108Z", liq[1], op(.85));
    if (/soda|drink|lime|mint/.test(n)) s += many(14, function () { return C(74 + r() * 52, 84 + r() * 70, 1.4 + r() * 1.6, "#fff", op(.45)); });
    if (!/shake|lassi/.test(n)) s += many(3, function (i) { return Rr(76 + i * 16, 74 + (i % 2) * 14, 18, 18, 4, "#fff", 12 * i, op(.3)); });
    if (/shake|frapp|blended|chiller/.test(n)) s += P("M64 52C62 30 138 30 136 52Z", "#fbf6ec") + L("M74 44q10 8 22 0t22 0t16 2", liq[0], 3.4);
    s += L("M114 52L130 8", "#f2f2f2", 6) + L("M114 52L130 8", "#c8202a", 6, ' stroke-dasharray="6 6"');
    if (/mint|lime|soda|mocktail/.test(n)) s += leaves(r, 4, 8, ["#4f9a3a"], 86, 48) + G(C(0, 0, 13, "#9ad46a") + C(0, 0, 10, "#d8f0b0") + many(6, function (k) { var a = k / 6 * 6.28; return L("M0 0l" + n1(Math.cos(a) * 9) + " " + n1(Math.sin(a) * 9), "#9ad46a", 1.2); }), "translate(138 52)");
    return s + E(80, 110, 4, 40, "#fff", 0, op(.18));
  };

  D.breakfast = function (n, r, lite) {
    var s;
    if (/pancake/.test(n)) { s = saucer(164, 74); for (var i = 0; i < 4; i++) { var y = 150 - i * 15; s += E(100, y + 4, 56, 12, "#b8742a") + E(100, y, 56, 12, "#e2a656"); } s += E(100, 100, 50, 10, "#ebb466") + Rr(90, 90, 20, 12, 3, "#f8dc6a") + P("M60 102q-4 20 2 30M140 102q4 18 -2 26M98 104q2 14 0 20", /nutella/.test(n) ? "#5a2e1a" : "#c47a1a", ' stroke="' + (/nutella/.test(n) ? "#5a2e1a" : "#c47a1a") + '" stroke-width="5" stroke-linecap="round" fill="none"') + C(120, 92, 5, "#c8203a") + C(80, 94, 4, "#3a3a8a"); return s; }
    if (/waffle/.test(n)) { s = plate(); s += Rr(56, 56, 88, 88, 10, "#e0a456", 8); for (var a = 0; a < 5; a++) for (var b = 0; b < 5; b++) s += Rr(62 + a * 16, 62 + b * 16, 12, 12, 2, "#c8843a", 8); return s + L("M60 80q20 -10 40 4t40 -4M60 110q20 -10 40 4t40 -4", "#5a2e1a", 4) + many(4, function () { var p = disc(r, 40); return P("M0 -8C8 -8 8 6 0 10C-8 6 -8 -8 0 -8Z", "#d8203a", ' transform="translate(' + n1(100 + p[0]) + " " + n1(100 + p[1]) + ')"'); }); }
    if (/french toast/.test(n)) { s = plate(); return s + many(3, function (i) { return Rr(54 + i * 12, 64 + i * 14, 70, 56, 10, i % 2 ? "#d99a48" : "#e6ae5a", -18 + i * 6) + Rr(58 + i * 12, 68 + i * 14, 62, 48, 8, "#f0c070", -18 + i * 6, op(.5)); }) + many(30, function () { var p = disc(r, 50); return C(100 + p[0], 100 + p[1], 1, "#fff"); }) + C(140, 70, 6, "#c8203a") + C(146, 82, 5, "#3a3a8a"); }
    if (/halwa puri|nashta|puri paratha|desi/.test(n)) {
      s = plate(86);
      s += many(2, function (i) { var x = 72 + i * 22, y = 74 + i * 10; return C(x, y, 26, "#e2a142") + C(x - 4, y - 4, 20, "#f0c060", op(.6)) + E(x - 8, y - 10, 8, 4, "#fff", -20, op(.4)); });
      s += dip(128, 124, "#f0a530", 22) + many(6, function () { return E(122 + r() * 12, 118 + r() * 12, 3, 1.6, "#f3e2c0", r() * 180); });
      s += dip(78, 132, "#a8602a", 20) + many(8, function () { var p = disc(r, 12); return C(78 + p[0], 132 + p[1], 2.6, "#d9b072"); });
      if (/paya|paye/.test(n)) s += dip(136, 74, "#6e2a12", 16);
      return s;
    }
    s = plate(); var bene = /benedict/.test(n), avo = /avocado/.test(n);
    if (bene) s += many(2, function (i) { var x = 78 + i * 46; return C(x, 96, 22, "#e0b070") + E(x, 92, 20, 14, "#fbfbf6") + P("M" + (x - 20) + " 90q20 -10 40 0q-2 16 -20 20q-18 -4 -20 -20Z", "#f6c64a", op(.9)); }) + many(6, function () { var p = disc(r, 40); return Rr(100 + p[0], 100 + p[1], 6, 1.4, 0, "#4f9a2a", r() * 180); });
    else if (avo) s += Rr(58, 62, 84, 76, 10, "#d9a056", -10) + P(blob(100, 100, 32, r, 10, .2), "#9ac45a") + G(E(0, 0, 16, 12, "#fbfbf6") + C(2, 0, 7, "#f7b500"), "translate(102 96)") + many(10, function () { var p = disc(r, 30); return C(100 + p[0], 100 + p[1], 1.4, "#c22d1f"); });
    else {
      s += G(P(blob(0, 0, 22, r, 9, .3), "#fbfbf6") + C(2, 0, 9, "#f7b500") + shine(-2, -3, 4, 2.4, .9), "translate(78 80)") + G(P(blob(0, 0, 20, r, 9, .3), "#fbfbf6") + C(2, 1, 8.5, "#f7b500") + shine(-1, -2, 4, 2.4, .9), "translate(116 76)");
      s += P("M58 112L94 104L98 140L60 146Z", "#d99a48") + P("M62 116L90 110L94 136L64 140Z", "#eab868", op(.6));
      if (/english|big|full|plate|platter|all-day/.test(n)) s += Rr(104, 108, 40, 12, 6, "#8a3a1a", 10) + Rr(106, 124, 40, 12, 6, "#9a4a22", 10) + many(12, function () { var p = disc(r, 12); return E(140 + p[0], 92 + p[1], 3, 2, "#d0502a"); }) + E(148, 128, 10, 7, "#b8a88a") ;
    }
    return s;
  };

  D.tea = function (n, r, lite) {
    var s = shadow(102, 176, 60, 8) + Rr(97, 26, 6, 146, 3, "url(#daGold)") + C(100, 22, 6, "url(#daGold)");
    [[150, 64], [104, 50], [66, 38]].forEach(function (t, i) {
      var y = t[0], w = t[1]; s += E(100, y + 2, w + 2, 9, "#000", 0, op(.25)) + E(100, y, w, 9, "url(#daPlate)") + E(100, y, w - 1, 8, "none", 0, ' stroke="url(#daGold)" stroke-width="1.6"');
      var k = Math.round(w / 15);
      for (var j = 0; j < k; j++) { var x = 100 - w + 14 + j * ((w * 2 - 28) / Math.max(1, k - 1)); s += i === 0 ? P("M" + n1(x - 9) + " " + (y - 2) + "L" + n1(x) + " " + (y - 14) + "L" + n1(x + 9) + " " + (y - 2) + "Z", "#f3e2b8") + Rr(x - 9, y - 5, 18, 3, 1, "#5fae3a") : i === 1 ? C(x, y - 7, 7, pick(r, ["#f2a2b8", "#b8d68a", "#f3e3c0", "#6b3a1e"])) + Rr(x - 7, y - 8, 14, 2, 1, "#fff6ea") : Rr(x - 6, y - 12, 12, 10, 3, pick(r, ["#e0aa5a", "#6b3a1e", "#f2b6c2"])) + C(x, y - 14, 2.4, "#c8203a"); }
    });
    return s;
  };

  D.buffet = function (n, r, lite) {
    var live = /live|station/.test(n), sweet = /dessert/.test(n);
    var s = shadow(102, 170, 90, 10) + Rr(8, 128, 184, 40, 6, "#f3ede0") + Rr(8, 128, 184, 8, 3, "url(#daGold)");
    if (live) {
      s += many(5, function (i) { return P("M" + (72 + i * 14) + " 146q-6 -12 0 -22q4 8 6 2q6 10 -6 20Z", i % 2 ? "#f5a623" : "#f05a1a"); });
      s += /tawa|grill|bbq/.test(n) ? E(100, 118, 64, 12, "url(#daIron)") + G(chunks(r, 12, 44, ["#7a3a1c", "#b8622e", "#9a4a22"], 7), "translate(0 88) scale(1 .3)") : P("M40 104C40 140 160 140 160 104Z", "url(#daIron)") + E(100, 104, 60, 10, /pasta/.test(n) ? "#f0dba6" : "#ae3218");
      return s + steam(100, 80) + L("M30 110l-14 -30", "#c9ced9", 4);
    }
    if (sweet) return s + many(5, function (i) { var x = 30 + i * 35; return i % 2 ? P("M" + (x - 12) + " 128L" + (x + 12) + " 128L" + (x + 9) + " 104L" + (x - 9) + " 104Z", "#c9a0d6") + C(x, 98, 12, "#f6b8c8") : Rr(x - 13, 100, 26, 28, 4, pick(r, ["#5a2e1a", "#f1d6a0", "#a8c47a"])) + Rr(x - 13, 100, 26, 6, 3, "#fff3dc"); });
    if (/tea|hi-tea/.test(n)) return D.tea(n, r, lite);
    return s + many(3, function (i) { var x = 46 + i * 54; return E(x, 128, 26, 6, "url(#daSilver)") + P("M" + (x - 24) + " 124C" + (x - 24) + " 90 " + (x + 24) + " 90 " + (x + 24) + " 124Z", "url(#daSilver)") + C(x, 92, 4, "url(#daGold)") + shine(x - 8, 106, 6, 10, .6) + steam(x + 16, 86).replace(/stroke-width="2.2"/g, 'stroke-width="1.6"'); }) + many(5, function (i) { return E(26 + i * 37, 152, 14, 5, pick(r, ["#ae3218", "#efcf8f", "#5a2410", "#86ab44", "#f2a35a"])); });
  };

  D.mezze = function (n, r, lite) {
    var s = board(true);
    s += dip(78, 78, "#e6cf9a", 26) + L("M66 74a12 8 0 1 1 24 6", "#c9a86a", 2) + E(78, 78, 6, 3, "#b8a02a", 0, op(.8)) + many(6, function () { return C(70 + r() * 16, 72 + r() * 12, 1.2, "#c22d1f"); });
    s += many(6, function (i) { var x = [124, 140, 130, 118, 148, 136][i], y = [70, 78, 92, 86, 96, 64][i]; return E(x, y, 6, 4.4, i % 2 ? "#3a4a1a" : "#5a6a2a"); });
    s += many(4, function (i) { var x = [70, 92, 80, 102][i], y = [126, 132, 146, 118][i]; return C(x, y, 9, "#8a4a1a") + C(x - 2, y - 2, 5, "#a8622a", op(.7)); });
    s += many(3, function (i) { return P("M0 0L34 -10L26 18Z", "#e8c48a", ' transform="translate(' + (120 + i * 6) + " " + (118 + i * 10) + ") rotate(" + (i * 20) + ')"'); });
    if (/halloumi/.test(n)) s += many(3, function (i) { return Rr(52 + i * 6, 96 + i * 4, 30, 16, 3, "#f4e8c8", -10) + L("M" + (56 + i * 6) + " " + (102 + i * 4) + "h22", "#b8862a", 2); });
    return s + leaves(r, 6, 20, null, 120, 140);
  };

  D.sides = function (n, r, lite) {
    var s;
    if (/corn/.test(n)) { s = plate(); return s + G(Rr(-60, -18, 120, 36, 18, "#f2c331") + many(lite ? 20 : 54, function (k) { var x = -54 + (k % 18) * 6.3, y = -12 + Math.floor(k / 18) * 11; return E(x, y, 3, 4.4, pick(r, ["#f7d34a", "#e8b020", "#7a4a1a"])); }) + P("M60 -10L82 -24L76 0L82 24L60 10Z", "#a8c47a"), "translate(96 100) rotate(-20)") + lemon(60, 150, .7, 10); }
    if (/salad|coleslaw|fattoush/.test(n)) {
      s = bowl(80, true);
      if (/coleslaw/.test(n)) return s + C(100, 100, 62, "#f2efe2") + many(lite ? 20 : 60, function () { var p = disc(r, 56); return L("M" + n1(100 + p[0]) + " " + n1(100 + p[1]) + "l" + n1(r() * 10 - 5) + " " + n1(r() * 10 - 5), pick(r, ["#fbfbf6", "#8a3a8a", "#f08a24", "#e8f0c8"]), 2); });
      s += many(lite ? 8 : 20, function () { var p = disc(r, 50); return P(blob(100 + p[0], 100 + p[1], 12 + r() * 6, r, 8, .5), pick(r, ["#6fb84a", "#4f9a3a", "#8fd06a", "#3c7f2c"])); });
      if (/burrata/.test(n)) s += C(100, 100, 22, "#fffaf0") + C(104, 104, 9, "#f4ecd8") + E(100, 100, 30, 18, "#c8a02a", 0, op(.25));
      else s += many(5, function () { var p = disc(r, 40); return C(100 + p[0], 100 + p[1], 6, "#d8302a") + E(100 + p[0] - 2, 100 + p[1] - 2, 2, 1, "#fff", 0, op(.6)); });
      if (/caesar/.test(n)) s += many(6, function () { var p = disc(r, 40); return Rr(100 + p[0], 100 + p[1], 8, 8, 2, "#e0aa5a", r() * 90); }) + many(8, function () { var p = disc(r, 40); return Rr(100 + p[0], 100 + p[1], 10, 3, 1, "#fbf6e0", r() * 180); });
      if (/fattoush/.test(n)) s += many(8, function () { var p = disc(r, 44); return P("M0 0L10 -4L8 6Z", "#e0aa5a", ' transform="translate(' + n1(100 + p[0]) + " " + n1(100 + p[1]) + ')"'); });
      return s;
    }
    if (/chaat/.test(n)) { s = bowl(80, true); s += C(100, 100, 62, "#f2e8d0"); if (/fruit/.test(n)) return s + many(lite ? 14 : 34, function () { var p = disc(r, 54); return Rr(100 + p[0], 100 + p[1], 9, 9, 2, pick(r, ["#e0402a", "#f7d34a", "#f5a623", "#8fc25a", "#7a1a5a"]), r() * 90); }); return s + many(20, function () { var p = disc(r, 52); return C(100 + p[0], 100 + p[1], 4, "#d9b072"); }) + L("M62 92q16 -12 32 0t32 0M66 112q16 -12 32 0t32 0", "#fffaf0", 5) + L("M70 100q14 -10 28 0t28 0", "#6a2a10", 3) + many(30, function () { var p = disc(r, 50); return Rr(100 + p[0], 100 + p[1], 8, 1.6, 0, "#f2c331", r() * 180); }) + many(8, function () { var p = disc(r, 46); return C(100 + p[0], 100 + p[1], 2.6, "#c8102a"); }); }
    if (/nimko|bhujia/.test(n)) { s = bowl(80, true); return s + C(100, 100, 62, "#e8a84a") + many(lite ? 30 : 90, function () { var p = disc(r, 58); return Rr(100 + p[0], 100 + p[1], 9, 2, 1, pick(r, ["#f2c331", "#e0902a", "#c8702a"]), r() * 180); }) + many(14, function () { var p = disc(r, 50); return E(100 + p[0], 100 + p[1], 4, 3, "#c88a4a"); }); }
    if (/mashed/.test(n)) { s = plate(); return s + P(blob(100, 100, 46, r, 10, .2), "#f3e4bf") + L("M76 96q24 -16 48 0", "#e0cc9a", 3) + E(100, 92, 10, 7, "#f8d860") + leaves(r, 6, 30, ["#3c7f2c"]); }
    var col = /mint|chutney|raita/.test(n) ? (/raita/.test(n) ? "#f6f2e6" : "#4c9a3c") : /mushroom|pepper/.test(n) ? "#8a6a42" : /tartare|mayo|garlic/.test(n) ? "#f6f0dc" : "#c23a1f";
    s = plate() + dip(100, 100, col, 44);
    if (/raita/.test(n)) s += many(14, function () { var p = disc(r, 30); return Rr(100 + p[0], 100 + p[1], 3, 3, 1, "#6fb84a"); }) + many(10, function () { var p = disc(r, 30); return C(100 + p[0], 100 + p[1], 1.2, "#c22d1f"); });
    else if (/mint|chutney/.test(n)) s += leaves(r, 6, 26);
    else s += many(10, function () { var p = disc(r, 30); return C(100 + p[0], 100 + p[1], 1.4, "#1a0c06"); });
    return s;
  };

  D.stirfry = function (n, r, lite) {
    var s = plate();
    var glaze = /sweet and sour/.test(n) ? "#e0502a" : /manchurian/.test(n) ? "#8a2a14" : /szechuan|kung pao|chilli/.test(n) ? "#a8301a" : /cashew|thai chicken|lettuce/.test(n) ? "#c9884a" : /pad kra pao/.test(n) ? "#7a4a2a" : "#3a1e10";
    var beef = /beef|lamb/.test(n), prawn = /prawn/.test(n);
    if (/lettuce/.test(n)) return s + many(3, function (i) { var x = [72, 124, 98][i], y = [80, 84, 126][i]; return P(blob(x, y, 24, r, 9, .3), "#9ad46a") + P(blob(x, y, 15, r, 8, .3), "#a8642a") + many(5, function () { return C(x - 10 + r() * 20, y - 10 + r() * 20, 2, "#f08a24"); }); });
    s += P(blob(98, 102, 52, r, 10, .18), glaze, op(.85));
    s += many(lite ? 6 : 14, function () { var p = disc(r, 44), x = 98 + p[0], y = 102 + p[1]; return beef ? Rr(x - 10, y - 4, 20, 8, 4, "#5a2414", r() * 180) + Rr(x - 8, y - 3, 12, 2, 1, "#9a4a2a", r() * 180) : prawn ? G(L("M0 0a8 8 0 1 1 11 4", "#f2804a", 6), "translate(" + n1(x) + " " + n1(y) + ") rotate(" + n1(r() * 360) + ")") : P(blob(x, y, 8, r, 7, .35), /crispy/.test(n) ? "#9a3a14" : "#d0884a") + E(x - 2, y - 3, 3.4, 1.8, "#fff", -20, op(.35)); });
    s += many(lite ? 4 : 10, function () { var p = disc(r, 46); return Rr(98 + p[0], 102 + p[1], 9, 7, 2, pick(r, ["#c8202a", "#4f9a2a", "#f2dce4"]), r() * 90); });
    if (/sweet and sour/.test(n)) s += many(6, function () { var p = disc(r, 40); return Rr(98 + p[0], 102 + p[1], 9, 9, 2, "#f7d34a", r() * 90); });
    if (/kung pao|szechuan|chilli|cumin/.test(n)) s += many(6, function () { var p = disc(r, 44); return E(98 + p[0], 102 + p[1], 6, 2.4, "#b81a0a", r() * 180); }) + (/kung pao/.test(n) ? many(8, function () { var p = disc(r, 40); return E(98 + p[0], 102 + p[1], 3.4, 2.4, "#e8c890"); }) : "");
    if (/cashew/.test(n)) s += many(8, function () { var p = disc(r, 40); return L("M" + n1(98 + p[0]) + " " + n1(102 + p[1]) + "a5 5 0 1 0 8 2", "#f0dcb0", 3.6); });
    if (/pad kra pao|thai/.test(n)) s += leaves(r, 8, 40, ["#2f6a22", "#3c7f2c"], 98, 102) + G(P(blob(0, 0, 18, r, 9, .3), "#fbfbf6") + C(2, 0, 7, "#f7b500"), "translate(130 70)");
    if (/teriyaki|black pepper|mongolian|oyster|black bean/.test(n)) s += sesame(r, 18, 40, 98, 102);
    s += many(lite ? 3 : 8, function () { var p = disc(r, 44); return C(98 + p[0], 102 + p[1], 2.6, "none", ' stroke="#5fae3a" stroke-width="1.6"'); });
    return s + (lite ? "" : dip(152, 150, "#fbfbf6", 14) + many(20, function () { var p = disc(r, 9); return E(152 + p[0], 150 + p[1], 1.8, .9, "#fff", r() * 180); })) + shine(80, 80, 24, 12, .35);
  };

  /* ---------- public API ---------- */
  var NAMES = {
    rice: ["Biryani & pulao", "بریانی"], curry: ["Karahi & curries", "کڑاہی"], nihari: ["Nihari & paye", "نہاری"], grill: ["BBQ & kebabs", "بار بی کیو"], bread: ["Naan & breads", "نان"],
    burger: ["Burgers", "برگر"], fries: ["Fries & sides", "فرائز"], pizza: ["Pizza", "پیزا"], pasta: ["Pasta", "پاستا"], sushi: ["Sushi", "سوشی"], dumpling: ["Dumplings & bakes", "ڈمپلنگ"],
    noodles: ["Noodles & soups", "نوڈلز"], steak: ["Steaks & grills", "اسٹیک"], seafood: ["Seafood", "سمندری کھانا"], roast: ["Roasts", "روسٹ"], fried: ["Fried chicken & wings", "فرائیڈ چکن"],
    wrap: ["Wraps & sandwiches", "رول"], cake: ["Cakes & bakes", "کیک"], icecream: ["Ice cream & kulfi", "قلفی"], mithai: ["Mithai", "مٹھائی"], cup: ["Chai & coffee", "چائے"],
    glass: ["Shakes & drinks", "مشروب"], breakfast: ["Breakfast", "ناشتہ"], tea: ["High tea", "ہائی ٹی"], buffet: ["Buffet", "بوفے"], mezze: ["Mezze", "مزے"], sides: ["Sides & salads", "سائیڈز"], stirfry: ["Wok & stir-fry", "چائنیز"]
  };
  var LINES = {
    rice: [["Saffron, fried onion and grains that fall apart on cue", "زعفران، تلی پیاز اور دانہ دانہ الگ"], ["A plate that smells like a wedding", "ایسی پلیٹ جس سے شادی کی خوشبو آئے"]],
    curry: [["Bubbling in its pan, glossy with spice, begging for naan", "پتیلے میں ابلتی، مصالحے سے چمکتی، نان کو پکارتی"], ["Tomato, ginger and green chilli doing a slow dance", "ٹماٹر، ادرک اور ہری مرچ کا دھیما رقص"]],
    nihari: [["Slow-cooked overnight, finished with ginger and lemon", "رات بھر پکی، ادرک اور لیموں کے ساتھ"], ["The breakfast that asks for a nap after", "وہ ناشتہ جس کے بعد نیند آ جائے"]],
    grill: [["Smoky, charred edges, straight off the coals", "کوئلوں سے سیدھا، دھوئیں دار اور کرارا"], ["Skewers that smell good from the car park", "سیخیں جن کی خوشبو پارکنگ تک آئے"]],
    bread: [["Puffed, blistered and hot from the tandoor", "تنور سے گرم، پھولی ہوئی اور کرکری"], ["Tear it, dip it, repeat", "توڑیں، ڈبوئیں، دہرائیں"]],
    burger: [["Stacked tall, melting cheese, sauce on the wrist", "اونچا برگر، پگھلتا پنیر، کلائی تک ساس"], ["Two hands and zero shame", "دونوں ہاتھ اور کوئی شرم نہیں"]],
    fries: [["Golden, salty and gone in a minute", "سنہری، نمکین اور ایک منٹ میں ختم"], ["The side that steals the show", "وہ سائیڈ جو شو چرا لے"]],
    pizza: [["Bubbling cheese on a blistered crust", "کرکرے کنارے پر بلبلے کرتا پنیر"], ["The cheese pull is the whole point", "پنیر کا کھنچاؤ ہی اصل بات ہے"]],
    pasta: [["Silky sauce clinging to every strand", "ہر تار سے لپٹی ریشمی ساس"], ["Twirl, slurp, no regrets", "گھمائیں، کھائیں، کوئی پچھتاوا نہیں"]],
    sushi: [["Clean, cool and dangerously easy to over-order", "تازہ، ٹھنڈا اور زیادہ منگوانے کا خطرہ"], ["Little bites, big flavour", "چھوٹے نوالے، بڑا ذائقہ"]],
    dumpling: [["Soft parcels with a juicy secret inside", "نرم پوٹلیاں، اندر رسیلا راز"], ["You will say one more and mean five", "آپ کہیں گے ایک اور، مطلب پانچ"]],
    noodles: [["A steaming bowl that hugs you back", "بھاپ اڑاتا پیالہ جو گلے لگا لے"], ["Slurping is encouraged", "سڑپ سڑپ کی اجازت ہے"]],
    steak: [["A proper sear and a juicy, rosy middle", "باہر سے سنکا، اندر سے رسیلا"], ["The knife glides, the room goes quiet", "چھری پھسلتی ہے، کمرہ خاموش ہو جاتا ہے"]],
    seafood: [["Fresh from the coast, crisp and golden", "ساحل سے تازہ، کرارا اور سنہری"], ["Squeeze the lemon and say nothing", "لیموں نچوڑیں اور خاموش رہیں"]],
    roast: [["Spiced, roasted and falling off the bone", "مصالحے دار، بھنا ہوا، ہڈی سے الگ"], ["The centrepiece the whole table fights over", "وہ ڈش جس پر پوری میز لڑے"]],
    fried: [["Shatteringly crunchy, juicy inside", "باہر سے کرارا، اندر سے رسیلا"], ["The crunch you can hear across the table", "میز کے پار سنائی دینے والا کرنچ"]],
    wrap: [["Packed tight with sauce in every bite", "ہر نوالے میں ساس، کس کر لپٹا ہوا"], ["Handheld happiness", "ہاتھ میں پکڑی خوشی"]],
    cake: [["Layered, lush and worth every calorie", "تہہ در تہہ، ہر کیلوری کے قابل"], ["One slice is a suggestion, not a rule", "ایک ٹکڑا صرف مشورہ ہے، قانون نہیں"]],
    icecream: [["Cold, creamy and melting faster than you can eat", "ٹھنڈی، ملائی دار اور جلدی پگھلتی"], ["The best way to end a hot night", "گرم رات کا بہترین اختتام"]],
    mithai: [["Syrupy, nutty and made for celebrations", "شیرے میں ڈوبی، میوے والی، جشن کے لیے"], ["Your nani would approve", "آپ کی نانی بھی داد دیں"]],
    cup: [["Steaming, strong and exactly what you needed", "بھاپ اڑاتی، کڑک اور بالکل وہی جس کی ضرورت تھی"], ["One more cup? Obviously", "ایک کپ اور؟ ظاہر ہے"]],
    glass: [["Ice-cold and dangerously sippable", "یخ ٹھنڈا اور ایک سانس میں ختم"], ["The straw goes in, the stress goes out", "اسٹرا اندر، پریشانی باہر"]],
    breakfast: [["Sunny, buttery and worth waking up for", "سنہرا، مکھن والا، جاگنے کے قابل"], ["Breakfast that makes the whole day better", "ایسا ناشتہ جو پورا دن بہتر کر دے"]],
    tea: [["Tiny bites stacked like a royal tower", "شاہی مینار کی طرح سجے چھوٹے نوالے"], ["Pinkies up, plates full", "انگلی اوپر، پلیٹ بھری"]],
    buffet: [["Endless trays and a plan you will abandon", "لامحدود ٹرے اور ایک منصوبہ جو ٹوٹ جائے گا"], ["Pace yourself. You won't", "آہستہ کھائیں۔ آپ نہیں کھائیں گے"]],
    mezze: [["Dips, bread and something for everyone", "ڈپس، روٹی اور سب کے لیے کچھ"], ["Share it, or pretend to", "بانٹیں، یا بانٹنے کا ناٹک کریں"]],
    sides: [["The supporting act that deserves a bow", "معاون کردار جو داد کا حقدار ہے"], ["Small bowl, big difference", "چھوٹا پیالہ، بڑا فرق"]],
    stirfry: [["Wok-tossed, glossy and full of fire", "کڑاہی میں اچھلتا، چمکتا اور تیز"], ["Chopsticks optional, rice essential", "چاپ اسٹکس مرضی، چاول ضروری"]]
  };
  var cache = {};
  function dish(name, cuisine, o) {
    ensureDefs(); o = o || {};
    var k = kind(name, cuisine), key = k + "|" + name + "|" + (o.lite ? 1 : 0);
    if (!cache[key]) { var n = String(name).toLowerCase(), r = rng(hash(name)); try { cache[key] = D[k](n, r, !!o.lite); } catch (e) { cache[key] = plate(); } }
    if (o.inner) return cache[key];
    return '<svg class="da' + (o.cls ? " " + o.cls : "") + '" viewBox="0 0 200 200" role="img" aria-label="Illustration of ' + String(name).replace(/"/g, "") + '">' + C(100, 100, 99, "url(#daBg)") + cache[key] + C(100, 100, 98.5, "none", ' stroke="url(#daGold)" stroke-width="1.2" stroke-opacity=".55"') + "</svg>";
  }
  function line(name, cuisine) { var k = kind(name, cuisine), L2 = LINES[k] || LINES.curry; return L2[hash(name) % L2.length]; }

  /* ---------- the moonlit table scene for a restaurant ---------- */
  function phase(f, R) { f = Math.max(0, Math.min(1, f)); if (f > .995) return "M0 " + -R + "A" + R + " " + R + " 0 1 1 0 " + R + "A" + R + " " + R + " 0 1 1 0 " + -R + "Z"; var rx = Math.abs(1 - 2 * f) * R; return "M0 " + -R + "A" + R + " " + R + " 0 0 1 0 " + R + "A" + n1(rx) + " " + R + " 0 0 " + (f > .5 ? 1 : 0) + " 0 " + -R + "Z"; }
  function skyline(city, vibes, r) {
    var s = "", ink = "#0d1238", ink2 = "#141b4a";
    if (city === "isb") {
      s += P("M0 196C80 150 150 170 220 140C300 110 360 150 440 128C520 108 600 140 680 120C740 106 780 130 800 126V230H0Z", "#10163f") + P("M0 206C90 180 170 190 260 168C350 150 430 176 520 160C610 146 700 170 800 156V230H0Z", ink2);
      s += G(P("M-56 0L0 -46L56 0Z", ink) + Rr(-60, 0, 120, 10, 0, ink) + [-74, -58, 58, 74].map(function (x) { return Rr(x - 2.5, -86, 5, 96, 1, ink) + P("M" + (x - 2.5) + " -86L" + x + " -100L" + (x + 2.5) + " -86Z", ink); }).join(""), "translate(560 212)");
    } else if (city === "lhr") {
      s += P("M0 214H800V230H0Z", ink2);
      s += G(Rr(-110, -28, 220, 32, 0, ink) + [-58, 0, 58].map(function (x, i) { var R = i === 1 ? 26 : 19; return P("M" + (x - R) + " -28A" + R + " " + (R * 1.15) + " 0 0 1 " + (x + R) + " -28Z", ink) + Rr(x - 1.2, -28 - R * 1.15 - 12, 2.4, 12, 1, ink); }).join("") + [-122, 122].map(function (x) { return Rr(x - 5, -96, 10, 100, 2, ink) + P("M" + (x - 8) + " -96h16l-8 -14Z", ink); }).join("") + many(7, function (i) { return Rr(-96 + i * 30, -18, 8, 14, 4, "#f2c96b", op(.35)); }), "translate(540 214)");
      s += G(Rr(-6, -120, 12, 120, 2, ink) + P("M-18 0L-8 -40H8L18 0Z", ink) + P("M-7 -120L0 -142L7 -120Z", ink), "translate(170 214)");
    } else {
      s += many(9, function (i) { var x = 40 + i * 86 + r() * 20, h = 40 + r() * 90, w = 26 + r() * 22; return Rr(x, 206 - h, w, h, 1, i % 2 ? ink : ink2) + many(5, function () { return Rr(x + 4 + r() * (w - 10), 210 - h + r() * (h - 10), 3, 4, 0, "#f2c96b", op(.3 + r() * .4)); }); });
      s += G(Rr(-50, -40, 100, 40, 0, "#1a2154") + P("M-34 -40A34 34 0 0 1 34 -40Z", "#1a2154") + many(4, function (i) { return Rr(-40 + i * 24, -32, 10, 24, 5, "#f2c96b", op(.3)); }), "translate(400 206)");
      s += Rr(0, 206, 800, 24, 0, "#0b1a40") + many(14, function (i) { return Rr(r() * 760, 210 + r() * 14, 20 + r() * 40, 1.6, .8, "#ffe6a6", op(.25 + r() * .3)); });
    }
    return s;
  }
  function table(it, city) {
    ensureDefs();
    var r = rng(hash(it.n + city)), f = Math.max(.06, Math.min(1, it.ms / 10)), v = it.v || [];
    var s = '<svg class="da-table" viewBox="0 0 800 330" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustration: a moonlit table at ' + String(it.n).replace(/"/g, "") + ' with its must-order dishes">';
    s += Rr(0, 0, 800, 330, 0, "url(#daSky)") + many(70, function () { return C(r() * 800, r() * 170, r() < .1 ? 1.6 : .8, "#fff", op(.3 + r() * .6)); });
    s += C(270, 84, 96, "url(#daGlow)", op(.5)) + G(C(0, 0, 44, "#1b2150") + P(phase(f, 44), "url(#daMoon)") + C(-12, -10, 6, "#c9bd9c", op(.4)) + C(10, 14, 8, "#c9bd9c", op(.35)) + C(16, -16, 4, "#c9bd9c", op(.4)), "translate(270 84)");
    s += skyline(city, v, r);
    if (v.indexOf("rooftop") > -1 || v.indexOf("date") > -1 || v.indexOf("late") > -1) {
      s += L("M0 40Q200 110 400 52T800 40", "#3a3456", 1.6);
      for (var i = 0; i <= 20; i++) { var t = i / 20, x = t * 800, y = t < .5 ? 40 + 70 * Math.sin(t * 2 * Math.PI) * .9 : 52 + 50 * Math.sin((t - .5) * 2 * Math.PI) * .9 - (t - .5) * 24; s += C(x, y + 6, 9, "url(#daGlow)", op(.7)) + C(x, y + 6, 3.2, "#fff2c4"); }
    }
    s += P("M-20 330L60 236H740L820 330Z", "url(#daTable)") + L("M60 236H740", "#f2c96b", 1.4, op(.35));
    s += G(Rr(-7, -46, 14, 46, 3, "#f6efe0") + P("M0 -64C6 -56 6 -50 0 -46C-6 -50 -6 -56 0 -64Z", "#ffd27a") + C(0, -54, 26, "url(#daGlow)", op(.8)), "translate(700 278)");
    var dishes = (it.m || []).slice(0, 3), slots = [[262, 284, .84], [424, 298, .94], [586, 284, .84]];
    var SIDE = { burger: 1, fries: 1, cup: 1, glass: 1, icecream: 1, cake: 1, wrap: 1, tea: 1, buffet: 1 };
    dishes.forEach(function (d, i) {
      var k = kind(d, it.k), sl = slots[i], sc = sl[2], inner = dish(d, it.k, { inner: 1, lite: false });
      s += SIDE[k] ? G(inner, "translate(" + n1(sl[0] - 100 * sc) + " " + n1(sl[1] - 170 * sc) + ") scale(" + sc + ")") : E(sl[0] + 4, sl[1] + 10, 88 * sc, 30 * sc, "#000", 0, op(.4)) + G(inner, "translate(" + n1(sl[0] - 100 * sc) + " " + n1(sl[1] - 100 * sc * .46) + ") scale(" + sc + " " + n1(sc * .46) + ")");
    });
    return s + "</svg>";
  }

  window.MLArt = { kind: kind, dish: dish, line: line, table: table, names: NAMES };
})();
