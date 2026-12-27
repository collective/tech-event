"""Upgrade to profile version 1011: the roles of the presenters in listings."""

from . import PROFILE
from collective.techevent.interfaces import IBrowserLayer
from plone import api
from plone.restapi.interfaces import ISerializeToJsonSummary
from zope.component import getMultiAdapter
from zope.interface import alsoProvides


COLUMN = "presenter_categories"


class TestUpgrade:
    """The step from ``1010`` to ``1011``."""

    def _roles(self, http_request) -> list[dict[str, str]]:
        """Return the roles of the demo presenter, as a listing sends them."""
        brain = api.content.find(portal_type="Presenter", id="erico-andrei")[0]
        serializer = getMultiAdapter((brain, http_request), ISerializeToJsonSummary)
        return serializer()["categories"]

    def test_stores_the_roles_of_existing_presenters(self, demo_portal, setup_tool):
        """A site without the column gets it, with the roles of its presenters.

        :param demo_portal: The site with the demo presenters.
        :param setup_tool: The ``portal_setup`` tool.
        """
        http_request = demo_portal.REQUEST
        alsoProvides(http_request, IBrowserLayer)
        catalog = api.portal.get_tool("portal_catalog")
        catalog.delColumn(COLUMN)
        setup_tool.setLastVersionForProfile(PROFILE, "1010")
        # The new code may answer before the site is upgraded
        assert self._roles(http_request) == []

        setup_tool.upgradeProfile(PROFILE, dest="1011")

        assert setup_tool.getLastVersionForProfile(PROFILE) == ("1011",)
        assert COLUMN in catalog.schema()
        assert self._roles(http_request) == [{"token": "speaker", "title": "Speaker"}]
