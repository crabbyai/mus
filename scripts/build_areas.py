#!/usr/bin/env python3
"""Build one price-guide page per area, plus a hub page, from js/market.js.

The market section, the budget matcher and the Deal Desk on the realtor page
all read the AREAS list in portfolio/js/market.js. These pages are generated
from that same list, so a change there flows through on the next deploy
(.github/workflows/pages.yml runs this script).

Output (in portfolio/):
  area-prices.html                       the hub: every area in one table
  area-<name>-<city>.html                one page per area

The page shell (site bar, nav, menu, footer, contact bar, scripts) is copied
from marla-calculator.html so the pages match the other realtor tool pages.
"""
import html
import json
from urllib.parse import quote
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent / "portfolio"
BASE = "https://crabbyai.github.io/mus/"
WA = "https://wa.me/16134083945"
SIZE_MARLA = {"5m": 5, "10m": 10, "1k": 20}
SIZE_LABEL = {"5m": "5 marla", "10m": "10 marla", "1k": "1 kanal"}

E = html.escape


# ---------------------------------------------------------------- data
def load_areas():
    src = (ROOT / "js/market.js").read_text(encoding="utf-8")
    years = [int(y) for y in re.search(r"var YEARS = \[([^\]]+)\]", src).group(1).split(",")]
    block = src[src.index("var AREAS = ["): src.index("];", src.index("var AREAS = ["))]
    areas = []
    for m in re.finditer(
        r'\{\s*id: "([^"]+)", name: "([^"]+)", city: "([^"]+)",\s*series: \[([^\]]+)\],\s*'
        r'bands: \{([^}]*)\}, yield: ([\d.]+), days: (\d+),\s*note: "((?:[^"\\]|\\.)*)"', block):
        bands = {}
        for k, v in re.findall(r'"(\w+)": "([^"]+)"', m.group(5)):
            lo, _, hi = v.partition("–")
            bands[k] = (float(lo) * 1e7, float(hi or lo) * 1e7)
        series = [float(x) for x in m.group(4).split(",")]
        name, city = m.group(2), m.group(3)
        areas.append({
            "id": m.group(1), "name": name, "city": city, "series": series, "bands": bands,
            "yield": float(m.group(6)), "days": int(m.group(7)),
            "note": m.group(8).replace('\\"', '"'),
            "slug": "area-" + re.sub(r"[^a-z0-9]+", "-", (name + " " + city).lower()).strip("-") + ".html",
        })
    if len(areas) < 5:
        raise SystemExit("build_areas: could not read AREAS from js/market.js")
    return years, areas


# ---------------------------------------------------------------- formatting
def pkr(n, unit=True):
    if n >= 1e7:
        v = f"{n / 1e7:.2f}".rstrip("0").rstrip(".")
        s = f"{v} Crore"
    elif n >= 1e5:
        v = f"{n / 1e5:.1f}".rstrip("0").rstrip(".")
        s = f"{v} Lakh"
    else:
        s = f"{round(n):,}"
    return ("PKR " + s) if unit else s


def rng(lo, hi):
    a, b = pkr(lo, False), pkr(hi, False)
    if a.split(" ")[-1] == b.split(" ")[-1]:
        return "PKR " + a.split(" ")[0] + "–" + b
    return "PKR " + a + " – " + b


def pct(x, sign=True):
    s = f"{x * 100:.1f}".rstrip("0").rstrip(".")
    return ("+" if sign and x > 0 else "") + s + "%"


def stats(a):
    s = a["series"]
    return {
        "pm": s[-1] * 1e6,
        "yoy": s[-1] / s[-2] - 1,
        "five": s[-1] / s[0] - 1,
        "cagr": (s[-1] / s[0]) ** (1 / (len(s) - 1)) - 1,
    }


def rent_range(a, lo, hi):
    mid = (lo + hi) / 2
    r = a["yield"] / 100 * mid / 12
    return round(r * 0.85 / 5000) * 5000, round(r * 1.15 / 5000) * 5000


