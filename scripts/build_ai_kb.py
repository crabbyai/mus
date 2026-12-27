#!/usr/bin/env python3
"""Build portfolio/data/ai-kb.json: the knowledge base behind the "Ask AI" assistant.

Reads every public page of the portfolio, keeps the visible text (no menus, buttons,
scripts or hidden filler), splits it into short passages that each link back to the
section they came from, and adds the structured content the pages load from JS
(forum answers, Qur'an & hadith library, giveaway settings, contact details).

Runs on every deploy (see .github/workflows/pages.yml), so the assistant always
answers from what the site says today. Needs Python 3 and Node (for the JS data).

    python3 scripts/build_ai_kb.py            # writes portfolio/data/ai-kb.json
"""
import html
import json
import os
import re
import unicodedata
import subprocess
import sys
from datetime import datetime, timezone
from html.parser import HTMLParser

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio")
OUT = os.path.join(ROOT, "data", "ai-kb.json")
BASE = "https://crabbyai.github.io/mus"

# (site key, file, public path)
PAGES = [
    ("coach", "course.html", "/course.html"),
    ("coach", "forum.html", "/forum.html"),
    ("coach", "library.html", "/library.html"),
    ("food", "food/index.html", "/"),
    ("realtor", "realtor/index.html", "/realtor/"),
    ("realtor", "tools.html", "/tools.html"),
    ("realtor", "size.html", "/size.html"),
    ("realtor", "explore.html", "/explore.html"),
    ("realtor", "sun-study.html", "/sun-study.html"),
    ("realtor", "payment-plan.html", "/payment-plan.html"),
    ("realtor", "transfer-costs.html", "/transfer-costs.html"),
    ("realtor", "marla-calculator.html", "/marla-calculator.html"),
    ("realtor", "area-prices.html", "/area-prices.html"),
    ("realtor", "somerset/index.html", "/somerset/"),
    ("umrah", "umrah/index.html", "/umrah/"),
    ("training", "training/index.html", "/training/"),
    ("realtor", "area-b-17-islamabad.html", "/area-b-17-islamabad.html"),
    ("realtor", "area-bahria-enclave-islamabad.html", "/area-bahria-enclave-islamabad.html"),
    ("realtor", "area-bahria-town-lahore.html", "/area-bahria-town-lahore.html"),
    ("realtor", "area-dha-phase-2-islamabad.html", "/area-dha-phase-2-islamabad.html"),
    ("realtor", "area-dha-phase-5-lahore.html", "/area-dha-phase-5-lahore.html"),
    ("realtor", "area-dha-phase-6-lahore.html", "/area-dha-phase-6-lahore.html"),
    ("realtor", "area-e-11-islamabad.html", "/area-e-11-islamabad.html"),
    ("realtor", "area-f-7-f-8-islamabad.html", "/area-f-7-f-8-islamabad.html"),
    ("realtor", "area-gulberg-iii-lahore.html", "/area-gulberg-iii-lahore.html"),
    ("realtor", "area-lake-city-lahore.html", "/area-lake-city-lahore.html"),
    ("realtor", "area-model-town-lahore.html", "/area-model-town-lahore.html"),
    ("actor", "actor/index.html", "/actor/"),
    ("teacher", "teacher/index.html", "/teacher/"),
    ("teacher", "teacher/ja/index.html", "/teacher/ja/"),
    ("teacher", "teacher/ja/eiken/index.html", "/teacher/ja/eiken/"),
    ("teacher", "teacher/ja/wasei/index.html", "/teacher/ja/wasei/"),
    ("teacher", "teacher/ja/hatsuon/index.html", "/teacher/ja/hatsuon/"),
    ("teacher", "teacher/ja/level/index.html", "/teacher/ja/level/"),
    ("teacher", "teacher/ja/email/index.html", "/teacher/ja/email/"),
    ("teacher", "teacher/ielts/index.html", "/teacher/ielts/"),
    ("mangoes", "mangoes/index.html", "/mangoes/"),
    ("saleem", "saleem/index.html", "/saleem/"),
    ("giveaway", "giveaway/index.html", "/giveaway/"),
    ("jobs", "jobs/index.html", "/jobs/"),
    ("jobs", "jobs/ur/index.html", "/jobs/ur/"),
    ("jobs", "jobs/safe/index.html", "/jobs/safe/"),
    ("jobs", "jobs/online-jobs-pakistan/index.html", "/jobs/online-jobs-pakistan/"),
    ("jobs", "jobs/job-application-assistant/index.html", "/jobs/job-application-assistant/"),
    ("jobs", "jobs/recruiter/index.html", "/jobs/recruiter/"),
    ("jobs", "jobs/social-media-assistant/index.html", "/jobs/social-media-assistant/"),
    ("jobs", "jobs/casting-outreach/index.html", "/jobs/casting-outreach/"),
    ("jobs", "jobs/mango-outreach/index.html", "/jobs/mango-outreach/"),
    ("jobs", "jobs/coaching-outreach/index.html", "/jobs/coaching-outreach/"),
    ("gsd", "german-shepherd/index.html", "/german-shepherd/"),
    ("gsd", "german-shepherd/calculator/index.html", "/german-shepherd/calculator/"),
    ("cv", "cv/index.html", "/cv/"),
    ("cv", "share/index.html", "/share/"),
    ("cv", "links/index.html", "/links/"),
]

