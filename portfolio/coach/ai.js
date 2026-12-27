/* ============================================================
   Ask AI: an assistant on every site that answers from the sites' own pages.

   • Instant answers on every phone and browser: on-device search (BM25, with
     Roman Urdu / Urdu understanding) over data/ai-kb.json, which is rebuilt
     from the pages on every deploy (scripts/build_ai_kb.py).
   • Where the browser has a built-in AI model (Chrome's Gemini Nano through the
     Prompt API, Edge's equivalent), the answer is written by that on-device
     model from the same passages, streamed as it's generated.
   • "Summarize this page" uses the browser's Summarizer API when it's ready.
   • Voice questions (Web Speech API), read-aloud, and one-tap translation
     (Translator API) where the browser supports them.
   Typed questions never leave the device. Loaded by coach/extras.js.
   ============================================================ */
(function () {
  "use strict";
  if (window.__aia) return; window.__aia = 1;

  var me = document.querySelector('script[src*="coach/ai.js"]');
  var ROOT = me ? me.src.replace(/coach\/ai\.js.*$/, "") : location.origin + "/";
  var PATH = location.href.indexOf(ROOT) === 0 ? "/" + location.href.slice(ROOT.length).split(/[?#]/)[0] : location.pathname;
  PATH = PATH.replace(/index\.html$/, "");
  if (/^\/(stats|mystery|admin)\/|^\/jobs\/hq\/|ping\.html$/.test(PATH)) return;

  var SITE = /^\/$|^\/food\//.test(PATH) ? "food" : /^\/(realtor|somerset|deals)\/|^\/(tools|size|explore|sun-study|payment-plan|transfer-costs|marla-calculator|area-[a-z0-9-]+)\.html/.test(PATH) ? "realtor"
    : /^\/actor\//.test(PATH) ? "actor" : /^\/teacher\//.test(PATH) ? "teacher" : /^\/mangoes\//.test(PATH) ? "mangoes"
    : /^\/saleem\//.test(PATH) ? "saleem" : /^\/giveaway\//.test(PATH) ? "giveaway"
    : /^\/jobs\//.test(PATH) ? "jobs" : /^\/german-shepherd\//.test(PATH) ? "gsd" : /^\/(cv|share)\//.test(PATH) ? "cv" : /^\/umrah\//.test(PATH) ? "umrah" : /^\/training\//.test(PATH) ? "training" : "coach";
  var WA = (window.COACH && COACH.whatsapp) || "16134083945";
  var SITE_NAMES = { food: "Food reviews", umrah: "Umrah", training: "Personal training", coach: "Coaching", realtor: "Real estate", actor: "Actor", teacher: "English lessons", mangoes: "Mangoes", saleem: "Dr. Saleem Rahman", giveaway: "Giveaway", jobs: "Jobs", gsd: "German Shepherds", cv: "CV", "*": "Contact" };

  var T = {
    food: { hi: "Salaam foodie! Ask me about MoonLikeReviews: the best biryani, nihari or karahi, rooftops with a view, date-night spots, or the No. 1 in Islamabad, Lahore or Karachi.",
      q: ["Best nihari in Lahore?", "Rooftop with a view in Islamabad", "Best biryani in Karachi", "What does a Moon Score of 0 mean?", "Is any of this sponsored?"],
      wa: "Hi MoonLikeReviews, I have a question about your food reviews: " },
    coach: { hi: "Assalamu alaikum! Ask me anything about Adeel's coaching, the course, dua and dhikr, or the Qur'an & hadith library.",
      q: ["What is The King's Table?", "How do I protect myself from the evil eye?", "What does 622 mean?", "Best times to make dua", "How much is a 1:1 session?"],
      wa: "Assalamu alaikum Adeel, I have a question from your website: " },
    realtor: { hi: "Ask me about buying or selling in Islamabad and Lahore: prices, transfer costs, buying from overseas, commission.",
      q: ["What does it cost to transfer property?", "Can overseas Pakistanis buy without visiting?", "What is your commission?", "How big is 1 kanal?", "Best areas to invest in 2026"],
      wa: "Hi Adeel, I have a property question from your website: " },
    actor: { hi: "Ask about Adeel's acting work and casting, or where to watch the latest Pakistani dramas.",
      q: ["What roles can Adeel play?", "Which dramas can I watch here?", "How do I book Adeel?", "Is Adeel available in Karachi and Lahore?"],
      wa: "Hi Adeel, I have a question from your acting site: " },
    teacher: { hi: "Ask about English lessons: Eiken, TOEIC, lessons for children, or the free trial. 日本語でもどうぞ。",
      q: ["Do you prepare students for Eiken and TOEIC?", "Is there a free trial lesson?", "Do you teach children?", "How do online lessons work?"],
      wa: "Hi Adeel, I have a question about English lessons: " },
    mangoes: { hi: "Ask about Multani mangoes: the varieties, the season, shipping to your country, and how to order.",
      q: ["Which mango is the sweetest?", "When is mango season?", "Which countries do you ship to?", "How do I reserve a box?"],
      wa: "Hi Adeel, I have a question about the mangoes: " },
    saleem: { hi: "Ask about Dr. Saleem Rahman: his background, research, translation work and availability in Ottawa.",
      q: ["What is Dr. Rahman's background?", "Is he available for work in Ottawa?", "Which languages does he translate?", "What was his research about?"],
      wa: "Hello Dr. Rahman, I have a question from your website: " },
    giveaway: { hi: "Ask about the iPhone giveaway: who can enter, how it works and when the draw is.",
      q: ["Who can enter the giveaway?", "When is the draw?", "Is it free to enter?"],
      wa: "Hi Adeel, I have a question about the giveaway: " },
    jobs: { hi: "Ask about the remote assistant job: pay, hours, the missions and how to sign up. اردو / हिंदी بھی",
      q: ["Is this a real paid job?", "How much does it pay?", "Can I work part-time?", "Do I have to pay anything?", "How do I apply?"],
      wa: "Hi Adeel, I have a question about the remote assistant job: " },
    gsd: { hi: "Ask about the German Shepherd stud search, your female's details, or the puppy waitlist.",
      q: ["What kind of stud are you looking for?", "Tell me about your female", "What terms do you offer?", "How do I join the puppy waitlist?", "How long is a German Shepherd pregnant?"],
      wa: "Hi Adeel, I have a question about your German Shepherd: " },
    umrah: { hi: "Assalamu alaikum! Ask me about the Umrah packages (Essential, Family, Ramadan, Custom), what's included, Umrah step by step in Makkah, the ziyarah in Madinah, or why 622 matters to Adeel.",
      q: ["What does 622 mean?", "How do I perform Umrah?", "How long is the train to Madinah?", "How do I book the Rawdah?", "Can you guide my parents?"],
      wa: "Assalamu alaikum Adeel, I have a question about Umrah: " },
    training: { hi: "Ask me about personal training with Adeel: online or in person, the programs, Ramadan or Umrah walking prep, the free plan builder, calories and protein, or any exercise.",
      q: ["How does online training work?", "Do I need a gym?", "Can I train while fasting?", "How much protein do I need?", "How do I book a consult?"],
      wa: "Hi Adeel, I have a question about personal training: " },
    cv: { hi: "Ask about Adeel's background: his degrees, teaching, acting and business work, languages and how to reach him.",
      q: ["What did Adeel study?", "Does Adeel teach English to Japanese learners?", "What languages does he speak?", "How do I contact Adeel?"],
      wa: "Hi Adeel, I saw your CV on your website: " }
  }[SITE];

  function ga(name, p) { try { if (window.gtag) gtag("event", name, p || {}); } catch (e) {} }

  /* ---------------- text processing ---------------- */
  var STOP = {};
  ("a an the and or but if of to in on at by for with from about as is are was were be been being am do does did done have has had i me my mine we our " +
   "you your yours he him his she her it its they them their this that these those what which who whom whose when where why how can could would should " +
   "will shall may might must there here than then so too very just also not no yes any some all each every more most other into out up down over under " +
   "again once only own same s t please tell know want need get give show find does dont im ive id ill youre whats thats theres let lets say said " +
   "hai hain ka ki ke ko mein se aur ya kya kaise kese kyun kyu main mujhe mujhko aap ap tum hum yeh ye woh wo koi kuch bhi na nahi nahin hy hay " +
   "raha rahi rahe karna karo karein kar sakta sakti sakte chahiye chahta chahti bata batao bataye batayen plz pls hello hi " +
   "liye lie keliye wala wali wale kis kaun kon sab bahut bohat zyada acha achha hota hoti hote kaisay hoga hogi gaya gayi diya apna apni apne " +
   "mera meri mere tera teri hamara uska uski unka iska isko usko jab tab agar magar lekin phir abhi tak mean meaning means thing things " +
   "myself yourself ourselves himself herself themselves something anything really actually exactly milenge milega milegi milta milti milte sakta hoon hun " +
   "کیا ہے ہیں کا کی کے کو میں سے اور یا آپ مجھے کیسے ہو تھا تھی کر").split(" ").forEach(function (w) { STOP[w] = 1; });

  // Roman Urdu / Urdu / Japanese → English (full weight), and English synonyms (lighter weight)
  var UR = {
    aam: "mango", aamon: "mango", ambi: "mango", "آم": "mango", "آموں": "mango", chonsa: "chaunsa", sindri: "sindhri", "マンゴー": "mango",
    qeemat: "price", keemat: "price", qimat: "price", kimat: "price", daam: "price", kitna: "price", kitne: "price", kitni: "price",
    "قیمت": "price", "کتنا": "price", "کتنے": "price", "کتنی": "price", "ریٹ": "price", paisa: "price", paise: "price", "پیسے": "price", "料金": "price", "値段": "price",
    ghar: "house", makan: "house", makaan: "house", kothi: "house", "گھر": "house", "مکان": "house", "کوٹھی": "house",
    zameen: "plot", zamin: "plot", "زمین": "plot", "پلاٹ": "plot", kiraya: "rent", kiraye: "rent", "کرایہ": "rent",
    muft: "free", "مفت": "free", "無料": "free", inaam: "giveaway", inam: "giveaway", "انعام": "giveaway", jeet: "giveaway", jeetna: "giveaway", jeeto: "giveaway",
    rabta: "contact", "رابطہ": "contact", zikr: "dhikr", zikar: "dhikr", "ذکر": "dhikr", tasbeeh: "dhikr", "تسبیح": "dhikr", duaa: "dua", "دعا": "dua",
    namaz: "salah", salat: "salah", salaat: "salah", "نماز": "salah", shadi: "marriage", shaadi: "marriage", rishta: "marriage", "شادی": "marriage", "رشتہ": "marriage", "نکاح": "nikah",
    rizk: "rizq", rozi: "rizq", "رزق": "rizq", "روزی": "rizq", nazar: "evil eye", nazr: "evil eye", "نظر": "evil eye", hasad: "envy", "حسد": "envy",
    jadoo: "sihr", jadu: "sihr", "جادو": "sihr", shifa: "healing", "شفا": "healing", bimari: "healing", "بیماری": "healing",
    pareshani: "anxiety", pareshan: "anxiety", "پریشانی": "anxiety", naukri: "job", nokri: "job", "نوکری": "job",
    angrezi: "english", "انگریزی": "english", "英語": "english", "英検": "eiken", bachay: "children", bache: "children", bachon: "children", bachche: "children", "بچے": "children", "子供": "children", "子ども": "children",
    "体験": "trial", "レッスン": "lesson", "オンライン": "online", adakar: "actor", "اداکار": "actor", "ڈرامہ": "drama", "ڈرامے": "drama",
    bechna: "sell", bechni: "sell", bechna: "sell", "بیچنا": "sell", khareedna: "buy", kharidna: "buy", khareed: "buy", kharid: "buy", "خریدنا": "buy",
    bhejna: "ship", bhejo: "ship", bhejte: "ship", "بھیجنا": "ship", mausam: "season", "موسم": "season", "قرآن": "quran", hadees: "hadith", "حدیث": "hadith",
    "صبر": "patience", ramzan: "ramadan", "رمضان": "ramadan", "کورس": "course", "کنال": "kanal", "مرلہ": "marla", "ٹیکس": "tax", intiqal: "transfer mutation",
    "اسلام آباد": "islamabad", "لاہور": "lahore", "کینیڈا": "canada",
    bachein: "protect", bachao: "protect", bachne: "protect", bachna: "protect", hifazat: "protection", "حفاظت": "protection", "بچاؤ": "protect",
    kaam: "job", biwi: "wife spouse", shohar: "husband spouse", ilaj: "healing", "علاج": "healing", dil: "heart", "دل": "heart", sukoon: "peace", "سکون": "peace",
    dukh: "grief", gham: "grief", "غم": "grief", pyar: "love", mohabbat: "love", "محبت": "love", khwab: "dream", "خواب": "dream",
    becho: "sell", khareedo: "buy", pahunch: "delivery", pohanch: "delivery", dabba: "box", peti: "box", seekhna: "learn", sikhna: "learn", seekhein: "learn",
    parhai: "lesson", padhai: "lesson", ustad: "teacher", "استاد": "teacher", kirdar: "role", "کردار": "role", ummeed: "hope", umeed: "hope",
    kab: "season date", "کب": "season date", jeetein: "giveaway", jeeten: "giveaway", jeetne: "giveaway", jeetay: "giveaway"
  };
  var EN = {
    cost: "price", fee: "price", charge: "price price", rate: "price", expensive: "price", cheap: "price", afford: "price budget", budget: "price",
    home: "house", land: "plot", rental: "rent", prize: "giveaway", win: "giveaway", contest: "giveaway", iphone: "giveaway",
    prayer: "dua salah", pray: "salah dua", wife: "spouse marriage", husband: "spouse marriage", married: "marriage", marry: "marriage",
    money: "rizq", income: "rizq", jealous: "envy", magic: "sihr", heal: "healing", sick: "healing", illness: "healing",
    worry: "anxiety", stress: "anxiety", sad: "healing trauma", depression: "healing trauma", depressed: "healing trauma", anxious: "anxiety", career: "rizq job", kid: "children", child: "children",
    acting: "actor", serial: "drama", episode: "drama", purchase: "buy", delivery: "ship", deliver: "ship", shipping: "ship",
    ayah: "verse", ayat: "verse", patience: "sabr", class: "lesson", tuition: "lesson", abroad: "overseas", nri: "overseas",
    trial: "free", background: "career phd experience", bio: "career", experience: "career", book: "contact", hire: "contact", audition: "casting", cast: "casting", eid: "ramadan", teach: "lesson"
  };

  function norm(s) {
    return String(s).toLowerCase().normalize("NFKD").replace(/[̀-ًͯ-ٰٟ]/g, "").replace(/[’'`]/g, "")
      .replace(/\bhow much\b|\bhow many rupees\b/g, " price ");
  }
  function stem(w) {
    if (w.length < 4 || /[^a-z]/.test(w)) return w;
    if (/ies$/.test(w) && w.length > 4) return w.slice(0, -3) + "y";
    if (/(ss|us|is)$/.test(w)) return w;
    if (/(xes|ches|shes|sses|oes)$/.test(w)) return w.slice(0, -2);
    if (/s$/.test(w)) return w.slice(0, -1);
    if (/ing$/.test(w) && w.length > 5) return w.slice(0, -3);
    if (/ed$/.test(w) && w.length > 4) return w.slice(0, -2);
    return w;
  }
  var CJK = /[぀-ヿ一-鿿]/;
  function words(s) { return norm(s).split(/[^a-z0-9؀-ۿ぀-ヿ一-鿿]+/).filter(Boolean); }
  function cjk(w) {   // Japanese has no spaces: index overlapping character pairs
    var out = [], run = w.match(/[぀-ヿ一-鿿]+/g) || [];
    run.forEach(function (r) { if (r.length === 1) out.push(r); for (var i = 0; i < r.length - 1; i++) { var bg = r.substr(i, 2); if (/[\u30a0-\u30ff\u4e00-\u9fff]/.test(bg)) out.push(bg); } });   // skip kana-only pairs (particles, verb endings)
    var rest = w.replace(/[぀-ヿ一-鿿]+/g, " ").trim(); if (rest) out.push(rest);
    return out;
  }
  function tok(s) {
    var out = [];
    words(s).forEach(function (w) { if (STOP[w]) return; if (CJK.test(w)) out.push.apply(out, cjk(w)); else out.push(stem(w)); });
    return out;
  }
  // a query becomes concepts, each a set of weighted terms (the word itself + translations/synonyms)
  function concepts(q) {
    var raw = norm(q), out = [];
    Object.keys(UR).forEach(function (k) { if (k.indexOf(" ") > -1 && raw.indexOf(k) > -1) out.push(conceptOf(k, UR[k], 1)); });
    words(q).forEach(function (w) {
      if (STOP[w]) return;
      if (CJK.test(w)) { Object.keys(UR).forEach(function (k) { if (CJK.test(k) && w.indexOf(k) > -1) out.push(conceptOf(k, UR[k], 1)); }); cjk(w).forEach(function (b) { out.push({ terms: [{ t: b, w: 0.6 }], soft: 1 }); }); return; }
      var c = { terms: [{ t: stem(w), w: 1 }], w0: w };
      if (UR[w]) UR[w].split(" ").forEach(function (x) { c.terms.push({ t: stem(x), w: 1 }); });
      var e = EN[w] || EN[stem(w)]; if (e) e.split(" ").forEach(function (x) { c.terms.push({ t: stem(x), w: 0.5 }); });
      out.push(c);
    });
    return out;
  }
  function conceptOf(k, v, w) { return { terms: v.split(" ").map(function (x) { return { t: stem(x), w: w }; }) }; }

  /* ---------------- knowledge base + search ---------------- */
  var KB = null, DOCS = [], TF = [], LEN = [], DF = {}, AVG = 1, NT = [], TT = [], kbP = null;
  function loadKB() {
    if (kbP) return kbP;
    kbP = fetch(ROOT + "data/ai-kb.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (kb) {
      KB = kb; DOCS = kb.docs; var tot = 0;
      DOCS.forEach(function (d, i) {
        var id = (d.u.split("#")[1] || "").replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/[-_]/g, " ");
        var m = {}, tt = tok(d.t + " " + (d.k || "") + " " + id), tx = tok(d.x), n = 0;
        var ts = {}; tt.forEach(function (t) { m[t] = (m[t] || 0) + 3; n += 3; ts[t] = 1; }); TT[i] = ts; d._i = i;
        NT[i] = " " + words(d.t + " " + d.x).join(" ") + " ";
        tx.forEach(function (t) { m[t] = (m[t] || 0) + 1; n++; });
        for (var t in m) DF[t] = (DF[t] || 0) + 1;
        TF[i] = m; LEN[i] = n; tot += n;
      });
      AVG = tot / Math.max(1, DOCS.length);
      return kb;
    });
    kbP.catch(function () { kbP = null; });
    return kbP;
  }
  function idf(t) { var n = DF[t] || 0; return Math.log(1 + (DOCS.length - n + 0.5) / (n + 0.5)); }
  function search(cs, extra) {
    var all = cs.concat((extra || []).map(function (c) { return { terms: c.terms.map(function (x) { return { t: x.t, w: x.w * 0.5 }; }), soft: 1 }; }));
    var k1 = 1.2, b = 0.6, res = [], pairs = [];
    for (var p = 0; p + 1 < cs.length; p++) if (cs[p].w0 && cs[p + 1].w0) pairs.push(" " + cs[p].w0 + " " + cs[p + 1].w0 + " ");
    for (var i = 0; i < DOCS.length; i++) {
      var m = TF[i], s = 0, hit = 0, need = 0, inT = 0;
      for (var c = 0; c < all.length; c++) {
        var best = 0, terms = all[c].terms, tHit = 0;
        for (var j = 0; j < terms.length; j++) {
          var f = m[terms[j].t]; if (!f) continue;
          if (TT[i][terms[j].t]) tHit = 1;
          var v = terms[j].w * idf(terms[j].t) * f * (k1 + 1) / (f + k1 * (1 - b + b * LEN[i] / AVG));
          if (v > best) best = v;
        }
        s += best; if (!all[c].soft) { need++; if (best > 0) hit++; inT += tHit; }
      }
      if (s <= 0) continue;
      for (p = 0; p < pairs.length; p++) if (NT[i].indexOf(pairs[p]) > -1) s += 2.5;   // the words appear together, as typed
      if (need && (inT >= 2 || need === 1) && inT === need) s += 4;                    // the heading says exactly what was asked
      var d = DOCS[i], cov = need ? hit / need : 1;
      s *= 0.45 + 0.55 * cov;
      if (d.s === SITE || d.s === "*") s *= 1.25;
      if (d.u.split("#")[0] === PATH) s *= 1.1;
      res.push({ d: d, s: s, cov: cov });
    }
    res.sort(function (a, b2) { return b2.s - a.s; });
    // two chunks of one section scored alike: start from the first chunk, it introduces the topic
    for (var r = 1; r < Math.min(6, res.length); r++) {
      var a0 = res[0].d, ar = res[r].d;
      if (ar.u === a0.u && ar.t === a0.t && ar._i < a0._i && res[r].s >= res[0].s * 0.6) { var sw = res[0]; res[0] = res[r]; res[r] = sw; }
    }
    return res;
  }
  function sentences(x) { return (x.match(/[^.!?؟۔。]+[.!?؟۔。]*["”’)]*\s*/g) || [x]).map(function (s) { return s.trim(); }).filter(Boolean); }
  function snippet(d, cs) {
    var ss = sentences(d.x), wc = function (s) { return s.split(/\s+/).length; };
    if (wc(d.x) <= 70) return d.x;
    var terms = {}; cs.forEach(function (c) { c.terms.forEach(function (t) { terms[t.t] = Math.max(terms[t.t] || 0, t.w * idf(t.t)); }); });
    var bi = 0, bs = -1;
    ss.forEach(function (s, i) { var sc = 0, seen = {}; tok(s).forEach(function (t) { if (terms[t] && !seen[t]) { sc += terms[t]; seen[t] = 1; } }); if (sc > bs) { bs = sc; bi = i; } });
    if (wc(ss[bi]) > 55) {   // a long run-on line (a list): show a window around the first matching word
      var ws = ss[bi].split(/\s+/), at = 0;
      for (var w = 0; w < ws.length; w++) { var tw = tok(ws[w])[0]; if (tw && terms[tw]) { at = w; break; } }
      var st = Math.max(0, at - 6); return (st ? "… " : "") + ws.slice(st, st + 48).join(" ") + (st + 48 < ws.length ? " …" : "");
    }
    var out = [ss[bi]], n = wc(ss[bi]), k = bi + 1;
    if (bi > 0 && n < 12) { out.unshift(ss[bi - 1]); n += wc(ss[bi - 1]); }
    while (k < ss.length && n + wc(ss[k]) <= 65) { out.push(ss[k]); n += wc(ss[k]); k++; }
    return out.join(" ");
  }
  function href(d) {
    var u = d.u, base = ROOT + u.replace(/^\//, "");
    if (d.h && !/^(Qur'an|Hadith)/.test(d.t)) {   // jump straight to the heading (text fragment)
      var w = d.t.replace(/^[^\p{L}\p{N}]+/u, "").split(/[:?]/)[0].trim().split(/\s+/).slice(0, 6).join(" ");
      if (w.length > 3) base += (u.indexOf("#") > -1 ? "" : "#") + ":~:text=" + encodeURIComponent(w).replace(/-/g, "%2D");
    }
    return base;
  }
  function samePage(d) { return d.u.split("#")[0] === PATH; }
  function scrollToDoc(d) {
    var want = d.t.replace(/\s+/g, " ").trim().toLowerCase(), el = null;
    if (d.h) {
      var hs = document.querySelectorAll("h1,h2,h3,h4,summary,dt,b,strong");
      for (var i = 0; i < hs.length; i++) { var t = hs[i].textContent.replace(/\s+/g, " ").trim().toLowerCase(); if (t && (t === want || (want.length > 12 && t.indexOf(want) === 0))) { el = hs[i]; break; } }
    }
    var id = d.u.split("#")[1];
    if (!el && id && id.indexOf(":") < 0) el = document.getElementById(id);
    if (!el) return false;
    var det = el.closest && el.closest("details"); if (det) det.open = true;
    el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
    return true;
  }

  /* ---------------- browser AI (all optional) ---------------- */
  var LM = self.LanguageModel, base = null, mode = "instant", lmState = "unavailable";
  var LM_OPTS = { expectedInputs: [{ type: "text", languages: ["en"] }], expectedOutputs: [{ type: "text", languages: ["en"] }] };
  var SYS = "You are the assistant on Adeel Rahman's websites (pakistani.luxury): coaching, real estate, acting, English lessons, mangoes, and his father Dr. Saleem Rahman's page. " +
    "Answer the visitor using ONLY the website excerpts in their message. Keep it short: 2 to 4 sentences of plain text. " +
    "If the excerpts don't contain the answer, say you're not sure and suggest messaging Adeel on WhatsApp. " +
    "Never invent prices, dates, phone numbers, guarantees or religious rulings. Be warm, respectful and direct.";
  function checkLM() {
    if (!LM || !LM.availability) return Promise.resolve("unavailable");
    return LM.availability(LM_OPTS).then(function (a) { lmState = a; if (a === "available") mode = "nano"; return a; }).catch(function () { return "unavailable"; });
  }
  function session(monitor) {
    if (base) return Promise.resolve(base);
    var o = { initialPrompts: [{ role: "system", content: SYS }] }; for (var k in LM_OPTS) o[k] = LM_OPTS[k];
    if (monitor) o.monitor = monitor;
    return LM.create(o).then(function (s) { base = s; mode = "nano"; return s; });
  }
  function streamInto(stream, onText, signal) {
    var reader = stream.getReader(), acc = "";
    function pump() {
      return reader.read().then(function (r) {
        if (r.done || (signal && signal.aborted)) return acc;
        var c = String(r.value); acc = c.indexOf(acc) === 0 && acc ? c : acc + c;   // older builds sent the whole text so far
        onText(acc); return pump();
      });
    }
    return pump();
  }

  /* ---------------- UI ---------------- */
  var css = document.createElement("style");
  css.textContent =
    "@property --aia-a{syntax:'<angle>';inherits:false;initial-value:0deg}" +
    ".aia-fab{position:fixed;z-index:939;right:16px;bottom:calc(92px + var(--wab-lift,0px) + env(safe-area-inset-bottom));display:flex;align-items:center;gap:.45rem;height:46px;padding:0 1.05rem 0 .8rem;border-radius:999px;border:2px solid transparent;background:linear-gradient(#0d1226,#0d1226) padding-box,conic-gradient(from var(--aia-a),#e8c87e,#c48bff,#6fd3ff,#e8c87e) border-box;animation:aiaSpin 6s linear infinite;color:#f6efe0;font:700 .95rem/1 system-ui,-apple-system,'Segoe UI',sans-serif;cursor:pointer;box-shadow:0 12px 30px -10px rgba(0,0,0,.65);transition:transform .2s,box-shadow .2s;touch-action:manipulation}" +
    ".aia-fab:hover{transform:translateY(-2px);box-shadow:0 16px 36px -10px rgba(0,0,0,.7),0 0 0 3px rgba(196,139,255,.25)}" +
    ".aia-fab:focus-visible{outline:3px solid #c48bff;outline-offset:3px}" +
    ".aia-fab svg{width:22px;height:22px;flex:none}" +
    ".aia-fab[aria-expanded=true]{opacity:0;pointer-events:none}" +
    ".jg-playing .aia-fab,.g3-lock .aia-fab{display:none!important}" +
    "@media(max-width:700px){.aia-fab{width:50px;height:50px;padding:0;justify-content:center;right:18px;bottom:calc(90px + var(--wab-lift,0px) + env(safe-area-inset-bottom))}.aia-fab span{display:none}.aia-fab svg{width:26px;height:26px}}" +
    ".aia-scrim{position:fixed;inset:0;z-index:9989;background:rgba(3,6,14,.55);display:none}" +
    ".aia{position:fixed;z-index:9990;right:16px;bottom:16px;width:min(420px,calc(100vw - 32px));height:min(660px,calc(100vh - 32px));display:flex;flex-direction:column;border-radius:22px;overflow:hidden;border:1px solid rgba(232,200,126,.45);background:#0b1020;color:#eef0f6;box-shadow:0 30px 80px -20px rgba(0,0,0,.85);font:15px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:left;animation:aiaIn .28s cubic-bezier(.22,1,.36,1);transform-origin:bottom right}" +
    ".aia[hidden]{display:none}" +
    ":where(.aia) :is(div,form,p,span,ul){margin:0;max-width:none;min-height:0}.aia{margin:0;padding:0}" +
    ".aia *{box-sizing:border-box;font:inherit;letter-spacing:normal;text-transform:none}" +
    "@keyframes aiaSpin{to{--aia-a:360deg}}" +
    "@keyframes aiaIn{from{opacity:0;transform:translateY(14px) scale(.97)}}" +
    "@media(max-width:700px){.aia{left:0;right:0;bottom:0;width:100%;height:min(88vh,700px);height:min(88dvh,700px);border-radius:22px 22px 0 0;border-width:1px 0 0;padding-bottom:env(safe-area-inset-bottom)}.aia-scrim.on{display:block}}" +
    ".aia__hd{display:flex;align-items:center;gap:.6rem;padding:.85rem .9rem .75rem 1rem;border-bottom:1px solid rgba(255,255,255,.08);background:linear-gradient(135deg,rgba(196,139,255,.14),rgba(232,200,126,.08))}" +
    ".aia__hd svg{width:26px;height:26px;flex:none}" +
    ".aia__ttl{flex:1;min-width:0}.aia__ttl b{display:block;font-weight:800;font-size:1rem;color:#fff}" +
    ".aia__mode{display:inline-flex;align-items:center;gap:.3rem;margin-top:.1rem;font-size:.72rem;font-weight:600;color:#b9bfd3}" +
    ".aia__mode i{width:7px;height:7px;border-radius:50%;background:#5ee08f;box-shadow:0 0 0 3px rgba(94,224,143,.18)}" +
    ".aia__mode.nano i{background:#c48bff;box-shadow:0 0 0 3px rgba(196,139,255,.25)}" +
    ".aia__x{width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.07);color:#fff;font-size:1.35rem;line-height:1;cursor:pointer;flex:none}" +
    ".aia__x:hover{background:rgba(255,255,255,.14)}" +
    ".aia__log{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:1rem .9rem .5rem;display:flex;flex-direction:column;gap:.75rem;scroll-behavior:smooth}" +
    ".aia__log>*{flex-shrink:0}" +
    ".aia__m{max-width:92%;padding:.65rem .85rem;border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere;margin:0}" +
    ".aia__m--u{align-self:flex-end;background:linear-gradient(135deg,#e8c87e,#c9a45c);color:#1a1405;border-bottom-right-radius:5px;font-weight:600}" +
    ".aia__m--b{align-self:flex-start;background:#161d33;border:1px solid rgba(255,255,255,.07);border-bottom-left-radius:5px;color:#eef0f6}" +
    ".aia__m--b strong{color:#fff;font-weight:800}" +
    ".aia__m ul{margin:.35rem 0 0;padding-left:1.1rem;white-space:normal}.aia__m li{margin:.2rem 0}" +
    ".aia__q{display:block;font-weight:800;color:#fff;margin-bottom:.25rem}" +
    ".aia__dots{display:inline-flex;gap:4px;padding:.3rem 0}.aia__dots i{width:7px;height:7px;border-radius:50%;background:#9aa3bd;animation:aiaDot 1s infinite ease-in-out}.aia__dots i:nth-child(2){animation-delay:.15s}.aia__dots i:nth-child(3){animation-delay:.3s}" +
    "@keyframes aiaDot{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}" +
    ".aia__src{display:flex;flex-direction:column;gap:.35rem;margin-top:.6rem;white-space:normal}" +
    ".aia__src a{display:flex;align-items:center;gap:.45rem;padding:.45rem .6rem;border-radius:10px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);color:#e8c87e;text-decoration:none;font-size:.82rem;font-weight:650;line-height:1.3}" +
    ".aia__src a span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}" +
    ".aia__src a:hover{background:rgba(232,200,126,.12)}.aia__src a small{margin-left:auto;color:#8f97ad;font-weight:600;font-size:.7rem;white-space:nowrap}" +
    ".aia__acts{display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.6rem;white-space:normal}" +
    ".aia__act{display:inline-flex;align-items:center;gap:.3rem;min-height:34px;padding:.35rem .7rem;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:transparent;color:#dfe3ee;font-size:.8rem;font-weight:650;cursor:pointer;text-decoration:none}" +
    ".aia__act:hover{background:rgba(255,255,255,.08)}.aia__act--wa{background:#1fa855;border-color:#1fa855;color:#fff}.aia__act--wa:hover{background:#25c062}" +
    ".aia__chips{display:flex;flex-wrap:wrap;gap:.4rem;padding:0 .9rem .6rem}" +
    ".aia__chip{min-height:34px;padding:.4rem .75rem;border-radius:999px;border:1px solid rgba(232,200,126,.35);background:rgba(232,200,126,.07);color:#f1dfb0;font-size:.8rem;font-weight:650;cursor:pointer;text-align:left;line-height:1.25}" +
    ".aia__chip:hover{background:rgba(232,200,126,.16)}" +
    "@media(max-width:700px){.aia__chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.aia__chips::-webkit-scrollbar{display:none}.aia__chip{white-space:nowrap;flex:none}}" +
    ".aia__f{display:flex;gap:.45rem;align-items:center;padding:.65rem .75rem;border-top:1px solid rgba(255,255,255,.08);background:#0d1326}" +
    ".aia__in{flex:1;min-width:0;height:44px;padding:0 .95rem;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:#121a30;color:#fff;font-size:16px;outline:none}" +
    ".aia__in:focus{border-color:#c48bff;box-shadow:0 0 0 3px rgba(196,139,255,.22)}.aia__in::placeholder{color:#8a92a8}" +
    ".aia__b{width:44px;height:44px;flex:none;border-radius:50%;border:0;display:grid;place-items:center;cursor:pointer;background:rgba(255,255,255,.08);color:#fff}" +
    ".aia__b svg{width:20px;height:20px}.aia__b--go{background:linear-gradient(135deg,#c48bff,#8a5cf6)}.aia__b--go:disabled{opacity:.5;cursor:default}" +
    ".aia__b--mic.on{background:#e5484d;animation:aiaPulse 1.2s infinite}@keyframes aiaPulse{50%{box-shadow:0 0 0 8px rgba(229,72,77,.2)}}" +
    ".aia__ft{padding:0 1rem .6rem;background:#0d1326;font-size:.7rem;color:#8a92a8;line-height:1.4}" +
    ".aia__ft button{border:0;background:none;color:#c9b2ff;text-decoration:underline;cursor:pointer;padding:0;font-size:.7rem}" +
    ".aia button:focus-visible,.aia a:focus-visible{outline:2px solid #c48bff;outline-offset:2px}" +
    ".aia .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    "@media(prefers-reduced-motion:reduce){.aia,.aia-fab,.aia__dots i,.aia__b--mic.on{animation:none}.aia__log{scroll-behavior:auto}}";
  document.head.appendChild(css);

  var SPARK = '<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="aiaG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".55" stop-color="#e8c87e"/><stop offset="1" stop-color="#c48bff"/></linearGradient></defs><path fill="url(#aiaG)" d="M10 2.5c.5 3.9 2.6 6 6.5 6.5-3.9.5-6 2.6-6.5 6.5-.5-3.9-2.6-6-6.5-6.5C7.4 8.5 9.5 6.4 10 2.5Z"/><path fill="url(#aiaG)" d="M18 13c.3 2.2 1.5 3.4 3.7 3.7-2.2.3-3.4 1.5-3.7 3.7-.3-2.2-1.5-3.4-3.7-3.7 2.2-.3 3.4-1.5 3.7-3.7Z"/></svg>';
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "aia-fab"; fab.setAttribute("aria-label", "Ask AI about this site"); fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "aiaPanel");
  fab.innerHTML = SPARK + "<span>Ask AI</span>";
  var land = document.createElement("aside"); land.setAttribute("aria-label", "Ask AI");
  land.appendChild(fab); document.body.appendChild(land);
  fab.addEventListener("pointerenter", function () { loadKB(); }, { once: true });
  fab.addEventListener("focus", function () { loadKB(); }, { once: true });
  fab.addEventListener("click", function () { open(); });

  var panel, log, input, go, mic, chipsBox, modeEl, foot, scrim, built = false, busy = false, lastConcepts = null, lastFocus = null;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function build() {
    built = true;
    scrim = el("div", "aia-scrim"); scrim.addEventListener("click", close); document.body.appendChild(scrim);
    panel = el("div", "aia"); panel.id = "aiaPanel"; panel.hidden = true;
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Ask AI"); panel.tabIndex = -1;
    panel.innerHTML =
      '<div class="aia__hd">' + SPARK.replace(/aiaG/g, "aiaG2") + '<div class="aia__ttl"><b>Ask AI</b><span class="aia__mode"><i></i><span>Instant answers · on your device</span></span></div>' +
      '<button type="button" class="aia__x" aria-label="Close">×</button></div>' +
      '<div class="aia__log" aria-live="polite"></div><div class="aia__chips"></div>' +
      '<form class="aia__f" autocomplete="off"><label class="sr" for="aiaIn">Your question</label>' +
      '<input class="aia__in" id="aiaIn" type="text" enterkeyhint="send" maxlength="300" placeholder="Ask anything about this site…">' +
      '<button type="button" class="aia__b aia__b--mic" aria-label="Ask by voice" hidden><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-2.1A7 7 0 0 0 19 12h-2Z"/></svg></button>' +
      '<button type="submit" class="aia__b aia__b--go" aria-label="Send"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg></button></form>' +
      '<div class="aia__ft">Answers come from this website&rsquo;s own pages. What you type stays on your device. <span class="aia__up"></span></div>';
    document.body.appendChild(panel);
    log = panel.querySelector(".aia__log"); input = panel.querySelector(".aia__in"); go = panel.querySelector(".aia__b--go");
    mic = panel.querySelector(".aia__b--mic"); chipsBox = panel.querySelector(".aia__chips"); modeEl = panel.querySelector(".aia__mode"); foot = panel.querySelector(".aia__up");
    panel.querySelector(".aia__x").addEventListener("click", close);
    panel.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.stopPropagation(); close(); } });
    panel.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); var q = input.value.trim(); if (q && !busy) { input.value = ""; ask(q); } });
    setupMic();
    bubble("b").textContent = T.hi;
    chips([{ t: "📝 Summarize this page", f: summarize }].concat(T.q.map(function (q) { return { t: q }; })));
    checkLM().then(updateMode);
    if (window.visualViewport) visualViewport.addEventListener("resize", fitViewport);
  }
  function fitViewport() {
    if (!panel || panel.hidden || innerWidth > 700) { if (panel) { panel.style.height = ""; panel.style.bottom = ""; } return; }
    var vv = visualViewport; panel.style.height = Math.min(vv.height - 8, innerHeight * 0.88, 700) + "px";
    panel.style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px";
  }
  function updateMode() {
    var span = modeEl.querySelector("span");
    if (mode === "nano") { modeEl.classList.add("nano"); span.textContent = "Built-in AI · running on your device"; foot.textContent = ""; return; }
    if (lmState === "downloadable" || lmState === "downloading") {
      foot.innerHTML = ""; var b = el("button", "", "Turn on your browser's built-in AI"); b.type = "button";
      foot.appendChild(b); foot.appendChild(document.createTextNode(" for fuller answers (one-time download, best on Wi-Fi)."));
      b.addEventListener("click", function () {
        foot.textContent = "Downloading the on-device model… 0%";
        var o = function (m) { m.addEventListener("downloadprogress", function (e) { foot.textContent = "Downloading the on-device model… " + Math.round((e.loaded || 0) * 100) + "%"; }); };
        base = null;
        session(o).then(function () { updateMode(); ga("ai_model_ready", { site: SITE }); }).catch(function () { foot.textContent = "The built-in AI couldn't start on this device. Instant answers still work."; });
      });
    }
  }

  function open(q) {
    if (!built) build();
    lastFocus = document.activeElement;
    panel.hidden = false; scrim.classList.add("on"); fab.setAttribute("aria-expanded", "true");
    fitViewport(); loadKB();
    if (matchMedia("(pointer:fine)").matches) input.focus(); else panel.focus();
    ga("ai_open", { site: SITE });
    if (q) ask(q);
  }
  function close() {
    if (!panel || panel.hidden) return;
    panel.hidden = true; scrim.classList.remove("on"); fab.setAttribute("aria-expanded", "false");
    try { speechSynthesis.cancel(); } catch (e) {}
    if (rec && listening) rec.abort();
    (lastFocus && lastFocus.focus ? lastFocus : fab).focus({ preventScroll: true });
  }
  window.askAI = function (q) { open(q); };

  function bubble(who) { var b = el("div", "aia__m aia__m--" + who); log.appendChild(b); scrollDown(); return b; }
  function scrollDown() { requestAnimationFrame(function () { log.scrollTop = log.scrollHeight; }); }
  function dots(b) { b.innerHTML = '<span class="aia__dots" aria-label="Thinking"><i></i><i></i><i></i></span>'; }
  function chips(list) {
    chipsBox.innerHTML = "";
    list.slice(0, 6).forEach(function (c) {
      var b = el("button", "aia__chip", c.t); b.type = "button";
      b.addEventListener("click", function () { if (busy) return; if (c.f) c.f(); else ask(c.t); });
      chipsBox.appendChild(b);
    });
  }
  function waLink(q) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(T.wa + q); }
  function lang(s) { return /[؀-ۿ]/.test(s) ? (/[ٹڈڑںےہھکگی]/.test(s) ? "ur" : "ar") : CJK.test(s) ? "ja" : "en"; }
  function addActions(b, q, text) {
    var acts = el("div", "aia__acts");
    var wa = el("a", "aia__act aia__act--wa", "💬 Ask Adeel on WhatsApp"); wa.href = waLink(q); wa.target = "_blank"; wa.rel = "noopener";
    if (SITE === "saleem") wa.textContent = "💬 Ask on WhatsApp";
    acts.appendChild(wa);
    if ("speechSynthesis" in window && text) {
      var sp = el("button", "aia__act", "🔊 Listen"); sp.type = "button";
      sp.addEventListener("click", function () {
        if (speechSynthesis.speaking) { speechSynthesis.cancel(); sp.textContent = "🔊 Listen"; return; }
        var u = new SpeechSynthesisUtterance(text.slice(0, 1200)), l = lang(text);
        u.lang = l === "ur" ? "ur-PK" : l === "ar" ? "ar-SA" : l === "ja" ? "ja-JP" : "en-US";
        u.onend = u.onerror = function () { sp.textContent = "🔊 Listen"; };
        speechSynthesis.speak(u); sp.textContent = "⏹ Stop";
      });
      acts.appendChild(sp);
    }
    var target = lang(q) !== "en" ? lang(q) : (navigator.language || "en").slice(0, 2).toLowerCase();
    if (text && target !== "en" && self.Translator && Translator.availability) {
      Translator.availability({ sourceLanguage: "en", targetLanguage: target }).then(function (a) {
        if (a === "unavailable") return;
        var name = target; try { name = new Intl.DisplayNames([target], { type: "language" }).of(target); } catch (e) {}
        var tb = el("button", "aia__act", "🌐 " + name); tb.type = "button"; tb.lang = target;
        tb.addEventListener("click", function () {
          tb.disabled = true; tb.textContent = "🌐 …";
          Translator.create({ sourceLanguage: "en", targetLanguage: target }).then(function (tr) { return tr.translate(text); }).then(function (out) {
            var p = el("p", "", out); p.dir = "auto"; p.lang = target; p.style.margin = ".6rem 0 0"; p.style.whiteSpace = "pre-wrap";
            b.insertBefore(p, acts); tb.remove(); scrollDown();
          }).catch(function () { tb.textContent = "🌐 " + name; tb.disabled = false; });
        });
        acts.appendChild(tb);
      }).catch(function () {});
    }
    b.appendChild(acts);
  }
  function addSources(b, hits) {
    var seen = {}, box = el("div", "aia__src"), n = 0;
    hits.forEach(function (h) {
      var key = h.d.u.split(":~:")[0]; if (seen[key] || n >= 3) return; seen[key] = 1; n++;
      var a = el("a"); a.href = href(h.d);
      a.appendChild(el("span", "", "↗ " + h.d.t)); a.appendChild(el("small", "", SITE_NAMES[h.d.s] || ""));
      a.addEventListener("click", function (e) {
        if (samePage(h.d) && scrollToDoc(h.d)) { e.preventDefault(); if (innerWidth <= 700) close(); }
        ga("ai_source_click", { site: SITE, to: h.d.s });
      });
      box.appendChild(a);
    });
    if (n) b.appendChild(box);
  }
  function richText(b, text) {   // the model may use **bold** and "- " bullets
    var lines = text.split(/\n+/), ul = null;
    b.textContent = "";
    lines.forEach(function (ln) {
      var li = /^\s*(?:[-*•]|\d+[.)])\s+(.*)$/.exec(ln), target;
      if (li) { if (!ul) { ul = el("ul"); b.appendChild(ul); } target = el("li"); ul.appendChild(target); ln = li[1]; }
      else { ul = null; if (b.childNodes.length) b.appendChild(document.createTextNode("\n")); target = b; }
      ln.split(/\*\*(.+?)\*\*/g).forEach(function (part, i) { if (!part) return; target.appendChild(i % 2 ? el("strong", "", part) : document.createTextNode(part.replace(/\*\*/g, ""))); });
    });
  }

  /* ---------------- answering ---------------- */
  var GREET = /^(hi+|hello|hey|salam|salaam|as+alam|aoa|asalam\S*|assalamu?\s*alaikum|wa?\s*alaikum|good (morning|evening|afternoon)|السلام\S*|سلام|こんにちは)[\s!.,]*$/i;
  var THANKS = /^(thanks?|thank you|thx|shukri?y?a|jazak\S*|jzk|شکریہ|جزاک\S*|ありがとう\S*)[\s!.,a-z]*$/i;
  var BOT = /\b(who|what) are you\b|\bare you (an? )?(bot|ai|robot|human|real|chatgpt)\b|\b(chatgpt|gemini nano|language model)\b/i;
  var CRISIS = /suicid|kill (my ?self|me)|end(ing)? my life|self[- ]?harm|want to die|don'?t want to live|khudkushi|خودکشی|مرنا چاہت/i;
  var CONTACT = /\b(contact|whats ?app|phone|call|email|e-mail|reach|number|message)\b|rabta|رابطہ|نمبر|واٹس/i;

  function ask(q) {
    busy = true; go.disabled = true; chipsBox.innerHTML = "";
    var u = bubble("u"); u.textContent = q; u.dir = "auto";
    var b = bubble("b"); dots(b);
    loadKB().then(function () { return answer(q, b); }, function () {
      b.textContent = "I couldn't load the site's answers just now (are you offline?). Adeel replies personally on WhatsApp.";
      addActions(b, q, "");
    }).then(function () { busy = false; go.disabled = false; scrollDown(); }, function () { busy = false; go.disabled = false; });
  }

  function answer(q, b) {
    var plain = q.trim();
    if (GREET.test(plain)) { b.textContent = ((SITE === "coach" || SITE === "umrah") ? "Wa alaikum assalam! " : "Hello! ") + "What would you like to know?"; chips(T.q.map(function (x) { return { t: x }; })); return; }
    if (THANKS.test(plain)) { b.textContent = (SITE === "coach" || SITE === "umrah") ? "Wa iyyak! May Allah make it easy for you. Anything else?" : "You're welcome! Anything else?"; return; }
    if (BOT.test(plain)) {
      b.textContent = "I'm the AI assistant for Adeel's websites. I answer only from what these pages say, and I run inside your browser: " +
        (mode === "nano" ? "right now your browser's built-in AI model is writing the answers." : "right now I'm using instant on-device search; on desktop Chrome with built-in AI turned on, an on-device model writes fuller answers.") +
        " For anything personal, Adeel replies on WhatsApp.";
      addActions(b, plain, b.textContent); return;
    }
    if (CRISIS.test(plain)) {
      b.textContent = "";
      b.appendChild(el("span", "aia__q", "You matter, and you're not alone."));
      b.appendChild(document.createTextNode("If you're in crisis or thinking of ending your life, please call or text 988 (Canada & US), or your local emergency number, right now. When you're safe, message Adeel: he'll make dua with you and listen."));
      addActions(b, plain, b.textContent); return;
    }
    var cs = concepts(plain);
    var short = !!lastConcepts && (cs.length <= 1 || (cs.length <= 3 && /^(and|also|what about|how about|aur|or|then|so)\b|\b(it|that|this|those|these|them|they|its|there|him|her)\b/i.test(plain)));
    if (CONTACT.test(plain) && cs.length <= 5 && !/angel|622|1111|\d{3}/.test(plain)) {
      var c = KB.contact || {};
      b.textContent = "";
      b.appendChild(el("span", "aia__q", "Reach Adeel directly"));
      b.appendChild(document.createTextNode("WhatsApp: +1 (613) 408 3945. He replies personally." + (c.email && SITE !== "saleem" ? "\nEmail: " + c.email : "")));
      addActions(b, plain, ""); ga("ai_question", { site: SITE, mode: "contact", found: 1 }); return;
    }
    if (!cs.length) { b.textContent = "Could you tell me a little more? For example: " + T.q[0]; chips(T.q.map(function (x) { return { t: x }; })); return; }
    var hits = search(cs, short ? lastConcepts : null);
    if (/\bwho('?s| is| are)\b|\bkaun\b|کون/i.test(plain) && hits.length) {   // "who is…": lead with the page's own introduction
      for (var w = 0; w < Math.min(8, hits.length); w++) if (hits[w].d.m && hits[w].s >= hits[0].s * 0.5) { hits.unshift(hits.splice(w, 1)[0]); break; }
    }
    var top = hits[0];
    var ok = top && top.s >= 2.2 && (top.cov >= 0.66 || (cs.length >= 4 && top.cov >= 0.5));
    ga("ai_question", { site: SITE, mode: mode, found: ok ? 1 : 0 });
    if (!ok) {
      b.textContent = "I couldn't find that on Adeel's sites. Ask him directly on WhatsApp: he replies personally.";
      addActions(b, plain, ""); related(hits.slice(0, 4)); return;
    }
    if (!short) lastConcepts = cs;
    var ctx = hits.filter(function (h) { return h.s >= top.s * 0.45; }).slice(0, 4);
    if (mode === "nano") return generate(plain, ctx, b).catch(function () { instant(plain, cs, hits, b); });
    instant(plain, cs, hits, b);
  }

  function instant(q, cs, hits, b) {
    var d = hits[0].d, text = snippet(d, cs);
    if (text.split(/\s+/).length < 16) {   // too thin on its own: add the next best passage from this site
      for (var i = 1; i < Math.min(5, hits.length); i++) {
        var h = hits[i]; if (h.d.x === d.x || (h.d.s !== d.s && h.d.s !== "*") || h.s < hits[0].s * 0.4) continue;
        text += "\n\n" + snippet(h.d, cs); break;
      }
      if (text.split(/\s+/).length < 16) {   // still thin: add the page's own summary
        var home = DOCS.filter(function (x) { return x.m && x.u === d.u.split("#")[0]; })[0];
        if (home && home.x !== d.x) text += "\n\n" + home.x;
      }
    }
    b.textContent = "";
    if (/\?$/.test(d.t) || d.h || /^(Qur'an|Hadith)/.test(d.t)) b.appendChild(el("span", "aia__q", d.t));
    var body = el("span", "", text); body.dir = "auto"; b.appendChild(body);
    addSources(b, hits.slice(0, 5));
    addActions(b, q, text);
    related(hits.slice(1, 6));
  }
  function related(hits) {
    var seen = {}, list = [];
    hits.forEach(function (h) { var t = h.d.t; if (/\?$/.test(t) && t.length < 80 && !seen[t]) { seen[t] = 1; list.push({ t: t }); } });
    if (list.length) chips(list.slice(0, 3)); else chips([{ t: "📝 Summarize this page", f: summarize }].concat(T.q.slice(0, 3).map(function (x) { return { t: x }; })));
  }

  function generate(q, ctx, b) {
    var excerpt = ctx.map(function (h, i) { return "[" + (i + 1) + "] " + h.d.t + " (" + (SITE_NAMES[h.d.s] || "") + ")\n" + h.d.x.split(/\s+/).slice(0, 140).join(" "); }).join("\n\n");
    var prompt = "Website excerpts:\n\n" + excerpt + "\n\nVisitor's question: " + q;
    var ctrl = new AbortController(), first = false;
    var timer = setTimeout(function () { if (!first) ctrl.abort(); }, 25000);
    return session().then(function (s) { return s.clone({ signal: ctrl.signal }); }).then(function (s) {
      var stream = s.promptStreaming(prompt, { signal: ctrl.signal });
      b.setAttribute("aria-busy", "true");
      return streamInto(stream, function (t) { if (!first) { first = true; b.textContent = ""; } richText(b, t); scrollDown(); }, ctrl.signal).then(function (t) {
        clearTimeout(timer); try { s.destroy(); } catch (e) {}
        if (!t.trim()) throw new Error("empty");
        b.removeAttribute("aria-busy");
        addSources(b, ctx); addActions(b, q, t); related(ctx.slice(1));
      });
    }).catch(function (e) { clearTimeout(timer); b.removeAttribute("aria-busy"); dots(b); throw e; });
  }

  /* ---------------- summarize this page ---------------- */
  function pageDocs() { return DOCS.filter(function (d) { return d.u.split("#")[0] === PATH && !/^(Qur'an|Hadith)/.test(d.t); }); }
  function summarize() {
    busy = true; go.disabled = true; chipsBox.innerHTML = "";
    bubble("u").textContent = "Summarize this page";
    var b = bubble("b"); dots(b);
    var done = function () { busy = false; go.disabled = false; scrollDown(); chips(T.q.map(function (x) { return { t: x }; })); };
    loadKB().then(function () {
      var docs = pageDocs(), text = docs.map(function (d) { return d.x; }).join("\n\n");
      if (!text) text = ((document.querySelector("main") || document.body).innerText || "").slice(0, 9000);
      ga("ai_summarize", { site: SITE });
      return viaSummarizer(text, b).catch(function () { return mode === "nano" ? viaModel(text, b) : Promise.reject(); }).catch(function () { outline(docs, b); });
    }).then(done, function () { b.textContent = "I couldn't load this page's summary just now."; done(); });
  }
  function viaSummarizer(text, b) {
    var S = self.Summarizer; if (!S || !S.availability) return Promise.reject();
    var o = { type: "key-points", format: "plain-text", length: "medium", expectedInputLanguages: ["en"], outputLanguage: "en", sharedContext: "A page from Adeel Rahman's website" };
    return S.availability(o).then(function (a) {
      if (a !== "available") throw 0;
      return S.create(o);
    }).then(function (sm) {
      var input = text.slice(0, 9000);
      var run = function (inp) { return streamInto(sm.summarizeStreaming(inp), function (t) { b.textContent = ""; b.appendChild(el("span", "aia__q", "Key points of this page")); var x = el("div"); richText(x, t); b.appendChild(x); scrollDown(); }); };
      return run(input).catch(function (e) { if (e && /Quota|TooMany/i.test(e.name || "")) return run(input.slice(0, 4000)); throw e; });
    });
  }
  function viaModel(text, b) {
    var ctrl = new AbortController();
    return session().then(function (s) { return s.clone(); }).then(function (s) {
      var stream = s.promptStreaming("Summarize this web page in 4 to 6 short bullet points for a visitor. Use only the text below.\n\n" + text.split(/\s+/).slice(0, 1400).join(" "), { signal: ctrl.signal });
      return streamInto(stream, function (t) { b.textContent = ""; b.appendChild(el("span", "aia__q", "Key points of this page")); var x = el("div"); richText(x, t); b.appendChild(x); scrollDown(); }).then(function (t) { if (!t.trim()) throw 0; });
    });
  }
  function outline(docs, b) {
    var seen = {}, items = [];
    docs.forEach(function (d) {
      if (!d.h || seen[d.t] || items.length >= 7) return; seen[d.t] = 1;
      var first = sentences(d.x)[0] || ""; if (first.split(/\s+/).length > 26) first = first.split(/\s+/).slice(0, 24).join(" ") + "…";
      items.push(d);
      d._f = first;
    });
    b.textContent = "";
    b.appendChild(el("span", "aia__q", items.length ? "This page covers" : "Summary"));
    if (!items.length) { b.appendChild(document.createTextNode((docs[0] && docs[0].x) || "This page is part of Adeel's website.")); return; }
    var ul = el("ul");
    items.forEach(function (d) {
      var li = el("li"), a = el("a", "", d.t); a.href = href(d); a.style.color = "#e8c87e"; a.style.fontWeight = "700";
      a.addEventListener("click", function (e) { if (scrollToDoc(d)) { e.preventDefault(); if (innerWidth <= 700) close(); } });
      li.appendChild(a); li.appendChild(document.createTextNode(": " + d._f)); ul.appendChild(li);
    });
    b.appendChild(ul);
  }

  /* ---------------- voice input ---------------- */
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, rec = null, listening = false;
  function setupMic() {
    if (!SR) return;
    mic.hidden = false;
    mic.addEventListener("click", function () {
      if (listening) { rec.stop(); return; }
      rec = new SR(); var nl = (navigator.language || "en-US");
      rec.lang = SITE === "teacher" && /^ja/.test(nl) ? "ja-JP" : /^(ur|hi|pa)/.test(nl) ? "ur-PK" : /^en/.test(nl) ? nl : "en-US";
      rec.interimResults = true; rec.maxAlternatives = 1;
      rec.onstart = function () { listening = true; mic.classList.add("on"); mic.setAttribute("aria-label", "Stop listening"); input.placeholder = "Listening…"; };
      rec.onresult = function (e) {
        var t = "", fin = false; for (var i = e.resultIndex; i < e.results.length; i++) { t += e.results[i][0].transcript; if (e.results[i].isFinal) fin = true; }
        input.value = t; if (fin && t.trim() && !busy) { input.value = ""; ask(t.trim()); }
      };
      rec.onend = rec.onerror = function () { listening = false; mic.classList.remove("on"); mic.setAttribute("aria-label", "Ask by voice"); input.placeholder = "Ask anything about this site…"; };
      try { rec.start(); } catch (e) {}
    });
  }

  /* ---------------- ?ask=… links open the assistant with a question ---------------- */
  try {
    var pq = new URLSearchParams(location.search).get("ask");
    if (pq) setTimeout(function () { open(pq.slice(0, 300)); }, 600);
  } catch (e) {}
})();
