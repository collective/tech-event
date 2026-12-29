# /// script
# requires-python = ">=3.11"
# dependencies = ["playwright", "pillow"]
# ///
"""Capture the screenshots of the documentation, in Volto and in Aurora.

Each frontend shows its own demo site. Use a new database, never one with real
registrations. Create both sites, and start the three servers, each in its
terminal:

    make backend-create-site
    make backend-start
    make volto-start
    make aurora-start

Then capture the images from the root of the repository:

    make docs-screenshots

The browser is Chromium: install it once with
``uvx --from playwright playwright install chromium``.

The images go to ``docs/docs/_static/screenshots/<frontend>/<name>.png``. The
script logs in to capture the forms of the editors and the registration desk. It
creates one page with blocks and some registrations of invented people, and
deletes them at the end. Never run it against a site with real registrations.

``--only`` limits the run to the names that start with one of its values, as in
``--only blocks/schedule,talk``.
"""

import argparse
import io
import json
import sys
import urllib.error
import urllib.request
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from PIL import Image
from playwright.sync_api import Browser, Locator, Page, sync_playwright

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "docs" / "docs" / "_static" / "screenshots"
WIDTH = 1280
NARROW = 390
# A page is captured down to its end, and never further than this
MAX_HEIGHT = 1400
MIN_HEIGHT = 480
PADDING = 16

DEMO = "docs-captures"
LINK = [{"@id": "/sponsor-us", "title": "Sponsor Us"}]


def _listing(headline: str, types: list[str], sort_on: str) -> dict[str, Any]:
    """Return a Listing block with the Grid variation.

    :param headline: The heading of the block.
    :param types: The portal types that it lists.
    :param sort_on: The index that orders the items.
    :returns: The data of the block.
    """
    return {
        "@type": "listing",
        "variation": "grid",
        "headline": headline,
        "headlineTag": "h2",
        "querystring": {
            "query": [
                {
                    "i": "portal_type",
                    "o": "plone.app.querystring.operation.selection.any",
                    "v": types,
                }
            ],
            "sort_on": sort_on,
            "sort_order": "ascending",
        },
    }


# The pages with one block that the script creates, by their id
BLOCK_PAGES: dict[str, dict[str, Any]] = {
    "wall": {"@type": "sponsorsShowcaseBlock", "title": "Our sponsors", "href": LINK},
    "featured": {
        "@type": "sponsorsShowcaseBlock",
        "title": "Our sponsors",
        "layout": "featured",
    },
    "strip": {
        "@type": "sponsorsShowcaseBlock",
        "title": "Thanks to our sponsors",
        "layout": "strip",
        "href": LINK,
    },
    "presenters": _listing("Our presenters", ["Presenter"], "sortable_title"),
    "sessions": _listing(
        "The sessions", ["Keynote", "OpenSpace", "Talk", "Training"], "start"
    ),
}

# Invented people, the transitions that each registration goes through
PEOPLE: list[tuple[str, str, list[str]]] = [
    ("Ada", "Example", []),
    ("Bento", "Sample", ["confirm"]),
    ("Clara", "Fixture", ["confirm", "check_in"]),
    ("Davi", "Placeholder", ["confirm"]),
    ("Elena", "Mockup", ["cancel"]),
]


@dataclass
class Shot:
    """One image, captured in both frontends."""

    name: str
    path: str
    #: The element to capture; without one, the page.
    target: str | None = None
    #: What to do on the page before the capture.
    before: Callable[[Page], None] | None = None
    login: bool = False
    width: int = WIDTH


@dataclass
class Form:
    """The settings of one block, in the sidebar of the editor."""

    name: str
    path: str
    block: str
    #: The class of the block in the page, which finds it in the Aurora editor.
    css: str


def _open_registration(page: Page) -> None:
    """Open the registration form of the block.

    :param page: The page with the block.
    """
    page.get_by_role("button", name="Register", exact=True).first.click()
    page.get_by_label("First name").wait_for()


