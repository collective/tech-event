"""Self-registration for an event.

Visitors never get permissions on the Attendees container: these functions
create and change Attendees on their behalf, after checking what they may
do. The REST services in :mod:`collective.techevent.users.services` are thin
wrappers around them.
"""

from collective.techevent import _
from collective.techevent.users.content.attendee import Attendee
from collective.techevent.users.content.attendee import IAttendee
from collective.techevent.users.content.attendees import Attendees
from collective.techevent.users.content.attendees import CONFIRMATION_AUTOMATIC
from collective.techevent.users.content.attendees import CONFIRMATION_EMAIL
from collective.techevent.users.content.attendees import OPEN_STATE
from collective.techevent.users.content.ticket import Ticket
from collective.techevent.users.emails import send_duplicate_notice
from collective.techevent.users.emails import send_verification
from collective.techevent.users.tokens import InvalidToken
from collective.techevent.users.tokens import read_token
from collective.techevent.users.utils import duplicate_message
from collective.techevent.users.utils import find_attendees
from collective.techevent.users.utils import find_tickets
from collective.techevent.users.utils import is_organizer
from collective.techevent.users.utils import normalize_email
from plone import api
from plone.restapi.serializer.converters import json_compatible
from typing import Any
from zope.i18nmessageid import Message
from zope.schema import ValidationError


CANCELLABLE_STATES = ("pending", "registered")

# The state of every new anonymous registration: the initial state of the workflow
ANONYMOUS_STATE = "pending"

EMAIL_FIELD = IAttendee.get("email")


class RegistrationError(Exception):
    """A registration request that cannot be carried out.

    :param status: The HTTP status the REST service answers with.
    :param type_: A short name for the error, for API clients.
    :param message: The message for the registrant, translatable.
    """

    def __init__(self, status: int, type_: str, message: Message | str) -> None:
        super().__init__(message)
        self.status = status
        self.type = type_
        self.message = message


def _set_owner(attendee: Attendee, user_id: str | None) -> None:
    """Make an account, and only that account, the owner of a registration.

    :param attendee: The Attendee.
    :param user_id: The account; ``None`` leaves the Attendee without owner.
    """
    local_roles = dict(attendee.get_local_roles())
    if local_roles:
        attendee.manage_delLocalRoles(list(local_roles))
    if user_id:
        attendee.manage_setLocalRoles(user_id, ["Owner"])
    attendee.reindexObjectSecurity()


def _account(user: Any) -> dict[str, str]:
    """Return the names and email of an account, to pre-fill a registration.

    :param user: The member.
    :returns: ``first_name``, ``last_name`` and ``email``; the full name is
        split at its first space.
    """
    fullname = (user.getProperty("fullname", "") or "").strip()
    first_name, _sep, last_name = fullname.partition(" ")
    return {
        "first_name": first_name,
        "last_name": last_name.strip(),
        "email": (user.getProperty("email", "") or "").strip(),
    }


def _tickets(container: Attendees) -> list[Ticket]:
    """Return the tickets of an event, in the order of the container.

    :param container: The Attendees container of the event.
    :returns: Its tickets.
    """
    return [brain._unrestrictedGetObject() for brain in find_tickets(container)]


def _serialize_ticket(ticket: Ticket) -> dict[str, Any]:
    """Describe a ticket.

    :param ticket: The Ticket.
    :returns: Its ``UID``, ``title``, ``description`` and ``admission``.
    """
    return {
        "UID": ticket.UID(),
        "title": ticket.title,
        "description": ticket.description,
        "admission": bool(ticket.admission),
    }


def tickets_by_uid(container: Attendees) -> dict[str, dict[str, Any]]:
    """Describe the tickets of an event, available now or not.

    :param container: The Attendees container of the event.
    :returns: The description of each ticket, keyed by its UID.
    """
    return {ticket.UID(): _serialize_ticket(ticket) for ticket in _tickets(container)}


