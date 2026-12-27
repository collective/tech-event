"""Directives for the reference pages of the blocks.

The settings and the examples of a block come from the files that the add-ons
use, so a page can't disagree with them:

- the ``*.block.md`` files, which the ``@blocks-schema`` endpoint serves;
- ``docs/data/blocks/<frontend>.json``, the settings that each add-on registers.
  A test of each add-on fails when its file is out of date.

What both add-ons say shows once. What only one says shows with its name.
"""

import json
import re
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

from docutils import nodes
from sphinx.application import Sphinx
from sphinx.util import logging
from sphinx.util.docutils import SphinxDirective

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / "docs" / "data" / "blocks"
IMAGES = ROOT / "docs" / "docs" / "_static" / "screenshots"
#: Where the blocks of each add-on are, by the name of its frontend.
SOURCES = {
    "volto": ROOT / "packages" / "volto-techevent" / "src" / "components",
    "aurora": ROOT / "packages" / "aurora-techevent" / "components",
}
TYPES = {
    "boolean": "Yes or no",
    "choice": "One of the choices",
    "link": "Link",
    "list": "List",
    "object": "Object",
    "text": "Text",
}

logger = logging.getLogger(__name__)


class BlockDocs:
    """What one add-on says about one block."""

    def __init__(self, path: Path) -> None:
        """Read a ``*.block.md`` file.

        :param path: The path of the file.
        """
        self.path = path
        _, header, body = path.read_text(encoding="utf-8").split("---\n", 2)
        values = dict(re.findall(r"^(\w+): *(\S+)$", header, re.MULTILINE))
        self.name = "/".join(
            values[key] for key in ("block", "variation") if key in values
        )
        intro, *sections = re.split(r"^### (.+)\n", body, flags=re.MULTILINE)
        parts = dict(zip(sections[::2], sections[1::2], strict=True))
        fields = parts.get("Fields", "")
        self.settings: dict[str, str] = dict(
            re.findall(r"^- `(\w+)`: (.+)$", fields, re.MULTILINE)
        )
        #: The paragraphs of the introduction, and the notes below the settings.
        self.intro = _paragraphs(intro)
        self.notes = [p for p in _paragraphs(fields) if not p.startswith("- ")]
        examples = parts.get("Examples", parts.get("Example", ""))
        self.examples: list[str] = re.findall(
            r"```json\n(.*?)\n```", examples, re.DOTALL
        )


def _paragraphs(text: str) -> list[str]:
    """Return the paragraphs of a text, each on one line.

    :param text: The Markdown.
    :returns: The paragraphs.
    """
    parts = (part.strip().replace("\n", " ") for part in text.split("\n\n"))
    return [part for part in parts if part]


def read_docs() -> dict[str, dict[str, BlockDocs]]:
    """Read the files of both add-ons.

    :returns: The docs, by block and by frontend.
    """
    found: dict[str, dict[str, BlockDocs]] = {}
    for frontend, folder in SOURCES.items():
        for path in sorted(folder.rglob("*.block.md")):
            docs = BlockDocs(path)
            found.setdefault(docs.name, {})[frontend] = docs
    return found


def read_facts() -> dict[str, dict[str, Any]]:
    """Read the settings that both add-ons register.

    :returns: The blocks, by frontend.
    """
    return {
        frontend: json.loads((DATA / f"{frontend}.json").read_text(encoding="utf-8"))
        for frontend in SOURCES
    }


def sentences(text: str) -> list[str]:
    """Split a paragraph into its sentences.

    :param text: The paragraph.
    :returns: The sentences.
    """
    return re.split(r"(?<=[.!?]) (?=[A-Z`])", text.strip())


def merge(volto: str, aurora: str) -> str:
    """Merge what both add-ons say, with the name before what only one says.

    :param volto: The paragraph of the Volto add-on.
    :param aurora: The paragraph of the Aurora add-on.
    :returns: One paragraph.
    """
    one, other = sentences(volto), sentences(aurora)
    merged: list[str] = []
    for kind, a, b, c, d in SequenceMatcher(None, one, other, False).get_opcodes():
        if kind == "equal":
            merged += one[a:b]
            continue
        for name, part in (("Volto", one[a:b]), ("Aurora", other[c:d])):
            if part and "".join(part):
                merged.append(f"In {name}: {' '.join(part)}")
    return " ".join(merged)