SITES = {
    "coach": {"name": "Adeel Ahmed Rahman, dhikr & dua coach", "u": "/course.html"},
    "food": {"name": "MoonLikeReviews · Pakistani luxury food reviews", "u": "/"},
    "realtor": {"name": "Adeel Rahman, MBA, real estate in Islamabad & Lahore", "u": "/realtor/"},
    "actor": {"name": "Adeel Rahman, actor", "u": "/actor/"},
    "teacher": {"name": "Adeel Rahman, English teacher for Japanese students", "u": "/teacher/"},
    "mangoes": {"name": "Multani mangoes, export boxes", "u": "/mangoes/"},
    "saleem": {"name": "Dr. Saleem Rahman, economist", "u": "/saleem/"},
    "giveaway": {"name": "iPhone giveaway", "u": "/giveaway/"},
    "jobs": {"name": "Hiring: recruiters & a job-application assistant (apply to the jobs I choose, for me)", "u": "/jobs/"},
    "gsd": {"name": "German Shepherd stud wanted & puppy waitlist", "u": "/german-shepherd/"},
    "cv": {"name": "Adeel Ahmed Rahman, CV", "u": "/cv/"},
    "umrah": {"name": "Umrah Package · Makkah & Madinah · 622", "u": "/umrah/"},
    "training": {"name": "Personal training, online & in person", "u": "/training/"},
}

SKIP_TAGS = {"script", "style", "svg", "noscript", "template", "nav", "button", "select",
             "textarea", "option", "canvas", "iframe", "video", "audio", "form", "dialog", "footer"}
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param",
        "source", "track", "wbr"}
BLOCK = {"p", "li", "h1", "h2", "h3", "h4", "h5", "h6", "dt", "dd", "blockquote", "figcaption",
         "td", "th", "summary", "div", "section", "article", "details", "header", "main", "aside",
         "ul", "ol", "dl", "table", "tr", "figure", "address", "label"}
HEAD = {"h1", "h2", "h3", "h4"}
SKIP_CLASS = re.compile(r"(^|\s)(sitebar|sites|mobile-menu|mobile-bar|skip|wab|vault__body|lock__b|marquee|"
                        r"ticker|toast|cookie|modal|popup|lk|obar|ga-consent|btn[\w-]*|cta|js-want|[\w-]*fab|"
                        r"an__rcpt|mq-i|kit__dl)(\s|$|__)")
INLINE = {"em", "i", "strong", "b", "a", "span", "sup", "sub", "small", "u", "mark", "abbr", "cite", "q",
          "code", "time", "bdi", "s", "del", "ins", "font"}
