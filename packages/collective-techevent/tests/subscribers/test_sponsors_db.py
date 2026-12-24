"""Tests of the SponsorsDB subscribers."""

from collective.techevent.subscribers.sponsors_db import impose_limit
from collective.techevent.utils import find_event_root
from OFS.Folder import Folder


def test_sponsors_db_outside_an_event_is_not_an_error():
    """A SponsorsDB with no event root above it is left alone."""
    orphan = Folder("orphan")
    assert find_event_root(orphan) is None
    impose_limit(orphan, None)
