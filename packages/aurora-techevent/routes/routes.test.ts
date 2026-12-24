import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouterContextProvider } from 'react-router';
import { ploneClientContext } from '@plone/aurora/app/middleware.server';
import { action as cancelAction } from './registrationCancel';
import { action as verifyAction } from './registrationVerify';
import { action as transitionAction } from './transition';
import { loader as attendeesLoader } from './attendees';
import {
  action as registrationAction,
  loader as registrationLoader,
} from './registration';

// The root middleware of the app sets the client; here, a fake one.
vi.mock('@plone/aurora/app/middleware.server', async () => {
  const { createContext } = await import('react-router');
  return { ploneClientContext: createContext() };
});

const contextWith = (client: Record<string, unknown>) => {
  const context = new RouterContextProvider();
  // A stand-in with only the methods the routes call.
  context.set(ploneClientContext, client as never);
  return context;
};

const args = (
  request: Request,
  context: RouterContextProvider,
  splat?: string,
) =>
  ({
    request,
    context,
    params: splat === undefined ? {} : { '*': splat },
    pattern: '',
    url: new URL(request.url),
  }) as never;

const post = (url: string, body: unknown) =>
  new Request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

/** A backend error, as the Plone client throws it. */
const backendError = (status: number, message: string) => ({
  status,
  data: { message },
});

const registration = {
  code: 'ABC123',
  state: 'pending',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: false,
  ticket: null,
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe('@techevent-registration', () => {
  it('answers the status of the event, for the event path', async () => {
    const getRegistration = vi
      .fn()
      .mockResolvedValue({ status: 200, data: { open: true } });
    const response = await registrationLoader(
      args(
        new Request('http://localhost/@techevent-registration/event'),
        contextWith({ getRegistration }),
        'event',
      ),
    );
    expect(getRegistration).toHaveBeenCalledWith('/event');
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ open: true });
  });

  it('reads the root of the site for an empty splat', async () => {
    const getRegistration = vi
      .fn()
      .mockResolvedValue({ status: 200, data: {} });
    await registrationLoader(
      args(
        new Request('http://localhost/@techevent-registration/'),
        contextWith({ getRegistration }),
        '',
      ),
    );
    expect(getRegistration).toHaveBeenCalledWith('/');
  });

  it("passes on the backend's error with its status", async () => {
    const getRegistration = vi
      .fn()
      .mockRejectedValue(backendError(404, 'Not found'));
    const response = await registrationLoader(
      args(
        new Request('http://localhost/@techevent-registration/news'),
        contextWith({ getRegistration }),
        'news',
      ),
    );
    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({ message: 'Not found' });
  });

  it('registers with the text fields of the form only', async () => {
    const postRegistration = vi
      .fn()
      .mockResolvedValue({ status: 201, data: registration });
    const response = await registrationAction(
      args(
        post('http://localhost/@techevent-registration/event', {
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
          ticket: 'uid-1',
          state: 'registered',
          code: 'forged',
        }),
        contextWith({ postRegistration }),
        'event',
      ),
    );
    expect(postRegistration).toHaveBeenCalledWith('/event', {
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.org',
      ticket: 'uid-1',
    });
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual(registration);
  });

  it('refuses a body that is not an object', async () => {
    const postRegistration = vi.fn();
    const response = await registrationAction(
      args(
        post('http://localhost/@techevent-registration/event', '[1, 2]'),
        contextWith({ postRegistration }),
        'event',
      ),
    );
    expect(response.status).toBe(400);
    expect(postRegistration).not.toHaveBeenCalled();
  });

  it('passes on a refused registration', async () => {
    const postRegistration = vi
      .fn()
      .mockRejectedValue(backendError(400, 'The registration is not open'));
    const response = await registrationAction(
      args(
        post('http://localhost/@techevent-registration/event', {
          email: 'ada@example.org',
        }),
        contextWith({ postRegistration }),
        'event',
      ),
    );
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      message: 'The registration is not open',
    });
  });
});

describe('@techevent-registration-cancel', () => {
  it('cancels the registration of the user', async () => {
    const cancelRegistration = vi.fn().mockResolvedValue({
      status: 200,
      data: { ...registration, state: 'cancelled' },
    });
    const response = await cancelAction(
      args(
        post('http://localhost/@techevent-registration-cancel/event', {}),
        contextWith({ cancelRegistration }),
        'event',
      ),
    );
    expect(cancelRegistration).toHaveBeenCalledWith('/event');
    await expect(response.json()).resolves.toMatchObject({
      state: 'cancelled',
    });
  });

  it('passes on the error of the backend', async () => {
    const cancelRegistration = vi
      .fn()
      .mockRejectedValue(backendError(401, 'Log in first'));
    const response = await cancelAction(
      args(
        post('http://localhost/@techevent-registration-cancel/event', {}),
        contextWith({ cancelRegistration }),
        'event',
      ),
    );
    expect(response.status).toBe(401);
  });
});

