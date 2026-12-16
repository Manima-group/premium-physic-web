#!/usr/bin/env python3
"""Generate the simulation pages, the library, sitemap.xml and robots.txt.

    python3 tools/build.py

Reads content from tools/sim_data.py and the shared header/footer from
index.html, so the design stays identical across every page. Output is plain
static HTML: no database and no server needed.
"""
from __future__ import annotations

import datetime as dt
import html
import json
import re
from pathlib import Path
from urllib.parse import quote

from sim_data import COURSES, SIMULATIONS, SITE, TOPICS
from thumbs import thumb

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "simulations"
TODAY = dt.date.today().isoformat()
BY_SLUG = {s["slug"]: s for s in SIMULATIONS}
e = html.escape


def topic_id(t: str) -> str:
    return re.sub(r"[^a-z]+", "-", t.lower()).strip("-")


# ---------------------------------------------------------------- shared chrome
INDEX = (ROOT / "index.html").read_text(encoding="utf-8")


def block(src: str, start: str, end: str) -> str:
    a = src.index(start)
    b = src.index(end, a) + len(end)
    return src[a:b]


def subpage_chrome(part: str) -> str:
    """Rewrite home-page links in the header/footer so they work from /simulations/."""
    part = re.sub(r'href="#(?!top")([\w-]+)"', r'href="../index.html#\1"', part)
    part = part.replace('href="../index.html#simulations"', 'href="index.html"')
    part = part.replace('src="assets/', 'src="../assets/')
    part = part.replace('href="#top"', 'href="../index.html"')
    return part


HEADER = subpage_chrome(block(INDEX, '<header class="nav"', "</header>"))
FOOTER = subpage_chrome(block(INDEX, '<footer class="foot">', "</footer>"))
# Fonts (self-hosted), stylesheet and favicons: one block in index.html, copied to every page.
HEAD_ASSETS = re.sub(r'(href=")(?=assets/|css/|favicon\.ico|site\.webmanifest)', r'\1../',
                     block(INDEX, "<!-- HEAD-ASSETS:START", "<!-- HEAD-ASSETS:END -->"))


def url(path: str) -> str:
    return f"{SITE['url']}/{path}"


def head(title: str, desc: str, path: str, jsonld: list[dict], extra: str = "") -> str:
    canonical = url(path)
    ld = "\n".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in jsonld)
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#10234B">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE['name']}">
<meta property="og:locale" content="{SITE['locale']}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{url(SITE['og_image'])}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{url(SITE['og_image'])}">
{HEAD_ASSETS}
{ld}
{extra}</head>
<body class="subpage">
<a class="skip" href="#main">Skip to content</a>
"""


def tail(scripts: list[str]) -> str:
    tags = "\n".join(f'<script src="{s}"{" defer" if "sims/" in s or "engine" in s or "library" in s else ""}></script>' for s in scripts)
    return f"\n{FOOTER}\n\n{tags}\n</body>\n</html>\n"


ORG = {"@type": "EducationalOrganization", "name": SITE["name"], "url": SITE["url"] + "/",
       "address": {"@type": "PostalAddress", "addressLocality": "Secunderabad", "addressRegion": "Telangana", "postalCode": "500017", "addressCountry": "IN"}}


def chips(courses: list[str]) -> str:
    return "".join(f'<li>{e(c if c != "AP" else "AP Physics")}</li>' for c in courses)


def card(s: dict, href: str, heading: str = "h3") -> str:
    return f"""<li class="sim-card" data-topic="{topic_id(s['topic'])}" data-courses="{' '.join(c.lower() for c in s['courses'])}" data-text="{e((s['title'] + ' ' + s['card'] + ' ' + s['topic']).lower())}">
  <a href="{href}" data-track="sim_card_click" data-label="{s['slug']}">
    <div class="sim-thumb">{thumb(s['slug'])}</div>
    <div class="sim-card-body">
      <span class="c-label">{e(s['topic'])}</span>
      <{heading}>{e(s['title'])}</{heading}>
      <p>{e(s['card'])}</p>
      <ul class="tags" aria-label="Courses">{chips(s['courses'])}</ul>
      <span class="text-link">Open simulation <span aria-hidden="true">→</span></span>
    </div>
  </a>
