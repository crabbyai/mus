#!/usr/bin/env python3
"""Builds one page per job at portfolio/jobs/<slug>/index.html.

Each page is a single job post with its own JobPosting schema (so Google Jobs,
Bing and AI search can list it on its own) and an Easy Apply button that opens
the shared application on /jobs/ with that job already picked (?role=…).

Edit ROLES below and run:  python3 scripts/build_job_roles.py
"""
import html, json, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio", "jobs")
BASE = "https://crabbyai.github.io/mus/jobs/"
POSTED = "2026-12-10"
VALID = "2027-06-30T23:59:00-04:00"
WA = "16134083945"

ROLES = [
    {
        "slug": "job-application-assistant", "role": "Apply to jobs I choose", "icon": "📨", "main": True,
        "title": "Job-Application Assistant (Remote, Salaried)",
        "short": "Job-Application Assistant",
        "lead": "I need an assistant to apply to the jobs I choose, for me. I send you the jobs; you apply with my CV and a short cover letter, log each one and send me a daily report.",
        "do": ["Apply to the jobs I send you (links, job titles or companies) with my real CV",
               "Write a short cover letter for each one, using the templates I give you",
               "Find more openings that match what I asked for and send them to me to approve",
               "Log every application in a Google Sheet: company, role, link, date, status",
               "Send me a short daily report on WhatsApp"],
        "need": ["Good written English", "A phone or laptop with internet, and WhatsApp", "Honesty: real details only, never invent anything", "A few hours a day, at times you choose"],
        "nice": ["Experience with LinkedIn, Indeed, Rozee.pk or Bayt", "Google Sheets basics"],
        "tags": ["Entry level", "Monthly salary", "Flexible hours", "No experience needed"],
        "skills": "Written English, online job applications, cover letters, LinkedIn, Indeed, Google Sheets, WhatsApp",
        "cat": "Virtual assistant", "types": ["FULL_TIME", "PART_TIME"],
        "kw": "job application assistant, virtual assistant job remote, apply to jobs for me, data entry job work from home, remote job Pakistan, online job, ghar baithe online job",
    },
    {
        "slug": "recruiter", "role": "Recruiter", "icon": "🤝",
        "title": "Recruiter, Freelance or Agency (Remote, Paid Monthly)",
        "short": "Recruiter",
        "lead": "I need recruiters to put my CV in front of employers for the roles I want, and to set up interviews for me. Freelance recruiters and agencies are both welcome.",
        "do": ["Put my CV forward to employers and hiring managers for the roles I choose",
               "Use your network, LinkedIn Recruiter or job boards to find matching openings",
               "Set up interviews and calls, and send me the details on WhatsApp",
               "Keep a simple tracker of who you contacted and what they said",
               "Send me a short weekly update"],
        "need": ["Recruiting or HR experience, or a strong professional network", "Good written English", "LinkedIn", "Honesty: my real CV and details only"],
        "nice": ["Agency or in-house recruiting background", "Contacts in Canada, the UK, the Gulf or Pakistan"],
        "tags": ["Experience preferred", "Monthly pay", "LinkedIn", "Agencies welcome"],
        "skills": "Recruiting, sourcing, LinkedIn, candidate submission, interview scheduling, written English",
        "cat": "Recruiter", "types": ["CONTRACTOR", "PART_TIME"],
        "kw": "recruiter job remote, freelance recruiter, recruitment agency, headhunter, talent sourcing, remote recruiter Pakistan, work from home recruiter",
    },
    {
        "slug": "social-media-assistant", "role": "Marketing my pages", "icon": "📣",
        "title": "Social Media Marketing Assistant (Remote, Salaried)",
        "short": "Social Media Marketing Assistant",
        "lead": "Post and share my pages on LinkedIn, Facebook, Instagram, TikTok and WhatsApp, make simple graphics, and track which posts bring clicks.",
        "do": ["Post my pages and job posts on LinkedIn, Facebook groups, Instagram and TikTok",
               "Make simple graphics and short videos in Canva (templates provided)",
               "Share my posts in relevant WhatsApp and Facebook groups, politely and within the rules",
               "Track clicks and replies in a sheet and tell me what works",
               "Send me a short daily report"],
        "need": ["You use social media every day", "Good written English (Urdu is a plus)", "A phone with internet", "Canva basics, or willingness to learn"],
        "nice": ["Experience growing a page or group", "Short-video editing (CapCut, InShot)"],
        "tags": ["Entry level", "Monthly salary", "Canva", "TikTok"],
        "skills": "Social media posting, Canva, LinkedIn, Facebook, Instagram, TikTok, WhatsApp, basic analytics",
        "cat": "Social media marketing", "types": ["PART_TIME", "FULL_TIME"],
        "kw": "social media assistant job, social media marketing remote, Canva job, TikTok marketing job, work from home social media Pakistan, digital marketing assistant",
    },
    {
        "slug": "casting-outreach", "role": "Karachi directors", "icon": "🎬",
        "title": "Casting Outreach Assistant: Karachi & Lahore (Remote)",
        "short": "Casting Outreach Assistant",
        "lead": "Send my actor page and showreel to directors, producers and casting teams in Karachi and Lahore, and book auditions for me.",
        "do": ["Find directors, producers and casting teams for Pakistani dramas, films and ads",
               "Send them my actor page and showreel by Instagram, Facebook, email or WhatsApp",
               "Follow up politely and book auditions and meetings",
               "Keep a tracker of who you contacted and their replies",
               "Send me a short daily report"],
        "need": ["Good Urdu and English", "Instagram and Facebook", "Polite, persistent follow-up", "Honesty"],
        "nice": ["Contacts in the Pakistani drama or ad industry", "Lives in Karachi or Lahore"],
        "tags": ["Urdu helps", "Monthly salary", "Instagram", "Facebook"],
        "skills": "Outreach, Instagram, Facebook, Urdu, English, follow-up, scheduling",
        "cat": "Talent outreach", "types": ["PART_TIME", "CONTRACTOR"],
        "kw": "casting assistant job Karachi, talent manager job, actor manager Pakistan, drama casting Lahore, remote outreach job",
    },
    {
        "slug": "mango-outreach", "role": "Mango farmers", "icon": "🥭",
        "title": "Mango Farmer Outreach Assistant: Multan (Remote)",
        "short": "Mango Farmer Outreach Assistant",
        "lead": "Find orchard owners in Multan and South Punjab who want to export Chaunsa, Anwar Ratol and Sindhri mangoes with me.",
        "do": ["Find mango orchard owners and growers in Multan and South Punjab",
               "Call or message them about exporting with me",
               "Collect their details: varieties, orchard size, season dates, contact",
               "Log every farmer in a sheet and send me a short daily report",
               "Share my mango page with interested farmers"],
        "need": ["Urdu, plus Punjabi or Saraiki", "Comfortable making phone calls", "A phone with WhatsApp", "Honesty"],
        "nice": ["Lives in or near Multan", "Contacts in agriculture or the mango trade"],
        "tags": ["Urdu helps", "Punjabi or Saraiki", "Phone calls", "Monthly salary"],
        "skills": "Phone outreach, Urdu, Punjabi, Saraiki, WhatsApp, data entry",
        "cat": "Agricultural outreach", "types": ["PART_TIME", "CONTRACTOR"],
        "kw": "mango export job Multan, agriculture outreach job, Chaunsa mango, field outreach Pakistan, remote job Multan",
    },
    {
        "slug": "coaching-outreach", "role": "Manifestation clients", "icon": "🧿",
        "title": "Coaching Client Outreach Assistant: US, UK & Canada (Remote)",
        "short": "Coaching Client Outreach Assistant",
        "lead": "Invite people interested in manifestation and synchronicities to my coaching, honestly and politely, on Reddit, TikTok and other communities.",
        "do": ["Find people in communities about manifestation, synchronicities and 11:11",
               "Share my free course and coaching page honestly and within each community's rules",
               "Answer simple questions and pass serious enquiries to me",
               "Track replies and sign-ups in a sheet",
               "Send me a short daily report"],
        "need": ["Fluent, natural English", "Reddit and TikTok", "Honest, respectful outreach: no spam", "A few hours a day, US/UK/Canada hours"],
        "nice": ["Interest in spirituality or coaching", "Community-management experience"],
        "tags": ["Fluent English", "Reddit", "TikTok", "Monthly salary"],
        "skills": "Community outreach, Reddit, TikTok, written English, customer support",
        "cat": "Client outreach", "types": ["PART_TIME", "CONTRACTOR"],
        "kw": "client outreach job remote, appointment setter remote, coaching assistant job, community outreach job, work from home English job",
    },
]