# ---------------------------------------------------------------- shell
def shell():
    t = (ROOT / "marla-calculator.html").read_text(encoding="utf-8")
    csp = re.search(r'<meta http-equiv="Content-Security-Policy"[^>]*>', t).group(0)
    body = t[t.index("<body"): t.index('<main id="toolmain">')]
    tail = t[t.index("</main>"):]
    tail = re.sub(r'<script src="js/marla\.js\?v=\d+" defer></script>\n?', "", tail)
    # Area pages are English-only: without a dictionary the Urdu switch would
    # flip the page right-to-left and leave every sentence in English.
    tail = re.sub(r'<script src="js/urdu\.js\?v=\d+" defer></script>\n?', "", tail)
    css = re.findall(r'<link rel="stylesheet" href="css/(?:style|sites)\.css\?v=\d+"\s*/?>', t)
    return csp, body, tail, "\n".join(css)


STYLE = """<style>
.ap{padding:calc(var(--nav-h,78px) + 1.4rem) 6vw clamp(3rem,6vw,5rem)}
.ap__crumb{max-width:70rem;margin:0 auto 1.2rem;font-size:.76rem;color:var(--muted)}
.ap__crumb a{color:var(--gold)}.ap__crumb a:hover{text-decoration:underline}
.ap__head{max-width:70rem;margin:0 auto 1.6rem}
.ap h1{font-family:var(--serif);font-weight:500;line-height:1.12;font-size:clamp(2rem,4.6vw,3.4rem);margin-bottom:1rem}
.ap h1 em{color:var(--gold-bright)}
.ap__lead{color:#c9cedb;font-size:1.02rem;line-height:1.75;max-width:48rem}
.ap__lead q{quotes:none;font-style:italic}
.ap__by{display:block;margin-top:.5rem;font-size:.78rem;color:var(--muted)}
.ap__kpis{max-width:70rem;margin:0 auto;display:grid;grid-template-columns:repeat(5,1fr);gap:.7rem}
.ap__kpis div{background:rgba(20,28,52,.55);border:1px solid rgba(243,238,227,.1);border-radius:16px;padding:.9rem 1rem}
.ap__kpis span{display:block;font-size:.64rem;letter-spacing:.16em;text-transform:uppercase;color:var(--muted);margin-bottom:.35rem}
.ap__kpis b{font-family:var(--serif);font-weight:500;font-size:1.35rem;color:var(--cream)}
.ap__kpis b.up{color:#6ee7b7}.ap__kpis small{display:block;color:var(--muted);font-size:.72rem;margin-top:.15rem}
.ap__sec{max-width:70rem;margin:2.4rem auto 0}
.ap__sec h2{font-family:var(--serif);font-weight:500;font-size:clamp(1.5rem,3vw,2rem);margin-bottom:.8rem}
.ap__sec>p{color:#c9cedb;line-height:1.7;max-width:52rem}
.ap__tw{overflow-x:auto;border-radius:16px;border:1px solid rgba(243,238,227,.1)}
.ap table{width:100%;border-collapse:collapse;font-size:.92rem;min-width:540px}
.ap th,.ap td{padding:.75rem .95rem;text-align:left;border-bottom:1px solid rgba(243,238,227,.08);white-space:nowrap}
.ap th{font-size:.66rem;letter-spacing:.14em;text-transform:uppercase;color:var(--muted);font-weight:600;background:rgba(10,15,30,.6)}
.ap td:first-child{font-family:var(--serif);color:var(--gold-bright);font-size:1.02rem}
.ap td a{color:var(--gold-bright)}.ap td a:hover{text-decoration:underline}
.ap tr:last-child td{border-bottom:0}
.ap tr.is-here td{background:rgba(201,164,92,.08)}
.ap .up{color:#6ee7b7}
.ap__chart{background:rgba(20,28,52,.45);border:1px solid rgba(243,238,227,.1);border-radius:16px;padding:1rem 1rem .6rem}
.ap__chart svg{width:100%;height:auto;display:block}
.ap__chart .ln{fill:none;stroke:var(--gold-bright);stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
.ap__chart .ar{fill:url(#apg)}
.ap__chart .gd{stroke:rgba(243,238,227,.08)}
.ap__chart{max-width:52rem}.ap__chart text{fill:var(--muted);font:500 11px var(--sans)}
.ap__chart text.v{fill:var(--cream);font-weight:600}
.ap__chart circle{fill:var(--ink);stroke:var(--gold-bright);stroke-width:2}
.ap__cta{max-width:70rem;margin:2.4rem auto 0;padding:1.5rem;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:1.2rem;align-items:center;border-radius:18px;background:linear-gradient(120deg,rgba(201,164,92,.14),rgba(20,28,52,.6));border:1px solid rgba(201,164,92,.35)}
.ap__cta h2{font-family:var(--serif);font-weight:500;font-size:1.5rem;margin-bottom:.3rem}
.ap__cta p{color:#c9cedb;font-size:.92rem}
.ap__btns{display:flex;flex-wrap:wrap;gap:.6rem}
.ap__faq details{border:1px solid rgba(243,238,227,.1);border-radius:14px;padding:.85rem 1.05rem;margin:.5rem 0;background:rgba(20,28,52,.4)}
.ap__faq summary{cursor:pointer;color:var(--cream);font-weight:600}
.ap__faq p{color:#c9cedb;margin-top:.55rem;font-size:.93rem;line-height:1.7}
.ap__disc{max-width:70rem;margin:2rem auto 0;font-size:.75rem;color:var(--muted);line-height:1.7}
.ap__spark{width:90px;height:26px;vertical-align:middle}
.ap__spark path{fill:none;stroke:var(--gold-bright);stroke-width:2}
.ap__city{display:flex;flex-wrap:wrap;gap:.5rem;margin:.2rem 0 1rem}
@media(max-width:560px){.ap .hs{display:none}.ap table.fit{min-width:0}.ap table.fit th,.ap table.fit td{padding:.65rem .6rem}}
@media(max-width:900px){.ap__kpis{grid-template-columns:repeat(2,1fr)}.ap__kpis div:first-child{grid-column:1/-1}.ap__cta{grid-template-columns:1fr}}
</style>"""