PAGES = [
    Shot("home", "/"),
    Shot("schedule", "/schedule"),
    Shot("schedule-day", "/schedule/2025-08-01"),
    Shot("presenters", "/presenters"),
    Shot("presenter", "/presenters/erico-andrei"),
    Shot("presenter-without-photo", "/presenters/lia-monteiro"),
    Shot("talk", "/schedule/2025-08-01/pytest-plone"),
    Shot("training", "/schedule/2025-07-31/installing-and-deploying-plone"),
    Shot("open-space", "/schedule/2025-08-01/testing-open-space"),
    Shot("lightning-talks", "/schedule/2025-08-02/lightning-talks"),
    Shot("slot", "/schedule/2025-07-31/registration"),
    Shot("break", "/schedule/2025-07-31/lunch"),
    Shot("sponsors", "/sponsor-us"),
    Shot("sponsor-level", "/sponsor-us/gold"),
    Shot("sponsor", "/sponsor-us/gold/simples-consultoria"),
    Shot("registration", "/registration"),
    Shot(
        "registration-desk",
        "/registration/manage-registrations",
        target="main",
        login=True,
    ),
    Shot("attendee", "{attendee}", target="main", login=True),
]

BLOCKS = [
    Shot("blocks/schedule", "/schedule", ".block.schedule"),
    Shot("blocks/schedule-presenters", "/schedule/2025-08-02", ".block.schedule"),
    Shot(
        "blocks/schedule-presenters-narrow",
        "/schedule/2025-08-02",
        ".block.schedule",
        width=NARROW,
    ),
    Shot("blocks/event-registration", "/registration", ".block.registration"),
    Shot(
        "blocks/event-registration-form",
        "/registration",
        "[role=dialog]",
        before=_open_registration,
    ),
    Shot("blocks/sponsors-showcase-wall", f"/{DEMO}/wall", ".block.sponsors"),
    Shot("blocks/sponsors-showcase-featured", f"/{DEMO}/featured", ".block.sponsors"),
    Shot("blocks/sponsors-showcase-strip", f"/{DEMO}/strip", ".block.sponsors"),
    Shot("blocks/sponsor-level", "/sponsor-us/gold", ".block.sponsorLevelBlock"),
    Shot("blocks/level-benefits", "/sponsor-us/gold", ".block.benefits"),
    Shot("blocks/level-comparison", "/sponsor-us", ".block.levelComparison"),
    Shot(
        "blocks/level-comparison-narrow",
        "/sponsor-us",
        ".block.levelComparison",
        width=NARROW,
    ),
    Shot(
        "blocks/listing-grid-presenters",
        f"/{DEMO}/presenters",
        ".block.listing, .block-listing",
    ),
    Shot(
        "blocks/listing-grid-sessions",
        f"/{DEMO}/sessions",
        ".block.listing, .block-listing",
    ),
]

FORMS = [
    Form("blocks/schedule-settings", "/schedule", "scheduleBlock", "schedule"),
    Form(
        "blocks/event-registration-settings",
        "/registration",
        "eventRegistration",
        "registration",
    ),
    Form(
        "blocks/sponsors-showcase-settings",
        f"/{DEMO}/wall",
        "sponsorsShowcaseBlock",
        "sponsors",
    ),
    Form(
        "blocks/sponsor-level-settings",
        "/sponsor-us/gold",
        "sponsorLevelBlock",
        "sponsorLevelBlock",
    ),
    Form(
        "blocks/level-benefits-settings",
        "/sponsor-us/gold",
        "levelBenefitsBlock",
        "benefits",
    ),
    Form(
        "blocks/level-comparison-settings",
        "/sponsor-us",
        "levelComparisonBlock",
        "levelComparison",
    ),
    Form(
        "blocks/listing-grid-settings",
        f"/{DEMO}/presenters",
        "listing",
        "techeventGrid",
    ),
]

FRONTENDS = ("volto", "aurora")