</li>"""


# ---------------------------------------------------------------- simulation page
def legacy_markup(article_id: str) -> str:
    # find the specific article by id
    m = re.search(rf'<article class="[^"]*" id="{article_id}"[\s\S]*?</article>', INDEX)
    assert m, article_id
    # On its own page the lab sits directly under the page's h1, so its title becomes an h2
    # (same class, same look; keeps the heading order valid for screen readers and SEO).
    return re.sub(r"<h3([^>]*class=\"lab-title\"[^>]*)>(.*?)</h3>", r"<h2\1>\2</h2>", m.group(0))


def sim_page(s: dict) -> str:
    path = f"simulations/{s['slug']}.html"
    title = f"{s['title']} Simulation · Interactive Physics | {SITE['name']}"
    related = [x for x in SIMULATIONS if x["slug"] != s["slug"] and x["topic"] == s["topic"]][:3]
    if len(related) < 3:
        related += [x for x in SIMULATIONS if x["slug"] != s["slug"] and x not in related][: 3 - len(related)]
    jsonld = [
        {"@context": "https://schema.org", "@type": "LearningResource", "name": s["title"], "description": s["description"],
         "url": url(path), "learningResourceType": "Interactive simulation", "interactivityType": "active",
         "isAccessibleForFree": True, "inLanguage": "en", "educationalLevel": "High school",
         "teaches": [f[0] for f in s["formulas"]], "about": {"@type": "Thing", "name": s["topic"]},
         "audience": {"@type": "EducationalAudience", "educationalRole": "student"}, "provider": ORG},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE["url"] + "/"},
            {"@type": "ListItem", "position": 2, "name": "Simulations", "item": url("simulations/")},
            {"@type": "ListItem", "position": 3, "name": s["title"], "item": url(path)}]},
    ]
    if s.get("legacy"):
        lab = legacy_markup(s["legacy"])
        scripts = ["../js/config.js", "../js/main.js", f"../js/sims/{s['slug']}.js"]
    else:
        lab = f'<article class="lab" data-sim="{s["slug"]}" data-label="{e(s["title"])} simulation" aria-label="{e(s["title"])} simulation"></article>'
        scripts = ["../js/config.js", "../js/main.js", "../js/sim-engine.js", f"../js/sims/{s['slug']}.js"]
    share = f"{s['title']} simulation, free on {SITE['name']}: {url(path)}"
    formulas = "".join(f'<li><span class="f">{e(f)}</span><span class="fm">{e(m)}</span></li>' for f, m in s["formulas"])
    tries = "".join(f"<li>{e(t)}</li>" for t in s["tries"])
    explain = "".join(f"<p>{e(p)}</p>" for p in s["explain"])
    rel = "".join(card(r, f"{r['slug']}.html") for r in related)
    return head(title, s["description"], path, jsonld) + HEADER + f"""

<main id="main">
<section class="band page-hero" aria-labelledby="sim-h1">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">/</span><a href="index.html">Simulations</a><span aria-hidden="true">/</span><span aria-current="page">{e(s['title'])}</span></nav>
    <div class="page-hero-grid">
      <div>
        <p class="eyebrow">{e(s['topic'])}</p>
        <h1 id="sim-h1">{e(s['title'])}</h1>
        <p class="lede">{e(s['lede'])}</p>
        <ul class="tags tags-lg" aria-label="Courses">{chips(s['courses'])}</ul>
      </div>
      <div class="share">
        <a class="btn btn-ghost btn-sm" href="https://wa.me/?text={quote(share)}" target="_blank" rel="noopener" data-track="share_whatsapp" data-label="{s['slug']}">Share on WhatsApp</a>
        <button type="button" class="btn btn-ghost btn-sm copy-link" data-url="{url(path)}">Copy link</button>
      </div>
    </div>
  </div>
</section>

<section class="band sim-band" aria-label="{e(s['title'])} simulation">
  <div class="wrap">
    {lab}
  </div>
</section>

