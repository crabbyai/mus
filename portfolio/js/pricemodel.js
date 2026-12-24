/* ============================================================
   PRICE MODEL — typical price range for an area and plot size
   ------------------------------------------------------------
   One small helper shared by the seller form on the realtor page
   and the Deal Room. It reads the area list js/market.js publishes
   (window.MarketData) and interpolates the 5 marla / 10 marla /
   1 kanal bands per marla, exactly as the Deal Desk does, so every
   tool on the site quotes the same range for the same house.
   ============================================================ */
(function () {
  "use strict";
  var SIZES = { "5m": 5, "10m": 10, "1k": 20 };

  function band(str) {
    var m = String(str).split(/[–-]/);
    return [parseFloat(m[0]) * 1e7, parseFloat(m[1] || m[0]) * 1e7];
  }
  function points(a) {
    var pts = [];
    for (var k in a.bands) if (a.bands.hasOwnProperty(k) && SIZES[k]) {
      var b = band(a.bands[k]), s = SIZES[k];
      pts.push({ s: s, lo: b[0] / s, hi: b[1] / s });
    }
    return pts.sort(function (x, y) { return x.s - y.s; });
  }
  function rangeFor(a, marlas) {
    var p = points(a), lo, hi;
    if (!p.length) { var pm = a.series[a.series.length - 1] * 1e6; return [pm * marlas * 0.85, pm * marlas * 1.15]; }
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
  /* Find a tracked area from free text: "dha 2", "DHA Phase 2 Islamabad", "f-7". */
  function find(text) {
    var md = window.MarketData;
    if (!md || !text) return null;
    var norm = function (s) { return String(s).toLowerCase().replace(/phase/g, "").replace(/[^a-z0-9]+/g, ""); };
    var q = norm(text);
    if (!q) return null;
    var best = null;
    md.areas.forEach(function (a) {
      var n = norm(a.name), nc = norm(a.name + a.city);
      if (q === n || q === nc || q.indexOf(nc) === 0 || (q.indexOf(n) === 0 && n.length >= 3)) {
        if (!best || n.length > norm(best.name).length) best = a;
      }
    });
    return best;
  }
  function money(n) {
    if (n >= 1e7) return "PKR " + (n / 1e7).toFixed(2).replace(/\.?0+$/, "") + " Crore";
    if (n >= 1e5) return "PKR " + (n / 1e5).toFixed(1).replace(/\.0$/, "") + " Lakh";
    return "PKR " + Math.round(n).toLocaleString("en-US");
  }
  function verdict(ask, r) {
    if (ask < r[0] * 0.85) return "well below typical";
    if (ask < r[0]) return "below typical";
    if (ask <= r[1]) return "in line with the area";
    if (ask <= r[1] * 1.15) return "above typical";
    return "well above typical";
  }
  window.PriceModel = { rangeFor: rangeFor, find: find, money: money, verdict: verdict };
})();
