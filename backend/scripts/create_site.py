from AccessControl.SecurityManagement import newSecurityManager
from Acquisition import aq_base
from collective.techevent.interfaces import IBrowserLayer
from Products.CMFPlone.factory import _DEFAULT_PROFILE
from Products.CMFPlone.factory import addPloneSite
from Products.GenericSetup.tool import SetupTool
from Testing.makerequest import makerequest
from zope.component.hooks import setSite
from zope.globalrequest import setRequest
from zope.interface import directlyProvidedBy
from zope.interface import directlyProvides

import os
import transaction


truthy = frozenset(("t", "true", "y", "yes", "on", "1"))


def asbool(s):
    """Return the boolean value ``True`` if the case-lowered value of string
    input ``s`` is a :term:`truthy string`. If ``s`` is already one of the
    boolean values ``True`` or ``False``, return it."""
    if s is None:
        return False
    if isinstance(s, bool):
        return s
    s = str(s).strip()
    return s.lower() in truthy


DELETE_EXISTING = asbool(os.getenv("DELETE_EXISTING"))
# Create example content by default
EXAMPLE_CONTENT = asbool(os.getenv("EXAMPLE_CONTENT", "1"))

# Without the request that the console gave it, which would hide a new one
root = aq_base(globals()["app"])


def app_with_request():
    """Return the application with a request of its own, as the active one.

    The catalog keeps the results of its queries in the request. The example
    sites have items with the same UIDs, so with a shared request a search in
    the second site finds the items of the first one.

    :returns: The application, wrapped in the new request.
    """
    app = makerequest(root)
    request = app.REQUEST
    directlyProvides(request, IBrowserLayer, *directlyProvidedBy(request))
    setRequest(request)
    admin = app.acl_users.getUserById("admin")
    newSecurityManager(None, admin.__of__(app.acl_users))
    return app


app = app_with_request()

# One site for each frontend, as the sister add-ons do. The site named `Plone`
# is never touched: a developer's database keeps it.
sites = (
    ("volto", "profile-demo:volto"),
    ("aurora", "profile-demo:aurora"),
)

if DELETE_EXISTING:
    to_delete = [site_id for site_id, _ in sites if site_id in app.objectIds()]
    if to_delete:
        app.manage_delObjects(to_delete)
        transaction.commit()
        app._p_jar.sync()

for site_id, demo_profile in sites:
    if site_id in app.objectIds():
        continue
    payload = {
        "title": "Tech Event for Plone",
        "profile_id": _DEFAULT_PROFILE,
        "distribution_name": "volto",
        "setup_content": False,
        "default_language": "en",
        "portal_timezone": "UTC",
    }
    # Each site starts from the application and a new request, not from those
    # of the site created before it
    setSite(None)
    app = app_with_request()
    site = addPloneSite(app, site_id, **payload)
    transaction.commit()
    # The profile steps find their site through the component hooks
    setSite(site)
    portal_setup: SetupTool = site.portal_setup
    portal_setup.runAllImportStepsFromProfile(
        "profile-collective.techevent:default"
    )
    transaction.commit()
    if EXAMPLE_CONTENT:
        portal_setup.runAllImportStepsFromProfile(demo_profile)
        transaction.commit()
    app._p_jar.sync()

setSite(None)
setRequest(None)