def registration_status(container: Attendees) -> dict[str, Any]:
    """Describe whether, and how, an event takes registrations.

    :param container: The Attendees container of the event.
    :returns: The state of the container, whether it takes registrations,
        the deadline and the settings a registration form needs. An event
        with tickets has ``requires_ticket``; ``tickets`` lists those
        available now.
    """
    closes_at = container.closes_at()
    tickets = _tickets(container)
    return {
        "state": api.content.get_state(container),
        "open": container.is_open,
        "closes_at": json_compatible(closes_at) if closes_at else None,
        "expired": container.expired,
        "allow_anonymous_registration": bool(container.allow_anonymous_registration),
        "registration_confirmation": container.registration_confirmation,
        "requires_ticket": bool(tickets),
        "tickets": [
            _serialize_ticket(ticket) for ticket in tickets if ticket.is_available
        ],
    }


def serialize_registration(
    attendee: Attendee, tickets: dict[str, dict[str, Any]] | None = None
) -> dict[str, Any]:
    """Describe a registration for its registrant.

    :param attendee: The Attendee.
    :param tickets: The result of :func:`tickets_by_uid`, for callers
        serializing many registrations of one event.
    :returns: The registration code, state, ticket and personal data. The
        ticket is ``None`` without one, or when it was deleted. ``@id`` only
        when the current user organizes the Attendees container.
    """
    if tickets is None:
        tickets = tickets_by_uid(attendee.__parent__)
    data: dict[str, Any] = {
        "code": attendee.getId(),
        "state": api.content.get_state(attendee),
        "first_name": attendee.first_name,
        "last_name": attendee.last_name,
        "email": attendee.email,
        "email_verified": bool(attendee.email_verified),
        "ticket": tickets.get(attendee.ticket),
    }
    if is_organizer(attendee.__parent__):
        data["@id"] = attendee.absolute_url()
    return data


def link_registration(container: Attendees, user: Any) -> Attendee | None:
    """Return the registration of an account, linking it when needed.

    A registration made without an account, whose email address was
    verified and is the account's, becomes the account's. An unverified
    address is never linked: anyone can type someone else's address.

    :param container: The Attendees container of the event.
    :param user: The member.
    :returns: The Attendee of the account, or ``None``.
    """
    user_id = user.getId()
    for brain in find_attendees(container, attendee_user_id=user_id):
        return brain._unrestrictedGetObject()
    email = normalize_email(user.getProperty("email", ""))
    if not email:
        return None
    for brain in find_attendees(container, attendee_email=email):
        attendee = brain._unrestrictedGetObject()
        if attendee.user_id or not attendee.email_verified:
            continue
        attendee.user_id = user_id
        _set_owner(attendee, user_id)
        attendee.reindexObject()
        return attendee
    return None


def account_defaults(user: Any) -> dict[str, str]:
    """Return what a registration form pre-fills for an account.

    :param user: The member.
    :returns: ``first_name``, ``last_name`` and ``email``.
    """
    return _account(user)


def _check_open(container: Attendees) -> None:
    """Refuse a registration when the event does not take any.

    :param container: The Attendees container of the event.
    :raises RegistrationError: ``403`` when the container is not open, or
        its deadline passed.
    """
    if api.content.get_state(container) != OPEN_STATE:
        raise RegistrationError(
            403, "RegistrationClosed", _("Registration is not open.")
        )
    if container.expired:
        raise RegistrationError(
            403,
            "RegistrationDeadlinePassed",
            _("The registration deadline has passed."),
        )


def _clean(data: dict[str, Any], defaults: dict[str, str]) -> dict[str, str]:
    """Validate the personal data of a registration.

    :param data: The data sent by the registrant.
    :param defaults: Values for what the registrant left out.
    :returns: ``first_name``, ``last_name`` and ``email``, stripped.
    :raises RegistrationError: ``400`` for a missing or invalid value.
    """
    cleaned: dict[str, str] = {}
    for name in ("first_name", "last_name", "email"):
        value = data.get(name)
        if value is None:
            value = defaults.get(name, "")
        if not isinstance(value, str) or not value.strip():
            raise RegistrationError(
                400,
                "BadRequest",
                _("Missing value: ${field}", mapping={"field": name}),
            )
        cleaned[name] = value.strip()
    try:
        EMAIL_FIELD.validate(cleaned["email"])
    except ValidationError:
        raise RegistrationError(
            400, "BadRequest", _("Invalid email address.")
        ) from None
    return cleaned


