// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import Wrapper from '@plone/volto/storybook';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import ManageRegistrations from './ManageRegistrations';
import attendees from '../../reducers/attendees/attendees';
import { renderWithServer } from '../../testing/server';
import {
  attendeesListing,
  attendeesStore,
  tickets,
} from '../Registration/fixtures';
import type { AttendeesListing } from '@plone-collective/techevent/types/registration';

function renderDesk(
  data: AttendeesListing | null = attendeesListing,
  store: Record<string, unknown> = attendeesStore(data),
) {
  return render(
    <Wrapper
      anonymous
      location="/registrations/manage-registrations"
      customStore={store}
    >
      <ManageRegistrations />
    </Wrapper>,
  );
}

// Volto's error pages read the site and the user session
const failed = (errorStatus: number, token: string | null = null) => ({
  attendees: { data: null, loading: false, error: 'Error', errorStatus },
  site: { data: {} },
  userSession: { token },
});

const rows = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('.attendees-table tbody tr'));

describe('ManageRegistrations', () => {
  it('has its own title', () => {
    const { container } = renderDesk();
    expect(container.querySelector('h1')?.textContent).toBe(
      'Manage registrations',
    );
  });

  it('lists the registrations with their email and state', () => {
    const { container } = renderDesk();
    expect(rows(container)).toHaveLength(2);
    const cells = Array.from(rows(container)[0].querySelectorAll('td')).map(
      (cell) => cell.textContent,
    );
    expect(cells.slice(0, 4)).toEqual([
      'PYC26-7KQ3M9XD',
      'Ada Lovelace',
      'ada@example.org',
      'Registered',
    ]);
    expect(cells[4]).toBe('Check inCancel');
  });

  it('links each code to its registration', () => {
    const { container } = renderDesk();
    const link = rows(container)[0].querySelector('td a');
    expect(link?.getAttribute('href')).toBe('/event/attendees/PYC26-7KQ3M9XD');
  });

  it('counts the registrations per state', () => {
    const { container } = renderDesk();
    const filters = Array.from(
      container.querySelectorAll('.attendees-filter button'),
    ).map((item) => item.textContent);
    expect(filters).toEqual([
      'All 2',
      'Pending 1',
      'Registered 1',
      'Attended 0',
      'Cancelled 0',
    ]);
  });

  it('searches by name, email or code', () => {
    const { container } = renderDesk();
    fireEvent.change(container.querySelector('.attendees-search input')!, {
      target: { value: 'grace' },
    });
    expect(rows(container)).toHaveLength(1);
    expect(rows(container)[0].textContent).toContain('Grace Hopper');
  });

  it('hides the actions from those who cannot review', () => {
    const { container } = renderDesk({
      ...attendeesListing,
      can_review: false,
    });
    expect(container.querySelectorAll('.attendees-table button')).toHaveLength(
      0,
    );
  });

  it('says when the deadline passed', () => {
    const { container } = renderDesk({
      ...attendeesListing,
      open: false,
      expired: true,
    });
    expect(container.querySelector('.registration-message')?.textContent).toBe(
      'The registration deadline has passed.',
    );
  });

  it('says when there are no registrations', () => {
    const { container } = renderDesk({
      ...attendeesListing,
      items: [],
      items_total: 0,
      counts: { pending: 0, registered: 0, attended: 0, cancelled: 0 },
    });
    expect(container.textContent).toContain('No registrations.');
  });

  it('shows no filters before the registrations load', () => {
    const { container } = renderDesk(null);
    expect(container.querySelector('.attendees-filter')).toBeNull();
    expect(container.querySelector('.attendees-table')).toBeNull();
  });

  it('is not found outside an Attendees container', () => {
    const { container } = renderDesk(null, failed(404));
    expect(container.textContent).toContain(
      'This page does not seem to exist…',
    );
    expect(container.querySelector('#page-manage-registrations')).toBeNull();
  });

  it('sends anonymous visitors to log in', () => {
    const { container } = renderDesk(null, failed(401));
    // Volto's Unauthorized page redirects to the login form
    expect(container.textContent).toBe('');
  });

  it.each([401, 403])('is unauthorized for other users (%i)', (status) => {
    const { container } = renderDesk(null, failed(status, 'token'));
    expect(container.textContent).toContain(
      'You are trying to access a protected resource.',
    );
    expect(container.querySelector('#page-manage-registrations')).toBeNull();
  });

  it('shows other errors on the desk', () => {
    const { container } = renderDesk(null, failed(500));
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      "The registrations didn't loadTry again in a few minutes.",
    );
  });

  it('has a ticket column only for an event with tickets', () => {
    const headers = (container: HTMLElement) =>
      Array.from(container.querySelectorAll('th')).map((th) => th.textContent);
    expect(headers(renderDesk().container)).not.toContain('Ticket');
    const [ada, ...others] = attendeesListing.items;
    const { container } = renderDesk({
      ...attendeesListing,
      requires_ticket: true,
      items: [{ ...ada, ticket: tickets[0] }, ...others],
    });
    expect(headers(container)).toContain('Ticket');
    expect(rows(container)[0].textContent).toContain('Full conference');
  });
});

