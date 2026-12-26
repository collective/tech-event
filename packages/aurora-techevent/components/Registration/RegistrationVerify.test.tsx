import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import config from '@plone/registry';
import RegistrationVerify from './RegistrationVerify';
import type { Registration } from '@plone-collective/techevent/types/registration';

const registration: Registration = {
  code: 'ABC123',
  state: 'pending',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: true,
  ticket: null,
};

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('RegistrationVerify', () => {
  it('asks for the link again when it has no token, and calls nothing', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<RegistrationVerify token="" eventRoot="/event" />);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This link is invalid or has expired.',
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Open the link in the email again, or register once more.',
    );
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Confirm your email address',
      }),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('confirms the token through the verify route and shows the registration', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify(registration), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<RegistrationVerify token="tok" eventRoot="/event" />);

    expect(screen.getByRole('status')).toHaveTextContent(
      'Confirming your email address…',
    );
    expect(
      await screen.findByText('Your email address is confirmed.'),
    ).toBeInTheDocument();
    expect(screen.getByText('ABC123')).toBeInTheDocument();

    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/@techevent-registration-verify/event');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ token: 'tok' });
  });

  it('says the link is invalid when the backend refuses the token', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ message: 'Token expired' }), {
            status: 400,
          }),
      ),
    );
    render(<RegistrationVerify token="old" eventRoot="/" />);
    await waitFor(() =>
      expect(screen.getByRole('alert')).toHaveTextContent(
        'This link is invalid or has expired.',
      ),
    );
    // The answer of the server is for developers
    expect(screen.queryByText(/Token expired/)).not.toBeInTheDocument();
    expect(
      screen.queryByText('Your email address is confirmed.'),
    ).not.toBeInTheDocument();
  });
});