def _choose_ticket(container: Attendees, data: dict[str, Any]) -> str | None:
    """Return the ticket of a new registration.

    :param container: The Attendees container of the event.
    :param data: The data sent by the registrant.
    :returns: The UID of the ticket: the one chosen, or the only one
        available. ``None`` when the event has no tickets.
    :raises RegistrationError: ``403`` when none is available, ``400`` when
        one must be chosen, or the chosen one is not available.
    """
    tickets = _tickets(container)
    if not tickets:
        return None
    available = [ticket.UID() for ticket in tickets if ticket.is_available]
    if not available:
        raise RegistrationError(
            403, "TicketsUnavailable", _("No tickets are available.")
        )
    uid = data.get("ticket")
    if not uid:
        if len(available) == 1:
            return available[0]
        raise RegistrationError(
            400, "BadRequest", _("Missing value: ${field}", mapping={"field": "ticket"})
        )
    if uid not in available:
        raise RegistrationError(400, "BadRequest", _("This ticket is not available."))
    return uid


def _tickets_answer(
    container: Attendees, ticket_uid: str | None
) -> dict[str, Any] | None:
    """Describe the ticket of a registration, as the answer to a POST does.

    :param container: The Attendees container of the event.
    :param ticket_uid: The UID of the chosen ticket, or ``None``.
    :returns: The description of the ticket, or ``None``.
    """
    if not ticket_uid:
        return None
    return tickets_by_uid(container).get(ticket_uid)


def _anonymous_answer(
    cleaned: dict[str, str], ticket: dict[str, Any] | None
) -> dict[str, Any]:
    """Answer an anonymous registration, whether or not the address is new.

    The answer is built from what the visitor sent and from what is always
    true of a new anonymous registration: it is pending and its address is
    not verified. Nothing comes from an existing registration, and there is
    no registration code: it arrives by email.

    :param cleaned: The validated personal data of the visitor.
    :param ticket: The description of the chosen ticket, or ``None``.
    :returns: The registration as the visitor may see it.
    """
    return {
        "state": ANONYMOUS_STATE,
        "first_name": cleaned["first_name"],
        "last_name": cleaned["last_name"],
        "email": cleaned["email"],
        "email_verified": False,
        "ticket": ticket,
    }


def _create(
    container: Attendees,
    cleaned: dict[str, str],
    user_id: str | None,
    email_verified: bool,
    ticket_uid: str | None,
) -> Attendee:
    """Create the Attendee of a registration.

    :param container: The Attendees container of the event.
    :param cleaned: The validated personal data.
    :param user_id: The account of the registration, if any.
    :param email_verified: Whether the address is already verified.
    :param ticket_uid: The UID of the chosen ticket, or ``None``.
    :returns: The new Attendee.
    """
    with api.env.adopt_roles(["Manager"]):
        # The title only lets plone.api call the name chooser, which names
        # the Attendee with a registration code; the title itself is computed
        attendee = api.content.create(
            container=container,
            type="Attendee",
            title=f"{cleaned['first_name']} {cleaned['last_name']}",
            first_name=cleaned["first_name"],
            last_name=cleaned["last_name"],
            email=cleaned["email"],
            user_id=user_id,
            email_verified=email_verified,
            ticket=ticket_uid,
        )
        _set_owner(attendee, user_id)
    return attendee


