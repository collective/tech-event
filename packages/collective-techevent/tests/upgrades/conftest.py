"""Fixtures for the upgrade step tests."""

from plone import api

import pytest


@pytest.fixture
def demo_portal(portal, no_intermediate_commits):
    """Return the portal with the demo content, which the steps act on.

    :param portal: The Plone site.
    :returns: The same site, with the demo profile applied.
    """
    with api.env.adopt_roles(["Manager"]):
        portal.portal_setup.runAllImportStepsFromProfile("demo:volto")
    yield portal
