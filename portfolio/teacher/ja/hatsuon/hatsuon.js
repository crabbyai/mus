/* 英語の発音練習 — listening test (minimal pairs), speaking check, weak-sound ranking, audio.
   Sounds and word pairs come from the static cards built by scripts/build_hatsuon_ja.py. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(ev, p) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, p || {})); } catch (e) {} }
  function rnd(n) { return Math.floor(Math.random() * n); }

  /* ---------- voice ---------- */
  var TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window, voice = null, slow = false;
  function pick() {
    var vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    voice = vs.filter(function (v) { return /Google US English|Samantha|Aria|Jenny/i.test(v.name); })[0] || vs.filter(function (v) { return /en-US/i.test(v.lang); })[0] || vs[0] || null;
  }
  if (TTS) { pick(); try { speechSynthesis.addEventListener("voiceschanged", pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; } }
  function say(t, rate) {
    if (!TTS || !t) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US"; u.rate = rate || (slow ? 0.6 : 0.85); speechSynthesis.speak(u); } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-say]"); if (!b) return;
    say(b.getAttribute("data-say"), parseFloat(b.getAttribute("data-rate")) || 0);
  });
  if (!TTS) $$(".mini[data-say], .lnk[data-say]").forEach(function (b) { b.disabled = true; });

  /* ---------- data from the page ---------- */
  var SOUNDS = $$(".snd").map(function (el) {
    return { id: el.getAttribute("data-s"), name: el.getAttribute("data-name"), pairs: $$(".pairs li", el).map(function (li) {
      var sm = $$("small", li);
      return { a: li.getAttribute("data-a"), b: li.getAttribute("data-b"), aj: sm[0] ? sm[0].textContent : "", bj: sm[1] ? sm[1].textContent : "" };
    }) };
  });
  var BY = {}; SOUNDS.forEach(function (s) { BY[s.id] = s; });
  var box = $("#hq"), chipsEl = $("#hqSets");
  if (!box || !SOUNDS.length) return;
  var INTRO = box.innerHTML, stats = store("hatsuon_stats") || {}, set = "mix", Q = null, SP = null;
  var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;

  function intro() {
    Q = null; box.innerHTML = INTRO;
    var sp = $('[data-h="speak"]', box); if (sp) sp.hidden = !Rec;
    var st = $('[data-h="start"]', box); if (st && !TTS) st.disabled = true;
    var nt = $("#hqNoTts"); if (nt) nt.hidden = TTS;
  }
  function pickSet(id) {
    set = BY[id] ? id : "mix";
    $$("[data-set]", chipsEl).forEach(function (c) { c.setAttribute("aria-pressed", String(c.getAttribute("data-set") === set)); });
  }
  function weight(s) { var st = stats[s.id]; return !st || st.t < 3 ? 1.5 : 1 + 2 * (1 - st.r / st.t); }
  function pickSound() {
    if (set !== "mix") return BY[set];
    var tot = 0; SOUNDS.forEach(function (s) { tot += weight(s); });
    var x = Math.random() * tot;
    for (var i = 0; i < SOUNDS.length; i++) { x -= weight(SOUNDS[i]); if (x <= 0) return SOUNDS[i]; }
    return SOUNDS[SOUNDS.length - 1];
  }
  function rows() {
    return SOUNDS.filter(function (s) { return stats[s.id] && stats[s.id].t; }).map(function (s) {
      var st = stats[s.id]; return { s: s, t: st.t, pc: Math.round(st.r / st.t * 100) };
    }).sort(function (x, y) { return x.pc - y.pc || y.t - x.t; });
  }
  function weakest() { var r = rows()[0]; return r && r.pc < 100 ? r.s : null; }

  /* ---------- listening test ---------- */
  function build(n) {
    var items = [], seen = {};
    for (var k = 0; k < n; k++) {
      var s = pickSound(), p = null;
      for (var tries = 0; tries < 8; tries++) { p = s.pairs[rnd(s.pairs.length)]; if (!seen[p.a]) break; }
      seen[p.a] = 1;
      items.push({ sid: s.id, p: p, t: Math.random() < 0.5 ? "a" : "b" });
    }
    return items;
  }
  function start() {
    if (!TTS) return;
    Q = { items: build(10), i: 0, right: 0, log: [] };
    ga("hatsuon_start", { set: set });
    round();
  }
  function round() {
    var it = Q.items[Q.i], s = BY[it.sid], order = Math.random() < 0.5 ? ["a", "b"] : ["b", "a"];
    box.innerHTML = '<p class="hq__n">第 ' + (Q.i + 1) + " 問 / " + Q.items.length + " · " + esc(s.name) + "</p>" +
      '<p class="hq__q">どちらが聞こえましたか？</p>' +
      '<div class="hq__ctl"><button type="button" class="pill pill--red" data-h="play">🔊 もう一度聞く</button><button type="button" class="pill" data-h="slow" aria-pressed="' + slow + '">🐢 ゆっくり</button></div>' +
      '<div class="hq__opts">' + order.map(function (k, i) { return '<button type="button" class="hq__o" data-k="' + k + '" lang="en" aria-keyshortcuts="' + (i + 1) + '">' + esc(it.p[k]) + '<small lang="ja">' + esc(it.p[k + "j"]) + "</small></button>"; }).join("") + "</div>" +
      '<p class="hq__fb" aria-live="polite"></p><div class="hq__btns" data-next hidden><button type="button" class="pill pill--red" data-h="next">次へ →</button><button type="button" class="pill" data-h="both">👂 2つを聞き比べる</button></div>' +
      '<div class="hq__bar"><i style="width:' + (Q.i / Q.items.length * 100) + '%"></i></div>';
    setTimeout(function () { say(it.p[it.t]); }, 250);
  }
  function answer(k) {
    var it = Q.items[Q.i]; if (it.done) return; it.done = true;
    var ok = k === it.t, st = stats[it.sid] || (stats[it.sid] = { r: 0, t: 0 });
    st.t++; if (ok) { st.r++; Q.right++; }
    store("hatsuon_stats", stats);
    Q.log.push({ sid: it.sid, ok: ok, p: it.p });
    $$(".hq__o", box).forEach(function (b) {
      b.disabled = true; var kk = b.getAttribute("data-k");
      if (kk === it.t) b.classList.add("is-ok"); else if (kk === k) b.classList.add("is-ng");
    });
    $(".hq__fb", box).textContent = ok ? "⭕ 正解！ " + it.p[it.t] : "❌ 聞こえたのは「" + it.p[it.t] + "（" + it.p[it.t + "j"] + "）」でした";
    $("[data-next]", box).hidden = false;
    var nb = $('[data-h="next"]', box); if (nb) try { nb.focus({ preventScroll: true }); } catch (e) {}
    if (ok) Q.timer = setTimeout(next, 1200); else setTimeout(function () { say(it.p[it.t]); }, 350);
    paintRank();
  }
  function next() { if (!Q) return; clearTimeout(Q.timer); Q.i++; if (Q.i >= Q.items.length) done(); else round(); }
  function shareText(r, n) { return "英語の発音 聞き分けテストで " + r + "/" + n + " でした！ L と R、聞き分けられますか？ 🎧 https://crabbyai.github.io/mus/teacher/ja/hatsuon/"; }
  function done() {
    var n = Q.items.length, r = Q.right, miss = Q.log.filter(function (x) { return !x.ok; });
    var msg = r === n ? "パーフェクト！ 耳がしっかり英語の音をとらえています。" : r >= 8 ? "すばらしい！ あと少しで満点です。" : r >= 5 ? "いい調子！ 間違えたペアを声に出して練習しましょう。" : "まずは 1 つの音にしぼって、ゆっくり聞き比べてみましょう。";
    var best = store("hatsuon_best") || 0; if (r > best) { best = r; store("hatsuon_best", r); }
    var weak = weakest(), t = encodeURIComponent(shareText(r, n));
    box.innerHTML = '<p class="hq__n">結果</p><p class="hq__score"><b>' + r + "</b> / " + n + '</p><p style="font-weight:700">' + msg + "</p>" +
      (miss.length ? '<p class="hq__heard">間違えたペア（タップで聞き比べ）：' + miss.map(function (x) { return '<button type="button" class="lnk" lang="en" data-rate="0.7" data-say="' + esc(x.p.a) + "... " + esc(x.p.b) + '">' + esc(x.p.a) + " / " + esc(x.p.b) + "</button>"; }).join("、") + "</p>" : "") +
      '<p class="hq__heard">自己ベスト：' + best + " / " + n + "</p>" +
      '<div class="hq__btns"><button type="button" class="pill pill--red" data-h="start">🔁 もう一度</button>' +
      (weak ? '<button type="button" class="pill" data-h="weak" data-s="' + weak.id + '">🎯 苦手な音を練習：' + esc(weak.name) + "</button>" : "") +
      (Rec ? '<button type="button" class="pill" data-h="speak">🎤 発音チェック</button>' : "") +
      '<a class="pill" href="https://line.me/R/msg/text/?' + t + '" target="_blank" rel="noopener">LINEで送る</a><a class="pill" href="https://twitter.com/intent/tweet?text=' + t + '" target="_blank" rel="noopener">𝕏 ポスト</a></div>';
    ga("hatsuon_done", { set: set, score: r });
    Q = null; paintRank();
  }

  /* ---------- speaking check (Chrome / Edge / Safari with speech recognition) ---------- */
  function words(s) { return String(s).toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/); }
  function speakRound() {
    Q = null;
    var s = pickSound(), p = s.pairs[rnd(s.pairs.length)], k = Math.random() < 0.5 ? "a" : "b", o = k === "a" ? "b" : "a";
    SP = { s: s, p: p, k: k };
    box.innerHTML = '<p class="hq__n">発音チェック · ' + esc(s.name) + '</p><p class="hq__q">この単語を言ってみましょう</p>' +
      '<p class="hq__word" lang="en">' + esc(p[k]) + '</p><p class="hq__heard">' + esc(p[k + "j"]) + "（「" + esc(p[o]) + "」にならないように）</p>" +
      '<div class="hq__ctl"><button type="button" class="pill" data-say="' + esc(p[k]) + '">🔊 お手本</button><button type="button" class="pill pill--red" data-h="rec">🎤 話す</button></div>' +
      '<p class="hq__fb" aria-live="polite"></p><div class="hq__btns"><button type="button" class="pill" data-h="speak">次の単語 →</button><button type="button" class="pill" data-h="intro">← 聞き分けテストへ</button></div>';
  }
  function listen() {
    if (!SP) return;
    var fb = $(".hq__fb", box), target = SP.p[SP.k].toLowerCase(), other = SP.p[SP.k === "a" ? "b" : "a"].toLowerCase(), wait = "🎙️ 聞いています…";
    try {
      var r = new Rec(); r.lang = "en-US"; r.maxAlternatives = 5; r.interimResults = false;
      fb.textContent = wait;
      r.onresult = function (ev) {
        var alts = []; for (var i = 0; i < ev.results[0].length; i++) alts.push(ev.results[0][i].transcript.trim());
        var top = alts[0] || "", tw = words(top), hit = tw.indexOf(target) >= 0, miss = tw.indexOf(other) >= 0;
        var near = alts.some(function (a) { return words(a).indexOf(target) >= 0; });
        fb.textContent = hit ? "⭕ 「" + target + "」と聞こえました！" : miss ? "❌ 「" + other + "」に聞こえました。口の形を見直して、もう一度。" :
          near ? "🔺 おしい！ 「" + top + "」と聞こえました。" : "🤔 「" + top + "」と聞こえました。もう一度どうぞ。";
        ga("hatsuon_speak", { ok: hit, sound: SP.s.id });
      };
      r.onerror = function (e) { fb.textContent = e && e.error === "not-allowed" ? "マイクの使用が許可されていません。ブラウザの設定を確認してください。" : "うまく聞き取れませんでした。もう一度どうぞ。"; };
      r.onend = function () { if (fb.textContent === wait) fb.textContent = "うまく聞き取れませんでした。もう一度どうぞ。"; };
      r.start();
    } catch (e) { fb.textContent = "この端末では音声認識が使えません。"; }
  }

  /* ---------- weak-sound ranking ---------- */
  function paintRank() {
    var el = $("#hrank"), list = $("#hrankList"); if (!el || !list) return;
    var rs = rows();
    el.hidden = !rs.length; if (!rs.length) return;
    list.innerHTML = rs.map(function (x, i) {
      var c = x.pc >= 90 ? "#3a9b55" : x.pc >= 70 ? "#e0a526" : "#d14b4b";
      return '<li title="' + x.t + ' 問"><a href="#s-' + x.s.id + '"' + (i === 0 && x.pc < 100 ? ' class="weak"' : "") + ">" + esc(x.s.name) + '</a><span class="bar"><i style="width:' + Math.max(x.pc, 3) + "%;background:" + c + '"></i></span><span class="pc">' + x.pc + "%</span></li>";
    }).join("");
  }
  var rs = $("#hrankReset");
  if (rs) rs.addEventListener("click", function () {
    if (!window.confirm("聞き分けテストの記録をリセットしますか？")) return;
    stats = {}; store("hatsuon_stats", stats); store("hatsuon_best", 0); paintRank();
  });

  /* ---------- wiring ---------- */
  box.addEventListener("click", function (e) {
    var o = e.target.closest(".hq__o"); if (o && Q) { answer(o.getAttribute("data-k")); return; }
    var b = e.target.closest("[data-h]"); if (!b) return;
    var h = b.getAttribute("data-h"), it = Q && Q.items[Q.i];
    if (h === "start") start();
    else if (h === "play" && it) say(it.p[it.t]);
    else if (h === "slow") { slow = !slow; b.setAttribute("aria-pressed", String(slow)); if (it) say(it.p[it.t]); }
    else if (h === "next") next();
    else if (h === "both" && it) say(it.p.a + "... " + it.p.b, 0.7);
    else if (h === "weak") { pickSet(b.getAttribute("data-s")); start(); }
    else if (h === "speak") speakRound();
    else if (h === "rec") listen();
    else if (h === "intro") intro();
  });
  chipsEl && chipsEl.addEventListener("click", function (e) {
    var c = e.target.closest("[data-set]"); if (!c) return;
    pickSet(c.getAttribute("data-set")); ga("hatsuon_set", { set: set });
    if (Q) start(); else if (SP && $('[data-h="rec"]', box)) speakRound();
  });
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-go]"); if (!g) return;
    pickSet(g.getAttribute("data-go")); start();
    var sec = $("#check"); if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.addEventListener("keydown", function (e) {
    if (!Q || e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test((e.target.tagName || ""))) return;
    var opts = $$(".hq__o", box);
    if ((e.key === "1" || e.key === "2") && opts.length && !Q.items[Q.i].done) { e.preventDefault(); opts[+e.key - 1].click(); }
    else if (e.key === "r" || e.key === "R") { var it = Q.items[Q.i]; if (it) say(it.p[it.t]); }
  });

  intro();
  try { var qs = new URLSearchParams(location.search).get("s"); if (qs && BY[qs]) pickSet(qs); } catch (e) {}
  paintRank();
})();
