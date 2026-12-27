"""Compare the reference pages of the blocks and of the CSS with the code."""

import json
import re
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "docs" / "extensions"))

import blocks

REFERENCE = ROOT / "docs" / "docs" / "reference"
STYLES = ROOT / "packages" / "techevent" / "styles"
FACTS = blocks.read_facts()
DOCS = blocks.read_docs()
NAMES = sorted({name for facts in FACTS.values() for name in facts})
PAGES = {
    path: path.read_text(encoding="utf-8")
    for path in sorted((REFERENCE / "blocks").glob("*.md"))
}


def directives(text: str, name: str) -> list[str]:
    """Return the arguments of each use of a directive in a page.

    :param text: The page.
    :param name: The name of the directive.
    :returns: The arguments.
    """
    return re.findall(rf"^`{{3,}}\{{{name}\}} (\S+)$", text, re.MULTILINE)


def page_of(block: str) -> str:
    """Return the page of a block.

    :param block: The name of the block.
    :returns: The text of its page.
    """
    found = [t for t in PAGES.values() if block in directives(t, "block-summary")]
    assert len(found) == 1, f"{block} needs one page in docs/docs/reference/blocks"
    return found[0]


def test_population():
    """There is something to compare."""
    assert len(NAMES) >= 7
    assert set(FACTS["volto"]) == set(FACTS["aurora"])


@pytest.mark.parametrize("block", NAMES)
def test_page(block: str):
    """Each registered block has a page, with its settings and its data."""
    text = page_of(block)
    assert directives(text, "block-examples") == [block]
    if any(facts[block]["settings"] for facts in FACTS.values()):
        assert directives(text, "block-settings") == [block]


@pytest.mark.parametrize("frontend", FACTS)
@pytest.mark.parametrize("block", NAMES)
def test_screenshots(block: str, frontend: str):
    """The page shows the block and its settings, in each add-on."""
    names = directives(page_of(block), "screenshots")
    forms = [name for name in names if name.endswith("-settings")]
    assert forms, f"the page of {block} has no image of its settings"
    assert set(names) - set(forms), f"the page of {block} has no image of the block"
    folder = blocks.IMAGES / frontend
    missing = [name for name in names if not (folder / f"{name}.png").is_file()]
    assert not missing, f"no {frontend} image: {missing}. Run make docs-screenshots"


@pytest.mark.parametrize("frontend", FACTS)
@pytest.mark.parametrize("block", NAMES)
def test_settings(block: str, frontend: str):
    """The docs of the block, which its page shows, explain each setting."""
    registered = set(FACTS[frontend][block]["settings"])
    explained = set(DOCS[block][frontend].settings)
    assert explained == registered


def test_images_are_used():
    """Each image is in a page, and each frontend has the same ones."""
    used = {
        name
        for path in (ROOT / "docs" / "docs").rglob("*.md")
        for name in directives(path.read_text(encoding="utf-8"), "screenshots")
    }
    for frontend in FACTS:
        folder = blocks.IMAGES / frontend
        images = {
            str(path.relative_to(folder).with_suffix(""))
            for path in folder.rglob("*.png")
        }
        assert images == used


def css_table(text: str) -> dict[str, str]:
    """Return the second column of each table row about a property.

    :param text: A part of the page.
    :returns: The cells, by the name of the property.
    """
    return dict(
        re.findall(r"^\| `(--techevent-[\w-]+)` \| (.+?) \|", text, re.MULTILINE)
    )


def css_values() -> dict[str, set[str]]:
    """Return the properties that the stylesheets read, with their fallbacks.

    :returns: The fallbacks, by the name of the property.
    """
    found: dict[str, set[str]] = {}
    for path in STYLES.glob("*.css"):
        text = re.sub(
            r"/\*.*?\*/", "", path.read_text(encoding="utf-8"), flags=re.DOTALL
        )
        text = re.sub(r"\s+", " ", text)
        for match in re.finditer(r"var\( ?(--techevent-[\w-]+),? ?", text):
            # The fallback ends at the bracket that closes this `var(`
            end, depth = match.end(), 1
            while depth:
                depth += {"(": 1, ")": -1}.get(text[end], 0)
                end += 1
            fallback = text[match.end() : end - 1].replace("( ", "(").strip()
            found.setdefault(match[1], set()).add(fallback)
    return found


def test_css_properties():
    """The page has every property, and no other, with the right default."""
    page = (REFERENCE / "css-properties.md").read_text(encoding="utf-8")
    current, old = page.split("## Old names")
    documented, renamed = css_table(current), css_table(old)
    values = css_values()
    assert (len(documented), len(renamed)) == (27, 13)
    # The add-ons set this one for the themes, and read it nowhere
    assert set(values) | {"--techevent-on-track-color"} == {*documented, *renamed}
    for name, new in renamed.items():
        read = any(f"var({name}" in value for value in values[new.strip("`")])
        assert read, f"{name} is not a fallback of {new}"
    for name, default in documented.items():
        if name.startswith("--techevent-sponsor-width"):
            continue
        value = re.match(r"`([^`]+)`", default)
        if value and "track" not in name:
            fallbacks = " ".join(values[name])
            assert value[1] in fallbacks, f"{name} has {fallbacks}, not {value[1]}"


def test_facts_match_the_docs_folder():
    """The facts of both add-ons are JSON files with the same blocks."""
    files = sorted(path.stem for path in blocks.DATA.glob("*.json"))
    assert files == ["aurora", "volto"]
    for path in blocks.DATA.glob("*.json"):
        assert json.loads(path.read_text(encoding="utf-8"))
