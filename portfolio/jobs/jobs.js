/* ============================================================
   Work for me (/jobs/): a job post laid out like a LinkedIn job.
   - English / Urdu switch (English is in the HTML, for SEO)
   - Easy Apply: 4 steps (contact, job + screening questions, CV +
     hours, review), saved as a draft on this device, sent to the
     private inbox (shared/inbox.js via data-inbox), then WhatsApp
     opens with the application filled in
   - Save jobs, skills match, a short skill check, application status
   - Recruiter form: "send me a job" (data-inbox hiring:job-for-me)
   - Referral links (?ref=), share buttons, QR + poster
   ============================================================ */
(function () {
  "use strict";
  var C = window.COACH || {};
  var WA = C.whatsapp || "16134083945";
  var PAGE = "https://crabbyai.github.io/mus/jobs/";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function json(k) { try { return JSON.parse(store(k) || "null"); } catch (e) { return null; } }
  function waLink(text) { return "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : ""); }
  function ga(n, p) { try { if (window.gtag) gtag("event", n, p || {}); } catch (e) { /* no analytics */ } }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------------- translations ---------------- */
  var T = {
    en: {
      "step": "Step {n} of 4", "err.req": "Please fill this in.", "err.wa": "Enter a WhatsApp number with country code, e.g. +92 300 1234567",
      "err.email": "That email doesn't look right.", "err.url": "Paste the full link, starting with https://", "err.mission": "Pick at least one job.",
      "err.agree": "Please agree to continue.", "err.file": "Please choose a PDF, Word file or photo under 15 MB.", "err.honest": "This job needs your promise to use only my real details.",
      "err.contact": "Enter a WhatsApp number or an email.", "f.testph": "Dear Hiring Manager, I am writing to apply for the English Teacher position at your school…",
      "ok.h": "Application received, {name}!", "ok.copied": "Copied!", "prev": "You applied {ago}: <b>{id}</b>.", "prev.wa": "Send it on WhatsApp again",
      "btn.save": "Save", "btn.saved": "Saved", "about.more": "Show more", "about.less": "Show less", "f.choose": "Choose…", "f.ref": "Referred by (optional)",
      "mc.apply": "Job-Application Assistant", "mc.rec": "Recruiter", "mc.film": "Casting outreach", "mc.mango": "Mango farmers", "mc.third": "Coaching clients", "mc.mkt": "Marketing", "mc.gsd": "German Shepherd stud", "mc.all": "All of them",
      "share.name": "Your name (optional)", "mbar.go": "Easy Apply",
      "mt.0": "Tick your skills to see your match.", "mt.lo": "You can still apply: I'll show you everything.", "mt.mid": "Good match. Apply now.", "mt.hi": "Strong match! Apply now.",
      "ck.go": "Check my answers", "ck.need": "Answer all 5 questions first.", "ck.res": "You scored {n}/5.", "ck.pass": "Passed", "ck.retry": "Try again", "ck.added": "Added to your application.",
      "rv.name": "Name", "rv.wa": "WhatsApp", "rv.country": "Country", "rv.email": "Email", "rv.profile": "Profile", "rv.jobs": "Applying for", "rv.sq": "Screening", "rv.langs": "Languages",
      "rv.exp": "Experience", "rv.hours": "Hours a day", "rv.start": "Can start", "rv.pay": "Expected salary", "rv.source": "Found the job on", "rv.ref": "Referred by", "rv.why": "Why hire me",
      "rv.test": "Writing test", "rv.cv": "CV", "rv.skills": "Skills match", "rv.quiz": "Skill check",
      "sq1": "Can you apply to at least 10 jobs a day for me?", "sq2": "Do you have a LinkedIn account?", "sq3": "Can you keep a tracker in Google Sheets or Excel?", "sq4": "Will you use only my real CV and true details?",
      "tr.sub": "Submitted", "tr.wa": "Sent on WhatsApp", "tr.int": "Interview", "tr.trial": "Trial", "tr.hired": "Hired",
      "applied.t": "✅ You applied {ago} · {id}", "applied.see": "See my application", "applied.wa": "Send on WhatsApp",
      "ago.now": "just now", "ago.min": "{n} min ago", "ago.h": "{n} h ago", "ago.d": "{n} days ago",
      "po.today": "Posted today", "po.yday": "Posted yesterday", "po.days": "Posted {n} days ago", "po.weeks": "Posted {n} weeks ago",
      "to.saved": "Job saved on this device", "to.unsaved": "Removed from saved jobs", "to.copied": "Link copied", "to.role": "Selected: {role}"
    },
    ur: {
      "nav.back": "میرے تمام صفحات", "hero.loc": "ریموٹ · پاکستان، بھارت اور دنیا بھر سے", "hero.eyebrow": "ریکروٹر · جاب ایپلیکیشن اسسٹنٹ",
      "hero.h1": "مجھے ریکروٹرز اور ایک اسسٹنٹ چاہیے جو میری طرف سے <em>میری چنی ہوئی نوکریوں پر اپلائی کرے</em>",
      "hero.live": "بھرتی جاری ہے", "hero.direct": "ہر درخواست میں خود پڑھتا ہوں",
      "hero.sub": "آپ کو میرے لیے نوکری ڈھونڈنی نہیں ہے۔ میں آپ کو بتاؤں گا کہ مجھے کون سی نوکریاں چاہئیں، اور آپ میری اصل سی وی اور ایک مختصر کور لیٹر کے ساتھ میری طرف سے اپلائی کریں گے۔ ہر درخواست لکھ کر رکھیں، روزانہ مختصر رپورٹ بھیجیں، اور ہر مہینے تنخواہ پائیں۔ گھر سے کام۔",
      "ins1": "ریموٹ · فل ٹائم، پارٹ ٹائم یا کنٹریکٹ · نئے لوگ بھی خوش آمدید", "ins2": "مقررہ ماہانہ تنخواہ، کام شروع کرنے سے پہلے طے ہوگی", "ins3": "براہِ راست بھرتی: آپ میرے لیے کام کریں گے، کسی ایجنسی کے لیے نہیں",
      "ins4": "مہارتیں: آن لائن نوکریوں پر اپلائی کرنا، تحریری انگریزی، کور لیٹر، لنکڈاِن، گوگل شیٹس", "ins4a": "دیکھیں آپ کتنے موزوں ہیں", "ins5": "اپلائی کرنے کی کوئی فیس نہیں۔ کبھی نہیں۔",
      "btn.easy": "ایزی اپلائی", "btn.save": "محفوظ کریں", "btn.saved": "محفوظ ہے", "btn.share": "شیئر", "hero.wa": "میسج کریں", "hero.call": "واٹس ایپ پر کال کریں",
      "team.h": "بھرتی کرنے والے سے ملیں", "team.sub": "کوچ · اداکار · انگلش ٹیچر · ایم بی اے (کارلٹن) · کینیڈا میں پیدا، پاکستانی جڑیں", "team.pill": "نوکری دینے والا", "team.msg": "میسج", "team.connect": "کنیکٹ", "team.cv": "میری سی وی",
      "co.h": "آجر کے بارے میں", "co.p": "میں کینیڈا میں پیدا ہونے والا ٹیچر، اداکار اور کاروباری شخص ہوں، ایم بی اے کے ساتھ، اور کینیڈا، جاپان اور پاکستان کے درمیان کام کرتا ہوں۔ میری ٹیم پاکستان اور دنیا بھر سے گھر بیٹھے کام کرتی ہے۔", "co.links": "🔗 میرے تمام لنکس",
      "al.h": "🔔 نوکری کے الرٹس", "al.p": "جب میں نئی نوکری پوسٹ کروں تو واٹس ایپ پر میسج پائیں۔", "al.btn": "واٹس ایپ پر الرٹ لیں", "al.h2": "🔔 نئی نوکریوں کی خبر چاہیے؟", "al.p2": "جب میں نئی نوکری پوسٹ کروں گا تو آپ کو میسج کروں گا۔", "al.li": "لنکڈاِن پر فالو کریں",
      "tab.about": "نوکری کی تفصیل", "tab.targets": "مطلوبہ نوکریاں", "tab.match": "موزونیت", "tab.check": "مہارت ٹیسٹ", "tab.more": "مزید نوکریاں", "tab.apply": "ایزی اپلائی", "tab.rec": "ریکروٹرز", "tab.faq": "سوالات",
      "k.about": "نوکری", "about.h": "نوکری کی تفصیل",
      "about.p": "مجھے ایسے لوگ چاہئیں جو میری طرف سے نوکریوں پر اپلائی کریں۔ مجھے کیریئر ڈھونڈ کر دینا یا مشورہ دینا نہیں: مجھے پتا ہے مجھے کیا چاہیے۔ میں آپ کو نوکریاں بھیجوں گا (لنکس، عہدے یا کمپنیاں) اور آپ اسی دن میری اصل سی وی اور اس نوکری کے لیے لکھے گئے کور لیٹر کے ساتھ اپلائی کریں گے۔",
      "do.h": "آپ کیا کریں گے", "do1": "میری بھیجی ہوئی ہر نوکری پر اپلائی کریں: کمپنی کی ویب سائٹ، لنکڈاِن، انڈیڈ یا کسی بھی جاب بورڈ پر۔", "do2": "ہر ایک کے لیے میری اصل معلومات کے ساتھ ایک مختصر کور لیٹر لکھیں۔ ٹیمپلیٹس ٹیم کٹ میں تیار ہیں۔",
      "do3": "میری بتائی ہوئی قسم کی مزید نوکریاں ڈھونڈ کر مجھے بھیجیں۔ اپلائی صرف وہاں کریں جہاں میں ہاں کہوں۔", "do4": "ہر درخواست ٹریکر میں لکھیں: تاریخ، کمپنی، عہدہ، لنک اور اسٹیٹس۔",
      "do5": "جوابات پر نظر رکھیں، فوراً مجھے بتائیں، اور انٹرویو طے کرنے میں مدد کریں۔", "do6": "ہر کام کے دن کے آخر میں واٹس ایپ پر مختصر رپورٹ بھیجیں۔",
      "rq.h": "ضروری", "rq1": "اچھی تحریری انگریزی: آپ میرے نام سے آجروں کو لکھیں گے", "rq2": "اسمارٹ فون یا لیپ ٹاپ اور قابلِ اعتماد انٹرنیٹ", "rq3": "واٹس ایپ، اور ہر کام کے دن ایک مختصر رپورٹ", "rq4": "ایماندار، محتاط اور مستقل مزاج: صرف اصل معلومات",
      "pf.h": "ہو تو بہترین", "pf1": "لنکڈاِن، انڈیڈ یا دوسرے جاب بورڈز پر اپلائی کرنے کا تجربہ", "pf2": "ریکروٹنگ، ایچ آر یا سیلز کا تجربہ", "pf3": "کسی بھی سطح کی جاپانی زبان (میری بہت سی نوکریاں جاپان میں ہیں)", "pf4": "ریکروٹرز، اسکولوں یا کاسٹنگ ٹیموں سے جان پہچان",
      "bn.h": "سہولیات", "b1.t": "💸 ماہانہ تنخواہ", "b1.p": "مقررہ، کام سے پہلے طے", "b2.t": "🏠 مکمل طور پر گھر سے", "b2.p": "موبائل یا لیپ ٹاپ پر", "b3.t": "🕒 لچکدار اوقات", "b3.p": "پارٹ ٹائم یا فل ٹائم",
      "b4.t": "🧰 سب کچھ دیا جائے گا", "b4.p": "سی وی، کور لیٹر، ٹریکر", "b5.t": "📈 طویل مدتی", "b5.p": "مسلسل کام، ایک بار کا نہیں", "b6.t": "🎓 اصل ہنر", "b6.p": "ریکروٹنگ اور جاب سرچ",
      "hw.h": "طریقہ کار", "hw1.t": "میں نوکریاں بھیجتا ہوں", "hw1.p": "واٹس ایپ پر لنکس یا عہدے", "hw2.t": "آپ میری طرف سے اپلائی کرتے ہیں", "hw2.p": "میری سی وی + کور لیٹر", "hw3.t": "آپ اسے لکھ لیتے ہیں", "hw3.p": "ہر درخواست کی ایک لائن", "hw4.t": "آپ روزانہ رپورٹ دیتے ہیں", "hw4.p": "میں ماہانہ تنخواہ دیتا ہوں",
      "about.more": "مزید دیکھیں", "about.less": "کم دیکھیں",
      "rep.h": "روزانہ رپورٹ کی مثال", "r1": "عدیل کی چنی ہوئی نوکریوں پر 18 درخواستیں بھیجیں", "r2": "5 نئی نوکریاں ڈھونڈ کر منظوری کے لیے بھیجیں", "r3": "2 جوابات: 1 انٹرویو کی درخواست", "r4": "ٹریکر اپ ڈیٹ کر دیا",
      "trk.h": "ٹریکر", "trk.c": "کمپنی", "trk.r": "عہدہ", "trk.s": "اسٹیٹس", "trk.a": "اپلائی کیا", "trk.i": "انٹرویو", "trk.p": "ٹیم کٹ میں آپ کو تیار ٹریکر ملے گا۔",
      "k.targets": "کام کی تلاش میں", "tg.h": "وہ نوکریاں جن پر آپ میری طرف سے اپلائی کریں گے", "tg.p": "ابھی یہ میرے ہدف ہیں۔ اصل نوکریاں میں واٹس ایپ پر بھیجوں گا، اور فہرست کسی بھی دن بدل سکتی ہے۔",
      "tg.sub": "انگریزی مادری زبان · بی اے انگلش (واٹرلو) · ایم بی اے (کارلٹن)", "tg.t": "عہدے", "tg.l": "مقامات", "tg.ty": "نوکری کی قسم", "tg.s": "آغاز", "tg.sv": "فوراً", "tg.w": "کہاں اپلائی کریں گے", "tg.cv": "کون سی سی وی استعمال ہوگی",
      "k.match": "موزونیت", "mt.h": "آپ کتنے موزوں ہیں", "mt.p": "جو آپ پر صادق آئے اس پر نشان لگائیں۔ آپ کی موزونیت خود بخود درخواست میں شامل ہو جائے گی۔",
      "sk1": "اچھی تحریری انگریزی", "sk2": "انٹرنیٹ کے ساتھ موبائل یا لیپ ٹاپ", "sk3": "میں پہلے آن لائن نوکریوں پر اپلائی کر چکا/چکی ہوں", "sk4": "میں مختصر کور لیٹر یا ای میل لکھ سکتا/سکتی ہوں",
      "sk5": "میں لنکڈاِن استعمال کرتا/کرتی ہوں", "sk6": "گوگل شیٹس یا ایکسل", "sk7": "میں روزانہ 2 گھنٹے سے زیادہ کام کر سکتا/سکتی ہوں", "sk8": "میں ہر کام کے دن رپورٹ دوں گا/گی",
      "mt.0": "اپنی مہارتوں پر نشان لگائیں تاکہ موزونیت دیکھ سکیں۔", "mt.lo": "پھر بھی اپلائی کر سکتے ہیں: میں سب کچھ سکھا دوں گا۔", "mt.mid": "اچھی موزونیت۔ ابھی اپلائی کریں۔", "mt.hi": "بہترین موزونیت! ابھی اپلائی کریں۔",
      "k.check": "مہارت ٹیسٹ", "ck.h": "جاب ایپلیکیشن مہارت ٹیسٹ", "ck.p": "5 مختصر سوال، تقریباً 1 منٹ۔ اختیاری، لیکن اچھا اسکور آپ کو میری فہرست میں سب سے اوپر لے آتا ہے۔",
      "q1.q": "1. نوکری میں کور لیٹر مانگا گیا ہے۔ آپ کیا بھیجیں گے؟", "q1.a": "وہی خط جو ہر نوکری کو بھیجتا/بھیجتی ہوں", "q1.b": "ایک مختصر خط جس میں کمپنی اور عہدے کا نام ہو، عدیل کی اصل معلومات کے ساتھ", "q1.c": "کچھ نہیں، سی وی کافی ہے", "q1.w": "اسی نوکری کے لیے لکھا گیا خط کہیں زیادہ جوابات لاتا ہے۔",
      "q2.q": "2. نوکری میں ایسی مہارت مانگی گئی ہے جو عدیل کے پاس نہیں۔ آپ کیا کریں گے؟", "q2.a": "پھر بھی وہ مہارت ان کی سی وی میں لکھ دوں", "q2.b": "انہیں بتائے بغیر چھوڑ دوں", "q2.c": "ان کی اصل سی وی کے ساتھ ایمانداری سے اپلائی کروں، یا پہلے ان سے پوچھ لوں", "q2.w": "ہمیشہ صرف اصل معلومات۔ شک ہو تو پوچھ لیں۔",
      "q3.q": "3. نوکری اپلائی کرنے کی فیس مانگ رہی ہے۔ آپ کیا کریں گے؟", "q3.a": "اپلائی نہ کروں، اور عدیل کو بتاؤں کہ یہ شاید فراڈ ہے", "q3.b": "فیس دے دوں تاکہ نوکری ہاتھ سے نہ جائے", "q3.c": "اپلائی کر دوں اور فیس بعد میں دیکھوں", "q3.w": "اصل آجر اپلائی کرنے کے پیسے نہیں لیتے۔",
      "q4.q": "4. آپ نے ابھی درخواست بھیجی ہے۔ اب کیا؟", "q4.a": "کچھ نہیں، آگے بڑھ جاؤں", "q4.b": "ٹریکر میں لکھوں: تاریخ، کمپنی، عہدہ، لنک، اسٹیٹس", "q4.c": "کل وہی درخواست دوبارہ بھیجوں", "q4.w": "ٹریکر دوہری درخواستوں سے بچاتا ہے اور نتائج دکھاتا ہے۔",
      "q5.q": "5. ای میل کا کون سا عنوان بہترین ہے؟", "q5.w": "عنوان میں عہدہ اور نام: آجر کے لیے ڈھونڈنا آسان۔",
      "ck.go": "میرے جوابات چیک کریں", "ck.need": "پہلے تمام 5 سوالوں کے جواب دیں۔", "ck.res": "آپ کا اسکور {n}/5 ہے۔", "ck.pass": "پاس", "ck.retry": "دوبارہ کوشش کریں", "ck.added": "آپ کی درخواست میں شامل کر دیا گیا۔",
      "k.more": "مزید نوکریاں", "mj.h": "عدیل کی مزید نوکریاں", "mj.p": "ایک یا کئی کے لیے اپلائی کریں۔ سب کے لیے ایک ہی مختصر درخواست۔", "mj.main": "مرکزی نوکری",
      "j.meta": "عدیل احمد رحمان · ریموٹ · تنخواہ دار", "j.meta2": "عدیل احمد رحمان · پاکستان", "j.see": "صفحہ دیکھیں", "j.det": "تفصیل دیکھیں",
      "j1.t": "جاب ایپلیکیشن اسسٹنٹ", "j1.p": "میری چنی ہوئی نوکریوں پر روزانہ میری طرف سے، میری سی وی اور کور لیٹر کے ساتھ اپلائی کریں۔",
      "j2.t": "ریکروٹر (فری لانس یا ایجنسی)", "j2.p": "میری مطلوبہ نوکریوں کے لیے میری سی وی آجروں اور ریکروٹرز تک پہنچائیں، اور میرے انٹرویو طے کریں۔",
      "j3.t": "کاسٹنگ آؤٹ ریچ: کراچی اور لاہور", "j3.p": "میرا ایکٹر پیج اور شو ریل ڈائریکٹرز، پروڈیوسرز اور کاسٹنگ ٹیموں کو بھیجیں، اور آڈیشن طے کریں۔",
      "j4.t": "آم کے کاشتکاروں سے رابطہ: ملتان", "j4.p": "ملتان اور جنوبی پنجاب کے باغ مالکان ڈھونڈیں جو میرے ساتھ چونسا، انور رٹول اور سندھڑی ایکسپورٹ کرنا چاہیں۔",
      "j5.t": "کوچنگ کلائنٹس: امریکہ، برطانیہ، کینیڈا", "j5.p": "مینیفیسٹیشن اور سنکرونیسٹی میں دلچسپی رکھنے والوں کو ایمانداری اور شائستگی سے میری کوچنگ کی دعوت دیں۔",
      "j6.t": "سوشل میڈیا مارکیٹنگ اسسٹنٹ", "j6.p": "میرے صفحات لنکڈاِن، فیس بک، انسٹاگرام، ٹک ٹاک اور واٹس ایپ پر پوسٹ اور شیئر کریں، اور کلکس کا حساب رکھیں۔",
      "j7.t": "بونس: جرمن شیفرڈ اسٹڈ ڈھونڈیں", "j7.p": "بریڈرز کو جانتے ہیں؟ میری کالی مادہ کے لیے خالص نسل، رجسٹرڈ اسٹڈ ڈھونڈنے میں مدد کریں۔",
      "t.entry": "نئے لوگ خوش آمدید", "t.monthly": "ماہانہ تنخواہ", "t.flex": "لچکدار اوقات", "t.exp": "تجربہ بہتر ہے", "t.urdu": "اردو مددگار", "t.pun": "پنجابی یا سرائیکی", "t.phone": "فون کالز", "t.eng": "روانی سے انگریزی",
      "k.apply": "درخواست", "form.h": "ایزی اپلائی", "form.p": "4 مختصر مراحل۔ آپ کی معلومات سیدھی مجھ تک آتی ہیں، اور واٹس ایپ آپ کی درخواست کے ساتھ کھل جاتا ہے۔",
      "form.team": "پہلے سے میری ٹیم میں ہیں؟ <a href=\"kit/\">ٹیم کٹ کھولیں ←</a>", "ea.h": "عدیل احمد رحمان کو درخواست دیں",
      "step": "مرحلہ {n} از 4", "st1": "رابطے کی معلومات", "st2": "نوکری اور سوالات", "st3": "سی وی اور اوقات", "st4": "درخواست کا جائزہ",
      "f.name": "پورا نام", "f.wa": "واٹس ایپ نمبر (کنٹری کوڈ کے ساتھ)", "f.country": "ملک", "f.city": "شہر", "f.email": "ای میل (اختیاری)", "f.profile": "لنکڈاِن، فائیور یا اپ ورک پروفائل (اختیاری)", "f.choose": "منتخب کریں…",
      "f.missions": "آپ کن نوکریوں کے لیے اپلائی کر رہے ہیں؟", "mc.apply": "جاب ایپلیکیشن اسسٹنٹ", "mc.rec": "ریکروٹر", "mc.film": "کاسٹنگ آؤٹ ریچ", "mc.mango": "آم کے کاشتکار", "mc.third": "کوچنگ کلائنٹس", "mc.mkt": "مارکیٹنگ", "mc.gsd": "جرمن شیفرڈ اسٹڈ", "mc.all": "سب",
      "f.sq": "اسکریننگ سوالات", "sq1": "کیا آپ روزانہ کم از کم 10 نوکریوں پر میری طرف سے اپلائی کر سکتے ہیں؟", "sq2": "کیا آپ کا لنکڈاِن اکاؤنٹ ہے؟", "sq3": "کیا آپ گوگل شیٹس یا ایکسل میں ٹریکر رکھ سکتے ہیں؟", "sq4": "کیا آپ صرف میری اصل سی وی اور سچی معلومات استعمال کریں گے؟", "yes": "ہاں", "no": "نہیں",
      "f.langs": "آپ کون سی زبانیں بولتے ہیں", "f.exp": "آپ کا تجربہ", "e0": "نیا ہوں", "e1": "کچھ تجربہ ہے", "e2": "تجربہ کار ریکروٹر یا اسسٹنٹ",
      "f.source": "یہ نوکری آپ کو کہاں ملی؟", "f.ref": "کس نے بھیجا (اختیاری)", "f.hours": "روزانہ کتنے گھنٹے", "f.start": "آپ کب شروع کر سکتے ہیں؟",
      "o.today": "آج", "o.week": "اسی ہفتے", "o.next": "اگلے ہفتے", "o.month": "اگلے مہینے", "f.pay": "متوقع ماہانہ تنخواہ (اختیاری)", "f.why": "میں آپ کو کیوں رکھوں؟",
      "f.test": "مختصر تحریری ٹیسٹ: جاپان میں انگلش ٹیچنگ کی نوکری کے لیے میری طرف سے کور لیٹر کی پہلی 3 سے 5 لائنیں لکھیں (انگریزی میں)", "f.rec": "(تجویز کردہ)", "f.testh": "اس سے آپ کی تحریری انگریزی کا اندازہ ہوتا ہے۔ بالکل درست ہونا ضروری نہیں۔",
      "f.cv": "آپ کی سی وی (اختیاری)", "f.cvh": "PDF، ورڈ یا تصویر، 15 MB تک۔", "rv.edit": "کچھ غلط ہے؟ تبدیل کرنے کے لیے واپس دبائیں۔",
      "f.agree": "میں صرف عدیل کی اصل سی وی اور معلومات استعمال کروں گا/گی، اور واٹس ایپ پر رابطے سے متفق ہوں۔", "f.saved": "لکھتے ہوئے اسی ڈیوائس پر محفوظ ہو رہا ہے۔",
      "btn.next": "اگلا", "btn.back": "واپس", "btn.submit": "درخواست جمع کریں",
      "err.req": "براہ کرم یہ پُر کریں۔", "err.wa": "کنٹری کوڈ کے ساتھ واٹس ایپ نمبر لکھیں، جیسے <bdi dir=\"ltr\">+92 300 1234567</bdi>", "err.email": "یہ ای میل درست نہیں لگتی۔", "err.url": "پورا لنک لکھیں، https:// سے شروع کر کے۔",
      "err.mission": "کم از کم ایک نوکری چنیں۔", "err.agree": "آگے بڑھنے کے لیے اتفاق کریں۔", "err.file": "براہ کرم 15 MB سے چھوٹی PDF، ورڈ فائل یا تصویر چنیں۔",
      "err.honest": "اس نوکری کے لیے آپ کا وعدہ ضروری ہے کہ صرف میری اصل معلومات استعمال ہوں گی۔", "err.contact": "واٹس ایپ نمبر یا ای میل لکھیں۔",
      "rv.name": "نام", "rv.wa": "واٹس ایپ", "rv.country": "ملک", "rv.email": "ای میل", "rv.profile": "پروفائل", "rv.jobs": "درخواست برائے", "rv.sq": "اسکریننگ", "rv.langs": "زبانیں", "rv.exp": "تجربہ",
      "rv.hours": "روزانہ گھنٹے", "rv.start": "آغاز", "rv.pay": "متوقع تنخواہ", "rv.source": "نوکری کہاں ملی", "rv.ref": "کس نے بھیجا", "rv.why": "مجھے کیوں رکھیں", "rv.test": "تحریری ٹیسٹ", "rv.cv": "سی وی", "rv.skills": "موزونیت", "rv.quiz": "مہارت ٹیسٹ",
      "ok.h": "{name}، آپ کی درخواست موصول ہو گئی!", "ok.id": "آپ کی درخواست آئی ڈی", "ok.p": "آخری قدم: اسے واٹس ایپ پر مجھے بھیجیں تاکہ میں آپ کو پہلی نوکریاں بھیج سکوں۔",
      "ok.wa": "واٹس ایپ پر بھیجیں", "ok.call": "واٹس ایپ پر کال کریں", "ok.copy": "درخواست کاپی کریں", "ok.copied": "کاپی ہو گیا!", "ok.new": "نئی درخواست",
      "ok.kit": "اگلا قدم: اپنی ٹیم کٹ کھولیں۔ اس میں میری سی ویز، تیار کور لیٹرز، ٹریکر اور روزانہ رپورٹ ہے۔", "ok.kitb": "ٹیم کٹ کھولیں ←", "ok.cvb": "میری سی وی دیکھیں",
      "tr.sub": "جمع ہو گئی", "tr.wa": "واٹس ایپ پر بھیجی", "tr.int": "انٹرویو", "tr.trial": "ٹرائل", "tr.hired": "منتخب",
      "prev": "آپ {ago} اپلائی کر چکے ہیں: <b>{id}</b>۔", "prev.wa": "دوبارہ واٹس ایپ پر بھیجیں",
      "applied.t": "✅ آپ نے {ago} اپلائی کیا · {id}", "applied.see": "میری درخواست", "applied.wa": "واٹس ایپ پر بھیجیں",
      "ago.now": "ابھی", "ago.min": "{n} منٹ پہلے", "ago.h": "{n} گھنٹے پہلے", "ago.d": "{n} دن پہلے",
      "po.today": "آج پوسٹ کی گئی", "po.yday": "کل پوسٹ کی گئی", "po.days": "{n} دن پہلے پوسٹ کی گئی", "po.weeks": "{n} ہفتے پہلے پوسٹ کی گئی",
      "to.saved": "نوکری اس ڈیوائس پر محفوظ ہو گئی", "to.unsaved": "محفوظ نوکریوں سے ہٹا دی گئی", "to.copied": "لنک کاپی ہو گیا", "to.role": "منتخب: {role}",
      "k.rec": "ریکروٹرز اور آجر", "rc.h": "ریکروٹر یا آجر؟ مجھے نوکری بھیجیں",
      "rc.p": "اگر آپ ریکروٹر، ایچ آر مینیجر، اسکول یا کاسٹنگ ٹیم ہیں اور آپ کے پاس میرے لیے کوئی نوکری ہے تو یہاں بھیجیں۔ میں ہر ایک خود پڑھتا ہوں اور واٹس ایپ پر جواب دیتا ہوں۔",
      "rc.cvweb": "تمام سی ویز آن لائن", "rc.li": "لنکڈاِن پر کنیکٹ کریں",
      "r.name": "آپ کا نام", "r.co": "کمپنی یا اسکول", "r.contact": "آپ کا واٹس ایپ یا ای میل", "r.role": "عہدہ", "r.loc": "مقام", "r.link": "نوکری کا لنک (اختیاری)", "r.note": "تنخواہ، آغاز کی تاریخ یا کچھ اور (اختیاری)",
      "r.priv": "سیدھا مجھ تک آتا ہے۔ کبھی شیئر نہیں ہوتا۔", "r.go": "یہ نوکری مجھے بھیجیں", "r.ok": "شکریہ! مجھے مل گئی۔", "r.okp": "واٹس ایپ تفصیلات کے ساتھ کھل گیا ہے، آپ براہِ راست بھی میسج کر سکتے ہیں۔", "r.new": "ایک اور نوکری بھیجیں",
      "k.share": "کسی کو بھیجیں", "share.h": "کوئی ایسا جانتے ہیں جو یہ کام اچھا کرے؟", "share.p": "انہیں یہ نوکری بھیجیں۔ اپنا نام لکھیں تاکہ لنک سے پتا چلے کہ آپ نے بھیجا۔", "share.name": "آپ کا نام (اختیاری)", "share.copy": "لنک کاپی کریں",
      "share.qr": "کیو آر ڈاؤن لوڈ کریں", "share.print": "پوسٹر پرنٹ کریں", "share.status": "واٹس ایپ اسٹیٹس کا متن کاپی کریں",
      "safe.h": "محفوظ رہیں", "safe.p": "میں یہ نوکری دینے یا جاری رکھنے کے لیے آپ سے کبھی کوئی رقم نہیں مانگوں گا۔ میرے سرکاری رابطے صرف واٹس ایپ <bdi dir=\"ltr\">+1 613 408 3945</bdi> اور میرا لنکڈاِن ہیں۔", "safe.btn": "میرے نام پر جعلی نوکری کی اطلاع دیں", "safe.chk": "🔎 نوکری اصلی ہے یا فراڈ؟ چیک کریں",
      "faq.h": "سوالات",
      "q1": "میں بالکل کیا کام کروں گا؟", "a1": "میں آپ کو اپنی مطلوبہ نوکریاں بھیجوں گا۔ آپ میری اصل سی وی اور مختصر کور لیٹر کے ساتھ میری طرف سے اپلائی کریں گے، ہر ایک ٹریکر میں لکھیں گے، اور واٹس ایپ پر روزانہ رپورٹ بھیجیں گے۔",
      "q2": "کیا نوکریاں میں چنوں گا؟", "a2": "نہیں، میں چنوں گا۔ آپ ملنے والی نوکریاں تجویز کر سکتے ہیں، لیکن اپلائی صرف وہاں کریں گے جہاں میں ہاں کہوں۔",
      "q3": "کیا یہ اصلی، تنخواہ والی نوکری ہے؟", "a3": "جی ہاں۔ یہ براہِ راست میرے، عدیل احمد رحمان، کے لیے گھر سے کام والی تنخواہ دار نوکری ہے۔ تنخواہ ماہانہ ہے اور کام شروع کرنے سے پہلے واٹس ایپ پر طے ہوگی۔",
      "q4": "تنخواہ کتنی ہے؟", "a4": "یہ آپ کے اوقات اور تجربے پر منحصر ہے۔ فارم میں اپنی متوقع تنخواہ لکھیں، اور کام شروع کرنے سے پہلے ہم ایک مقررہ ماہانہ رقم طے کریں گے۔",
      "q5": "کیا مجھے کچھ ادا کرنا ہوگا؟", "a5": "کبھی نہیں۔ اپلائی، ٹریننگ یا آغاز کی کوئی فیس نہیں۔ اگر کوئی میرے نام پر پیسے مانگے تو وہ فراڈ ہے: مجھے واٹس ایپ پر بتائیں۔",
      "q6": "کیا تجربہ ضروری ہے؟", "a6": "نہیں۔ اچھی تحریری انگریزی، ایمانداری اور مستقل مزاجی سب سے اہم ہیں۔ آپ کو میری سی ویز، تیار کور لیٹرز اور قدم بہ قدم ہدایات ملیں گی۔",
      "q7": "کیا میں پارٹ ٹائم کر سکتا ہوں؟", "a7": "جی ہاں۔ فارم میں اپنے اوقات چنیں؛ روزانہ 2 گھنٹے بھی مددگار ہیں۔",
      "q8": "ادائیگی کیسے ہوگی؟", "a8": "کام شروع کرنے سے پہلے ہم آپ کے ملک میں چلنے والا ادائیگی کا طریقہ طے کریں گے۔ فائیور یا اپ ورک بھی ٹھیک ہے: فارم میں بتا دیں۔",
      "q9": "میں ریکروٹر ہوں۔ آپ کو نوکری کیسے بھیجوں؟", "a9": "اوپر ریکروٹرز والا فارم استعمال کریں، یا واٹس ایپ یا لنکڈاِن پر میسج کریں۔",
      "q10": "اپلائی کے بعد کیا ہوگا؟", "a10": "اپنی درخواست آئی ڈی واٹس ایپ پر بھیجیں۔ میں آپ کو ایک مختصر ٹرائل اور اپلائی کرنے کے لیے پہلی نوکریاں بھیجوں گا۔",
      "fin.h": "میری طرف سے نوکریوں پر اپلائی کرنے کے لیے تیار ہیں؟", "fin.p": "ایزی اپلائی میں 2 منٹ لگتے ہیں۔ پھر پہلی نوکریوں کے لیے واٹس ایپ پر میسج کریں۔",
      "foot.p": "ریکروٹرز اور جاب ایپلیکیشن اسسٹنٹس کی بھرتی، ریموٹ", "mbar.go": "ایزی اپلائی"
    }
  };
  var lang = "en";
  function t(k, vars) {
    var s = (T[lang] && T[lang][k]) || T.en[k] || "";
    if (vars) Object.keys(vars).forEach(function (v) { s = s.split("{" + v + "}").join(vars[v]); });
    return s;
  }
  function label(el, key) { el.setAttribute("data-t", key); el.innerHTML = t(key); }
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
    posted(); paintSaved(); paintRing(); paintRole(); renderPrev(); paintTrack();
    if (step === 4) renderReview();
    store("jobs_lang", lang);
  }

  /* ---------------- small helpers ---------------- */
  var toastT;
  function toast(msg) {
    var el = $("#toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { el.hidden = true; }, 2200);
  }
  function ago(ms) {
    var m = Math.max(0, Math.round((Date.now() - ms) / 6e4));
    if (m < 1) return t("ago.now"); if (m < 60) return t("ago.min", { n: m });
    var h = Math.round(m / 60); if (h < 24) return t("ago.h", { n: h });
    return t("ago.d", { n: Math.round(h / 24) });
  }
  function posted() {
    var el = $("#posted"); if (!el) return;
    var d = Date.parse(el.getAttribute("data-date") + "T00:00:00"), days = Math.floor((Date.now() - d) / 864e5);
    el.textContent = days < 1 ? t("po.today") : days < 2 ? t("po.yday") : days < 14 ? t("po.days", { n: days }) : t("po.weeks", { n: Math.floor(days / 7) });
  }
  function copy(text, btn, msg) {
    var done = function () { if (msg) toast(msg); if (!btn) return; var o = btn.innerHTML; btn.textContent = t("ok.copied"); setTimeout(function () { btn.innerHTML = o; }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback);
    else fallback();
    function fallback() { var ta = document.createElement("textarea"); ta.value = text; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) { /* no clipboard */ } ta.remove(); }
  }

  /* ---------------- WhatsApp links ---------------- */
  var hello = "Hi Adeel, I'm interested in the recruiter / job-application assistant job on your website.";
  $$(".js-wa").forEach(function (a) { a.href = waLink(hello); a.addEventListener("click", function () { ga("jobs_whatsapp_click"); }); });
  $$(".js-call").forEach(function (a) { a.addEventListener("click", function () { ga("jobs_call_click"); }); });
  $$("#alertMe, .js-alert").forEach(function (a) { a.href = waLink("Hi Adeel, please add me to your job alerts. Message me when you post a new job."); a.addEventListener("click", function () { ga("jobs_alert"); }); });
  var rep = $("#report"); if (rep) rep.href = waLink("Hi Adeel, I want to report a fake job or someone asking for money in your name: ");
  var yr = $("#yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* ---------------- query params: ref, source ---------------- */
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

  /* ---------------- about the job: show more ---------------- */
  var doc = $("#doc"), docBtn = $("#docMore");
  if (doc && docBtn) {
    doc.classList.add("is-short");
    docBtn.addEventListener("click", function () {
      var open = doc.classList.toggle("is-short") === false;
      docBtn.setAttribute("aria-expanded", String(open)); label(docBtn, open ? "about.less" : "about.more");
      if (!open) doc.scrollIntoView({ block: "start" });
    });
  }

  /* ---------------- saved jobs ---------------- */
  function savedList() { var a = json("jobs_saved"); return Array.isArray(a) ? a : []; }
  function paintSaved() {
    var list = savedList();
    $$(".js-save").forEach(function (b) {
      var on = list.indexOf(b.getAttribute("data-job")) >= 0;
      b.setAttribute("aria-pressed", String(on));
      var l = b.hasAttribute("data-t") ? b : b.querySelector("[data-t]");
      if (l) label(l, on ? "btn.saved" : "btn.save");
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".js-save"); if (!b) return;
    var id = b.getAttribute("data-job"), list = savedList(), i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    store("jobs_saved", JSON.stringify(list)); paintSaved();
    toast(t(i >= 0 ? "to.unsaved" : "to.saved")); ga("jobs_save", { job: id, on: i < 0 });
  });

  /* ---------------- share (top card) ---------------- */
  $("#shareTop").addEventListener("click", function () {
    var u = shareUrl(); ga("jobs_share", { via: "top" });
    if (navigator.share) navigator.share({ title: document.title, text: shareText(), url: u }).catch(function () {});
    else copy(u, null, t("to.copied"));
  });

  /* ---------------- section tabs ---------------- */
  var tabs = $$(".tabs a");
  if ("IntersectionObserver" in window && tabs.length) {
    var secs = tabs.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
    var tio = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        tabs.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + e.target.id; a.classList.toggle("on", on);
          if (on && a.scrollIntoView && a.parentNode.scrollWidth > a.parentNode.clientWidth) a.parentNode.scrollTo({ left: a.offsetLeft - 16, behavior: "smooth" });
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach(function (s) { tio.observe(s); });
  }

  /* ---------------- how you match ---------------- */
  var skillBox = $("#skills"), skillIns = $$("input", skillBox);
  function paintRing() {
    var on = skillIns.filter(function (i) { return i.checked; }), n = on.length, tot = skillIns.length;
    $("#ringC").style.setProperty("--p", Math.round(n / tot * 100));
    $("#ringN").textContent = n + "/" + tot;
    var key = n === 0 ? "mt.0" : n < 4 ? "mt.lo" : n < 7 ? "mt.mid" : "mt.hi";
    label($("#ringT"), key);
    $("#f-skills").value = n ? n + "/" + tot + ": " + on.map(function (i) { return i.value; }).join(", ") : "";
  }
  skillBox.addEventListener("change", function () {
    store("jobs_skills", JSON.stringify(skillIns.filter(function (i) { return i.checked; }).map(function (i) { return i.value; })));
    paintRing(); ga("jobs_skills");
  });
  (function () { var s = json("jobs_skills"); if (Array.isArray(s)) skillIns.forEach(function (i) { i.checked = s.indexOf(i.value) >= 0; }); })();

  /* ---------------- skill check ---------------- */
  var quiz = $("#quiz"), qGo = $("#quizGo"), qRes = $("#quizRes"), qs5 = $$(".q", quiz), checked = false;
  function quizScore() { return qs5.filter(function (q) { var c = $("input:checked", q); return c && c.value === q.getAttribute("data-a"); }).length; }
  function showQuiz(score) {
    qs5.forEach(function (q) { var c = $("input:checked", q), ok = c && c.value === q.getAttribute("data-a"); q.classList.toggle("is-right", !!ok); q.classList.toggle("is-wrong", !ok); $(".q__why", q).hidden = false; });
    qRes.innerHTML = "<b>" + esc(t("ck.res", { n: score })) + "</b> " + (score >= 4 ? '<span class="badge-ok">✓ ' + esc(t("ck.pass")) + "</span> " : "") + '<span class="hint">' + esc(t("ck.added")) + "</span>";
    label(qGo, "ck.retry"); checked = true;
  }
  qGo.addEventListener("click", function () {
    if (checked) {
      checked = false; quiz.reset(); qRes.textContent = ""; label(qGo, "ck.go");
      qs5.forEach(function (q) { q.classList.remove("is-right", "is-wrong"); $(".q__why", q).hidden = true; });
      return;
    }
    if (qs5.some(function (q) { return !$("input:checked", q); })) { qRes.textContent = t("ck.need"); return; }
    var sc = quizScore();
    $("#f-quiz").value = sc + "/5";
    store("jobs_quiz", JSON.stringify({ s: sc, a: qs5.map(function (q) { return $("input:checked", q).value; }) }));
    showQuiz(sc); ga("jobs_quiz", { score: sc });
  });
  (function () {
    var o = json("jobs_quiz"); if (!o || !Array.isArray(o.a)) return;
    qs5.forEach(function (q, i) { var r = $("input[value='" + o.a[i] + "']", q); if (r) r.checked = true; });
    $("#f-quiz").value = o.s + "/5"; showQuiz(o.s);
  })();

  /* ---------------- Easy Apply ---------------- */
  var ROLE = { "Apply to jobs I choose": "mc.apply", "Recruiter": "mc.rec", "Karachi directors": "mc.film", "Mango farmers": "mc.mango", "Manifestation clients": "mc.third", "Marketing my pages": "mc.mkt", "German Shepherd stud": "mc.gsd", "All of them": "mc.all" };
  var form = $("#jf"), step = 1, okName = "", N = 4;
  var steps = $$("fieldset.step", form);
  var bBack = $("#back"), bNext = $("#next"), bGo = $("#go");
  function roleNames() { return $$("input[name=missions]:checked", form).map(function (c) { return t(ROLE[c.value] || "") || c.value; }); }
  function paintRole() { var r = roleNames(); $("#eaRole").textContent = r.length ? r.join(" · ") : t("mc.apply"); }
  $$(".js-easy").forEach(function (a) {
    a.addEventListener("click", function () {
      var v = a.getAttribute("data-role"), box = v && $("input[name=missions][value='" + v + "']", form);
      if (box && !box.checked) { box.checked = true; good($("#missionsPick")); saveDraft(); toast(t("to.role", { role: t(ROLE[v]) })); }
      paintRole(); ga("jobs_easy_apply", { role: v || "" });
      if (!form.hidden) setTimeout(function () { var f = steps[step - 1].querySelector("input:not([type=hidden]),select,textarea"); if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* old browser */ } }, 450);
    });
  });
  function showStep(n, quiet) {
    step = n;
    steps.forEach(function (fs) { fs.hidden = Number(fs.getAttribute("data-step")) !== n; });
    $("#pbar").style.width = (n / N * 100) + "%";
    $("#ptxt").textContent = t("step", { n: n });
    $$("[data-sn]").forEach(function (li) { if (Number(li.getAttribute("data-sn")) === n) li.setAttribute("aria-current", "step"); else li.removeAttribute("aria-current"); });
    bBack.hidden = n === 1; bNext.hidden = n === N; bGo.hidden = n !== N;
    if (n === N) renderReview();
    if (!quiet) {
      var top = form.getBoundingClientRect().top + scrollY - 130;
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
  function checkFields(fs, fail) {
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
  }
  function checkStep(n) {
    var firstBad = null, fs = steps[n - 1];
    function fail(el, key) { bad(el, key); if (!firstBad) firstBad = el; }
    checkFields(fs, fail);
    if (n === 2) {
      var mp = $("#missionsPick");
      if (!$$("input:checked", mp).length) fail(mp, "err.mission"); else good(mp);
      var hon = $("#sqHonest"), hv = val("sq_honest");
      if (!hv) fail(hon, "err.req"); else if (hv !== "Yes") fail(hon, "err.honest"); else good(hon);
    }
    if (n === 4) { var ag = $("#f-agree"); if (!ag.checked) fail(ag, "err.agree"); else good(ag); }
    if (firstBad) { var foc = firstBad.matches && firstBad.matches("input,select,textarea") ? firstBad : firstBad.querySelector("input"); if (foc) foc.focus(); return false; }
    return true;
  }
  bNext.addEventListener("click", function () { if (checkStep(step)) { showStep(step + 1); ga("jobs_step", { step: step }); } });
  bBack.addEventListener("click", function () { showStep(step - 1); });
  form.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio])")) { e.preventDefault(); if (step < N) bNext.click(); else bGo.click(); }
  });
  form.addEventListener("input", function (e) { if (fieldOf(e.target) && fieldOf(e.target).classList.contains("bad")) good(e.target); saveDraft(); count(); });
  form.addEventListener("change", function (e) {
    if (e.target.name === "missions" && e.target.value === "All of them" && e.target.checked) $$("input[name=missions]", form).forEach(function (c) { c.checked = true; });
    if (e.target.name === "missions") { good($("#missionsPick")); paintRole(); }
    if (e.target.name === "sq_honest") good($("#sqHonest"));
    if (e.target.id === "f-agree") good(e.target);
    saveDraft();
  });
  var prof = $("#f-profile");
  prof.addEventListener("blur", function () { var v = prof.value.trim(); if (v && !/^https?:\/\//i.test(v) && /\./.test(v)) prof.value = "https://" + v.replace(/^\/+/, ""); });
  var why = $("#f-why"), whyc = $("#whyc");
  function count() { whyc.textContent = why.value.length + " / 600"; }

  /* drafts: kept on this device only */
  var SKIP = { applicant_id: 1, lang: 1, website: 1, file: 1, skills_match: 1, quiz_score: 1, agree: 1 };
  function saveDraft() {
    var o = {};
    $$("input,select,textarea", form).forEach(function (el) {
      if (!el.name || SKIP[el.name]) return;
      if (el.type === "checkbox" || el.type === "radio") { if (el.checked) (o[el.name] = o[el.name] || []).push(el.value); }
      else if (el.value) o[el.name] = el.value;
    });
    store("jobs_draft", JSON.stringify(o));
  }
  function loadDraft() {
    var o = json("jobs_draft"); if (!o) return;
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
  var SQ = [["sq_daily", "sq1"], ["sq_linkedin", "sq2"], ["sq_sheets", "sq3"], ["sq_honest", "sq4"]];
  function screening(inLang) {
    return SQ.filter(function (q) { return val(q[0]); }).map(function (q) { return (inLang ? t(q[1]) : T.en[q[1]]) + " " + (inLang ? t(val(q[0]) === "Yes" ? "yes" : "no") || val(q[0]) : val(q[0])); }).join("\n");
  }
  function fileName() { var f = $("#f-file"); return f && f.files && f.files[0] ? f.files[0].name : ""; }
  function renderReview() {
    var rows = [["rv.name", val("name")], ["rv.wa", val("whatsapp")], ["rv.country", val("country") + (val("city") ? " (" + val("city") + ")" : "")], ["rv.email", val("email")], ["rv.profile", val("profile")],
      ["rv.jobs", roleNames().join(", ")], ["rv.sq", screening(true)], ["rv.langs", val("languages")], ["rv.exp", val("experience")], ["rv.hours", val("hours")], ["rv.start", val("start")],
      ["rv.pay", val("pay") ? val("pay") + " " + val("currency") : ""], ["rv.source", val("source")], ["rv.ref", val("ref")], ["rv.skills", $("#f-skills").value], ["rv.quiz", $("#f-quiz").value],
      ["rv.cv", fileName()], ["rv.why", val("message")], ["rv.test", val("writing_sample")]];
    $("#review").innerHTML = rows.filter(function (r) { return r[1]; }).map(function (r) { return "<dt>" + esc(t(r[0])) + "</dt><dd>" + esc(r[1]) + "</dd>"; }).join("");
  }
  function summary(id) {
    var L = ["Hi Adeel! I applied for your remote job: " + ($$("input[name=missions]:checked", form).map(function (c) { return T.en[ROLE[c.value]] || c.value; }).join(", ") || "Job-Application Assistant") + ".", "",
      "Applicant ID: " + id, "Name: " + val("name"), "WhatsApp: " + val("whatsapp"), "Country: " + val("country") + (val("city") ? " (" + val("city") + ")" : "")];
    if (val("email")) L.push("Email: " + val("email"));
    if (val("profile")) L.push("Profile: " + val("profile"));
    if (screening(false)) L.push("", screening(false));
    if (val("languages")) L.push("", "Languages: " + val("languages"));
    if (val("experience")) L.push("Experience: " + val("experience"));
    L.push("Hours a day: " + val("hours"), "Can start: " + val("start"));
    if (val("pay")) L.push("Expected salary: " + val("pay") + " " + val("currency") + " a month");
    if ($("#f-skills").value) L.push("Skills match: " + $("#f-skills").value);
    if ($("#f-quiz").value) L.push("Skill check: " + $("#f-quiz").value);
    if (val("source")) L.push("Found the job on: " + val("source"));
    if (val("ref")) L.push("Referred by: " + val("ref"));
    if (val("message")) L.push("", "Why hire me: " + val("message"));
    if (val("writing_sample")) L.push("", "Writing test: " + val("writing_sample"));
    if (fileName()) L.push("", "CV: uploaded on the website (" + fileName() + ")");
    return L.join("\n");
  }
  var lastText = "";
  bGo.addEventListener("click", function () {
    for (var n = 1; n <= N; n++) if (!checkStep(n)) { if (n !== step) showStep(n); checkStep(n); return; }
    $("#f-id").value = newId();
    if (form.requestSubmit) form.requestSubmit();
    else form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var id = $("#f-id").value || newId();
    lastText = summary(id);
    okName = val("name").split(/\s+/)[0] || "";
    store("jobs_app", JSON.stringify({ id: id, text: lastText, at: Date.now(), sent: false }));
    store("jobs_draft", null);
    var link = waLink(lastText);
    $("#okwa").href = link;
    $("#okid").textContent = id;
    $("#okh").textContent = t("ok.h", { name: okName });
    form.hidden = true; $("#ok").hidden = false; $("#prev").hidden = true;
    paintTrack(); renderApplied();
    try { $("#ok").focus({ preventScroll: true }); } catch (er) { /* old browser */ }
    $("#ok").scrollIntoView({ block: "center" });
    ga("jobs_signup", { country: val("country"), source: val("source") });
    markSent();
    try { window.open(link, "_blank", "noopener"); } catch (er) { /* popup blocked: the button is there */ }
  });
  function markSent() { var a = json("jobs_app"); if (a && !a.sent) { a.sent = true; store("jobs_app", JSON.stringify(a)); } paintTrack(); renderApplied(); }
  $("#okwa").addEventListener("click", markSent);
  function paintTrack() {
    var ol = $("#okTrack"), a = json("jobs_app"); if (!ol) return;
    var st = [["tr.sub", 1], ["tr.wa", a && a.sent ? 1 : 2], ["tr.int", 0], ["tr.trial", 0], ["tr.hired", 0]];
    ol.innerHTML = st.map(function (s) { return '<li class="' + (s[1] === 1 ? "done" : s[1] === 2 ? "now" : "") + '">' + (s[1] === 1 ? "✓ " : "") + esc(t(s[0])) + "</li>"; }).join("");
  }
  $("#okcopy").addEventListener("click", function () { copy(lastText, this); });
  $("#oknew").addEventListener("click", function () {
    form.reset(); form.hidden = false; $("#ok").hidden = true; okName = "";
    $("#f-ref").value = ref; paintRing(); var q = json("jobs_quiz"); if (q) $("#f-quiz").value = q.s + "/5";
    showStep(1); count(); paintRole();
  });
  function renderPrev() {
    var p = $("#prev"), a = json("jobs_app");
    if (!a || !a.id || !$("#ok").hidden) { p.hidden = true; return; }
    p.innerHTML = "<span>✅ " + t("prev", { id: a.id.replace(/[^A-Z0-9-]/g, ""), ago: ago(a.at || Date.now()) }) + "</span>";
    var b = document.createElement("a"); b.className = "btn btn--wa btn--sm"; b.target = "_blank"; b.rel = "noopener"; b.href = waLink(a.text || ""); b.textContent = t("prev.wa");
    b.addEventListener("click", markSent);
    p.appendChild(b); p.hidden = false;
  }
  function renderApplied() {
    var bar = $("#appliedBar"), a = json("jobs_app"); if (!bar) return;
    if (!a || !a.id) { bar.hidden = true; return; }
    bar.innerHTML = "<span>" + esc(t("applied.t", { ago: ago(a.at || Date.now()), id: a.id.replace(/[^A-Z0-9-]/g, "") })) + '</span><a href="#apply">' + esc(t("applied.see")) + "</a>";
    if (!a.sent) { var b = document.createElement("a"); b.className = "btn btn--wa btn--sm"; b.target = "_blank"; b.rel = "noopener"; b.href = waLink(a.text || ""); b.textContent = t("applied.wa"); b.addEventListener("click", markSent); bar.appendChild(b); }
    bar.hidden = false;
  }

  /* ---------------- recruiter: send me a job ---------------- */
  var rf = $("#rf"), rfOk = $("#rfOk");
  rf.addEventListener("input", function (e) { var f = fieldOf(e.target); if (f && f.classList.contains("bad")) good(e.target); });
  rf.addEventListener("submit", function (e) {
    e.preventDefault();
    var firstBad = null;
    function fail(el, key) { bad(el, key); if (!firstBad) firstBad = el; }
    checkFields(rf, fail);
    var ct = $("#r-contact"), cv = ct.value.trim();
    if (cv && !(digits(cv).length >= 8 || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv))) fail(ct, "err.contact");
    if (firstBad) { e.stopPropagation(); firstBad.focus(); return; }
    var g = function (id) { return ($(id).value || "").trim(); };
    var L = ["Hi Adeel, I have a job for you.", "", "Role: " + g("#r-role")];
    if (g("#r-co")) L.push("Company: " + g("#r-co"));
    if (g("#r-loc")) L.push("Location: " + g("#r-loc"));
    if (g("#r-link")) L.push("Link: " + g("#r-link"));
    L.push("From: " + g("#r-name") + " (" + cv + ")");
    if (g("#r-note")) L.push("", g("#r-note"));
    var link = waLink(L.join("\n"));
    rf.hidden = true; rfOk.hidden = false; try { rfOk.focus({ preventScroll: true }); } catch (er) { /* old browser */ }
    ga("jobs_recruiter_job");
    try { window.open(link, "_blank", "noopener"); } catch (er) { /* popup blocked */ }
  });
  $("#rfNew").addEventListener("click", function () { rf.reset(); rf.hidden = false; rfOk.hidden = true; $("#r-name").focus(); });

  /* ---------------- share, QR, poster ---------------- */
  var refIn = $("#refname");
  function slug(s) { return String(s || "").trim().toLowerCase().replace(/[^a-z0-9؀-ۿ]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 30); }
  function shareUrl() { var s = slug(refIn.value); return PAGE + (s ? "?ref=" + encodeURIComponent(s) : ""); }
  function shareText() { return "Remote job, salaried, work from home: Adeel Ahmed Rahman needs recruiters and an assistant to apply to the jobs he chooses, for him. Paid monthly, no fees. Easy Apply in 2 minutes:"; }
  function statusText(u) { return "📢 HIRING · Remote & salaried\n📨 Recruiter & Job-Application Assistant\n✅ Apply to the jobs I choose, for me\n🏠 Work from home · flexible hours · paid monthly\n🔒 No fees, ever\n👉 Easy Apply: " + u; }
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
      x.textAlign = "center"; x.font = "800 30px Manrope, system-ui, sans-serif"; x.fillText("NOW HIRING · Remote · Salaried", size / 2, size + 40);
      x.font = "600 22px Manrope, system-ui, sans-serif"; x.fillStyle = "#444"; x.fillText(u.replace(/^https:\/\//, ""), size / 2, size + 82);
      x.fillText("WhatsApp +1 613 408 3945", size / 2, size + 116);
      var a = document.createElement("a"); a.download = "adeel-rahman-jobs-qr.png"; a.href = cv.toDataURL("image/png"); document.body.appendChild(a); a.click(); a.remove();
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
  (function () {   /* ?role=… from the single-job pages (/jobs/recruiter/ etc.) picks that job in the form */
    var v = qs.get("role"), box = v && ROLE[v] && $("input[name=missions][value='" + v + "']", form);
    if (!box) return;
    if (!box.checked) { box.checked = true; good($("#missionsPick")); saveDraft(); }
    ga("jobs_role_link", { role: v });
  })();
  if (ref && !$("#f-ref").value) $("#f-ref").value = ref;
  if (!$("#f-source").value) { var gs = guessSource(); if (gs) $("#f-source").value = gs; }
  var startLang = (qs.get("lang") || store("jobs_lang") || "").toLowerCase();
  if (!T[startLang]) startLang = /^ur/.test((navigator.language || "").toLowerCase()) ? "ur" : "en";
  setLang(startLang);
  renderApplied();
  updShare();
  count();
})();
