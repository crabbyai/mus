/* ============================================================
   PRO — tiny helpers shared by /cv/, /jobs/kit/ and the
   German Shepherd calculator: copy, toast, QR, analytics, WhatsApp.
   ============================================================ */
(function () {
  "use strict";
  var ROOT = (document.currentScript && document.currentScript.src || "").replace(/shared\/pro\.js.*$/, "");
  var P = window.PRO = {};
  P.WA = (window.COACH && window.COACH.whatsapp) || "16134083945";
  P.$ = function (s, el) { return (el || document).querySelector(s); };
  P.$$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  P.ga = function (n, p) { try { if (window.gtag) window.gtag("event", n, p || {}); } catch (e) { /* no analytics */ } };
  P.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  P.wa = function (text, to) { return "https://wa.me/" + (to || P.WA) + (text ? "?text=" + encodeURIComponent(text) : ""); };
  P.store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } }
  };

  var toastEl;
  P.toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("on");
    clearTimeout(P.toast.t); P.toast.t = setTimeout(function () { toastEl.classList.remove("on"); }, 1800);
  };
  P.copy = function (text, btn, msg) {
    function done() {
      P.toast(msg || "Copied ✓");
      if (btn) { btn.classList.add("is-done"); setTimeout(function () { btn.classList.remove("is-done"); }, 1500); }
    }
    function fallback() {
      var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { /* ignore */ } ta.remove();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  };

  var qrLoading;
  P.loadQR = function () {
    if (window.qrcode) return Promise.resolve();
    if (!qrLoading) qrLoading = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = ROOT + "actor/js/vendor/qrcode.js"; s.onload = res; s.onerror = rej; document.head.appendChild(s);
    });
    return qrLoading;
  };
  P.qrMatrix = function (text) { var q = window.qrcode(0, "M"); q.addData(text); q.make(); return q; };
  P.qrSvg = function (text, color) {
    var q = P.qrMatrix(text), n = q.getModuleCount(), d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="' + (color || "#0a0d1a") + '" d="' + d + '"/></svg>';
  };
  P.qrInto = function (el, text, color) {
    if (!el) return;
    P.loadQR().then(function () { el.innerHTML = P.qrSvg(text, color); }).catch(function () { /* QR is a nice-to-have */ });
  };
  P.qrPng = function (text, caption, filename) {
    return P.loadQR().then(function () {
      var q = P.qrMatrix(text), n = q.getModuleCount(), cell = Math.floor(560 / (n + 8)), pad = cell * 4, size = cell * n + pad * 2;
      var cv = document.createElement("canvas"); cv.width = size; cv.height = size + 120;
      var x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = "#0a0d1a";
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(pad + c * cell, pad + r * cell, cell, cell);
      x.textAlign = "center"; x.font = "800 28px Manrope, system-ui, sans-serif"; x.fillText(caption || "", size / 2, size + 36);
      x.font = "600 20px Manrope, system-ui, sans-serif"; x.fillStyle = "#444"; x.fillText(text.replace(/^https:\/\//, "").slice(0, 60), size / 2, size + 76);
      var a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = filename || "qr.png"; a.click();
    });
  };
})();
