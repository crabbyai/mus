/* Teacher pages (English /teacher/ and Japanese /teacher/ja/):
   school search · free level test · L/R pronunciation trainer · 和製英語 search
   · Japan-time lesson planner · plan picker · booking form (WhatsApp + private inbox). */
(function () {
  "use strict";
  var JA = (document.documentElement.lang || "").slice(0, 2) === "ja";
  var WA = "16134083945";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(ev, p) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, p || {})); } catch (e) {} }
  function wa(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text); }
  var S = JA ? {
    q: "問題", of: " / ", next: "次へ", start: "テストを始める", again: "もう一度", book: "この結果で無料体験を予約", share: "結果をシェア",
    level: "あなたのレベル", eiken: "英検の目安", toeic: "TOEIC L&R の目安", ok: "正解！", no: "正解は：", score: "正解数",
    play: "▶ 音声を聞く", again2: "🔁 もう一度", both: "両方を聞く", say: "🎤 言ってみる", listen: "どちらが聞こえましたか？",
    right: "正解！ 🎉", wrong: "おしい！ 正解は ", streak: "連続正解", total: "スコア", noTts: "このブラウザでは音声が使えません。Chrome か Safari でお試しください。",
    sayThis: "この単語を言ってください：", heard: "聞き取った言葉：", micNo: "マイクが使えません。", great: "完璧です！ 🎉", tryAgain: "もう一度どうぞ。",
    you: "あなたの時間", jst: "日本時間 (JST)", now: "現在",
    err: "お名前と連絡先（WhatsApp番号またはメール）を入力してください。", errC: "WhatsApp番号（8桁以上）またはメールアドレスを入力してください。",
    hello: "こんにちは、アディール先生。英語レッスンを希望します。", name: "お名前", contact: "連絡先", who: "受講者", goal: "目標", lvl: "レベル", times: "希望時間帯", plan: "プラン", test: "レベルテスト",
    copied: "コピーしました", none: "見つかりませんでした"
  } : {
    q: "Question", of: " of ", next: "Next", start: "Start the test", again: "Take it again", book: "Book a free trial with this result", share: "Share my result",
    level: "Your level", eiken: "Eiken (approx.)", toeic: "TOEIC L&R (approx.)", ok: "Correct!", no: "Answer: ", score: "Score",
    play: "▶ Play a word", again2: "🔁 Hear it again", both: "Hear both", say: "🎤 Say it", listen: "Which word did you hear?",
    right: "Correct! 🎉", wrong: "Not quite. It was ", streak: "Streak", total: "Score", noTts: "Audio isn't available in this browser. Try Chrome or Safari.",
    sayThis: "Say this word:", heard: "I heard:", micNo: "The microphone isn't available.", great: "Perfect! 🎉", tryAgain: "Try once more.",
    you: "Your time", jst: "Japan time (JST)", now: "Now",
    err: "Please add your name and a WhatsApp number or email.", errC: "Please enter a WhatsApp number (8+ digits) or an email address.",
    hello: "Hello Adeel, I'd like English lessons. 英語レッスンを希望します。", name: "Name", contact: "Contact", who: "I am", goal: "Goal", lvl: "Level", times: "Preferred times", plan: "Plan", test: "Level test",
    copied: "Copied", none: "No matches"
  };

  /* ---------- 1. school search (English page) ---------- */
  var sq = $("#sq");
  if (sq) sq.addEventListener("input", function () {
    var t = sq.value.trim().toLowerCase();
    $$("#schoolList li").forEach(function (li) { li.hidden = !!t && li.textContent.toLowerCase().indexOf(t) < 0; });
  });

  /* ---------- 2. live Japan time ---------- */
  function fmt(tz, o) { try { return new Intl.DateTimeFormat(JA ? "ja-JP" : "en-GB", Object.assign({ timeZone: tz }, o)).format(new Date()); } catch (e) { return ""; } }
  var myTz = (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return ""; } })();
  function tick() {
    var t = fmt("Asia/Tokyo", { hour: "2-digit", minute: "2-digit" });
    $$(".js-jst").forEach(function (el) { el.textContent = t; });
    var c = $("#clocks");
    if (c) c.innerHTML =
      '<div class="clock"><small>' + S.jst + '</small><b>' + esc(t) + '</b><span>' + esc(fmt("Asia/Tokyo", { weekday: "long", month: "short", day: "numeric" })) + "</span></div>" +
      (myTz && myTz !== "Asia/Tokyo" ? '<div class="clock"><small>' + S.you + '</small><b>' + esc(fmt(myTz, { hour: "2-digit", minute: "2-digit" })) + '</b><span>' + esc(myTz.replace(/_/g, " ")) + "</span></div>" : "");
  }
  tick(); setInterval(tick, 30000);
  /* popular lesson times in JST → the visitor's own time */
  var slots = $("#slots");
  if (slots && myTz) {
    $$("tr[data-jst]", slots).forEach(function (tr) {
      var h = +tr.getAttribute("data-jst"), d = new Date(), now = new Date();
      /* build today's date at h:00 JST: JST is UTC+9 all year */
      d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), h - 9, 0));
      var cell = tr.querySelector(".js-mine");
      if (cell) cell.textContent = new Intl.DateTimeFormat(JA ? "ja-JP" : "en-GB", { timeZone: myTz, hour: "2-digit", minute: "2-digit", weekday: "short" }).format(d);
    });
    var th = $(".js-mine-h"); if (th) th.textContent = S.you + " · " + myTz.replace(/_/g, " ");
  }

  /* ---------- 3. free level test ---------- */
  var QS = [
    ["I ___ from Japan.", ["am", "is", "are"], 0, "A1"],
    ["She ___ two brothers.", ["have", "has", "having"], 1, "A1"],
    ["What time ___ it now?", ["is", "does", "are"], 0, "A1"],
    ["I ___ to Kyoto last summer.", ["go", "went", "have gone"], 1, "A2"],
    ["This bag is ___ than that one.", ["more cheap", "cheaper", "cheapest"], 1, "A2"],
    ["We ___ dinner when the phone rang.", ["had", "were having", "have"], 1, "A2"],
    ["If it rains tomorrow, we ___ at home.", ["stay", "will stay", "would stay"], 1, "B1"],
    ["I've lived in Osaka ___ 2019.", ["for", "since", "from"], 1, "B1"],
    ["The meeting was ___ because the manager was sick.", ["put off", "put on", "put up"], 0, "B1"],
    ["If I ___ more time, I would study abroad.", ["have", "had", "will have"], 1, "B2"],
    ["She suggested ___ the train instead.", ["to take", "taking", "take"], 1, "B2"],
    ["By next March, I ___ here for ten years.", ["will work", "will have worked", "am working"], 1, "B2"],
    ["No sooner ___ arrived than it started to rain.", ["I had", "had I", "did I"], 1, "C1"],
    ["The new rules could ___ affect small businesses.", ["adversely", "adverse", "adversity"], 0, "C1"],
    ["His explanation was so ___ that nobody could follow it.", ["convoluted", "concise", "candid"], 0, "C1"]
  ];
  var LV = {
    A1: { e: "5級 – 4級", t: "120 – 220", en: "Beginner: build everyday phrases, phonics and confidence.", ja: "入門：日常フレーズ・フォニックス・自信づくりから。" },
    A2: { e: "3級 – 準2級", t: "225 – 545", en: "Elementary: past tense, questions and short conversations.", ja: "初級：過去形・質問・短い会話の練習を。" },
    B1: { e: "2級", t: "550 – 780", en: "Intermediate: speak in longer answers and explain opinions.", ja: "中級：長めの回答と意見を説明する力を。" },
    B2: { e: "準1級", t: "785 – 940", en: "Upper-intermediate: discussions, meetings and study abroad.", ja: "中上級：ディスカッション・会議・留学準備へ。" },
    C1: { e: "1級", t: "945 – 990", en: "Advanced: polish nuance, presentations and academic writing.", ja: "上級：ニュアンス・プレゼン・アカデミックライティングを磨く。" }
  };
  var lt = $("#lt");
  if (lt) {
    var qi = 0, right = 0, busy = false;
    function shuffle(a) { return a.map(function (x, i) { return [Math.random(), x, i]; }).sort(function (p, q) { return p[0] - q[0]; }).map(function (p) { return p[2]; }); }
    function level(n) { return n <= 3 ? "A1" : n <= 6 ? "A2" : n <= 9 ? "B1" : n <= 12 ? "B2" : "C1"; }
    function result(n) {
      var L = level(n), d = LV[L];
      store("teach_level", { lvl: L, n: n, at: Date.now() });
      ga("teacher_level_test", { level: L, score: n });
      lt.innerHTML = '<div class="lt__res" aria-live="polite"><small class="k">' + S.level + '</small><div class="big">' + L + '</div><p>' + S.score + ": <b>" + n + "/15</b></p>" +
        "<dl><div><dt>CEFR</dt><dd>" + L + "</dd></div><div><dt>" + S.eiken + "</dt><dd>" + d.e + "</dd></div><div><dt>" + S.toeic + "</dt><dd>" + d.t + "</dd></div></dl>" +
        "<p>" + esc(JA ? d.ja : d.en) + "</p>" +
        '<div class="row"><a class="pill pill--red" href="#contact" id="ltBook">📚 ' + S.book + '</a><button type="button" class="pill" id="ltShare">📤 ' + S.share + '</button><button type="button" class="pill" id="ltAgain">🔁 ' + S.again + "</button></div></div>";
      fillLevel(L, n);
      $("#ltAgain").onclick = function () { qi = 0; right = 0; ask(); };
      $("#ltShare").onclick = function () {
        var t = (JA ? "英語レベルテストの結果：" : "My English level test result: ") + L + " (" + n + "/15). " + location.href.split("#")[0] + "#test";
        if (navigator.share) navigator.share({ text: t }).catch(function () {});
        else window.open(wa(t), "_blank", "noopener");
      };
    }
    function ask() {
      if (qi >= QS.length) return result(right);
      var q = QS[qi], order = shuffle(q[1]);
      lt.innerHTML = '<div class="lt__meta"><span>' + S.q + " " + (qi + 1) + S.of + QS.length + "</span><span>" + q[3] + '</span></div><div class="lt__bar"><i style="width:' + (qi / QS.length * 100) + '%"></i></div>' +
        '<p class="lt__q">' + esc(q[0]).replace("___", "<u>&nbsp;</u>") + '</p><div class="opts" role="group">' +
        order.map(function (i) { return '<button type="button" class="opt" data-i="' + i + '">' + esc(q[1][i]) + "</button>"; }).join("") + '</div><p class="pr__msg" aria-live="polite"></p>';
      busy = false;
      var first = $(".opt", lt); if (first && qi > 0) first.focus({ preventScroll: true });
    }
    lt.addEventListener("click", function (e) {
      var b = e.target.closest(".opt"); if (!b || busy) return;
      busy = true;
      var q = QS[qi], i = +b.getAttribute("data-i"), good = i === q[2];
      if (good) right++;
      b.classList.add(good ? "ok" : "no");
      if (!good) $$(".opt", lt).forEach(function (o) { if (+o.getAttribute("data-i") === q[2]) o.classList.add("ok"); });
      $(".pr__msg", lt).textContent = good ? S.ok : S.no + q[1][q[2]];
      setTimeout(function () { qi++; ask(); }, good ? 550 : 1300);
    });
    var go = $("#ltGo");
    if (go) go.addEventListener("click", function () { ga("teacher_level_start"); ask(); });
    var prev = store("teach_level");
    if (prev && prev.lvl && $("#ltPrev")) $("#ltPrev").textContent = (JA ? "前回の結果：" : "Last result: ") + prev.lvl + " (" + prev.n + "/15)";
  }
  function fillLevel(L, n) {
    var sel = $("#b-level"); if (sel) sel.value = L;
    var h = $("#b-test"); if (h) h.value = L + " (" + n + "/15)";
  }
  (function () { var p = store("teach_level"); if (p && p.lvl) fillLevel(p.lvl, p.n); })();

  /* ---------- 4. pronunciation trainer ---------- */
  var SETS = {
    "L / R": [["light", "right"], ["lice", "rice"], ["glass", "grass"], ["fly", "fry"], ["collect", "correct"], ["play", "pray"], ["lock", "rock"], ["long", "wrong"], ["lead", "read"], ["cloud", "crowd"], ["alive", "arrive"], ["belly", "berry"]],
    "TH / S": [["think", "sink"], ["thank", "sank"], ["mouth", "mouse"], ["path", "pass"], ["thick", "sick"], ["worth", "worse"]],
    "V / B": [["very", "berry"], ["vote", "boat"], ["vest", "best"], ["van", "ban"], ["curve", "curb"], ["vase", "base"]],
    "F / H": [["fall", "hall"], ["fold", "hold"], ["fair", "hair"], ["feel", "heel"], ["fat", "hat"], ["fire", "hire"]],
    "SH / S": [["she", "see"], ["shoe", "sue"], ["sheet", "seat"], ["shell", "sell"], ["ship", "sip"]]
  };
  var TIPS = {
    "L / R": { en: "L: touch the tip of your tongue to the ridge behind your top teeth. R: pull the tongue back and don't let it touch anything; round your lips a little.", ja: "L：舌先を上の前歯の裏の歯ぐきにつけます。R：舌をどこにもつけずに奥へ引き、唇を少し丸めます。" },
    "TH / S": { en: "TH: put the tip of your tongue lightly between your teeth and blow. S: keep the tongue behind the teeth.", ja: "TH：舌先を上下の歯で軽くはさみ、息を出します。S：舌は歯の裏に。" },
    "V / B": { en: "V: touch your top teeth to your bottom lip and let it buzz. B: close both lips, then open.", ja: "V：上の歯を下唇に当てて震わせます。B：両唇を閉じてから開きます。" },
    "F / H": { en: "F: top teeth on the bottom lip, then blow. H: open mouth, just breathe out.", ja: "F：上の歯を下唇に当てて息を出します。H：口を開けて息だけを出します。" },
    "SH / S": { en: "SH: round your lips and pull the tongue back a little (like \"shh!\"). S: smile, tongue forward.", ja: "SH：唇を丸めて舌を少し後ろへ（「シーッ」の形）。S：口を横に引き、舌は前に。" }
  };
  var pr = $("#pr");
  if (pr) {
    var tts = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    var set = "L / R", cur = null, target = "", score = store("teach_pron") || { right: 0, total: 0, best: 0 }, streak = 0, voice = null;
    function pickVoice() {
      if (!tts) return;
      var vs = speechSynthesis.getVoices() || [];
      voice = vs.filter(function (v) { return /^en[-_](CA|US)/i.test(v.lang); })[0] || vs.filter(function (v) { return /^en/i.test(v.lang); })[0] || null;
    }
    if (tts) { pickVoice(); try { speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; } }
    function speak(w, rate) {
      if (!tts) return;
      try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(w); u.lang = voice ? voice.lang : "en-US"; if (voice) u.voice = voice; u.rate = rate || 0.8; speechSynthesis.speak(u); } catch (e) {}
    }
    var setsEl = $("#prSets");
    setsEl.innerHTML = Object.keys(SETS).map(function (k) { return '<button type="button" aria-pressed="' + (k === set) + '">' + k + "</button>"; }).join("");
    setsEl.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      set = b.textContent; $$("button", setsEl).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      $("#prTip").textContent = TIPS[set][JA ? "ja" : "en"]; newRound(false); ga("teacher_pron_set", { set: set });
    });
    $("#prTip").textContent = TIPS[set][JA ? "ja" : "en"];
    function paintScore() { $("#prScore").innerHTML = S.total + ": <b>" + score.right + "/" + score.total + "</b> · " + S.streak + ": <b>" + streak + "</b>"; }
    function newRound(play) {
      var list = SETS[set]; cur = list[Math.floor(Math.random() * list.length)];
      target = cur[Math.random() < 0.5 ? 0 : 1];
      var order = Math.random() < 0.5 ? cur : [cur[1], cur[0]];
      $("#prPair").innerHTML = order.map(function (w) { return '<button type="button" data-w="' + w + '">' + w + "</button>"; }).join("");
      $("#prMsg").textContent = S.listen;
      if (play) speak(target);
    }
    $("#prPair").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || !target) return;
      var good = b.getAttribute("data-w") === target;
      score.total++; if (good) { score.right++; streak++; score.best = Math.max(score.best, streak); } else streak = 0;
      store("teach_pron", score);
      $$("#prPair button").forEach(function (x) { if (x.getAttribute("data-w") === target) x.classList.add("ok"); else if (x === b) x.classList.add("no"); });
      $("#prMsg").textContent = good ? S.right : S.wrong + "“" + target + "”";
      paintScore(); ga("teacher_pron_answer", { ok: good, set: set });
      var t = target; target = "";
      setTimeout(function () { newRound(true); }, good ? 900 : 1600);
      if (!good) speak(t);
    });
    $("#prPlay").addEventListener("click", function () { if (!target) newRound(false); speak(target); });
    $("#prBoth").addEventListener("click", function () { if (!cur) return; speak(cur[0] + "... " + cur[1], 0.7); });
    var sayBtn = $("#prSay");
    if (Rec && sayBtn) {
      sayBtn.hidden = false;
      sayBtn.addEventListener("click", function () {
        if (!cur) newRound(false);
        var word = cur[Math.random() < 0.5 ? 0 : 1];
        $("#prMsg").textContent = S.sayThis + " “" + word + "”";
        try {
          var r = new Rec(); r.lang = "en-US"; r.maxAlternatives = 5; r.interimResults = false;
          r.onresult = function (ev) {
            var alts = [].slice.call(ev.results[0]).map(function (a) { return a.transcript.trim().toLowerCase(); });
            var hit = alts.some(function (a) { return a.split(/\s+/).indexOf(word) >= 0; });
            $("#prMsg").textContent = S.heard + " “" + (alts[0] || "…") + "” · " + (hit ? S.great : S.tryAgain);
            ga("teacher_pron_say", { ok: hit });
          };
          r.onerror = function () { $("#prMsg").textContent = S.micNo; };
          r.start();
        } catch (e) { $("#prMsg").textContent = S.micNo; }
      });
    }
    if (!tts) { $("#prMsg").textContent = S.noTts; $("#prPlay").disabled = true; $("#prBoth").disabled = true; }
    newRound(false); paintScore();
  }

  /* ---------- 5. 和製英語 search + listen ---------- */
  var ws = $("#ws"), wl = $("#wl");
  if (ws && wl) {
    ws.addEventListener("input", function () {
      var t = ws.value.trim().toLowerCase(), n = 0;
      $$("li", wl).forEach(function (li) { var hit = !t || li.textContent.toLowerCase().indexOf(t) >= 0; li.hidden = !hit; if (hit) n++; });
      $("#wsN").textContent = n ? "" : S.none;
    });
    wl.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-say]"); if (!b || !("speechSynthesis" in window)) return;
      try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(b.getAttribute("data-say")); u.lang = "en-US"; u.rate = 0.85; speechSynthesis.speak(u); } catch (er) {}
    });
    if (!("speechSynthesis" in window)) $$("button[data-say]", wl).forEach(function (b) { b.hidden = true; });
  }

  /* ---------- 6. plan picker → booking form ---------- */
  document.addEventListener("click", function (e) {
    var a = e.target.closest("[data-plan]"); if (!a) return;
    var p = $("#b-plan"); if (p) p.value = a.getAttribute("data-plan");
    var g = a.getAttribute("data-goal"), gs = $("#b-goal"); if (g && gs) gs.value = g;
    ga("teacher_plan_pick", { plan: a.getAttribute("data-plan") });
  });
  /* links from other pages (e.g. the Eiken practice page) can preselect: ?plan=Exam%20course&goal=Eiken%20%2F%20英検 */
  try {
    var qp = new URLSearchParams(location.search);
    [["plan", "#b-plan"], ["goal", "#b-goal"], ["level", "#b-level"]].forEach(function (x) {
      var v = qp.get(x[0]), el = $(x[1]); if (!v || !el) return;
      for (var i = 0; i < el.options.length; i++) if ((el.options[i].value || el.options[i].text) === v) { el.selectedIndex = i; break; }
    });
    /* the 30-question level test page passes its result, e.g. ?level=B1&test=B1%20(18%2F30) */
    var tv = qp.get("test"), th = $("#b-test");
    if (tv && th && /^[A-C][12]\b[\w ()\/.-]{0,40}$/.test(tv)) th.value = tv + " · level test";
  } catch (e) {}

  /* ---------- 7. booking form ---------- */
  var f = $("#tform");
  if (f) {
    var err = $("#b-err");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = f.elements.name, contact = f.elements.contact, bad = [];
      [name, contact].forEach(function (el) { el.removeAttribute("aria-invalid"); });
      if (!name.value.trim()) bad.push(name);
      var c = contact.value.trim(), digits = c.replace(/\D/g, "");
      if (!c || !(digits.length >= 8 || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c))) bad.push(contact);
      if (bad.length) {
        e.stopPropagation();   // keep the inbox from saving an incomplete request
        bad.forEach(function (el) { el.setAttribute("aria-invalid", "true"); });
        err.textContent = !name.value.trim() || !c ? S.err : S.errC; bad[0].focus(); return;
      }
      err.textContent = "";
      var d = new FormData(f), times = d.getAll("times").join(", ");
      var msg = S.hello + "\n" + S.name + ": " + d.get("name") + "\n" + S.contact + ": " + d.get("contact") + "\n" + S.who + ": " + d.get("who") + "\n" + S.goal + ": " + d.get("goal") +
        (d.get("plan") ? "\n" + S.plan + ": " + d.get("plan") : "") + (d.get("level") ? "\n" + S.lvl + ": " + d.get("level") : "") + (d.get("test_result") ? "\n" + S.test + ": " + d.get("test_result") : "") +
        (times ? "\n" + S.times + ": " + times : "") + (d.get("msg") ? "\n" + d.get("msg") : "");
      var link = wa(msg);
      ga("teacher_booking", { goal: d.get("goal"), plan: d.get("plan") || "" });
      store("teach_booked", { at: Date.now(), name: d.get("name") });
      window.open(link, "_blank", "noopener");
      var ok = $("#b-ok");
      if (ok) { ok.hidden = false; f.hidden = true; var w = $("#b-wa"); if (w) w.href = link; ok.focus(); }
    });
    var again = $("#b-new");
    if (again) again.addEventListener("click", function () { $("#b-ok").hidden = true; f.hidden = false; });
  }
})();
