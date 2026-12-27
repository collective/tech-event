"""Catalog indexers for the Sponsor content type."""

from Acquisition import aq_base
from Acquisition import aq_parent
from collective.techevent.content.sponsors.sponsor import ISponsor
from collective.techevent.content.sponsors.sponsor import Sponsor
from collective.techevent.utils.logo import analyse_logo
from plone.indexer.decorator import indexer
from typing import Any


@indexer(ISponsor)
def level_indexer(sponsor: Sponsor) -> str:
    """Indexer used to store the level of the sponsor."""
    parent = aq_parent(sponsor)
    level = parent.id
    return level


@indexer(ISponsor)
def sponsor_logo_indexer(sponsor: Sponsor) -> dict[str, Any] | None:
    """Metadata with the measures of the logo, and the background to show it on.

    The background that the editor chose wins over the measured one. An SVG has
    no measures, so it only has the background.
    """
    base = aq_base(sponsor)
    image = getattr(base, "image", None)
    if image is None:
        return None
    info: dict[str, Any] = dict(analyse_logo(image.data) or {"background": "light"})
    chosen = getattr(base, "logo_background", None)
    if chosen and chosen != "auto":
        info["background"] = chosen
    return info
