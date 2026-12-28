"""The example content of each frontend: each profile imports its own folder.

The folders are exports of their sites, imported as they are. The tests check
that every item of a folder is created, and that the Aurora pages hold their
Plate document only. No test asks that both folders hold the same pages.
"""

from pathlib import Path
from plone import api
from plone.exportimport.utils.relations import get_relations
from zope.component.hooks import setSite

import json
import pytest
import transaction


SETUP = Path(__file__).parents[3].parent / "backend" / "src" / "demo" / "setuphandlers"
VOLTO_FOLDER = SETUP / "volto"
AURORA_FOLDER = SETUP / "aurora"

#: The items of each folder, the Plone site root not included: the registration desk is one.
VOLTO_ITEMS = 44
AURORA_ITEMS = 44


def _items(folder: Path) -> list[dict]:
    """Read the items of an example content folder, the site root not included.

    :param folder: The folder of the export.
    :returns: The JSON of each item.
    """
    items = []
    for path in sorted((folder / "content").glob("*/data.json")):
        item = json.loads(path.read_text(encoding="utf-8"))
        if item.get("@type") != "Plone Site":
            items.append(item)
    return items


@pytest.fixture()
def volto_portal(functional):
    portal = functional["portal"]
    setSite(portal)
    tool = api.portal.get_tool("portal_setup")
    with api.env.adopt_roles(["Manager"]):
        tool.runAllImportStepsFromProfile("demo:volto")
    transaction.commit()
    yield portal
    setSite(None)


@pytest.fixture()
def aurora_portal(functional):
    portal = functional["portal"]
    setSite(portal)
    tool = api.portal.get_tool("portal_setup")
    with api.env.adopt_roles(["Manager"]):
        tool.runAllImportStepsFromProfile("demo:aurora")
    transaction.commit()
    yield portal
    setSite(None)


def _brain(portal, uid: str):
    """Find the item of a UID in the catalog, whatever its state.

    :param portal: The site.
    :param uid: The UID of the item.
    :returns: The brain, or None.
    """
    catalog = api.portal.get_tool("portal_catalog")
    brains = catalog.unrestrictedSearchResults(UID=uid)
    return brains[0] if brains else None


def _relations(folder: Path) -> set[tuple[str, str, str]]:
    """Read the relations of an example content folder.

    :param folder: The folder of the export.
    :returns: The source, the attribute and the target of each relation.
    """
    data = json.loads((folder / "relations.json").read_text(encoding="utf-8"))
    return {(r["from_uuid"], r["from_attribute"], r["to_uuid"]) for r in data}


def _site_relations() -> set[tuple[str, str, str]]:
    """Return the relations of the current site, in the same form."""
    return {
        (r["from_uuid"], r["from_attribute"], r["to_uuid"]) for r in get_relations()
    }


class TestVoltoContent:
    """The `demo:volto` profile imports the Volto folder."""

    def test_the_folder_has_the_expected_items(self):
        assert len(_items(VOLTO_FOLDER)) == VOLTO_ITEMS

    def test_every_item_is_created_with_its_type(self, volto_portal):
        items = _items(VOLTO_FOLDER)
        assert len(items) == VOLTO_ITEMS
        for item in items:
            brain = _brain(volto_portal, item["UID"])
            assert brain is not None, item["@id"]
            assert brain.portal_type == item["@type"], item["@id"]

    def test_the_sessions_keep_their_presenters(self, volto_portal):
        relations = _relations(VOLTO_FOLDER)
        assert "presenters" in {attribute for _, attribute, _ in relations}
        assert _site_relations() == relations

    def test_the_folder_holds_the_desk_and_no_registration(self):
        types = [item["@type"] for item in _items(VOLTO_FOLDER)]
        assert types.count("Attendees") == 1
        assert "Attendee" not in types


class TestAuroraContent:
    """The `demo:aurora` profile imports the Aurora folder."""

    def test_the_folder_has_the_expected_items(self):
        assert len(_items(AURORA_FOLDER)) == AURORA_ITEMS

    def test_every_item_is_created_with_its_type(self, aurora_portal):
        items = _items(AURORA_FOLDER)
        assert len(items) == AURORA_ITEMS
        for item in items:
            brain = _brain(aurora_portal, item["UID"])
            assert brain is not None, item["@id"]
            assert brain.portal_type == item["@type"], item["@id"]

    def test_the_sessions_keep_their_presenters(self, aurora_portal):
        relations = _relations(AURORA_FOLDER)
        assert "presenters" in {attribute for _, attribute, _ in relations}
        assert _site_relations() == relations

    def test_every_page_with_blocks_holds_a_plate_document_only(self, aurora_portal):
        pages = [item for item in _items(AURORA_FOLDER) if item.get("blocks")]
        assert pages
        for page in pages:
            obj = _brain(aurora_portal, page["UID"]).getObject()
            assert list(obj.blocks) == ["main"], page["@id"]
            assert obj.blocks["main"]["@type"] == "plate", page["@id"]
            assert not getattr(obj, "blocks_layout", {}).get("items"), page["@id"]

    def test_the_folder_holds_the_desk_and_no_registration(self):
        types = [item["@type"] for item in _items(AURORA_FOLDER)]
        assert types.count("Attendees") == 1
        assert "Attendee" not in types
