import pytest


class TestSerializer:
    @pytest.fixture(autouse=True)
    def _setup(self, portal):
        self.portal = portal

    @pytest.mark.parametrize(
        "portal_type,attribute",
        [
            ["Sponsor", "level"],
            ["Sponsor", "image_field"],
            ["Sponsor", "image_scales"],
            ["Sponsor", "social_links"],
            ["Presenter", "image_field"],
            ["Presenter", "image_scales"],
            ["Presenter", "social_links"],
            ["Presenter", "categories"],
            ["Talk", "image_field"],
            ["Talk", "image_scales"],
            ["Talk", "presenters"],
            ["Talk", "room"],
            ["Talk", "session_track"],
            ["Talk", "session_level"],
            ["Talk", "session_audience"],
            ["Talk", "session_language"],
            ["OpenSpace", "presenters"],
            ["OpenSpace", "room"],
        ],
    )
    def test_serialization_includes_attribute(
        self, catalog, serializer, portal_type: str, attribute: str
    ):
        brains = catalog(portal_type=portal_type)
        brain = brains[0]
        assert brain.portal_type == portal_type
        result = serializer(brain, summary=True)()
        assert attribute in result

    def test_presenter_has_the_names_of_its_roles(self, catalog, serializer):
        presenter = catalog(portal_type="Presenter")[0].getObject()
        presenter.categories = ["speaker", "pf-member", "mentor"]
        presenter.reindexObject(idxs=["presenter_categories"])
        brain = catalog(portal_type="Presenter")[0]
        assert serializer(brain, summary=True)()["categories"] == [
            {"token": "speaker", "title": "Speaker"},
            {"token": "pf-member", "title": "Plone Foundation Member"},
            # No longer in the vocabulary
            {"token": "mentor", "title": "mentor"},
        ]

    def test_presenter_without_roles(self, catalog, serializer):
        presenter = catalog(portal_type="Presenter")[0].getObject()
        presenter.categories = []
        presenter.reindexObject(idxs=["presenter_categories"])
        brain = catalog(portal_type="Presenter")[0]
        assert serializer(brain, summary=True)()["categories"] == []

    def test_open_space_has_the_name_of_its_room(self, catalog, serializer):
        brain = catalog(portal_type="OpenSpace")[0]
        result = serializer(brain, summary=True)()
        (room,) = result["room"]
        assert set(room) == {"title", "token"}
        assert room["title"] != room["token"]
