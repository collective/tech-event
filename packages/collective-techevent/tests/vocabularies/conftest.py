from plone import api
from Products.GenericSetup.tool import SetupTool

import pytest


@pytest.fixture
def portal(portal_class, no_intermediate_commits):
    tool: SetupTool = api.portal.get_tool("portal_setup")
    with api.env.adopt_roles(["Manager"]):
        tool.runAllImportStepsFromProfile("demo:volto")
    yield portal_class