COUNTRIES = ["Pakistan", "India", "Bangladesh", "Philippines", "United Arab Emirates", "United Kingdom", "Canada", "United States"]
E = html.escape


def job_ld(r):
    desc = ("<p>%s</p><p><b>What you'll do</b></p><ul>%s</ul><p><b>You need</b></p><ul>%s</ul>"
            "<p><b>Pay</b>: a fixed monthly amount agreed before you start, based on your hours. Flexible hours. There are never any fees to apply.</p>") % (
        E(r["lead"]), "".join("<li>%s</li>" % E(x) for x in r["do"]), "".join("<li>%s</li>" % E(x) for x in r["need"]))
    return {
        "@context": "https://schema.org", "@type": "JobPosting",
        "title": r["short"],
        "description": desc, "datePosted": POSTED, "validThrough": VALID, "employmentType": r["types"],
        "hiringOrganization": {"@type": "Organization", "name": "Adeel Ahmed Rahman", "sameAs": "https://www.linkedin.com/in/employer",
                               "url": "https://crabbyai.github.io/mus/", "logo": "https://crabbyai.github.io/mus/assets/icon-512.png"},
        "jobLocationType": "TELECOMMUTE",
        "applicantLocationRequirements": [{"@type": "Country", "name": c} for c in COUNTRIES],
        "directApply": True, "occupationalCategory": r["cat"], "skills": r["skills"],
        "workHours": "Flexible: part-time or full-time, you choose your hours",
        "jobBenefits": "Monthly pay, 100% remote, flexible hours, templates and training provided",
        "identifier": {"@type": "PropertyValue", "name": "Adeel Ahmed Rahman", "value": "AR-" + r["slug"].upper()},
        "url": BASE + r["slug"] + "/",
    }