class Site:
    """The REST API of the demo site, as its administrator."""

    def __init__(self, url: str, user: str, password: str) -> None:
        """Log in.

        :param url: The URL of the Plone site.
        :param user: The login name of an administrator.
        :param password: The password.
        """
        self.url = url.rstrip("/")
        self.user, self.password = user, password
        self.token = ""
        login = {"login": user, "password": password}
        self.token = self.call("POST", "/@login", login)["token"]

    def call(
        self, method: str, path: str, data: Any = None, *, anonymous: bool = False
    ) -> Any:
        """Send a request, and return the data of the answer.

        :param method: The HTTP method.
        :param path: The path, from the site.
        :param data: The body of the request.
        :param anonymous: Send it as a visitor.
        :returns: The parsed JSON, or ``None`` for an empty answer.
        """
        headers = {"Accept": "application/json", "Content-Type": "application/json"}
        if self.token and not anonymous:
            headers["Authorization"] = f"Bearer {self.token}"
        body = json.dumps(data).encode() if data is not None else None
        request = urllib.request.Request(
            self.url + path, data=body, headers=headers, method=method
        )
        with urllib.request.urlopen(request, timeout=60) as response:
            content = response.read()
        return json.loads(content) if content else None

    def exists(self, path: str) -> bool:
        """Tell whether an item exists.

        :param path: The path of the item.
        :returns: ``True`` if the site has it.
        """
        try:
            self.call("GET", path)
        except urllib.error.HTTPError as error:
            if error.code == 404:
                return False
            raise
        return True

    def create_page(self, parent: str, name: str, block: dict | None) -> None:
        """Create a published page, with the same block for both frontends.

        :param parent: The path of the container.
        :param name: The id of the page.
        :param block: The data of its only block.
        """
        data: dict[str, Any] = {
            "@type": "Document",
            "id": name,
            "title": name.capitalize(),
            "exclude_from_nav": True,
        }
        if block:
            title = {
                "type": "title",
                "blockWidth": "default",
                "children": [{"text": data["title"]}],
            }
            node = {
                **block,
                "type": "ploneBlock",
                "blockWidth": "default",
                "children": [{"text": ""}],
            }
            data["blocks"] = {
                "title": {"@type": "title"},
                "block": block,
                "main": {"@type": "plate", "value": [title, node]},
            }
            data["blocks_layout"] = {"items": ["title", "block"]}
        self.call("POST", parent or "/", data)
        self.call("POST", f"{parent}/{name}/@workflow/publish", {})

    def register(self, paths: list[str]) -> None:
        """Register the invented people.

        :param paths: Takes the path of each registration, as it is made.
        """
        if self.call("GET", "/registration/@search?portal_type=Attendee")[
            "items_total"
        ]:
            raise RuntimeError(
                "The site has registrations, which the images would show. "
                "Use a new demo site."
            )
        for first, last, transitions in PEOPLE:
            person = {
                "first_name": first,
                "last_name": last,
                "email": f"{first.lower()}@example.org",
            }
            # The answer to an anonymous registration has no code: the organizers' listing has it
            self.call("POST", "/@registration", person, anonymous=True)
            path = f"/registration/{self.code_of(person['email'])}"
            paths.append(path)
            for transition in transitions:
                self.call("POST", f"{path}/@workflow/{transition}", {})

    def code_of(self, email: str) -> str:
        """Return the registration code of a registration, from the organizers' listing.

        :param email: The email address of the registration.
        :returns: Its code.
        """
        listing = self.call("GET", "/registration/@attendees")["items"]
        return next(item["code"] for item in listing if item["email"] == email)

    def unlock(self, path: str) -> None:
        """Remove the lock that an editor left on an item.

        :param path: The path of the item.
        """
        self.call("DELETE", f"{path}/@lock", {"force": True})


