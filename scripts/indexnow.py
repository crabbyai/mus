#!/usr/bin/env python3
"""Tell IndexNow search engines (Bing, Yandex, Seznam, Naver; Bing also feeds
ChatGPT search, Copilot and DuckDuckGo) which pages changed in a deploy.

  python3 scripts/indexnow.py <before-sha> <after-sha>   # pages changed between two commits
  python3 scripts/indexnow.py --all                      # every page in the sitemaps

The key is the <32 hex>.txt file at the site root (portfolio/); it proves the
site is ours. Only pages listed in a sitemap are ever sent.
"""
import glob, json, os, re, subprocess, sys, urllib.request

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "portfolio")
HOST = "crabbyai.github.io"
BASE = "https://%s/mus/" % HOST


def key():
    for f in glob.glob(os.path.join(ROOT, "*.txt")):
        name = os.path.basename(f)[:-4]
        if re.fullmatch(r"[0-9a-f]{32}", name) and open(f).read().strip() == name:
            return name
    sys.exit("no IndexNow key file in portfolio/")


def sitemap_urls():
    urls = []
    for sm in ("sitemap.xml", "actor/sitemap.xml"):
        p = os.path.join(ROOT, sm)
        if os.path.exists(p):
            urls += re.findall(r"<loc>([^<]+)</loc>", open(p, encoding="utf-8").read())
    return list(dict.fromkeys(urls))


def changed_urls(before, after, k):
    try:
        out = subprocess.run(["git", "diff", "--name-only", before, after], capture_output=True, text=True, check=True).stdout.split()
    except Exception as e:
        print("::notice::no diff (%s); sending every page" % e)
        return None
    if ("portfolio/%s.txt" % k) in out:
        return None   # first run with this key: send everything once
    urls = set()
    for f in out:
        if not f.startswith("portfolio/") or not f.endswith(".html"):
            continue
        rel = f[len("portfolio/"):]
        urls.add(BASE + (rel[:-len("index.html")] if rel.endswith("index.html") else rel))
    return urls


def main():
    k = key()
    known = sitemap_urls()
    if sys.argv[1:2] == ["--all"] or len(sys.argv) < 3 or re.fullmatch(r"0+", sys.argv[1] or "0"):
        urls = known
    else:
        ch = changed_urls(sys.argv[1], sys.argv[2], k)
        urls = known if ch is None else [u for u in known if u in ch]
    if not urls:
        print("No sitemap pages changed; nothing to send.")
        return
    body = json.dumps({"host": HOST, "key": k, "keyLocation": BASE + k + ".txt", "urlList": urls[:10000]}).encode()
    req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            print("IndexNow: HTTP %s for %d page(s)" % (r.status, len(urls)))
    except urllib.error.HTTPError as e:
        print("::warning::IndexNow answered HTTP %s: %s" % (e.code, e.read()[:200]))
    except Exception as e:
        print("::warning::IndexNow not reached: %s" % e)
    for u in urls[:50]:
        print("  ", u)


if __name__ == "__main__":
    main()
