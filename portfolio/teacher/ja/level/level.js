/* 英語レベル診断 — 30 questions (grammar & vocabulary, reading, listening) → CEFR, 英検 and TOEIC guide,
   skill breakdown, answer review. Everything runs and stays on this device. */
(function () {
  "use strict";
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || "null"); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ga(ev, p) { try { window.dataLayer = window.dataLayer || []; window.dataLayer.push(Object.assign({ event: ev }, p || {})); } catch (e) {} }

  var TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window, voice = null;
  function pick() {
    var vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    voice = vs.filter(function (v) { return /Google US English|Samantha|Aria|Jenny/i.test(v.name); })[0] || vs.filter(function (v) { return /en-US/i.test(v.lang); })[0] || vs[0] || null;
  }
  if (TTS) { pick(); try { speechSynthesis.addEventListener("voiceschanged", pick); } catch (e) { speechSynthesis.onvoiceschanged = pick; } }
  function say(t) {
    if (!TTS || !t) return;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US"; u.rate = 0.9; speechSynthesis.speak(u); } catch (e) {}
  }

  /* skill: g = grammar, v = vocabulary, r = reading, l = listening. The first option is correct (shuffled on screen). */
  var Q = [
    { s: "g", l: "A1", q: "My sister ___ a nurse.", o: ["is", "am", "are"], x: "主語が My sister（三人称単数）なので is。" },
    { s: "g", l: "A1", q: "___ you like coffee?", o: ["Do", "Does", "Are"], x: "主語が you の一般動詞（like）の疑問文は Do で始めます。" },
    { s: "v", l: "A1", q: "Monday, Tuesday, ___", o: ["Wednesday", "Friday", "Sunday"], x: "Monday（月）、Tuesday（火）の次は Wednesday（水）。" },
    { s: "v", l: "A1", q: "The opposite of “hot” is ___.", o: ["cold", "warm", "big"], x: "hot（暑い・熱い）の反対は cold。" },
    { s: "g", l: "A2", q: "Look! It ___ outside.", o: ["is snowing", "snows", "snowed"], x: "Look!（見て！）は今まさに起きていること → 現在進行形。" },
    { s: "g", l: "A2", q: "There aren't ___ eggs in the fridge.", o: ["any", "some", "no"], x: "否定文では any。aren't と no は一緒に使いません。" },
    { s: "v", l: "A2", q: "I'm ___. Can I have something to eat?", o: ["hungry", "angry", "tired"], x: "何か食べたい → hungry（おなかがすいた）。" },
    { s: "v", l: "A2", q: "Could you ___ me the salt, please?", o: ["pass", "take", "bring up"], x: "食卓で「〜を取って（回して）」は pass。" },
    { s: "g", l: "B1", q: "I've never ___ sushi this good before.", o: ["eaten", "ate", "eat"], x: "have never ＋ 過去分詞（eaten）で「一度も〜したことがない」。" },
    { s: "g", l: "B1", q: "This book ___ by millions of people.", o: ["has been read", "has read", "is reading"], x: "本は「読まれる」側なので受け身。現在完了の受け身は has been ＋ 過去分詞。" },
    { s: "v", l: "B1", q: "Can you ___ my cat while I'm on holiday?", o: ["look after", "look for", "look up"], x: "look after ＝ 世話をする。look for は「探す」、look up は「調べる」。" },
    { s: "v", l: "B1", q: "She's very ___. She always tells the truth.", o: ["honest", "jealous", "lazy"], x: "いつも本当のことを言う → honest（正直な）。" },
    { s: "g", l: "B2", q: "I wish I ___ the answer yesterday.", o: ["had known", "knew", "would know"], x: "過去の事実と違う願望は I wish ＋ 過去完了。" },
    { s: "g", l: "B2", q: "The project, ___ was delayed twice, is finally finished.", o: ["which", "that", "what"], x: "カンマで区切る補足説明（非制限用法）では that は使えず which。" },
    { s: "v", l: "B2", q: "We need to ___ a decision by Friday.", o: ["make", "do", "take up"], x: "「決定する」は make a decision。" },
    { s: "v", l: "B2", q: "His argument was ___. Nobody could disagree with it.", o: ["convincing", "confusing", "careless"], x: "誰も反論できない → convincing（説得力のある）。" },
    { s: "g", l: "C1", q: "Had I known about the traffic, I ___ earlier.", o: ["would have left", "would leave", "had left"], x: "Had I known … は If I had known … の倒置。帰結は would have ＋ 過去分詞。" },
    { s: "g", l: "C1", q: "Hardly ___ the station when the train left.", o: ["had we reached", "we had reached", "we reached"], x: "否定語 Hardly が文頭に来ると倒置（had we reached）。Hardly … when ＝「〜するとすぐに」。" },
    { s: "v", l: "C1", q: "The minister's comments ___ widespread criticism.", o: ["drew", "pulled", "took"], x: "draw criticism ＝ 批判を招く（決まった組み合わせ）。" },
    { s: "v", l: "C1", q: "Her ___ remarks offended several people at the meeting.", o: ["tactless", "tactful", "timely"], x: "人を怒らせた → tactless（配慮のない）。tactful は「気配りのある」。" },
    { s: "r", l: "A1", p: "Hi, I'm Ken. I live in Osaka with my parents and my dog, Pochi. I go to school by bike.", q: "How does Ken go to school?", o: ["By bike", "By bus", "On foot"], x: "最後の文 I go to school by bike. より。" },
    { s: "r", l: "A2", p: "The museum is open from 9 a.m. to 5 p.m., Tuesday to Sunday. It is closed on Mondays. Tickets are free for children under 12.", q: "When is the museum closed?", o: ["On Mondays", "On Tuesdays", "On Sundays"], x: "It is closed on Mondays.（月曜休館）より。" },
    { s: "r", l: "B1", p: "Dear staff, from next Monday the office will open at 8:30 instead of 9:00, so that we can finish earlier on Fridays. On Fridays, the office will now close at 4:30 instead of 6:00.", q: "Why will the office open earlier?", o: ["So that staff can finish earlier on Fridays", "Because there is more work", "Because a new manager is starting"], x: "so that we can finish earlier on Fridays（金曜に早く終われるように）が理由です。" },
    { s: "r", l: "B2", p: "Although working from home saves commuting time, some research suggests it can make it harder for new employees to learn from experienced colleagues.", q: "According to the text, what is a possible disadvantage of working from home?", o: ["New employees may learn less from experienced colleagues", "People spend more time commuting", "Companies have to pay higher salaries"], x: "harder for new employees to learn from experienced colleagues の部分です。通勤時間は「節約できる」と書かれています。" },
    { s: "r", l: "C1", p: "The committee's report, while acknowledging the scheme's modest successes, stopped short of recommending that it be extended.", q: "What does the report do?", o: ["It does not recommend extending the scheme", "It strongly recommends extending the scheme", "It says the scheme failed completely"], x: "stop short of 〜ing ＝「〜するまでには至らない」。小さな成果は認めつつ、延長は勧めていません。" },
    { s: "l", l: "A1", a: "I'd like a coffee, please.", q: "What does the speaker want?", o: ["A coffee", "A tea", "A cake"], x: "I'd like a coffee, please.（コーヒーをお願いします）" },
    { s: "l", l: "A2", a: "The train to Kyoto leaves at seven fifteen from platform three.", q: "When does the train leave?", o: ["7:15", "7:50", "3:15"], x: "seven fifteen ＝ 7:15。fifteen（15）と fifty（50）は、後ろを強く言うかどうかで聞き分けます。" },
    { s: "l", l: "B1", a: "I was going to call you last night, but my phone battery died.", q: "Why didn't the speaker call?", o: ["Their phone battery ran out", "They forgot", "They were too busy"], x: "my phone battery died ＝ 電池が切れた。" },
    { s: "l", l: "B2", a: "If you'd told me the meeting had been moved, I wouldn't have driven all the way to the office.", q: "What happened?", o: ["The speaker drove to the office for nothing", "The speaker missed the meeting because of traffic", "The speaker cancelled the meeting"], x: "会議の変更を知らされず、オフィスまで無駄に車で行った、という仮定法過去完了の文です。" },
    { s: "l", l: "C1", a: "Frankly, I'd have thought twice before signing a contract with terms that vague.", q: "What does the speaker think?", o: ["The contract terms were too unclear", "The contract was signed too slowly", "The terms were very generous"], x: "terms that vague ＝ そんなにあいまいな条件。「自分なら署名前によく考えた」と批判しています。" }
  ];
  var PART = { g: 1, v: 1, r: 2, l: 3 }, PNAME = { 1: "Part 1 文法・語彙", 2: "Part 2 読解", 3: "Part 3 リスニング" };
  var SK = { g: "文法", v: "語彙", r: "読解", l: "リスニング" }, LV = ["A1", "A2", "B1", "B2", "C1"];
  var INFO = {
    A1: { e: "5級 – 4級", t: "120 – 220", can: "自己紹介や、簡単な日常フレーズを使える", next: "過去形と質問の形をおさえ、短い会話を続ける練習を。" },
    A2: { e: "3級 – 準2級", t: "225 – 545", can: "買い物や道案内など、短く簡単な会話ができる", next: "理由や経験を 2〜3 文で話す練習を。英検 2 級・TOEIC 550 点が次の目標です。" },
    B1: { e: "2級", t: "550 – 780", can: "旅行や仕事の基本的な場面で、意見を簡単に説明できる", next: "長めの回答と、言いかえ表現を増やす段階。英検準 1 級・TOEIC 785 点が次の目標です。" },
    B2: { e: "準1級", t: "785 – 940", can: "会議やニュース、留学先で自然にやりとりできる", next: "ニュアンスの使い分けとプレゼン力を磨く段階。英検 1 級が次の目標です。" },
    C1: { e: "1級", t: "945 – 990", can: "仕事や学術の場で、英語を楽に使える", next: "専門分野の語彙と、説得力のある話し方・書き方を伸ばしましょう。" }
  };
  var TIP = {
    g: { t: "文法を固めよう", d: "時制（現在・過去・現在完了）と、疑問文・否定文の形を、短い例文で声に出して覚えるのが近道です。", a: "../?plan=Free%20trial#contact", b: "📚 無料体験で相談" },
    v: { t: "語彙を増やそう", d: "身の回りの物や、よく使う動詞の組み合わせから覚えましょう。カタカナ語のまま覚えている英語にも注意。", a: "../wasei/", b: "📖 和製英語 一覧" },
    r: { t: "読む量を増やそう", d: "短い英文を毎日 1 つ読み、だれが・何を・なぜ、を日本語で言ってみる練習がおすすめです。", a: "../?plan=Free%20trial#contact", b: "📚 無料体験で相談" },
    l: { t: "耳を鍛えよう", d: "似た音（L と R、fifteen と fifty など）の聞き分けから始めると、リスニングがぐっと楽になります。", a: "../hatsuon/", b: "🎧 発音・聞き分け練習" }
  };

  var box = $("#lv"); if (!box) return;
  var INTRO = box.innerHTML, items = [], qi = 0, ans = [], plays = 0;

  function shuffleIdx(n) { var a = []; for (var i = 0; i < n; i++) a.push(i); for (var j = n - 1; j > 0; j--) { var k = Math.floor(Math.random() * (j + 1)), t = a[j]; a[j] = a[k]; a[k] = t; } return a; }
  function level(pc) { return pc < 0.25 ? "A1" : pc < 0.45 ? "A2" : pc < 0.65 ? "B1" : pc < 0.85 ? "B2" : "C1"; }

  function intro() {
    box.innerHTML = INTRO;
    var prev = store("level_test"), pe = $("#lvPrev", box);
    if (prev && prev.lvl && pe) pe.textContent = "前回の結果：" + prev.lvl + "（" + prev.n + " / " + prev.total + "）";
    var nt = $("#lvNoTts", box); if (nt) nt.hidden = TTS;
  }
  function start() {
    items = Q.filter(function (q) { return TTS || q.s !== "l"; }).map(function (q) { return { q: q, ord: shuffleIdx(q.o.length) }; });
    qi = 0; ans = [];
    ga("level_test_start", {});
    ask();
  }
  function ask() {
    if (qi >= items.length) return done();
    var it = items[qi], q = it.q, part = PART[q.s];
    plays = 0;
    box.innerHTML = '<div class="lv__meta"><span>' + PNAME[part] + "</span><span>" + (qi + 1) + " / " + items.length + "</span></div>" +
      '<div class="lv__bar"><i style="width:' + (qi / items.length * 100) + '%"></i></div>' +
      (q.p ? '<div class="lv__passage" lang="en">' + esc(q.p) + "</div>" : "") +
      (q.a ? '<div class="lv__listen"><button type="button" class="pill pill--red" data-l="play">▶ 音声を聞く</button><span class="lv__plays" aria-live="polite">3 回まで聞けます</span></div>' : "") +
      '<p class="lv__q" lang="en">' + esc(q.q).replace("___", '<u aria-label="空欄">&nbsp;&nbsp;&nbsp;&nbsp;</u>') + "</p>" +
      '<div class="lv__opts" role="group" aria-label="選択肢">' + it.ord.map(function (i) { return '<button type="button" class="lv__o" data-i="' + i + '" lang="en">' + esc(q.o[i]) + "</button>"; }).join("") + "</div>" +
      '<button type="button" class="lv__skip" data-i="-1">わからない</button>';
    if (q.a) setTimeout(play, 350);
    var f = $(".lv__o", box); if (f && qi > 0) try { f.focus({ preventScroll: true }); } catch (e) {}
  }
  function play() {
    var q = items[qi] && items[qi].q; if (!q || !q.a || plays >= 3) return;
    plays++; say(q.a);
    var s = $(".lv__plays", box); if (s) s.textContent = plays >= 3 ? "再生は 3 回までです" : "あと " + (3 - plays) + " 回聞けます";
    var b = $('[data-l="play"]', box); if (b) { b.textContent = "🔁 もう一度聞く"; b.disabled = plays >= 3; }
  }
  function choose(i) {
    var it = items[qi]; if (!it) return;
    ans.push({ q: it.q, i: i, ok: i === 0 });
    qi++; ask();
  }
  function done() {
    var total = ans.length, n = ans.filter(function (a) { return a.ok; }).length, pc = total ? n / total : 0, L = level(pc), d = INFO[L];
    var sk = {}, lv = {};
    ans.forEach(function (a) {
      var s = a.q.s, l = a.q.l;
      sk[s] = sk[s] || { r: 0, t: 0 }; sk[s].t++; if (a.ok) sk[s].r++;
      lv[l] = lv[l] || { r: 0, t: 0 }; lv[l].t++; if (a.ok) lv[l].r++;
    });
    var weak = Object.keys(sk).sort(function (a, b) { return sk[a].r / sk[a].t - sk[b].r / sk[b].t; })[0], tip = TIP[weak];
    store("level_test", { lvl: L, n: n, total: total, at: Date.now() });
    ga("level_test_done", { level: L, score: n });
    var test = L + " (" + n + "/" + total + ")";
    var bookHref = "../?plan=Free%20trial&level=" + L + "&test=" + encodeURIComponent(test) + "#contact";
    var share = encodeURIComponent("英語レベル診断の結果は " + L + "（英検 " + d.e + " 相当）でした！ 30問・無料で CEFR・英検・TOEIC の目安がわかります 📝 https://crabbyai.github.io/mus/teacher/ja/level/");
    function bar(r, t) { var p = t ? Math.round(r / t * 100) : 0, c = p >= 80 ? "#3a9b55" : p >= 50 ? "#e0a526" : "#d14b4b"; return '<span class="bar"><i style="width:' + Math.max(p, 3) + "%;background:" + c + '"></i></span><span class="pc">' + r + "/" + t + "</span>"; }
    var ladder = LV.map(function (l) { return '<li class="' + (l === L ? "is-me" : "") + '"><b>' + l + "</b><span>英検 " + INFO[l].e + "</span></li>"; }).join("");
    box.innerHTML = '<div class="lv__res">' +
      '<p class="k">あなたの英語レベル（目安）</p><div class="lv__big">' + L + '</div><p class="lv__score">' + n + " / " + total + " 問正解</p>" +
      '<ol class="lv__ladder" aria-label="CEFR レベル">' + ladder + "</ol>" +
      '<dl class="lv__dl"><div><dt>CEFR</dt><dd>' + L + "</dd></div><div><dt>英検</dt><dd>" + d.e + "</dd></div><div><dt>TOEIC L&amp;R</dt><dd>" + d.t + "</dd></div></dl>" +
      '<p class="lv__can">✅ ' + d.can + "</p><p>👉 " + d.next + "</p>" +
      '<div class="lv__cols"><div><h3>スキル別</h3><ul class="lv__bars">' + ["g", "v", "r", "l"].filter(function (s) { return sk[s]; }).map(function (s) { return "<li><span>" + SK[s] + "</span>" + bar(sk[s].r, sk[s].t) + "</li>"; }).join("") + "</ul></div>" +
      '<div><h3>レベル別</h3><ul class="lv__bars">' + LV.filter(function (l) { return lv[l]; }).map(function (l) { return "<li><span>" + l + "</span>" + bar(lv[l].r, lv[l].t) + "</li>"; }).join("") + "</ul></div></div>" +
      (tip ? '<div class="lv__tip"><b>💡 ' + tip.t + "（" + SK[weak] + "）</b><p>" + tip.d + '</p><a class="pill" href="' + tip.a + '">' + tip.b + "</a></div>" : "") +
      '<div class="lv__btns"><a class="pill pill--red" href="' + bookHref + '">📚 この結果で無料体験を予約</a><button type="button" class="pill" data-l="again">🔁 もう一度</button>' +
      '<a class="pill" href="https://line.me/R/msg/text/?' + share + '" target="_blank" rel="noopener">LINEで送る</a><a class="pill" href="https://twitter.com/intent/tweet?text=' + share + '" target="_blank" rel="noopener">𝕏 ポスト</a></div>' +
      '<p class="note">※ レッスン計画のためのおおよその目安で、英検・TOEIC・CEFR の公式な判定ではありません。</p>' +
      '<details class="lv__review"><summary>📋 解答と解説を見る（' + (total - n) + " 問まちがい）</summary><ol>" +
      ans.map(function (a) {
        var q = a.q;
        return '<li class="' + (a.ok ? "ok" : "ng") + '"><p class="rq" lang="en">' + (a.ok ? "⭕ " : "❌ ") + esc(q.q) + "</p>" +
          (q.p ? '<p class="rp" lang="en">' + esc(q.p) + "</p>" : "") + (q.a ? '<p class="rp" lang="en">🎧 “' + esc(q.a) + "”</p>" : "") +
          '<p>正解：<b lang="en">' + esc(q.o[0]) + "</b>" + (a.ok ? "" : a.i < 0 ? "（わからない）" : "（あなたの答え：<span lang=\"en\">" + esc(q.o[a.i]) + "</span>）") + "</p><p class=\"rx\">" + esc(q.x) + "</p></li>";
      }).join("") + "</ol></details></div>";
    try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
  }

  box.addEventListener("click", function (e) {
    var o = e.target.closest("[data-i]"); if (o) { choose(+o.getAttribute("data-i")); return; }
    var b = e.target.closest("[data-l]"); if (!b) return;
    var a = b.getAttribute("data-l");
    if (a === "start") start(); else if (a === "play") play(); else if (a === "again") start();
  });
  intro();
})();
