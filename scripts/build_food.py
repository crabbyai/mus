#!/usr/bin/env python3
"""Fill the static parts of the MoonLikeReviews page (portfolio/food/index.html) from
portfolio/data/food-{isb,lhr,khi}.json:

  * <!--FOOD-LD-->…<!--/FOOD-LD-->        JSON-LD: WebSite, Organization, WebPage, one
                                           ItemList of Restaurant per city, FAQPage
  * <!--FOOD-INDEX-->…<!--/FOOD-INDEX-->  a crawlable A–Z index of all 300 restaurants
  * <b data-top="isb">…</b>                 each city's No. 1, shown on the city cards

The page itself renders cards from the JSON with food/food.js; this keeps the names,
areas and cuisines in the HTML for search engines, AI crawlers and no-JS readers.
Moon Scores are our own opinion, so no reviewRating or aggregateRating is emitted.

Run after editing the data (the deploy workflow also runs it, before build_home.py):
    python3 scripts/build_food.py
"""
import html
import json
import os
import re
import sys
import unicodedata

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio")
PAGE = os.path.join(ROOT, "food", "index.html")
SITE = "https://crabbyai.github.io/mus/"
CITIES = [("isb", "Islamabad", "Islamabad Capital Territory"), ("lhr", "Lahore", "Punjab"), ("khi", "Karachi", "Sindh")]
CUI = {
    "desi": "Pakistani", "bbq": "Barbecue", "nashta": "Pakistani breakfast", "biryani": "Biryani", "fine": "Fine dining",
    "steak": "Steakhouse", "italian": "Italian", "chinese": "Chinese", "japanese": "Japanese", "asian": "Thai and Pan-Asian",
    "arabic": "Middle Eastern", "seafood": "Seafood", "buffet": "Buffet", "burger": "Burgers", "cafe": "Café", "dessert": "Desserts and bakery",
}


def slug(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn").lower().replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def faq_from_page(src):
    out = []
    for q, a in re.findall(r"<details><summary>(.*?)</summary><p>(.*?)</p></details>", src, re.S):
        clean = lambda t: html.unescape(re.sub(r"<[^>]+>", "", t)).strip()
        out.append({"@type": "Question", "name": clean(q), "acceptedAnswer": {"@type": "Answer", "text": clean(a)}})
    return out


def main():
    src = open(PAGE, encoding="utf-8").read()
    data = {}
    for c, name, region in CITIES:
        with open(os.path.join(ROOT, "data", "food-%s.json" % c), encoding="utf-8") as f:
            data[c] = json.load(f)
        if len(data[c]["items"]) != 100:
            sys.exit("build_food: %s has %d restaurants, expected 100" % (c, len(data[c]["items"])))

    graph = [
        {"@type": "WebSite", "@id": SITE + "#website", "url": SITE, "name": "MoonLikeReviews", "alternateName": "Adeel Ahmed Rahman", "inLanguage": ["en-PK", "ur-PK"]},
        {"@type": "Organization", "@id": SITE + "#moonlikereviews", "name": "MoonLikeReviews", "url": SITE,
         "sameAs": ["https://www.tiktok.com/@moonlikereviews", "https://www.youtube.com/@MoonLikeReviews", "https://www.instagram.com/moonlikereviews/"]},
        {"@type": "WebPage", "@id": SITE + "#page", "url": SITE, "name": "MoonLikeReviews · Pakistani Luxury Food Reviews",
         "description": "The 100 most-loved restaurants in each of Islamabad, Lahore and Karachi, with reviews in English and Urdu and a Moon Score from 0 (bilkul bakwas) to 10.",
         "isPartOf": {"@id": SITE + "#website"}, "publisher": {"@id": SITE + "#moonlikereviews"}, "inLanguage": ["en-PK", "ur-PK"],
         "mainEntity": [{"@id": SITE + "#top-" + c} for c, _, _ in CITIES]},
    ]
    for c, name, region in CITIES:
        items = []
        for it in data[c]["items"]:
            items.append({"@type": "ListItem", "position": it["r"], "item": {
                "@type": "Restaurant", "name": it["n"], "servesCuisine": CUI.get(it["k"], "Pakistani"),
                "address": {"@type": "PostalAddress", "streetAddress": it["a"], "addressLocality": name, "addressRegion": region, "addressCountry": "PK"},
                "url": SITE + "#" + c + "-" + slug(it["n"])}})
        graph.append({"@type": "ItemList", "@id": SITE + "#top-" + c, "name": "Top 100 restaurants in %s · MoonLikeReviews" % name,
                      "itemListOrder": "https://schema.org/ItemListOrderDescending", "numberOfItems": len(items), "itemListElement": items})
    faq = faq_from_page(src)
    if faq:
        graph.append({"@type": "FAQPage", "@id": SITE + "#faq", "mainEntity": faq})
    ld = '<script type="application/ld+json">' + json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"

    cols = []
    for c, name, _ in CITIES:
        lis = "".join('<li><a href="#%s-%s">%s</a> · %s</li>' % (c, slug(it["n"]), html.escape(it["n"]), html.escape(it["a"])) for it in data[c]["items"])
        cols.append('<div><h3>%s · Top 100</h3><ol>%s</ol></div>' % (name, lis))
    idx = '<details class="idx"><summary>The full list: all 300 restaurants, by city and rank</summary><div class="idx__cols">%s</div></details>' % "".join(cols)

    out, n1 = re.subn(r"<!--FOOD-LD-->.*?<!--/FOOD-LD-->", lambda m: "<!--FOOD-LD-->" + ld + "<!--/FOOD-LD-->", src, count=1, flags=re.S)
    out, n2 = re.subn(r"<!--FOOD-INDEX-->.*?<!--/FOOD-INDEX-->", lambda m: "<!--FOOD-INDEX-->" + idx + "<!--/FOOD-INDEX-->", out, count=1, flags=re.S)
    n3 = 0
    for c, _, _ in CITIES:
        out, k = re.subn(r'(<b data-top="%s">).*?(</b>)' % c, lambda m: m.group(1) + html.escape(data[c]["items"][0]["n"]) + m.group(2), out, count=1)
        n3 += k
    if (n1, n2, n3) != (1, 1, 3):
        sys.exit("build_food: markers missing in food/index.html (%d, %d, %d)" % (n1, n2, n3))
    if out != src:
        with open(PAGE, "w", encoding="utf-8") as f:
            f.write(out)
    print("build_food: food/index.html filled (%d KB)" % (len(out.encode()) // 1024))


if __name__ == "__main__":
    main()
