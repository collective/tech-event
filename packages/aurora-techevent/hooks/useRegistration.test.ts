import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { requestJSON } from '../helpers/api';
import { useRegistration } from './useRegistration';

vi.mock('../helpers/api', () => ({
  requestJSON: vi.fn(),
  RequestFailure: class extends Error {},
}));

const status = {
  '@id': 'http://localhost:8080/Plone/@registration',
  allow_anonymous_registration: true,
  closes_at: null,
  expired: false,
  open: true,
  registration: null,
  registration_confirmation: 'automatic',
  requires_ticket: false,
  state: 'open',
  tickets: [],
};

const created = {
  code: 'DEMO-ABC123',
  email: 'ada@example.org',
  email_verified: false,
  first_name: 'Ada',
  last_name: 'Lovelace',
  state: 'pending',
  ticket: null,
};

describe('useRegistration', () => {
  beforeEach(() => {
    vi.mocked(requestJSON).mockReset();
  });

  it('keeps the registration the POST returns for an anonymous visitor', async () => {
    // An anonymous visitor reads no registration back, only the POST has it
    vi.mocked(requestJSON).mockImplementation(async (method: string) => {
      if (method === 'POST') return created;
      return status;
    });

    const { result } = renderHook(() => useRegistration('/event', false));
    await waitFor(() => expect(result.current.status).not.toBeNull());

    await act(async () => {
      await result.current.register({
        first_name: 'Ada',
        last_name: 'Lovelace',
        email: 'ada@example.org',
      });
    });

    expect(result.current.submitError).toBeNull();
    expect(result.current.status?.registration).toEqual(created);
  });
});
