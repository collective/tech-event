from collections.abc import Iterable
from plone.dexterity.content import DexterityContent
from typing import Any
from zope.component import getUtility
from zope.schema.interfaces import IVocabulary
from zope.schema.interfaces import IVocabularyFactory


ATTRIBUTE_VOCABULARY = {
    "room": "collective.techevent.vocabularies.slot_rooms",
    "session_audience": "collective.techevent.vocabularies.session_audiences",
    "portal_type": "plone.app.vocabularies.ReallyUserFriendlyTypes",
    "slot_category": "collective.techevent.vocabularies.slot_categories",
    "session_language": "plone.app.vocabularies.SupportedContentLanguages",
    "session_level": "collective.techevent.vocabularies.session_levels",
    "session_track": "collective.techevent.vocabularies.session_tracks",
}


def get_vocabulary(name: str, context: DexterityContent) -> IVocabulary:
    """Return the vocabulary registered as the utility ``name``.

    :param name: Name of the IVocabularyFactory utility.
    :param context: Context used to build the vocabulary.
    :returns: The vocabulary instance.
    """
    factory = getUtility(IVocabularyFactory, name)
    return factory(context)


def get_vocabulary_for_attr(attr: str, context: DexterityContent) -> IVocabulary | None:
    """Return the vocabulary configured for an attribute, if any.

    :param attr: Attribute name, a key of ``ATTRIBUTE_VOCABULARY``.
    :param context: Context used to build the vocabulary.
    :returns: The vocabulary, or None when the attribute has no vocabulary.
    """
    name = ATTRIBUTE_VOCABULARY.get(attr)
    return get_vocabulary(name, context) if name else None


def serialize_terms(
    attr: str, value: str | Iterable[str], context: DexterityContent
) -> list[dict[str, Any]]:
    """Return the title and the token of each value of an attribute.

    A value without a term is left out: a room that is gone or that the user
    can't see, or a track that the event no longer has.

    :param attr: Attribute name, a key of ``ATTRIBUTE_VOCABULARY``.
    :param value: One value, or several.
    :param context: Context used to build the vocabulary.
    :returns: The title and the token of each value that has a term.
    """
    # zope-stubs omit getTerm
    vocabulary: Any = get_vocabulary_for_attr(attr, context)
    response = []
    for item in [value] if isinstance(value, str) else value:
        try:
            term = vocabulary.getTerm(item)
        except LookupError:
            continue
        response.append({"title": term.title, "token": term.token})
    return response
