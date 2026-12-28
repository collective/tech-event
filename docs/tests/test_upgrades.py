"""Compare ``docs/upgrades/upgrades.json`` with the code of the repository."""

from collections import Counter
from jsonschema import Draft202012Validator
from pathlib import Path
from xml.etree import ElementTree

import json
import pytest
import re
import sys
import tomllib


DOCS = Path(__file__).parent.parent
ROOT = DOCS.parent
sys.path.insert(0, str(DOCS / "extensions"))

from techevent_code import exports  # noqa: E402
from techevent_code import messages  # noqa: E402
from techevent_code import properties  # noqa: E402
from techevent_code import SOURCES  # noqa: E402
from techevent_code import TEMPLATES  # noqa: E402
from techevent_code import VOLTO as VOLTO_FILES  # noqa: E402
from techevent_code import volto_names  # noqa: E402


BACKEND = ROOT / "packages/collective-techevent"
VOLTO = ROOT / "packages/volto-techevent/src"
CORE = ROOT / "packages/techevent"
CORE_NAME = "@plone-collective/techevent/"
GENERICSETUP = "{http://namespaces.zope.org/genericsetup}"

#: The folder of each profile, below the folder of the package.
PROFILES = {
    "collective.techevent:default": "profiles/default",
    "collective.techevent.users:default": "users/profiles/default",
}

#: Classes that are gone from the add-on, but have a name that is too general to
#: tell a theme what to do, or belong to a library or to Volto itself.
GENERAL_CLASSES = {
    "actions-wrapper",
    "align",
    "center",
    "day",
    "drag",
    "error",
    "has--align--left",
    "header",
    "heading",
    "image",
    "materials",
    "react-aria-TabList",
    "react-aria-Tabs",
    "rooms",
    "tab",
    "tabs",
}

#: The old names of the CSS properties that work for one more release.
RENAMED = re.compile(r"^  \['([\w-]+)', '([\w-]+)', '\w+'\],$", re.MULTILINE)


def read_json(path: Path) -> dict:
    """Read a JSON file.

    :param path: The path of the file.
    :returns: The content of the file.
    """
    return json.loads(path.read_text(encoding="utf-8"))


DATA = read_json(DOCS / "upgrades/upgrades.json")
SCHEMA = read_json(DOCS / "upgrades/upgrades.schema.json")
BASELINE = read_json(DOCS / "tests/baseline.json")


def changes(kind: str) -> list[dict]:
    """Return the changes of one kind.

    :param kind: The kind.
    :returns: The changes.
    """
    return [change for change in DATA["changes"] if change["kind"] == kind]


def gone(kind: str) -> list[str]:
    """Return the old names of one kind that do nothing now, without repeats.

    :param kind: The kind.
    :returns: The names, sorted.
    """
    return sorted(
        change["old"]
        for change in changes(kind)
        if change["old"] and change["old"] != change["new"]
    )


def sources(folder: Path) -> dict[str, str]:
    """Return the sources of the frontends below a folder.

    :param folder: The folder.
    :returns: The content of each file, by its path in the repository.
    """
    found = {}
    for path in folder.rglob("*"):
        name = path.relative_to(ROOT).as_posix()
        if (
            SOURCES.match(name)
            and not {"node_modules", "dist"} & set(path.parts)
            and path.is_file()
        ):
            found[name] = path.read_text(encoding="utf-8")
    return found


@pytest.fixture(scope="session")
def frontend_sources() -> dict[str, str]:
    """Return the sources of every frontend package."""
    found = sources(ROOT / "packages")
    assert found
    return found


@pytest.fixture(scope="session")
def volto_text() -> str:
    """Return the sources of the Volto add-on and the core styles, as one text."""
    return "\n".join([
        *sources(VOLTO).values(),
        *sources(CORE / "styles").values(),
    ])


@pytest.fixture(scope="session")
def volto() -> dict:
    """Return the names of the Volto add-on that a project can use."""
    files = {
        path.relative_to(ROOT).as_posix(): path
        for path in VOLTO.rglob("*")
        if path.is_file()
    }
    names = volto_names({
        name: path.read_text(encoding="utf-8")
        for name, path in files.items()
        if VOLTO_FILES.match(name)
    })
    assert names["modules"]
    return names


