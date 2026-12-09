/* ============================================================
   ADMIN · TEAM & HIRING — applicants pipeline, leads from the team,
   daily reports and recruiting shortcuts. Reads the same inbox.
   Stages and private notes are kept on this device (localStorage);
   moving someone past "New" also marks the inbox item done.
   ============================================================ */
(function () {
  "use strict";
  var A = window.ADMIN = window.ADMIN || {};
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return A.esc ? A.esc(s) : String(s == null ? "" : s); };
  var STAGE_KEY = "ar-admin-stages";
  var STAGES = [["new", "🆕 New"], ["contacted", "💬 Contacted"], ["trial", "🧪 On trial"], ["hired", "✅ Hired"], ["no", "✖ Not a fit"]];
  var ST = {}; STAGES.forEach(function (s) { ST[s[0]] = s[1]; });
  var view = "apps", items = [], loaded = 0;
  var f = { q: "", stage: "", mission: "", country: "", sort: "new" };

  function stages() { try { return JSON.parse(localStorage.getItem(STAGE_KEY) || "{}"); } catch (e) { return {}; } }
  function setStage(id, patch) {
    var s = stages(); s[id] = Object.assign({}, s[id] || {}, patch, { at: Date.now() });
    try { localStorage.setItem(STAGE_KEY, JSON.stringify(s)); } catch (e) { /* private mode */ }
  }
  function stageOf(it) { var s = stages()[it.id]; return (s && s.stage) || (it.status === "done" ? "contacted" : "new"); }
  function noteOf(it) { var s = stages()[it.id]; return (s && s.note) || ""; }
  function d(it, k) { return (it.data && it.data[k]) || ""; }
  function phoneDigits(v) { var x = String(v || "").replace(/[^\d+]/g, "").replace(/^\+/, "").replace(/^00/, ""); return x.replace(/\D/g, "").length >= 9 ? x : ""; }
  function wa(num, text) { return "https://wa.me/" + num + "?text=" + encodeURIComponent(text); }
  function first(n) { return String(n || "").trim().split(/\s+/)[0] || ""; }
  function day(ms) { var x = new Date(ms); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
  function csv(rows, name) {
    var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    var text = rows.map(function (r) { return r.map(q).join(","); }).join("\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + text], { type: "text/csv" })); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  /* ---------- load ---------- */
  function load() {
    // The live server may file these under "hiring" or "other" depending on its version, so ask for both.
    var body = $("teamBody");
    if (!loaded) body.innerHTML = '<p class="empty">Loading…</p>';
    return Promise.all([A.api("/api/admin/enquiries?site=hiring"), A.api("/api/admin/enquiries?site=other")]).then(function (rs) {
      var seen = {}; items = [];
      rs.forEach(function (r) { (r.items || []).forEach(function (it) { if (!seen[it.id]) { seen[it.id] = 1; items.push(it); } }); });
      items.sort(function (a, b) { return b.created - a.created; });
      loaded = Date.now();
      var fresh = apps().filter(function (it) { return stageOf(it) === "new"; }).length;
      $("teamCount").textContent = fresh || "";
      render();
    }).catch(function (err) { if (A.notice) A.notice(err.message, true); body.innerHTML = '<p class="empty">Couldn\'t load right now. Tap Refresh.</p>'; });
  }
  A.loadTeam = function () { if (!loaded || Date.now() - loaded > 30000) load(); else render(); };
  function apps() { return items.filter(function (it) { return it.kind === "job-signup"; }); }
  function leads() { return items.filter(function (it) { return it.kind === "lead"; }); }
  function reports() { return items.filter(function (it) { return it.kind === "daily-report"; }); }

  function render() {
    document.querySelectorAll("#teamViews [data-view]").forEach(function (b) { b.classList.toggle("is-on", b.dataset.view === view); });
    var html = view === "apps" ? renderApps() : view === "leads" ? renderLeads() : view === "reports" ? renderReports() : renderRecruit();
    $("teamBody").innerHTML = html;
  }

  /* ---------- applicants ---------- */
  function countBy(list, fn) {
    var m = {}; list.forEach(function (it) { [].concat(fn(it)).forEach(function (k) { k = String(k || "").trim() || "Not given"; m[k] = (m[k] || 0) + 1; }); });
    return Object.keys(m).map(function (k) { return { k: k, v: m[k] }; }).sort(function (a, b) { return b.v - a.v; });
  }
  function rowsHTML(list) {
    var max = Math.max.apply(null, list.map(function (x) { return x.v; }).concat([1]));
    return list.length ? list.slice(0, 8).map(function (x) { return '<li><i style="width:' + Math.round(x.v / max * 100) + '%"></i><span>' + esc(x.k) + "</span><b>" + x.v + "</b></li>"; }).join("") : '<li><span class="muted">No data yet</span></li>';
  }
  function filtered() {
    var q = f.q.toLowerCase();
    var list = apps().filter(function (it) {
      if (f.stage && stageOf(it) !== f.stage) return false;
      if (f.mission && d(it, "missions").indexOf(f.mission) < 0 && d(it, "missions").indexOf("All of them") < 0) return false;
      if (f.country && d(it, "country") !== f.country) return false;
      if (q && JSON.stringify([it.name, it.contact, it.data, noteOf(it)]).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    if (f.sort === "old") list.reverse();
    if (f.sort === "name") list.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
    if (f.sort === "hours") list.sort(function (a, b) { return (parseInt(d(b, "hours"), 10) || 0) - (parseInt(d(a, "hours"), 10) || 0); });
    return list;
  }
  function msgs(it) {
    var n = first(it.name), id = d(it, "applicant_id");
    return [
      ["👋 Interview", "Assalam o Alaikum " + n + "! This is Adeel Rahman. Thank you for applying (" + id + "). Are you free for a short WhatsApp call today or tomorrow? What time suits you?"],
      ["🧪 Trial task", "Hi " + n + "! Here's a short paid trial. Today, please apply to 5 English-teaching jobs in Japan for me using my CV and the templates in the Team kit: https://pakistani.luxury/jobs/kit/ Log each one in the tracker and send me the daily report at the end. Thank you!"],
      ["✅ Hired", "Welcome to the team, " + n + "! 🎉 Everything you need is in the Team kit: https://pakistani.luxury/jobs/kit/ (my CV, messages, where to apply, the tracker and the daily report). Your Applicant ID is " + id + ". Please send your first daily report today."],
      ["🙏 Not now", "Hi " + n + ", thank you for applying and for your time. I've chosen other people for now, but I'll keep your details and message you if a place opens up. All the best!"]
    ];
  }
  function appCard(it) {
    var st = stageOf(it), num = phoneDigits(d(it, "whatsapp") || it.contact), note = noteOf(it);
    var rows = [["Missions", d(it, "missions")], ["Languages", d(it, "languages")], ["Experience", d(it, "experience")], ["Hours a day", d(it, "hours")], ["Can start", d(it, "start")],
      ["Expected pay", d(it, "pay") ? d(it, "pay") + " " + d(it, "currency") + " / month" : ""], ["Found us on", d(it, "source")], ["Referred by", d(it, "ref")], ["Email", d(it, "email")]];
    var dl = rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + esc(r[0]) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
    var prof = d(it, "profile"); if (/^https?:\/\//i.test(prof)) dl += '<dt>Profile</dt><dd><a href="' + esc(prof) + '" target="_blank" rel="noopener">' + esc(prof.replace(/^https?:\/\/(www\.)?/, "")) + "</a></dd>";
    var where = [d(it, "city"), d(it, "country")].filter(Boolean).join(", ") || [it.city, it.country].filter(Boolean).join(", ");
    return '<article class="item app' + (st === "new" ? " is-new" : "") + '" data-aid="' + esc(it.id) + '">' +
      '<div class="item__top">' + (st === "new" ? '<span class="dot-new" title="New"></span>' : "") + '<span class="badge badge--hire">' + esc(d(it, "applicant_id") || "Applicant") + "</span><span>" + esc(where) + "</span><span>· " + A.ago(it.created) + "</span>" +
      (d(it, "lang") && d(it, "lang") !== "en" ? "<span>· applied in " + (d(it, "lang") === "ur" ? "Urdu" : "Hindi") + "</span>" : "") + "</div>" +
      '<div class="app__head"><p class="item__name">' + esc(it.name || "No name") + '</p><select class="stage stage--' + st + '" data-stage aria-label="Stage">' + STAGES.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === st ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") + "</select></div>" +
      (it.contact ? '<p class="item__contact">' + esc(it.contact) + "</p>" : "") +
      '<dl class="fields">' + dl + "</dl>" +
      (d(it, "writing_sample") ? '<details class="sample" open><summary>✍️ Writing test</summary><p>' + esc(d(it, "writing_sample")) + "</p></details>" : "") +
      (d(it, "message") ? '<details class="sample"><summary>💬 Why hire me</summary><p>' + esc(d(it, "message")) + "</p></details>" : "") +
      (d(it, "_attachment") ? '<p class="muted">📎 ' + esc(d(it, "_attachment")) + "</p>" : "") +
      '<label class="note">Private note<textarea data-note rows="2" placeholder="Only you see this (saved on this device)">' + esc(note) + "</textarea></label>" +
      '<div class="item__actions">' +
      (num ? msgs(it).map(function (m) { return '<a class="btn btn--' + (m[0].indexOf("Hired") >= 0 ? "wa" : "ghost") + ' btn--sm" target="_blank" rel="noopener" href="' + wa(num, m[1]) + '">' + esc(m[0]) + "</a>"; }).join("") : "") +
      (it.file_key ? '<button type="button" class="btn btn--gold btn--sm" data-file="' + esc(it.id) + '">⬇ CV: ' + esc(it.file_name) + "</button>" : "") +
      "</div></article>";
  }
  function renderApps() {
    var all = apps();
    if (!all.length) return '<div class="card"><h2>No applicants yet</h2><p>Sign-ups from pakistani.luxury/jobs/ appear here, with their writing test and CV. Share the job using the Recruit tab.</p></div>';
    var week = Date.now() - 7 * 864e5, nWeek = all.filter(function (it) { return it.created >= week; }).length;
    var counts = {}; all.forEach(function (it) { var s = stageOf(it); counts[s] = (counts[s] || 0) + 1; });
    var countries = countBy(all, function (it) { return d(it, "country"); });
    var missions = ["Japan teaching jobs", "Mango farmers", "Karachi directors", "Manifestation clients", "Marketing my pages", "German Shepherd stud"];
    var list = filtered();
    return '<div class="kpis kpis--4"><div class="kpi"><strong>' + all.length + '</strong><span>Applicants</span></div><div class="kpi"><strong>' + nWeek + '</strong><span>This week</span></div><div class="kpi"><strong>' + (counts.trial || 0) + '</strong><span>On trial</span></div><div class="kpi"><strong>' + (counts.hired || 0) + "</strong><span>Hired</span></div></div>" +
      '<div class="grid2"><div class="card"><h3>Where sign-ups come from</h3><ul class="rows">' + rowsHTML(countBy(all, function (it) { return d(it, "source"); })) + '</ul></div><div class="card"><h3>Countries</h3><ul class="rows">' + rowsHTML(countries) + "</ul></div></div>" +
      '<div class="tfilters"><input type="search" data-f="q" placeholder="Search name, city, skills, notes…" value="' + esc(f.q) + '" aria-label="Search applicants" />' +
      '<select data-f="mission" aria-label="Mission"><option value="">All missions</option>' + missions.map(function (m) { return "<option" + (f.mission === m ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select>" +
      '<select data-f="country" aria-label="Country"><option value="">All countries</option>' + countries.filter(function (c) { return c.k !== "Not given"; }).map(function (c) { return '<option value="' + esc(c.k) + '"' + (f.country === c.k ? " selected" : "") + ">" + esc(c.k) + " (" + c.v + ")</option>"; }).join("") + "</select>" +
      '<select data-f="sort" aria-label="Sort"><option value="new"' + (f.sort === "new" ? " selected" : "") + '>Newest first</option><option value="old"' + (f.sort === "old" ? " selected" : "") + '>Oldest first</option><option value="hours"' + (f.sort === "hours" ? " selected" : "") + '>Most hours</option><option value="name"' + (f.sort === "name" ? " selected" : "") + ">Name A–Z</option></select></div>" +
      '<div class="bar"><div class="chips"><button type="button" class="chip' + (f.stage ? "" : " is-on") + '" data-fstage="">All <small>' + all.length + "</small></button>" +
      STAGES.map(function (s) { return '<button type="button" class="chip' + (f.stage === s[0] ? " is-on" : "") + '" data-fstage="' + s[0] + '">' + s[1] + (counts[s[0]] ? " <small>" + counts[s[0]] + "</small>" : "") + "</button>"; }).join("") +
      '</div><button type="button" class="btn btn--ghost btn--sm" id="appsCsv" style="margin-left:auto">⬇ Spreadsheet (CSV)</button></div>' +
      '<p class="muted" style="margin:-.4rem 0 .8rem">Showing ' + list.length + " of " + all.length + ". Stages and notes are saved on this device.</p>" +
      '<div class="list">' + (list.length ? list.map(appCard).join("") : '<p class="empty">Nobody matches these filters.</p>') + "</div>";
  }

  /* ---------- leads ---------- */
  var leadType = "";
  function renderLeads() {
    var all = leads();
    if (!all.length) return '<div class="card"><h2>No leads yet</h2><p>Your team sends mango farmers, directors, school contacts and stud owners from the Team kit. They land here with a WhatsApp button.</p></div>';
    var types = countBy(all, function (it) { return d(it, "lead_type"); });
    var list = all.filter(function (it) { return !leadType || d(it, "lead_type") === leadType; });
    return '<div class="bar"><div class="chips"><button type="button" class="chip' + (leadType ? "" : " is-on") + '" data-ltype="">All <small>' + all.length + "</small></button>" +
      types.map(function (t) { return '<button type="button" class="chip' + (leadType === t.k ? " is-on" : "") + '" data-ltype="' + esc(t.k) + '">' + esc(t.k) + " <small>" + t.v + "</small></button>"; }).join("") +
      '</div><button type="button" class="btn btn--ghost btn--sm" id="leadsCsv" style="margin-left:auto">⬇ Spreadsheet (CSV)</button></div><div class="list">' +
      list.map(function (it) {
        var num = phoneDigits(d(it, "phone")), link = d(it, "lead_link");
        var hello = "Assalam o Alaikum " + first(it.name) + "! This is Adeel Ahmed Rahman. " + (d(it, "found_by") ? first(d(it, "found_by")) + " from my team told me about you. " : "") + "Do you have a few minutes to talk?";
        return '<article class="item' + (it.status === "new" ? " is-new" : "") + '"><div class="item__top"><span class="badge badge--hire">' + esc(d(it, "lead_type") || "Lead") + "</span><span>" + esc(d(it, "lead_location")) + "</span><span>· " + A.ago(it.created) + "</span></div>" +
          '<p class="item__name">' + esc(it.name || "No name") + "</p>" + (d(it, "phone") ? '<p class="item__contact">' + esc(d(it, "phone")) + "</p>" : "") +
          (d(it, "lead_details") ? "<p>" + esc(d(it, "lead_details")) + "</p>" : "") +
          '<p class="muted">Found by ' + esc(d(it, "found_by") || "a team member") + (d(it, "found_by_id") ? " (" + esc(d(it, "found_by_id")) + ")" : "") + "</p>" +
          '<div class="item__actions" style="margin-top:.6rem">' + (num ? '<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="' + wa(num, hello) + '">WhatsApp them</a>' : "") +
          (/^https?:\/\//i.test(link) ? '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="' + esc(link) + '">Open link</a>' : "") + "</div></article>";
      }).join("") + "</div>";
  }

  /* ---------- reports ---------- */
  function renderReports() {
    var all = reports();
    if (!all.length) return '<div class="card"><h2>No daily reports yet</h2><p>Your assistants send them from the Team kit. You\'ll see who applied where, every day.</p></div>';
    var people = {}, since = Date.now() - 7 * 864e5;
    all.forEach(function (it) {
      var key = (d(it, "applicant_id") || it.name || "?").toUpperCase();
      var p = people[key] || (people[key] = { name: it.name, id: d(it, "applicant_id"), n: 0, apps: 0, week: 0, last: 0, num: phoneDigits(d(it, "whatsapp") || it.contact) });
      var c = parseInt(d(it, "applications_count"), 10) || 0;
      p.n++; p.apps += c; if (it.created >= since) p.week += c; if (it.created > p.last) p.last = it.created;
    });
    var board = Object.keys(people).map(function (k) { return people[k]; }).sort(function (a, b) { return b.week - a.week || b.apps - a.apps; });
    var weekTotal = board.reduce(function (s, p) { return s + p.week; }, 0), allTotal = board.reduce(function (s, p) { return s + p.apps; }, 0);
    var byDay = {}; all.forEach(function (it) { if (it.created >= Date.now() - 14 * 864e5) { var k = day(it.created); byDay[k] = (byDay[k] || 0) + (parseInt(d(it, "applications_count"), 10) || 0); } });
    var days = []; for (var i = 13; i >= 0; i--) { var k = day(Date.now() - i * 864e5); days.push({ k: k, v: byDay[k] || 0 }); }
    var max = Math.max.apply(null, days.map(function (x) { return x.v; }).concat([1]));
    return '<div class="kpis kpis--4"><div class="kpi"><strong>' + weekTotal + '</strong><span>Applications · 7 days</span></div><div class="kpi"><strong>' + allTotal + '</strong><span>All time</span></div><div class="kpi"><strong>' + board.length + '</strong><span>Assistants reporting</span></div><div class="kpi"><strong>' + all.length + "</strong><span>Reports</span></div></div>" +
      '<div class="card"><h3>Applications per day (14 days)</h3><div class="chart">' + days.map(function (x) { return '<div style="height:' + Math.max(3, Math.round(x.v / max * 100)) + '%" data-label="' + esc(x.k + ": " + x.v) + '"></div>'; }).join("") + "</div></div>" +
      '<div class="card"><h3>Team leaderboard</h3><table class="lbt"><thead><tr><th>Assistant</th><th>7 days</th><th>All time</th><th>Reports</th><th>Last report</th><th></th></tr></thead><tbody>' +
      board.map(function (p) { return "<tr><td><b>" + esc(p.name || "?") + "</b>" + (p.id ? ' <span class="muted">' + esc(p.id) + "</span>" : "") + "</td><td>" + p.week + "</td><td>" + p.apps + "</td><td>" + p.n + "</td><td>" + A.ago(p.last) + "</td><td>" + (p.num ? '<a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="' + wa(p.num, "Hi " + first(p.name) + ", Adeel here. Thanks for your reports! ") + '">WhatsApp</a>' : "") + "</td></tr>"; }).join("") +
      '</tbody></table></div><div class="bar"><h3 style="margin:0">Latest reports</h3><button type="button" class="btn btn--ghost btn--sm" id="repCsv" style="margin-left:auto">⬇ Spreadsheet (CSV)</button></div><div class="list">' +
      all.slice(0, 40).map(function (it) {
        return '<article class="item"><div class="item__top"><span class="badge badge--hire">' + esc(d(it, "date") || day(it.created)) + "</span><span>" + esc(it.name) + (d(it, "applicant_id") ? " · " + esc(d(it, "applicant_id")) : "") + "</span><span>· " + esc(d(it, "hours")) + " h · " + esc(d(it, "day")) + "</span></div>" +
          '<p class="item__name">' + esc(d(it, "applications_count") || "0") + " applications</p>" +
          (d(it, "applications") ? '<details class="sample"><summary>Applications</summary><p>' + esc(d(it, "applications")).replace(/\n/g, "<br>") + "</p></details>" : "") +
          (d(it, "replies") ? '<details class="sample" open><summary>Replies &amp; leads</summary><p>' + esc(d(it, "replies")).replace(/\n/g, "<br>") + "</p></details>" : "") +
          (d(it, "marketing") ? '<details class="sample"><summary>Marketing</summary><p>' + esc(d(it, "marketing")).replace(/\n/g, "<br>") + "</p></details>" : "") +
          (d(it, "notes") ? '<p class="muted">❓ ' + esc(d(it, "notes")) + "</p>" : "") + "</article>";
      }).join("") + "</div>";
  }

  /* ---------- recruit ---------- */
  function renderRecruit() {
    var srcs = [["linkedin", "LinkedIn"], ["fiverr", "Fiverr"], ["upwork", "Upwork"], ["facebook", "Facebook"], ["whatsapp", "WhatsApp"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["rozee", "Rozee.pk"], ["indeed", "Indeed"], ["telegram", "Telegram"]];
    return '<div class="card"><h2>Share the job</h2><p>Each link tells you which site a sign-up came from (see "Where sign-ups come from" on the Applicants tab). Tap to copy.</p><div class="linkgrid">' +
      srcs.map(function (s) { var u = "https://pakistani.luxury/jobs/?src=" + s[0]; return '<button type="button" class="chip" data-copylink="' + u + '">' + s[1] + "</button>"; }).join("") +
      '</div><div class="item__actions" style="margin-top:1rem"><a class="btn btn--wa btn--sm" target="_blank" rel="noopener" href="https://wa.me/?text=' + encodeURIComponent("Work from home, paid monthly 💼 I'm hiring remote assistants. Sign up in 2 minutes: https://pakistani.luxury/jobs/?src=whatsapp") + '">Post on WhatsApp</a>' +
      '<a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent("https://pakistani.luxury/jobs/?src=linkedin") + '">Post on LinkedIn</a></div></div>' +
      '<div class="grid2"><div class="card"><h3>📣 Ready-made job ads</h3><p class="muted">LinkedIn, Facebook, Urdu and Hindi posts, an Upwork job post, a Rozee.pk ad and one-tap candidate searches.</p><div class="item__actions" style="margin-top:.8rem"><a class="btn btn--gold btn--sm" href="../jobs/kit/#recruit" target="_blank" rel="noopener">Open the recruiting kit</a></div></div>' +
      '<div class="card"><h3>📄 Your CV</h3><p class="muted">Four versions with PDFs: teacher, actor, business and full.</p><div class="item__actions" style="margin-top:.8rem"><a class="btn btn--gold btn--sm" href="../cv/" target="_blank" rel="noopener">Open CV</a><button type="button" class="btn btn--ghost btn--sm" data-copylink="https://pakistani.luxury/cv/?for=teacher">Copy teacher CV link</button><button type="button" class="btn btn--ghost btn--sm" data-copylink="https://pakistani.luxury/cv/?for=actor">Copy actor CV link</button></div></div>' +
      '<div class="card"><h3>🔎 Find people now</h3><div class="item__actions"><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.linkedin.com/search/results/people/?keywords=virtual%20assistant%20pakistan">LinkedIn · Pakistan</a><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.linkedin.com/search/results/people/?keywords=virtual%20assistant%20india">LinkedIn · India</a><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.upwork.com/nx/search/talent/?q=job%20application%20assistant">Upwork</a><a class="btn btn--ghost btn--sm" target="_blank" rel="noopener" href="https://www.fiverr.com/search/gigs?query=job%20application%20assistant">Fiverr</a></div></div>' +
      '<div class="card"><h3>🧰 Team kit</h3><p class="muted">Send this to everyone you hire: cover letters, where to apply, the tracker, leads and the daily report.</p><div class="item__actions" style="margin-top:.8rem"><button type="button" class="btn btn--gold btn--sm" data-copylink="https://pakistani.luxury/jobs/kit/">Copy Team kit link</button></div></div></div>';
  }

  /* ---------- events ---------- */
  var team = $("team");
  if (!team) return;
  $("teamViews").addEventListener("click", function (e) { var b = e.target.closest("[data-view]"); if (b) { view = b.dataset.view; render(); } });
  $("teamRefresh").addEventListener("click", load);
  var qTimer;
  team.addEventListener("input", function (e) {
    var t = e.target;
    if (t.matches("[data-f=q]")) { f.q = t.value; clearTimeout(qTimer); qTimer = setTimeout(function () { var pos = t.selectionStart; render(); var n = document.querySelector("#teamBody [data-f=q]"); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (er) { /* ok */ } } }, 250); }
  });
  team.addEventListener("change", function (e) {
    var t = e.target, card = t.closest("[data-aid]");
    if (t.matches("[data-f]") && t.dataset.f !== "q") { f[t.dataset.f] = t.value; render(); return; }
    if (t.matches("[data-stage]") && card) {
      var id = card.dataset.aid, it = items.filter(function (x) { return x.id === id; })[0];
      setStage(id, { stage: t.value });
      if (it && t.value !== "new" && it.status === "new") A.api("/api/admin/enquiries/" + id, { method: "POST", json: { status: "done" } }).then(function () { it.status = "done"; if (A.refreshInbox) A.refreshInbox(); }).catch(function () {});
      if (it && t.value === "new" && it.status === "done") A.api("/api/admin/enquiries/" + id, { method: "POST", json: { status: "new" } }).then(function () { it.status = "new"; }).catch(function () {});
      if (A.notice) A.notice("Moved to " + ST[t.value].replace(/^\S+\s/, ""));
      $("teamCount").textContent = apps().filter(function (x) { return stageOf(x) === "new"; }).length || "";
      render(); return;
    }
    if (t.matches("[data-note]") && card) { setStage(card.dataset.aid, { note: t.value }); if (A.notice) A.notice("Note saved"); }
  });
  team.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-fstage]"))) { f.stage = b.dataset.fstage; render(); return; }
    if ((b = e.target.closest("[data-ltype]"))) { leadType = b.dataset.ltype; render(); return; }
    if ((b = e.target.closest("[data-copylink]"))) {
      var u = b.dataset.copylink;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { if (A.notice) A.notice("Copied: " + u); }, function () { window.prompt("Copy this link:", u); });
      return;
    }
    if (e.target.closest("#appsCsv")) {
      csv([["Date", "Applicant ID", "Name", "WhatsApp", "Email", "Country", "City", "Missions", "Languages", "Experience", "Hours", "Start", "Expected pay", "Currency", "Source", "Referred by", "Profile", "Stage", "Note", "Writing test", "Why hire"]].concat(filtered().map(function (it) {
        return [day(it.created), d(it, "applicant_id"), it.name, d(it, "whatsapp"), d(it, "email"), d(it, "country"), d(it, "city"), d(it, "missions"), d(it, "languages"), d(it, "experience"), d(it, "hours"), d(it, "start"), d(it, "pay"), d(it, "currency"), d(it, "source"), d(it, "ref"), d(it, "profile"), ST[stageOf(it)].replace(/^\S+\s/, ""), noteOf(it), d(it, "writing_sample"), d(it, "message")];
      })), "applicants-" + day(Date.now()) + ".csv");
      return;
    }
    if (e.target.closest("#leadsCsv")) {
      csv([["Date", "Type", "Name", "Phone", "Location", "Link", "Details", "Found by", "Found by ID"]].concat(leads().map(function (it) {
        return [day(it.created), d(it, "lead_type"), it.name, d(it, "phone"), d(it, "lead_location"), d(it, "lead_link"), d(it, "lead_details"), d(it, "found_by"), d(it, "found_by_id")];
      })), "leads-" + day(Date.now()) + ".csv");
      return;
    }
    if (e.target.closest("#repCsv")) {
      csv([["Date", "Name", "Applicant ID", "Hours", "Applications sent", "Applications", "Replies", "Marketing", "People invited", "Day", "Notes"]].concat(reports().map(function (it) {
        return [d(it, "date") || day(it.created), it.name, d(it, "applicant_id"), d(it, "hours"), d(it, "applications_count"), d(it, "applications"), d(it, "replies"), d(it, "marketing"), d(it, "recruits"), d(it, "day"), d(it, "notes")];
      })), "daily-reports-" + day(Date.now()) + ".csv");
    }
  });
  // Count new applicants on the tab as soon as the admin is signed in.
  setTimeout(function () { if (A.api && !$("tabs").hidden) load(); }, 1500);
})();
