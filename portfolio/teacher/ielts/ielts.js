/* IELTS Speaking practice — the mock test runner and the self-check.
   The questions are written into the page by scripts/build_ielts.py; this file reads them from #idata.
   A test is a queue of steps. Each step is read aloud (when the browser can speak), then a timer runs
   and the next step starts by itself when it ends, or when the learner presses Next.
   Optional recording covers the whole session and stays on the device. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var el = $("idata");
  if (!el) return;
  var D = JSON.parse(el.textContent);
  var C = 2 * Math.PI * 52;

  /* ---------- voice ---------- */
  var TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  var voice = null, sayGen = 0;
  function pickVoice() {
    if (!TTS) return;
    var vs = (speechSynthesis.getVoices() || []).filter(function (v) { return /^en[-_]/i.test(v.lang); });
    var pref = [/en[-_]GB/i, /en[-_]AU/i, /en[-_]CA/i, /en[-_]US/i];
    for (var p = 0; p < pref.length && !voice; p++) for (var i = 0; i < vs.length; i++) if (pref[p].test(vs[i].lang)) { voice = vs[i]; break; }
    if (!voice && vs.length) voice = vs[0];
  }
  if (TTS) { pickVoice(); try { speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch (e) {} }
  function say(text) {
    var gen = ++sayGen;
    return new Promise(function (res) {
      if (!TTS) { setTimeout(res, 300); return; }
      var done = false, fin = function () { if (!done) { done = true; res(); } };
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = voice ? voice.lang : "en-GB"; if (voice) u.voice = voice; u.rate = 0.95;
        u.onend = fin; u.onerror = fin;
        speechSynthesis.speak(u);
        // Some engines never fire onend; fall back on a length-based guess.
        setTimeout(fin, 1500 + text.length * 90);
      } catch (e) { fin(); }
    }).then(function () { return gen === sayGen; });
  }
  function hush() { sayGen++; if (TTS) try { speechSynthesis.cancel(); } catch (e) {} }

  var actx = null;
  function beep(f) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = f || 880; g.gain.value = 0.06;
      o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.18);
    } catch (e) {}
  }

  /* ---------- building a test ---------- */
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function card(id) { for (var i = 0; i < D.cards.length; i++) if (D.cards[i].id === id) return D.cards[i]; return null; }

  function part1(n) {
    var out = [{ k: "say", part: 1, text: "Hello. In this first part, I'd like to ask you some questions about yourself.", sec: 0 }];
    shuffle(D.p1).slice(0, n).forEach(function (t, i) {
      out.push({ k: "say", part: 1, text: (i ? "Now let's talk about " : "Let's talk about ") + t.t.toLowerCase() + ". " + t.q[0], sec: 25, q: t.q[0] });
      t.q.slice(1).forEach(function (q) { out.push({ k: "say", part: 1, text: q, sec: 25 }); });
    });
    return out;
  }
  function part2(c) {
    return [
      { k: "card", part: 2, c: c, sec: 60 },
      { k: "talk", part: 2, c: c, sec: 120 },
      { k: "say", part: 2, text: c.ro, sec: 20 }
    ];
  }
  function part3(c, intro) {
    var out = [{ k: "say", part: 3, text: intro ? "We've been talking about " + c.t.replace(/^Describe /, "").replace(/\.$/, "") + ". I'd like to discuss some more general questions related to this. " + c.p3[0] : "Let's discuss some general questions. " + c.p3[0], sec: 50, q: c.p3[0] }];
    c.p3.slice(1).forEach(function (q) { out.push({ k: "say", part: 3, text: q, sec: 50 }); });
    return out;
  }
  function build(mode, cid) {
    var c = (cid && card(cid)) || shuffle(D.cards)[0];
    if (mode === "p1") return part1(3);
    if (mode === "p2") return part2(c);
    if (mode === "p3") return part3(c, false);
    if (mode === "card") return part2(c).concat(part3(c, true));
    return part1(2).concat(part2(c), part3(c, true));
  }

  var DESC = {
    full: "About 14 minutes: Part 1 (2 topics), a Part 2 cue card with 1 minute to prepare and 2 minutes to talk, then Part 3.",
    p1: "About 5 minutes: 12 short questions on 3 everyday topics. Aim for two or three sentences each.",
    p2: "About 4 minutes: a random cue card, 1 minute to prepare, then talk for up to 2 minutes.",
    p3: "About 5 minutes: four discussion questions. Give reasons, compare and speculate."
  };

  /* ---------- the runner ---------- */
  var S = { mode: "full", steps: [], i: -1, t: null, left: 0, total: 0, start: 0, cid: null };
  var ring = $("simRing"), arc = $("simArc");
  arc.style.strokeDasharray = C.toFixed(1);

  function setRing(left, total, label, kind) {
    ring.className = "ring" + (kind ? " is-" + kind : "");
    $("simT").textContent = left == null ? "–" : (left >= 60 ? Math.floor(left / 60) + ":" + ("0" + (left % 60)).slice(-2) : String(left));
    $("simTl").textContent = label;
    arc.style.strokeDashoffset = total ? (C * (1 - left / total)).toFixed(1) : "0";
  }
  function stopTimer() { if (S.t) { clearInterval(S.t); S.t = null; } }
  function timer(sec, label, kind, done) {
    stopTimer();
    S.left = sec; S.total = sec;
    setRing(sec, sec, label, kind);
    S.t = setInterval(function () {
      S.left--;
      setRing(Math.max(0, S.left), sec, label, kind);
      if (S.left === 10 && sec >= 60) beep(660);
      if (S.left <= 0) { stopTimer(); beep(880); done(); }
    }, 1000);
  }

  function cardHTML(c) {
    var e = function (s) { return String(s).replace(/[&<>]/g, function (x) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;" }[x]; }); };
    return "<b>" + e(c.t) + "</b><p>You should say:</p><ul>" + c.b.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul><p>and explain " + e(c.ex) + ".</p>";
  }

  function show(text, label) {
    $("simLab").textContent = label || "Examiner";
    var t = $("simText");
    t.textContent = text;
    t.classList.toggle("is-hid", $("simHide").checked && label !== "Your turn" && label !== "Prepare");
  }

  function run(i) {
    stopTimer(); hush();
    S.i = i;
    if (i >= S.steps.length) return finish();
    var st = S.steps[i];
    $("simPart").textContent = "Part " + st.part;
    $("simStep").textContent = (i + 1) + " / " + S.steps.length;
    $("simBar").style.width = (100 * i / S.steps.length) + "%";
    $("simCard").hidden = true; $("simNotes").hidden = true;
    setRing(null, 0, "Listen", "idle");
    var my = i;

    if (st.k === "say") {
      show(st.text);
      say(st.text).then(function (ok) {
        if (!ok || S.i !== my) return;
        if (!st.sec) { setTimeout(function () { if (S.i === my) run(my + 1); }, 400); return; }
        timer(st.sec, "Answer", "", function () { if (S.i === my) run(my + 1); });
      });
    } else if (st.k === "card") {
      var intro = "Now I'm going to give you a topic. You have one minute to prepare, and you can make some notes. Then please talk for one to two minutes.";
      show(intro);
      $("simCard").innerHTML = cardHTML(st.c); $("simCard").hidden = false;
      $("simNotes").value = ""; $("simNotes").hidden = false;
      say(intro).then(function (ok) {
        if (!ok || S.i !== my) return;
        show("Use this minute to plan. Write keywords, not sentences.", "Prepare");
        timer(st.sec, "Prepare", "prep", function () { if (S.i === my) run(my + 1); });
      });
    } else if (st.k === "talk") {
      var go = "All right. Please start speaking now.";
      show(go);
      $("simCard").innerHTML = cardHTML(st.c); $("simCard").hidden = false;
      $("simNotes").hidden = !$("simNotes").value;
      say(go).then(function (ok) {
        if (!ok || S.i !== my) return;
        show("Talk for up to two minutes. Try to keep going until the timer ends.", "Your turn");
        timer(st.sec, "Talking", "", function () { if (S.i === my) run(my + 1); });
      });
    }
  }

  /* ---------- recording ---------- */
  var rec = null, chunks = [], stream = null, recUrl = null;
  var CAN_REC = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  function startRec() {
    if (!CAN_REC || !$("simRecOpt").checked) return Promise.resolve(false);
    return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
      stream = s; chunks = [];
      var types = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"], m = "";
      for (var i = 0; i < types.length; i++) try { if (MediaRecorder.isTypeSupported(types[i])) { m = types[i]; break; } } catch (e) {}
      try { rec = m ? new MediaRecorder(s, { mimeType: m }) : new MediaRecorder(s); } catch (e) { rec = new MediaRecorder(s); }
      rec.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      rec.start(1000);
      $("simRecOn").hidden = false;
      return true;
    }).catch(function () { $("simRecOpt").checked = false; return false; });
  }
  function stopRec() {
    return new Promise(function (res) {
      $("simRecOn").hidden = true;
      if (!rec || rec.state === "inactive") { res(null); return; }
      rec.onstop = function () {
        if (stream) stream.getTracks().forEach(function (t) { t.stop(); });
        var type = (rec.mimeType || "audio/webm").split(";")[0];
        var blob = chunks.length ? new Blob(chunks, { type: type }) : null;
        rec = null; stream = null;
        res(blob);
      };
      try { rec.stop(); } catch (e) { res(null); }
    });
  }

  function finish() {
    stopTimer(); hush();
    var mins = Math.max(1, Math.round((Date.now() - S.start) / 60000));
    var qs = S.steps.filter(function (s) { return s.sec; }).length;
    $("simRun").hidden = true; $("simEnd").hidden = false;
    $("simSum").textContent = "You answered " + qs + " prompt" + (qs === 1 ? "" : "s") + " in about " + mins + " minute" + (mins === 1 ? "" : "s") + ". Listen back if you recorded, then go through the self-check below.";
    stopRec().then(function (blob) {
      var a = $("simAudio"), dl = $("simDl");
      if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} recUrl = null; }
      if (!blob) { a.hidden = true; dl.hidden = true; return; }
      recUrl = URL.createObjectURL(blob);
      a.src = recUrl; a.hidden = false;
      dl.href = recUrl; dl.hidden = false;
      dl.download = "ielts-speaking-practice." + (/mp4/.test(blob.type) ? "m4a" : /ogg/.test(blob.type) ? "ogg" : "webm");
    });
    try { localStorage.setItem("ielts_last", JSON.stringify({ mode: S.mode, at: Date.now(), qs: qs })); } catch (e) {}
  }

  function begin(mode, cid) {
    S.mode = mode; S.cid = cid || null;
    S.steps = build(cid ? "card" : mode, cid);
    S.start = Date.now();
    $("simSetup").hidden = true; $("simEnd").hidden = true; $("simRun").hidden = false;
    startRec().then(function () { run(0); });
  }

  function stopAll() { stopTimer(); hush(); }

  /* ---------- controls ---------- */
  function setMode(m) {
    S.mode = m;
    var bs = document.querySelectorAll("#simMode [data-mode]");
    for (var i = 0; i < bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i].getAttribute("data-mode") === m ? "true" : "false");
    $("simDesc").textContent = DESC[m];
  }
  $("simMode").addEventListener("click", function (e) { var b = e.target.closest("[data-mode]"); if (b) setMode(b.getAttribute("data-mode")); });
  $("simGo").addEventListener("click", function () { begin(S.mode); });
  $("simNext").addEventListener("click", function () { if (S.i >= 0) run(S.i + 1); });
  $("simRepeat").addEventListener("click", function () {
    var st = S.steps[S.i]; if (!st) return;
    if (st.k === "say") { stopTimer(); say(st.q || st.text).then(function (ok) { if (ok && st.sec) timer(st.sec, "Answer", "", function () { run(S.i + 1); }); }); }
    else run(S.i);
  });
  $("simStop").addEventListener("click", finish);
  $("simAgain").addEventListener("click", function () { $("simEnd").hidden = true; $("simSetup").hidden = false; });
  $("simHide").addEventListener("change", function () {
    var lab = $("simLab").textContent;
    $("simText").classList.toggle("is-hid", this.checked && lab !== "Your turn" && lab !== "Prepare");
  });
  document.addEventListener("keydown", function (e) {
    if ($("simRun").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    if (e.key === "n" || e.key === "N" || e.key === "ArrowRight") { e.preventDefault(); $("simNext").click(); }
    else if (e.key === "r" || e.key === "R") { e.preventDefault(); $("simRepeat").click(); }
  });
  // "Practise this card" on each cue card.
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-card]");
    if (!b) return;
    stopAll();
    var sec = $("practice");
    if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    begin("p2", b.getAttribute("data-card"));
  });
  window.addEventListener("pagehide", stopAll);

  if (!TTS) $("simNoTts").hidden = false;
  if (!CAN_REC) { $("simRecOpt").disabled = true; $("simRecOpt").parentNode.title = "Recording isn't available in this browser"; }
  var q = null;
  try { q = new URLSearchParams(location.search).get("part"); } catch (e) {}
  setMode(/^p[123]$/.test(q || "") ? q : "full");

  /* ---------- self-check ---------- */
  var cks = document.querySelectorAll("#cks .ck");
  function score() {
    var res = [], any = false;
    for (var i = 0; i < cks.length; i++) {
      var boxes = cks[i].querySelectorAll("input"), n = 0;
      for (var j = 0; j < boxes.length; j++) if (boxes[j].checked) { n++; any = true; }
      cks[i].querySelector(".ck__n").textContent = n + "/" + boxes.length;
      res.push(n);
    }
    var msg = $("ckmsg");
    if (!any) { msg.textContent = "Tick the boxes that describe your answers, and your weakest area will show here with a tip."; return; }
    var min = Math.min.apply(null, res), weak = res.indexOf(min);
    if (min === 3) { msg.innerHTML = "<b>All four areas look solid.</b> Keep practising with new cue cards, and ask a teacher to listen for the small things a self-check can't catch."; return; }
    msg.innerHTML = "<b>Work on " + D.names[weak].toLowerCase() + " first.</b> " + D.tips[weak];
  }
  document.getElementById("cks").addEventListener("change", score);
})();
