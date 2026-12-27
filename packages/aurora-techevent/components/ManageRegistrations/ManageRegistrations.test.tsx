import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import config from '@plone/registry';
import type { AttendeesListing } from '@plone-collective/techevent/types/registration';
import { ManageRegistrations } from './ManageRegistrations';

const BASE = 'http://localhost:8080/Plone/event/attendees';

const listing = (
  overrides: Partial<AttendeesListing> = {},
): AttendeesListing => ({
  '@id': `${BASE}/@attendees`,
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

beforeEach(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('ManageRegistrations', () => {
  it('lists the registrations with their codes, states and counts', async () => {
    const fetchMock = answer(listing());
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);

    expect(
      await screen.findByRole('table', { name: 'Attendees' }),
    ).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toBe(
      '/@techevent-attendees/event/attendees',
    );
    expect(screen.getByRole('link', { name: 'ABC123' })).toHaveAttribute(
      'href',
      '/event/attendees/ada',
    );
    expect(screen.getByRole('button', { name: 'All 2' })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Pending 1' }),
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
    await screen.findByRole('table', { name: 'Attendees' });

    fireEvent.click(screen.getByRole('button', { name: 'Pending 1' }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenLastCalledWith(
        '/@techevent-attendees/event/attendees?review_state=pending',
        expect.anything(),
      ),
    );
    expect(screen.getByRole('button', { name: 'Pending 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('searches by name, email or code', async () => {
    vi.stubGlobal('fetch', answer(listing()));
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('table', { name: 'Attendees' });

    fireEvent.change(
      screen.getByRole('searchbox', { name: 'Search by name, email or code' }),
      {
        target: { value: 'grace' },
      },
    );
    const table = screen.getByRole('table', { name: 'Attendees' });
    expect(within(table).getByText('Grace Hopper')).toBeInTheDocument();
    expect(within(table).queryByText('Ada Lovelace')).not.toBeInTheDocument();
  });

  it('runs the transitions of a registration, then reloads the list', async () => {
    const fetchMock = answer(listing());
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('table', { name: 'Attendees' });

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

  it('finds the paths in the browser, which has no URL of the site', async () => {
    config.settings.apiPath = undefined as never;
    const fetchMock = answer(listing());
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);
    expect(await screen.findByRole('link', { name: 'ABC123' })).toHaveAttribute(
      'href',
      '/event/attendees/ada',
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Confirm Ada Lovelace' }),
    );
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        '/@techevent-transition/event/attendees/ada',
        expect.anything(),
      ),
    );
  });

  it('offers no transitions without the permission to review', async () => {
    vi.stubGlobal('fetch', answer(listing({ can_review: false })));
    render(<ManageRegistrations container="/event/attendees" />);
    await screen.findByRole('table', { name: 'Attendees' });
    expect(
      screen.queryByRole('button', { name: 'Confirm Ada Lovelace' }),
    ).not.toBeInTheDocument();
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

  /** A desk whose server keeps the states, and may refuse the transitions. */
  function setup({ refuse = false } = {}) {
    const targets = { confirm: 'registered', check_in: 'attended' } as const;
    let { items } = listing();
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (init?.method === 'POST') {
        if (refuse) return json(400, { message: 'Internal details' });
        const { transition } = JSON.parse(String(init.body)) as {
          transition: keyof typeof targets;
        };
        items = items.map((item) =>
          url.endsWith(item['@id']!.split('/').pop()!)
            ? { ...item, state: targets[transition] }
            : item,
        );
        return json(200, {});
      }
      const state = url.split('review_state=')[1];
      return json(
        200,
        listing({ items: items.filter((i) => !state || i.state === state) }),
      );
    });
    vi.stubGlobal('fetch', fetchMock);
    render(<ManageRegistrations container="/event/attendees" />);
    return fetchMock;
  }
  const press = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));

  it('checks a person in, says so, and stays on that person', async () => {
    const fetchMock = setup();
    await screen.findByText('Grace Hopper');
    press('Check in Grace Hopper');
    press('Check in Grace Hopper');
    const undo = await screen.findByRole('button', {
      name: 'Undo check-in Grace Hopper',
    });
    await waitFor(() => expect(undo).toHaveFocus());
    expect(screen.getByRole('status')).toHaveTextContent(
      'Grace Hopper: Attended',
    );
    // The second press came while the first one was on its way
    const posts = fetchMock.mock.calls.filter(([, i]) => i?.method === 'POST');
    expect(posts).toHaveLength(1);
  });

  it('goes on with the search when nobody is left in the filter', async () => {
    setup();
    await screen.findByText('Ada Lovelace');
    press('Pending 1');
    await waitFor(() =>
      expect(screen.queryByText('Grace Hopper')).not.toBeInTheDocument(),
    );
    press('Confirm Ada Lovelace');
    expect(await screen.findByText('No registrations.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus());
  });

  it('says that an action failed, and keeps the message', async () => {
    const fetchMock = setup({ refuse: true });
    await screen.findByText('Grace Hopper');
    press('Check in Grace Hopper');
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(
      'The registration of Grace Hopper did not change',
    );
    expect(alert).not.toHaveTextContent('Internal details');
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: 'Check in Grace Hopper' }),
      ).toHaveFocus(),
    );
    expect(alert).toBeInTheDocument();
  });

  it('keeps the search when the filter changes', async () => {
    setup();
    fireEvent.change(await screen.findByRole('searchbox'), {
      target: { value: 'grace' },
    });
    press('Registered 1');
    await waitFor(() =>
      expect(screen.getByText('Grace Hopper')).toBeInTheDocument(),
    );
    expect(screen.getByRole('searchbox')).toHaveValue('grace');
  });

  it('offers to load the list again after an error', async () => {
    vi.stubGlobal('fetch', answer(500));
    render(<ManageRegistrations container="/event/attendees" />);
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "The registrations didn't load",
    );
    vi.stubGlobal('fetch', answer(listing()));
    press('Try again');
    expect(await screen.findByText('Ada Lovelace')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('searchbox')).toHaveFocus());
  });
});
