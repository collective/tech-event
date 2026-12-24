import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientEndpoints, type EndpointClient } from './index';

const client: EndpointClient = {
  config: { apiPath: 'http://backend:8080/Plone', token: 'secret' },
};

/** The endpoints, called on the client as the Plone client calls them. */
const endpoints = clientEndpoints as unknown as Record<
  string,
  (this: EndpointClient, ...args: unknown[]) => Promise<unknown>
>;
const onClient = (name: string, ...args: unknown[]) =>
  endpoints[name].call(client, ...args);

const answer = (status: number, body: unknown) =>
  new Response(body === null ? null : JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('registration endpoints', () => {
  it('reads the status of the event with the token of the user', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(200, { open: true }));
    vi.stubGlobal('fetch', fetchMock);
    const response = await onClient('getRegistration', '/event');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://backend:8080/Plone/event/@registration');
    expect(init.method).toBe('GET');
    expect(new Headers(init.headers).get('Authorization')).toBe(
      'Bearer secret',
    );
    expect(response).toEqual({ status: 200, data: { open: true } });
  });

  it('uses the site root for the root path', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(200, {}));
    vi.stubGlobal('fetch', fetchMock);
    await onClient('getRegistration', '/');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://backend:8080/Plone/@registration',
    );
  });

  it('registers with a JSON body, and cancels with an empty one', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(201, { code: 'A' }));
    vi.stubGlobal('fetch', fetchMock);
    await onClient('postRegistration', '/event/', { email: 'a@b.org' });
    const [postUrl, postInit] = fetchMock.mock.calls[0];
    expect(postUrl).toBe('http://backend:8080/Plone/event/@registration');
    expect(postInit.method).toBe('POST');
    expect(JSON.parse(postInit.body)).toEqual({ email: 'a@b.org' });

    await onClient('cancelRegistration', '/event');
    const [cancelUrl, cancelInit] = fetchMock.mock.calls[1];
    expect(cancelUrl).toBe(
      'http://backend:8080/Plone/event/@registration/cancel',
    );
    expect(JSON.parse(cancelInit.body)).toEqual({});
  });

  it('verifies the token at the event', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(200, { code: 'A' }));
    vi.stubGlobal('fetch', fetchMock);
    await onClient('verifyRegistration', '/event', 'tok');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('http://backend:8080/Plone/event/@registration/verify');
    expect(JSON.parse(init.body)).toEqual({ token: 'tok' });
  });

  it('lists the attendees, with the state filter when there is one', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(200, { items: [] }));
    vi.stubGlobal('fetch', fetchMock);
    await onClient('listAttendees', '/event/attendees', 'pending');
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://backend:8080/Plone/event/attendees/@attendees?review_state=pending',
    );
    await onClient('listAttendees', '/event/attendees');
    expect(fetchMock.mock.calls[1][0]).toBe(
      'http://backend:8080/Plone/event/attendees/@attendees',
    );
  });

  it('runs a workflow transition of one registration', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(200, {}));
    vi.stubGlobal('fetch', fetchMock);
    await onClient('transitionAttendee', '/event/attendees/ada', 'check_in');
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'http://backend:8080/Plone/event/attendees/ada/@workflow/check_in',
    );
    expect(init.method).toBe('POST');
  });

  it('throws the status and the body of an error answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(answer(403, { message: 'Forbidden' })),
    );
    await expect(onClient('listAttendees', '/event')).rejects.toEqual({
      status: 403,
      data: { message: 'Forbidden' },
    });
  });

  it('sends no token without one', async () => {
    const fetchMock = vi.fn().mockResolvedValue(answer(200, {}));
    vi.stubGlobal('fetch', fetchMock);
    await (
      clientEndpoints.getRegistration as unknown as (
        this: EndpointClient,
        path: string,
      ) => Promise<unknown>
    ).call({ config: { apiPath: 'http://backend:8080/Plone' } }, '/event');
    expect(
      new Headers(fetchMock.mock.calls[0][1].headers).get('Authorization'),
    ).toBeNull();
  });
});