describe('@techevent-registration-verify', () => {
  it('verifies the token of the emailed link at the event', async () => {
    const verifyRegistration = vi.fn().mockResolvedValue({
      status: 200,
      data: { ...registration, email_verified: true },
    });
    const response = await verifyAction(
      args(
        post('http://localhost/@techevent-registration-verify/event', {
          token: 'secret',
        }),
        contextWith({ verifyRegistration }),
        'event',
      ),
    );
    expect(verifyRegistration).toHaveBeenCalledWith('/event', 'secret');
    await expect(response.json()).resolves.toMatchObject({
      email_verified: true,
    });
  });

  it('refuses a request without a token', async () => {
    const verifyRegistration = vi.fn();
    const response = await verifyAction(
      args(
        post('http://localhost/@techevent-registration-verify/event', {}),
        contextWith({ verifyRegistration }),
        'event',
      ),
    );
    expect(response.status).toBe(400);
    expect(verifyRegistration).not.toHaveBeenCalled();
  });

  it('answers an expired token with the message of the link', async () => {
    const verifyRegistration = vi
      .fn()
      .mockRejectedValue(backendError(400, 'Token expired'));
    const response = await verifyAction(
      args(
        post('http://localhost/@techevent-registration-verify/event', {
          token: 'old',
        }),
        contextWith({ verifyRegistration }),
        'event',
      ),
    );
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      message: 'Token expired',
    });
  });
});

describe('@techevent-attendees', () => {
  it('lists the registrations of the Attendees container, with the state filter', async () => {
    const listAttendees = vi
      .fn()
      .mockResolvedValue({ status: 200, data: { items: [], items_total: 0 } });
    const response = await attendeesLoader(
      args(
        new Request(
          'http://localhost/@techevent-attendees/event/attendees?review_state=pending',
        ),
        contextWith({ listAttendees }),
        'event/attendees',
      ),
    );
    expect(listAttendees).toHaveBeenCalledWith('/event/attendees', 'pending');
    await expect(response.json()).resolves.toEqual({
      items: [],
      items_total: 0,
    });
  });

  it('lists all the registrations without a state filter', async () => {
    const listAttendees = vi.fn().mockResolvedValue({ status: 200, data: {} });
    await attendeesLoader(
      args(
        new Request('http://localhost/@techevent-attendees/event/attendees'),
        contextWith({ listAttendees }),
        'event/attendees',
      ),
    );
    expect(listAttendees).toHaveBeenCalledWith('/event/attendees', undefined);
  });

  it('passes on a missing permission', async () => {
    const listAttendees = vi
      .fn()
      .mockRejectedValue(backendError(403, 'Forbidden'));
    const response = await attendeesLoader(
      args(
        new Request('http://localhost/@techevent-attendees/event/attendees'),
        contextWith({ listAttendees }),
        'event/attendees',
      ),
    );
    expect(response.status).toBe(403);
  });
});

describe('@techevent-transition', () => {
  it('runs a transition of the desk on the registration', async () => {
    const transitionAttendee = vi
      .fn()
      .mockResolvedValue({ status: 204, data: null });
    const response = await transitionAction(
      args(
        post('http://localhost/@techevent-transition/event/attendees/ada', {
          transition: 'check_in',
        }),
        contextWith({ transitionAttendee }),
        'event/attendees/ada',
      ),
    );
    expect(transitionAttendee).toHaveBeenCalledWith(
      '/event/attendees/ada',
      'check_in',
    );
    await expect(response.json()).resolves.toBeNull();
  });

  it('refuses a transition that the desk does not offer', async () => {
    const transitionAttendee = vi.fn();
    const response = await transitionAction(
      args(
        post('http://localhost/@techevent-transition/event/attendees/ada', {
          transition: 'delete',
        }),
        contextWith({ transitionAttendee }),
        'event/attendees/ada',
      ),
    );
    expect(response.status).toBe(400);
    expect(transitionAttendee).not.toHaveBeenCalled();
  });

  it('refuses a transition without a registration path', async () => {
    const transitionAttendee = vi.fn();
    const response = await transitionAction(
      args(
        post('http://localhost/@techevent-transition/', {
          transition: 'confirm',
        }),
        contextWith({ transitionAttendee }),
        '',
      ),
    );
    expect(response.status).toBe(400);
    expect(transitionAttendee).not.toHaveBeenCalled();
  });
});
