/* 英語ビジネスメール — the builder.
   The templates themselves are written into the page by scripts/build_email_ja.py (so they can be
   read without JavaScript); this file only fills in names, switches tone and copies the result.
   Names are kept on this device only (localStorage "email_names"). */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var dataEl = $("edata");
  if (!dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var to = $("eTo"), me = $("eMe"), co = $("eCo"), subj = $("eSubj"), body = $("eBody");
  var S = { id: D[0].id, tone: "f" };

  function find(id) { for (var i = 0; i < D.length; i++) if (D[i].id === id) return D[i]; return D[0]; }
  function v(el) { return (el.value || "").replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function fill(s) {
    return s.replace(/\{ME\}/g, v(me) || "[Your name]").replace(/\{CO\}/g, v(co) || "[Company]");
  }

  function build() {
    var t = find(S.id), f = S.tone === "f";
    var name = v(to);
    var greet = t.ng ? "" : (f ? "Dear " + (name || "[Mr./Ms. Last name]") : "Hi " + (name || "[First name]")) + ",\n\n";
    var sign = "\n\n" + (f ? "Best regards," : "Best,") + "\n" + (v(me) || "[Your name]") + (f && v(co) ? "\n" + v(co) : "");
    subj.value = fill(f ? t.sf : t.sc);
    body.value = greet + fill(f ? t.f : t.c) + sign;
    $("eNote").innerHTML = "💡 " + esc(t.note) + "<ul lang=\"en\">" + t.ph.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>";
    left();
  }

  function left() {
    var n = ((subj.value + "\n" + body.value).match(/\[[^\]\n]+\]/g) || []).length;
    $("eLeft").innerHTML = n ? "［ ］の部分があと <b>" + n + "</b> か所あります。自分の内容に書きかえてから送りましょう。" : "✅ ［ ］の部分はすべて書きかえました。";
    $("eMail").href = "mailto:?subject=" + encodeURIComponent(subj.value) + "&body=" + encodeURIComponent(body.value);
  }

  function press(groupId, attr, val) {
    var bs = document.querySelectorAll("#" + groupId + " [" + attr + "]");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute(attr) === val ? "true" : "false");
  }

  function pick(id) {
    S.id = find(id).id;
    press("eSits", "data-s", S.id);
    build();
    save();
  }

  function save() {
    try { localStorage.setItem("email_names", JSON.stringify({ me: v(me), co: v(co), tone: S.tone })); } catch (e) {}
  }

  function copy(text, btn) {
    var old = btn.textContent;
    var done = function () { btn.textContent = "✅ コピーしました"; setTimeout(function () { btn.textContent = old; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  }
  function fallback(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  $("eSits").addEventListener("click", function (e) {
    var b = e.target.closest("[data-s]");
    if (b) pick(b.getAttribute("data-s"));
  });
  $("eTone").addEventListener("click", function (e) {
    var b = e.target.closest("[data-t]");
    if (!b) return;
    S.tone = b.getAttribute("data-t");
    press("eTone", "data-t", S.tone);
    to.placeholder = S.tone === "f" ? "Ms. Smith" : "Alex";
    build(); save();
  });
  [to, me, co].forEach(function (el) { el.addEventListener("input", function () { build(); save(); }); });
  subj.addEventListener("input", left);
  body.addEventListener("input", left);
  $("eCopy").addEventListener("click", function () { copy(body.value, this); });
  $("eCopyS").addEventListener("click", function () { copy(subj.value, this); });
  $("eReset").addEventListener("click", build);

  // "このテンプレートを使う" on each card: load it into the builder and scroll up to it.
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go]");
    if (!b) return;
    pick(b.getAttribute("data-go"));
    var sec = $("make");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    try { history.replaceState(null, "", "?s=" + S.id + "#make"); } catch (err) {}
  });

  try {
    var saved = JSON.parse(localStorage.getItem("email_names") || "null");
    if (saved) {
      if (saved.me) me.value = saved.me;
      if (saved.co) co.value = saved.co;
      if (saved.tone === "c" || saved.tone === "f") S.tone = saved.tone;
    }
  } catch (e) {}
  press("eTone", "data-t", S.tone);
  to.placeholder = S.tone === "f" ? "Ms. Smith" : "Alex";
  var q = null;
  try { q = new URLSearchParams(location.search).get("s"); } catch (e) {}
  if (q && /^[a-z]+$/.test(q)) S.id = find(q).id;
  press("eSits", "data-s", S.id);
  build();
})();
