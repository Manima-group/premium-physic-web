"""Shared fixtures: serve the site locally and drive it with Playwright (Chromium)."""
from __future__ import annotations

import functools
import http.server
import os
import threading
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
PAGES = sorted([ROOT / "index.html", *(ROOT / "simulations").glob("*.html")])
WIDTHS = {"phone-375": 375, "phone-390": 390, "tablet-768": 768, "desktop-1280": 1280}


class _Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):  # keep pytest output clean
        pass


@pytest.fixture(scope="session")
def base_url() -> str:
    handler = functools.partial(_Quiet, directory=str(ROOT))
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()


@pytest.fixture(scope="session")
def browser():
    pw_mod = pytest.importorskip("playwright.sync_api")
    with pw_mod.sync_playwright() as pw:
        exe = os.environ.get("CHROMIUM_PATH") or ("/opt/pw-browsers/chromium" if Path("/opt/pw-browsers/chromium").exists() else None)
        b = pw.chromium.launch(executable_path=exe) if exe else pw.chromium.launch()
        yield b
        b.close()


@pytest.fixture
def open_page(browser, base_url):
    """open_page(path, width=1280, reduced_motion=False) -> (page, console_errors)"""
    contexts = []

    def _open(path: str, width: int = 1280, reduced_motion: bool = False):
        ctx = browser.new_context(viewport={"width": width, "height": 860},
                                  reduced_motion="reduce" if reduced_motion else "no-preference")
        contexts.append(ctx)
        page = ctx.new_page()
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("console", lambda m: m.type == "error" and errors.append(m.text))
        # Third-party requests (analytics etc.) are not part of the site under test.
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base_url) or r.request.url.startswith("data:") else r.abort())
        page.goto(f"{base_url}/{path}", wait_until="load")
        return page, errors

    yield _open
    for c in contexts:
        c.close()
