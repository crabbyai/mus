/* ============================================================
   CV — one page, four versions (?for=teacher|actor|business|full).
   Elements carry data-v="teacher actor …" and data-o="teacher:1 …"
   (order inside their column). Each version has its own PDF.
   ============================================================ */
(function () {
  "use strict";
  var P = window.PRO, $ = P.$, $$ = P.$$;
  var BASE = "https://crabbyai.github.io/mus/cv/";
  var V = {
    teacher: { pdf: "adeel-ahmed-rahman-cv-english-teacher.pdf", site: "https://crabbyai.github.io/mus/teacher/", label: "English Teacher (Japan)" },
    actor: { pdf: "adeel-ahmed-rahman-cv-actor.pdf", site: "https://crabbyai.github.io/mus/actor/", label: "Actor" },
    business: { pdf: "adeel-ahmed-rahman-cv-business.pdf", site: "https://crabbyai.github.io/mus/mangoes/", label: "Business & Partnerships" },
    full: { pdf: "adeel-ahmed-rahman-cv.pdf", site: "https://crabbyai.github.io/mus/", label: "Full CV" }
  };
  var ALIAS = { japan: "teacher", english: "teacher", esl: "teacher", teaching: "teacher", film: "actor", director: "actor", drama: "actor", acting: "actor", mango: "business", mangoes: "business", partner: "business", farmers: "business", all: "full" };
  var cur = "full";

  function pick() {
    var q = new URLSearchParams(location.search).get("for") || "";
    q = q.toLowerCase();
    q = ALIAS[q] || q;
    return V[q] ? q : "full";
  }
  function url(v) { return v === "full" ? BASE : BASE + "?for=" + v; }

  function apply(v, push) {
    cur = v;
    $$("#cv [data-v]").forEach(function (el) { el.hidden = el.getAttribute("data-v").split(/\s+/).indexOf(v) < 0; });
    $$("#cv [data-o]").forEach(function (el) {
      var m = (" " + el.getAttribute("data-o") + " ").match(new RegExp(" " + v + ":(\\d+) "));
      el.style.order = m ? m[1] : "";
    });
    $$('[role="tab"][data-v]').forEach(function (b) { b.setAttribute("aria-selected", String(b.dataset.v === v)); });
    var pdf = $("#pdf"); pdf.href = V[v].pdf; pdf.setAttribute("download", V[v].pdf);
    var site = $("#cvsite"); site.href = V[v].site; site.textContent = V[v].site.replace(/^https:\/\//, "").replace(/\/$/, "");
    var u = url(v);
    $("#link").value = u;
    var msg = "Hello! Here is the CV of Adeel Ahmed Rahman (" + V[v].label + "): " + u;
    $("#sh-wa").href = "https://wa.me/?text=" + encodeURIComponent(msg);
    $("#sh-li").href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(u);
    $("#sh-mail").href = "mailto:?subject=" + encodeURIComponent("CV: Adeel Ahmed Rahman, " + V[v].label) + "&body=" + encodeURIComponent(msg + "\n\nPDF: " + BASE + V[v].pdf);
    P.qrInto($("#cvqr"), u, "#1d1c24");
    P.qrInto($("#shareqr"), u);
    if (push !== false && history.replaceState) history.replaceState(null, "", v === "full" ? location.pathname : "?for=" + v);
    if (push !== false) P.ga("cv_version", { version: v });
  }

  $$('[role="tab"][data-v]').forEach(function (b) {
    b.addEventListener("click", function () { apply(b.dataset.v); });
    b.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      var tabs = $$('[role="tab"][data-v]'), i = tabs.indexOf(b) + (e.key === "ArrowRight" ? 1 : -1);
      var n = tabs[(i + tabs.length) % tabs.length]; n.focus(); n.click();
    });
  });

  function asText() {
    var out = [];
    function walk(el) {
      if (el.hidden || el.nodeType !== 1) return;
      var tag = el.tagName;
      if (tag === "PICTURE" || tag === "IMG" || el.classList.contains("cv-qr")) return;
      if (tag === "H2") { out.push(el.textContent.trim().toUpperCase()); return; }
      if (tag === "H3") { out.push("", "== " + el.textContent.trim() + " =="); return; }
      if (tag === "LI") { out.push("• " + el.innerText.replace(/\s+/g, " ").trim()); return; }
      if (tag === "P" || el.classList.contains("job__h") || (el.classList.contains("tags"))) {
        out.push(el.classList.contains("tags") ? $$("span", el).map(function (s) { return s.textContent; }).join(" · ") : el.innerText.replace(/\s*\n\s*/g, " · ").replace(/\s+/g, " ").trim());
        return;
      }
      Array.prototype.forEach.call(el.children, walk);
      if (el.classList.contains("job") && el.parentNode && !el.parentNode.classList.contains("edu")) out.push("");
    }
    // Flatten in visual order (CSS order on experience items).
    var jobs = $$("#cv .cv-main .cv-s .job[data-o]").filter(function (j) { return !j.hidden; });
    jobs.sort(function (a, b) { return (+a.style.order || 0) - (+b.style.order || 0); });
    var exp = jobs[0] && jobs[0].parentNode;
    if (exp) jobs.forEach(function (j) { exp.appendChild(j); });
    walk($("#cv"));
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n\nOnline CV: " + url(cur);
  }

  $("#copytext").addEventListener("click", function () { P.copy(asText(), this, "CV copied as text ✓"); P.ga("cv_copy_text", { version: cur }); });
  $("#copylink").addEventListener("click", function () { P.copy(url(cur), this, "Link copied ✓"); });
  $("#copylink2").addEventListener("click", function () { P.copy(url(cur), this, "Link copied ✓"); });
  $("#print").addEventListener("click", function () { P.ga("cv_print", { version: cur }); window.print(); });
  $("#pdf").addEventListener("click", function () { P.ga("cv_pdf", { version: cur }); });
  $("#qrdl").addEventListener("click", function () { P.qrPng(url(cur), "Adeel Ahmed Rahman · CV", "adeel-rahman-cv-qr.png"); });
  if (navigator.share) {
    var nb = $("#sh-native"); nb.hidden = false;
    nb.addEventListener("click", function () { navigator.share({ title: "Adeel Ahmed Rahman · CV", url: url(cur) }).catch(function () {}); });
  }
  $("#link").addEventListener("focus", function () { this.select(); });

  apply(pick(), false);
})();
