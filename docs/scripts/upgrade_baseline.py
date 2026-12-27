"""Record what a release has, for the tests of the upgrade data.

Run it when the baseline of ``docs/upgrades/upgrades.json`` changes, from any
folder of the repository::

    uv run --script docs/scripts/upgrade_baseline.py 1.0.0b5
"""

# /// script
# requires-python = ">=3.11"
# ///
from pathlib import Path

import json
import re
import subprocess
import sys


DOCS = Path(__file__).parent.parent
sys.path.insert(0, str(DOCS / "extensions"))

from techevent_code import messages  # noqa: E402
from techevent_code import properties  # noqa: E402
from techevent_code import SOURCES  # noqa: E402
from techevent_code import TEMPLATES  # noqa: E402
from techevent_code import VOLTO  # noqa: E402
from techevent_code import volto_names  # noqa: E402


VERSION = re.compile(r"<version>(\w+)</version>")

#: The profiles with upgrade steps, by the end of the path of their metadata.
PROFILES = {
    "techevent/profiles/default/metadata.xml": "collective.techevent:default",
    "users/profiles/default/metadata.xml": "collective.techevent.users:default",
}


def git(*args: str) -> str:
    """Run git in this repository.

    :param args: The arguments of the command.
    :returns: The output of the command.
    """
    return subprocess.run(  # noqa: S603
        ["git", "-C", str(DOCS.parent), *args],  # noqa: S607
        check=True,
        capture_output=True,
        encoding="utf-8",
    ).stdout


def main(tag: str) -> None:
    """Write the baseline of a release.

    :param tag: The tag of the release.
    """
    paths = git("ls-tree", "-r", "--name-only", tag).splitlines()
    names: set[str] = set()
    profiles: dict[str, str] = {}
    volto: dict[str, str] = {}
    texts: dict[str, list[str]] = {}
    dependencies: dict[str, str] = {}
    for path in paths:
        if SOURCES.match(path):
            names |= properties(git("show", f"{tag}:{path}"))
        if VOLTO.match(path):
            volto[path] = git("show", f"{tag}:{path}")
        if path.endswith("packages/volto-techevent/package.json"):
            dependencies = json.loads(git("show", f"{tag}:{path}"))["dependencies"]
        for suffix, package in TEMPLATES.items():
            if path.endswith(suffix):
                texts[package] = sorted(messages(git("show", f"{tag}:{path}")))
        for suffix, profile in PROFILES.items():
            if path.endswith(suffix) and "/demo/" not in path:
                profiles[profile] = VERSION.search(git("show", f"{tag}:{path}"))[1]
    data = {
        "release": tag,
        "profiles": profiles,
        "css_properties": sorted(names),
        "npm_dependencies": dependencies,
        "messages": texts,
        "volto": volto_names(volto),
    }
    target = DOCS / "tests" / "baseline.json"
    target.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    counts = {key: len(value) for key, value in data["volto"].items()}
    print(f"{target.name}: {len(names)} CSS properties, {len(profiles)} profiles")
    print(f"Volto: {counts}, messages: { {k: len(v) for k, v in texts.items()} }")


if __name__ == "__main__":
    main(sys.argv[1])
