import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router';
import config from '@plone/registry';
import RegistrationVerifyPage from './verifyPage';
import ManageRegistrationsPage from './manageRegistrationsPage';

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('RegistrationVerifyPage', () => {
  it('confirms the token of the query string for the event of the path', async () => {
    const fetchMock = vi.fn(
      async (_url: string) =>
        new Response(
          JSON.stringify({
            code: 'ABC123',
            state: 'pending',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.org',
            email_verified: true,
            ticket: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={['/event/registration/verify?token=tok']}>
        <RegistrationVerifyPage />
      </MemoryRouter>,
    );
    expect(
      await screen.findByText('Your email address is confirmed.'),
    ).toBeInTheDocument();
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/@techevent-registration-verify/event');
    expect(JSON.parse(String(init.body))).toEqual({ token: 'tok' });
  });

  it('asks for a valid link when the query string has no token', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={['/registration/verify']}>
        <RegistrationVerifyPage />
      </MemoryRouter>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This link is invalid or has expired.',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('ManageRegistrationsPage', () => {
  it('lists the registrations of the Attendees container of the path', async () => {
    const fetchMock = vi.fn(
      async (_url: string) =>
        new Response(
          JSON.stringify({
            open: true,
            expired: false,
            closes_at: null,
            requires_ticket: false,
            tickets: [],
            items_total: 0,
            counts: { pending: 0, registered: 0, attended: 0, cancelled: 0 },
            can_review: false,
            items: [],
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={['/event/attendees/manage-registrations']}>
        <ManageRegistrationsPage />
      </MemoryRouter>,
    );
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(fetchMock.mock.calls[0][0]).toBe(
      '/@techevent-attendees/event/attendees',
    );
    expect(await screen.findByText('No registrations.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: 'Back' }));
  });
});
