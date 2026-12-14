#!/usr/bin/env python3
"""Build portfolio/jobs/online-jobs-pakistan/index.html — a guide to real online work for students in Pakistan.

No pay figures are given anywhere: the page describes kinds of work, how to start for free and the scams
around each, and points to the fake job checker and to Adeel's open roles. The match quiz runs inline.
Run:  python3 scripts/build_jobs_guide.py
"""
import html, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "portfolio", "jobs", "online-jobs-pakistan")
BASE = "https://crabbyai.github.io/mus/"
URL = BASE + "jobs/online-jobs-pakistan/"
E = html.escape

# id, icon, name, what you do, good if, first step (free), watch out for, related roles on this site
JOBS = [
 ("va", "🗂️", "Virtual assistant", "Handle email, calendars, research, documents and data clean-up for a busy person or a small business.",
  "you're organised and write clear, simple English.", "Help a relative's or local business for a week, for free or for a reference, and note what you did.",
  "“VA training courses” that charge a fee and promise you a job at the end.", ["job-application-assistant"]),
 ("social", "📱", "Social media assistant", "Schedule posts, reply to comments and messages, make simple graphics and track what works.",
  "you already use Instagram, TikTok or Facebook well and notice what gets attention.", "Make three sample posts for a real local shop and keep them as your portfolio.",
  "“Pay to join our influencer or promoter team.”", ["social-media-assistant"]),
 ("writing", "✍️", "Content writing", "Write blog posts, product descriptions, captions and emails for websites and brands.",
  "you write clear English and like explaining things.", "Write three short samples on topics you know well, like your city, your studies or a hobby.",
  "A “test” that is really a full article for free. A short test is normal; thousands of unpaid words are not.", []),
 ("tutor", "👩‍🏫", "Online tutoring", "Teach school subjects, English or Quran to students in Pakistan or abroad over video calls.",
  "you're patient and strong in at least one subject.", "Tutor a younger relative or neighbour and ask the parents for a short reference.",
  "Any academy that asks you to pay to be given students.", []),
 ("support", "💬", "Customer support", "Answer customers' questions by chat or email for an online business, politely and quickly.",
  "you stay calm, type quickly and can follow a script without sounding like a robot.", "Be clear about which hours you can reliably work, and practise with free typing tests.",
  "Being asked to buy a SIM, a phone number or software before you start.", []),
 ("design", "🎨", "Graphic design", "Make social media posts, thumbnails, flyers and simple logos.",
  "you have an eye for layout and colour. Free tools are enough to start.", "Build a portfolio of six pieces, such as posts for a real or made-up brand.",
  "“Buy our premium software licence or course first.”", []),
 ("video", "🎬", "Video editing", "Edit short videos and reels for creators and small businesses: cuts, captions, music.",
  "you already edit on your phone or computer.", "Edit three short sample videos from free stock footage.",
  "Unpaid “trial” edits of full videos, again and again.", []),
 ("translate", "🔤", "Translation and subtitles", "Translate documents or add subtitles between Urdu and English, or other languages you know.",
  "you're strong in both languages, not just one.", "Subtitle a short public video as a sample.",
  "A “refundable deposit” before you get the work.", []),
 ("outreach", "📣", "Outreach and recruiting", "Find the right people for a business and message them politely: clients, partners or job candidates.",
  "you're confident messaging strangers and keep good notes.", "See the outreach and recruiting roles I'm hiring for below. There's no fee to apply.",
  "Commission-only “jobs” where you must first buy the product you're selling.", ["recruiter", "casting-outreach", "mango-outreach", "coaching-outreach"]),
 ("data", "⌨️", "Data entry", "Type, check and organise information in spreadsheets and online systems.",
  "you're accurate and patient. It's real work, but it's also the most faked job online.", "Learn spreadsheets properly with free tutorials; it makes you more useful for every job above.",
  "Registration fees, and “form-filling” or “captcha” jobs that fine you for mistakes. These are almost always scams.", []),
]

ROLES = {
 "job-application-assistant": "Job-application assistant",
 "recruiter": "Recruiter, freelance or agency",
 "social-media-assistant": "Social media marketing assistant",
 "casting-outreach": "Casting outreach assistant",
 "mango-outreach": "Mango farmer outreach assistant",
 "coaching-outreach": "Coaching client outreach assistant",
}