@pytest.fixture(scope="session")
def renamed_properties() -> dict[str, str]:
    """Return the new name of each old one that works for one more release.

    The list is the one that the core package tests its stylesheets with. It
    also has names that no release had, which are left out.
    """
    text = (CORE / "src/renamedProperties.test.ts").read_text(encoding="utf-8")
    found = {
        f"--techevent-{old}": f"--techevent-{new}" for old, new in RENAMED.findall(text)
    }
    assert len(found) == text.count("\n  ['")
    return {k: v for k, v in found.items() if k in BASELINE["css_properties"]}


@pytest.fixture(scope="session")
def upgrade_steps() -> dict[str, dict[str, str]]:
    """Return the source of each upgrade destination, by profile."""
    steps: dict[str, dict[str, str]] = {profile: {} for profile in PROFILES}
    for path in (BACKEND / "src").rglob("*.zcml"):
        for tag in ("upgradeSteps", "upgradeStep"):
            for node in ElementTree.parse(path).iter(GENERICSETUP + tag):  # noqa: S314
                if "destination" in node.attrib:
                    steps[node.get("profile")][node.get("destination")] = node.get(
                        "source"
                    )
    return steps


@pytest.fixture(scope="session")
def current(frontend_sources) -> set[str]:
    """Return the CSS properties in the code."""
    return set().union(*map(properties, frontend_sources.values()))


class TestData:
    """The file on its own."""

    def test_schema_is_valid(self):
        Draft202012Validator.check_schema(SCHEMA)

    def test_follows_the_schema(self):
        errors = list(Draft202012Validator(SCHEMA).iter_errors(DATA))
        assert [f"{e.json_path}: {e.message}" for e in errors] == []

    def test_ids_are_unique(self):
        counts = Counter(change["id"] for change in DATA["changes"])
        assert [name for name, count in counts.items() if count > 1] == []

    def test_every_kind_is_in_the_guide(self):
        """A change that the page doesn't show would only reach the tools."""
        page = (DOCS / "docs/how-to-guides/upgrade-the-add-on.md").read_text()
        shown = set(" ".join(re.findall(r"^:kind: (.+)$", page, re.M)).split())
        assert {change["kind"] for change in DATA["changes"]} == shown

    def test_baseline_is_the_one_of_the_tests(self):
        assert DATA["baseline"] == BASELINE["release"]


class TestProfiles:
    """The versions of the profiles, and their upgrade steps."""

    def test_profiles(self):
        expected = {
            profile: (
                BASELINE["profiles"][profile],
                ElementTree.parse(  # noqa: S314
                    BACKEND / "src/collective/techevent" / folder / "metadata.xml"
                ).findtext("version"),
            )
            for profile, folder in PROFILES.items()
        }
        assert {
            profile["id"]: (profile["baseline_version"], profile["version"])
            for profile in DATA["profiles"]
        } == expected

    def test_titles(self):
        zcml = "\n".join(
            path.read_text() for path in (BACKEND / "src").rglob("profiles.zcml")
        )
        for profile in DATA["profiles"]:
            assert f'title="{profile["title"]}"' in zcml

    def test_every_step_since_the_baseline(self, upgrade_steps):
        """Each step after the baseline has an entry, and no entry is made up."""
        expected = {
            (profile, destination)
            for profile, steps in upgrade_steps.items()
            for destination in steps
            if int(destination) > int(BASELINE["profiles"][profile])
        }
        assert {
            (change["subject"], change["new"]) for change in changes("upgrade-step")
        } == expected


class TestCSSProperties:
    """The ``--techevent-*`` properties, against the ones of the baseline."""

    def test_every_property_that_is_gone(self, current):
        gone = {
            change["old"]
            for change in changes("css-property")
            if change["old"] and not change.get("old_name_works")
        }
        assert gone == set(BASELINE["css_properties"]) - current

    def test_every_new_property(self, current):
        """A new name has an entry, unless it only stands in for another one."""
        text = (CORE / "src/renamedProperties.test.ts").read_text(encoding="utf-8")
        fallbacks = {f"--techevent-{old}" for old, _ in RENAMED.findall(text)}
        new = {change["new"] for change in changes("css-property") if change["new"]}
        assert new == current - set(BASELINE["css_properties"]) - fallbacks

    def test_old_names_that_work(self, renamed_properties):
        """They are the ones that the tests of the stylesheets protect."""
        assert {
            change["old"]: change["new"]
            for change in changes("css-property")
            if change.get("old_name_works")
        } == renamed_properties


