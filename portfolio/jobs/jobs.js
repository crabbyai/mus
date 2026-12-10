/* ============================================================
   Jobs page: remote job application & marketing assistant.
   - English / Urdu / Hindi switch (English is in the HTML, for SEO)
   - 3-step sign-up form: saved as a draft on this device, sent to the
     private inbox (shared/inbox.js, data-inbox on the form), then
     WhatsApp opens with the application filled in
   - Applicant ID, referral links (?ref=), share buttons, QR + poster
   ============================================================ */
(function () {
  "use strict";
  var C = window.COACH || {};
  var WA = C.whatsapp || "16134083945";
  var LI = "https://www.linkedin.com/in/employer";
  var PAGE = "https://crabbyai.github.io/mus/jobs/";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function waLink(text) { return "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function ga(n, p) { try { if (window.gtag) gtag("event", n, p || {}); } catch (e) {} }

  /* ---------------- translations ---------------- */
  var T = {
    en: {
      "step": "Step {n} of 3", "err.req": "Please fill this in.", "err.wa": "Enter a WhatsApp number with country code, e.g. +92 300 1234567",
      "err.email": "That email doesn't look right.", "err.url": "Paste the full link to your profile.", "err.mission": "Pick at least one mission.",
      "err.agree": "Please agree to the rules to continue.", "err.file": "Please choose a PDF, Word file or photo under 15 MB.", "f.testph": "Dear Hiring Manager, I'd like to introduce Adeel Rahman…", "ok.h": "Application received, {name}!", "ok.copied": "Copied!",
      "prev": "You already applied: <b>{id}</b>.", "prev.wa": "Send it on WhatsApp again", "m5.a": "Visit my main site →",
      "k.work": "The work", "k.day": "A day", "k.pay": "Pay", "k.who": "You", "k.join": "Join", "k.apply": "Apply", "k.share": "Share",
      "f.choose": "Choose…", "f.ref": "Referred by (optional)", "mc.all": "All of them", "share.name": "Your name (optional)",
      "fin.h": "Ready to start earning from home?", "fin.p": "Sign up in 2 minutes, then message me on WhatsApp for your instructions.", "mbar.go": "Sign up"
    },
    ur: {
      "nav.back": "میرے تمام صفحات", "hero.badge": "بھرتی جاری ہے · گھر سے کام · ماہانہ تنخواہ", "hero.eyebrow": "ریموٹ جاب ایپلیکیشن اور مارکیٹنگ اسسٹنٹ",
      "hero.h1": "ہر مہینے تنخواہ لیں اور مجھے <em>نوکری دلوانے</em> میں مدد کریں",
      "hero.sub": "پاکستان، بھارت یا کہیں سے بھی گھر بیٹھے کام کریں۔ نوکری ملنے تک روزانہ میری طرف سے نوکریوں کے لیے اپلائی کریں، پارٹنر اور کلائنٹ ڈھونڈیں، اور میری ویب سائٹس کی مارکیٹنگ کریں۔ لنکڈاِن، فائیور اور اپ ورک کے فری لانسرز بھی خوش آمدید۔",
      "hero.cta": "ابھی سائن اپ کریں · 2 منٹ", "hero.wa": "واٹس ایپ پر پوچھیں", "hero.call": "واٹس ایپ پر کال کریں",
      "c1": "پاکستان", "c2": "بھارت", "c3": "دنیا بھر سے", "c4": "موبائل یا لیپ ٹاپ", "c5": "اپنی مرضی کے اوقات", "c6": "ماہانہ ادائیگی", "c7": "اپلائی کرنے کی کوئی فیس نہیں",
      "jc.meta": "ریموٹ · فل یا پارٹ ٹائم · تنخواہ دار", "jc.rep": "روزانہ رپورٹ کی مثال",
      "r1": "24 درخواستیں بھیجیں: جاپان", "r2": "6 آم کے کاشتکاروں سے رابطہ: ملتان", "r3": "3 ڈائریکٹرز کو پچ کیا: کراچی", "r4": "5 پوسٹس شیئر کیں: میرے تمام صفحات",
      "k.work": "کام", "k.day": "ایک دن", "k.pay": "تنخواہ", "k.who": "آپ", "k.join": "شمولیت", "k.apply": "درخواست", "k.share": "شیئر",
      "missions.h": "آپ کے 5 مشن", "missions.p": "ایک چنیں یا سب کریں۔ سی وی، لنکس، میسج ٹیمپلیٹس اور ٹارگٹ لسٹیں میں دوں گا۔ آپ رابطہ کریں اور روزانہ رپورٹ بھیجیں۔",
      "m1.t": "جاپان میں انگلش ٹیچنگ کی نوکریوں کے لیے اپلائی کریں", "m1.p": "پورے جاپان میں ALT، ایکائیوا، انٹرنیشنل اسکول اور آن لائن انگلش ٹیچر کی نوکریوں کے لیے میری طرف سے بڑی تعداد میں اپلائی کریں۔",
      "m1.b1": "ویب سائٹس: GaijinPot Jobs، JET Programme، Indeed Japan، Ohayo Sensei اور ALT ڈسپیچ کمپنیاں", "m1.b2": "میری اصل سی وی اور کور لیٹر استعمال کریں؛ ہر درخواست کا ریکارڈ رکھیں", "m1.b3": "مثال کے طور پر ہدف: روزانہ 20 سے زیادہ درخواستیں", "m1.a": "میرا ٹیچر پیج دیکھیں ←",
      "m2.t": "میرے ساتھ شراکت کے لیے ملتانی آم کے کاشتکار ڈھونڈیں", "m2.p": "ملتان اور جنوبی پنجاب کے باغ مالکان ڈھونڈیں جو میرے ساتھ چونسا، انور رٹول اور سندھڑی ایکسپورٹ کرنا چاہیں۔",
      "m2.b1": "کاشتکاروں، منڈی کے بیوپاریوں اور باغات کے گروپس سے کال اور میسج پر رابطہ کریں (اردو، پنجابی یا سرائیکی مددگار ہے)", "m2.b2": "نام، باغ کی جگہ، رقبہ، اقسام اور واٹس ایپ نمبر جمع کریں", "m2.b3": "انہیں میرے آم ایکسپورٹ پیج سے متعارف کروائیں", "m2.a": "میرا آم کا پیج دیکھیں ←",
      "m3.t": "کراچی کے فلم ڈائریکٹرز سے مجھے کام دلوائیں", "m3.p": "کراچی (اور لاہور) کے ڈائریکٹرز، پروڈیوسرز اور کاسٹنگ ٹیموں کو فلم، ڈرامہ، اشتہار اور ویب سیریز کے کرداروں کے لیے میرا تعارف کروائیں۔",
      "m3.b1": "انسٹاگرام، فیس بک گروپس، لنکڈاِن اور پروڈکشن ہاؤسز کی ویب سائٹس پر ڈائریکٹرز اور کاسٹنگ کالز ڈھونڈیں", "m3.b2": "میرا ایکٹر پیج اور شو ریل ایک مختصر، شائستہ پیغام کے ساتھ بھیجیں", "m3.b3": "جوابات نوٹ کریں اور کالز یا آڈیشنز طے کریں", "m3.a": "میرا ایکٹر پیج دیکھیں ←",
      "m4.t": "تیسری آنکھ کھولنے کے خواہشمند مغربی لوگ ڈھونڈیں", "m4.p": "امریکہ، برطانیہ، کینیڈا، یورپ اور آسٹریلیا کے ان لوگوں تک پہنچیں جو مینیفیسٹیشن اور سنکرونیسٹی کے ذریعے زندگی میں اپنی خواہشات پانا چاہتے ہیں، اور انہیں میری کوچنگ کی دعوت دیں۔",
      "m4.b1": "ریڈٹ، فیس بک، انسٹاگرام اور ٹک ٹاک کی روحانی کمیونٹیز میں انہیں ڈھونڈیں (ہر گروپ کے اصول مانیں)", "m4.b2": "میرا مفت مواد شیئر کریں اور انہیں سیشن کی دعوت دیں", "m4.b3": "کبھی نتائج کا وعدہ نہ کریں: ایماندار اور نرم رہیں", "m4.a": "میرا کوچنگ پیج دیکھیں ←",
      "m5.t": "میرے تمام صفحات کی مارکیٹنگ کریں", "m5.p": "میری ویب سائٹس پر وزیٹرز بڑھائیں: ایکٹنگ، ٹیچنگ، آم، رئیل اسٹیٹ، کوچنگ اور مزید۔",
      "m5.b1": "لنکڈاِن، فیس بک، انسٹاگرام، ٹک ٹاک، واٹس ایپ گروپس اور اسٹیٹس پر پوسٹ کریں", "m5.b2": "مختصر پوسٹس، کمنٹس اور جوابات لکھیں (ٹیمپلیٹس دیے جائیں گے)", "m5.b3": "ہر ہفتے کلکس اور نئے فالوورز کا حساب رکھیں", "m5.a": "میری مرکزی ویب سائٹ دیکھیں ←",
      "bonus.t": "بونس: جرمن شیفرڈ اسٹڈ ڈھونڈیں", "bonus.p": "جرمن شیفرڈ بریڈرز کو جانتے ہیں؟ میری کالی مادہ کے لیے خالص نسل، رجسٹرڈ اسٹڈ ڈھونڈنے میں مدد کریں۔", "bonus.a": "جرمن شیفرڈ پیج دیکھیں ←",
      "day.h": "کام کا ایک دن کیسا ہوتا ہے", "day.p": "صرف مثال: آپ کے اوقات اور ہدف ہم مل کر طے کریں گے۔",
      "d1.t": "صبح", "d1.p": "آج کے ہدف اور نئی نوکریوں کے لیے واٹس ایپ دیکھیں", "d2.t": "دوپہر", "d2.p": "جاپان میں 20 سے زیادہ ٹیچنگ نوکریوں کے لیے اپلائی کریں اور ہر ایک نوٹ کریں",
      "d3.t": "سہ پہر", "d3.p": "آم کے کاشتکاروں، کراچی کے ڈائریکٹرز یا مینیفیسٹیشن کے خواہشمندوں سے رابطہ کریں", "d4.t": "شام", "d4.p": "میرے صفحات شیئر کریں، پھر واٹس ایپ پر روزانہ رپورٹ بھیجیں",
      "pay.h": "تنخواہ اور سہولیات", "p1.t": "ماہانہ تنخواہ", "p1.p": "ایک مقررہ ماہانہ رقم، جو آپ کے اوقات کے مطابق کام شروع کرنے سے پہلے طے ہوگی۔", "p2.t": "مکمل طور پر گھر سے", "p2.p": "اپنے موبائل یا لیپ ٹاپ پر گھر سے کام کریں۔",
      "p3.t": "لچکدار اوقات", "p3.p": "پارٹ ٹائم یا فل ٹائم؛ پڑھائی یا دوسری نوکری کے ساتھ بھی۔", "p4.t": "سب کچھ دیا جائے گا", "p4.p": "سی وی، لنکس، میسج ٹیمپلیٹس اور ٹارگٹ لسٹیں۔",
      "p5.t": "طویل مدتی", "p5.p": "میری نوکری لگنے تک جاری، اور اس کے بعد بھی مارکیٹنگ کا کام چلتا رہے گا۔", "p6.t": "اصل ہنر", "p6.p": "جاب ہنٹنگ، آؤٹ ریچ، سیلز اور ڈیجیٹل مارکیٹنگ کا تجربہ۔",
      "who.h": "مجھے کیسے لوگ چاہئیں", "who.must": "ضروری", "who.nice": "ہو تو بہترین",
      "w1": "اچھی تحریری انگریزی: آپ آجروں اور کلائنٹس کو لکھیں گے", "w2": "اسمارٹ فون یا لیپ ٹاپ اور قابلِ اعتماد انٹرنیٹ", "w3": "واٹس ایپ، اور ہر کام کے دن ایک مختصر رپورٹ", "w4": "ایماندار، شائستہ اور مستقل مزاج",
      "n1": "اردو، پنجابی یا سرائیکی (آم کے کاشتکاروں کے لیے)", "n2": "جاپانی زبان، کسی بھی سطح پر", "n3": "کراچی کی فلم اور ڈرامہ انڈسٹری میں جان پہچان", "n4": "لنکڈاِن، فائیور، اپ ورک، یا سیلز یا ریکروٹنگ کا تجربہ", "n5": "سوشل میڈیا اور کینوا کی مہارت",
      "rules.h": "ہمارے ایمانداری کے اصول", "rl1": "صرف میری اصل سی وی اور سچی معلومات سے اپلائی کریں", "rl2": "اسپام نہیں: ہر ویب سائٹ اور گروپ کے اصول مانیں", "rl3": "ہر پیغام میں شائستہ اور باادب رہیں", "rl4": "روزانہ ایمانداری سے رپورٹ کریں: صرف اصل نمبر",
      "safe.h": "محفوظ رہیں", "safe.p": "میں یہ نوکری دینے یا جاری رکھنے کے لیے آپ سے کبھی کوئی رقم نہیں مانگوں گا۔ میرے سرکاری رابطے صرف واٹس ایپ <bdi dir=\"ltr\">+1 613 408 3945</bdi> اور میرا لنکڈاِن ہیں۔",
      "steps.h": "شامل ہونے کا طریقہ", "s1.t": "نیچے سائن اپ کریں", "s1.p": "تقریباً 2 منٹ لگتے ہیں۔", "s2.t": "واٹس ایپ پر میسج کریں", "s2.p": "آپ کی درخواست خود بخود لکھی ہوئی کھلے گی۔ بس سینڈ دبائیں۔",
      "s3.t": "اسٹارٹر پیک حاصل کریں", "s3.p": "سی وی، لنکس، ٹیمپلیٹس اور آپ کے پہلے ہدف۔", "s4.t": "کام شروع کریں، تنخواہ پائیں", "s4.p": "کام کریں، روزانہ رپورٹ بھیجیں، ماہانہ تنخواہ پائیں۔",
      "form.h": "نوکری کے لیے سائن اپ کریں", "form.p": "آپ کی معلومات سیدھی مجھ تک آتی ہیں۔ جمع کرواتے ہی واٹس ایپ آپ کی درخواست کے ساتھ کھل جائے گا۔",
      "step": "مرحلہ {n} از 3", "st1": "آپ کے بارے میں", "st2": "مشن اور مہارتیں", "st3": "دستیابی",
      "f.name": "پورا نام", "f.wa": "واٹس ایپ نمبر (کنٹری کوڈ کے ساتھ)", "f.country": "ملک", "f.city": "شہر", "f.email": "ای میل (اختیاری)", "f.profile": "لنکڈاِن، فائیور یا اپ ورک پروفائل (اختیاری)", "f.choose": "منتخب کریں…",
      "f.missions": "آپ کون سے مشن کرنا چاہتے ہیں؟", "f.langs": "آپ کون سی زبانیں بولتے ہیں", "f.exp": "آپ کا تجربہ", "e0": "نیا ہوں", "e1": "کچھ تجربہ ہے", "e2": "ریکروٹنگ، سیلز یا مارکیٹنگ کا تجربہ ہے",
      "mc.japan": "جاپان ٹیچنگ نوکریاں", "mc.mango": "آم کے کاشتکار", "mc.film": "کراچی ڈائریکٹرز", "mc.third": "مینیفیسٹیشن کلائنٹس", "mc.mkt": "صفحات کی مارکیٹنگ", "mc.gsd": "جرمن شیفرڈ اسٹڈ", "mc.all": "سب",
      "f.source": "یہ نوکری آپ کو کہاں ملی؟", "f.ref": "کس نے بھیجا (اختیاری)", "f.hours": "روزانہ کتنے گھنٹے", "f.start": "آپ کب شروع کر سکتے ہیں؟",
      "o.today": "آج", "o.week": "اسی ہفتے", "o.next": "اگلے ہفتے", "o.month": "اگلے مہینے", "f.pay": "متوقع ماہانہ تنخواہ (اختیاری)", "f.why": "میں آپ کو کیوں رکھوں؟",
      "f.agree": "میں ایمانداری کے اصولوں اور واٹس ایپ پر رابطے سے متفق ہوں۔", "f.saved": "لکھتے ہوئے اسی ڈیوائس پر محفوظ ہو رہا ہے۔",
      "btn.next": "اگلا", "btn.back": "واپس", "btn.submit": "جمع کریں اور واٹس ایپ کھولیں",
      "err.req": "براہ کرم یہ پُر کریں۔", "err.wa": "کنٹری کوڈ کے ساتھ واٹس ایپ نمبر لکھیں، جیسے <bdi dir=\"ltr\">+92 300 1234567</bdi>", "err.email": "یہ ای میل درست نہیں لگتی۔", "err.url": "اپنی پروفائل کا پورا لنک لکھیں۔", "err.mission": "کم از کم ایک مشن چنیں۔", "err.agree": "آگے بڑھنے کے لیے اصولوں سے اتفاق کریں۔", "err.file": "براہ کرم 15 MB سے چھوٹی PDF، ورڈ فائل یا تصویر چنیں۔", "f.test": "مختصر تحریری ٹیسٹ: 3 سے 5 لائنوں میں جاپان کے کسی اسکول کو میرا تعارف لکھیں (انگریزی میں)", "f.rec": "(تجویز کردہ)", "f.testh": "اس سے آپ کی تحریری انگریزی کا اندازہ ہوتا ہے۔ بالکل درست ہونا ضروری نہیں۔", "f.cv": "آپ کی سی وی (اختیاری)", "f.cvh": "PDF، ورڈ یا تصویر، 15 MB تک۔", "ok.kit": "اگلا قدم: اپنی ٹیم کٹ کھولیں۔ اس میں میری سی وی، تیار پیغامات، ٹریکر اور روزانہ رپورٹ ہے۔", "ok.kitb": "ٹیم کٹ کھولیں ←", "ok.cvb": "میری سی وی دیکھیں", "form.team": "پہلے سے میری ٹیم میں ہیں؟ <a href=\"kit/\">ٹیم کٹ کھولیں ←</a>",
      "ok.h": "{name}، آپ کی درخواست موصول ہو گئی!", "ok.id": "آپ کی درخواست آئی ڈی", "ok.p": "آخری قدم: اسے واٹس ایپ پر مجھے بھیجیں تاکہ میں آپ کو ہدایات بھیج سکوں۔",
      "ok.wa": "واٹس ایپ پر بھیجیں", "ok.call": "واٹس ایپ پر کال کریں", "ok.copy": "درخواست کاپی کریں", "ok.copied": "کاپی ہو گیا!", "ok.new": "نئی درخواست",
      "prev": "آپ پہلے ہی اپلائی کر چکے ہیں: <b>{id}</b>۔", "prev.wa": "دوبارہ واٹس ایپ پر بھیجیں",
      "share.h": "کسی کو نوکری کی ضرورت ہے؟", "share.p": "یہ صفحہ شیئر کریں۔ اپنا نام لکھیں تاکہ لنک سے پتا چلے کہ آپ نے بھیجا۔", "share.name": "آپ کا نام (اختیاری)", "share.copy": "لنک کاپی کریں",
      "share.qr": "کیو آر ڈاؤن لوڈ کریں", "share.print": "پوسٹر پرنٹ کریں", "share.status": "واٹس ایپ اسٹیٹس کا متن کاپی کریں",
      "faq.h": "سوالات",
      "q1": "کیا یہ اصلی، تنخواہ والی نوکری ہے؟", "a1": "جی ہاں۔ یہ براہِ راست میرے، عدیل احمد رحمان، کے لیے گھر سے کام والی تنخواہ دار نوکری ہے۔ تنخواہ ماہانہ ہے اور کام شروع کرنے سے پہلے واٹس ایپ پر طے ہوگی۔",
      "q2": "تنخواہ کتنی ہے؟", "a2": "یہ آپ کے اوقات اور تجربے پر منحصر ہے۔ فارم میں اپنی متوقع تنخواہ لکھیں، اور کام شروع کرنے سے پہلے ہم ایک مقررہ ماہانہ رقم طے کریں گے۔",
      "q3": "کیا مجھے کچھ ادا کرنا ہوگا؟", "a3": "کبھی نہیں۔ اپلائی، ٹریننگ یا آغاز کی کوئی فیس نہیں۔ اگر کوئی میرے نام پر پیسے مانگے تو وہ فراڈ ہے: مجھے واٹس ایپ پر بتائیں۔",
      "q4": "کیا تجربہ ضروری ہے؟", "a4": "نہیں۔ اچھی تحریری انگریزی، ایمانداری اور مستقل مزاجی سب سے اہم ہیں۔ آپ کو ٹیمپلیٹس اور قدم بہ قدم ہدایات ملیں گی۔",
      "q5": "کیا میں پڑھائی یا دوسری نوکری کے ساتھ پارٹ ٹائم کر سکتا ہوں؟", "a5": "جی ہاں۔ فارم میں اپنے اوقات چنیں؛ روزانہ 2 سے 4 گھنٹے بھی کافی مددگار ہیں۔",
      "q6": "کون اپلائی کر سکتا ہے؟", "a6": "کوئی بھی، کہیں سے بھی۔ یہ نوکری خاص طور پر پاکستان اور بھارت کے لوگوں کے لیے ہے، اور لنکڈاِن، فائیور اور اپ ورک کے فری لانسرز بھی خوش آمدید ہیں۔",
      "q7": "ادائیگی کیسے ہوگی؟", "a7": "کام شروع کرنے سے پہلے ہم آپ کے ملک میں چلنے والا ادائیگی کا طریقہ طے کریں گے۔",
      "q8": "کیا میں فائیور یا اپ ورک کے ذریعے کام کر سکتا ہوں؟", "a8": "فارم میں بتا دیں، ہم واٹس ایپ پر بات کر لیں گے۔",
      "q9": "سائن اپ کے بعد کیا ہوگا؟", "a9": "اپنی درخواست آئی ڈی واٹس ایپ پر بھیجیں۔ میں آپ کو اسٹارٹر پیک اور پہلے ہدف بھیجوں گا۔",
      "fin.h": "گھر بیٹھے کمانا شروع کرنے کے لیے تیار ہیں؟", "fin.p": "2 منٹ میں سائن اپ کریں، پھر ہدایات کے لیے واٹس ایپ پر میسج کریں۔",
      "foot.p": "پاکستان، بھارت اور دنیا بھر سے ریموٹ اسسٹنٹس کی بھرتی", "mbar.go": "سائن اپ"
    },
    hi: {
      "nav.back": "← मेरे सभी पेज", "hero.badge": "भर्ती जारी · घर से काम · मासिक सैलरी", "hero.eyebrow": "रिमोट जॉब एप्लीकेशन और मार्केटिंग असिस्टेंट",
      "hero.h1": "हर महीने सैलरी पाएँ और मुझे <em>नौकरी दिलाने</em> में मदद करें",
      "hero.sub": "पाकिस्तान, भारत या कहीं से भी घर बैठे काम करें। नौकरी मिलने तक रोज़ मेरी ओर से नौकरियों के लिए अप्लाई करें, पार्टनर और क्लाइंट ढूँढें, और मेरी वेबसाइटों की मार्केटिंग करें। LinkedIn, Fiverr और Upwork के फ्रीलांसर भी स्वागत हैं।",
      "hero.cta": "अभी साइन अप करें · 2 मिनट", "hero.wa": "WhatsApp पर पूछें", "hero.call": "WhatsApp पर कॉल करें",
      "c1": "पाकिस्तान", "c2": "भारत", "c3": "दुनिया भर से", "c4": "मोबाइल या लैपटॉप", "c5": "अपनी सुविधा के घंटे", "c6": "मासिक भुगतान", "c7": "अप्लाई करने की कोई फ़ीस नहीं",
      "jc.meta": "रिमोट · फुल या पार्ट टाइम · सैलरी वाली", "jc.rep": "रोज़ की रिपोर्ट का उदाहरण",
      "r1": "24 आवेदन भेजे: जापान", "r2": "6 आम किसानों से संपर्क: मुल्तान", "r3": "3 डायरेक्टर्स को पिच किया: कराची", "r4": "5 पोस्ट शेयर कीं: मेरे सभी पेज",
      "k.work": "काम", "k.day": "एक दिन", "k.pay": "सैलरी", "k.who": "आप", "k.join": "जुड़ें", "k.apply": "आवेदन", "k.share": "शेयर",
      "missions.h": "आपके 5 मिशन", "missions.p": "एक चुनें या सभी करें। CV, लिंक, मैसेज टेम्पलेट और टारगेट लिस्ट मैं दूँगा। आप संपर्क करें और रोज़ रिपोर्ट भेजें।",
      "m1.t": "जापान में इंग्लिश टीचिंग की नौकरियों के लिए अप्लाई करें", "m1.p": "पूरे जापान में ALT, ईकाइवा, इंटरनेशनल स्कूल और ऑनलाइन इंग्लिश टीचर की नौकरियों के लिए मेरी ओर से बड़ी संख्या में अप्लाई करें।",
      "m1.b1": "वेबसाइट: GaijinPot Jobs, JET Programme, Indeed Japan, Ohayo Sensei और ALT डिस्पैच कंपनियाँ", "m1.b2": "मेरा असली CV और कवर लेटर इस्तेमाल करें; हर आवेदन का रिकॉर्ड रखें", "m1.b3": "उदाहरण लक्ष्य: रोज़ 20+ आवेदन", "m1.a": "मेरा टीचर पेज देखें →",
      "m2.t": "मेरे साथ साझेदारी के लिए मुल्तानी आम के किसान ढूँढें", "m2.p": "मुल्तान और दक्षिण पंजाब के बाग़ मालिक ढूँढें जो मेरे साथ चौंसा, अनवर रटौल और सिंधड़ी एक्सपोर्ट करना चाहें।",
      "m2.b1": "किसानों, मंडी व्यापारियों और बाग़ों के ग्रुप से कॉल और मैसेज पर संपर्क करें (उर्दू, पंजाबी या सरायकी मददगार है)", "m2.b2": "नाम, बाग़ की जगह, रकबा, किस्में और WhatsApp नंबर जमा करें", "m2.b3": "उन्हें मेरे आम एक्सपोर्ट पेज से परिचित कराएँ", "m2.a": "मेरा आम वाला पेज देखें →",
      "m3.t": "कराची के फ़िल्म डायरेक्टर्स से मुझे काम दिलाएँ", "m3.p": "कराची (और लाहौर) के डायरेक्टर्स, प्रोड्यूसर्स और कास्टिंग टीमों को फ़िल्म, ड्रामा, विज्ञापन और वेब-सीरीज़ के रोल के लिए मेरा परिचय दें।",
      "m3.b1": "Instagram, Facebook ग्रुप, LinkedIn और प्रोडक्शन हाउस की वेबसाइटों पर डायरेक्टर्स और कास्टिंग कॉल ढूँढें", "m3.b2": "मेरा एक्टर पेज और शोरील एक छोटे, विनम्र मैसेज के साथ भेजें", "m3.b3": "जवाब नोट करें और कॉल या ऑडिशन तय करें", "m3.a": "मेरा एक्टर पेज देखें →",
      "m4.t": "तीसरी आँख खोलना चाहने वाले पश्चिमी लोग ढूँढें", "m4.p": "अमेरिका, ब्रिटेन, कनाडा, यूरोप और ऑस्ट्रेलिया के उन लोगों तक पहुँचें जो मैनिफ़ेस्टेशन और सिंक्रोनिसिटी से ज़िंदगी में अपनी इच्छाएँ पाना चाहते हैं, और उन्हें मेरी कोचिंग के लिए आमंत्रित करें।",
      "m4.b1": "Reddit, Facebook, Instagram और TikTok की आध्यात्मिक कम्युनिटी में उन्हें ढूँढें (हर ग्रुप के नियम मानें)", "m4.b2": "मेरा मुफ़्त कंटेंट शेयर करें और उन्हें सेशन के लिए बुलाएँ", "m4.b3": "कभी नतीजों का वादा न करें: ईमानदार और विनम्र रहें", "m4.a": "मेरा कोचिंग पेज देखें →",
      "m5.t": "मेरे सभी पेजों की मार्केटिंग करें", "m5.p": "मेरी वेबसाइटों पर विज़िटर बढ़ाएँ: एक्टिंग, टीचिंग, आम, रियल एस्टेट, कोचिंग और भी बहुत कुछ।",
      "m5.b1": "LinkedIn, Facebook, Instagram, TikTok, WhatsApp ग्रुप और स्टेटस पर पोस्ट करें", "m5.b2": "छोटी पोस्ट, कमेंट और जवाब लिखें (टेम्पलेट दिए जाएँगे)", "m5.b3": "हर हफ़्ते क्लिक और नए फ़ॉलोअर्स का हिसाब रखें", "m5.a": "मेरी मुख्य वेबसाइट देखें →",
      "bonus.t": "बोनस: जर्मन शेफर्ड स्टड ढूँढें", "bonus.p": "जर्मन शेफर्ड ब्रीडर्स को जानते हैं? मेरी काली मादा के लिए शुद्ध नस्ल, रजिस्टर्ड स्टड ढूँढने में मदद करें।", "bonus.a": "जर्मन शेफर्ड पेज देखें →",
      "day.h": "काम का एक दिन कैसा होता है", "day.p": "सिर्फ़ उदाहरण: आपके घंटे और लक्ष्य हम मिलकर तय करेंगे।",
      "d1.t": "सुबह", "d1.p": "आज के लक्ष्य और नई नौकरियों के लिए WhatsApp देखें", "d2.t": "दोपहर", "d2.p": "जापान में 20+ टीचिंग नौकरियों के लिए अप्लाई करें और हर एक नोट करें",
      "d3.t": "दोपहर बाद", "d3.p": "आम किसानों, कराची के डायरेक्टर्स या मैनिफ़ेस्टेशन चाहने वालों से संपर्क करें", "d4.t": "शाम", "d4.p": "मेरे पेज शेयर करें, फिर WhatsApp पर रोज़ की रिपोर्ट भेजें",
      "pay.h": "सैलरी और सुविधाएँ", "p1.t": "मासिक सैलरी", "p1.p": "एक तय मासिक रक़म, जो आपके घंटों के हिसाब से काम शुरू करने से पहले तय होगी।", "p2.t": "पूरी तरह घर से", "p2.p": "अपने मोबाइल या लैपटॉप पर घर से काम करें।",
      "p3.t": "लचीले घंटे", "p3.p": "पार्ट टाइम या फुल टाइम; पढ़ाई या दूसरी नौकरी के साथ भी।", "p4.t": "सब कुछ दिया जाएगा", "p4.p": "CV, लिंक, मैसेज टेम्पलेट और टारगेट लिस्ट।",
      "p5.t": "लंबे समय का काम", "p5.p": "मेरी नौकरी लगने तक जारी, और उसके बाद भी मार्केटिंग का काम चलता रहेगा।", "p6.t": "असली हुनर", "p6.p": "जॉब हंटिंग, आउटरीच, सेल्स और डिजिटल मार्केटिंग का अनुभव।",
      "who.h": "मुझे कैसे लोग चाहिए", "who.must": "ज़रूरी", "who.nice": "हो तो बढ़िया",
      "w1": "अच्छी लिखित अंग्रेज़ी: आप एम्प्लॉयर्स और क्लाइंट्स को लिखेंगे", "w2": "स्मार्टफ़ोन या लैपटॉप और भरोसेमंद इंटरनेट", "w3": "WhatsApp, और हर काम के दिन एक छोटी रिपोर्ट", "w4": "ईमानदार, विनम्र और नियमित",
      "n1": "उर्दू, पंजाबी या सरायकी (आम किसानों के लिए)", "n2": "जापानी भाषा, किसी भी स्तर पर", "n3": "कराची की फ़िल्म और ड्रामा इंडस्ट्री में जान-पहचान", "n4": "LinkedIn, Fiverr, Upwork, या सेल्स या रिक्रूटिंग का अनुभव", "n5": "सोशल मीडिया और Canva की जानकारी",
      "rules.h": "हमारे ईमानदारी के नियम", "rl1": "सिर्फ़ मेरे असली CV और सच्ची जानकारी से अप्लाई करें", "rl2": "स्पैम नहीं: हर वेबसाइट और ग्रुप के नियम मानें", "rl3": "हर मैसेज में विनम्र और सम्मानजनक रहें", "rl4": "रोज़ ईमानदारी से रिपोर्ट करें: सिर्फ़ असली आँकड़े",
      "safe.h": "सुरक्षित रहें", "safe.p": "मैं यह नौकरी देने या जारी रखने के लिए आपसे कभी कोई पैसा नहीं माँगूँगा। मेरे आधिकारिक संपर्क सिर्फ़ WhatsApp <bdi dir=\"ltr\">+1 613 408 3945</bdi> और मेरा LinkedIn हैं।",
      "steps.h": "जुड़ने का तरीका", "s1.t": "नीचे साइन अप करें", "s1.p": "लगभग 2 मिनट लगते हैं।", "s2.t": "WhatsApp पर मैसेज करें", "s2.p": "आपका आवेदन अपने आप लिखा हुआ खुलेगा। बस सेंड दबाएँ।",
      "s3.t": "स्टार्टर पैक पाएँ", "s3.p": "CV, लिंक, टेम्पलेट और आपके पहले लक्ष्य।", "s4.t": "काम शुरू करें, सैलरी पाएँ", "s4.p": "काम करें, रोज़ रिपोर्ट भेजें, हर महीने सैलरी पाएँ।",
      "form.h": "नौकरी के लिए साइन अप करें", "form.p": "आपकी जानकारी सीधे मुझ तक आती है। सबमिट करते ही WhatsApp आपके आवेदन के साथ खुल जाएगा।",
      "step": "चरण {n} / 3", "st1": "आपके बारे में", "st2": "मिशन और हुनर", "st3": "उपलब्धता",
      "f.name": "पूरा नाम", "f.wa": "WhatsApp नंबर (कंट्री कोड के साथ)", "f.country": "देश", "f.city": "शहर", "f.email": "ईमेल (वैकल्पिक)", "f.profile": "LinkedIn, Fiverr या Upwork प्रोफ़ाइल (वैकल्पिक)", "f.choose": "चुनें…",
      "f.missions": "आप कौन-से मिशन करना चाहते हैं?", "f.langs": "आप कौन-सी भाषाएँ बोलते हैं", "f.exp": "आपका अनुभव", "e0": "नया हूँ", "e1": "थोड़ा अनुभव है", "e2": "रिक्रूटिंग, सेल्स या मार्केटिंग का अनुभव है",
      "mc.japan": "जापान टीचिंग नौकरियाँ", "mc.mango": "आम किसान", "mc.film": "कराची डायरेक्टर्स", "mc.third": "मैनिफ़ेस्टेशन क्लाइंट्स", "mc.mkt": "पेजों की मार्केटिंग", "mc.gsd": "जर्मन शेफर्ड स्टड", "mc.all": "सभी",
      "f.source": "यह नौकरी आपको कहाँ मिली?", "f.ref": "किसने भेजा (वैकल्पिक)", "f.hours": "रोज़ कितने घंटे", "f.start": "आप कब शुरू कर सकते हैं?",
      "o.today": "आज", "o.week": "इसी हफ़्ते", "o.next": "अगले हफ़्ते", "o.month": "अगले महीने", "f.pay": "अपेक्षित मासिक सैलरी (वैकल्पिक)", "f.why": "मैं आपको क्यों रखूँ?",
      "f.agree": "मैं ईमानदारी के नियमों और WhatsApp पर संपर्क से सहमत हूँ।", "f.saved": "लिखते समय इसी डिवाइस पर सेव हो रहा है।",
      "btn.next": "आगे →", "btn.back": "← पीछे", "btn.submit": "सबमिट करें और WhatsApp खोलें",
      "err.req": "कृपया इसे भरें।", "err.wa": "कंट्री कोड के साथ WhatsApp नंबर लिखें, जैसे +91 98765 43210", "err.email": "यह ईमेल सही नहीं लगता।", "err.url": "अपनी प्रोफ़ाइल का पूरा लिंक लिखें।", "err.mission": "कम से कम एक मिशन चुनें।", "err.agree": "आगे बढ़ने के लिए नियमों से सहमति दें।", "err.file": "कृपया 15 MB से छोटी PDF, Word फ़ाइल या फ़ोटो चुनें।", "f.test": "छोटा लेखन टेस्ट: 3 से 5 लाइनों में जापान के किसी स्कूल को मेरा परिचय लिखें (अंग्रेज़ी में)", "f.rec": "(सुझाया गया)", "f.testh": "इससे आपकी लिखित अंग्रेज़ी का पता चलता है। बिल्कुल सही होना ज़रूरी नहीं।", "f.cv": "आपका CV (वैकल्पिक)", "f.cvh": "PDF, Word या फ़ोटो, 15 MB तक।", "ok.kit": "अगला कदम: अपनी टीम किट खोलें। इसमें मेरा CV, तैयार मैसेज, ट्रैकर और रोज़ की रिपोर्ट है।", "ok.kitb": "टीम किट खोलें →", "ok.cvb": "मेरा CV देखें", "form.team": "पहले से मेरी टीम में हैं? <a href=\"kit/\">टीम किट खोलें →</a>",
      "ok.h": "{name}, आपका आवेदन मिल गया!", "ok.id": "आपकी आवेदन आईडी", "ok.p": "आख़िरी क़दम: इसे WhatsApp पर मुझे भेजें ताकि मैं आपको निर्देश भेज सकूँ।",
      "ok.wa": "WhatsApp पर भेजें", "ok.call": "WhatsApp पर कॉल करें", "ok.copy": "आवेदन कॉपी करें", "ok.copied": "कॉपी हो गया!", "ok.new": "नया आवेदन",
      "prev": "आप पहले ही अप्लाई कर चुके हैं: <b>{id}</b>।", "prev.wa": "दोबारा WhatsApp पर भेजें",
      "share.h": "किसी को नौकरी चाहिए?", "share.p": "यह पेज शेयर करें। अपना नाम लिखें ताकि लिंक से पता चले कि आपने भेजा।", "share.name": "आपका नाम (वैकल्पिक)", "share.copy": "लिंक कॉपी करें",
      "share.qr": "QR डाउनलोड करें", "share.print": "पोस्टर प्रिंट करें", "share.status": "WhatsApp स्टेटस टेक्स्ट कॉपी करें",
      "faq.h": "सवाल",
      "q1": "क्या यह असली, सैलरी वाली नौकरी है?", "a1": "जी हाँ। यह सीधे मेरे, अदील अहमद रहमान, के लिए घर से काम वाली सैलरी की नौकरी है। सैलरी मासिक है और काम शुरू करने से पहले WhatsApp पर तय होगी।",
      "q2": "सैलरी कितनी है?", "a2": "यह आपके घंटों और अनुभव पर निर्भर है। फ़ॉर्म में अपनी अपेक्षित सैलरी लिखें, और काम शुरू करने से पहले हम एक तय मासिक रक़म तय करेंगे।",
      "q3": "क्या मुझे कुछ भुगतान करना होगा?", "a3": "कभी नहीं। अप्लाई, ट्रेनिंग या शुरुआत की कोई फ़ीस नहीं। अगर कोई मेरे नाम पर पैसे माँगे तो वह धोखा है: मुझे WhatsApp पर बताएँ।",
      "q4": "क्या अनुभव ज़रूरी है?", "a4": "नहीं। अच्छी लिखित अंग्रेज़ी, ईमानदारी और नियमितता सबसे ज़रूरी हैं। आपको टेम्पलेट और क़दम-दर-क़दम निर्देश मिलेंगे।",
      "q5": "क्या मैं पढ़ाई या दूसरी नौकरी के साथ पार्ट टाइम कर सकता हूँ?", "a5": "जी हाँ। फ़ॉर्म में अपने घंटे चुनें; रोज़ 2 से 4 घंटे भी काफ़ी मददगार हैं।",
      "q6": "कौन अप्लाई कर सकता है?", "a6": "कोई भी, कहीं से भी। यह नौकरी ख़ास तौर पर पाकिस्तान और भारत के लोगों के लिए है, और LinkedIn, Fiverr और Upwork के फ्रीलांसर भी स्वागत हैं।",
      "q7": "भुगतान कैसे होगा?", "a7": "काम शुरू करने से पहले हम आपके देश में चलने वाला भुगतान का तरीका तय करेंगे।",
      "q8": "क्या मैं Fiverr या Upwork के ज़रिए काम कर सकता हूँ?", "a8": "फ़ॉर्म में बता दें, हम WhatsApp पर बात कर लेंगे।",
      "q9": "साइन अप के बाद क्या होगा?", "a9": "अपनी आवेदन आईडी WhatsApp पर भेजें। मैं आपको स्टार्टर पैक और पहले लक्ष्य भेजूँगा।",
      "fin.h": "घर बैठे कमाई शुरू करने के लिए तैयार हैं?", "fin.p": "2 मिनट में साइन अप करें, फिर निर्देशों के लिए WhatsApp पर मैसेज करें।",
      "foot.p": "पाकिस्तान, भारत और दुनिया भर से रिमोट असिस्टेंट की भर्ती", "mbar.go": "साइन अप"
    }
  };
  var lang = "en";
  function t(k, vars) {
    var s = (T[lang] && T[lang][k]) || T.en[k] || "";
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); });
    return s;
  }
  function setLang(l) {
    lang = T[l] ? l : "en";
    var root = document.documentElement;
    root.lang = lang; root.dir = lang === "ur" ? "rtl" : "ltr";
    $$("[data-t]").forEach(function (el) {
      if (el._en === undefined) el._en = el.innerHTML;
      var k = el.getAttribute("data-t"), s = lang === "en" ? (T.en[k] || el._en) : (T[lang][k] || T.en[k] || el._en);
      if (el.innerHTML !== s) el.innerHTML = s;
    });
    $$("[data-tp]").forEach(function (el) { el.placeholder = t(el.getAttribute("data-tp")); });
    $$(".lang button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang)); });
    var fl = $("#f-lang"); if (fl) fl.value = lang;
    $$(".f.bad .msg").forEach(function (m) { if (m._k) m.innerHTML = t(m._k); });
    showStep(step, true);
    if (okName) $("#okh").textContent = t("ok.h", { name: okName });
    renderPrev();
    store("jobs_lang", lang);
  }

  /* ---------------- WhatsApp links ---------------- */
  var hello = "Hi Adeel, I'm interested in the remote job application & marketing assistant job on your website.";
  $$(".js-wa").forEach(function (a) { a.href = waLink(hello); a.addEventListener("click", function () { ga("jobs_whatsapp_click"); }); });
  $$(".js-call").forEach(function (a) { a.addEventListener("click", function () { ga("jobs_call_click"); }); });
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- query params: lang, ref, source ---------------- */
  var qs = new URLSearchParams(location.search);
  var ref = (qs.get("ref") || store("jobs_ref") || "").replace(/[<>"]/g, "").slice(0, 40);
  if (qs.get("ref")) store("jobs_ref", ref);
  function guessSource() {
    var s = (qs.get("src") || qs.get("utm_source") || "").toLowerCase(), r = (document.referrer || "").toLowerCase();
    var map = [["linkedin", "LinkedIn"], ["lnkd", "LinkedIn"], ["fiverr", "Fiverr"], ["upwork", "Upwork"], ["whatsapp", "WhatsApp"], ["wa.me", "WhatsApp"],
      ["facebook", "Facebook"], ["fb.", "Facebook"], ["instagram", "Instagram"], ["tiktok", "TikTok"], ["google", "Google search"], ["rozee", "Rozee.pk"], ["indeed", "Indeed"], ["telegram", "Telegram"], ["t.me", "Telegram"]];
    for (var i = 0; i < map.length; i++) if (s.indexOf(map[i][0]) >= 0 || r.indexOf(map[i][0]) >= 0) return map[i][1];
    return ref ? "A friend" : "";
  }

  /* ---------------- the form ---------------- */
  var form = $("#jf"), step = 1, okName = "";
  var steps = $$("fieldset.step", form);
  var bBack = $("#back"), bNext = $("#next"), bGo = $("#go");
  function showStep(n, quiet) {
    step = n;
    steps.forEach(function (fs) { fs.hidden = Number(fs.getAttribute("data-step")) !== n; });
    $("#pbar").style.width = (n / 3 * 100) + "%";
    $("#ptxt").textContent = t("step", { n: n });
    $$("[data-sn]").forEach(function (li) { if (Number(li.getAttribute("data-sn")) === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    bBack.hidden = n === 1; bNext.hidden = n === 3; bGo.hidden = n !== 3;
    if (!quiet) {
      var top = form.getBoundingClientRect().top + scrollY - 80;
      if (Math.abs(scrollY - top) > 40) scrollTo({ top: top, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      var first = steps[n - 1].querySelector("input:not([type=hidden]),select,textarea");
      if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); } }, 50);
    }
  }
  function fieldOf(el) { return el.closest(".f"); }
  function bad(el, key) {
    var f = fieldOf(el); if (!f) return;
    f.classList.add("bad");
    var m = f.querySelector(".msg"); if (m) { m._k = key; m.innerHTML = t(key); }
    if (el.setAttribute && el.tagName) el.setAttribute("aria-invalid", "true");
  }
  function good(el) {
    var f = fieldOf(el); if (!f) return;
    f.classList.remove("bad");
    var m = f.querySelector(".msg"); if (m) { m._k = ""; m.textContent = ""; }
    if (el.removeAttribute) el.removeAttribute("aria-invalid");
  }
  function digits(s) { return String(s || "").replace(/\D/g, ""); }
  function checkStep(n) {
    var firstBad = null, fs = steps[n - 1];
    function fail(el, key) { bad(el, key); if (!firstBad) firstBad = el; }
    $$("input,select,textarea", fs).forEach(function (el) {
      if (el.type === "checkbox" || el.type === "radio" || el.type === "hidden") return;
      var v = (el.value || "").trim();
      if (el.required && !v) return fail(el, "err.req");
      if (el.name === "whatsapp" && v && (digits(v).length < 10 || digits(v).length > 15)) return fail(el, "err.wa");
      if (el.type === "email" && v && !el.checkValidity()) return fail(el, "err.email");
      if (el.type === "url" && v && !/^https?:\/\/\S+\.\S+/.test(v)) return fail(el, "err.url");
      if (el.type === "file" && el.files && el.files[0] && (el.files[0].size > 15 * 1024 * 1024 || !/\.(pdf|docx?|jpe?g|png|webp)$/i.test(el.files[0].name))) return fail(el, "err.file");
      good(el);
    });
    if (n === 2) {
      var mp = $("#missionsPick");
      if (!$$("input:checked", mp).length) fail(mp, "err.mission"); else good(mp);
    }
    if (n === 3) {
      var ag = $("#f-agree");
      if (!ag.checked) fail(ag, "err.agree"); else good(ag);
    }
    if (firstBad) { var foc = firstBad.matches && firstBad.matches("input,select,textarea") ? firstBad : firstBad.querySelector("input"); if (foc) foc.focus(); return false; }
    return true;
  }
  bNext.addEventListener("click", function () { if (checkStep(step)) { showStep(step + 1); ga("jobs_step", { step: step }); } });
  bBack.addEventListener("click", function () { showStep(step - 1); });
  // Enter in a text field moves on instead of submitting half a form
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio])")) { e.preventDefault(); if (step < 3) bNext.click(); else bGo.click(); }
  });
  // live clean-up of errors
  form.addEventListener("input", function (e) { if (fieldOf(e.target) && fieldOf(e.target).classList.contains("bad")) good(e.target.closest(".pick") ? e.target.closest(".pick") : e.target); saveDraft(); count(); });
  form.addEventListener("change", function (e) {
    if (e.target.name === "missions" && e.target.value === "All of them" && e.target.checked) $$("input[name=missions]", form).forEach(function (c) { c.checked = true; });
    if (e.target.name === "missions") good($("#missionsPick"));
    if (e.target.id === "f-agree") good(e.target);
    saveDraft();
  });
  var prof = $("#f-profile");
  prof.addEventListener("blur", function () { var v = prof.value.trim(); if (v && !/^https?:\/\//i.test(v) && /\./.test(v)) prof.value = "https://" + v.replace(/^\/+/, ""); });
  var why = $("#f-why"), whyc = $("#whyc");
  function count() { whyc.textContent = why.value.length + " / 600"; }

  /* drafts: kept on this device only */
  var SKIP = { applicant_id: 1, lang: 1, website: 1, file: 1 };
  function saveDraft() {
    var o = {};
    $$("input,select,textarea", form).forEach(function (el) {
      if (!el.name || SKIP[el.name]) return;
      if (el.type === "checkbox" || el.type === "radio") { if (el.checked) (o[el.name] = o[el.name] || []).push(el.value); }
      else if (el.value) o[el.name] = el.value;
    });
    o._step = step;
    store("jobs_draft", JSON.stringify(o));
  }
  function loadDraft() {
    var o; try { o = JSON.parse(store("jobs_draft") || "null"); } catch (e) { o = null; }
    if (!o) return;
    $$("input,select,textarea", form).forEach(function (el) {
      if (!el.name || SKIP[el.name] || !(el.name in o)) return;
      if (el.type === "checkbox" || el.type === "radio") el.checked = [].concat(o[el.name]).indexOf(el.value) >= 0;
      else el.value = o[el.name];
    });
    count();
  }

  function newId() {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "", r = new Uint32Array(6);
    try { crypto.getRandomValues(r); } catch (e) { for (var j = 0; j < 6; j++) r[j] = Math.floor(Math.random() * 1e9); }
    for (var i = 0; i < 6; i++) s += a[r[i] % a.length];
    return "AR-" + s;
  }
  function val(name) {
    var els = $$("[name='" + name + "']", form);
    if (!els.length) return "";
    if (els[0].type === "checkbox" || els[0].type === "radio") return els.filter(function (e) { return e.checked; }).map(function (e) { return e.value; }).join(", ");
    return (els[0].value || "").trim();
  }
  function summary(id) {
    var L = ["Hi Adeel! I signed up for the Remote Job Application & Marketing Assistant job.", "", "Applicant ID: " + id,
      "Name: " + val("name"), "WhatsApp: " + val("whatsapp"), "Country: " + val("country") + (val("city") ? " (" + val("city") + ")" : "")];
    if (val("email")) L.push("Email: " + val("email"));
    if (val("profile")) L.push("Profile: " + val("profile"));
    L.push("Missions: " + (val("missions") || "-"));
    if (val("languages")) L.push("Languages: " + val("languages"));
    if (val("experience")) L.push("Experience: " + val("experience"));
    L.push("Hours a day: " + val("hours"), "Can start: " + val("start"));
    if (val("pay")) L.push("Expected salary: " + val("pay") + " " + val("currency") + " a month");
    if (val("source")) L.push("Found the job on: " + val("source"));
    if (val("ref")) L.push("Referred by: " + val("ref"));
    if (val("message")) L.push("", "Why hire me: " + val("message"));
    if (val("writing_sample")) L.push("", "Writing test: " + val("writing_sample"));
    var cvf = $("#f-file"); if (cvf && cvf.files && cvf.files[0]) L.push("", "CV: uploaded on the website (" + cvf.files[0].name + ")");
    return L.join("\n");
  }
  var lastText = "";
  bGo.addEventListener("click", function () {
    for (var n = 1; n <= 3; n++) if (!checkStep(n)) { if (n !== step) showStep(n); checkStep(n); return; }
    $("#f-id").value = newId();
    if (form.requestSubmit) form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var id = $("#f-id").value || newId();
    lastText = summary(id);
    okName = val("name").split(/\s+/)[0] || "";
    store("jobs_app", JSON.stringify({ id: id, text: lastText, at: Date.now() }));
    store("jobs_draft", null);
    var link = waLink(lastText);
    $("#okwa").href = link;
    $("#okid").textContent = id;
    $("#okh").textContent = t("ok.h", { name: okName });
    form.hidden = true; $("#ok").hidden = false; $("#prev").hidden = true;
    try { $("#ok").focus({ preventScroll: true }); } catch (er) {}
    $("#ok").scrollIntoView({ block: "center" });
    ga("jobs_signup", { country: val("country"), source: val("source") });
    try { window.open(link, "_blank", "noopener"); } catch (er) {}
  });
  function copy(text, btn) {
    var done = function () { if (!btn) return; var o = btn.innerHTML; btn.textContent = t("ok.copied"); setTimeout(function () { btn.innerHTML = o; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    else fallback();
    function fallback() { var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove(); }
  }
  $("#okcopy").addEventListener("click", function () { copy(lastText, this); });
  $("#oknew").addEventListener("click", function () {
    form.reset(); form.hidden = false; $("#ok").hidden = true; okName = "";
    $("#f-ref").value = ref; showStep(1); count();
  });
  function renderPrev() {
    var p = $("#prev"), a; try { a = JSON.parse(store("jobs_app") || "null"); } catch (e) { a = null; }
    if (!a || !a.id || !$("#ok").hidden) { p.hidden = true; return; }
    p.innerHTML = "<span>✅ " + t("prev", { id: a.id.replace(/[^A-Z0-9-]/g, "") }) + "</span>";
    var b = document.createElement("a"); b.className = "btn btn--wa btn--sm"; b.target = "_blank"; b.rel = "noopener"; b.href = waLink(a.text || ""); b.textContent = t("prev.wa");
    p.appendChild(b); p.hidden = false;
  }

  /* ---------------- share, QR, poster ---------------- */
  var refIn = $("#refname");
  function slug(s) { return String(s || "").trim().toLowerCase().replace(/[^a-z0-9؀-ۿऀ-ॿ]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30); }
  function shareUrl() { var s = slug(refIn.value); return PAGE + (s ? "?ref=" + encodeURIComponent(s) : ""); }
  function shareText() { return "Remote job, salaried, work from home (Pakistan · India · worldwide): help apply to jobs and market websites. No fees. Sign up in 2 minutes:"; }
  function statusText(u) { return "📢 HIRING · Remote & salaried\n💼 Job Application & Marketing Assistant\n🏠 Work from home · flexible hours · paid monthly\n🇵🇰 🇮🇳 🌍 No fees, ever\n👉 Sign up: " + u; }
  function updShare() {
    var u = shareUrl(), tx = shareText();
    $("#sh-wa").href = "https://wa.me/?text=" + encodeURIComponent(tx + " " + u);
    $("#sh-li").href = "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(u);
    $("#sh-fb").href = "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(u);
    $("#sh-tg").href = "https://t.me/share/url?url=" + encodeURIComponent(u) + "&text=" + encodeURIComponent(tx);
    $("#sh-x").href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(tx) + "&url=" + encodeURIComponent(u);
    $("#qrurl").textContent = u.replace(/^https:\/\//, "");
    if (qrReady) drawQR();
  }
  refIn.addEventListener("input", function () { store("jobs_myname", refIn.value); clearTimeout(updShare._t); updShare._t = setTimeout(updShare, 250); });
  refIn.value = store("jobs_myname") || "";
  $("#copylink").addEventListener("click", function () { copy(shareUrl(), this); ga("jobs_share", { via: "copy" }); });
  $("#sh-status").addEventListener("click", function () { copy(statusText(shareUrl()), this); ga("jobs_share", { via: "status" }); });
  $$(".share__btns a").forEach(function (a) { a.addEventListener("click", function () { ga("jobs_share", { via: a.id }); }); });
  var nat = $("#sh-native");
  if (navigator.share) { nat.hidden = false; nat.addEventListener("click", function () { navigator.share({ title: document.title, text: shareText(), url: shareUrl() }).catch(function () {}); }); }

  var qrReady = false, qrLoading = null;
  function loadQR() {
    if (window.qrcode) { qrReady = true; return Promise.resolve(); }
    if (qrLoading) return qrLoading;
    qrLoading = new Promise(function (res, rej) {
      var s = document.createElement("script"); s.src = "../actor/js/vendor/qrcode.js"; s.onload = function () { qrReady = !!window.qrcode; res(); }; s.onerror = rej; document.head.appendChild(s);
    });
    return qrLoading;
  }
  function matrix(text) { var q = window.qrcode(0, "M"); q.addData(text); q.make(); return q; }
  function svgFor(text) {
    var q = matrix(text), n = q.getModuleCount(), d = "";
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += "M" + c + " " + r + "h1v1h-1z";
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n + " " + n + '" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0a0d1a" d="' + d + '"/></svg>';
  }
  function drawQR() { $("#qr").innerHTML = svgFor(shareUrl()); }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); loadQR().then(drawQR).catch(function () {}); } }, { rootMargin: "400px" });
    io.observe($("#share"));
  } else loadQR().then(drawQR).catch(function () {});
  $("#qrdl").addEventListener("click", function () {
    loadQR().then(function () {
      var u = shareUrl(), q = matrix(u), n = q.getModuleCount(), cell = Math.floor(560 / (n + 8)), pad = cell * 4, size = cell * n + pad * 2;
      var cv = document.createElement("canvas"); cv.width = size; cv.height = size + 150;
      var x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = "#0a0d1a";
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect(pad + c * cell, pad + r * cell, cell, cell);
      x.textAlign = "center"; x.font = "800 30px Manrope, system-ui, sans-serif"; x.fillText("WE'RE HIRING · Remote · Salaried", size / 2, size + 40);
      x.font = "600 22px Manrope, system-ui, sans-serif"; x.fillStyle = "#444"; x.fillText(u.replace(/^https:\/\//, ""), size / 2, size + 82);
      x.fillText("WhatsApp +1 613 408 3945", size / 2, size + 116);
      var a = document.createElement("a"); a.download = "pakistani-luxury-jobs-qr.png"; a.href = cv.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
      ga("jobs_share", { via: "qr" });
    }).catch(function () {});
  });
  $("#poster").addEventListener("click", function () {
    loadQR().then(function () { $("#pq").innerHTML = svgFor(shareUrl()); $("#purl").textContent = shareUrl().replace(/^https:\/\//, ""); window.print(); ga("jobs_share", { via: "poster" }); }).catch(function () { window.print(); });
  });

  /* ---------------- sticky mobile bar ---------------- */
  var mbar = $("#mbar"), heroCta = $(".hero .ctas"), applyS = $("#apply");
  if ("IntersectionObserver" in window && mbar) {
    var vis = { hero: true, apply: false };
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { vis[e.target === heroCta ? "hero" : "apply"] = e.isIntersecting; });
      mbar.classList.toggle("on", !vis.hero && !vis.apply);
    });
    mo.observe(heroCta); mo.observe(applyS);
  }

  /* ---------------- start ---------------- */
  $$(".lang button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); ga("jobs_lang", { lang: lang }); }); });
  loadDraft();
  if (ref && !$("#f-ref").value) $("#f-ref").value = ref;
  if (!$("#f-source").value) { var gs = guessSource(); if (gs) $("#f-source").value = gs; }
  var startLang = (qs.get("lang") || store("jobs_lang") || "").toLowerCase();
  if (!startLang) { var nl = (navigator.language || "").toLowerCase(); startLang = /^ur/.test(nl) ? "ur" : /^hi/.test(nl) ? "hi" : "en"; }
  setLang(startLang);
  updShare();
  count();
})();