# skill chip -> job ids it points to
SKILLS = [
 ("eng", "✍️ I write good English", ["writing", "va", "support", "translate"]),
 ("soc", "📱 I'm good with social media", ["social", "video", "design"]),
 ("talk", "🗣️ I like talking to people", ["outreach", "support", "tutor"]),
 ("subj", "📚 I'm strong in a school subject", ["tutor"]),
 ("org", "🗂️ I'm very organised", ["va", "data"]),
 ("create", "🎨 I'm creative", ["design", "video", "social"]),
 ("lang", "🔤 I know Urdu and English well", ["translate", "tutor", "outreach"]),
 ("type", "⌨️ I type fast and accurately", ["data", "support", "va"]),
]

STEPS = [
 ("Pick one skill, not five.", "Employers hire someone who can do one thing well. Choose the job type that fits you best and start there."),
 ("Make two or three small samples.", "Show, don't tell: a few posts, a short article, a tidy spreadsheet or a short edited video prove more than any certificate."),
 ("Write a one-page CV and a short message.", "Say what you can do, show your samples, and adapt the message to each job instead of copying the same text everywhere."),
 ("Apply to real jobs every week.", "Look on LinkedIn Jobs, company career pages, freelancing marketplaces such as Upwork and Fiverr, and Pakistani job sites such as Rozee.pk. Ten good applications beat a hundred copied ones."),
 ("Check every offer before you pay or share anything.", "A real job never asks you for money. If something feels off, run it through the fake job checker first."),
]

FAQ = [
 ("Can students in Pakistan do online jobs without any investment?",
  "Yes. Real employers don't charge you to work for them. What you invest is your time: learning one skill properly and making a few samples. A phone, an internet connection and free tools are enough to start most of the jobs on this page, although a laptop makes many of them easier."),
 ("Are online earning apps real?",
  "Be very careful. Apps and groups that pay you small amounts to watch ads, like videos or complete simple tasks, and then ask you to deposit money to withdraw or upgrade, are scams. If an app needs your money before it pays you, walk away."),
 ("Is data entry a real online job?",
  "Yes, but it's the type of work scammers copy most. Real data entry is usually part of an assistant or admin role. Be wary of anything that charges a registration fee, or a form-filling or captcha job that fines you for mistakes."),
 ("Do I need perfect English for an online job?",
  "No. Most remote jobs need clear, simple written English, not perfect English. Some work, such as Urdu content, local outreach or tutoring in Urdu, needs strong Urdu instead."),
 ("How do I know if an online job is real?",
  "A real job tells you who you'll work for, what the work is and how you'll be paid, usually includes an interview or a short test, and never asks you to pay anything. The free fake job checker on this site takes one minute and shows the red flags."),
 ("Are the jobs on this site real?",
  "Yes. I'm hiring remote assistants and recruiters. There's no fee to apply, train or start, every role page says what the work is, and you can see exactly who you'll work for."),
]

UR = [
 "اصلی آن لائن نوکری کے لیے کبھی فیس نہیں دینی پڑتی۔ جو آپ سے پیسے مانگے، وہ نوکری نہیں۔",
 "پانچ ہنر ایک ساتھ نہیں، ایک ہنر چنیں: ورچوئل اسسٹنٹ، سوشل میڈیا، لکھنا، ٹیوشن، ڈیزائن، ویڈیو ایڈیٹنگ یا ترجمہ۔",
 "دو تین چھوٹے نمونے (سیمپل) بنائیں۔ سرٹیفکیٹ سے زیادہ آپ کا کام بولتا ہے۔",
 "ایک صفحے کی سی وی اور ہر نوکری کے لیے الگ مختصر پیغام لکھیں۔",
 "ہر ہفتے اصلی نوکریوں پر اپلائی کریں: <bdi class=\"ltr\">LinkedIn</bdi>، کمپنیوں کی ویب سائٹس، <bdi class=\"ltr\">Upwork</bdi>، <bdi class=\"ltr\">Fiverr</bdi> اور <bdi class=\"ltr\">Rozee.pk</bdi>۔",
 "ویڈیو لائک کرنے یا ٹاسک کے بدلے پیسے دینے والے ایپ اور گروپ، جو بعد میں ڈپازٹ مانگیں، فراڈ ہیں۔",
 "کوئی بھی آفر قبول کرنے سے پہلے <a href=\"../safe/\">فیک جاب چیکر</a> سے چیک کریں۔",
]


