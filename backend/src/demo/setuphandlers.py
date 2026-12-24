from demo import logger
from pathlib import Path
from plone import api
from typing import Any
from plone.exportimport import importers  # type: ignore[attr-defined]  # plone-stubs does not ship plone.exportimport.importers
from Products.GenericSetup.tool import SetupTool


EXAMPLE_CONTENT_FOLDER = Path(__file__).parent / "examplecontent"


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


def create_example_content(portal_setup: SetupTool) -> None:
    """Import content available at the examplecontent folder, and the
    registration desk of the demo event.

    :param portal_setup: The GenericSetup tool (unused).
    """
    portal = api.portal.get()
    importer = importers.get_importer(portal)
    for line in importer.import_site(EXAMPLE_CONTENT_FOLDER):
        logger.info(line)
    create_attendees(portal)