describe('ManageRegistrations with a server', () => {
  type Item = AttendeesListing['items'][number];
  const targets: Record<string, Item['state']> = {
    confirm: 'registered',
    check_in: 'attended',
    undo_check_in: 'registered',
    cancel: 'cancelled',
    revert: 'pending',
  };

  /** A desk with a server that keeps the states, and refuses `failing`. */
  function setup({ failing = '', broken = false } = {}) {
    const server = { broken };
    let items: Item[] = [
      ...attendeesListing.items,
      {
        ...attendeesListing.items[0],
        '@id': '/event/attendees/PYC26-3',
        UID: 'uid-mary',
        code: 'PYC26-3',
        title: 'Mary Jackson',
        email: 'mary@example.org',
      },
    ];
    const desk = renderWithServer(<ManageRegistrations />, {
      location: '/registrations/manage-registrations',
      reducers: { attendees },
      answer: ({ op, path }) => {
        if (op === 'post') {
          const [id, transition] = path.split('/@workflow/');
          if (transition === failing) throw new Error('No way');
          items = items.map((item) =>
            flattenToAppURL(item['@id']) === id
              ? { ...item, state: targets[transition] }
              : item,
          );
          return {};
        }
        if (server.broken) throw new Error('No answer');
        const state = path.split('review_state=')[1];
        const counts = { pending: 0, registered: 0, attended: 0, cancelled: 0 };
        items.forEach((item) => (counts[item.state] += 1));
        return {
          ...attendeesListing,
          counts,
          items: items.filter((item) => !state || item.state === state),
        };
      },
    });
    return { ...desk, server };
  }

  const press = (name: string) =>
    fireEvent.click(screen.getByRole('button', { name }));
  const people = () =>
    Array.from(document.querySelectorAll('.attendees-name')).map(
      (cell) => cell.textContent,
    );

  it('checks a person in, says so, and stays on that person', async () => {
    const { requests } = setup();
    await screen.findByText('Ada Lovelace');
    press('Check in Ada Lovelace');
    const undo = await screen.findByRole('button', {
      name: 'Undo check-in Ada Lovelace',
    });
    expect(requests.map(({ op, path }) => `${op} ${path}`)).toEqual([
      'get /registrations/@attendees',
      'post /event/attendees/PYC26-7KQ3M9XD/@workflow/check_in',
      'get /registrations/@attendees',
    ]);
    expect(screen.getByRole('status').textContent).toBe(
      'Ada Lovelace: Attended',
    );
    await waitFor(() => expect(document.activeElement).toBe(undo));
    expect(undo.hasAttribute('aria-disabled')).toBe(false);
  });

  it('goes on with the next person when one leaves the filter', async () => {
    setup();
    await screen.findByText('Ada Lovelace');
    press('Registered 2');
    await waitFor(() =>
      expect(people()).toEqual(['Ada Lovelace', 'Mary Jackson']),
    );
    press('Check in Ada Lovelace');
    await waitFor(() => expect(people()).toEqual(['Mary Jackson']));
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        'Check in Mary Jackson',
      ),
    );
    press('Check in Mary Jackson');
    // Nobody is left: the search is what comes next
    await waitFor(() => expect(people()).toEqual([]));
    await waitFor(() =>
      expect(document.activeElement?.id).toBe('attendees-search'),
    );
  });

  it('says that an action failed, and keeps the message', async () => {
    setup({ failing: 'check_in' });
    await screen.findByText('Ada Lovelace');
    press('Check in Ada Lovelace');
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(
      'The registration of Ada Lovelace did not changeCheck its state, and try again.',
    );
    await waitFor(() =>
      expect(document.activeElement?.getAttribute('aria-label')).toBe(
        'Check in Ada Lovelace',
      ),
    );
    expect(screen.getByRole('alert')).toBe(alert);
    expect(screen.getByRole('status').textContent).toBe('');
  });

  it('takes one action at a time', async () => {
    const { requests } = setup();
    await screen.findByText('Ada Lovelace');
    press('Check in Ada Lovelace');
    press('Check in Ada Lovelace');
    press('Cancel Mary Jackson');
    await screen.findByRole('button', { name: 'Undo check-in Ada Lovelace' });
    expect(requests.filter(({ op }) => op === 'post')).toHaveLength(1);
  });

  it('keeps the search when the filter changes', async () => {
    setup();
    const search = (await screen.findByLabelText(
      'Search by name, email or code',
    )) as HTMLInputElement;
    fireEvent.change(search, { target: { value: 'mary' } });
    press('Registered 2');
    await waitFor(() => expect(people()).toEqual(['Mary Jackson']));
    expect(search.value).toBe('mary');
    expect(
      screen
        .getByRole('button', { name: 'Registered 2' })
        .getAttribute('aria-pressed'),
    ).toBe('true');
  });

  it('loads the list again after an error', async () => {
    const { server } = setup({ broken: true });
    fireEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    // It failed once more: the focus is still on the button
    await waitFor(() =>
      expect(document.activeElement?.textContent).toBe('Try again'),
    );
    server.broken = false;
    press('Try again');
    await screen.findByText('Ada Lovelace');
    await waitFor(() =>
      expect(document.activeElement?.id).toBe('attendees-search'),
    );
  });
});
