"""Upgrade to profile version 1010: the measures of the sponsor logos."""

from . import PROFILE
from collective.techevent.upgrades.v1010 import COLUMN
from collective.techevent.upgrades.v1010 import measure_sponsor_logos
from plone import api


class TestUpgrade:
    """The step from ``1009`` to ``1010``."""

    def test_measures_existing_sponsors(self, demo_portal, setup_tool):
        """A site without the column gets it, with the measures of its logos.

        :param demo_portal: The site with the demo sponsors.
        :param setup_tool: The ``portal_setup`` tool.
        """
        catalog = api.portal.get_tool("portal_catalog")
        catalog.delColumn(COLUMN)
        setup_tool.setLastVersionForProfile(PROFILE, "1009")

        measure_sponsor_logos(setup_tool)

        brains = api.content.find(portal_type="Sponsor", id="simples-consultoria")
        assert brains[0].sponsor_logo["background"] == "light"
        assert brains[0].sponsor_logo["ratio"] > 3
