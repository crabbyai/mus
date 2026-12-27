#!/usr/bin/env python3
"""Make the site's home page (portfolio/index.html) a copy of the food reviews page.

/ shows MoonLikeReviews, the Pakistani luxury food reviews page. That page lives at
/food/ and uses <base href="../"> so its relative URLs resolve from the site root; at the
root that <base> (and the small script that keeps #anchors on the page under it) is not
needed, so it is taken out. Everything else is byte-for-byte the same. The food page's
canonical link points at the root (/), so search engines see one page, not two.
The realtor page still lives at /realtor/.

Run after editing food/index.html (the deploy workflow also runs it, after
build_food.py):
    python3 scripts/build_home.py
"""
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio")
SRC = os.path.join(ROOT, "food", "index.html")
OUT = os.path.join(ROOT, "index.html")

src = open(SRC, encoding="utf-8").read()
block = re.compile(r"<!-- This page lives at /food/.*?</script>\n", re.S)
out, n = block.subn(
    "<!-- Generated from food/index.html by scripts/build_home.py: edit that file, not this one. -->\n",
    src, count=1)
if n != 1 or "<base " in out:
    sys.exit("build_home: could not find the <base> block in food/index.html")
with open(OUT, "w", encoding="utf-8") as f:
    f.write(out)
print("wrote index.html from food/index.html (%d KB)" % (len(out.encode()) // 1024))
