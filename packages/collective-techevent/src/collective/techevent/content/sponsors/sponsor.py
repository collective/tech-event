from collective.techevent import _
from plone.app.dexterity.textindexer import searchable
from plone.app.textfield import RichText as RichTextField
from plone.app.z3cform.widgets.richtext import RichTextFieldWidget
from plone.autoform import directives
from plone.dexterity.content import Container
from plone.supermodel import model
from zope import schema
from zope.interface import implementer
from zope.interface import Interface
from zope.schema.vocabulary import SimpleTerm
from zope.schema.vocabulary import SimpleVocabulary


LOGO_BACKGROUNDS = SimpleVocabulary([
    SimpleTerm("auto", "auto", _("Chosen from the logo")),
    SimpleTerm("light", "light", _("White")),
    SimpleTerm("mid", "mid", _("Grey")),
    SimpleTerm("dark", "dark", _("Black")),
])


class ISponsor(Interface):
    """A Sponsor in the event."""

    title = schema.TextLine(title=_("label_title", default="Title"), required=True)

    description = schema.Text(
        title=_("label_description", default="Summary"),
        description=_(
            "help_description", default="Used in item listings and search results."
        ),
        required=False,
        missing_value="",
    )
    directives.order_before(description="*")
    directives.order_before(title="*")
    text = RichTextField(
        title=_("label_text", default="Text"),
        description="",
        required=False,
    )
    directives.widget("text", RichTextFieldWidget)
    logo_background = schema.Choice(
        title=_("Logo background"),
        description=_(
            "The color behind the logo. Change it when the logo doesn't read well, "
            "such as an SVG file with white letters."
        ),
        vocabulary=LOGO_BACKGROUNDS,
        default="auto",
        required=False,
    )
    model.primary("text")  # type: ignore[attr-defined]  # plone-stubs does not export supermodel.model.primary
    searchable("text")


@implementer(ISponsor)
class Sponsor(Container):
    """Convenience subclass for ``Sponsor`` portal type."""
