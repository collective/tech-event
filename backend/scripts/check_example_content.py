"""Refuse an exported folder of example content that holds registrations of people.

The registration desk is part of the example content, but the registrations
made on it are not: they hold the names and the email addresses of people.
The export target runs this check before it replaces a folder, so that a
folder never receives a registration. It also refuses an export whose site
root is not the root of the site that was exported.

Usage: ``python check_example_content.py <export folder> <site id>``
Exit status 1 names each item that the check refuses.
"""

from pathlib import Path

import json
import sys

#: The portal types of the registrations of people.
REGISTRATION_TYPES = frozenset({"Attendee"})


def registrations(export: Path) -> list[str]:
    """List the registrations in an export.

    :param export: The export folder.
    :returns: The `@id` of each registration.
    """
    found = []
    for data_file in sorted((export / "content").glob("*/data.json")):
        item = json.loads(data_file.read_text(encoding="utf-8"))
        if item.get("@type") in REGISTRATION_TYPES:
            found.append(item.get("@id", data_file.parent.name))
    return found


def site_root_id(export: Path) -> str:
    """Return the `@id` of the site root in an export.

    :param export: The export folder.
    :returns: The `@id`, such as `/volto`.
    """
    root = json.loads((export / "content" / "plone_site_root" / "data.json").read_text(encoding="utf-8"))
    return root.get("@id", "")


if __name__ == "__main__":
    export_folder = Path(sys.argv[1])
    site_id = sys.argv[2]
    refused = registrations(export_folder)
    for item_id in refused:
        print(f"refused: a registration is in the export: {item_id}", file=sys.stderr)
    root = site_root_id(export_folder)
    if root != f"/{site_id}":
        print(f"refused: the site root is {root!r}, not /{site_id}", file=sys.stderr)
        refused.append(root)
    if refused:
        sys.exit(1)
    print("export checked")
