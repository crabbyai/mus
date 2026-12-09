/* German Shepherd page: stud-owner form, puppy waitlist and share buttons.
   Both forms go to the private inbox (shared/inbox.js reads data-inbox on the
   form), then WhatsApp opens with the details filled in. */
(function () {
  "use strict";
  var WA = (window.COACH && COACH.whatsapp) || "16134083945";
  var PAGE = "https://pakistani.luxury/german-shepherd/";
  var $ = function (s) { return document.querySelector(s); };
  function waLink(text) { return "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function ga(n, p) { try { if (window.gtag) gtag("event", n, p || {}); } catch (e) {} }
  function val(form, name) {
    var els = [].slice.call(form.querySelectorAll("[name='" + name + "']"));
    if (!els.length) return "";
    if (els[0].type === "checkbox" || els[0].type === "radio") return els.filter(function (e) { return e.checked; }).map(function (e) { return e.value; }).join(", ");
    return (els[0].value || "").trim();
  }
  function lines(form, title, fields) {
    var L = [title, ""];
    fields.forEach(function (f) { var v = val(form, f[1]); if (v) L.push(f[0] + ": " + v); });
    return L.join("\n");
  }

  var hello = "Hi Adeel, I saw your German Shepherd page.";
  [].forEach.call(document.querySelectorAll(".js-wa"), function (a) { a.href = waLink(hello); a.addEventListener("click", function () { ga("gsd_whatsapp_click"); }); });
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  // tidy links typed without https://
  [].forEach.call(document.querySelectorAll("input[type=url]"), function (u) {
    u.addEventListener("blur", function () { var v = u.value.trim(); if (v && !/^https?:\/\//i.test(v) && /\./.test(v)) u.value = "https://" + v; });
  });

  function wire(formSel, okSel, waSel, title, fields, event) {
    var form = $(formSel), ok = $(okSel), wa = $(waSel);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var text = lines(form, title, fields), link = waLink(text);
      wa.href = link;
      form.hidden = true; ok.hidden = false;
      try { ok.focus({ preventScroll: true }); } catch (er) {}
      ok.scrollIntoView({ block: "center" });
      ga(event);
      try { window.open(link, "_blank", "noopener"); } catch (er) {}
    });
  }
  wire("#studf", "#studok", "#studwa", "Hi Adeel! I have a German Shepherd stud for your black female.", [
    ["Owner", "name"], ["WhatsApp", "whatsapp"], ["Location", "location"], ["Dog's name", "dog_name"], ["Registered with", "registry"],
    ["Registration no.", "reg_number"], ["Age", "age"], ["Colour", "colour"], ["Health tests", "health"], ["Sired a litter", "proven"],
    ["Titles", "titles"], ["Terms", "terms"], ["Photos / pedigree", "link"], ["Note", "message"]
  ], "gsd_stud_submit");
  wire("#wlf", "#wlok", "#wlwa", "Hi Adeel! Please add me to your German Shepherd puppy waitlist.", [
    ["Name", "name"], ["WhatsApp", "whatsapp"], ["Location", "location"], ["When", "timeline"], ["Male or female", "sex"],
    ["For", "purpose"], ["Note", "message"]
  ], "gsd_waitlist_submit");

  // share
  var text = "German Shepherd stud wanted for a black, purebred female with papers. Know a registered, health-tested male? ";
  $("#g-wa").href = "https://wa.me/?text=" + encodeURIComponent(text + PAGE);
  $("#g-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(PAGE);
  $("#g-tg").href = "https://t.me/share/url?url=" + encodeURIComponent(PAGE) + "&text=" + encodeURIComponent(text);
  [].forEach.call(document.querySelectorAll(".share a"), function (a) { a.addEventListener("click", function () { ga("gsd_share", { via: a.id }); }); });
  var cp = $("#g-copy");
  cp.addEventListener("click", function () {
    var done = function () { cp.textContent = "Copied!"; setTimeout(function () { cp.textContent = "Copy link"; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(PAGE).then(done, function () {});
    ga("gsd_share", { via: "copy" });
  });
  var nat = $("#g-native");
  if (navigator.share) { nat.hidden = false; nat.addEventListener("click", function () { navigator.share({ title: document.title, text: text, url: PAGE }).catch(function () {}); }); }
})();
