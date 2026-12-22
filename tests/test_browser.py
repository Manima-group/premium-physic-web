"""Real-browser checks: layout at phone/tablet/desktop widths, menu, anchors, WhatsApp, simulations."""
from __future__ import annotations

from urllib.parse import parse_qs, urlparse

import pytest

from conftest import PAGES, ROOT, WIDTHS

SIM_PAGES = [p for p in PAGES if p.parent.name == "simulations" and p.name != "index.html"]
DEFAULT_MSG = "Hello, I’d like to enquire about Premium Physics classes. Please share the available batch options, schedules, and fees."


def rel(p):
    return str(p.relative_to(ROOT))


@pytest.mark.parametrize("width", WIDTHS.values(), ids=WIDTHS.keys())
@pytest.mark.parametrize("path", ["index.html", "simulations/index.html", "simulations/projectile-motion.html"])
def test_no_horizontal_scroll_and_no_errors(open_page, path, width):
    page, errors = open_page(path, width)
    overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
    assert overflow <= 0, f"page is {overflow}px wider than the {width}px screen"
    assert not errors, errors


@pytest.mark.parametrize("width", WIDTHS.values(), ids=WIDTHS.keys())
def test_home_key_content_visible(open_page, width):
    page, _ = open_page("index.html", width)
    assert page.locator("h1").inner_text().strip().startswith("Understand physics")
    for course in ["JEE Physics", "NEET Physics", "AP Physics"]:
        assert page.get_by_role("heading", name=course).first.is_visible(), course
    for batch in ["Premium one-on-one", "Micro-groups", "Revision courses"]:
        assert page.get_by_role("heading", name=batch).first.is_visible(), batch
    for text in ["AP Physics C: Electricity and Magnetism", "Secunderabad, Telangana", "Enroll Now"]:
        assert page.get_by_text(text).first.is_visible(), text
    # the WhatsApp enquiry button is reachable in the hero at every width
    assert page.locator(".hero a[data-wa]").first.is_visible()
    # hero photo loaded (not the fallback illustration)
    assert page.locator("#portrait-media img").evaluate("i => i.complete && i.naturalWidth > 0")


@pytest.mark.parametrize("width", [375, 390], ids=["375", "390"])
def test_mobile_order_heading_before_portrait(open_page, width):
    page, _ = open_page("index.html", width)
    h1 = page.locator("h1").bounding_box()
    cta = page.locator(".hero a[data-wa]").first.bounding_box()
    portrait = page.locator("#portrait").bounding_box()
    assert h1["y"] < cta["y"] < portrait["y"]


@pytest.mark.parametrize("width", [375, 390], ids=["375", "390"])
def test_tap_targets_are_big_enough(open_page, width):
    page, _ = open_page("index.html", width)
    small = page.evaluate("""() => [...document.querySelectorAll('a.btn, button, .menu-btn, .text-link, input[type=range]')]
        .filter(e => e.offsetParent !== null)
        .map(e => [e.className || e.tagName, e.getBoundingClientRect().height, e.getBoundingClientRect().width])
        .filter(([, h, w]) => h < 24 || w < 24)""")
    assert not small, small


def test_mobile_menu_keyboard_and_anchor(open_page):
    page, _ = open_page("index.html", 375)
    btn = page.locator(".menu-btn")
    assert btn.is_visible() and btn.get_attribute("aria-expanded") == "false"
    assert btn.get_attribute("aria-label")
    btn.focus()
    page.keyboard.press("Enter")
    assert btn.get_attribute("aria-expanded") == "true"
    link = page.locator("#site-menu a[href='#courses']")
    assert link.is_visible()
    link.click()
    page.wait_for_function("document.querySelector('#courses').getBoundingClientRect().top < 200")
    assert btn.get_attribute("aria-expanded") == "false"  # menu closes after navigating


@pytest.mark.parametrize("anchor", ["courses", "batches", "simulations", "faculty", "contact"])
def test_desktop_nav_anchors(open_page, anchor):
    page, _ = open_page("index.html", 1280, reduced_motion=True)
    page.locator(f"header nav a[href='#{anchor}']").click()
    page.wait_for_function(f"Math.abs(document.getElementById('{anchor}').getBoundingClientRect().top) < 160")


def test_whatsapp_links_prefilled(open_page):
    page, _ = open_page("index.html", 390)
    hrefs = page.eval_on_selector_all("a[href*='wa.me/']", "els => els.map(e => e.href)")
    assert len(hrefs) >= 6
    texts = []
    for h in hrefs:
        u = urlparse(h)
        assert u.netloc == "wa.me" and u.path == "/919952058912", h
        texts.append(parse_qs(u.query)["text"][0])
    assert DEFAULT_MSG in texts
    for course in ["JEE Physics", "NEET Physics", "AP Physics"]:
        assert any(course in t for t in texts), course
    assert any("schedules" in t.lower() for t in texts)


def test_projectile_angle_keyboard_and_text_result(open_page):
    page, errors = open_page("index.html", 390)
    rng, out = page.locator("#angle"), page.locator("#r-range")
    rng.scroll_into_view_if_needed()
    # the home-page sim scripts load only once the section nears the screen
    page.wait_for_function("document.getElementById('r-range').textContent.trim().endsWith('m')")
    before = out.inner_text()
    rng.focus()
    for _ in range(15):  # 40° -> 55° (not 50°: 40° and 50° give the same range)
        page.keyboard.press("ArrowRight")
    assert page.locator("#angle-out").inner_text() == "55°"
    assert out.inner_text() != before and out.inner_text().endswith("m")
    page.get_by_role("button", name="45°").click()
    assert page.locator("#angle-out").inner_text() == "45°"
    assert not errors, errors


