"""Serializers for the session and slot summaries."""

from Acquisition import aq_base
from collective.techevent.content.schedule.session import ISession
from collective.techevent.content.schedule.slot import ISlot
from collective.techevent.utils.vocabularies import serialize_terms
from plone import api
from plone.dexterity.utils import iterSchemata
from plone.restapi.interfaces import IFieldSerializer
from plone.restapi.interfaces import ISerializeToJsonSummary
from plone.restapi.serializer.summary import DefaultJSONSummarySerializer
from typing import Any
from zope.component import adapter
from zope.component import getMultiAdapter
from zope.interface import implementer
from zope.interface import Interface


# The picture of a presenter, as the presenter listings name it
PRESENTER_IMAGE_FIELD = "image"


@implementer(ISerializeToJsonSummary)
@adapter(ISession, Interface)
class SessionJSONSummarySerializer(DefaultJSONSummarySerializer):
    """ISerializeToJsonSummary adapter for Session types."""

    additional_methods: tuple[str, ...] = ("UID",)
    additional_fields: tuple[str, ...] = ("slot_category",)
    relation_fields: tuple[str, ...] = ("presenters",)
    vocabulary_fields: tuple[str, ...] = (
        "portal_type",
        "room",
        "session_audience",
        "session_level",
        "session_language",
        "session_track",
    )

    def format_vocabulary_values(self, field_id: str, value: set) -> list[dict]:
        """Get title and token for a value."""
        return serialize_terms(field_id, value or set(), self.context)

    def format_relations(self, value: set) -> list[dict]:
        """Serialize the related objects as presenters.

        :param value: The relation values to serialize.
        :returns: The serialized relations.
        """
        result = []
        context = self.context
        for rel_value in value:
            item = (
                rel_value.to_object
                if rel_value.from_object == context
                else rel_value.from_object
            )
            # Skip broken relations, left behind by a deleted presenter
            if item is None:
                continue
            result.append(self.format_presenter(item))
        return result

    def format_presenter(self, item: Any) -> dict[str, Any]:
        """Describe a presenter of the session, with its description and picture.

        The description and the picture are only given to a visitor who may
        view the presenter. For anyone else they are ``None``, and the link and
        the title are the same as before.

        :param item: The presenter.
        :returns: The ``@id``, the ``title``, the ``description``, the
            ``image_field`` and the ``image_scales``, which holds the picture in
            the field of the listings.
        """
        presenter: dict[str, Any] = {
            "@id": item.absolute_url(),
            "title": item.title,
            "description": None,
            "image_field": None,
            "image_scales": None,
        }
        if not api.user.has_permission("View", obj=item):
            return presenter
        presenter["description"] = item.description or None
        image = self.presenter_image(item)
        if image:
            presenter["image_field"] = PRESENTER_IMAGE_FIELD
            presenter["image_scales"] = {PRESENTER_IMAGE_FIELD: [image]}
        return presenter

    def presenter_image(self, item: Any) -> dict[str, Any] | None:
        """Serialize the picture of a presenter, as the field of its type does.

        Only the picture is serialized, not the presenter.

        :param item: The presenter.
        :returns: The picture with its scales, or ``None`` without a picture.
        """
        for schema in iterSchemata(item):
            field = schema.get(PRESENTER_IMAGE_FIELD)
            if field is not None:
                serializer = getMultiAdapter(
                    (field, item, self.request), IFieldSerializer
                )
                # plone.restapi's field serializer returns the value; its stub does not
                return serializer()  # type: ignore[func-returns-value]
        return None

    def __call__(self) -> dict[str, Any]:
        """Return the summary, adding the session-specific fields.

        :returns: The JSON summary of the session.
        """
        summary = super().__call__()
        context = self.context
        for field_id in self.additional_methods:
            value = getattr(aq_base(context), field_id, None)
            summary[field_id] = value() if value else None
        for field_id in self.additional_fields:
            value = getattr(aq_base(context), field_id, None)
            summary[field_id] = value
        for field_id in self.relation_fields:
            if value := getattr(aq_base(context), field_id, None):
                value = self.format_relations(value)
            else:
                value = []
            summary[field_id] = value

        for field_id in self.vocabulary_fields:
            value = getattr(aq_base(context), field_id, None)
            if value:
                value = self.format_vocabulary_values(field_id, value)
            elif isinstance(value, (set, frozenset, list, tuple)):
                # An empty set is not JSON serializable
                value = []
            summary[field_id] = value
        return summary


@implementer(ISerializeToJsonSummary)
@adapter(ISlot, Interface)
class SlotJSONSummarySerializer(SessionJSONSummarySerializer):
    """ISerializeToJsonSummary adapter for Slot types."""

    relation_fields: tuple[str, ...] = ()
    vocabulary_fields: tuple[str, ...] = ()
