/**
 * Names of the registration components in the component registry, as the
 * Volto add-on names them. Register another component under one of these
 * names to replace the default one.
 */

/** The modal the registration block opens: the form, or the registration. */
export const REGISTRATION_MODAL = 'TechEventRegistrationModal';

/** The registration form, inside the modal. */
export const REGISTRATION_FORM = 'TechEventRegistrationForm';

/**
 * The resource routes of the registration. Each name starts with a single
 * `@`, so Aurora doesn't load the content of the path for them, and none of
 * them can clash with a content path.
 */
export const REGISTRATION_ROUTES = {
  /** `GET` the status of an event, `POST` a registration. */
  registration: '@techevent-registration',
  /** `POST` the cancellation of the current user's registration. */
  cancel: '@techevent-registration-cancel',
  /** `POST` the token of an emailed link, to confirm the email address. */
  verify: '@techevent-registration-verify',
  /** `GET` the registrations of an Attendees container. */
  attendees: '@techevent-attendees',
  /** `POST` a workflow transition of one registration. */
  transition: '@techevent-transition',
  /** `GET` the event root that a page takes its event settings from. */
  eventRoot: '@techevent-event-root',
} as const;
