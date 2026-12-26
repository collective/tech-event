"""Serializer for the Sponsor content type."""

from collective.techevent.content.sponsors.sponsor import ISponsor
from plone import api
from plone.restapi.interfaces import ISerializeToJson
from plone.restapi.serializer.converters import json_compatible
from plone.restapi.serializer.dxcontent import SerializeFolderToJson
from typing import Any
from zope.component import adapter
from zope.interface import implementer
from zope.interface import Interface


@implementer(ISerializeToJson)
@adapter(ISponsor, Interface)
class SponsorJSONSerializer(SerializeFolderToJson):
    """ISerializeToJson adapter for the Sponsor."""

    def __call__(
        self,
        version: Any = None,
        include_items: bool = True,
        include_expansion: bool = True,
    ) -> dict[str, Any]:
        """Serialize the sponsor, adding the measures of its logo.

        The measures come from the catalog, so the image isn't read again.

        :param version: The object version to serialize.
        :param include_items: Whether to include the items of folderish content.
        :param include_expansion: Whether to expand the relations.
        :returns: The JSON representation of the sponsor.
        """
        result = super().__call__(version, include_items, include_expansion)
        brains = list(api.content.find(UID=api.content.get_uuid(self.context)))
        info = brains[0].sponsor_logo if brains else None
        result["sponsor_logo"] = json_compatible(info or None)
        return result
