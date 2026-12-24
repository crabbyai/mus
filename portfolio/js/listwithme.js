/* ============================================================
   LIST YOUR PROPERTY — the seller intake on the realtor page
   ------------------------------------------------------------
   Owners describe their house, plot or flat with taps rather than
   typing, and the form hands Adeel a complete listing brief on
   WhatsApp (through LeadRelay, so the enquiry is also kept if the
   inbox is connected). Where the area is one the site tracks, the
   owner sees the typical range for that size before sending, from
   the same figures as the market section (js/pricemodel.js).
   ============================================================ */
(function () {
  "use strict";
  var form = document.getElementById("lstForm");
  if (!form) return;
  var WA = "https://wa.me/16134083945";
  var est = document.getElementById("lstEst");
  var err = document.getElementById("lstErr");
  var ur = function () { return document.documentElement.lang === "ur"; };

  /* ---------- taps ---------- */
  form.addEventListener("click", function (e) {
    var b = e.target.closest(".lst__seg button, .lst__chips button");
    if (!b) return;
    var group = b.parentNode;
    if (group.classList.contains("lst__chips")) {
      var on = b.getAttribute("aria-pressed") !== "true";
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("is-on", on);
    } else {
      var bs = group.querySelectorAll("button");
      for (var i = 0; i < bs.length; i++) {
        var me = bs[i] === b;
        bs[i].classList.toggle("is-on", me);
        bs[i].setAttribute("aria-pressed", me ? "true" : "false");
      }
      if (group.getAttribute("data-name") === "type") syncType();
    }
    update();
  });

  function pick(name) {
    var g = form.querySelector('[data-name="' + name + '"]');
    if (!g) return "";
    if (g.classList.contains("lst__chips")) {
      return Array.prototype.map.call(g.querySelectorAll('button[aria-pressed="true"]'), function (b) { return b.getAttribute("data-v"); });
    }
    var on = g.querySelector("button.is-on");
    return on ? on.getAttribute("data-v") : "";
  }
  function val(name) { var el = form.elements[name]; return el ? String(el.value || "").trim() : ""; }

  function syncType() {
    var t = pick("type");
    form.querySelector(".lst__house").hidden = t === "Plot" || t === "Commercial";
  }

  /* ---------- the instant range ---------- */
  function marlas() {
    var s = parseFloat(val("size"));
    if (!(s > 0)) return 0;
    return pick("unit") === "kanal" ? s * 20 : s;
  }
  function update() {
    est.innerHTML = "";
    var PM = window.PriceModel;
    if (!PM || !window.MarketData) return;
    var a = PM.find(val("area")), m = marlas(), t = pick("type");
    if (!a || !m || t !== "House") return;
    var r = PM.rangeFor(a, m);
    var p = parseFloat(val("price")), ask = p > 0 ? p * (pick("punit") === "Lakh" ? 1e5 : 1e7) : 0;
    var rent = a.yield / 100 * (r[0] + r[1]) / 2 / 12;
    var b = function (s) { return ur() ? '<bdi class="ltr">' + s + "</bdi>" : s; };
    // Urdu amounts: 4.5 کروڑ روپے
    var um = function (n) { return n >= 1e7 ? b(+(n / 1e7).toFixed(2)) + " کروڑ" : n >= 1e5 ? b(+(n / 1e5).toFixed(1)) + " لاکھ" : b(Math.round(n).toLocaleString("en-US")); };
    if (pick("purpose") === "Rent out") {
      var lo = Math.round(rent * 0.85 / 5000) * 5000, hi = Math.round(rent * 1.15 / 5000) * 5000;
      est.innerHTML = ur()
        ? "<strong>اندازاً کرایہ:</strong> " + um(lo) + " – " + um(hi) + " روپے ماہانہ، " + esc(a.name) + " میں اس سائز کے گھر کے لیے۔ درست اندازہ میں گھر دیکھ کر بتاؤں گا۔"
        : "<strong>Likely rent:</strong> " + PM.money(lo) + " – " + PM.money(hi) + " a month for a house this size in " + esc(a.name) + ". I'll firm that up once I've seen it.";
      return;
    }
    est.innerHTML = ur()
      ? "<strong>" + esc(a.name) + " میں اس سائز کے گھر کی عام قیمت:</strong> " + um(r[0]) + " – " + um(r[1]) + " روپے۔" +
        (ask ? " آپ کی قیمت " + um(ask) + " روپے ہے۔" : "") + " درست قیمت میں گھر دیکھ کر بتاؤں گا۔"
      : "<strong>Houses this size in " + esc(a.name) + " typically sell for " + PM.money(r[0]) + " – " + PM.money(r[1]) + ".</strong>" +
        (ask ? " Your figure of " + PM.money(ask) + " is " + PM.verdict(ask, r) + "." : "") + " I'll give you an exact figure once I've seen it.";
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  ["area", "size", "price"].forEach(function (n) { form.elements[n].addEventListener("input", update); });
  new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* ---------- area suggestions ---------- */
  (function fill(n) {
    if (!window.MarketData) { if (n < 150) setTimeout(function () { fill(n + 1); }, 80); return; }
    var dl = document.getElementById("lstAreas");
    dl.innerHTML = window.MarketData.areas.map(function (a) { return '<option value="' + esc(a.name + ", " + a.city) + '"></option>'; }).join("");
  })(0);

  /* ---------- send ---------- */
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (val("website")) return; // bots fill the hidden field
    if (!val("area")) {
      err.hidden = false;
      form.elements.area.focus();
      return;
    }
    err.hidden = true;
    var t = pick("type"), feats = pick("features");
    var size = val("size") ? val("size") + " " + pick("unit") : "";
    var details = [
      "Area: " + val("area"),
      size ? "Size: " + size : "",
      t === "House" || t === "Flat" ? (val("beds") ? "Bedrooms: " + val("beds") : "") : "",
      t === "House" || t === "Flat" ? "Condition: " + pick("condition") : "",
      feats.length ? "Features: " + feats.join(", ") : "",
      val("price") ? "Price in mind: " + val("price") + " " + pick("punit") : "",
      "When: " + pick("when"),
      val("notes") ? "Notes: " + val("notes") : "",
      val("name") ? "Name: " + val("name") : ""
    ].filter(Boolean);
    var msg = "NEW PROPERTY TO " + (pick("purpose") === "Rent out" ? "RENT OUT" : "SELL") + "\n" +
      "Hello Adeel, I'd like to " + pick("purpose").toLowerCase() + " my " + t.toLowerCase() + ".\n\n" +
      details.join("\n") + "\n\nI'll send photos in this chat.";
    if (window.LeadRelay) window.LeadRelay.send(msg);
    else window.open(WA + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  syncType();
})();
