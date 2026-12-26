from collections.abc import Iterator
from contextlib import contextmanager
from demo import logger
from zope.globalrequest import getRequest
from zope.globalrequest import setRequest
from pathlib import Path
from plone import api
from typing import Any
from plone.exportimport import importers  # type: ignore[attr-defined]  # plone-stubs does not ship plone.exportimport.importers
from Products.CMFCore.indexing import processQueue
from Products.GenericSetup.tool import SetupTool


EXAMPLE_CONTENT_FOLDER = Path(__file__).parent / "examplecontent"


@contextmanager
def site_request(portal: Any) -> Iterator[None]:
    """Set the request of the site as the global one, when there is none.

    The robot server, the acceptance layer, has no global request. The importer
    needs one, and so does the catalog: without it, an item that is indexed
    loses its image scales.

    :param portal: The Plone site.
    """
    if getRequest() is not None:
        yield
        return
    setRequest(portal.REQUEST)
    try:
        yield
        processQueue()
    finally:
        setRequest(None)


ATTENDEES_ID = "registration"
ATTENDEES_PREFIX = "DEMO"


def create_attendees(portal: Any) -> None:
    """Create the registration desk of the demo event, open for registration.

    The Attendees container takes the registrations of the event, and its page
    shows the registration block. Anonymous visitors may register, so the demo
    works without an account; their email address still has to be verified.

    :param portal: The Plone site.
    """
    if ATTENDEES_ID in portal.objectIds():
        return
    container = api.content.create(
        container=portal,
        type="Attendees",
        id=ATTENDEES_ID,
        title="Registration",
        registration_prefix=ATTENDEES_PREFIX,
        allow_anonymous_registration=True,
        registration_confirmation="automatic",
    )
    api.content.transition(obj=container, transition="open")


# The blocks of the tech event add-on, which the Aurora frontend shows as the
# same blocks of its Plate documents
ADDON_BLOCKS = frozenset({
    "eventRegistration",
    "levelBenefitsBlock",
    "levelComparisonBlock",
    "scheduleBlock",
    "sponsorLevelBlock",
    "sponsorsShowcaseBlock",
})


def _plate_block(data: dict[str, Any]) -> dict[str, Any]:
    """Return the Plate node of an add-on block, with its data.

    :param data: The Volto block, with its `@type` and its settings.
    :returns: The node, as the Aurora editor stores a Plone block.
    """
    node = dict(data)
    node["type"] = "ploneBlock"
    node["blockWidth"] = "default"
    node["children"] = [{"text": ""}]
    return node


def _plate_document(obj: Any) -> list[dict[str, Any]]:
    """Return the Plate nodes of a page: its title, its description, and the
    add-on blocks of its Volto blocks, in their order.

    :param obj: The content item.
    :returns: The nodes, starting with the title.
    """
    nodes: list[dict[str, Any]] = [
        {
            "type": "title",
            "blockWidth": "default",
            "children": [{"text": obj.Title()}],
        }
    ]
    if obj.Description():
        nodes.append({
            "type": "p",
            "blockWidth": "default",
            "children": [{"text": obj.Description()}],
        })
    blocks = getattr(obj, "blocks", None) or {}
    layout = (getattr(obj, "blocks_layout", None) or {}).get("items", [])
    for uid in layout:
        data = blocks.get(uid) or {}
        if data.get("@type") in ADDON_BLOCKS:
            nodes.append(_plate_block(data))
    return nodes


def _set_plate(obj: Any, nodes: list[dict[str, Any]]) -> None:
    """Store a Plate document as the `main` block of an item.

    :param obj: The content item.
    :param nodes: The Plate nodes of the document.
    """
    blocks = dict(getattr(obj, "blocks", None) or {})
    blocks["main"] = {"@type": "plate", "value": nodes}
    obj.blocks = blocks
    obj.reindexObject()


def create_aurora_content(portal_setup: SetupTool) -> None:
    """Give the pages with add-on blocks a Plate document, for the Aurora
    frontend: the same blocks, with the same data, as the Volto pages. The
    registration desk gets its registration block.

    :param portal_setup: The GenericSetup tool (unused).
    """
    portal = api.portal.get()
    catalog = api.portal.get_tool("portal_catalog")
    site_path = "/".join(portal.getPhysicalPath())
    for brain in catalog.unrestrictedSearchResults(path=site_path):
        obj = brain._unrestrictedGetObject()
        if obj.getId() == ATTENDEES_ID:
            continue
        nodes = _plate_document(obj)
        if any(node.get("@type") in ADDON_BLOCKS for node in nodes):
            _set_plate(obj, nodes)
    registration = portal.get(ATTENDEES_ID)
    if registration is not None:
        title = {
            "type": "title",
            "blockWidth": "default",
            "children": [{"text": registration.Title()}],
        }
        register = _plate_block({
            "@type": "eventRegistration",
            "title": "Registration",
            "buttonLabel": "Register",
        })
        _set_plate(registration, [title, register])


def create_aurora_site(portal_setup: SetupTool) -> None:
    """Create the example content of the Aurora profile: the example pages,
    then their Plate documents. The Aurora and Volto profiles are alternatives:
    apply one of them to a site. The registration desk is the `registration`
    profile, which applies to either.

    :param portal_setup: The GenericSetup tool.
    """
    with site_request(api.portal.get()):
        create_example_content(portal_setup)
        create_aurora_content(portal_setup)


def create_example_content(portal_setup: SetupTool) -> None:
    """Import content available at the examplecontent folder.

    :param portal_setup: The GenericSetup tool (unused).
    """
    portal = api.portal.get()
    # The importer is an adapter of the request, and it keeps its import path in it
    with site_request(portal):
        importer = importers.get_importer(portal)
        for line in importer.import_site(EXAMPLE_CONTENT_FOLDER):
            logger.info(line)


def create_registration_desk(portal_setup: SetupTool) -> None:
    """Create the registration desk of the demo event, for the `registration`
    profile. Tests of the add-on apply the demo content without it: its
    Attendees desk would block the tests that create their own.

    :param portal_setup: The GenericSetup tool (unused).
    """
    create_attendees(api.portal.get())