<section class="band band-tint" aria-labelledby="learn-h">
  <div class="wrap learn">
    <div>
      <p class="eyebrow">The physics</p>
      <h2 id="learn-h">What's happening</h2>
      <div class="prose">{explain}</div>
      <ul class="formulas">{formulas}</ul>
    </div>
    <div class="try">
      <h3>Try this</h3>
      <ol>{tries}</ol>
      <div class="try-cta">
        <p>Want help with problems on this topic? Ask about classes with Jithender Reddy.</p>
        <a class="btn btn-yellow" data-wa href="https://wa.me/919952058912" target="_blank" rel="noopener">Enquire on WhatsApp</a>
      </div>
    </div>
  </div>
</section>

<section class="band" aria-labelledby="rel-h">
  <div class="wrap">
    <div class="sec-head sec-head-tight">
      <div><p class="eyebrow">Keep exploring</p><h2 id="rel-h">Related simulations</h2></div>
      <div class="sec-aside"><a class="text-link" href="index.html">See all {len(SIMULATIONS)} simulations <span aria-hidden="true">→</span></a></div>
    </div>
    <ul class="sim-grid">{rel}</ul>
  </div>
</section>
</main>
""" + tail(scripts)


# ---------------------------------------------------------------- library page
# Subject tiles on the simulation library (line icons, site palette)
TILE_ICON = {
    "Mechanics": '<path d="M8 50 H58 L58 18 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><g transform="rotate(-32.6 34 33)"><rect x="26" y="25" width="18" height="13" rx="2" fill="currentColor"/></g><path d="M18 50 A10 10 0 0 0 16.6 45" fill="none" stroke="currentColor" stroke-width="2"/>',
    "Gravitation": '<circle cx="32" cy="32" r="11" fill="none" stroke="currentColor" stroke-width="2.4"/><ellipse cx="32" cy="32" rx="26" ry="9" fill="none" stroke="currentColor" stroke-width="2.4" transform="rotate(-18 32 32)"/><circle cx="54" cy="24" r="3.5" fill="currentColor"/>',
    "Waves": '<path d="M4 32 C12 10 20 10 28 32 S44 54 52 32 S60 18 62 22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 50 H60" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 4"/>',
    "Electricity": '<path d="M36 6 L18 36 H32 L26 58 L46 26 H32 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/>',
    "Optics": '<path d="M32 10 L54 50 H10 Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/><path d="M2 36 L24 32" stroke="currentColor" stroke-width="2"/><path d="M40 30 L62 22 M41 33 L62 31 M41 36 L62 40" stroke="currentColor" stroke-width="2" stroke-dasharray="3 3"/>',
    "Modern physics": '<circle cx="32" cy="32" r="4.5" fill="currentColor"/><ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="currentColor" stroke-width="2.2"/><ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(60 32 32)"/><ellipse cx="32" cy="32" rx="26" ry="10" fill="none" stroke="currentColor" stroke-width="2.2" transform="rotate(-60 32 32)"/>',
}
TILE_BLURB = {
    "Mechanics": "Motion, forces, energy and momentum",
    "Gravitation": "Orbits, Kepler's laws and gravity",
    "Waves": "Strings, interference and sound",
    "Electricity": "Circuits, current and charges",
    "Optics": "Lenses, rays and images",
    "Modern physics": "Light, heat and the quantum world",
}


def subject_tiles(counts: dict) -> str:
    tiles = "".join(
        f'<li><button type="button" class="tile tile-{i % 6}" data-tile="{topic_id(t)}" aria-pressed="false" aria-controls="lib-grid">'
        f'<span class="tile-name">{e(t)}</span><svg class="tile-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false">{TILE_ICON.get(t, "")}</svg>'
        f'<span class="tile-blurb">{e(TILE_BLURB.get(t, ""))}</span>'
        f'<span class="tile-count">{counts[t]} simulation{"s" if counts[t] != 1 else ""}</span></button></li>'
        for i, t in enumerate(x for x in TOPICS if counts[x]))
    return f"""<section class="band lib-subjects" aria-labelledby="subjects-h">
  <div class="wrap">
    <h2 id="subjects-h" class="subjects-h">Browse by subject</h2>
    <ul class="tiles">{tiles}</ul>
  </div>
