/* ============================================================
   DEAL ROOM — Adeel's private workbench (/deals/)
   ------------------------------------------------------------
   Four tools, all on the device, nothing sent anywhere:
   1. Find houses: ready-made searches for owner listings, urgent
      sales and fresh posts; a "wanted" post for groups; openers to
      send an owner; new listing videos from other agencies.
   2. Ad builder: one set of details in, the portal ad, the WhatsApp
      / Facebook post, the Instagram caption and an Urdu post out,
      with a price check against the area's typical range.
   3. Deals: listings and buyers, matched automatically, with
      follow-up dates, statuses and one-tap WhatsApp. Saved in
      localStorage; backup to JSON or CSV.
   4. Commission: sale or rental, your rate, sides, co-broker share
      and token money.
   ============================================================ */
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var qa = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var KEY = "ar_deals_v1";
  var PREF = "ar_deals_prefs_v1";
  var ME = "Adeel Rahman";
  var ME_WA = "+1 613 408 3945";
  var SITE = "https://pakistani.luxury";

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function toast(t) { var el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { el.hidden = true; }, 1800); }
  function copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast("Copied"); }, function () { fallbackCopy(text); });
    else fallbackCopy(text);
  }
  function fallbackCopy(text) {
    var t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); toast("Copied"); } catch (e) { window.prompt("Copy", text); }
    t.remove();
  }
  function open(url) { window.open(url, "_blank", "noopener"); }
  function phone(p) {
    var d = String(p || "").replace(/[^\d+]/g, "");
    if (d.indexOf("+") === 0) return d.slice(1);
    if (d.indexOf("00") === 0) return d.slice(2);
    if (d.length === 11 && d[0] === "0") return "92" + d.slice(1);
    if (d.length === 10 && d[0] === "3") return "92" + d;
    return d;
  }
  function wa(num, text) { return "https://wa.me/" + (num ? phone(num) : "") + "?text=" + encodeURIComponent(text); }
  function money(n) { return window.PriceModel ? window.PriceModel.money(n) : "PKR " + Math.round(n).toLocaleString("en-US"); }
  function crore(v) { var n = parseFloat(v); return n > 0 ? n * 1e7 : 0; }
  function sizeLabel(n, unit) { n = parseFloat(n) || 0; return n ? n + " " + (unit === "kanal" ? "Kanal" : "Marla") : ""; }
  function today() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function norm(s) { return String(s || "").toLowerCase().replace(/phase/g, "").replace(/[^a-z0-9]+/g, ""); }
  function cityOf(area) {
    var a = window.PriceModel && window.PriceModel.find(area);
    if (a) return a.city;
    if (/lahore|gulberg|johar|model town|dha [1-9]|bahria.*lahore|lake city/i.test(area)) return "Lahore";
    if (/rawalpindi|pindi|bahria (?:phase|town)|askari/i.test(area)) return "Rawalpindi";
    return "";
  }

  /* ============================================================ tabs */
  function show(tab) {
    qa(".tabs button").forEach(function (b) { var on = b.getAttribute("data-tab") === tab; b.classList.toggle("is-on", on); b.setAttribute("aria-selected", on); });
    qa(".pane").forEach(function (p) { p.hidden = p.id !== "pane-" + tab; });
    try { localStorage.setItem(PREF, JSON.stringify({ tab: tab })); } catch (e) {}
    if (tab === "deals") renderDeals();
    window.scrollTo(0, 0);
  }
  qa(".tabs button").forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-tab")); }); });
  function segVal(id) { var b = $(id).querySelector("button.is-on"); return b ? b.getAttribute("data-v") : ""; }
  qa(".seg").forEach(function (g) {
    g.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      qa("button", g).forEach(function (x) { x.classList.toggle("is-on", x === b); });
      g.dispatchEvent(new Event("change", { bubbles: true }));
    });
  });
  document.addEventListener("click", function (e) {
    var c = e.target.closest("[data-copy]");
    if (c) copy($(c.getAttribute("data-copy")).value);
  });

  /* ============================================================ 1. FIND HOUSES */
  var F = {};
  function readFind() {
    F = {
      area: $("fArea").value.trim() || "DHA Phase 2",
      city: $("fCity").value, type: $("fType").value,
      size: $("fSize").value, unit: $("fUnit").value,
      budget: parseFloat($("fBudget").value) || 0, fresh: $("fFresh").value
    };
    F.sizeTxt = sizeLabel(F.size, F.unit);
    F.place = F.area + (norm(F.area).indexOf(norm(F.city)) >= 0 ? "" : " " + F.city);
    return F;
  }
  function g(q, fresh) { return "https://www.google.com/search?q=" + encodeURIComponent(q) + (fresh ? "&tbs=qdr:" + fresh : ""); }
  function renderFind() {
    readFind();
    var what = (F.sizeTxt ? F.sizeTxt + " " : "") + F.type.toLowerCase();
    var portals = "(site:zameen.com OR site:graana.com OR site:olx.com.pk)";
    var links = [
      ["Owner listings on Zameen, Graana and OLX", "Google, posted in the last " + ({ d: "24 hours", w: "week", m: "month" })[F.fresh], g('"' + F.area + '" ' + what + " for sale owner " + portals, F.fresh)],
      ['"Urgent sale" posts', "Motivated sellers, anywhere online", g('"' + F.area + '" ' + what + ' "urgent sale"', F.fresh)],
      ['"Direct owner" and "no agent" posts', "Owners selling without a dealer", g('"' + F.area + '" ' + what + ' ("direct owner" OR "no agent" OR "owner built")', F.fresh)],
      ["OLX Pakistan", "Private sellers post here most", "https://www.olx.com.pk/items/q-" + encodeURIComponent((F.place + " " + what).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))],
      ["Facebook posts", "Sale posts in public groups and pages", "https://www.facebook.com/search/posts/?q=" + encodeURIComponent(F.place + " " + what + " for sale")],
      ["Facebook groups for " + F.area, "Join the active ones and post your wanted ad", "https://www.facebook.com/search/groups/?q=" + encodeURIComponent(F.area + " property")],
      ["Zameen listings", "Through Google, newest first", g("site:zameen.com " + F.place + " " + what + " for sale", F.fresh)],
      ["Graana listings", "Through Google", g("site:graana.com " + F.place + " " + what, F.fresh)],
      ["YouTube, newest videos", "House tours other agents just posted", "https://www.youtube.com/results?search_query=" + encodeURIComponent(F.place + " " + what + " for sale") + "&sp=CAI%253D"],
      ["Dealers in " + F.area, "Google Maps, for co-broking", "https://www.google.com/maps/search/" + encodeURIComponent("real estate agents " + F.place)],
      ["Houses for rent (landlords may sell)", "Owners renting out are often open to an offer", g('"' + F.area + '" ' + what + " for rent owner " + portals, F.fresh)]
    ];
    $("fLinks").innerHTML = links.map(function (l) {
      return '<a href="' + esc(l[2]) + '" target="_blank" rel="noopener"><strong>' + esc(l[0]) + "</strong><span>" + esc(l[1]) + "</span></a>";
    }).join("");

    // Typical range for this hunt
    var PM = window.PriceModel, a = PM && PM.find(F.area), m = (parseFloat(F.size) || 0) * (F.unit === "kanal" ? 20 : 1);
    if (a && m && F.type === "House") {
      var r = PM.rangeFor(a, m);
      $("fRange").innerHTML = "Typical for a " + esc(F.sizeTxt.toLowerCase()) + " house in " + esc(a.name) + ": <b>" + money(r[0]) + " – " + money(r[1]) + "</b>. Anything well under that is worth a call today." +
        (F.budget && F.budget * 1e7 < r[0] ? " Your budget is under the usual range here." : "");
    } else $("fRange").textContent = "";

    renderWanted(); renderOwner(); renderVids();
    try { localStorage.setItem("ar_deals_find_v1", JSON.stringify(F)); } catch (e) {}
  }

  function renderWanted() {
    var lang = segVal("wLang"), what = (F.sizeTxt ? F.sizeTxt + " " : "") + F.type, b = F.budget ? F.budget + " crore" : "";
    var t;
    if (lang === "ur") {
      var typ = { House: "گھر", Plot: "پلاٹ", Flat: "فلیٹ", Commercial: "کمرشل پراپرٹی" }[F.type];
      var sz = F.sizeTxt ? F.size + (F.unit === "kanal" ? " کنال" : " مرلہ") + " " : "";
      t = "🔎 ضرورت ہے\n\n" + F.area + " میں " + sz + typ + " درکار ہے، سنجیدہ خریدار تیار ہے۔" +
        (b ? "\nبجٹ: " + F.budget + " کروڑ تک" : "") +
        "\n\nمالکان اور ڈیلر حضرات رابطہ کریں:\nعدیل رحمان، MBA\nواٹس ایپ: " + ME_WA;
    } else if (lang === "ru") {
      t = "🔎 WANTED\n\n" + F.area + " mein " + what.toLowerCase() + " chahiye, serious buyer ready hai." +
        (b ? "\nBudget: " + b + " tak" : "") +
        "\n\nOwners aur dealers rabta karein:\n" + ME + ", MBA\nWhatsApp: " + ME_WA;
    } else {
      t = "🔎 WANTED: " + what + " in " + F.place + "\n\nI have a serious, ready buyer." +
        (b ? "\nBudget: up to " + b + "." : "") +
        "\n\nOwners and dealers with a match, please message me:\n" + ME + ", MBA\nWhatsApp: " + ME_WA + "\n" + SITE;
    }
    $("wText").value = t;
    $("wText").dir = lang === "ur" ? "rtl" : "ltr";
  }

  function renderOwner() {
    var lang = segVal("oLang"), kind = $("oKind").value, name = $("oName").value.trim();
    var what = (F.sizeTxt ? F.sizeTxt + " " : "") + F.type.toLowerCase(), t;
    if (lang === "ur") {
      var typ = { House: "گھر", Plot: "پلاٹ", Flat: "فلیٹ", Commercial: "پراپرٹی" }[F.type];
      var sz = F.sizeTxt ? F.size + (F.unit === "kanal" ? " کنال" : " مرلہ") + " " : "";
      var hi = "السلام علیکم" + (name ? " " + name + " صاحب" : "") + "،\n";
      t = hi + ({
        listing: "میں نے " + F.area + " میں آپ کا " + sz + typ + " برائے فروخت دیکھا۔ میرا نام عدیل رحمان ہے، رئیل اسٹیٹ ایجنٹ (MBA)۔ میرے پاس اس علاقے میں خریدار موجود ہیں۔ کیا میں آپ کی پراپرٹی اپنے خریداروں کو دکھا سکتا ہوں؟",
        sign: "میں نے " + F.area + " میں آپ کے " + typ + " پر برائے فروخت کا بورڈ دیکھا۔ میرا نام عدیل رحمان ہے، رئیل اسٹیٹ ایجنٹ (MBA)۔ کیا آپ مانگی گئی قیمت اور سائز بتا سکتے ہیں؟ میرے پاس اس علاقے میں خریدار ہیں۔",
        buyer: "میرا نام عدیل رحمان ہے، رئیل اسٹیٹ ایجنٹ (MBA)۔ میرے پاس ایک سنجیدہ خریدار ہے جو " + F.area + " میں " + sz + typ + " ڈھونڈ رہا ہے۔ اگر آپ مناسب قیمت پر بیچنے کا سوچ رہے ہیں تو بات کر سکتے ہیں؟",
        follow: "عدیل رحمان بات کر رہا ہوں، " + F.area + " والی پراپرٹی کے سلسلے میں۔ کیا یہ ابھی دستیاب ہے؟ میرے خریدار دیکھنے میں دلچسپی رکھتے ہیں۔"
      })[kind];
    } else if (lang === "ru") {
      var h = "Assalam o Alaikum" + (name ? " " + name + " sahab" : "") + ",\n";
      t = h + ({
        listing: "Maine " + F.area + " mein aap ka " + what + " for sale dekha. Mera naam Adeel Rahman hai, real estate agent (MBA). Mere paas is area mein buyers hain. Kya main aap ki property apne buyers ko dikha sakta hoon?",
        sign: "Maine " + F.area + " mein aap ke " + F.type.toLowerCase() + " par For Sale ka board dekha. Mera naam Adeel Rahman hai, real estate agent (MBA). Demand aur size bata dein? Mere paas is area mein buyers hain.",
        buyer: "Mera naam Adeel Rahman hai, real estate agent (MBA). Mere paas ek serious buyer hai jo " + F.area + " mein " + what + " dhoond raha hai. Agar aap sahi qeemat par bechna chahein to baat kar sakte hain?",
        follow: "Adeel Rahman baat kar raha hoon, " + F.area + " wali property ke silsile mein. Kya ye abhi available hai? Mere buyers dekhna chahte hain."
      })[kind];
    } else {
      var hello = "Assalam o Alaikum" + (name ? " " + name : "") + ",\n";
      t = hello + ({
        listing: "I came across your " + what + " for sale in " + F.area + ". I'm Adeel Rahman, a realtor with an MBA, and I have buyers looking in this area. Would you be open to me showing it to them?",
        sign: "I saw the For Sale sign on your " + F.type.toLowerCase() + " in " + F.area + ". I'm Adeel Rahman, a realtor with an MBA. Could you share the size and the asking price? I have buyers looking in this area.",
        buyer: "I'm Adeel Rahman, a realtor with an MBA. I'm working with a serious buyer who wants a " + what + " in " + F.area + ". If you'd consider selling at the right price, could we talk?",
        follow: "Adeel Rahman here, following up on your property in " + F.area + ". Is it still available? My buyers would like to see it."
      })[kind];
    }
    $("oText").value = t;
    $("oText").dir = lang === "ur" ? "rtl" : "ltr";
  }

  var feed = null;
  function renderVids() {
    var box = $("fVids");
    if (!feed) return;
    var words = norm(F.area);
    var items = feed.items || [];
    var hits = items.filter(function (v) { return words && norm(v.title).indexOf(words) >= 0; });
    var label = hits.length ? "" : '<p class="hint" style="grid-column:1/-1">Nothing new for ' + esc(F.area) + " right now. Latest from all areas:</p>";
    var list = (hits.length ? hits : items).slice(0, 8);
    box.innerHTML = label + list.map(function (v) {
      var d = new Date(v.published);
      return '<a href="' + esc(v.url) + '" target="_blank" rel="noopener"><img src="' + esc(v.thumb) + '" alt="" loading="lazy" referrerpolicy="no-referrer" />' +
        "<strong>" + esc(v.title) + "</strong><span>" + esc(v.channelName) + " · " + d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) +
        (v.views ? " · " + v.views.toLocaleString("en-US") + " views" : "") + "</span></a>";
    }).join("") || '<p class="hint">No videos in the feed yet.</p>';
  }
  function loadFeed() {
    fetch("../data/market-feed.json", { cache: "no-cache" }).then(function (r) { return r.json(); })
      .then(function (d) { feed = d; renderVids(); })
      .catch(function () { $("fVids").innerHTML = '<p class="hint">Could not load the video feed.</p>'; });
  }

  ["fArea", "fSize", "fBudget"].forEach(function (id) { $(id).addEventListener("input", renderFind); });
  ["fCity", "fType", "fUnit", "fFresh"].forEach(function (id) { $(id).addEventListener("change", renderFind); });
  $("fArea").addEventListener("change", function () { var c = cityOf(this.value); if (c) $("fCity").value = c; renderFind(); });
  $("wLang").addEventListener("change", renderWanted);
  $("oLang").addEventListener("change", renderOwner);
  $("oKind").addEventListener("change", renderOwner);
  $("oName").addEventListener("input", renderOwner);
  $("wShare").addEventListener("click", function () { open(wa("", $("wText").value)); });
  $("oSend").addEventListener("click", function () {
    var p = $("oPhone").value.trim();
    if (!p) { toast("Add the owner's number"); $("oPhone").focus(); return; }
    open(wa(p, $("oText").value));
  });
  $("oSave").addEventListener("click", function () {
    var m = (parseFloat(F.size) || 0) * (F.unit === "kanal" ? 20 : 1);
    saveItem("listings", { purpose: "Sale", type: F.type, area: F.area, marla: m || "", price: "", owner: $("oName").value.trim(), phone: $("oPhone").value.trim(), status: "New", next: today(), notes: "Contacted from Find houses" });
    toast("Saved to Deals");
  });

  /* ============================================================ 2. AD BUILDER */
  function feats() { return qa("#aFeats button.is-on").map(function (b) { return b.textContent; }); }
  $("aFeats").addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; b.classList.toggle("is-on"); renderAd(); });
  function adData() {
    var unit = $("aUnit").value, size = parseFloat($("aSize").value) || 0, pu = $("aPUnit").value, p = parseFloat($("aPrice").value) || 0;
    var pkr = p * (pu === "cr" ? 1e7 : pu === "lakh" ? 1e5 : 1e3);
    return {
      purpose: $("aPurpose").value, type: $("aType").value, area: $("aArea").value.trim() || "DHA Phase 2", city: $("aCity").value,
      size: size, unit: unit, marla: size * (unit === "kanal" ? 20 : 1), beds: $("aBeds").value, baths: $("aBaths").value,
      pkr: pkr, priceTxt: p ? money(pkr) + ($("aPurpose").value === "Rent" ? " a month" : "") : "Price on request",
      feats: feats(), notes: $("aNotes").value.trim()
    };
  }
  function renderAd() {
    var d = adData(), house = d.type === "House" || d.type === "Flat";
    qa("#pane-ad .hh").forEach(function (el) { el.hidden = !house; });
    var size = sizeLabel(d.size, d.unit), forTxt = d.purpose === "Rent" ? "for Rent" : "for Sale";
    var title = (size ? size + " " : "") + (d.feats.indexOf("Brand new") >= 0 ? "Brand New " : "") + (d.feats.indexOf("Corner") >= 0 ? "Corner " : "") + d.type + " " + forTxt + " in " + d.area;
    var spec = [size, house && d.beds ? d.beds + " bedrooms" : "", house && d.baths ? d.baths + " bathrooms" : ""].filter(Boolean).join(" · ");
    var featLine = d.feats.filter(function (f) { return f !== "Brand new"; });

    var portal = title + ", " + d.city + "\n\n" +
      "A " + (size ? size.toLowerCase() + " " : "") + d.type.toLowerCase() + " " + forTxt.toLowerCase() + " in " + d.area + ", " + d.city + "." +
      (house && d.beds ? " " + d.beds + " bedrooms and " + d.baths + " bathrooms." : "") +
      (featLine.length ? "\n\nFeatures:\n" + featLine.map(function (f) { return "- " + f; }).join("\n") : "") +
      (d.notes ? "\n- " + d.notes : "") +
      "\n\nPrice: " + d.priceTxt + "\n\nFor a viewing, contact " + ME + ", MBA, on WhatsApp " + ME_WA + ".";

    var social = "🏡 " + title.toUpperCase() + "\n\n📍 " + d.area + ", " + d.city +
      (spec ? "\n📐 " + spec : "") +
      featLine.map(function (f) { return "\n✅ " + f; }).join("") +
      (d.notes ? "\n✨ " + d.notes : "") +
      "\n\n💰 " + d.priceTxt + "\n\n📲 " + ME + ", MBA\nWhatsApp " + ME_WA + "\n" + SITE;

    var tag = function (s) { return "#" + s.replace(/[^A-Za-z0-9]/g, ""); };
    var insta = "✨ " + title + "\n\n" + (spec ? spec + "\n" : "") + (featLine.length ? featLine.join(" · ") + "\n" : "") + (d.notes ? d.notes + "\n" : "") +
      "\n" + d.priceTxt + "\nDM or WhatsApp " + ME_WA + " for a viewing.\n\n" +
      [tag(d.area), tag(d.area + d.city), tag(d.city + "RealEstate"), tag(d.city + "Homes"), d.purpose === "Rent" ? "#HouseForRent" : "#HouseForSale",
        "#PakistanRealEstate", size ? tag(size.replace(" ", "")) : "", "#AdeelRahman", "#LuxuryHomesPakistan"].filter(Boolean).join(" ");

    var typU = { House: "گھر", Plot: "پلاٹ", Flat: "فلیٹ", Commercial: "کمرشل پراپرٹی" }[d.type];
    var featU = { "Corner": "کارنر", "Park-facing": "پارک فیسنگ", "Main boulevard": "مین بلیوارڈ", "Basement": "بیسمنٹ", "Solar": "سولر سسٹم", "Furnished": "فرنشڈ", "Gas connection": "گیس کنکشن", "Double kitchen": "ڈبل کچن", "Servant quarter": "سرونٹ کوارٹر", "Near mosque": "مسجد قریب", "Near school": "اسکول قریب", "Near market": "مارکیٹ قریب", "Possession ready": "قبضہ تیار", "Bank finance possible": "بینک فنانسنگ ممکن" };
    var sizeU = d.size ? d.size + (d.unit === "kanal" ? " کنال" : " مرلہ") + " " : "";
    var priceU = d.pkr ? (d.pkr >= 1e7 ? +(d.pkr / 1e7).toFixed(2) + " کروڑ" : d.pkr >= 1e5 ? +(d.pkr / 1e5).toFixed(1) + " لاکھ" : d.pkr.toLocaleString("en-US")) + " روپے" + (d.purpose === "Rent" ? " ماہانہ" : "") : "قیمت بات چیت سے";
    var urdu = "🏡 " + d.area + " میں " + sizeU + (d.feats.indexOf("Brand new") >= 0 ? "بالکل نیا " : "") + typU + (d.purpose === "Rent" ? " کرائے کے لیے" : " برائے فروخت") +
      "\n\n📍 " + d.area + "، " + ({ Islamabad: "اسلام آباد", Rawalpindi: "راولپنڈی", Lahore: "لاہور" })[d.city] +
      (house && d.beds ? "\n🛏 " + d.beds + " بیڈ روم، " + d.baths + " باتھ روم" : "") +
      featLine.map(function (f) { return "\n✅ " + (featU[f] || f); }).join("") +
      "\n\n💰 " + priceU + "\n\n📲 عدیل رحمان، MBA\nواٹس ایپ " + ME_WA;

    var outs = [["Zameen / Graana / OLX ad", "adPortal", portal, false], ["WhatsApp and Facebook post", "adSocial", social, false], ["Instagram caption", "adInsta", insta, false], ["Urdu post", "adUrdu", urdu, true]];
    $("aOut").innerHTML = outs.map(function (o) {
      return '<div class="card"><h2>' + o[0] + '</h2><textarea id="' + o[1] + '" rows="12"' + (o[3] ? ' dir="rtl"' : "") + ">" + esc(o[2]) + "</textarea>" +
        '<div class="row"><button class="btn btn--sm" type="button" data-copy="' + o[1] + '">Copy</button>' +
        '<button class="btn btn--sm btn--wa" type="button" data-wa="' + o[1] + '">Share on WhatsApp</button></div></div>';
    }).join("");

    // Price check
    var chk = $("aCheck"), PM = window.PriceModel, a = PM && PM.find(d.area);
    chk.hidden = true;
    if (a && d.marla && d.type === "House" && d.pkr) {
      var r = PM.rangeFor(a, d.marla);
      if (d.purpose === "Rent") {
        var rent = a.yield / 100 * (r[0] + r[1]) / 2 / 12;
        chk.textContent = "Typical rent for this size in " + a.name + " is about " + money(rent * 0.85) + " – " + money(rent * 1.15) + " a month.";
        chk.className = "check" + (d.pkr > rent * 1.3 || d.pkr < rent * 0.7 ? " warn" : "");
      } else {
        var v = PM.verdict(d.pkr, r);
        chk.textContent = "Price check: " + money(d.pkr) + " is " + v + " for a " + sizeLabel(d.size, d.unit).toLowerCase() + " house in " + a.name + " (typical " + money(r[0]) + " – " + money(r[1]) + ")." +
          (/above/.test(v) ? " Expect buyers to push back, or justify the premium in the ad." : "");
        chk.className = "check" + (/well/.test(v) ? " warn" : "");
      }
      chk.hidden = false;
    }
  }
  $("aOut").addEventListener("click", function (e) { var b = e.target.closest("[data-wa]"); if (b) open(wa("", $(b.getAttribute("data-wa")).value)); });
  ["aArea", "aSize", "aBeds", "aBaths", "aPrice", "aNotes"].forEach(function (id) { $(id).addEventListener("input", renderAd); });
  ["aPurpose", "aType", "aCity", "aUnit", "aPUnit"].forEach(function (id) { $(id).addEventListener("change", renderAd); });
  $("aArea").addEventListener("change", function () { var c = cityOf(this.value); if (c) $("aCity").value = c; renderAd(); });
  $("aSave").addEventListener("click", function () {
    var d = adData();
    saveItem("listings", { purpose: d.purpose, type: d.type, area: d.area, marla: d.marla || "", price: d.pkr ? +(d.pkr / 1e7).toFixed(3) : "", owner: "", phone: "", status: "Marketing", next: "", notes: [d.type === "House" ? d.beds + " bed" : "", d.feats.join(", "), d.notes].filter(Boolean).join(" · ") });
    toast("Saved to Deals");
  });

  /* ============================================================ 3. DEALS */
  var db = { listings: [], buyers: [] };
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || "null"); if (d && d.listings) db = d; } catch (e) {} }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast("Storage full: download a backup"); } }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function saveItem(kind, obj) {
    obj.id = obj.id || uid(); obj.updated = Date.now();
    var arr = db[kind], i = arr.findIndex(function (x) { return x.id === obj.id; });
    if (i >= 0) arr[i] = Object.assign(arr[i], obj); else { obj.created = Date.now(); arr.unshift(obj); }
    persist(); renderDeals();
  }
  var CLOSED_L = { Sold: 1, Dropped: 1 }, CLOSED_B = { Done: 1, Dropped: 1 };

  function areaHit(buyerAreas, listingArea) {
    var list = String(buyerAreas || "").split(",").map(norm).filter(Boolean);
    if (!list.length) return true;
    var la = norm(listingArea);
    return list.some(function (b) { return la.indexOf(b) >= 0 || b.indexOf(la) >= 0; });
  }
  function matches(b, l) {
    if (CLOSED_B[b.status] || CLOSED_L[l.status]) return false;
    if ((b.purpose || "Sale") !== (l.purpose || "Sale")) return false;
    if (b.type && l.type && b.type !== l.type) return false;
    if (!areaHit(b.areas, l.area)) return false;
    var m = parseFloat(l.marla);
    if (m && parseFloat(b.min) && m < parseFloat(b.min)) return false;
    if (m && parseFloat(b.max) && m > parseFloat(b.max)) return false;
    var p = parseFloat(l.price), bud = parseFloat(b.budget);
    if (p && bud && p > bud * 1.1) return false;
    return true;
  }
  function priceTxt(l) {
    var p = parseFloat(l.price);
    if (!p) return "";
    return (l.purpose === "Rent" ? money(p * 1e7) + " a month" : money(p * 1e7));
  }
  function lTitle(l) { return [l.marla ? l.marla + " marla" : "", l.type || "House", "in " + (l.area || "?")].filter(Boolean).join(" "); }
  function followPill(next) {
    if (!next) return "";
    var t = today();
    if (next < t) return '<span class="pill pill--late">Follow up: overdue ' + esc(next) + "</span>";
    if (next === t) return '<span class="pill pill--today">Follow up today</span>';
    return '<span class="pill">Follow up ' + esc(next) + "</span>";
  }
  function listingMsg(l, buyerName) {
    return "Assalam o Alaikum" + (buyerName ? " " + buyerName : "") + ",\nI have a property that fits what you're looking for:\n\n🏡 " + lTitle(l) +
      (priceTxt(l) ? "\n💰 " + priceTxt(l) : "") + (l.notes ? "\n📝 " + l.notes : "") +
      "\n\nWould you like to see it this week?\n" + ME;
  }
  function statusSel(kind, item) {
    var opts = kind === "listings" ? ["New", "Marketing", "Viewing", "Offer", "Token", "Transfer", "Sold", "Dropped"] : ["New", "Searching", "Viewing", "Offer", "Token", "Done", "Dropped"];
    return '<select data-status="' + kind + '" data-id="' + item.id + '" aria-label="Status">' + opts.map(function (o) { return "<option" + (o === item.status ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select>";
  }
  function contactBtns(p, text) {
    if (!p) return "";
    return '<a class="btn btn--sm btn--wa" href="' + esc(wa(p, text)) + '" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn--sm" href="tel:+' + esc(phone(p)) + '">Call</a>';
  }

  function renderList(kind) {
    var isL = kind === "listings", q = norm($(isL ? "qL" : "qB").value), box = $(isL ? "listL" : "listB");
    var items = db[kind].filter(function (x) { return !q || norm(JSON.stringify(x)).indexOf(q) >= 0; });
    var order = function (x) { return (isL ? CLOSED_L : CLOSED_B)[x.status] ? 1 : 0; };
    items.sort(function (a, b) { return order(a) - order(b) || String(a.next || "9").localeCompare(String(b.next || "9")) || b.updated - a.updated; });
    if (!items.length) {
      box.innerHTML = '<p class="empty">' + (q ? "Nothing matches that search." : isL ? "No listings yet. Add one above, or save one from Find houses or the Ad builder." : "No buyers yet. Add the people looking for a house, and matches appear on both sides.") + "</p>";
      return;
    }
    box.innerHTML = items.map(function (x) {
      var other = isL ? db.buyers.filter(function (b) { return matches(b, x); }) : db.listings.filter(function (l) { return matches(x, l); });
      var head, meta, contact;
      if (isL) {
        head = esc(lTitle(x));
        meta = [x.purpose === "Rent" ? "For rent" : "For sale", priceTxt(x), x.owner ? "Owner: " + esc(x.owner) : ""].filter(Boolean).join(" · ");
        contact = contactBtns(x.phone, "Assalam o Alaikum" + (x.owner ? " " + x.owner : "") + ", Adeel Rahman here about your property in " + x.area + ".");
      } else {
        head = esc(x.name || "Buyer") + " — " + (x.purpose === "Rent" ? "rent" : "buy") + " " + esc((x.type || "house").toLowerCase());
        meta = [x.areas ? esc(x.areas) : "Any area", (x.min || x.max) ? (x.min || "?") + "–" + (x.max || "?") + " marla" : "", x.budget ? "up to " + money(x.budget * 1e7) : ""].filter(Boolean).join(" · ");
        contact = contactBtns(x.phone, "Assalam o Alaikum" + (x.name ? " " + x.name : "") + ", Adeel Rahman here.");
      }
      var matchHtml = other.length ? '<details class="match"><summary>' + other.length + " matching " + (isL ? "buyer" : "listing") + (other.length > 1 ? "s" : "") + "</summary><ul>" +
        other.map(function (o) {
          var l = isL ? x : o, b = isL ? o : x;
          var label = isL ? esc(b.name || "Buyer") + (b.budget ? " · up to " + money(b.budget * 1e7) : "") : esc(lTitle(o)) + (priceTxt(o) ? " · " + priceTxt(o) : "");
          var send = b.phone ? '<a class="btn btn--sm btn--wa" href="' + esc(wa(b.phone, listingMsg(l, b.name))) + '" target="_blank" rel="noopener">Send to buyer</a>' : "";
          return "<li><span>" + label + "</span>" + send + "</li>";
        }).join("") + "</ul></details>" : "";
      return '<article class="item"><div class="item__top"><div><div class="item__t">' + head + '</div><div class="item__m">' + meta + "</div></div>" + statusSel(kind, x) + "</div>" +
        (x.notes ? '<div class="item__n">' + esc(x.notes) + "</div>" : "") +
        '<div class="row">' + followPill(x.next) + contact +
        '<button class="btn btn--sm btn--ghost" type="button" data-edit="' + kind + '" data-id="' + x.id + '">Edit</button>' +
        '<button class="btn btn--sm btn--ghost" type="button" data-snooze="' + kind + '" data-id="' + x.id + '">+3 days</button>' +
        '<button class="btn btn--sm btn--ghost" type="button" data-del="' + kind + '" data-id="' + x.id + '">Delete</button></div>' + matchHtml + "</article>";
    }).join("");
  }

  function renderDeals() {
    $("nL").textContent = db.listings.length; $("nB").textContent = db.buyers.length;
    var activeL = db.listings.filter(function (l) { return !CLOSED_L[l.status]; });
    var activeB = db.buyers.filter(function (b) { return !CLOSED_B[b.status]; });
    var value = activeL.reduce(function (s, l) { return s + (l.purpose === "Rent" ? 0 : (parseFloat(l.price) || 0) * 1e7); }, 0);
    var pairs = 0; activeB.forEach(function (b) { activeL.forEach(function (l) { if (matches(b, l)) pairs++; }); });
    var hot = db.listings.filter(function (l) { return l.status === "Offer" || l.status === "Token" || l.status === "Transfer"; }).length;
    var sold = db.listings.filter(function (l) { return l.status === "Sold"; }).length;
    $("dStats").innerHTML = [["Active listings", activeL.length], ["Active buyers", activeB.length], ["Matches", pairs], ["Offer or token", hot], ["Sold", sold], ["Stock value", value ? money(value) : "—"]]
      .map(function (s) { return "<div><span>" + s[0] + "</span><b>" + s[1] + "</b></div>"; }).join("");

    var t = today(), due = [];
    db.listings.forEach(function (l) { if (l.next && l.next <= t && !CLOSED_L[l.status]) due.push({ k: "listings", x: l, label: "🏠 " + lTitle(l) + (l.owner ? " (" + l.owner + ")" : ""), p: l.phone }); });
    db.buyers.forEach(function (b) { if (b.next && b.next <= t && !CLOSED_B[b.status]) due.push({ k: "buyers", x: b, label: "🙋 " + (b.name || "Buyer"), p: b.phone }); });
    var dueBox = $("dDue"), badge = $("dueBadge");
    badge.hidden = !due.length; badge.textContent = due.length;
    dueBox.hidden = !due.length;
    if (due.length) {
      dueBox.innerHTML = "<h2>Follow up today (" + due.length + ")</h2><ul>" + due.map(function (d) {
        return "<li><span>" + esc(d.label) + (d.x.next < t ? ' <span class="pill pill--late">overdue</span>' : "") + '</span><span class="row">' +
          (d.p ? '<a class="btn btn--sm btn--wa" href="' + esc(wa(d.p, "Assalam o Alaikum, Adeel Rahman here, following up.")) + '" target="_blank" rel="noopener">WhatsApp</a>' : "") +
          '<button class="btn btn--sm btn--ghost" type="button" data-snooze="' + d.k + '" data-id="' + d.x.id + '">Done, +3 days</button></span></li>';
      }).join("") + "</ul>";
    }
    renderList("listings"); renderList("buyers");
  }

  function formObj(form) {
    var o = {};
    qa("input,select", form).forEach(function (el) { if (el.name) o[el.name] = el.value.trim(); });
    return o;
  }
  function bindForm(formId, kind, detailsId) {
    var f = $(formId);
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var o = formObj(f);
      if (kind === "listings" && !o.area) { toast("Add the area"); return; }
      if (!o.id) delete o.id;
      saveItem(kind, o);
      f.reset(); f.elements.id.value = "";
      $(detailsId).open = false;
      toast(kind === "listings" ? "Listing saved" : "Buyer saved");
    });
    f.addEventListener("reset", function () { setTimeout(function () { f.elements.id.value = ""; }, 0); });
  }
  bindForm("formL", "listings", "addL");
  bindForm("formB", "buyers", "addB");

  document.addEventListener("change", function (e) {
    var s = e.target.closest("[data-status]");
    if (!s) return;
    var kind = s.getAttribute("data-status"), it = db[kind].find(function (x) { return x.id === s.getAttribute("data-id"); });
    if (it) { it.status = s.value; it.updated = Date.now(); persist(); renderDeals(); toast("Status: " + s.value); }
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-edit],[data-del],[data-snooze]");
    if (!b) return;
    var kind = b.getAttribute("data-edit") || b.getAttribute("data-del") || b.getAttribute("data-snooze");
    var id = b.getAttribute("data-id"), it = db[kind].find(function (x) { return x.id === id; });
    if (!it) return;
    if (b.hasAttribute("data-del")) {
      if (!confirm("Delete this " + (kind === "listings" ? "listing" : "buyer") + "?")) return;
      db[kind] = db[kind].filter(function (x) { return x.id !== id; }); persist(); renderDeals(); return;
    }
    if (b.hasAttribute("data-snooze")) {
      var d = new Date(); d.setDate(d.getDate() + 3); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      it.next = d.toISOString().slice(0, 10); it.updated = Date.now(); persist(); renderDeals(); toast("Next follow-up " + it.next); return;
    }
    var f = $(kind === "listings" ? "formL" : "formB");
    qa("input,select", f).forEach(function (el) { if (el.name && it[el.name] != null) el.value = it[el.name]; });
    showSub(kind);
    $(kind === "listings" ? "addL" : "addB").open = true;
    f.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  function showSub(kind) {
    qa(".subtabs button").forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-sub") === kind); });
    $("sub-listings").hidden = kind !== "listings"; $("sub-buyers").hidden = kind !== "buyers";
  }
  qa(".subtabs button").forEach(function (b) { b.addEventListener("click", function () { showSub(b.getAttribute("data-sub")); }); });
  $("qL").addEventListener("input", function () { renderList("listings"); });
  $("qB").addEventListener("input", function () { renderList("buyers"); });

  function download(name, text, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: type }));
    a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }
  $("bJson").addEventListener("click", function () { download("deal-room-backup-" + today() + ".json", JSON.stringify(db, null, 1), "application/json"); });
  $("bCsv").addEventListener("click", function () {
    var cell = function (v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var rows = [["kind", "status", "purpose", "type", "area / areas", "marla (or from)", "to marla", "price / budget (crore)", "name", "phone", "next follow-up", "notes"]];
    db.listings.forEach(function (l) { rows.push(["listing", l.status, l.purpose, l.type, l.area, l.marla, "", l.price, l.owner, l.phone, l.next, l.notes]); });
    db.buyers.forEach(function (b) { rows.push(["buyer", b.status, b.purpose, b.type, b.areas, b.min, b.max, b.budget, b.name, b.phone, b.next, b.notes]); });
    download("deal-room-" + today() + ".csv", "\ufeff" + rows.map(function (r) { return r.map(cell).join(","); }).join("\n"), "text/csv");
  });
  $("bLoad").addEventListener("change", function () {
    var file = this.files && this.files[0]; if (!file) return;
    var rd = new FileReader();
    rd.onload = function () {
      try {
        var d = JSON.parse(rd.result);
        if (!d || !Array.isArray(d.listings) || !Array.isArray(d.buyers)) throw 0;
        var seen = {};
        ["listings", "buyers"].forEach(function (k) {
          db[k].forEach(function (x) { seen[x.id] = 1; });
          d[k].forEach(function (x) { if (x && x.id && !seen[x.id]) db[k].push(x); });
        });
        persist(); renderDeals(); toast("Backup loaded");
      } catch (e) { toast("That file isn't a Deal Room backup"); }
    };
    rd.readAsText(file);
    this.value = "";
  });

  /* ============================================================ 4. COMMISSION */
  function renderMoney() {
    var kind = segVal("mKind"), out = $("mOut");
    $("mSale").hidden = kind !== "sale"; $("mRent").hidden = kind !== "rent";
    var cell = function (l, v, s) { return "<div><span>" + l + "</span><b>" + v + "</b>" + (s ? "<small>" + s + "</small>" : "") + "</div>"; };
    if (kind === "rent") {
      var rent = parseFloat($("mRentPm").value) || 0, months = parseFloat($("mMonths").value), sides = +$("mRSides").value;
      if (!(months >= 0) || $("mMonths").value === "") { out.innerHTML = cell("Commission", "—", "Enter your months of rent"); return; }
      var per = rent * months;
      out.innerHTML = cell("Per side", money(per)) + cell("Total commission", money(per * sides), sides === 2 ? "tenant and landlord" : "one side") + cell("Yearly rent", money(rent * 12));
      return;
    }
    var p = (parseFloat($("mPrice").value) || 0) * ($("mPUnit").value === "cr" ? 1e7 : 1e5);
    var rate = parseFloat($("mRate").value), sidesS = +$("mSides").value, co = (parseFloat($("mCo").value) || 0) / 100, tok = parseFloat($("mToken").value);
    var html = "";
    if ($("mRate").value !== "" && rate >= 0) {
      var side = p * rate / 100, total = side * sidesS;
      html += cell("Per side", money(side), rate + "% of " + money(p)) + cell("Total commission", money(total), sidesS === 2 ? "buyer and seller" : "one side");
      if (co) html += cell("Co-broker's share", money(total * co), Math.round(co * 100) + "%") ;
      html += cell("Yours", money(total * (1 - co)));
    } else html += cell("Commission", "—", "Enter your rate");
    if ($("mToken").value !== "" && tok >= 0) html += cell("Token (bayana)", money(p * tok / 100), tok + "% of the price") + cell("Balance at transfer", money(p * (1 - tok / 100)));
    out.innerHTML = html;
    try { localStorage.setItem("ar_deals_money_v1", JSON.stringify({ rate: $("mRate").value, token: $("mToken").value, months: $("mMonths").value })); } catch (e) {}
  }
  ["mPrice", "mRate", "mCo", "mToken", "mRentPm", "mMonths"].forEach(function (id) { $(id).addEventListener("input", renderMoney); });
  ["mPUnit", "mSides", "mRSides"].forEach(function (id) { $(id).addEventListener("change", renderMoney); });
  $("mKind").addEventListener("change", renderMoney);

  /* ============================================================ start */
  function start() {
    var md = window.MarketData;
    if (md) {
      $("areaList").innerHTML = md.areas.map(function (a) { return '<option value="' + esc(a.name) + '"></option>'; }).join("") +
        ["DHA Phase 1", "Bahria Town Phase 7", "Bahria Town Phase 8", "G-13", "G-11", "F-10", "F-11", "Gulberg Greens", "Askari 14", "DHA Phase 7", "Johar Town", "Valencia"].map(function (n) { return '<option value="' + n + '"></option>'; }).join("");
    }
    try {
      var f = JSON.parse(localStorage.getItem("ar_deals_find_v1") || "null");
      if (f) { $("fArea").value = f.area || ""; $("fCity").value = f.city || "Islamabad"; $("fType").value = f.type || "House"; $("fSize").value = f.size || 10; $("fUnit").value = f.unit || "marla"; $("fBudget").value = f.budget || ""; $("fFresh").value = f.fresh || "w"; }
      var m = JSON.parse(localStorage.getItem("ar_deals_money_v1") || "null");
      if (m) { $("mRate").value = m.rate || ""; $("mToken").value = m.token || ""; $("mMonths").value = m.months || ""; }
    } catch (e) {}
    load();
    renderFind(); renderAd(); renderMoney(); renderDeals();
    loadFeed();
    var pref = {}; try { pref = JSON.parse(localStorage.getItem(PREF) || "{}"); } catch (e) {}
    var tab = (location.hash || "").replace("#", "") || pref.tab;
    if (/^(find|ad|deals|money)$/.test(tab)) show(tab);
  }
  (function wait(n) { if (window.MarketData || n > 60) start(); else setTimeout(function () { wait(n + 1); }, 50); })(0);
})();