def save(png: bytes, frontend: str, name: str) -> None:
    """Write an image with a palette, which makes it about half as large.

    :param png: The image, as the browser captured it.
    :param frontend: The name of the frontend.
    :param name: The name of the image, without its extension.
    """
    target = OUTPUT / frontend / f"{name}.png"
    target.parent.mkdir(parents=True, exist_ok=True)
    image = Image.open(io.BytesIO(png)).convert("RGB")
    if image.convert("L").getextrema()[0] > 200:
        raise RuntimeError(f"{frontend}: {name} is blank")
    # The second pass keeps the small colored parts, such as a logo
    palette = image.quantize(256, kmeans=2, dither=Image.Dither.NONE)
    palette.save(target, optimize=True)
    size = target.stat().st_size // 1024
    print(f"{frontend}: {name}.png {image.width}x{image.height} {size} kB", flush=True)


def go(page: Page, url: str) -> None:
    """Open a page, and wait until its blocks have their data.

    :param page: The browser page.
    :param url: The address.
    """
    response = page.goto(url, wait_until="networkidle")
    status = response.status if response else None
    if status != 200:
        raise RuntimeError(f"{url} answered {status}")
    page.wait_for_function(
        "!document.body.innerText.includes('Loading')", timeout=20000
    )
    # The development server of Aurora adds a button to every page
    page.add_style_tag(
        content=".tanstack_devtools, [aria-label='Open TanStack Devtools'] { display: none !important; }"
    )
    page.evaluate("document.fonts.ready")
    page.wait_for_timeout(500)


def crop(page: Page, element: Locator) -> bytes:
    """Capture an element, with some space around it.

    :param page: The browser page.
    :param element: The element.
    :returns: The image.
    """
    element.scroll_into_view_if_needed()
    page.wait_for_timeout(300)
    # Back to the top, where the sticky rows of the schedule are in their place
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(300)
    box = element.bounding_box()
    if not box or not box["height"]:
        raise RuntimeError(f"{page.url}: {element} has no size")
    scroll = page.evaluate("[window.scrollX, window.scrollY]")
    left = max(0, box["x"] + scroll[0] - PADDING)
    top = max(0, box["y"] + scroll[1] - PADDING)
    total = page.evaluate("document.documentElement.clientWidth")
    clip = {
        "x": left,
        "y": top,
        "width": min(total - left, box["width"] + 2 * PADDING),
        "height": min(MAX_HEIGHT, box["height"] + 2 * PADDING),
    }
    return page.screenshot(clip=clip, full_page=True)


def capture_shot(page: Page, base: str, shot: Shot, path: str) -> bytes:
    """Capture a page, or an element of it.

    :param page: The browser page.
    :param base: The address of the frontend.
    :param shot: What to capture.
    :param path: The path of the page.
    :returns: The image.
    """
    page.set_viewport_size({"width": shot.width, "height": 900})
    go(page, base + path)
    if shot.before:
        shot.before(page)
        page.wait_for_timeout(500)
    if shot.target == "[role=dialog]":
        return page.get_by_role("dialog").first.screenshot()
    if shot.target:
        element = page.locator(shot.target).first
        # Volto scrolls an element, not the window, for who is logged in
        return element.screenshot() if shot.login else crop(page, element)
    height = page.evaluate("document.documentElement.scrollHeight")
    height = max(MIN_HEIGHT, min(MAX_HEIGHT, height))
    clip = {"x": 0, "y": 0, "width": shot.width, "height": height}
    return page.screenshot(clip=clip, full_page=True)


def open_editor(page: Page, base: str, frontend: str, path: str) -> None:
    """Open the edit form of an item.

    :param page: The browser page, logged in.
    :param base: The address of the frontend.
    :param frontend: The name of the frontend.
    :param path: The path of the item.
    """
    page.set_viewport_size({"width": WIDTH, "height": 1400})
    path = path.rstrip("/")
    page.goto(
        f"{base}/@@edit{path}" if frontend == "aurora" else f"{base}{path}/edit",
        wait_until="networkidle",
    )
    page.wait_for_timeout(1500)