def head(title, desc, url, schema, csp, css, og_title=None):
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
{csp}
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}" />
<meta name="theme-color" content="#0a0f1e" />
<link rel="canonical" href="{url}" />
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg" />
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png" />
<link rel="manifest" href="site.webmanifest" />
<meta property="og:type" content="article" />
<meta property="og:site_name" content="Adeel Rahman Estates" />
<meta property="og:title" content="{E(og_title or title)}" />
<meta property="og:description" content="{E(desc)}" />
<meta property="og:url" content="{url}" />
<meta property="og:image" content="{BASE}assets/share/realtor.jpg" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:image" content="{BASE}assets/share/realtor.jpg" />
{css}
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False)}</script>
{STYLE}
</head>
"""


def chart(years, series):
    W, H, L, R, T, B = 640, 230, 46, 18, 26, 30
    lo, hi = min(series) * 0.9, max(series) * 1.06
    X = lambda i: L + i / (len(series) - 1) * (W - L - R)
    Y = lambda v: T + (hi - v) / (hi - lo) * (H - T - B)
    pts = [(X(i), Y(v)) for i, v in enumerate(series)]
    line = " ".join(("M" if i == 0 else "L") + f"{x:.1f} {y:.1f}" for i, (x, y) in enumerate(pts))
    area = line + f" L{pts[-1][0]:.1f} {H - B} L{pts[0][0]:.1f} {H - B} Z"
    grid = "".join(f'<line class="gd" x1="{L}" x2="{W - R}" y1="{Y(v):.1f}" y2="{Y(v):.1f}"/>'
                   for v in (lo + (hi - lo) * k / 3 for k in range(4)))
    labels = "".join(f'<text x="{x:.1f}" y="{H - 8}" text-anchor="middle">{y}</text>' for (x, _), y in zip(pts, years))
    vals = "".join(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="4"/><text class="v" x="{x:.1f}" y="{y - 10:.1f}" text-anchor="middle">{v * 10:.1f}</text>'
                   for (x, y), v in zip(pts, series))
    return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="Price per marla in lakh rupees, {years[0]} to {years[-1]}">'
            f'<defs><linearGradient id="apg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8c87e" stop-opacity=".28"/>'
            f'<stop offset="1" stop-color="#e8c87e" stop-opacity="0"/></linearGradient></defs>{grid}'
            f'<path class="ar" d="{area}"/><path class="ln" d="{line}"/>{vals}{labels}'
            f'<text x="{L - 8}" y="{T - 10}" text-anchor="start">Lakh / marla</text></svg>')


def spark(series):
    W, H = 90, 26
    lo, hi = min(series), max(series)
    pts = [(i / (len(series) - 1) * (W - 4) + 2, H - 3 - (v - lo) / ((hi - lo) or 1) * (H - 6)) for i, v in enumerate(series)]
    d = " ".join(("M" if i == 0 else "L") + f"{x:.1f} {y:.1f}" for i, (x, y) in enumerate(pts))
    return f'<svg class="ap__spark" viewBox="0 0 {W} {H}" aria-hidden="true"><path d="{d}"/></svg>'


# ---------------------------------------------------------------- pages
def area_page(a, years, areas, shell_parts):
    csp, body, tail, css = shell_parts
    st = stats(a)
    where = f"{a['name']}, {a['city']}"
    url = BASE + a["slug"]
    y0, y1 = years[0], years[-1]
    sizes = [k for k in ("5m", "10m", "1k") if k in a["bands"]]
    rows, faq_cost = [], []
    for k in sizes:
        lo, hi = a["bands"][k]
        rl, rh = rent_range(a, lo, hi)
        m = SIZE_MARLA[k]
        rows.append(f"<tr><td>{SIZE_LABEL[k].capitalize()}</td><td>{rng(lo, hi)}</td>"
                    f"<td>{rng(lo / m, hi / m)}</td><td>{rng(rl, rh)}</td>"
                    f'<td><a href="./?dd={a["id"]}~{m if k != "1k" else 1}~{"k" if k == "1k" else "m"}~~cr~fair#dealdesk">Check a listing →</a></td></tr>')
        faq_cost.append(f"{SIZE_LABEL[k]}: {rng(lo, hi)}")
    ref = "10m" if "10m" in a["bands"] else sizes[-1]
    rl, rh = rent_range(a, *a["bands"][ref])

    peers = sorted([p for p in areas if p["city"] == a["city"]], key=lambda p: -p["series"][-1])
    peer_rows = "".join(
        f'<tr{" class=\"is-here\"" if p is a else ""}><td>' +
        (E(p["name"]) if p is a else f'<a href="{p["slug"]}">{E(p["name"])}</a>') +
        f'</td><td>{pkr(p["series"][-1] * 1e6)}</td><td class="up">{pct(stats(p)["yoy"])}</td>'
        f'<td>{p["yield"]}%</td><td class="hs">{p["days"]} days</td><td>{spark(p["series"])}</td></tr>'
        for p in peers)

    faqs = [
        (f"How much does a house cost in {where}?",
         f"Typical prices for a built house: {'; '.join(faq_cost)}. Corner and park-facing plots, brand-new builds and the best blocks can sell above these ranges."),
        (f"What rent does a house in {a['name']} earn?",
         f"Gross rental yield is about {a['yield']}% a year. A {SIZE_LABEL[ref]} house typically rents for {rng(rl, rh)} a month."),
        (f"Have prices in {a['name']} gone up?",
         f"Price per marla went from {pkr(a['series'][0] * 1e6)} in {y0} to {pkr(st['pm'])} in {y1}: {pct(st['five'])} over five years, "
         f"about {pct(st['cagr'], False)} a year, and {pct(st['yoy'])} over the last 12 months."),
        (f"How long does it take to sell a house in {a['name']}?",
         f"About {a['days']} days from listing to an agreed sale, as a median. Well-priced homes go faster."),
        (f"Is {a['name']} a good place to buy?", a["note"] + " — Adeel Rahman"),
    ]
    faq_html = "".join(f"<details><summary>{E(q)}</summary><p>{E(ans)}</p></details>" for q, ans in faqs)

    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "WebPage", "@id": url, "url": url, "name": f"{where} house prices {y1}",
         "about": {"@type": "Place", "name": where, "address": {"@type": "PostalAddress", "addressLocality": a["city"], "addressCountry": "PK"}},
         "author": {"@type": "Person", "name": "Adeel Rahman", "url": BASE + "realtor/"}, "inLanguage": "en"},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Real estate", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "House prices by area", "item": BASE + "area-prices.html"},
            {"@type": "ListItem", "position": 3, "name": where, "item": url}]},
        {"@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": ans}} for q, ans in faqs]},
    ]}

    ten = a["bands"].get("10m") or a["bands"][sizes[0]]
    tl = SIZE_LABEL["10m" if "10m" in a["bands"] else sizes[0]]
    title = f"{a['name']} {a['city']} House Prices {y1}: Per Marla, Rent & Trend"
    desc = (f"{where}: a {tl} house typically costs {rng(*ten)}. Price per marla {pkr(st['pm'])}, "
            f"{pct(st['yoy'])} in 12 months, {a['yield']}% rental yield, about {a['days']} days to sell.")
    msg = f"Hello Adeel, I'm interested in {where}. Can you tell me what's available?"

    main = f"""<main id="toolmain" class="ap">
  <nav class="ap__crumb" aria-label="Breadcrumb"><a href="./">Real estate</a> › <a href="area-prices.html">House prices by area</a> › {E(where)}</nav>
  <header class="ap__head">
    <p class="section-eyebrow">Area price guide · {y1}</p>
    <h1>{E(a['name'])} <em>{E(a['city'])}</em> house prices</h1>
    <p class="ap__lead"><q>{E(a['note'])}</q><span class="ap__by">Adeel Rahman, MBA</span></p>
  </header>
  <div class="ap__kpis">
    <div><span>Price per marla</span><b>{pkr(st['pm'])}</b><small>1 kanal basis, {y1}</small></div>
    <div><span>Last 12 months</span><b class="up">{pct(st['yoy'])}</b></div>
    <div><span>Five years</span><b class="up">{pct(st['five'])}</b><small>about {pct(st['cagr'], False)} a year</small></div>
    <div><span>Rental yield</span><b>{a['yield']}%</b><small>gross, a year</small></div>
    <div><span>Time to sell</span><b>{a['days']} days</b><small>median</small></div>
  </div>

  <section class="ap__sec" aria-labelledby="ap-sizes">
    <h2 id="ap-sizes">What a house costs here, by size</h2>
    <div class="ap__tw"><table>
      <thead><tr><th>Size</th><th>Typical price</th><th>Per marla</th><th>Likely rent / month</th><th></th></tr></thead>
      <tbody>{''.join(rows)}</tbody>
    </table></div>
  </section>

  <section class="ap__sec" aria-labelledby="ap-trend">
    <h2 id="ap-trend">Price per marla, {y0} to {y1}</h2>
    <div class="ap__chart">{chart(years, a['series'])}</div>
  </section>

  <aside class="ap__cta">
    <div>
      <h2>Found a listing in {E(a['name'])}?</h2>
      <p>Put in its size and asking price and see whether it is fairly priced, what it would rent for, and whether renting or buying works out better.</p>
    </div>
    <div class="ap__btns">
      <a class="btn btn--gold" href="./?dd={a['id']}~10~m~~cr~fair#dealdesk">Check the price →</a>
      <a class="btn btn--wa" href="{WA}?text={quote(msg)}" target="_blank" rel="noopener">Ask Adeel on WhatsApp</a>
    </div>
  </aside>

  <section class="ap__sec" aria-labelledby="ap-peers">
    <h2 id="ap-peers">{E(a['name'])} against the rest of {E(a['city'])}</h2>
    <div class="ap__tw"><table class="fit">
      <thead><tr><th>Area</th><th>Per marla</th><th>12 months</th><th>Yield</th><th class="hs">Time to sell</th><th>Trend</th></tr></thead>
      <tbody>{peer_rows}</tbody>
    </table></div>
  </section>

  <section class="ap__sec ap__faq" aria-labelledby="ap-faq">
    <h2 id="ap-faq">Questions about {E(a['name'])}</h2>
    {faq_html}
  </section>

  <p class="ap__disc">Indicative figures for built houses, compiled from Adeel Rahman's own closings and area comparables, not a live index. Per-marla prices are on a 1 kanal basis; smaller plots often cost more per marla. Price swings with block, road width, corner or park-facing position and condition, so treat these as the start of a conversation, not a quote. Rent is estimated from the area's gross yield.</p>