def register(container: Attendees, data: dict[str, Any]) -> dict[str, Any]:
    """Register the current user, or an anonymous visitor, for an event.

    An anonymous visitor gets the same answer whether the address is new or
    already registered: when it is, the owner of the address is emailed
    instead, and nothing is created or changed. Validation comes first, so
    errors that do not depend on the address are the same for both. Logged-in
    users keep the specific ``409`` messages.

    :param container: The Attendees container of the event.
    :param data: ``first_name``, ``last_name`` and ``email``. For a logged-in
        user, each defaults to the account's. ``ticket`` is the UID of the
        chosen ticket, for an event with tickets.
    :returns: The registration: for a logged-in user, its description with
        the registration code; for an anonymous visitor, the same description
        without the code.
    :raises RegistrationError: ``403`` when registration is not open, the
        deadline passed or no ticket is available, ``401`` for an anonymous
        visitor when the event only takes registrations from accounts,
        ``400`` for invalid data, ``409`` for a duplicate of a logged-in user.
    """
    _check_open(container)
    anonymous = api.user.is_anonymous()
    if anonymous and not container.allow_anonymous_registration:
        raise RegistrationError(
            401, "Unauthorized", _("Log in to register for this event.")
        )
    user = api.user.get_current()
    account = {} if anonymous else _account(user)
    cleaned = _clean(data, account)
    ticket_uid = _choose_ticket(container, data)
    if anonymous:
        return _register_anonymous(container, cleaned, ticket_uid)
    user_id = user.getId()
    if message := duplicate_message(container, email=cleaned["email"], user_id=user_id):
        raise RegistrationError(409, "Conflict", message)
    # The address of an account counts as verified
    email_verified = normalize_email(account["email"]) == normalize_email(
        cleaned["email"]
    )
    attendee = _create(container, cleaned, user_id, email_verified, ticket_uid)
    if container.registration_confirmation == CONFIRMATION_EMAIL:
        send_verification(attendee)
    return serialize_registration(attendee)


def _register_anonymous(
    container: Attendees, cleaned: dict[str, str], ticket_uid: str | None
) -> dict[str, Any]:
    """Register an anonymous visitor, or tell the owner of a registered address.

    :param container: The Attendees container of the event.
    :param cleaned: The validated personal data of the visitor.
    :param ticket_uid: The UID of the chosen ticket, or ``None``.
    :returns: The answer of :func:`_anonymous_answer`, the same in both cases.
    """
    ticket = _tickets_answer(container, ticket_uid)
    existing = find_attendees(
        container, attendee_email=normalize_email(cleaned["email"])
    )
    if existing:
        send_duplicate_notice(existing[0]._unrestrictedGetObject())
    else:
        attendee = _create(container, cleaned, None, False, ticket_uid)
        send_verification(attendee)
    return _anonymous_answer(cleaned, ticket)


def cancel(container: Attendees) -> Attendee:
    """Cancel the registration of the current user.

    :param container: The Attendees container of the event.
    :returns: The cancelled Attendee.
    :raises RegistrationError: ``401`` for an anonymous visitor, ``404``
        without a registration, ``409`` when it can no longer be cancelled.
    """
    if api.user.is_anonymous():
        raise RegistrationError(
            401, "Unauthorized", _("Log in to cancel your registration.")
        )
    attendee = link_registration(container, api.user.get_current())
    if attendee is None:
        raise RegistrationError(
            404, "NotFound", _("You are not registered for this event.")
        )
    if api.content.get_state(attendee) not in CANCELLABLE_STATES:
        raise RegistrationError(
            409, "Conflict", _("This registration can no longer be cancelled.")
        )
    # The owner may cancel: the workflow guard checks the current user
    api.content.transition(obj=attendee, transition="cancel")
    return attendee


def verify(container: Attendees, token: str) -> Attendee:
    """Verify the email address of a registration, from the emailed link.

    Under the ``automatic`` and ``email`` policies, this also confirms the
    registration. Under ``manual``, it waits for an organizer.

    :param container: The Attendees container of the event.
    :param token: The token from the link.
    :returns: The Attendee.
    :raises RegistrationError: ``400`` for an invalid or expired token, or
        one for another event.
    """
    invalid = RegistrationError(
        400, "InvalidToken", _("This link is invalid or has expired.")
    )
    try:
        uid = read_token(token)
    except InvalidToken:
        raise invalid from None
    brains = list(api.content.find(UID=uid, portal_type="Attendee", unrestricted=True))
    if not brains:
        raise invalid
    attendee = brains[0]._unrestrictedGetObject()
    if attendee.__parent__.UID() != container.UID():
        raise invalid
    if not attendee.email_verified:
        attendee.email_verified = True
        attendee.reindexObject()
    policy = container.registration_confirmation
    confirms = policy in (CONFIRMATION_AUTOMATIC, CONFIRMATION_EMAIL)
    if confirms and api.content.get_state(attendee) == "pending":
        with api.env.adopt_roles(["Manager"]):
            api.content.transition(obj=attendee, transition="confirm")
    return attendee