SCOPE = {"section", "article", "details", "main", "aside", "body"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []          # [tag, skip, anchor, heading-or-None]
        self.buf = []
        self.blocks = []         # (anchor, heading, text, is_heading)
        self.in_head = None
        self.head_buf = []
        self.title = ""
        self.in_title = False
        self.desc = ""

    @property
    def skipping(self):
        return bool(self.stack) and self.stack[-1][1]

    @property
    def anchor(self):
        return self.stack[-1][2] if self.stack else ""

    @property
    def heading(self):
        for f in reversed(self.stack):
            if f[3]:
                return f[3]
        return ""

    def set_heading(self, h, below):
        for f in reversed(self.stack[:below]):
            if f[0] in SCOPE:
                f[3] = h
                return
        if self.stack:
            self.stack[0][3] = h

    def flush(self):
        text = re.sub(r"\s+", " ", "".join(self.buf)).strip()
        self.buf = []
        if text and len(text) > 1:
            self.blocks.append((self.anchor, self.heading, text))

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "meta" and a.get("name") == "description":
            self.desc = a.get("content") or ""
        if tag in VOID:
            if tag in ("br", "img", "hr") and not self.skipping:
                self.buf.append(" ")
                if self.in_head is not None:
                    self.head_buf.append(" ")
            return
        parent_skip = self.skipping
        skip = parent_skip or tag in SKIP_TAGS or "hidden" in a or a.get("aria-hidden") == "true" \
            or bool(SKIP_CLASS.search(a.get("class") or "")) or a.get("role") in ("dialog", "navigation") \
            or "display:none" in (a.get("style") or "").replace(" ", "")
        anchor = self.anchor
        if a.get("id") and not skip and (tag in BLOCK or tag in HEAD):
            anchor = a["id"]
        if tag in BLOCK and not parent_skip:
            self.flush()
        elif not parent_skip and (tag not in INLINE or a.get("class")):
            self.buf.append(" ")
            if self.in_head is not None:
                self.head_buf.append(" ")
        if tag in HEAD and not skip:
            self.in_head = len(self.stack)
            self.head_buf = []
        self.stack.append([tag, skip, anchor, None])

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag in VOID:
            return
        # pop to the matching tag (tolerate sloppy HTML)
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                if tag in HEAD and self.in_head == i:
                    h = re.sub(r"\s+", " ", "".join(self.head_buf)).strip()
                    if h:
                        self.set_heading(h, i)
                    self.in_head = None
                if tag in BLOCK and not (self.stack[i][1] and i > 0 and self.stack[i - 1][1]):
                    self.flush()
                elif not self.stack[i][1] and (tag not in INLINE):
                    self.buf.append(" ")
                del self.stack[i:]
                break

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.skipping:
            return
        self.buf.append(data)
        if self.in_head is not None:
            self.head_buf.append(data)


def words(s):
    return len(s.split())


def passages(site, path, blocks, page_title, full_title=""):
    """Group blocks by (anchor, heading) into ~40-140 word passages."""
    out = []
    groups = []
    for anchor, heading, text in blocks:
        key = (anchor, heading)
        if groups and groups[-1][0] == key:
            groups[-1][1].append(text)
        else:
            groups.append((key, [text]))
    for (anchor, heading), texts in groups:
        # drop the heading itself from the body
        texts = [t for t in texts if t != heading]
        if not texts:
            continue
        chunk = []
        n = 0
        for t in texts:
            if n and n + words(t) > 140:
                out.append((anchor, heading, " ".join(chunk)))
                chunk, n = [], 0
            chunk.append(t)
            n += words(t)
        if chunk:
            out.append((anchor, heading, " ".join(chunk)))
    docs = []
    for anchor, heading, text in out:
        # page-header noise: the page title repeated next to a "Home" link
        rest = text.replace(full_title, "").replace(page_title, "")
        if words(rest) < 6:
            continue
        title = heading or page_title
        url = path + ("#" + anchor if anchor else "")
        d = {"s": site, "u": url, "t": clean_title(title), "x": text}
        if heading:
            d["h"] = 1      # title is a visible heading: the assistant can link straight to it
        docs.append(d)
    # a tiny passage (a label or kicker) joins the passage after it in the same section
    lead = []
    for d in docs:
        if lead and lead[-1]["u"] == d["u"] and words(lead[-1]["x"]) < 25 and \
                (not lead[-1].get("h") or lead[-1]["t"] == d["t"]):
            prev = lead.pop()
            d = dict(d, x=prev["x"] + " " + d["x"])
        lead.append(d)
    docs = lead
    # merge tiny neighbours with the same url
    merged = []
    for d in docs:
        if merged and merged[-1]["u"] == d["u"] and words(merged[-1]["x"]) < 40 and words(d["x"]) < 100:
            if merged[-1]["t"] != d["t"]:
                merged[-1]["x"] += " " + d["t"] + ": " + d["x"]
            else:
                merged[-1]["x"] += " " + d["x"]
        else:
            merged.append(d)
    return merged


def clean_title(t):
    t = html.unescape(t)
    t = re.sub(r"\s+", " ", t).strip()
    return t[:90]


def node_eval(js, expr):
    """Run a JS file in a sandbox with a fake window and return expr as JSON."""
    prog = (
        "const vm=require('vm');const fs=require('fs');"
        "const src=fs.readFileSync(0,'utf8');"
        "const ctx={window:{},console};ctx.window.window=ctx.window;vm.createContext(ctx);"
        "vm.runInContext(src,ctx);"
        "process.stdout.write(JSON.stringify(vm.runInContext(" + json.dumps(expr) + ",ctx)));"
    )
    r = subprocess.run(["node", "-e", prog], input=js, capture_output=True, text=True, check=True)
    return json.loads(r.stdout)


def js_array(src, name):
    i = src.index("var " + name + " = [")
    j = src.index("[", i)
    depth, k, q = 0, j, None
    while k < len(src):
        c = src[k]
        if q:
            if c == "\\":
                k += 2
                continue
            if c == q:
                q = None
        elif c in "\"'`":
            q = c
        elif c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                return src[j:k + 1]
        k += 1
    raise ValueError(name)


def faq_jsonld(src):
    out = []
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>', src, re.S):
        try:
            data = json.loads(m.group(1))
        except ValueError:
            continue
        items = data if isinstance(data, list) else [data]
        for it in items:
            for g in it.get("@graph", [it]) if isinstance(it, dict) else []:
                if isinstance(g, dict) and g.get("@type") == "FAQPage":
                    for q in g.get("mainEntity", []):
                        a = q.get("acceptedAnswer", {}).get("text", "")
                        out.append((q.get("name", ""), re.sub(r"<[^>]+>", "", a)))
    return out


def main():
    docs = []
    titles = {}
    for site, f, path in PAGES:
        fp = os.path.join(ROOT, f)
        src = open(fp, encoding="utf-8").read()
        p = Page()
        p.feed(src)
        p.flush()
        page_title = clean_title(p.title.split("|")[0].split(" — ")[0]) or site
        titles[path] = clean_title(p.title)
        if p.desc:
            short = clean_title(p.title).split(" | ")[0]
            if len(short) > 48:
                short = short.split(" — ")[0]
            docs.append({"s": site, "u": path, "t": short, "x": html.unescape(p.desc), "m": 1})   # the page's own summary
        docs += passages(site, path, p.blocks, page_title, clean_title(p.title))
        for q, a in faq_jsonld(src):
            docs.append({"s": site, "u": path + "#faq", "t": q, "x": a, "h": 1})

    # Forum answers (loaded from JS on forum.html)
    forum = open(os.path.join(ROOT, "forum.html"), encoding="utf-8").read()
    cats = dict((c[0], c[1]) for c in node_eval("", js_array(forum, "CATS")))
    threads = node_eval("", js_array(forum, "THREADS"))
    for th in threads:
        docs.append({"s": "coach", "u": "/forum.html#answered", "t": th["q"],
                     "x": " ".join(th.get("a", [])), "k": cats.get(th.get("c"), "")})

    # Qur'an & hadith library (English only: keeps the file small)
    lib_src = open(os.path.join(ROOT, "coach", "library.js"), encoding="utf-8").read()
    lib = node_eval(lib_src, "({L:window.LIBRARY,T:window.LIBRARY_THEMES})")
    themes = dict(lib["T"])
    for e in lib["L"]:
        kind = "Qur'an" if e.get("k") == "q" else ("Hadith" + (" · " + e["s"] if e.get("s") else ""))
        docs.append({"s": "coach", "u": "/library.html#" + e.get("t", ""), "t": kind + " " + e.get("r", ""),
                     "x": e.get("e", ""), "k": themes.get(e.get("t"), "")})

    # Settings: contact + giveaway
    cfg = node_eval(open(os.path.join(ROOT, "coach", "config.js"), encoding="utf-8").read(), "window.COACH")
    wa = cfg.get("whatsapp", "")
    pretty = "+%s (%s) %s %s" % (wa[0], wa[1:4], wa[4:7], wa[7:]) if len(wa) == 11 else wa
    contact = {"whatsapp": wa, "email": cfg.get("email", ""), "tiktok": cfg.get("tiktok", "")}
    docs.append({"s": "*", "u": "/#contact", "t": "How to contact Adeel",
                 "x": "The fastest way to reach Adeel is WhatsApp at %s (wa.me/%s). You can also email %s. "
                      "Messages about coaching, property, acting, English lessons, mangoes and the giveaway all go to the same number."
                      % (pretty, wa, cfg.get("email", ""))})
    g = cfg.get("giveaway") or {}
    if g.get("prize"):
        live = bool(g.get("drawDate") and g.get("formAction"))
        x = "Prize: %s. %s %s" % (g["prize"], g.get("eligibility", ""), g.get("delivery", ""))
        x += (" Entries are open; the random draw is on %s at 8 pm Eastern." % g["drawDate"]) if live else \
            " Entries are not open yet: the entry form and draw date will be announced on the giveaway page."
        x += " No purchase is necessary. Winners must answer a skill-testing question."
        docs.append({"s": "giveaway", "u": "/giveaway/", "t": "iPhone giveaway: prize, who can enter, draw", "x": x})

    # Actor: one passage per watch page
    wdir = os.path.join(ROOT, "actor", "watch")
    for f in sorted(os.listdir(wdir)):
        if not f.endswith(".html"):
            continue
        s = open(os.path.join(wdir, f), encoding="utf-8").read()
        t = re.search(r"<title>(.*?)</title>", s, re.S)
        d = re.search(r'<meta name="description" content="([^"]*)"', s)
        if t and d:
            docs.append({"s": "actor", "u": "/actor/watch/" + f, "t": clean_title(t.group(1).split("|")[0]),
                         "x": html.unescape(d.group(1))})

    # Umrah: the rites, the road and the places (rendered by umrah.js)
    us = open(os.path.join(ROOT, "umrah", "umrah.js"), encoding="utf-8").read()
    strip = lambda t: re.sub(r"<[^>]+>", "", t or "")
    for st in node_eval("", js_array(us, "STEPS")):
        x = strip(st["p"]) + " " + " ".join(strip(l) for l in st.get("li", []))
        if st.get("en"):
            x += " Dua: " + st.get("tr", "") + " (" + st["en"] + ")"
        docs.append({"s": "umrah", "u": "/umrah/#steps", "t": "Umrah step: " + st["t"], "x": x, "k": "Umrah step by step"})
    for st in node_eval("", js_array(us, "STOPS")):
        x = st["text"] + (" " + st["tr"] if st.get("tr") else "")
        docs.append({"s": "umrah", "u": "/umrah/#road", "t": st["name"] + (": the Hijra, 622" if st["m"] == "hijra" else ": on the package route to Madinah today"), "x": x, "k": "The road"})
    for k, pk in node_eval("", "(" + re.search(r"var PKG = (\{.*?\n  \});", us, re.S).group(1) + ")").items():
        docs.append({"s": "umrah", "u": "/umrah/#packages", "t": "Umrah package: " + pk["name"],
                     "x": pk["name"] + ": " + str(pk["mk"]) + " nights in Makkah and " + str(pk["md"]) + " in Madinah to start with, adjustable in the package builder. Quoted personally on WhatsApp; visa, flights and hotels are booked through Nusuk or a licensed Umrah provider.", "k": "Packages"})
    for pl in node_eval("", js_array(us, "PLACES")):
        docs.append({"s": "umrah", "u": "/umrah/#places", "t": pl["n"], "x": pl["t"] + " (" + pl["s"] + ")", "k": "Places"})

    # MoonLikeReviews: one passage per restaurant (the cards are rendered from data/food-*.json)
    cui = {"desi": "desi & karahi", "bbq": "BBQ & tikka", "nashta": "nashta & nihari", "biryani": "biryani", "fine": "fine dining",
           "steak": "steakhouse", "italian": "Italian & pizza", "chinese": "Chinese", "japanese": "Japanese & sushi", "asian": "Thai & pan-Asian",
           "arabic": "Arabic, Afghan & Uzbek", "seafood": "seafood", "buffet": "buffet", "burger": "burgers & fried chicken", "cafe": "café & brunch", "dessert": "desserts & bakery"}
    vibe = {"rooftop": "rooftop", "view": "great view", "fine": "fine dining", "hotel": "five-star hotel", "legend": "a legend",
            "family": "family-friendly", "date": "date night", "late": "open late", "new": "a newer spot"}
    for c, city in (("isb", "Islamabad"), ("lhr", "Lahore"), ("khi", "Karachi")):
        fd = json.load(open(os.path.join(ROOT, "data", "food-%s.json" % c), encoding="utf-8"))
        for it in fd["items"]:
            sl = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", it["n"]).encode("ascii", "ignore").decode().lower().replace("&", " and ")).strip("-")
            x = ("%s (%s, %s) is No. %d in the MoonLikeReviews Top 100 for %s: %s. Moon Score %.1f out of 10 "
                 "(taste %.1f, vibe %.1f, service %.1f, glow %.1f). \u201c%s\u201d %s Must order: %s. Good for: %s. "
                 "Tap the restaurant for its live Google rating, reviews and directions."
                 % (it["n"], it["a"], city, it["r"], city, cui.get(it["k"], it["k"]), it["ms"], it["s"][0], it["s"][1], it["s"][2], it["s"][3],
                    it["h"], it["en"], ", ".join(it["m"]), ", ".join(vibe.get(v, v) for v in it["v"])))
            docs.append({"s": "food", "u": "/#%s-%s" % (c, sl), "t": "%s, %s · %.1f/10" % (it["n"], city, it["ms"]), "x": x,
                         "k": "Top 100 in " + city})

    # Personal training: every exercise in the library (from ex-data.js)
    ts = open(os.path.join(ROOT, "training", "ex-data.js"), encoding="utf-8").read()
    names = node_eval(ts, "window.PT_MUSCLES")
    for e in node_eval(ts, "window.PT_EX.map(function(e){return {id:e.id,name:e.name,m:e.m,cues:e.cues,avoid:e.avoid,easier:e.easier,harder:e.harder,lvl:e.lvl}})"):
        mus = ", ".join(names.get(k, k) for k in e["m"]["p"])
        x = e["name"] + " works the " + mus + ". How to do it: " + ". ".join(e["cues"]) + ". Avoid: " + ", ".join(e.get("avoid") or []).lower() + ". Easier: " + e["easier"] + ". Harder: " + e["harder"] + "."
        docs.append({"s": "training", "u": "/training/#ex-" + e["id"], "t": "Exercise: " + e["name"], "x": x, "k": "Exercise library"})

    # tidy + dedupe
    seen = set()
    final = []
    for d in docs:
        d["x"] = re.sub(r"\s+", " ", html.unescape(d["x"])).strip()
        d["t"] = clean_title(d["t"])
        if not d["x"]:
            continue
        key = d["x"][:160].lower()
        if key in seen:
            continue
        seen.add(key)
        if not d.get("k"):
            d.pop("k", None)
        final.append(d)

    kb = {
        "v": 1,
        "built": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%MZ"),
        "base": BASE,
        "sites": SITES,
        "contact": contact,
        "docs": final,
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as fh:
        json.dump(kb, fh, ensure_ascii=False, separators=(",", ":"))
    by = {}
    for d in final:
        by[d["s"]] = by.get(d["s"], 0) + 1
    print("ai-kb.json: %d passages, %d KB  %s" % (len(final), os.path.getsize(OUT) // 1024, by), file=sys.stderr)


if __name__ == "__main__":
    main()