</main>
"""
    return head(title, desc, url, schema, csp, css) + body + main + tail


def hub_page(years, areas, shell_parts):
    csp, body, tail, css = shell_parts
    url = BASE + "area-prices.html"
    y0, y1 = years[0], years[-1]
    sections = ""
    for city in ("Islamabad", "Lahore"):
        rows = "".join(
            f'<tr><td><a href="{a["slug"]}">{E(a["name"])}</a></td><td>{pkr(a["series"][-1] * 1e6)}</td>'
            f'<td class="hs">{rng(*a["bands"]["10m"]) if "10m" in a["bands"] else "—"}</td>'
            f'<td class="hs">{rng(*a["bands"]["1k"]) if "1k" in a["bands"] else "—"}</td>'
            f'<td class="up">{pct(stats(a)["yoy"])}</td><td>{a["yield"]}%</td><td class="hs">{a["days"]} days</td><td>{spark(a["series"])}</td></tr>'
            for a in sorted([x for x in areas if x["city"] == city], key=lambda x: -x["series"][-1]))
        sections += f"""
  <section class="ap__sec" id="{city.lower()}" aria-labelledby="ap-{city.lower()}">
    <h2 id="ap-{city.lower()}">{city}</h2>
    <div class="ap__tw"><table class="fit">
      <thead><tr><th>Area</th><th>Per marla</th><th class="hs">10 marla</th><th class="hs">1 kanal</th><th>12 months</th><th>Yield</th><th class="hs">Time to sell</th><th>Trend</th></tr></thead>
      <tbody>{rows}</tbody>
    </table></div>
  </section>"""
    schema = {"@context": "https://schema.org", "@graph": [
        {"@type": "CollectionPage", "@id": url, "url": url, "name": f"House prices by area in Islamabad and Lahore, {y1}",
         "author": {"@type": "Person", "name": "Adeel Rahman", "url": BASE + "realtor/"}, "inLanguage": "en"},
        {"@type": "ItemList", "itemListElement": [
            {"@type": "ListItem", "position": i + 1, "name": f"{a['name']}, {a['city']}", "url": BASE + a["slug"]} for i, a in enumerate(areas)]},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Real estate", "item": BASE},
            {"@type": "ListItem", "position": 2, "name": "House prices by area", "item": url}]},
    ]}
    title = f"House Prices by Area in Islamabad & Lahore ({y1}): Per Marla & Rent"
    desc = (f"Price per marla, typical 10 marla and 1 kanal prices, 12-month change, rental yield and time to sell "
            f"for {len(areas)} areas in Islamabad and Lahore, from DHA and Bahria Town to F-7 and Gulberg.")
    main = f"""<main id="toolmain" class="ap">
  <nav class="ap__crumb" aria-label="Breadcrumb"><a href="./">Real estate</a> › House prices by area</nav>
  <header class="ap__head">
    <p class="section-eyebrow">Area price guide · {y1}</p>
    <h1>House prices by area in <em>Islamabad and Lahore</em></h1>
    <p class="ap__lead">What a built house costs in each area I work in, what it rents for, how fast it sells and how prices have moved since {y0}. Tap an area for its full guide, or check a listing you have found.</p>
    <div class="ap__city"><a class="chip" href="#islamabad">Islamabad</a><a class="chip" href="#lahore">Lahore</a><a class="chip" href="./#dealdesk">Is a price fair? →</a></div>
  </header>{sections}
  <p class="ap__disc">Indicative figures for built houses, compiled from Adeel Rahman's own closings and area comparables, not a live index. Per-marla prices are on a 1 kanal basis; smaller plots often cost more per marla. Price swings with block, road width, position and condition.</p>
</main>
"""
    return head(title, desc, url, schema, csp, css) + body + main + tail


def main():
    years, areas = load_areas()
    parts = shell()
    keep = {"area-prices.html"} | {a["slug"] for a in areas}
    for old in ROOT.glob("area-*.html"):
        if old.name not in keep:
            old.unlink()
    for a in areas:
        (ROOT / a["slug"]).write_text(area_page(a, years, areas, parts), encoding="utf-8")
    (ROOT / "area-prices.html").write_text(hub_page(years, areas, parts), encoding="utf-8")
    print(f"wrote area-prices.html and {len(areas)} area pages")


if __name__ == "__main__":
    main()
