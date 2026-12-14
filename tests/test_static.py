"""Fast checks on the HTML files themselves (no browser needed)."""
from __future__ import annotations

import hashlib
import json
import re
import struct
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

import pytest

from conftest import PAGES, ROOT

WA_NUMBER = "919952058912"


class Doc(HTMLParser):
    def __init__(self, text: str):
        super().__init__()
        self.tags: list[tuple[str, dict]] = []
        self.ids: set[str] = set()
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        a = {k: (v or "") for k, v in attrs}
        self.tags.append((tag, a))
        if "id" in a:
            self.ids.add(a["id"])


def rel(p: Path) -> str:
    return str(p.relative_to(ROOT))


_docs: dict[Path, Doc] = {}


def doc(p: Path) -> Doc:
    if p not in _docs:
        _docs[p] = Doc(p.read_text(encoding="utf-8"))
    return _docs[p]


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_head_basics(page):
    d = doc(page)
    text = page.read_text(encoding="utf-8")
    title = re.search(r"<title>(.+?)</title>", text)
    assert title and len(title.group(1)) > 15
    desc = [a for t, a in d.tags if t == "meta" and a.get("name") == "description"]
    assert desc and 50 <= len(desc[0]["content"]) <= 300
    assert any(t == "meta" and a.get("name") == "viewport" for t, a in d.tags)
    assert re.search(r'<html lang="en"', text)


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_favicon_set_present(page):
    d = doc(page)
    links = [a for t, a in d.tags if t == "link"]
    rels = {a.get("rel") for a in links}
    assert {"icon", "apple-touch-icon", "manifest"} <= rels
    for a in links:
        if a.get("rel") in {"icon", "apple-touch-icon", "manifest"}:
            assert (page.parent / a["href"]).resolve().is_file(), a["href"]
    # the old inline SVG placeholder icon must be gone
    assert not any(a.get("href", "").startswith("data:image/svg") for a in links)


def _png_size(p: Path) -> tuple[int, int]:
    head = p.read_bytes()[:24]
    assert head[:8] == b"\x89PNG\r\n\x1a\n", p
    return struct.unpack(">II", head[16:24])


def test_manifest_and_icon_sizes():
    m = json.loads((ROOT / "site.webmanifest").read_text(encoding="utf-8"))
    assert m["name"] and m["short_name"] and m["icons"]
    for icon in m["icons"]:
        w, h = map(int, icon["sizes"].split("x"))
        assert _png_size(ROOT / icon["src"]) == (w, h)
    assert _png_size(ROOT / "assets/icons/apple-touch-icon.png") == (180, 180)
    assert _png_size(ROOT / "assets/icons/icon-32.png") == (32, 32)
    ico = (ROOT / "favicon.ico").read_bytes()
    assert ico[:4] == b"\x00\x00\x01\x00" and struct.unpack("<H", ico[4:6])[0] >= 3  # 16, 32, 48


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_internal_links_and_assets_resolve(page):
    d = doc(page)
    for tag, a in d.tags:
        for attr in ("href", "src"):
            url = a.get(attr, "")
            if not url or url.startswith(("http:", "https:", "mailto:", "tel:", "data:", "javascript:")):
                continue
            path, _, frag = url.partition("#")
            path = path.split("?")[0]
            target = (page.parent / path).resolve() if path else page
            if target.is_dir():
                target = target / "index.html"
            assert target.is_file(), f"{rel(page)}: <{tag} {attr}={url!r}> -> missing {target}"
            if frag and target.suffix == ".html":
                assert frag in doc(target).ids, f"{rel(page)}: anchor #{frag} not found in {rel(target)}"


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_whatsapp_links(page):
    for _, a in doc(page).tags:
        href = a.get("href", "")
        if "wa.me/" not in href:
            continue
        u = urlparse(href)
        assert u.scheme == "https" and u.netloc == "wa.me"
        assert u.path.strip("/") in (WA_NUMBER, ""), href  # "" = share links (wa.me/?text=)
        if u.path.strip("/"):
            assert a.get("target") == "_blank" and "noopener" in a.get("rel", "")
        else:
            assert parse_qs(u.query).get("text"), href


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_no_external_sim_sites(page):
    """Project rule: simulations are built in-page; no links or iframes to PhET or other sim sites."""
    text = page.read_text(encoding="utf-8").lower()
    assert "phet.colorado.edu" not in text
    assert "<iframe" not in text


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_images_have_alt_and_size(page):
    for tag, a in doc(page).tags:
        if tag == "img":
            assert "alt" in a, a
            assert a.get("width") and a.get("height"), f"{rel(page)}: img without width/height causes layout shift: {a}"


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_asset_versions_are_current(page):
    """CSS/JS are cached for a year, so each reference must carry the hash of the current file.
    If this fails, run: python3 tools/build.py"""
    text = page.read_text(encoding="utf-8")
    refs = re.findall(r'(?:src|href)="((?:\.\./)?(?:css|js)/[\w/.-]+\.(?:css|js))(\?v=([0-9a-f]+))?"', text)
    assert refs
    for path, _, v in refs:
        f = (page.parent / path).resolve()
        assert v == hashlib.sha256(f.read_bytes()).hexdigest()[:10], f"{rel(page)}: stale ?v for {path}; run tools/build.py"


@pytest.mark.parametrize("page", PAGES, ids=rel)
def test_no_render_blocking_third_party(page):
    for tag, a in doc(page).tags:
        if tag == "link" and a.get("rel") == "stylesheet":
            assert not a["href"].startswith("http"), a
        if tag == "script" and a.get("src", "").startswith("http"):
            assert "async" in a or "defer" in a, a


def test_headers_file_caching_rules():
    h = (ROOT / "_headers").read_text(encoding="utf-8")
    assert "/js/config.js" in h and "max-age=0" in h  # hand-edited config must never be stuck in cache
    assert "/assets/fonts/*" in h and "immutable" in h


def test_sitemap_lists_every_page():
    sm = (ROOT / "sitemap.xml").read_text(encoding="utf-8")
    locs = re.findall(r"<loc>(.*?)</loc>", sm)
    for p in PAGES:
        r = rel(p)
        expected = "" if r == "index.html" else ("simulations/" if r == "simulations/index.html" else r)
        assert any(unquote(l).endswith("/" + expected) for l in locs), r