def _merge_all(one: list[str], other: list[str]) -> list[str]:
    """Merge two lists of paragraphs, one by one.

    :param one: The paragraphs of the Volto add-on.
    :param other: The paragraphs of the Aurora add-on.
    :returns: The merged paragraphs.
    """
    size = max(len(one), len(other))
    one, other = one + [""] * (size - len(one)), other + [""] * (size - len(other))
    return [merge(a, b) for a, b in zip(one, other, strict=True)]


def _default(setting: dict[str, Any]) -> str:
    """Return the default value of a setting, for a table.

    :param setting: The facts of the setting.
    :returns: The Markdown of the cell.
    """
    value = setting.get("default")
    if value in (None, "", []):
        return "Empty"
    return f"`{json.dumps(value)}`" if not isinstance(value, str) else f"`{value}`"


def _cell(values: dict[str, str]) -> str:
    """Return a value for a table, or the one of each add-on when they differ.

    :param values: The values, by frontend.
    :returns: The Markdown of the cell.
    """
    if len(set(values.values())) == 1:
        return next(iter(values.values()))
    return ", ".join(f"{value} ({name.capitalize()})" for name, value in values.items())


class BlockDirective(SphinxDirective):
    """The base of the directives: it knows the data of one block."""

    required_arguments = 1

    def note(self, path: Path) -> None:
        """Build the page again when a file changes.

        :param path: The path of the file.
        """
        self.env.note_dependency(str(path))

    def load(self) -> tuple[dict[str, BlockDocs], dict[str, dict[str, Any]]]:
        """Return what both add-ons say about the block.

        :returns: The docs and the facts, by frontend.
        """
        name = self.arguments[0]
        docs, facts = read_docs().get(name, {}), read_facts()
        if set(docs) != set(SOURCES) or any(
            name not in part for part in facts.values()
        ):
            raise self.error(f"{name} is not a block of both add-ons")
        for frontend, item in docs.items():
            self.note(item.path)
            self.note(DATA / f"{frontend}.json")
        return docs, {frontend: part[name] for frontend, part in facts.items()}

    def render(self, lines: list[str]) -> list[nodes.Node]:
        """Turn Markdown into the nodes of the page.

        :param lines: The lines of Markdown.
        :returns: The nodes.
        """
        return self.parse_text_to_nodes("\n".join(lines))


class BlockSummary(BlockDirective):
    """``block-summary``: what the block does, and what identifies it."""

    def run(self) -> list[nodes.Node]:
        """Return the introduction and a table.

        :returns: The nodes.
        """
        docs, facts = self.load()
        block, _, variation = self.arguments[0].partition("/")
        lines = []
        for paragraph in _merge_all(docs["volto"].intro, docs["aurora"].intro):
            lines += [*sentences(paragraph), ""]
        title = _cell({name: part["title"] for name, part in facts.items()})
        lines += ["| | |", "| --- | --- |"]
        if variation:
            lines += [
                "| Block | Listing |",
                f"| Variation | {title} |",
                f"| Stored as | `@type`: `{block}`, `variation`: `{variation}` |",
            ]
        else:
            lines += [
                f"| Name in the block chooser | {title} |",
                f"| Stored as | `@type`: `{block}` |",
            ]
        return self.render(lines)