class TestVolto:
    """The names of the Volto add-on that a project uses."""

    def test_every_module_that_is_gone(self, volto):
        expected = set(BASELINE["volto"]["modules"]) - set(volto["modules"])
        assert gone("module") == sorted(expected)

    def test_every_component_that_changed(self, volto):
        """A project that customizes one of them has to compare its copy."""
        before = BASELINE["volto"]["modules"]
        assert sorted(
            change["old"]
            for change in changes("module")
            if change["old"] == change["new"]
        ) == sorted(
            name
            for name, digest in volto["modules"].items()
            if name.startswith("components/") and before.get(name, digest) != digest
        )

    @pytest.mark.parametrize("change", changes("module"), ids=lambda c: c["id"])
    def test_new_modules(self, change, volto):
        new = change["new"]
        if new and new.startswith(CORE_NAME):
            assert (CORE / "src" / f"{new.removeprefix(CORE_NAME)}.ts").is_file()
        elif new:
            assert new in volto["modules"]

    def test_every_export_that_is_gone(self, volto):
        """Of the modules that are still there, in the add-on or in the core."""
        expected = set()
        for name, before in BASELINE["volto"]["exports"].items():
            core = CORE / "src" / f"{name}.ts"
            if name in volto["modules"]:
                now = set(volto["exports"].get(name, []))
            elif core.is_file():
                now = exports(core.read_text(encoding="utf-8"))
            else:
                continue
            expected |= {f"{name}: {export}" for export in set(before) - now}
        assert gone("export") == sorted(expected)

    @pytest.mark.parametrize(
        ("kind", "key"),
        [
            ("source-file", "files"),
            ("sass-mixin", "mixins"),
            ("sass-variable", "sass_variables"),
        ],
    )
    def test_every_name_that_is_gone(self, kind, key, volto):
        expected = set(BASELINE["volto"][key]) - set(volto[key])
        assert gone(kind) == sorted(expected)

    @pytest.mark.parametrize("change", changes("source-file"), ids=lambda c: c["id"])
    def test_new_files(self, change):
        if change["new"]:
            assert (CORE / change["new"].removeprefix(CORE_NAME)).is_file()

    def test_every_class_that_is_gone(self, volto):
        """The entries are selectors, and each class of the markup is in one."""
        expected = set(BASELINE["volto"]["classes"]) - set(volto["classes"])
        assert expected >= GENERAL_CLASSES
        found = {
            change["old"].removeprefix(".")
            for change in changes("css-class")
            if change["change"] != "changed"
        }
        assert found == expected - GENERAL_CLASSES

    @pytest.mark.parametrize("name", TEMPLATES)
    def test_every_message_that_is_gone(self, name):
        package = TEMPLATES[name]
        (template,) = (
            path
            for path in (ROOT / "packages").glob("*/**/*.pot")
            if path.as_posix().endswith(name) and "node_modules" not in path.parts
        )
        now = messages(template.read_text(encoding="utf-8"))
        entries = [c for c in changes("message") if c["package"] == package]
        assert sorted(c["old"] for c in entries) == sorted(
            set(BASELINE["messages"][package]) - now
        )
        assert {c["new"] for c in entries if c["new"]} <= now

    def test_npm_dependencies(self):
        """Every dependency that arrives or goes away, versions left out."""
        package = read_json(ROOT / "packages/volto-techevent/package.json")
        before, now = set(BASELINE["npm_dependencies"]), set(package["dependencies"])
        entries = changes("npm-dependency")
        assert {c["old"] for c in entries if c["old"]} == before - now
        assert {c["new"] for c in entries if c["new"]} == now - before

    @pytest.mark.parametrize("change", changes("css-class"), ids=lambda c: c["id"])
    def test_new_classes(self, change, volto):
        """Every class of a new selector is in the markup."""
        names = re.findall(r"\.([\w-]+)", change["new"] or "")
        assert set(names) <= set(volto["classes"])

    @pytest.mark.parametrize("change", changes("route"), ids=lambda c: c["id"])
    def test_routes(self, change):
        routes = (VOLTO / "config/routes.ts").read_text()
        name = change["new"] or change["old"]
        assert (f"'{name}'" in routes) == bool(change["new"])

    @pytest.mark.parametrize("change", changes("block"), ids=lambda c: c["id"])
    def test_blocks(self, change, volto_text):
        """The name is ``block``, or ``block: variation`` or ``block: class``."""
        block, _, detail = change["new"].partition(": ")
        assert re.search(rf"\b{block}\b", (VOLTO / "config/blocks.ts").read_text())
        assert detail.lstrip(".") in volto_text

    @pytest.mark.parametrize("change", changes("block-setting"), ids=lambda c: c["id"])
    def test_block_settings(self, change):
        """The name is ``block: setting``, and the schema of the block has it."""
        block, _, setting = (change["new"] or change["old"]).partition(": ")
        folder = f"{block[0].upper()}{block[1:]}".removesuffix("Block")
        (schema,) = VOLTO.glob(f"components/Blocks/**/{folder}/schema.ts")
        words = set(re.findall(r"[\w:]+", schema.read_text(encoding="utf-8")))
        assert (setting.rpartition(".")[2] in words) == bool(change["new"])


