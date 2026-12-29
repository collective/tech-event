from collections.abc import Iterator
from contextlib import contextmanager
from demo import logger
from pathlib import Path
from plone import api
from plone.exportimport import importers  # type: ignore[attr-defined]  # plone-stubs does not ship plone.exportimport.importers
from Products.CMFCore.indexing import processQueue
from Products.GenericSetup.tool import SetupTool
from typing import Any
from zope.globalrequest import getRequest
from zope.globalrequest import setRequest


# Each frontend has its own example content: a complete export of its site,
# imported as it is. Neither folder depends on the other.
SETUP_HANDLERS = Path(__file__).parent
VOLTO_CONTENT_FOLDER = SETUP_HANDLERS / "volto"
AURORA_CONTENT_FOLDER = SETUP_HANDLERS / "aurora"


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


def create_volto_content(portal_setup: SetupTool) -> None:
    """Import the example content of the Volto frontend.

    :param portal_setup: The GenericSetup tool (unused).
    """
    _import_content(VOLTO_CONTENT_FOLDER)


def create_aurora_content(portal_setup: SetupTool) -> None:
    """Import the example content of the Aurora frontend.

    :param portal_setup: The GenericSetup tool (unused).
    """
    _import_content(AURORA_CONTENT_FOLDER)


def _import_content(folder: Path) -> None:
    """Import an exported folder of example content into the portal.

    :param folder: The folder of the export.
    """
    portal = api.portal.get()
    # The importer is an adapter of the request, and it keeps its import path in it
    with site_request(portal):
        importer = importers.get_importer(portal)
        for line in importer.import_site(folder):
            logger.info(line)
