from Acquisition import aq_parent
from collective.techevent.content.sponsors.sponsor_level import SponsorLevel
from collective.techevent.content.sponsors.sponsors_db import SponsorsDB
from collective.techevent.interfaces import IEventRoot
from OFS.interfaces import IApplication
from plone import api
from plone.dexterity.content import DexterityContent
from Products.CMFCore.interfaces import ISiteRoot


def find_event_root(context: DexterityContent | None) -> DexterityContent | None:
    """Find nearest event root.

    The search stops at the site root, or at the top of the acquisition chain:
    an object outside any event has no event root.

    :param context: Object to start the search from.
    :returns: The nearest object providing IEventRoot, or None when there is none.
    """
    while context is not None:
        if IEventRoot.providedBy(context):
            return context
        if ISiteRoot.providedBy(context) or IApplication.providedBy(context):
            return None
        context = aq_parent(context)
    return None


def get_event_root(context: DexterityContent) -> DexterityContent:
    """Return the nearest event root, for the callers that need one.

    :param context: Object to start the search from.
    :returns: The nearest object providing IEventRoot.
    :raises ValueError: When the object is outside any event.
    """
    event_root = find_event_root(context)
    if event_root is None:
        raise ValueError(f"No event root above {context!r}")
    return event_root


def find_sponsors_db(context: DexterityContent) -> SponsorsDB | None:
    """Find nearest sponsors db.

    :param context: Object to start the search from.
    :returns: The SponsorsDB inside the nearest event root, or None.
    """
    event_root = find_event_root(context)
    if event_root is None:
        return None
    brains = api.content.find(event_root, portal_type="SponsorsDB")
    if brains:
        sponsors_db = next(iter(brains)).getObject()
        return sponsors_db
    return None


def sponsor_levels(context: DexterityContent) -> list[tuple[SponsorLevel, dict]]:
    """Return the sponsor levels with their image scales.

    :param context: Object used to locate the SponsorsDB.
    :returns: List of (SponsorLevel, image scales) tuples.
    """
    items = []

    if sponsors_db := find_sponsors_db(context):
        brains = api.content.find(
            sponsors_db, portal_type="SponsorLevel", sort_on="getObjPositionInParent"
        )
        for brain in brains:
            level = brain.getObject()
            level_images = brain.image_scales
            items.append((level, level_images))
    return items


def get_sponsorship_benefits(context: DexterityContent) -> list[dict[str, str]]:
    """Return a list of sponsorship benefits."""
    benefits = []
    if sponsors_db := find_sponsors_db(context):
        benefits = sponsors_db.benefits
    return benefits
