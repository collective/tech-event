"""Upgrade to profile version 1011: the roles of the presenters in listings.

The data of a listing has the ``categories`` of each presenter, which come from
the ``presenter_categories`` metadata. It was only an index before.
"""

from collective.techevent import logger
from plone import api
from Products.GenericSetup.tool import SetupTool
from typing import Any


COLUMN = "presenter_categories"


def store_presenter_categories(setup_tool: SetupTool) -> None:
    """Add the metadata column, and fill it for the presenters of the site.

    :param setup_tool: The ``portal_setup`` tool.
    """
    catalog: Any = api.portal.get_tool("portal_catalog")
    if COLUMN not in catalog.schema():
        catalog.addColumn(COLUMN)
    brains = list(api.content.find(portal_type="Presenter", unrestricted=True))
    for brain in brains:
        # Reindexing the index of the same name updates the metadata too
        brain._unrestrictedGetObject().reindexObject(idxs=[COLUMN])
    logger.info(f"Stored the roles of {len(brains)} presenters.")