def capture_form(page: Page, base: str, frontend: str, form: Form) -> bytes:
    """Select a block in the editor, and capture its settings in the sidebar.

    :param page: The browser page, logged in.
    :param base: The address of the frontend.
    :param frontend: The name of the frontend.
    :param form: The block.
    :returns: The image.
    """
    open_editor(page, base, frontend, form.path)
    if frontend == "volto":
        block = page.locator(f".block-editor-{form.block}")
        sidebar = page.locator("#sidebar-properties")
    else:
        block = page.locator("main [data-slate-void]").filter(
            has=page.locator(f".{form.css}")
        )
        sidebar = page.locator("aside#sidebar")
    # On the corner, so the click doesn't land on a link or a button
    block.first.click(position={"x": 6, "y": 6})
    sidebar.locator("input").first.wait_for()
    page.wait_for_timeout(1000)
    # Aurora closes the groups of settings at first
    for group in sidebar.get_by_role("button", name="CTA", expanded=False).all():
        group.click()
        page.wait_for_timeout(500)
    return crop_form(page, sidebar)


def crop_form(page: Page, sidebar: Locator) -> bytes:
    """Capture a sidebar down to its last field.

    :param page: The browser page.
    :param sidebar: The sidebar, which is as tall as the window.
    :returns: The image.
    """
    box = sidebar.bounding_box()
    if not box:
        raise RuntimeError(f"{page.url}: the sidebar does not show")
    bottom = sidebar.evaluate(
        """(root) => Math.max(...[...root.querySelectorAll(
          'input, label, p, button, h2, h3, .help, .field, [role=radio]'
        )].map((e) => e.getBoundingClientRect())
          .filter((r) => r.width > 1 && r.height > 1)
          .map((r) => r.bottom))"""
    )
    clip = {
        "x": box["x"],
        "y": box["y"],
        "width": box["width"],
        "height": min(box["height"], bottom - box["y"] + PADDING),
    }
    return page.screenshot(clip=clip)


def capture_event_days(page: Page, base: str, frontend: str) -> bytes:
    """Capture the field that chooses the days of a Schedule block.

    :param page: The browser page, logged in.
    :param base: The address of the frontend.
    :param frontend: The name of the frontend.
    :returns: The image.
    """
    capture_form(page, base, frontend, FORMS[0])
    if frontend == "volto":
        page.locator(".field-wrapper-filterByDay .react-select__control").click()
        page.wait_for_timeout(500)
        field = page.locator("#sidebar-properties")
        return crop_form(page, field)
    checkbox = page.get_by_role("checkbox").first
    field = page.locator("aside#sidebar [role=group]").filter(has=checkbox).last
    return crop(page, field)


def capture_grid(page: Page, base: str, frontend: str) -> bytes:
    """Capture the list of tracks of the event settings, with one row open.

    :param page: The browser page, logged in.
    :param base: The address of the frontend.
    :param frontend: The name of the frontend.
    :returns: The image.
    """
    open_editor(page, base, frontend, "/")
    if frontend == "aurora":
        for tab in ("Metadata", "Event Settings"):
            page.get_by_role("tab", name=tab).click()
            page.wait_for_timeout(800)
    grid = page.locator(
        ".object-list-widget.datagrid, [data-slot=data-grid-list]"
    ).filter(has=page.locator(".techeventRow-title", has_text="Developers"))
    row = grid.first.locator(".techeventRow-title", has_text="Developers")
    if row.get_attribute("aria-expanded") == "false":
        row.click()
    page.wait_for_timeout(500)
    # The editors scroll an element of their own, not the window
    return grid.first.screenshot()


WIDGETS: dict[str, tuple[str, Callable[[Page, str, str], bytes]]] = {
    "widgets/event-days": ("/schedule", capture_event_days),
    "widgets/data-grid-list": ("", capture_grid),
}


def log_in(page: Page, base: str, site: Site) -> None:
    """Log in to a frontend with its own form.

    :param page: The browser page.
    :param base: The address of the frontend.
    :param site: The site, with the credentials.
    """
    page.goto(f"{base}/login", wait_until="networkidle")
    page.locator("input[name=username], input[name=login]").first.fill(site.user)
    page.locator("input[name=password]").fill(site.password)
    page.keyboard.press("Enter")
    page.wait_for_url(lambda url: "/login" not in url)
    page.wait_for_load_state("networkidle")


