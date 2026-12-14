/* ============================================================
   MARLA · KANAL · SQUARE FEET
   ------------------------------------------------------------
   A marla is not one size. Societies mostly count 225 sq ft,
   revenue records count 272.25 (30.25 sq yd), and some plots
   are sold at 250. The page never picks one for the visitor:
   they choose, and every number on the page follows. The
   choice, size and unit are kept in the URL so a result can be
   shared exactly as it was seen.
   ============================================================ */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }
  var V = $("mcV"), U = $("mcU"), W = $("mcW"), D = $("mcD");
  if (!V || !U) return;

  var M = 225;                       // sq ft per marla
  var SQFT = { sqft: 1, sqyd: 9, sqm: 10.7639104, acre: 43560 };
  var NAMES = { marla: "marla", kanal: "kanal", sqft: "sq ft", sqyd: "sq yd", sqm: "sq m", acre: "acre" };
  var DEF = {
    "225": "Used by most housing societies, including DHA and Bahria Town. 1 kanal = 4,500 sq ft.",
    "250": "Seen on some plots, for example a 25 × 50 ft plot sold as 5 marla. 1 kanal = 5,000 sq ft.",
    "272.25": "The traditional revenue marla: 30.25 sq yd. 1 kanal = 5,445 sq ft and 1 acre = 8 kanal."
  };

  function per(unit) {
    if (unit === "marla") return M;
    if (unit === "kanal") return M * 20;
    return SQFT[unit];
  }

  function fmt(x) {
    if (!isFinite(x)) return "–";
    var d = x >= 1000 ? 0 : x >= 100 ? 1 : x >= 1 ? 2 : 4;
    var s = x.toLocaleString("en-US", { maximumFractionDigits: d });
    return s === "0" && x > 0 ? x.toPrecision(2) : s;
  }

  // Marla sizes keep their exact decimals: 272.25, never 272.3.
  function fm(m) { return m.toLocaleString("en-US", { maximumFractionDigits: 2 }); }

  function plural(n, u) {
    if (u === "acre") return n === 1 ? "acre" : "acres";
    return NAMES[u];
  }

  function setM(m) {
    M = m;
    var chips = document.querySelectorAll("#mcM .chip");
    for (var i = 0; i < chips.length; i++) {
      var on = parseFloat(chips[i].getAttribute("data-m")) === m;
      chips[i].classList.toggle("is-active", on);
      chips[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
    $("mcDef").textContent = DEF[String(m)] || "";
  }

  function paint() {
    var v = parseFloat(V.value), u = U.value;
    if (!(v >= 0)) v = 0;
    var sq = v * per(u);
    $("mcBig").textContent = fmt(sq) + " sq ft";
    $("mcBigSub").textContent = fmt(v) + " " + plural(v, u) + " at " + fm(M) + " sq ft per marla";

    var order = ["marla", "kanal", "sqft", "sqyd", "sqm", "acre"], html = "";
    for (var i = 0; i < order.length; i++) {
      var k = order[i];
      if (k === u) continue;
      html += "<div><span>" + NAMES[k] + "</span><b>" + fmt(sq / per(k)) + "</b></div>";
    }
    $("mcRes").innerHTML = html;

    // The same paper size under the other definitions: this is the
    // number that catches people out when comparing two plots.
    var cmp = "";
    if (u === "marla" || u === "kanal") {
      var others = [225, 250, 272.25].filter(function (m) { return m !== M; });
      var parts = others.map(function (m) {
        var s = v * (u === "kanal" ? m * 20 : m);
        return "<b>" + fmt(s) + " sq ft</b> at " + fm(m);
      });
      cmp = "The same " + fmt(v) + " " + NAMES[u] + " is " + parts.join(" and ") +
            ". Compare plots in square feet, not marla.";
    } else {
      var a = sq / 225, b = sq / 272.25;
      cmp = "That is <b>" + fmt(a) + " marla</b> at 225 sq ft, but <b>" + fmt(b) +
            " marla</b> at 272.25. Same land, different label.";
    }
    $("mcCmp").innerHTML = cmp;
    dims();
    save();
  }

  function dims() {
    if (!W || !D) return;
    var w = parseFloat(W.value), d = parseFloat(D.value);
    if (!(w > 0) || !(d > 0)) { $("mcDimOut").textContent = "Enter a width and depth in feet."; return; }
    var a = w * d;
    $("mcDimOut").innerHTML = fmt(w) + " × " + fmt(d) + " ft = <b>" + fmt(a) + " sq ft</b> = <b>" +
      fmt(a / M) + " marla</b> (" + fmt(a / (M * 20)) + " kanal) at " + fm(M) + " sq ft per marla.";
    var box = $("mcPlot"), max = 190, r = w / d, pw, ph;
    if (r >= 1) { pw = max; ph = Math.max(40, max / r); } else { ph = max; pw = Math.max(40, max * r); }
    box.style.width = pw + "px"; box.style.height = ph + "px";
    $("mcPW").textContent = fmt(w) + " ft";
    $("mcPD").textContent = fmt(d) + " ft";
    $("mcPE").textContent = fmt(a / M) + " marla";
  }

  function save() {
    try {
      var p = new URLSearchParams();
      p.set("v", V.value); p.set("u", U.value); p.set("m", String(M));
      history.replaceState(null, "", location.pathname + "?" + p.toString() + location.hash);
    } catch (e) {}
  }

  function load() {
    try {
      var q = new URLSearchParams(location.search);
      var m = parseFloat(q.get("m"));
      if (m === 225 || m === 250 || m === 272.25) setM(m); else setM(225);
      var u = q.get("u");
      if (u && NAMES[u]) U.value = u;
      var v = parseFloat(q.get("v"));
      if (v >= 0 && v < 1e9) V.value = String(v);
    } catch (e) { setM(225); }
  }

  document.getElementById("mcM").addEventListener("click", function (e) {
    var b = e.target.closest("[data-m]");
    if (!b) return;
    setM(parseFloat(b.getAttribute("data-m")));
    paint();
  });
  document.getElementById("mcQ").addEventListener("click", function (e) {
    var b = e.target.closest("[data-q]");
    if (!b) return;
    var p = b.getAttribute("data-q").split(" ");
    V.value = p[0]; U.value = p[1];
    paint();
  });
  V.addEventListener("input", paint);
  U.addEventListener("change", paint);
  if (W) W.addEventListener("input", dims);
  if (D) D.addEventListener("input", dims);

  $("mcShare").addEventListener("click", function () {
    var url = location.href;
    var text = $("mcBigSub").textContent + " = " + $("mcBig").textContent;
    if (navigator.share) {
      navigator.share({ title: "Marla calculator", text: text, url: url }).catch(function () {});
      return;
    }
    var btn = this, old = btn.innerHTML;
    var done = function () { btn.textContent = "Link copied"; setTimeout(function () { btn.innerHTML = old; }, 1800); };
    if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(done, function () {});
  });

  load();
  paint();
})();
