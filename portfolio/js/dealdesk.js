/* ============================================================
   DEAL DESK — "Is that price fair?" and "Rent or buy?"
   ------------------------------------------------------------
   The question people actually arrive with is not "what is my
   home worth" but "is this listing I found any good". This takes
   the area, the size and the asking price and lays it against the
   same per-area figures the market section and the valuation
   widget use (window.MarketData, js/market.js), so the three can
   never disagree.

   Price ranges come from the plot-size bands (5 marla, 10 marla,
   1 kanal) and are interpolated per marla between them, so a
   7 marla house is priced between the 5 and 10 marla bands rather
   than at a kanal rate. Rent is the area's indicative gross yield.

   The rent-or-buy tab compares where each path leaves you after
   the years you choose: the buyer ends with the house (minus the
   loan left and the cost of selling) plus anything they saved by
   paying less each month; the renter ends with the down payment
   invested plus whatever they saved each month. Every assumption
   is on screen and editable.

   Results render in English or Urdu themselves (data-ur-own), so
   the page-wide translator leaves them alone. A result can be
   shared as a link (?dd=…) and sent to Adeel on WhatsApp.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var root = $("dealdesk");
  if (!root) return;

  var WA = "https://wa.me/16134083945";
  var STORE = "ar_deal_v1";
  var TERM_YEARS = 20;
  var SIZES = { "5m": 5, "10m": 10, "1k": 20 };

  var state = { area: "dha2_isb", size: 10, unit: "marla", price: "", punit: "cr", tab: "fair", link: "" };
  var areas = [];
  var rentTouched = false, growTouched = false;

  var ur = function () { return document.documentElement.lang === "ur"; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- money ---------- */
  function money(n, short, en) {
    var U = en ? false : ur();
    var neg = n < 0; n = Math.abs(n);
    var v, u, uu;
    if (n >= 1e7) { v = (n / 1e7).toFixed(n >= 1e9 ? 0 : 2).replace(/\.?0+$/, ""); u = "Crore"; uu = "کروڑ"; }
    else if (n >= 1e5) { v = (n / 1e5).toFixed(1).replace(/\.0$/, ""); u = "Lakh"; uu = "لاکھ"; }
    else { v = Math.round(n).toLocaleString("en-US"); u = ""; uu = ""; }
    var num = (neg ? "−" : "") + v;
    if (U) return '<bdi class="ltr">' + num + "</bdi>" + (uu ? " " + uu : "") + (short ? "" : " روپے");
    return (short ? "" : "PKR ") + num + (u ? " " + u : "");
  }
  // The WhatsApp message to Adeel is always in English.
  function moneyText(n) { return money(n, false, true); }
  function pct(n, d) { return (ur() ? '<bdi class="ltr">' : "") + (n > 0 && d ? "+" : "") + n.toFixed(d == null ? 1 : d).replace(/\.0$/, "") + "%" + (ur() ? "</bdi>" : ""); }
  function num(n) { return ur() ? '<bdi class="ltr">' + n + "</bdi>" : String(n); }

  /* ---------- the area model ---------- */
  function band(str) {
    var m = String(str).split(/[–-]/);
    return [parseFloat(m[0]) * 1e7, parseFloat(m[1] || m[0]) * 1e7];
  }
  function model(a) {
    // Per-marla low/high at each band size, then interpolate.
    var pts = [];
    for (var k in a.bands) if (a.bands.hasOwnProperty(k) && SIZES[k]) {
      var b = band(a.bands[k]), s = SIZES[k];
      pts.push({ s: s, lo: b[0] / s, hi: b[1] / s });
    }
    pts.sort(function (x, y) { return x.s - y.s; });
    var first = a.series[0], last = a.series[a.series.length - 1];
    return {
      a: a,
      pts: pts,
      cagr: Math.pow(last / first, 1 / (a.series.length - 1)) - 1,
      yoy: last / a.series[a.series.length - 2] - 1
    };
  }
  function rangeFor(m, marlas) {
    var p = m.pts, lo, hi;
    if (!p.length) { var pm = m.a.series[m.a.series.length - 1] * 1e6; return [pm * marlas * 0.85, pm * marlas * 1.15]; }
    if (marlas <= p[0].s) { lo = p[0].lo; hi = p[0].hi; }
    else if (marlas >= p[p.length - 1].s) { lo = p[p.length - 1].lo; hi = p[p.length - 1].hi; }
    else {
      for (var i = 0; i < p.length - 1; i++) {
        if (marlas >= p[i].s && marlas <= p[i + 1].s) {
          var t = (marlas - p[i].s) / (p[i + 1].s - p[i].s);
          lo = p[i].lo + t * (p[i + 1].lo - p[i].lo);
          hi = p[i].hi + t * (p[i + 1].hi - p[i].hi);
          break;
        }
      }
    }
    return [lo * marlas, hi * marlas];
  }
  function current() {
    for (var i = 0; i < areas.length; i++) if (areas[i].a.id === state.area) return areas[i];
    return areas[0];
  }
  function marlas() {
    var s = parseFloat(state.size) || 0;
    return state.unit === "kanal" ? s * 20 : s;
  }
  function askPKR() {
    var p = parseFloat(state.price);
    if (!(p > 0)) return 0;
    return state.punit === "lakh" ? p * 1e5 : p * 1e7;
  }
  function sizeText() {
    var s = parseFloat(state.size) || 0;
    if (ur()) return num(s) + " " + (state.unit === "kanal" ? "کنال" : "مرلہ");
    return s + " " + (state.unit === "kanal" ? (s === 1 ? "kanal" : "kanal") : "marla");
  }

  /* ---------- FAIR PRICE ---------- */
  var VERDICTS = {
    wayLow: { cls: "is-red", en: "Well below typical: be careful", ur: "عام قیمت سے بہت کم: محتاط رہیں",
      enT: "A price this far under the area usually has a reason: a title or file problem, an unfinished structure, a disputed plot, or a listing meant only to make your phone ring. Check the papers before you pay any token money.",
      urT: "علاقے سے اتنی کم قیمت کے پیچھے عموماً کوئی وجہ ہوتی ہے: کاغذات یا فائل کا مسئلہ، نامکمل ڈھانچہ، متنازع پلاٹ، یا صرف فون بجوانے کے لیے لگایا گیا اشتہار۔ کوئی بیعانہ دینے سے پہلے کاغذات ضرور چیک کریں۔" },
    low: { cls: "is-green", en: "Below typical: worth a closer look", ur: "عام قیمت سے کم: غور سے دیکھنے کے قابل",
      enT: "This could be a genuine seller in a hurry. Before you get excited, check the title, the NOC and why it is priced under the area.",
      urT: "ہو سکتا ہے بیچنے والا واقعی جلدی میں ہو۔ خوش ہونے سے پہلے ملکیت، NOC اور کم قیمت کی وجہ ضرور معلوم کریں۔" },
    fair: { cls: "is-gold", en: "In line with the area", ur: "علاقے کی عام قیمت کے مطابق",
      enT: "Priced inside the normal range for this size here. How much room there is to negotiate depends on condition, road width, and how long it has been on the market.",
      urT: "یہاں اس سائز کی عام حد کے اندر ہے۔ مول تول کی گنجائش گھر کی حالت، سڑک کی چوڑائی اور اس بات پر ہے کہ یہ کب سے مارکیٹ میں ہے۔" },
    high: { cls: "is-amber", en: "Above typical: ask what justifies it", ur: "عام قیمت سے زیادہ: وجہ پوچھیں",
      enT: "A premium can be fair for a corner or park-facing plot, a brand-new build or an extra floor. If none of those apply, there is room to bring the price down.",
      urT: "کارنر یا پارک فیسنگ پلاٹ، بالکل نئی تعمیر یا اضافی منزل ہو تو زیادہ قیمت جائز ہو سکتی ہے۔ ورنہ قیمت کم کروانے کی گنجائش موجود ہے۔" },
    wayHigh: { cls: "is-red", en: "Well above typical", ur: "عام قیمت سے بہت زیادہ",
      enT: "Unless it is truly exceptional, this is priced to be bargained down, or to sit unsold. Homes here typically take about {d} days to sell.",
      urT: "جب تک یہ واقعی غیر معمولی نہ ہو، یہ قیمت یا تو کم کروانے کے لیے ہے یا گھر یونہی پڑا رہے گا۔ یہاں گھر بکنے میں عموماً تقریباً {d} دن لگتے ہیں۔" }
  };

  function verdictFor(ask, r) {
    if (ask < r[0] * 0.85) return "wayLow";
    if (ask < r[0]) return "low";
    if (ask <= r[1]) return "fair";
    if (ask <= r[1] * 1.15) return "high";
    return "wayHigh";
  }

  function renderFair() {
    var m = current(), mar = marlas(), out = $("ddFairOut");
    if (!m || !(mar > 0)) { out.innerHTML = '<p class="deal__empty">' + (ur() ? "سائز درج کریں۔" : "Enter a size.") + "</p>"; return null; }
    var r = rangeFor(m, mar), mid = (r[0] + r[1]) / 2, ask = askPKR();
    var rent = m.a.yield / 100 * mid / 12;
    var rentLo = Math.round(rent * 0.85 / 5000) * 5000, rentHi = Math.round(rent * 1.15 / 5000) * 5000;
    var name = m.a.name + ", " + m.a.city;
    var v = ask ? verdictFor(ask, r) : null, V = v ? VERDICTS[v] : null;

    // Gauge: 0.6×low … 1.35×high, band shaded, marker at the asking price.
    var gLo = r[0] * 0.6, gHi = r[1] * 1.35, pos = function (x) { return Math.max(0, Math.min(100, (x - gLo) / (gHi - gLo) * 100)); };
    var gauge = '<div class="deal__gauge" aria-hidden="true">' +
      '<span class="deal__gband" style="left:' + pos(r[0]).toFixed(1) + "%;width:" + (pos(r[1]) - pos(r[0])).toFixed(1) + '%"></span>' +
      (ask ? '<span class="deal__gmark ' + V.cls + '" style="left:' + pos(ask).toFixed(1) + '%"><i></i></span>' : "") +
      '<span class="deal__gl">' + money(r[0], true) + '</span><span class="deal__gh">' + money(r[1], true) + "</span></div>";

    var h = "";
    if (V) {
      var diff = ask / mid - 1;
      h += '<div class="deal__verdict ' + V.cls + '"><strong>' + (ur() ? V.ur : V.en) + "</strong>" +
        "<span>" + (ur()
          ? "مانگی گئی قیمت " + money(ask) + " ہے، جو اس سائز کی اوسط سے " + pct(Math.abs(diff) * 100, 0) + (diff >= 0 ? " زیادہ" : " کم") + " ہے۔"
          : "Asking " + money(ask) + ", which is " + pct(Math.abs(diff) * 100, 0).replace("+", "") + (diff >= 0 ? " above" : " below") + " the middle of the range for this size.") +
        "</span></div>";
    } else {
      h += '<div class="deal__verdict is-gold"><strong>' + (ur() ? "یہاں " + sizeText() + " کے گھر کی عام قیمت" : "A typical " + sizeText() + " house here") + "</strong>" +
        "<span>" + money(r[0]) + " – " + money(r[1]) + "</span></div>";
    }
    h += gauge;
    h += '<dl class="deal__stats">' +
      "<div><dt>" + (ur() ? "عام حد" : "Typical range") + "</dt><dd>" + money(r[0], true) + " – " + money(r[1]) + "</dd></div>" +
      "<div><dt>" + (ur() ? "فی مرلہ" : "Per marla") + "</dt><dd>" + money(mid / mar) + (ask ? '<small>' + (ur() ? "مانگی گئی: " : "asked: ") + money(ask / mar) + "</small>" : "") + "</dd></div>" +
      "<div><dt>" + (ur() ? "متوقع کرایہ / ماہ" : "Likely rent / month") + "</dt><dd>" + money(rentLo, true) + " – " + money(rentHi) + "<small>" + (ur() ? "مجموعی منافع تقریباً " : "gross yield about ") + pct(m.a.yield) + "</small></dd></div>" +
      "<div><dt>" + (ur() ? "بکنے میں وقت" : "Time to sell") + "</dt><dd>" + (ur() ? "تقریباً " + num(m.a.days) + " دن" : "about " + m.a.days + " days") + "</dd></div>" +
      "<div><dt>" + (ur() ? "پچھلے 12 ماہ" : "Last 12 months") + "</dt><dd>" + pct(m.yoy * 100, 1) + "</dd></div>" +
      "<div><dt>" + (ur() ? "5 سالہ اوسط سالانہ" : "5-year average / yr") + "</dt><dd>" + pct(m.cagr * 100, 1) + "</dd></div>" +
      "</dl>";
    if (V) h += '<p class="deal__note">' + (ur() ? V.urT : V.enT).replace("{d}", num(m.a.days)) + "</p>";
    var guide = "area-" + (m.a.name + " " + m.a.city).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + ".html";
    h += '<p class="deal__src">' + (ur() ? esc(name) + " میں " + sizeText() + " کے بنے ہوئے گھر کے لیے۔" : "For a built " + sizeText() + " house in " + esc(name) + ".") +
      ' <a class="deal__guide" href="' + guide + '">' + (ur() ? esc(m.a.name) + " کی مکمل قیمتیں ←" : "Full " + esc(m.a.name) + " price guide →") + "</a></p>";
    out.innerHTML = h;

    return {
      en: "Area: " + name + "\nSize: " + (parseFloat(state.size) || 0) + " " + state.unit +
        (ask ? "\nAsking: " + moneyText(ask) + "\nThe site says: " + V.en + " (typical " + moneyText(r[0]) + " to " + moneyText(r[1]) + ")"
             : "\nTypical for this size: " + moneyText(r[0]) + " to " + moneyText(r[1]))
    };
  }

  /* ---------- RENT OR BUY ---------- */
  function simulate(o) {
    var P = o.price, D = P * o.down, L = P - D, r = o.rate / 12, n = TERM_YEARS * 12;
    var M = L <= 0 ? 0 : (r > 0 ? L * r / (1 - Math.pow(1 + r, -n)) : L / n);
    var buyCost = P * o.costs / 2, e = Math.pow(1 + o.earn, 1 / 12) - 1;
    var bal = L, renterPot = D + buyCost, buyerPot = 0, rows = [], breakEven = 0;
    for (var mo = 1; mo <= o.years * 12; mo++) {
      var rentNow = o.rent * Math.pow(1 + o.grow, Math.floor((mo - 1) / 12));
      var pay = mo <= n ? M : 0;
      if (mo <= n && bal > 0) { var intr = bal * r; bal = Math.max(0, bal - (pay - intr)); }
      renterPot *= 1 + e; buyerPot *= 1 + e;
      var diff = pay - rentNow;
      if (diff > 0) renterPot += diff; else buyerPot -= diff;
      if (mo % 12 === 0) {
        var y = mo / 12, val = P * Math.pow(1 + o.grow, y);
        var buyW = val - bal - val * o.costs / 2 + buyerPot;
        rows.push({ y: y, buy: buyW, rent: renterPot });
        if (!breakEven && buyW >= renterPot) breakEven = y;
      }
    }
    return { M: M, rows: rows, breakEven: breakEven, last: rows[rows.length - 1] };
  }

  function chart(rows) {
    if (rows.length < 2) return "";
    var W = 560, H = 190, pad = 8, max = -Infinity, min = Infinity;
    rows.forEach(function (r) { max = Math.max(max, r.buy, r.rent); min = Math.min(min, r.buy, r.rent); });
    // Zoom to the data so the gap between the two paths is visible.
    var span = max - min || Math.abs(max) || 1;
    min -= span * 0.08; max += span * 0.08;
    var X = function (i) { return pad + i / (rows.length - 1) * (W - pad * 2); };
    var Y = function (v) { return H - pad - (v - min) / (max - min || 1) * (H - pad * 2); };
    var line = function (k) { return rows.map(function (r, i) { return (i ? "L" : "M") + X(i).toFixed(1) + " " + Y(r[k]).toFixed(1); }).join(" "); };
    var zero = min < 0 && max > 0 ? '<line x1="0" x2="' + W + '" y1="' + Y(0).toFixed(1) + '" y2="' + Y(0).toFixed(1) + '" class="deal__zero"/>' : "";
    return '<figure class="deal__chart"><svg viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" role="img" aria-label="' +
      (ur() ? "سال بہ سال دولت: خریدنا بمقابلہ کرایہ" : "Wealth year by year: buying versus renting") + '">' + zero +
      '<path d="' + line("rent") + '" class="deal__lrent"/><path d="' + line("buy") + '" class="deal__lbuy"/></svg>' +
      '<figcaption><span class="deal__kbuy">' + (ur() ? "خریدیں" : "Buy") + '</span><span class="deal__krent">' + (ur() ? "کرایہ + بچت کی سرمایہ کاری" : "Rent and invest the difference") + "</span>" +
      '<span class="deal__kx">' + (ur() ? "سال " + num(1) + " – " + num(rows.length) : "Year 1 – " + rows.length) + "</span></figcaption></figure>";
  }

  function renderRent() {
    var m = current(), mar = marlas(), out = $("ddRentOut");
    if (!m || !(mar > 0)) { out.innerHTML = ""; return null; }
    var r = rangeFor(m, mar), price = askPKR() || (r[0] + r[1]) / 2;
    var rentDefault = Math.round(m.a.yield / 100 * price / 12 / 5000) * 5000;
    if (!rentTouched) $("ddRentPm").value = rentDefault;
    if (!growTouched) $("ddGrow").value = (m.cagr * 100).toFixed(1);
    var o = {
      price: price,
      years: +$("ddYears").value,
      down: +$("ddDown").value / 100,
      rate: (parseFloat($("ddRate").value) || 0) / 100,
      grow: (parseFloat($("ddGrow").value) || 0) / 100,
      rent: parseFloat($("ddRentPm").value) || 0,
      earn: (parseFloat($("ddEarn").value) || 0) / 100,
      costs: (parseFloat($("ddCosts").value) || 0) / 100
    };
    $("ddYearsOut").textContent = o.years;
    $("ddDownOut").textContent = Math.round(o.down * 100) + "%";
    var s = simulate(o), L = s.last, gap = L.buy - L.rent, buyWins = gap >= 0;
    var h = '<div class="deal__verdict ' + (buyWins ? "is-gold" : "is-green") + '"><strong>' +
      (ur() ? (buyWins ? "خریدنا بہتر ہے" : "کرایہ بہتر ہے") : (buyWins ? "Buying comes out ahead" : "Renting comes out ahead")) + "</strong><span>" +
      (ur() ? num(o.years) + " سال بعد تقریباً " + money(Math.abs(gap)) + " کا فرق۔" : "by about " + money(Math.abs(gap)) + " after " + o.years + " year" + (o.years === 1 ? "" : "s") + ".") +
      (s.breakEven && s.breakEven > 1 ? (ur() ? " خریدنا سال " + num(s.breakEven) + " میں آگے نکلتا ہے۔" : " Buying pulls ahead in year " + s.breakEven + ".") : "") +
      "</span></div>";
    h += chart(s.rows);
    h += '<dl class="deal__stats">' +
      "<div><dt>" + (ur() ? "گھر کی قیمت" : "Home price") + "</dt><dd>" + money(price) + "</dd></div>" +
      "<div><dt>" + (ur() ? "ماہانہ قسط" : "Monthly instalment") + "</dt><dd>" + (s.M ? money(s.M) : (ur() ? "کوئی نہیں" : "None")) + "<small>" + (ur() ? num(TERM_YEARS) + " سالہ فنانس" : TERM_YEARS + "-year finance") + "</small></dd></div>" +
      "<div><dt>" + (ur() ? "ابھی کا کرایہ" : "Rent today") + "</dt><dd>" + money(o.rent) + "<small>" + (ur() ? "قیمت کے ساتھ بڑھتا ہے" : "rises with prices") + "</small></dd></div>" +
      "<div><dt>" + (ur() ? "خریدار کے پاس" : "Buyer ends with") + "</dt><dd>" + money(L.buy) + "</dd></div>" +
      "<div><dt>" + (ur() ? "کرایہ دار کے پاس" : "Renter ends with") + "</dt><dd>" + money(L.rent) + "</dd></div>" +
      "</dl>";
    h += '<p class="deal__note">' + (ur()
      ? "خریدار کے پاس: گھر کی قیمت، باقی قرض اور بیچنے کے خرچ کے بعد، اور ہر ماہ کی بچت۔ کرایہ دار کے پاس: ڈاؤن پیمنٹ اور خریداری کے خرچ کی رقم سرمایہ کاری میں، اور ہر ماہ کی بچت۔ مرمت اور دیکھ بھال شامل نہیں۔"
      : "The buyer ends with the house, less the loan still owed and the cost of selling, plus anything saved each month. The renter ends with the down payment and buying costs invested instead, plus anything saved each month. Upkeep and repairs are not included.") + "</p>";
    out.innerHTML = h;
    return {
      en: "\nRent or buy over " + o.years + " years: " + (buyWins ? "buying" : "renting") + " ahead by about " + moneyText(Math.abs(gap)) +
        " (price " + moneyText(price) + ", rent " + moneyText(o.rent) + "/month, " + Math.round(o.down * 100) + "% down, " + (o.rate * 100) + "% finance)"
    };
  }

  /* ---------- glue ---------- */
  function render() {
    var fair = renderFair();
    var rent = state.tab === "rent" ? renderRent() : null;
    var msg = "Hello Adeel — can you check this deal for me?\n" + (fair ? fair.en : "") + (rent ? rent.en : "") +
      (state.link ? "\nListing: " + state.link : "");
    var wa = $("ddWa");
    wa.href = WA + "?text=" + encodeURIComponent(msg);
    wa.__msg = msg;
    try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {}
  }

  function setSeg(id, val) {
    var bs = $(id).querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute("data-u") === val;
      bs[i].classList.toggle("is-on", on);
      bs[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }
  function setTab(t) {
    state.tab = t === "rent" ? "rent" : "fair";
    var tabs = root.querySelectorAll(".deal__tab");
    for (var i = 0; i < tabs.length; i++) {
      var on = tabs[i].getAttribute("data-tab") === state.tab;
      tabs[i].classList.toggle("is-active", on);
      tabs[i].setAttribute("aria-selected", on ? "true" : "false");
      tabs[i].tabIndex = on ? 0 : -1;
    }
    $("ddFair").hidden = state.tab !== "fair";
    $("ddRent").hidden = state.tab !== "rent";
  }
  function syncInputs() {
    $("ddArea").value = state.area;
    $("ddSize").value = state.size;
    $("ddPrice").value = state.price;
    $("ddLink").value = state.link || "";
    setSeg("ddUnit", state.unit);
    setSeg("ddPUnit", state.punit);
    setTab(state.tab);
  }

  function shareURL() {
    var u = new URL(location.href);
    u.hash = "";
    u.search = "";
    u.searchParams.set("dd", [state.area, state.size, state.unit === "kanal" ? "k" : "m", state.price || "", state.punit, state.tab].join("~"));
    return u.toString() + "#dealdesk";
  }
  function readURL() {
    try {
      var p = new URLSearchParams(location.search).get("dd");
      if (!p) return false;
      var a = p.split("~");
      if (a[0]) state.area = a[0];
      if (parseFloat(a[1]) > 0) state.size = parseFloat(a[1]);
      state.unit = a[2] === "k" ? "kanal" : "marla";
      state.price = parseFloat(a[3]) > 0 ? a[3] : "";
      state.punit = a[4] === "lakh" ? "lakh" : "cr";
      state.tab = a[5] === "rent" ? "rent" : "fair";
      return true;
    } catch (e) { return false; }
  }

  function init(md) {
    areas = md.areas.map(model);
    var sel = $("ddArea"), groups = {};
    areas.forEach(function (m) {
      var c = m.a.city;
      if (!groups[c]) { groups[c] = document.createElement("optgroup"); groups[c].label = c; sel.appendChild(groups[c]); }
      var o = document.createElement("option");
      o.value = m.a.id; o.textContent = m.a.name;
      groups[c].appendChild(o);
    });

    try { var saved = JSON.parse(localStorage.getItem(STORE) || "null"); if (saved && saved.area) for (var k in state) if (saved.hasOwnProperty(k)) state[k] = saved[k]; } catch (e) {}
    var fromLink = readURL();
    if (!areas.some(function (m) { return m.a.id === state.area; })) state.area = areas[0].a.id;
    syncInputs();
    render();

    sel.addEventListener("change", function () { state.area = sel.value; rentTouched = false; growTouched = false; render(); });
    $("ddSize").addEventListener("input", function () { state.size = this.value; rentTouched = false; render(); });
    $("ddPrice").addEventListener("input", function () { state.price = this.value; rentTouched = false; render(); });
    $("ddLink").addEventListener("input", function () { state.link = this.value.trim().slice(0, 300); render(); });
    $("ddUnit").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var next = b.getAttribute("data-u"); if (next === state.unit) return;
      // Keep the same plot: 10 marla becomes 0.5 kanal and back.
      var s = parseFloat(state.size) || 0;
      state.size = next === "kanal" ? +(s / 20).toFixed(2) : +(s * 20).toFixed(1);
      state.unit = next; $("ddSize").value = state.size; setSeg("ddUnit", next); rentTouched = false; render();
    });
    $("ddPUnit").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var next = b.getAttribute("data-u"); if (next === state.punit) return;
      var p = parseFloat(state.price);
      if (p > 0) state.price = String(next === "lakh" ? +(p * 100).toFixed(0) : +(p / 100).toFixed(2));
      state.punit = next; $("ddPrice").value = state.price; setSeg("ddPUnit", next); rentTouched = false; render();
    });
    root.querySelector(".deal__tabs").addEventListener("click", function (e) {
      var b = e.target.closest(".deal__tab"); if (!b) return;
      setTab(b.getAttribute("data-tab")); render();
    });
    root.querySelector(".deal__tabs").addEventListener("keydown", function (e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      setTab(state.tab === "fair" ? "rent" : "fair"); render();
      root.querySelector(".deal__tab.is-active").focus();
    });
    ["ddYears", "ddDown", "ddRate", "ddEarn", "ddCosts"].forEach(function (id) { $(id).addEventListener("input", render); });
    $("ddRentPm").addEventListener("input", function () { rentTouched = true; render(); });
    $("ddGrow").addEventListener("input", function () { growTouched = true; render(); });

    $("ddWa").addEventListener("click", function (e) {
      if (window.LeadRelay && this.__msg) { e.preventDefault(); window.LeadRelay.send(this.__msg); }
    });
    var share = $("ddShare");
    share.addEventListener("click", function () {
      var url = shareURL(), done = function () {
        share.textContent = ur() ? "لنک کاپی ہو گیا ✓" : "Link copied ✓";
        setTimeout(label, 2200);
      };
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        navigator.share({ title: document.title, url: url }).catch(function () {});
        return;
      }
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { window.prompt("Copy this link", url); });
      else window.prompt("Copy this link", url);
    });
    function label() { share.textContent = ur() ? "🔗 اس نتیجے کا لنک بھیجیں" : "🔗 Share this result"; }
    label();

    // Re-render in the other language when the page switches.
    new MutationObserver(function () { label(); render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    if (fromLink) {
      setTimeout(function () { root.scrollIntoView({ behavior: "smooth", block: "start" }); }, 700);
    }
  }

  (function wait(n) {
    if (window.MarketData) return init(window.MarketData);
    if (n > 200) return;
    setTimeout(function () { wait(n + 1); }, 60);
  })(0);
})();
