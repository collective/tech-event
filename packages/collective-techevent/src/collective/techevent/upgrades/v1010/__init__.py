"""Upgrade to profile version 1010: measure the logos of the sponsors.

The frontends read the ``sponsor_logo`` metadata to place each logo, and to
choose the background it reads on.
"""

from collective.techevent import logger
from plone import api
from Products.GenericSetup.tool import SetupTool
from typing import Any


COLUMN = "sponsor_logo"


def measure_sponsor_logos(setup_tool: SetupTool) -> None:
    """Add the metadata column, and fill it for the sponsors of the site.

    :param setup_tool: The ``portal_setup`` tool.
    """
    catalog: Any = api.portal.get_tool("portal_catalog")
    if COLUMN not in catalog.schema():
        catalog.addColumn(COLUMN)
    brains = list(api.content.find(portal_type="Sponsor", unrestricted=True))
    for brain in brains:
        # Any index will do: reindexing it updates the metadata too
        brain._unrestrictedGetObject().reindexObject(idxs=["level"])
    logger.info(f"Measured the logos of {len(brains)} sponsors.")