</section>
"""


def library() -> str:
    path = "simulations/"
    title = f"Physics Simulations for JEE, NEET and AP Physics | {SITE['name']}"
    desc = f"{len(SIMULATIONS)} free interactive physics simulations: mechanics, gravitation, waves, electricity, optics and modern physics. Built for JEE, NEET and AP Physics students."
    jsonld = [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Physics simulations", "description": desc, "url": url(path), "provider": ORG,
               "mainEntity": {"@type": "ItemList", "numberOfItems": len(SIMULATIONS), "itemListElement": [
                   {"@type": "ListItem", "position": i + 1, "url": url(f"simulations/{s['slug']}.html"), "name": s["title"]} for i, s in enumerate(SIMULATIONS)]}}]
    counts = {t: sum(1 for s in SIMULATIONS if s["topic"] == t) for t in TOPICS}
    topic_btns = '<button type="button" class="chip" aria-pressed="true" data-topic="all">All</button>' + "".join(
        f'<button type="button" class="chip" aria-pressed="false" data-topic="{topic_id(t)}">{e(t)} <span>{counts[t]}</span></button>' for t in TOPICS if counts[t])
    course_btns = '<button type="button" class="chip" aria-pressed="true" data-course="all">All courses</button>' + "".join(
        f'<button type="button" class="chip" aria-pressed="false" data-course="{c.lower()}">{"AP Physics" if c == "AP" else c}</button>' for c in COURSES)
    cards = "".join(card(s, f"{s['slug']}.html", "h2") for s in SIMULATIONS)
    return head(title, desc, path, jsonld) + HEADER + f"""

<main id="main">
<section class="band page-hero" aria-labelledby="lib-h1">
  <div class="wrap">
    <nav class="crumbs" aria-label="Breadcrumb"><a href="../index.html">Home</a><span aria-hidden="true">/</span><span aria-current="page">Simulations</span></nav>
    <div class="page-hero-grid">
      <div>
        <p class="eyebrow">Simulation library</p>
        <h1 id="lib-h1">Physics simulations</h1>
        <p class="lede">{len(SIMULATIONS)} hands-on simulations for JEE, NEET and AP Physics. Each one runs right here in your browser, on a phone or a laptop, with nothing to install.</p>
      </div>
    </div>
  </div>
</section>

""" + subject_tiles(counts) + f"""<section class="band lib-band" id="all-sims" aria-label="All simulations">
  <div class="wrap">
    <div class="lib-tools">
      <label class="search"><span class="sr-only">Search simulations</span>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M16.5 16.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <input type="search" id="lib-search" placeholder="Search, e.g. lens, momentum, orbit" autocomplete="off">
      </label>
      <div class="chips" role="group" aria-label="Filter by topic">{topic_btns}</div>
      <div class="chips chips-sm" role="group" aria-label="Filter by course">{course_btns}</div>
    </div>
    <p class="lib-count" id="lib-count" aria-live="polite">Showing all {len(SIMULATIONS)} simulations</p>
    <ul class="sim-grid" id="lib-grid">{cards}</ul>
    <div class="lib-empty" id="lib-empty" hidden>
      <p>No simulation matches that search yet.</p>
      <button type="button" class="btn btn-ghost btn-sm" id="lib-reset">Show all simulations</button>
    </div>
  </div>
</section>
</main>
""" + tail(["../js/config.js", "../js/main.js", "../js/library.js"])


# ---------------------------------------------------------------- home page pieces
def featured_block() -> str:
    feat = [s for s in SIMULATIONS if s.get("featured")][:4]
    cards = "".join(card(s, f"simulations/{s['slug']}.html") for s in feat)
    return f"""<!-- SIM-FEATURED:START (generated by tools/build.py) -->
    <div class="lib-teaser">
      <div class="sec-head sec-head-tight">
        <div><h3 class="sub-title">More in the simulation library</h3></div>
        <div class="sec-aside"><p>{len(SIMULATIONS)} simulations across mechanics, gravitation, waves, electricity, optics and modern physics.</p>
          <a class="btn btn-blue" href="simulations/index.html" data-track="view_all_sims">View all {len(SIMULATIONS)} simulations <span class="arr" aria-hidden="true">→</span></a></div>
      </div>
      <ul class="sim-grid sim-grid-4">{cards}</ul>
    </div>
    <!-- SIM-FEATURED:END -->"""


def home_seo() -> str:
    title = "Premium Physics · JEE, NEET and AP Physics with Jithender Reddy"
    desc = re.search(r'<meta name="description" content="([^"]+)"', INDEX).group(1)
    org = dict(ORG, **{"@context": "https://schema.org", "logo": url("assets/images/premium-physics-logo-large.jpg"),
                       "founder": {"@type": "Person", "name": "Jithender Reddy", "jobTitle": "Physics faculty"}})
    return f"""<!-- SEO:START (generated by tools/build.py) -->
