# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright"]
# ///
"""Capture the screenshots of the documentation, in Volto and in Aurora.

Both frontends show the same Plone site, so every page is captured from the
same path in each one. Run it with the frontends started on the demo site:

    uv run --script docs/scripts/capture_screenshots.py

The browser is Chromium: install it once with
``uvx --from playwright playwright install chromium``.

The images go to ``docs/docs/_static/screenshots/<frontend>/<name>.png``. The
``--volto-url`` and ``--aurora-url`` options point to other addresses, such as
the Volto dev server on port 3030 and the Aurora dev server on port 5195.
"""

import argparse
import sys
from pathlib import Path

from playwright.sync_api import TimeoutError as PlaywrightTimeoutError
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "docs" / "docs" / "_static" / "screenshots"
VIEWPORT = {"width": 1280, "height": 900}

# (name, path on the site, what the page shows)
CAPTURES = [
    ("home", "/", "The home page of the event site"),
    ("schedule", "/schedule", "The schedule block"),
    ("schedule-day", "/schedule/2025-08-01", "The schedule block of one day, and the session listing"),
    ("presenters", "/presenters", "The presenter listing"),
    ("presenter", "/presenters/erico-andrei", "A presenter"),
    ("talk", "/schedule/2025-08-01/pytest-plone", "A talk"),
    ("training", "/schedule/2025-07-31/installing-and-deploying-plone", "A training"),
    ("open-space", "/schedule/2025-08-01/testing-open-space", "An open space"),
    ("slot", "/schedule/2025-07-31/registration", "A slot"),
    ("break", "/schedule/2025-07-31/lunch", "A break"),
    ("sponsors", "/sponsor-us", "The sponsors showcase and the level comparison"),
    ("sponsor-level", "/sponsor-us/gold", "A sponsor level, with its benefits"),
    ("sponsor", "/sponsor-us/gold/simples-consultoria", "A sponsor"),
    ("registration", "/registration", "The attendee registration"),
]

FRONTENDS = ("volto", "aurora")


def capture(playwright, base_url, frontend, out_dir, launch_args):
    """Capture every page of one frontend; return the number of images."""
    browser = playwright.chromium.launch(args=launch_args)
    context = browser.new_context(viewport=VIEWPORT, reduced_motion="reduce")
    page = context.new_page()
    out_dir.mkdir(parents=True, exist_ok=True)
    count = 0
    for name, path, _ in CAPTURES:
        url = f"{base_url.rstrip('/')}{path}"
        response = page.goto(url, wait_until="networkidle")
        status = response.status if response else None
        if status != 200:
            raise RuntimeError(f"{frontend}: {url} answered {status}")
        # The blocks load their data after the page: wait until they are done
        try:
            page.wait_for_function(
                "!document.body.innerText.includes('Loading')", timeout=20000
            )
        except PlaywrightTimeoutError:
            raise RuntimeError(f"{frontend}: {url} still shows a loading state")
        page.wait_for_timeout(500)
        target = out_dir / f"{name}.png"
        page.screenshot(path=str(target))
        print(f"{frontend}: {target.relative_to(ROOT)}")
        count += 1
    context.close()
    browser.close()
    return count


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--volto-url", default="http://localhost:3030")
    parser.add_argument("--aurora-url", default="http://localhost:5195")
    # The frontends read the REST API from the browser (the schedule, the
    # registration). A development server on a port the backend's CORS does not
    # allow needs the browser without web security.
    parser.add_argument("--local-cors", action="store_true", help="Launch the browser without web security, for development servers whose port the backend does not allow")
    args = parser.parse_args(argv)
    urls = {"volto": args.volto_url, "aurora": args.aurora_url}
    launch_args = ["--disable-web-security"] if args.local_cors else []
    total = 0
    with sync_playwright() as playwright:
        for frontend in FRONTENDS:
            total += capture(playwright, urls[frontend], frontend, OUTPUT / frontend, launch_args)
    print(f"captured {total} screenshots")
    return 0


if __name__ == "__main__":
    sys.exit(main())