def page():
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "Article", "@id": URL + "#article", "url": URL, "headline": "Online jobs in Pakistan for students: real work, no fees",
         "description": "Ten real kinds of online work for students in Pakistan, what each needs, how to start for free and the scams to avoid.",
         "inLanguage": "en", "datePublished": "2026-12-14", "dateModified": "2026-12-14",
         "image": BASE + "assets/share/jobs-online.jpg",
         "author": {"@type": "Person", "name": "Adeel Ahmed Rahman", "url": BASE + "jobs/"},
         "publisher": {"@type": "Person", "name": "Adeel Ahmed Rahman", "url": BASE},
         "isPartOf": {"@type": "WebSite", "name": "Adeel Ahmed Rahman", "url": BASE},
         "about": ["Remote work", "Online jobs in Pakistan", "Job scams"]},
        {"@type": "ItemList", "name": "Remote roles Adeel Ahmed Rahman is hiring for", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "url": BASE + "jobs/" + k + "/", "name": v} for i, (k, v) in enumerate(ROLES.items())]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Adeel Ahmed Rahman", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "Work for me", "item": BASE + "jobs/"},
            {"@type": "ListItem", "position": 3, "name": "Online jobs in Pakistan for students", "item": URL}]},
        {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]}]}

    def roles_html(ids):
        if not ids: return ""
        return '<p class="jt__roles">Hiring now: ' + ", ".join('<a href="../%s/">%s</a>' % (r, E(ROLES[r])) for r in ids) + "</p>"

    cards = "\n".join(
        '<article class="jt" id="j-%s"><div class="jt__h"><span aria-hidden="true">%s</span><h3>%s</h3></div><p>%s</p>'
        '<dl><dt>Good for you if</dt><dd>%s</dd><dt>Start for free</dt><dd>%s</dd><dt class="bad">Watch out for</dt><dd>%s</dd></dl>%s</article>' % (
            j, ic, E(n), E(w), E(g), E(s), E(b), roles_html(r)) for j, ic, n, w, g, s, b, r in JOBS)
    chips = "".join('<button type="button" class="chip" data-k="%s" aria-pressed="false">%s</button>' % (k, E(t)) for k, t, _ in SKILLS)
    steps = "\n".join(("<li><b>%s</b> %s</li>" % (E(a), E(b))).replace("fake job checker", '<a href="../safe/">fake job checker</a>') for a, b in STEPS)
    roles = "\n".join('<a href="../%s/"><span aria-hidden="true">%s</span><b>%s</b><small>Remote · no fee to apply</small></a>' % (
        k, {"job-application-assistant": "📝", "recruiter": "🤝", "social-media-assistant": "📱", "casting-outreach": "🎬", "mango-outreach": "🥭", "coaching-outreach": "🧭"}[k], E(v)) for k, v in ROLES.items())
    faq = "\n".join("<details><summary>%s</summary><p>%s</p></details>" % (E(q), E(a)) for q, a in FAQ)
    faq = faq.replace("The free fake job checker on this site", 'The free <a href="../safe/">fake job checker</a> on this site')
    ur = "\n".join("<li>%s</li>" % x for x in UR)
    data = {"jobs": {j: {"n": n, "ic": ic, "s": s, "r": [[x, ROLES[x]] for x in r]} for j, ic, n, w, g, s, b, r in JOBS},
            "skills": {k: v for k, _, v in SKILLS}}
    return (TEMPLATE.replace("{GRAPH}", json.dumps(graph, ensure_ascii=False)).replace("{CARDS}", cards).replace("{CHIPS}", chips)
            .replace("{STEPS}", steps).replace("{ROLES}", roles).replace("{FAQ}", faq).replace("{UR}", ur)
            .replace("{DATA}", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")).replace("{N}", str(len(JOBS))))


TEMPLATE = open(os.path.join(HERE, "jobs_guide.tpl.html"), encoding="utf-8").read()

if __name__ == "__main__":
    os.makedirs(ROOT, exist_ok=True)
    out = page()
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(out)
    print("wrote jobs/online-jobs-pakistan/index.html: %d job types, %d KB" % (len(JOBS), len(out.encode()) // 1024))