def page(r):
    url = BASE + r["slug"] + "/"
    apply = "../?role=%s#apply" % E(r["role"].replace(" ", "+"))
    hello = "Hi Adeel, I'm interested in the %s job on your website: %s" % (r["short"], url)
    wa = "https://wa.me/%s?text=%s" % (WA, __import__("urllib.parse").parse.quote(hello))
    others = [o for o in ROLES if o is not r]
    graph = {"@context": "https://schema.org", "@graph": [
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Adeel Ahmed Rahman", "item": "https://crabbyai.github.io/mus/"},
            {"@type": "ListItem", "position": 2, "name": "Work for me", "item": BASE},
            {"@type": "ListItem", "position": 3, "name": r["short"], "item": url}]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": "How much does the %s job pay?" % r["short"], "acceptedAnswer": {"@type": "Answer", "text": "A fixed monthly amount agreed before you start, based on your hours and experience. Put your expected pay in the application."}},
            {"@type": "Question", "name": "Do I have to pay anything to apply?", "acceptedAnswer": {"@type": "Answer", "text": "Never. There are no fees to apply, train or start. If anyone asks you for money in Adeel's name, it's a scam."}},
            {"@type": "Question", "name": "Can I work from home?", "acceptedAnswer": {"@type": "Answer", "text": "Yes. The job is 100% remote, with flexible hours. Pakistan, India and worldwide are welcome."}}]}]}
    title = r["title"] + " | Adeel Rahman" if len(r["title"]) <= 56 else r["title"]
    tail = " Remote, paid monthly. Easy Apply in 2 min."
    room = 158 - len(tail)
    desc = (r["lead"] if len(r["lead"]) <= room else r["lead"][:room].rsplit(" ", 1)[0].rstrip(",;:") + "…") + tail
    li = lambda xs: "".join("<li>%s</li>" % E(x) for x in xs)
    return """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>{title}</title>
<meta name="description" content="{desc}" />
<meta name="keywords" content="{kw}" />
<meta name="robots" content="index, follow, max-image-preview:large" />
<meta name="theme-color" content="#0a0d1a" />
<link rel="canonical" href="{url}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Adeel Ahmed Rahman" />
<meta property="og:title" content="Hiring: {ogt}" />
<meta property="og:description" content="{lead}" />
<meta property="og:url" content="{url}" />
<meta property="og:image" content="https://crabbyai.github.io/mus/assets/share/jobs.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Hiring: remote and salaried jobs with Adeel Ahmed Rahman" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Hiring: {ogt}" />
<meta name="twitter:description" content="{lead}" />
<meta name="twitter:image" content="https://crabbyai.github.io/mus/assets/share/jobs.jpg" />
<link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml" />
<link rel="stylesheet" href="../../css/fonts.css" />
<link rel="stylesheet" href="../role.css?v=1" />
<script type="application/ld+json">
{job}
</script>
<script type="application/ld+json">
{graph}
</script>
</head>
<body>
<header class="top"><div class="wrap">
  <a class="top__home" href="../">← All jobs</a><span class="top__sp"></span>
  <a class="btn btn--wa btn--sm" href="{wa}" target="_blank" rel="noopener">💬 WhatsApp</a>
</div></header>
<main>
<section class="hero"><div class="wrap">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="../../">Adeel Ahmed Rahman</a> › <a href="../">Work for me</a> › <span>{short}</span></nav>
  <div class="co"><picture><source srcset="../../assets/adeel-avatar.webp" type="image/webp"><img src="../../assets/adeel-avatar.jpg" alt="" width="56" height="56" /></picture><div><b>Adeel Ahmed Rahman</b><br><span>Remote · Pakistan, India &amp; worldwide</span></div></div>
  <h1><span aria-hidden="true">{icon}</span> {h1}</h1>
  <p class="lead">{lead}</p>
  <ul class="ins"><li>🏠 Remote · work from home</li><li>💸 Paid monthly</li><li>🕒 Flexible hours</li><li>📅 Posted <time datetime="{posted}">10 Dec 2026</time></li><li>🚫 No fees, ever</li></ul>
  <div class="tags">{tags}</div>
  <div class="row"><a class="btn btn--li" href="{apply}">⚡ Easy Apply</a><a class="btn btn--wa" href="{wa}" target="_blank" rel="noopener">💬 Ask on WhatsApp</a><button type="button" class="btn btn--ghost" id="share">📤 Share</button></div>
</div></section>
<section><div class="wrap grid">
  <article class="card"><h2>What you'll do</h2><ul class="list">{do}</ul></article>
  <article class="card"><h2>What you need</h2><ul class="list ok">{need}</ul><h3>Nice to have</h3><ul class="list">{nice}</ul></article>
  <article class="card"><h2>Pay &amp; hours</h2><p>A fixed monthly amount agreed before you start, based on your hours and experience. Part-time or full-time, at times you choose. Templates and training are provided.</p><p class="warn">🛡️ There are <b>never</b> any fees to apply, train or start. If anyone asks you for money in my name, it's a scam: <a href="https://wa.me/{wanum}" target="_blank" rel="noopener">tell me on WhatsApp</a>.</p></article>
  <article class="card"><h2>How to apply</h2><ol class="steps"><li><b>Easy Apply</b>: 4 short steps, about 2 minutes.</li><li><b>WhatsApp</b> opens with your application ready to send.</li><li>I reply on WhatsApp with a short trial task.</li></ol><a class="btn btn--li" href="{apply}">⚡ Easy Apply now</a></article>
</div></section>
<section><div class="wrap">
  <h2>More jobs from Adeel</h2>
  <ul class="more">{more}</ul>
  <p class="lead">Recruiter with a job for me? <a href="../#recruiters">Send it here</a>. Want to hear about new jobs? <a href="https://wa.me/{wanum}?text=Hi%20Adeel%2C%20please%20add%20me%20to%20your%20job%20alerts." target="_blank" rel="noopener">Get job alerts on WhatsApp</a>.</p>
</div></section>
</main>
<footer><div class="wrap"><p><a href="../">All jobs</a> · <a href="../safe/">🔎 Fake job checker</a> · <a href="../online-jobs-pakistan/">🎓 Online jobs for students</a> · <a href="../../cv/">My CV</a> · <a href="../../links/">All my links</a> · <a href="../../share/">Share &amp; refer</a></p><p>Adeel Ahmed Rahman · WhatsApp +1 613 408 3945 · <a href="https://www.linkedin.com/in/employer" target="_blank" rel="noopener">LinkedIn</a></p></div></footer>
<div class="mbar"><a class="btn btn--li" href="{apply}">⚡ Easy Apply</a><a class="btn btn--wa" href="{wa}" target="_blank" rel="noopener" aria-label="WhatsApp">💬</a></div>
<script>
document.getElementById("share").addEventListener("click", function () {{
  var u = location.href.split("#")[0], t = "Hiring: {ogt_js} (remote, paid monthly). Easy Apply: ";
  if (navigator.share) navigator.share({{ title: document.title, text: t, url: u }}).catch(function () {{}});
  else window.open("https://wa.me/?text=" + encodeURIComponent(t + u), "_blank", "noopener");
}});
</script>
<script src="../../coach/config.js?v=10"></script>
<script src="../../coach/live.js?v=37" defer></script>
<script src="../../coach/extras.js?v=21" defer></script>
</body>
</html>
""".format(
        title=E(title), desc=E(desc), kw=E(r["kw"]), url=url, ogt=E(r["short"]), ogt_js=r["short"].replace('"', ""), lead=E(r["lead"]),
        job=json.dumps(job_ld(r), ensure_ascii=False, indent=1), graph=json.dumps(graph, ensure_ascii=False, indent=1),
        wa=E(wa), wanum=WA, short=E(r["short"]), icon=r["icon"], h1=E(r["title"]), posted=POSTED,
        tags="".join("<span>%s</span>" % E(t) for t in r["tags"]), apply=apply,
        do=li(r["do"]), need=li(r["need"]), nice=li(r["nice"]),
        more="".join('<li><a href="../%s/"><span aria-hidden="true">%s</span> <b>%s</b><small>Remote · paid monthly</small></a></li>' % (o["slug"], o["icon"], E(o["short"])) for o in others)
        + '<li><a href="../"><span aria-hidden="true">💼</span> <b>See all jobs &amp; apply</b><small>One application for every job</small></a></li>')


if __name__ == "__main__":
    for r in ROLES:
        d = os.path.join(ROOT, r["slug"])
        os.makedirs(d, exist_ok=True)
        with open(os.path.join(d, "index.html"), "w", encoding="utf-8") as f:
            f.write(page(r))
        print("wrote", r["slug"])
