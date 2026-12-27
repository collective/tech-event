"""Sphinx extension that draws the tables of the upgrade guide.

The facts are in ``docs/upgrades/upgrades.json``, in the format of
``upgrades.schema.json`` beside it. The build publishes both files, and the
directives of this module make the tables of the pages from them, so the page
and the file can't disagree.
"""

from docutils import nodes
from docutils.parsers.rst import directives
from jsonschema import Draft202012Validator
from pathlib import Path
from sphinx.application import Sphinx
from sphinx.errors import ExtensionError
from sphinx.util.docutils import SphinxDirective
from typing import Any
from typing import ClassVar

import json


FOLDER = Path(__file__).parent.parent / "upgrades"
DATA = FOLDER / "upgrades.json"
SCHEMA = FOLDER / "upgrades.schema.json"

#: Kinds whose values are text, and not names in the code.
PLAIN_KINDS = {"requirement"}


def load() -> dict[str, Any]:
    """Read the upgrade data, and check it against its schema.

    :returns: The upgrade data.
    :raises ExtensionError: When the data doesn't follow the schema.
    """
    data = json.loads(DATA.read_text(encoding="utf-8"))
    schema = json.loads(SCHEMA.read_text(encoding="utf-8"))
    errors = [
        f"{error.json_path}: {error.message}"
        for error in Draft202012Validator(schema).iter_errors(data)
    ]
    if errors:
        raise ExtensionError(f"{DATA.name} is not valid:\n" + "\n".join(errors))
    return data


def _name(value: str | None, plain: bool, empty: str) -> str:
    """Return a name as Markdown.

    :param value: The name, or None.
    :param plain: Whether the value is text, and not a name in the code.
    :param empty: The text for None.
    :returns: The Markdown of a cell.
    """
    if value is None:
        return empty
    return value if plain or "`" in value else f"`{value}`"


class TableDirective(SphinxDirective):
    """Base of the directives, which make a table from rows of Markdown."""

    def table(self, header: list[str], rows: list[list[str]]) -> list[nodes.Node]:
        """Return the nodes of a table.

        :param header: The titles of the columns.
        :param rows: The Markdown of the cells of each row.
        :returns: The nodes of the table.
        """
        for path in (DATA, SCHEMA):
            self.env.note_dependency(str(path))
        lines = [
            "| " + " | ".join(cell.replace("|", "\\|") for cell in row) + " |"
            for row in [header, ["---"] * len(header), *rows]
        ]
        content = self.parse_text_to_nodes("\n".join(lines))
        for node in content:
            node["classes"].append("upgrades")
        return content


class UpgradeProfiles(TableDirective):
    """``upgrade-profiles``: the version of each profile, before and after."""

    def run(self) -> list[nodes.Node]:
        """Return the table of the profiles.

        :returns: The nodes of the table.
        """
        data = load()
        return self.table(
            ["Profile", "ID", f"In {data['baseline']}", "After the upgrade"],
            [
                [
                    f"**{profile['title']}**",
                    f"`{profile['id']}`",
                    profile["baseline_version"],
                    profile["version"],
                ]
                for profile in data["profiles"]
            ],
        )


class UpgradeChanges(TableDirective):
    """``upgrade-changes``: the changes of one kind, or of several."""

    option_spec: ClassVar[dict[str, Any]] = {
        "kind": directives.unchanged_required,
        "change": directives.unchanged,
    }

    def run(self) -> list[nodes.Node]:
        """Return the table of the changes that the options select.

        :returns: The nodes of the table.
        :raises ExtensionError: When no change has that kind.
        """
        kinds = self.options["kind"].split()
        wanted = self.options.get("change", "").split()
        changes = [
            change
            for change in load()["changes"]
            if change["kind"] in kinds and (not wanted or change["change"] in wanted)
        ]
        if not changes:
            raise ExtensionError(f"No change in {DATA.name} for {self.options}")
        only_new = all(change["change"] == "added" for change in changes)
        steps = kinds == ["upgrade-step"]
        columns = [
            ("subject", "Profile" if steps else "What"),
            ("old", "Before"),
            ("new", "Version" if steps else "Name" if only_new else "After"),
        ]
        used = [
            (key, title) for key, title in columns if any(c.get(key) for c in changes)
        ]
        rows: list[list[str]] = []
        for change in changes:
            plain = change["kind"] in PLAIN_KINDS
            new = change["new"]
            cells = {
                "subject": _name(change.get("subject"), plain, ""),
                "old": _name(change["old"], plain, "New"),
                "new": "The same name"
                if new == change["old"]
                else _name(new, plain, "Removed"),
            }
            action = change["action"]
            if change.get("old_name_works"):
                action += " The old name stops working in the next release."
            row = [cells[key] for key, _ in used] + [action]
            same = next((other for other in rows if other[1:] == row[1:]), None)
            if change["old"] and same:
                # Names with the same replacement and the same reason share a row
                same[0] += f" {row[0]}"
            else:
                rows.append(row)
        last = "What it does" if only_new else "What to do"
        return self.table([title for _, title in used] + [last], rows)


class UpgradeSchema(TableDirective):
    """``upgrade-schema``: the fields of the file, or of one of its objects."""

    optional_arguments = 1

    def run(self) -> list[nodes.Node]:
        """Return the table of the fields.

        :returns: The nodes of the table.
        """
        schema = json.loads(SCHEMA.read_text(encoding="utf-8"))
        if self.arguments:
            schema = schema["$defs"][self.arguments[0]]
        rows = []
        for name, field in schema["properties"].items():
            text = field["description"]
            if "enum" in field:
                text += " One of " + ", ".join(f"`{v}`" for v in field["enum"]) + "."
            if "const" in field:
                text += f" Now `{field['const']}`."
            always = "Yes" if name in schema["required"] else "No"
            rows.append([f"`{name}`", always, text])
        return self.table(["Field", "Always present", "Meaning"], rows)


def setup(app: Sphinx) -> dict[str, Any]:
    """Register the directives, and publish the data beside the pages.

    :param app: The Sphinx application.
    :returns: The metadata of the extension.
    """
    app.add_directive("upgrade-profiles", UpgradeProfiles)
    app.add_directive("upgrade-changes", UpgradeChanges)
    app.add_directive("upgrade-schema", UpgradeSchema)
    app.connect(
        "config-inited",
        lambda _app, config: config.html_extra_path.extend([str(DATA), str(SCHEMA)]),
    )
    return {"parallel_read_safe": True, "parallel_write_safe": True}
