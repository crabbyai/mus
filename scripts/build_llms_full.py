#!/usr/bin/env python3
"""Writes portfolio/llms-full.txt: the readable text of the pages that are open to
AI search (teacher, jobs, CV, links, mangoes, German Shepherd), as Markdown, so AI
assistants can answer from the real pages. The coaching pages are left out on
purpose (see robots.txt and ai.txt). Standard library only; runs in the deploy.

  python3 scripts/build_llms_full.py
"""
import html.parser, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio")
BASE = "https://crabbyai.github.io/mus/"
PAGES = [
    "food/index.html",
    "teacher/index.html", "teacher/ja/index.html", "teacher/ja/eiken/index.html", "teacher/ja/wasei/index.html", "teacher/ja/hatsuon/index.html", "teacher/ja/level/index.html", "teacher/ja/email/index.html", "teacher/ielts/index.html",
    "jobs/index.html", "jobs/job-application-assistant/index.html", "jobs/recruiter/index.html",
    "jobs/social-media-assistant/index.html", "jobs/casting-outreach/index.html",
    "jobs/mango-outreach/index.html", "jobs/coaching-outreach/index.html", "jobs/safe/index.html", "jobs/online-jobs-pakistan/index.html",
    "cv/index.html", "links/index.html", "mangoes/index.html",
    "german-shepherd/index.html", "german-shepherd/calculator/index.html",
    "umrah/index.html", "training/index.html",
]
SKIP = {"script", "style", "svg", "noscript", "template", "select", "button", "form", "textarea", "nav"}
BLOCK = {"p", "li", "h1", "h2", "h3", "h4", "dt", "dd", "tr", "summary", "blockquote", "figcaption", "small"}


class Text(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.buf, self.skip, self.tag, self.hidden = [], [], 0, None, 0
        self.title = ""
        self.in_title = False

    def flush(self):
        s = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        self.buf = []
        if not s or not re.search(r"\w", s):
            return
        t = self.tag
        if t == "h1": s = "## " + s
        elif t == "h2": s = "### " + s
        elif t in ("h3", "h4", "summary"): s = "#### " + s
        elif t in ("li", "dt"): s = "- " + s
        elif t == "tr": s = "| " + s
        if not self.out or self.out[-1] != s:
            self.out.append(s)

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title": self.in_title = True
        if self.skip or tag in SKIP or "aria-hidden" in a and a.get("aria-hidden") == "true" or a.get("class", "").split()[:1] in (["poster"], ["sr"]):
            if tag not in ("br", "img", "input", "meta", "link", "source", "wbr", "hr"):
                self.skip += 1
            return
        if tag in BLOCK:
            self.flush(); self.tag = tag
        elif tag in ("td", "th"):
            self.buf.append(" | " if self.buf else "")
        elif tag == "br":
            self.buf.append(" ")

    def handle_endtag(self, tag):
        if tag == "title": self.in_title = False
        if self.skip:
            if tag not in ("br", "img", "input", "meta", "link", "source", "wbr", "hr"):
                self.skip -= 1
            return
        if tag in BLOCK or tag in ("div", "section", "article", "ul", "ol", "table", "main"):
            self.flush(); self.tag = None

    def handle_data(self, d):
        if self.in_title:
            self.title += d
            return
        if not self.skip:
            self.buf.append(d)


def page_text(rel):
    p = Text()
    p.feed(open(os.path.join(ROOT, rel), encoding="utf-8").read())
    p.flush()
    url = BASE + (rel[:-len("index.html")] if rel.endswith("index.html") else rel)
    if rel == "food/index.html":
        url = BASE   # the food reviews page is the home page
    return "# %s\n\nSource: %s\n\n%s\n" % (re.sub(r"\s+", " ", p.title).strip(), url, "\n".join(p.out))


def main():
    parts = ["# Adeel Ahmed Rahman — full text of the pages open to AI search\n",
             "> Generated from the live pages on every deploy. Summary and links: %sllms.txt\n"
             "> Contact for every site: WhatsApp +1 613 408 3945 · LinkedIn https://www.linkedin.com/in/employer\n"
             "> The coaching pages (course, forum, library) are not included and are not licensed for AI training.\n" % BASE]
    for rel in PAGES:
        if os.path.exists(os.path.join(ROOT, rel)):
            parts.append(page_text(rel))
    out = "\n---\n\n".join(parts)
    with open(os.path.join(ROOT, "llms-full.txt"), "w", encoding="utf-8") as f:
        f.write(out)
    print("llms-full.txt: %d pages, %d KB" % (len(parts) - 1, len(out.encode()) // 1024))


if __name__ == "__main__":
    main()
