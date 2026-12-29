/**
 * The registrations that both add-ons render in their tests, and the elements
 * and classes that each part must give, as `sessionMarkup.ts` does for the
 * sessions.
 *
 * Only the add-ons' tests use this file. The package doesn't publish it.
 */
import type {
  AttendeesListing,
  Registration,
  Ticket,
} from '../src/types/registration';

export { outline } from './sessionMarkup';

export const ATTENDEES_URL = 'http://localhost:8080/Plone/event/attendees';

export const tickets: Ticket[] = [
  {
    UID: 'full',
    title: 'Full conference',
    description: 'All days and tutorials',
    admission: true,
  },
  { UID: 'tutorials', title: 'Tutorials only', description: '', admission: true },
];

export const pending: Registration = {
  code: 'PYC26-7KQ3M9XD',
  state: 'pending',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: false,
  ticket: tickets[0],
};

export const listing: AttendeesListing = {
  '@id': `${ATTENDEES_URL}/@attendees`,
  state: 'open',
  open: true,
  closes_at: '2030-11-20T21:00:00+00:00',
  expired: false,
  allow_anonymous_registration: true,
  registration_confirmation: 'manual',
  requires_ticket: true,
  tickets,
  items: [
    {
      ...pending,
      state: 'registered',
      code: pending.code ?? '',
      '@id': `${ATTENDEES_URL}/${pending.code}`,
      title: 'Ada Lovelace',
      UID: 'uid-ada',
    },
  ],
  items_total: 1,
  counts: { pending: 0, registered: 1, attended: 0, cancelled: 0 },
  can_review: true,
};

export const attendee = {
  id: pending.code,
  title: 'Ada Lovelace',
  email: 'ada@example.org',
  email_verified: true,
  review_state: 'registered' as const,
  ticket: { token: 'full', title: 'Full conference' },
};

const lines = (text: string) => text.replace(/^\n/, '');

export const expectedRegistrationMarkup = {
  form: lines(`
form.registration-form
  div.registration-form-summary
    div.registration-notice.is-danger
      svg.techeventIcon
      div
        p.registration-notice-title
        p
  div.registration-field
    label
    input
    p.registration-field-error
      svg.techeventIcon
      span
  div.registration-field
    label
    input
    p.registration-field-error
      svg.techeventIcon
      span
  div.registration-field
    label
    input
    p.registration-field-error
      svg.techeventIcon
      span
  fieldset.registration-tickets
    legend
    label.registration-ticket-card
      input
      span
        span.registration-ticket-title
        span.registration-ticket-description
    label.registration-ticket-card
      input
      span
        span.registration-ticket-title
    p.registration-field-error
      svg.techeventIcon
      span
  button.registration-button.is-primary
`),
  summary: lines(`
div.registration-summary
  dl.registration-facts
    div.registration-code-box
      dt
      dd.registration-code
    div
      dt
      dd.registration-ticket
    div
      dt
      dd
        span.registration-state.registration-state-pending
          svg.techeventIcon
  div.registration-notice.is-info.registration-next-step
    svg.techeventIcon
    div
      p
  div.registration-notice.is-warning.registration-cancel-confirm
    svg.techeventIcon
    div
      p.registration-notice-title
      p
      div.registration-actions
        button.registration-button
        button.registration-button.is-danger
`),
  attendee: lines(`
div.registration-summary
  dl.registration-facts
    div.registration-code-box
      dt
      dd.registration-code
    div
      dt
      dd.registration-ticket
    div
      dt
      dd
        span.registration-state.registration-state-registered
          svg.techeventIcon
    div
      dt
      dd.attendee-email
        span
        span.attendee-email-status.is-confirmed
          svg.techeventIcon
`),
  desk: lines(`
div.attendees-list
  table.attendees-table
    thead
      tr
        th
        th
        th
        th
        th
        th
    tbody
      tr
        td.attendees-code.registration-code
          a
        td.attendees-name
        td.attendees-ticket
        td.attendees-email
        td.attendees-state
          span.registration-state.registration-state-registered
            svg.techeventIcon
        td.attendees-actions
          div.registration-actions
            button.registration-button.is-primary
            button.registration-button
`),
};
