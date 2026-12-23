#!/usr/bin/env python3
"""Make the site's home page (portfolio/index.html) a copy of the realtor page.

The coaching page is hidden for now, so / shows the real estate page. The realtor page
lives at /realtor/ and uses <base href="../"> so its relative URLs resolve from the site
root; at the root that <base> (and the small script that keeps #anchors on the page
under it) is not needed, so it is taken out. Everything else is byte-for-byte the same,
including the canonical link, which keeps pointing at /realtor/ so search engines see
one page, not two.

Run after editing realtor/index.html (the deploy workflow also runs it):
    python3 scripts/build_home.py
To bring the coaching page back, restore portfolio/index.html from git history and drop
this step from .github/workflows/pages.yml.
"""
import os
import re
import sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio")
SRC = os.path.join(ROOT, "realtor", "index.html")
OUT = os.path.join(ROOT, "index.html")

src = open(SRC, encoding="utf-8").read()
block = re.compile(r"<!-- This page lives at /realtor/.*?</script>\n", re.S)
out, n = block.subn(
    "<!-- Generated from realtor/index.html by scripts/build_home.py: edit that file, not this one. -->\n",
    src, count=1)
if n != 1 or "<base " in out:
    sys.exit("build_home: could not find the <base> block in realtor/index.html")
with open(OUT, "w", encoding="utf-8") as f:
    f.write(out)
print("wrote index.html from realtor/index.html (%d KB)" % (len(out.encode()) // 1024))