def capture(
    browser: Browser,
    base: str,
    frontend: str,
    site: Site,
    attendee: str,
    only: list[str],
) -> int:
    """Capture every image of one frontend.

    :param browser: The browser.
    :param base: The address of the frontend.
    :param frontend: The name of the frontend.
    :param site: The demo site.
    :param attendee: The path of a registration.
    :param only: The starts of the names to capture; every name when empty.
    :returns: The number of images.
    """

    def wanted(name: str) -> bool:
        return not only or any(name.startswith(start) for start in only)

    context: dict[str, Any] = {
        "viewport": {"width": WIDTH, "height": 900},
        "reduced_motion": "reduce",
        # The pages show the times of the event in the time zone of the visitor
        "timezone_id": "America/Sao_Paulo",
        "locale": "en-US",
    }
    public = browser.new_context(**context).new_page()
    editor = browser.new_context(**context).new_page()
    log_in(editor, base, site)
    count = 0
    for shot in PAGES + BLOCKS:
        if wanted(shot.name):
            page = editor if shot.login else public
            path = shot.path.format(attendee=attendee)
            save(capture_shot(page, base, shot, path), frontend, shot.name)
            count += 1
    for form in FORMS:
        if wanted(form.name):
            save(capture_form(editor, base, frontend, form), frontend, form.name)
            editor.goto("about:blank")
            site.unlock(form.path)
            count += 1
    for name, (path, function) in WIDGETS.items():
        if wanted(name):
            save(function(editor, base, frontend), frontend, name)
            editor.goto("about:blank")
            site.unlock(path)
            count += 1
    return count


def capture_site(
    browser: Browser, base: str, frontend: str, site: Site, only: list[str]
) -> int:
    """Create the content that the images need, capture them, and clean up.

    :param browser: The browser.
    :param base: The address of the frontend.
    :param frontend: The name of the frontend.
    :param site: The demo site of the frontend.
    :param only: The starts of the names to capture; every name when empty.
    :returns: The number of images.
    """
    if site.exists(f"/{DEMO}"):
        raise RuntimeError(f"The site already has /{DEMO}: delete it first")
    attendees: list[str] = []
    try:
        site.register(attendees)
        site.create_page("", DEMO, None)
        for name, block in BLOCK_PAGES.items():
            site.create_page(f"/{DEMO}", name, block)
        return capture(browser, base, frontend, site, attendees[2], only)
    finally:
        for path in [*attendees, f"/{DEMO}"]:
            if site.exists(path):
                site.call("DELETE", path)


def main(argv: list[str] | None = None) -> int:
    """Capture the images of both frontends.

    :param argv: The arguments of the command.
    :returns: The exit code.
    """
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument("--volto-url", default="http://localhost:3000")
    parser.add_argument("--aurora-url", default="http://localhost:3100")
    parser.add_argument("--volto-api-url", default="http://localhost:8080/volto")
    parser.add_argument("--aurora-api-url", default="http://localhost:8080/aurora")
    parser.add_argument("--user", default="admin")
    parser.add_argument("--password", default="admin")
    parser.add_argument("--only", default="", help="Starts of names, with commas")
    args = parser.parse_args(argv)
    urls = {"volto": args.volto_url, "aurora": args.aurora_url}
    apis = {"volto": args.volto_api_url, "aurora": args.aurora_api_url}
    only = [name for name in args.only.split(",") if name]
    total = 0
    with sync_playwright() as playwright:
        # The Aurora pages read the REST API from the browser, on another port
        browser = playwright.chromium.launch(args=["--disable-web-security"])
        for frontend in FRONTENDS:
            site = Site(apis[frontend], args.user, args.password)
            base = urls[frontend].rstrip("/")
            total += capture_site(browser, base, frontend, site, only)
        browser.close()
    print(f"captured {total} screenshots")
    return 0


if __name__ == "__main__":
    sys.exit(main())