<link rel="canonical" href="{SITE['url']}/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{SITE['name']}">
<meta property="og:locale" content="{SITE['locale']}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE['url']}/">
<meta property="og:image" content="{url(SITE['og_image'])}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(org, ensure_ascii=False)}</script>
<!-- SEO:END -->"""


def photo_preload() -> str:
    """Preload the hero photo named in js/config.js so it starts downloading with the page."""
    cfg = (ROOT / "js" / "config.js").read_text(encoding="utf-8")
    photo = re.search(r"photo:\s*\{(.*?)\}", cfg, re.S)
    get = lambda k: (re.search(rf'\b{k}:\s*"([^"]*)"', photo.group(1)) or [None, ""])[1].strip() if photo else ""
    webp, small, src = get("webp"), get("webpSmall"), get("src")
    if webp and small:
        tag = (f'<link rel="preload" as="image" type="image/webp" href="{webp}" imagesrcset="{small} 480w, {webp} 800w" '
               f'imagesizes="(min-width: 900px) 420px, 92vw" fetchpriority="high">')
    elif webp or src:
        tag = f'<link rel="preload" as="image" href="{webp or src}"{" type=\"image/webp\"" if webp else ""} fetchpriority="high">'
    else:
        tag = ""
    return f"<!-- PRELOAD:START (generated by tools/build.py from the photo in js/config.js) -->\n{tag}\n<!-- PRELOAD:END -->"


def version_assets() -> None:
    """Stamp ?v=<content hash> on every CSS/JS reference so browsers can cache them for a year
    (see _headers) yet always fetch the new file right after you change it."""
    import hashlib
    def stamp(m: re.Match) -> str:
        f = (ROOT / re.sub(r"^(\.\./)+", "", m.group(2)))
        if not f.is_file():
            return m.group(0)
        h = hashlib.sha256(f.read_bytes()).hexdigest()[:10]
        return f'{m.group(1)}{m.group(2)}?v={h}"'
    for page in [ROOT / "index.html", *OUT.glob("*.html")]:
        txt = page.read_text(encoding="utf-8")
        new = re.sub(r'((?:src|href)=")((?:\.\./)?(?:css|js)/[\w/.-]+\.(?:css|js))(?:\?v=[0-9a-f]+)?"', stamp, txt)
        if new != txt:
            page.write_text(new, encoding="utf-8")


def replace_between(src: str, start: str, end: str, new: str) -> str:
    a, b = src.index(start), src.index(end) + len(end)
    return src[:a] + new + src[b:]


def main() -> None:
    OUT.mkdir(exist_ok=True)
    for s in SIMULATIONS:
        (OUT / f"{s['slug']}.html").write_text(sim_page(s), encoding="utf-8")
    (OUT / "index.html").write_text(library(), encoding="utf-8")

    home = INDEX
    home = replace_between(home, "<!-- SIM-FEATURED:START", "<!-- SIM-FEATURED:END -->", featured_block())
    home = replace_between(home, "<!-- SEO:START", "<!-- SEO:END -->", home_seo())
    home = replace_between(home, "<!-- PRELOAD:START", "<!-- PRELOAD:END -->", photo_preload())
    (ROOT / "index.html").write_text(home, encoding="utf-8")
    version_assets()

    pages = [("", "1.0", "weekly"), ("simulations/", "0.9", "weekly")] + [(f"simulations/{s['slug']}.html", "0.8", "monthly") for s in SIMULATIONS]
    sm = "\n".join(f"  <url><loc>{SITE['url']}/{p}</loc><lastmod>{TODAY}</lastmod><changefreq>{f}</changefreq><priority>{pr}</priority></url>" for p, pr, f in pages)
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{sm}\n</urlset>\n', encoding="utf-8")
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE['url']}/sitemap.xml\n", encoding="utf-8")
    print(f"Built {len(SIMULATIONS)} simulation pages, library, sitemap.xml and robots.txt")


if __name__ == "__main__":
    main()
