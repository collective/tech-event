import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import config from '@plone/registry';
import type { AttendeesListing } from '@plone-collective/techevent/types/registration';
import {
  ManageRegistrations,
  matches,
  TRANSITIONS,
} from './ManageRegistrations';

const BASE = 'http://localhost:8080/Plone/event/attendees';

const listing = (
  overrides: Partial<AttendeesListing> = {},
): AttendeesListing => ({
  '@id': BASE,
  state: 'open',
  open: true,
  closes_at: null,
  expired: false,
  allow_anonymous_registration: true,
  registration_confirmation: 'email',
  requires_ticket: false,
  tickets: [],
  items_total: 2,
  counts: { pending: 1, registered: 1, attended: 0, cancelled: 0 },
  can_review: true,
  items: [
    {
      UID: 'u1',
      '@id': `${BASE}/ada`,
      title: 'Ada Lovelace',
      code: 'ABC123',
      state: 'pending',
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.org',
      email_verified: true,
      ticket: null,
    },
    {
      UID: 'u2',
      '@id': `${BASE}/grace`,
      title: 'Grace Hopper',
      code: 'XYZ789',
      state: 'registered',
      first_name: 'Grace',
      last_name: 'Hopper',
      email: 'grace@example.org',
      email_verified: true,
      ticket: null,
    },
  ],
  ...overrides,
});

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

/** Answers the attendees route with a listing, and the transition route with an empty answer. */
const answer = (value: AttendeesListing | number) =>
  vi.fn(async (_url: string, init?: RequestInit) => {
    if (init?.method === 'POST') return json(200, {});
    if (typeof value === 'number') return json(value, { message: 'nope' });
    return json(200, value);
  });

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('matches', () => {
  const item = listing().items[0];
  it('matches the name, the email or the code, ignoring case', () => {
    expect(matches(item, 'LOVELACE')).toBe(true);
    expect(matches(item, 'ada@')).toBe(true);
    expect(matches(item, 'abc')).toBe(true);
    expect(matches(item, 'grace')).toBe(false);
    expect(matches(item, '  ')).toBe(true);
  });
});

describe('ManageRegistrations', () => {
  it('lists the registrations with their codes, states and counts', async () => {
    const fetchMock = answer(listing());
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);

    expect(
      await screen.findByRole('grid', { name: 'Attendees' }),
    ).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe(
      '/@techevent-attendees/event/attendees',
    );
    expect(screen.getByRole('link', { name: 'ABC123' })).toHaveAttribute(
      'href',
      '/event/attendees/ada',
    );
    expect(screen.getByRole('button', { name: 'All (2)' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Pending \(1\)/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back' })).toHaveAttribute(
      'href',
      '/event/attendees',
    );
  });

  it('filters by state through the review_state of the route', async () => {
    const fetchMock = answer(listing());
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('grid', { name: 'Attendees' });

    fireEvent.click(screen.getByRole('button', { name: /Pending \(1\)/ }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/@techevent-attendees/event/attendees?review_state=pending',
        expect.anything(),
      ),
    );
    expect(
      screen.getByRole('button', { name: /Pending \(1\)/ }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('searches by name, email or code', async () => {
    vi.stubGlobal('fetch', answer(listing()));
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('grid', { name: 'Attendees' });

    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Search by name, email or code' }),
      {
        target: { value: 'grace' },
      },
    );
    const table = screen.getByRole('grid', { name: 'Attendees' });
    expect(within(table).getByText('Grace Hopper')).toBeInTheDocument();
    expect(within(table).queryByText('Ada Lovelace')).not.toBeInTheDocument();
  });

  it('runs the transitions of a registration, then reloads the list', async () => {
    const fetchMock = answer(listing());
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('grid', { name: 'Attendees' });

    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm Ada Lovelace' }),
    );
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        '/@techevent-transition/event/attendees/ada',
        expect.objectContaining({ method: 'POST' }),
      ),
    );
    const post = fetchMock.mock.calls.find(
      ([, init]) => init?.method === 'POST',
    );
    expect(JSON.parse(String(post?.[1]?.body))).toEqual({
      transition: 'confirm',
    });
    await waitFor(() =>
      expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(3),
    );
  });

  it('offers no transitions without the permission to review', async () => {
    vi.stubGlobal('fetch', answer(listing({ can_review: false })));
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('grid', { name: 'Attendees' });
    expect(
      screen.queryByRole('button', { name: 'Confirm Ada Lovelace' }),
    ).not.toBeInTheDocument();
  });

  it('offers the transitions of each state', () => {
    expect(TRANSITIONS.pending.map(({ id }) => id)).toEqual([
      'confirm',
      'cancel',
    ]);
    expect(TRANSITIONS.registered.map(({ id }) => id)).toEqual([
      'check_in',
      'cancel',
    ]);
    expect(TRANSITIONS.attended.map(({ id }) => id)).toEqual(['undo_check_in']);
    expect(TRANSITIONS.cancelled.map(({ id }) => id)).toEqual(['revert']);
  });

  it('says that the event takes no registrations when it has no Attendees container', async () => {
    vi.stubGlobal('fetch', answer(404));
    render(<ManageRegistrations container="/event" />);
    expect(
      await screen.findByText('This event does not take registrations.'),
    ).toBeInTheDocument();
  });

  it('says that the user may not manage the registrations when refused', async () => {
    vi.stubGlobal('fetch', answer(403));
    render(<ManageRegistrations container="/event/attendees" />);
    expect(
      await screen.findByText(
        'You are not allowed to manage these registrations.',
      ),
    ).toBeInTheDocument();
  });
});