@pytest.mark.parametrize("sim", SIM_PAGES, ids=rel)
def test_every_simulation_responds_to_controls(open_page, sim):
    page, errors = open_page(rel(sim), 390, reduced_motion=True)
    lab = page.locator(".lab").first
    lab.wait_for()
    assert lab.locator("svg, canvas").count() > 0, "simulation drew nothing"
    ranges = lab.locator("input[type=range]:not([disabled])")
    assert ranges.count() > 0, "no slider controls"
    snapshot = lambda: lab.evaluate(
        "l => [...l.querySelectorAll('output, dd, .readout, svg')].map(e => e.textContent + (e.innerHTML||'').length).join('|')")
    before = snapshot()
    r = ranges.first
    r.scroll_into_view_if_needed()
    r.focus()
    for _ in range(5):
        page.keyboard.press("ArrowRight")
    page.wait_for_timeout(150)
    if snapshot() == before:  # slider may be at its max
        for _ in range(10):
            page.keyboard.press("ArrowLeft")
        page.wait_for_timeout(150)
    assert snapshot() != before, "moving the first slider changed nothing on screen"
    assert not errors, errors


def test_library_filter_and_cards(open_page):
    page, errors = open_page("simulations/index.html", 390)
    cards = page.locator(".sim-card")
    assert cards.count() == len(SIM_PAGES)
    cards.first.locator("a").click()
    page.wait_for_load_state("load")
    assert page.url.endswith(".html") and "/simulations/" in page.url
    assert not errors, errors


def test_reduced_motion_has_no_errors(open_page):
    page, errors = open_page("index.html", 1280, reduced_motion=True)
    assert page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
    assert not errors, errors


def test_favicon_is_served(open_page, base_url):
    page, _ = open_page("index.html", 390)
    for href in page.eval_on_selector_all("link[rel=icon], link[rel=apple-touch-icon], link[rel=manifest]", "els => els.map(e => e.href)"):
        r = page.request.get(href)
        assert r.ok, href


@pytest.mark.parametrize("width", [1280, 1366, 1440, 1536, 1920])
def test_topic_labels_never_cover_photo(open_page, width):
    page, _ = open_page("index.html", width, reduced_motion=True)
    t = page.locator(".topics")
    if not t.is_visible():
        return
    tb, pb = t.bounding_box(), page.locator("#portrait").bounding_box()
    overlap = not (tb["x"] >= pb["x"] + pb["width"] or tb["x"] + tb["width"] <= pb["x"]
                   or tb["y"] >= pb["y"] + pb["height"] or tb["y"] + tb["height"] <= pb["y"])
    assert not overlap, (tb, pb)
    assert tb["x"] + tb["width"] <= width, "labels run off the screen"


def test_results_strip_moves_pauses_and_filters(open_page):
    page, errors = open_page("index.html", 1280)
    page.evaluate("document.getElementById('results').scrollIntoView()")
    page.wait_for_function("document.getElementById('res-marquee').classList.contains('is-moving')")
    assert page.eval_on_selector_all("#res-track li:not([data-clone]):not(.res-more)", "e => e.length") == 28
    assert page.eval_on_selector_all("#res-track li[data-clone]", "e => e.every(c => c.getAttribute('aria-hidden') === 'true')")
    # the strip opens on the first students and holds still for a moment before moving
    assert page.inner_text("#res-track li:first-child .res-name") == "Suthirth"
    tx = "getComputedStyle(document.getElementById('res-track')).transform"
    page.wait_for_timeout(400)
    assert page.evaluate(tx) in ("none", "matrix(1, 0, 0, 1, 0, 0)")
    first = page.evaluate(tx)
    page.wait_for_timeout(2200)
    assert page.evaluate(tx) != first  # it moves on its own
    page.hover("#res-marquee")
    page.wait_for_timeout(900)
    held = page.evaluate(tx)
    page.wait_for_timeout(400)
    assert page.evaluate(tx) == held  # hovering stops it
    assert page.locator("#res-toggle").count() == 0  # no Pause/Play button: hover and touch stop it
    page.locator("[data-filter='neet']").click()
    assert page.eval_on_selector_all("#res-track li:not([data-clone]):not(.res-more)", "e => e.length") == 6
    assert errors == []


def test_results_strip_reduced_motion_is_a_plain_scroller(open_page):
    page, _ = open_page("index.html", 390, reduced_motion=True)
    page.evaluate("document.getElementById('results').scrollIntoView()")
    page.wait_for_function("document.getElementById('res-marquee').classList.contains('is-scroll')")
    assert page.eval_on_selector_all("#res-track li[data-clone]", "e => e.length") == 0


def test_results_counter_counts_up_to_its_target(open_page):
    page, errors = open_page("index.html", 390)
    page.evaluate("document.getElementById('results').scrollIntoView()")
    page.wait_for_function("document.getElementById('res-tally-val').textContent === '10,000'", timeout=6000)
    assert page.inner_text(".res-tally-plus") == "+"
    assert errors == []