class TestBackend:
    """The requirements, and the names of the backend."""

    def test_requirements(self):
        project = tomllib.loads((BACKEND / "pyproject.toml").read_text())["project"]
        package = read_json(ROOT / "packages/volto-techevent/package.json")
        volto = read_json(ROOT / "volto/mrs.developer.json")["core"]["tag"]
        plone = [
            classifier.rpartition(" ")[2]
            for classifier in project["classifiers"]
            if re.fullmatch(r"Framework :: Plone :: [\d.]+", classifier)
        ]
        dependencies = dict(
            re.fullmatch(r"([\w.]+)(.*)", name).groups()
            for name in project["dependencies"]
        )
        expected = {
            "Plone": " or ".join(plone),
            "Volto": ".".join(volto.split(".")[:2]),
            **{f"`{name}`": version for name, version in dependencies.items()},
            **{f"`{k}`": version for k, version in package["dependencies"].items()},
        }
        for change in changes("requirement"):
            assert change["new"] == expected[change["subject"]], change["id"]

    def test_extras(self):
        project = tomllib.loads((BACKEND / "pyproject.toml").read_text())["project"]
        for change in changes("python-extra"):
            assert change["old"] not in project["optional-dependencies"]

    @pytest.mark.parametrize("change", changes("profile"), ids=lambda c: c["id"])
    def test_gone_profiles(self, change):
        """The add-on neither registers the old profile nor depends on it."""
        package, name = change["old"].split(":")
        if package == "collective.techevent":
            zcml = (BACKEND / "src/collective/techevent/profiles.zcml").read_text()
            assert f'name="{name}"' not in zcml
        for path in (BACKEND / "src").rglob("metadata.xml"):
            assert f"profile-{change['old']}" not in path.read_text()
        if change["new"]:
            package, name = change["new"].split(":")
            folder = ROOT / f"backend/src/{package}/profiles/{name}"
            assert (folder / "metadata.xml").is_file()

    @pytest.mark.parametrize("change", changes("rest-api"), ids=lambda c: c["id"])
    def test_rest_api(self, change):
        """The name is an endpoint, or ``endpoint: key``; a removed key has only ``old``."""
        text = "\n".join(
            path.read_text()
            for path in (BACKEND / "src").rglob("*")
            if path.suffix in {".py", ".zcml"}
        )
        endpoint, _, key = (change["new"] or change["old"]).partition(": ")
        # `@search` stands for the listings of plone.restapi
        assert endpoint == "@search" or f'name="{endpoint}"' in text
        assert not key or f'"{key}"' in text
