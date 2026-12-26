import { describe, expect, it } from 'vitest';
import type { Registration, RegistrationStatus } from '../types/registration';
import { registrationBlockState } from './registrationBlock';

const open: RegistrationStatus = {
  '@id': 'http://localhost:8080/Plone/event/@registration',
  state: 'open',
  open: true,
  closes_at: null,
  expired: false,
  allow_anonymous_registration: true,
  registration_confirmation: 'automatic',
  requires_ticket: false,
  tickets: [],
  registration: null,
};
const membersOnly = { ...open, allow_anonymous_registration: false };
const closed: RegistrationStatus = { ...open, state: 'closed', open: false };
const noTickets = { ...open, requires_ticket: true };
const ticket = {
  UID: 't1',
  title: 'Regular',
  description: '',
  admission: true,
};
const registration: Registration = {
  code: 'PYC26-7KQ3M9XD',
  state: 'registered',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: true,
};

const state = (
  status: RegistrationStatus | null,
  rest: { isLoggedIn?: boolean; loading?: boolean; error?: string } = {},
) =>
  registrationBlockState({
    status,
    isLoggedIn: false,
    loading: false,
    error: null,
    ...rest,
  });

describe('registrationBlockState', () => {
  it.each([
    ['loading', null, { loading: true }],
    ['error', null, { error: 'No answer' }],
    ['none', null, {}],
    ['open', open, {}],
    ['open', membersOnly, { isLoggedIn: true }],
    ['open', { ...noTickets, tickets: [ticket] }, {}],
    ['login', membersOnly, {}],
    ['closed', closed, {}],
    ['expired', { ...closed, expired: true }, {}],
    // The database stays open after the deadline
    ['expired', { ...open, open: false, expired: true }, {}],
    ['noTickets', noTickets, {}],
    ['registered', { ...open, registration }, { isLoggedIn: true }],
  ] as const)('is %s', (expected, status, rest) => {
    expect(state(status as RegistrationStatus | null, rest)).toBe(expected);
  });

  it('keeps showing what it has while it loads again, and when that fails', () => {
    expect(state(open, { loading: true })).toBe('open');
    expect(state(open, { error: 'No answer' })).toBe('open');
  });

  it.each([closed, { ...closed, expired: true }, noTickets, membersOnly])(
    'keeps a registration reachable when nobody else can register',
    (status) => {
      expect(state({ ...status, registration })).toBe('registered');
    },
  );
});