class BlockSettings(BlockDirective):
    """``block-settings``: every setting of the block, with its default."""

    def run(self) -> list[nodes.Node]:
        """Return a table of the settings, and the explanation of each one.

        :returns: The nodes.
        """
        docs, facts = self.load()
        settings = {name: part["settings"] for name, part in facts.items()}
        names = list(dict.fromkeys([*settings["volto"], *settings["aurora"]]))
        if not names:
            raise self.error(f"{self.arguments[0]} has no settings")
        rows, texts = [], []
        for name in names:
            where = [frontend for frontend in SOURCES if name in settings[frontend]]
            setting = settings[where[0]][name]
            title = _cell({f: settings[f][name]["title"] for f in where})
            default = _cell({f: _default(settings[f][name]) for f in where})
            only = f" ({where[0].capitalize()} only)" if len(where) == 1 else ""
            rows.append(
                f"| {title}{only} | `{name}` | {TYPES[setting['type']]} | {default} |"
            )
            said = {f: docs[f].settings.get(name) for f in where}
            missing = [frontend for frontend, text in said.items() if not text]
            if missing:
                logger.warning(
                    "%s: %s doesn't explain the setting %s",
                    self.arguments[0],
                    " and ".join(missing),
                    name,
                    location=self.get_location(),
                )
            text = said[where[0]] or ""
            if len(where) == 2:
                text = merge(text, said["aurora"] or "")
            text = text[:1].upper() + text[1:]
            texts += [f"`{name}`", *_definition(sentences(text)), ""]
            if "choices" in setting:
                choices = setting["choices"].items()
                texts[-1:-1] = [
                    "",
                    *(f"  - `{value}`: {label}" for value, label in choices),
                ]
        lines = [
            "| Setting | Stored as | Type | Default |",
            "| --- | --- | --- | --- |",
            *rows,
            "",
            *texts,
        ]
        for paragraph in _merge_all(docs["volto"].notes, docs["aurora"].notes):
            lines += [*sentences(paragraph), ""]
        return self.render(lines)


def _definition(lines: list[str]) -> list[str]:
    """Return the lines of the definition of a term.

    :param lines: The sentences.
    :returns: The Markdown of a definition list.
    """
    return [f"{':' if index == 0 else ' '} {line}" for index, line in enumerate(lines)]


class BlockExamples(BlockDirective):
    """``block-examples``: the data that a page stores for the block."""

    def run(self) -> list[nodes.Node]:
        """Return the examples.

        :returns: The nodes.
        """
        docs, _ = self.load()
        lines: list[str] = []
        volto, aurora = docs["volto"].examples, docs["aurora"].examples
        if volto == aurora:
            groups = {"": volto}
        else:
            groups = {"In Volto:": volto, "In Aurora:": aurora}
        for title, examples in groups.items():
            lines += [title, ""] if title else []
            for example in examples:
                lines += ["```json", *example.splitlines(), "```", ""]
        return self.render(lines)


class Screenshots(BlockDirective):
    """``screenshots``: an image in Volto and in Aurora, in two tabs.

    The argument is the name of the image. The content describes it, for the
    alternative text.
    """

    has_content = True
    final_argument_whitespace = False

    def run(self) -> list[nodes.Node]:
        """Return the tabs.

        :returns: The nodes.
        """
        name = self.arguments[0]
        text = " ".join(self.content).strip()
        if not text:
            raise self.error(f"{name}: describe the image")
        lines = ["::::{tab-set}", ":sync-group: frontend", ""]
        for frontend in SOURCES:
            path = IMAGES / frontend / f"{name}.png"
            if not path.exists():
                raise self.error(f"there is no {frontend} image {name}")
            title = frontend.capitalize()
            lines += [
                f":::{{tab-item}} {title}",
                f":sync: {frontend}",
                "",
                f"```{{image}} /_static/screenshots/{frontend}/{name}.png",
                f":alt: {text}, in {title}",
                "```",
                ":::",
                "",
            ]
        return self.render([*lines, "::::"])


def setup(app: Sphinx) -> dict[str, Any]:
    """Register the directives.

    :param app: The Sphinx application.
    :returns: The metadata of the extension.
    """
    app.add_directive("block-summary", BlockSummary)
    app.add_directive("block-settings", BlockSettings)
    app.add_directive("block-examples", BlockExamples)
    app.add_directive("screenshots", Screenshots)
    return {"parallel_read_safe": True, "parallel_write_safe": True}
