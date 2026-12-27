from Acquisition import aq_parent
from collective.techevent.content.sponsors.sponsor import Sponsor
from io import BytesIO
from PIL import Image
from plone import api
from plone.namedfile.file import NamedBlobImage

import pytest


@pytest.fixture
def container(container_level):
    return container_level


@pytest.fixture
def portal_type() -> str:
    return "Sponsor"


class TestContentType:
    @pytest.fixture(autouse=True)
    def _setup(self, container):
        self.container = container

    def test_create(self, content_factory, payload, portal_type):
        content = content_factory(self.container, payload)
        assert content.portal_type == portal_type
        assert isinstance(content, Sponsor)

    @pytest.mark.parametrize(
        "role,expected",
        [
            ["Manager", True],
            ["Site Administrator", True],
            ["Owner", True],
            ["Contributor", True],
            ["Reader", False],
            ["Anonymous", False],
        ],
    )
    def test_create_permission(
        self, roles_permission_on, permission, role: str, expected: bool
    ):
        roles = roles_permission_on(permission, self.container)
        assert (role in roles) is expected

    def test_sponsor_level_indexed(self, catalog, portal_type, content_instance):
        level = aq_parent(content_instance).id
        query = {"portal_type": portal_type, "level": level}
        results = catalog(**query)
        assert len(results) > 0
        uids = [brain.UID for brain in results]
        assert content_instance.UID() in uids

    def test_sponsor_logo_metadata(self, content_instance):
        """The background that the editor chose wins over the measured one."""
        stream = BytesIO()
        Image.new("RGBA", (200, 100), (20, 60, 120, 255)).save(stream, "PNG")
        content_instance.image = NamedBlobImage(stream.getvalue(), "image/png")
        content_instance.reindexObject()
        uid = content_instance.UID()
        assert api.content.find(UID=uid)[0].sponsor_logo["background"] == "light"

        content_instance.logo_background = "dark"
        content_instance.reindexObject()

        info = api.content.find(UID=uid)[0].sponsor_logo
        assert info["background"] == "dark"
        assert info["ratio"] == 2


class TestVersioning:
    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.portal = portal

    def test_versionable(self, portal_type, versionable_content_types):
        assert portal_type in versionable_content_types

    def test_create_initial_version_after_adding(self, last_version, content_instance):
        version = last_version(content_instance)
        assert version.comment.default == "Initial version"
        assert version.version_id == 0

    def test_create_version_on_save(
        self, notify_mofified, history, last_version, content_instance
    ):
        content_instance.title = "New Title"
        notify_mofified(content_instance)
        history_data = history(content_instance)
        assert len(history_data) == 2  # Initial + modified version
        version = last_version(content_instance)
        assert version.comment is None
        assert version.version_id == 1
