/* 和製英語・カタカナ語 一覧 — search, topic filter, listen, "覚えた" progress, 10-question quiz, LINE/X share.
   The list itself is static HTML (built by scripts/build_wasei_ja.py); this only adds behaviour. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(ev, p) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, p || {})); } catch (e) {} }

  /* ---------- voice ---------- */
  var TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window, voice = null;
  function pick() {
    var vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    voice = vs.filter(function (v) { return /Google US English|Samantha|Aria|Jenny/i.test(v.name); })[0] || vs.filter(function (v) { return /en-US/i.test(v.lang); })[0] || vs[0] || null;
  }
  if (TTS) { pick(); try { speechSynthesis.addEventListener("voiceschanged", pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; } }
  function say(t) {
    if (!TTS || !t) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US"; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {}
  }
  function first(e) { return String(e).split(/ \/ |\(|,/)[0].trim(); }
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-say]"); if (b) say(b.getAttribute("data-say")); });
  if (!TTS) $$("[data-say]").forEach(function (b) { b.hidden = true; });

  /* ---------- list: search + topics + learned ---------- */
  var items = $$("#wl > li"), q = $("#wq"), chips = $$("[data-cat]"), cnt = $("#wcount"), only = $("#wonly");
  var got = store("wasei_got") || [], cat = "all", missed = null;
  function isGot(id) { return got.indexOf(id) !== -1; }
  function norm(s) { return String(s || "").toLowerCase().replace(/[ァ-ヶ]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0x60); }).replace(/\s+/g, ""); }
  function apply() {
    var t = norm(q && q.value), n = 0;
    items.forEach(function (li) {
      var ok = (cat === "all" || li.getAttribute("data-c") === cat) &&
        (!t || norm(li.textContent).indexOf(t) !== -1) &&
        (!only || !only.checked || !isGot(li.id)) &&
        (!missed || missed.indexOf(li.id) !== -1);
      li.hidden = !ok; if (ok) n++;
    });
    if (cnt) cnt.textContent = n + "語" + (missed ? "（クイズでまちがえた語）" : "");
    var clr = $("#wclear"); if (clr) clr.hidden = !missed;
  }
  function progress() {
    var n = items.filter(function (li) { return isGot(li.id); }).length, tot = items.length;
    var bar = $("#gotbar"), txt = $("#gottxt");
    if (bar) bar.style.width = (tot ? n / tot * 100 : 0) + "%";
    if (txt) txt.textContent = n + " / " + tot + " 語を覚えました" + (n === tot && tot ? " 🎉 全部マスター！" : "");
  }
  items.forEach(function (li) {
    var cb = $("input[type=checkbox]", li); if (!cb) return;
    cb.checked = isGot(li.id); li.classList.toggle("is-got", cb.checked);
    cb.addEventListener("change", function () {
      got = got.filter(function (x) { return x !== li.id; }); if (cb.checked) got.push(li.id);
      store("wasei_got", got); li.classList.toggle("is-got", cb.checked); progress();
      if (only && only.checked) apply();
    });
  });
  if (q) q.addEventListener("input", function () { missed = null; apply(); });
  if (only) only.addEventListener("change", apply);
  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      cat = c.getAttribute("data-cat"); missed = null;
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
      apply(); ga("wasei_topic", { topic: cat });
    });
  });
  var clr = $("#wclear"); if (clr) clr.addEventListener("click", function () { missed = null; apply(); });
  var hq = new URLSearchParams(location.search).get("q");
  if (hq && q) q.value = hq;
  apply(); progress();

  /* ---------- quiz ---------- */
  var box = $("#quiz"); if (!box) return;
  var N = 10, qs = [], i = 0, score = 0, wrong = [];
  function shuffle(a) { for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = a[k]; a[k] = a[j]; a[j] = t; } return a; }
  function data(li) { return { id: li.id, k: $("b", li).textContent, e: $(".e", li).textContent, c: li.getAttribute("data-c") }; }
  function start() {
    var pool = items.map(data), pref = pool.filter(function (d) { return !isGot(d.id); });
    var src = shuffle(pref.length >= N ? pref : pool).slice(0, N);
    qs = src.map(function (d) {
      var same = shuffle(pool.filter(function (x) { return x.id !== d.id && x.c === d.c; })).slice(0, 2);
      var other = shuffle(pool.filter(function (x) { return x.id !== d.id && same.indexOf(x) === -1; })).slice(0, 3 - same.length);
      return { d: d, opts: shuffle([d].concat(same, other)) };
    });
    i = 0; score = 0; wrong = []; show(); ga("wasei_quiz_start");
  }
  function show() {
    if (i >= qs.length) return done();
    var it = qs[i];
    box.innerHTML = '<p class="qz__n">第 ' + (i + 1) + " 問 / " + N + '</p><p class="qz__q">「<b>' + esc(it.d.k) + '</b>」は英語で？</p>' +
      '<div class="qz__opts">' + it.opts.map(function (o, k) { return '<button type="button" class="qz__o" data-k="' + k + '" lang="en">' + esc(o.e) + "</button>"; }).join("") + "</div>" +
      '<p class="qz__fb" aria-live="polite"></p><div class="qz__bar"><i style="width:' + (i / N * 100) + '%"></i></div>';
    var b0 = $(".qz__o", box); if (b0) b0.focus({ preventScroll: true });
  }
  function done() {
    var best = Math.max(score, store("wasei_best") || 0); store("wasei_best", best);
    var msg = score === N ? "満点！ 和製英語マスターです 🎉" : score >= 8 ? "すばらしい！ あと少しで満点です。" : score >= 5 ? "いい調子！ まちがえた語を見直しましょう。" : "まずは身の回りの言葉から、少しずつ覚えていきましょう。";
    var url = location.href.split("#")[0].split("?")[0];
    var text = "和製英語クイズで " + score + "/" + N + " 点でした！ あなたは何点取れる？ ";
    box.innerHTML = '<p class="qz__n">結果</p><p class="qz__score"><b>' + score + "</b> / " + N + '</p><p class="qz__msg">' + msg + '</p><p class="qz__best">自己ベスト：' + best + " / " + N + "</p>" +
      '<div class="qz__btns"><button type="button" class="pill pill--red" data-q="again">🔁 もう一度</button>' + (wrong.length ? '<button type="button" class="pill" data-q="review">📖 まちがえた ' + wrong.length + " 語を見る</button>" : "") +
      '<a class="pill" href="https://line.me/R/msg/text/?' + encodeURIComponent(text + url) + '" target="_blank" rel="noopener">💬 LINEで送る</a>' +
      '<a class="pill" href="https://x.com/intent/post?text=' + encodeURIComponent(text) + "&url=" + encodeURIComponent(url) + '" target="_blank" rel="noopener">𝕏 ポスト</a></div>';
    ga("wasei_quiz_done", { score: score });
  }
  box.addEventListener("click", function (e) {
    var o = e.target.closest(".qz__o");
    if (o && !box.classList.contains("is-locked")) {
      var it = qs[i], pick = it.opts[+o.getAttribute("data-k")], ok = pick.id === it.d.id;
      box.classList.add("is-locked");
      $$(".qz__o", box).forEach(function (b, k) { b.disabled = true; if (it.opts[k].id === it.d.id) b.classList.add("is-ok"); });
      if (!ok) { o.classList.add("is-ng"); wrong.push(it.d.id); } else score++;
      $(".qz__fb", box).innerHTML = (ok ? "⭕ 正解！ " : "❌ 正解は ") + '<b lang="en">' + esc(it.d.e) + "</b>";
      say(first(it.d.e));
      setTimeout(function () { box.classList.remove("is-locked"); i++; show(); }, ok ? 1300 : 2300);
      return;
    }
    var b = e.target.closest("[data-q]"); if (!b) return;
    var a = b.getAttribute("data-q");
    if (a === "start" || a === "again") start();
    else if (a === "review") {
      missed = wrong.slice(); cat = "all"; if (q) q.value = "";
      chips.forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-cat") === "all")); });
      apply(); var l = $("#list"); if (l) l.scrollIntoView({ behavior: "smooth" });
    }
  });
  var best = store("wasei_best"); var bp = $("#qbest"); if (bp && best != null) bp.textContent = "自己ベスト：" + best + " / " + N;
})();
