/* ============================================================
   SOMERSET TOWERS — register your interest
   ------------------------------------------------------------
   Three steps. On submit the form goes to the private inbox
   (shared/inbox.js reads the hidden fields kept up to date here)
   and opens WhatsApp with the same summary through LeadRelay.
   The registration is kept on this device so the visitor can
   come back, see their reference, edit, copy, share or download it.
   Nothing is paid and no card details are asked for.
   ============================================================ */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var KEY = "st_reg_v1";
  var form = $("regForm"); if (!form) return;
  var S = window.Somerset || {};
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var step = 1, planEstimate = "", lastText = "", saved = null;

  try { saved = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { saved = null; }

  /* ---------- chips ---------- */
  function chipVal(name) {
    var box = form.querySelector('.chips[data-name="' + name + '"]'); if (!box) return "";
    return $$("button.is-on", box).map(function (b) { return b.getAttribute("data-v"); }).join(", ");
  }
  function setChips(name, val) {
    var box = form.querySelector('.chips[data-name="' + name + '"]'); if (!box || val == null) return;
    var want = String(val).split(/,\s*/);
    $$("button", box).forEach(function (b) { b.classList.toggle("is-on", want.indexOf(b.getAttribute("data-v")) >= 0); b.setAttribute("aria-pressed", b.classList.contains("is-on")); });
  }
  $$(".chips", form).forEach(function (box) {
    $$("button", box).forEach(function (b) { b.setAttribute("aria-pressed", b.classList.contains("is-on")); });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (box.hasAttribute("data-multi")) b.classList.toggle("is-on");
      else $$("button", box).forEach(function (x) { x.classList.toggle("is-on", x === b); });
      $$("button", box).forEach(function (x) { x.setAttribute("aria-pressed", x.classList.contains("is-on")); });
      sync();
    });
  });

  /* ---------- favourites from the page ---------- */
  function favs() { return (S.favs && S.favs()) || []; }
  function renderFavs() {
    var f = favs();
    $("favWrap").hidden = !f.length;
    $("favList").innerHTML = f.map(function (n) { return "<span>" + esc(n) + ' <button type="button" data-unfav="' + esc(n) + '" aria-label="Remove ' + esc(n) + '">×</button></span>'; }).join("");
  }
  $("favList").addEventListener("click", function (e) { var b = e.target.closest("[data-unfav]"); if (b && S.toggleFav) S.toggleFav(b.getAttribute("data-unfav"), false); });
  document.addEventListener("somerset:favs", function () { renderFavs(); sync(); });

  /* ---------- links from the rest of the page ---------- */
  document.addEventListener("somerset:want", function (e) {
    var box = form.querySelector('.chips[data-name="homes"]');
    $$("button", box).forEach(function (b) { if (b.getAttribute("data-v") === e.detail) b.classList.add("is-on"); });
    var floor = { "Studio": "Lower (5–16)", "1 bed": "Lower (5–16)", "2 bed": "Middle (19–30)", "3 bed": "Upper (32–42)" }[e.detail];
    if (floor && chipVal("floors") === "Any") setChips("floors", floor);
    showForm(); go(1); sync();
  });
  document.addEventListener("somerset:plan-estimate", function (e) {
    planEstimate = e.detail || "";
    setChips("pay", "Instalment plan");
    sync(); showForm();
  });
  function planNote() {
    var n = $("planNote");
    if (planEstimate) { n.hidden = false; n.innerHTML = "Your estimate: " + esc(planEstimate) + ' <button type="button" id="planClear">Remove</button>'; }
    else { n.hidden = false; n.innerHTML = 'Want to try numbers first? <a href="#payment">Open the payment planner</a>.'; }
  }
  form.addEventListener("click", function (e) { if (e.target.id === "planClear") { planEstimate = ""; sync(); } });

  /* ---------- overseas ---------- */
  function syncCountry() { $("countryWrap").hidden = chipVal("from") !== "Overseas"; }

  /* ---------- hidden fields for the inbox ---------- */
  var NAMES = ["homes", "floors", "view", "goal", "budget", "pay", "when", "from", "contact", "time"];
  function sync() {
    NAMES.forEach(function (n) { form.elements[n].value = chipVal(n); });
    form.elements.favourites.value = favs().join(", ");
    form.elements.plan_estimate.value = planEstimate;
    syncCountry(); planNote();
  }

  /* ---------- steps ---------- */
  function go(n) {
    step = Math.max(1, Math.min(3, n));
    $$(".step", form).forEach(function (f) { f.classList.toggle("is-on", +f.getAttribute("data-step") === step); });
    $$(".reg__steps li", form).forEach(function (li) { var k = +li.getAttribute("data-go"); li.classList.toggle("is-on", k === step); li.classList.toggle("is-done", k < step); li.setAttribute("aria-current", k === step ? "step" : "false"); });
    $("regErr").hidden = true;
  }
  function stepOk(n) {
    if (n === 1 && !chipVal("homes")) { err("Choose at least one type of home, or tap all four if you're open."); return false; }
    return true;
  }
  function err(msg) { var e = $("regErr"); e.textContent = msg; e.hidden = false; if (step !== 3) { go(step); $$(".step.is-on", form)[0].appendChild(e); } }
  form.addEventListener("click", function (e) {
    if (e.target.closest("[data-next]")) { if (stepOk(step)) { go(step + 1); scrollToForm(); } }
    else if (e.target.closest("[data-prev]")) { go(step - 1); scrollToForm(); }
    var li = e.target.closest(".reg__steps li");
    if (li) { var k = +li.getAttribute("data-go"); if (k < step || stepOk(step)) go(k); }
  });
  function scrollToForm() {
    var r = form.getBoundingClientRect();
    if (r.top < 90 || r.top > innerHeight * 0.6) form.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
  }

  /* ---------- validation ---------- */
  function digits(s) { return String(s || "").replace(/[^\d+]/g, ""); }
  function validate() {
    var f = form.elements, bad = null;
    $$("input.bad", form).forEach(function (i) { i.classList.remove("bad"); });
    if (!chipVal("homes")) { go(1); err("Choose at least one type of home."); return false; }
    if (f.name.value.trim().length < 2) bad = [f.name, "Please add your name."];
    else if (digits(f.phone.value).replace(/\+/g, "").length < 7) bad = [f.phone, "Please add a phone or WhatsApp number we can reach you on."];
    else if (f.email.value && !f.email.checkValidity()) bad = [f.email, "That email doesn't look right."];
    else if (chipVal("contact") === "Email" && !f.email.value) bad = [f.email, "Add an email, or choose WhatsApp or a call."];
    else if (!f.consent.checked) bad = [f.consent, "Please tick the box so we can contact you."];
    if (bad) { go(3); bad[0].classList.add("bad"); bad[0].focus(); err(bad[1]); return false; }
    return true;
  }
  // Clear the message as soon as the visitor fixes what it pointed at.
  ["input", "change"].forEach(function (ev) {
    form.addEventListener(ev, function (e) {
      if (!e.target.matches || !e.target.matches("input, textarea")) return;
      e.target.classList.toggle("bad", false);
      if (!$("regErr").hidden && !$$("input.bad", form).length) $("regErr").hidden = true;
    });
  });

  /* ---------- reference ---------- */
  function newRef() {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", r = new Uint32Array(6);
    (window.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach(function (_, i) { r[i] = Math.random() * 1e9; });
    for (var i = 0; i < 6; i++) s += a[r[i] % a.length];
    return "ST-" + s;
  }

  /* ---------- summary ---------- */
  function collect(ref) {
    var f = form.elements;
    return {
      ref: ref, at: new Date().toISOString(),
      name: f.name.value.trim(), phone: f.phone.value.trim(), email: f.email.value.trim(), city: f.city.value.trim(), country: chipVal("from") === "Overseas" ? f.country.value.trim() : "",
      homes: chipVal("homes"), floors: chipVal("floors"), view: chipVal("view"), goal: chipVal("goal"), budget: chipVal("budget"), pay: chipVal("pay"), when: chipVal("when"),
      from: chipVal("from"), contact: chipVal("contact"), time: chipVal("time"), favourites: favs().join(", "), plan: planEstimate, notes: f.notes.value.trim()
    };
  }
  var ROWS = [["homes", "Homes"], ["floors", "Floors"], ["view", "View"], ["goal", "Buying to"], ["budget", "Budget"], ["pay", "Payment"], ["plan", "Plan estimate"], ["when", "Timing"], ["favourites", "Shortlist"], ["name", "Name"], ["phone", "Phone"], ["email", "Email"], ["city", "City"], ["country", "Country"], ["contact", "Contact by"], ["time", "Best time"], ["notes", "Notes"]];
  function text(d) {
    var t = "SOMERSET TOWERS: REGISTER INTEREST\nReference: " + d.ref + "\nHello Adeel, please register my interest in Somerset Towers.\n";
    ROWS.forEach(function (r) { if (d[r[0]]) t += "\n" + r[1] + ": " + d[r[0]]; });
    return t + "\n\nSent from " + location.href.split("#")[0];
  }

  /* ---------- done card ---------- */
  function done(d, status) {
    var rows = ROWS.filter(function (r) { return d[r[0]]; }).map(function (r) { return "<tr><th>" + r[1] + "</th><td>" + esc(d[r[0]]) + "</td></tr>"; }).join("");
    var first = esc(d.name.split(" ")[0] || "");
    $("regDone").innerHTML =
      '<span class="reg__ref">REFERENCE ' + esc(d.ref) + "</span>" +
      "<h3>Thank you" + (first ? ", " + first : "") + ". You're registered.</h3>" +
      "<p>Adeel will be in touch" + (d.contact ? " by " + esc(d.contact.toLowerCase()) : "") + (d.time && d.time !== "Any time" ? " in the " + esc(d.time.toLowerCase()) : "") + " with the price list, payment plan and floor availability as soon as they're released. Keep your reference handy.</p>" +
      '<p class="reg__status" id="regStatus">' + (status || "Sending to Adeel's inbox…") + "</p>" +
      '<table class="reg__sum">' + rows + "</table>" +
      '<div class="reg__acts">' +
        '<button type="button" class="sbtn sbtn--solid" data-act="wa">Send on WhatsApp</button>' +
        '<button type="button" class="sbtn sbtn--ghost" data-act="copy">Copy</button>' +
        '<button type="button" class="sbtn sbtn--ghost" data-act="dl">Download</button>' +
        (navigator.share ? '<button type="button" class="sbtn sbtn--ghost" data-act="share">Share</button>' : "") +
        '<button type="button" class="sbtn sbtn--ghost" data-act="edit">Edit</button>' +
      "</div>" +
      '<div class="reg__next"><h4>What happens next</h4><ol><li>Adeel confirms your registration and answers any questions.</li><li>You get the price list and payment plan before public launch.</li><li>Pick your floor and view early; nothing is paid until you decide.</li></ol></div>';
    $("regDone").hidden = false;
    form.hidden = true; $("regBack").hidden = true;
  }
  function showForm() { form.hidden = false; $("regDone").hidden = true; }

  $("regDone").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b || !saved) return;
    var act = b.getAttribute("data-act"), t = text(saved);
    if (act === "wa") { if (window.LeadRelay) window.LeadRelay.send(t); else window.open("https://wa.me/16134083945?text=" + encodeURIComponent(t), "_blank", "noopener"); }
    if (act === "copy") {
      var ok = function () { b.textContent = "Copied ✓"; setTimeout(function () { b.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(ok, function () { fallbackCopy(t); ok(); }); else { fallbackCopy(t); ok(); }
    }
    if (act === "dl") {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([t], { type: "text/plain" }));
      a.download = "somerset-towers-" + saved.ref.toLowerCase() + ".txt";
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    }
    if (act === "share") navigator.share({ title: "Somerset Towers", text: "I've registered for Somerset Towers on Karachi's waterfront. Have a look:", url: location.href.split("#")[0] }).catch(function () {});
    if (act === "edit") { fill(saved); showForm(); go(1); scrollToForm(); }
  });
  function fallbackCopy(t) { var ta = document.createElement("textarea"); ta.value = t; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e) { /* ignore */ } ta.remove(); }

  function fill(d) {
    var f = form.elements;
    ["name", "phone", "email", "city", "country", "notes"].forEach(function (k) { if (d[k] != null) f[k].value = d[k]; });
    NAMES.forEach(function (n) { if (d[n]) setChips(n, d[n]); });
    planEstimate = d.plan || ""; f.consent.checked = true; sync();
  }

  /* ---------- submit ---------- */
  // Window capture runs before shared/inbox.js (document capture), so a registration that
  // fails our checks never reaches the inbox, and the one that passes carries its reference.
  var pendingRef = "";
  window.addEventListener("submit", function (e) {
    if (e.target !== form) return;
    e.preventDefault();
    sync();
    if (!validate()) { e.stopPropagation(); pendingRef = ""; return; }
    pendingRef = (saved && saved.ref) || newRef();
    form.elements.reference.value = pendingRef;
  }, true);
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!pendingRef) return;
    var ref = pendingRef; pendingRef = "";
    var d = collect(ref); saved = d; lastText = text(d);
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (x) { /* private mode */ }
    done(d);
    if (window.LeadRelay) window.LeadRelay.send(lastText);
    $("regDone").focus({ preventScroll: true });
    $("regDone").scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "start" });
  });
  // Tell the visitor whether the private inbox got it.
  form.addEventListener("inbox:sent", function (e) {
    var s = $("regStatus"); if (!s) return;
    if (e.detail && e.detail.ok) { s.textContent = "✓ Saved to Adeel's inbox. WhatsApp is there too if you'd like a quicker reply."; s.className = "reg__status ok"; }
    else { s.textContent = "Couldn't reach the inbox just now, so please tap \"Send on WhatsApp\" to make sure Adeel gets it."; s.className = "reg__status"; }
  });

  /* ---------- welcome back ---------- */
  if (saved && saved.ref) {
    var back = $("regBack");
    back.innerHTML = "<p>Welcome back" + (saved.name ? ", " + esc(saved.name.split(" ")[0]) : "") + ". You registered on " + new Date(saved.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + " · reference <strong>" + esc(saved.ref) + "</strong>.</p>" +
      '<button type="button" class="sbtn sbtn--solid" data-back="view">View</button><button type="button" class="sbtn sbtn--ghost" data-back="edit">Update</button>';
    back.hidden = false;
    back.addEventListener("click", function (e) {
      var b = e.target.closest("[data-back]"); if (!b) return;
      if (b.getAttribute("data-back") === "view") done(saved, "Registered on this device. Update it any time.");
      else { fill(saved); back.hidden = true; showForm(); go(1); }
    });
    fill(saved);
    form.elements.consent.checked = false;
  }

  renderFavs(); sync(); go(1);
})();
