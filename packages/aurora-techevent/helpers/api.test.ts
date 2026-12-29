import config from '@plone/registry';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  RequestFailure,
  requestJSON,
  siteUrlOf,
  toAppPaths,
  toAppPath,
  toLinkHref,
} from './api';

const apiPath = 'http://localhost:8080/Plone';

describe('toAppPath', () => {
  beforeEach(() => {
    config.settings.apiPath = apiPath;
  });
  afterEach(() => {
    Reflect.deleteProperty(config.settings, 'apiPath');
  });

  it('cuts the configured site URL off a URL of the site', () => {
    expect(toAppPath(`${apiPath}/schedule/2025-07-31/registration`)).toBe(
      '/schedule/2025-07-31/registration',
    );
  });

  it('gives the root of the site for the site URL itself', () => {
    expect(toAppPath(apiPath)).toBe('/');
  });

  it('follows the configured site URL, not a fixed prefix', () => {
    config.settings.apiPath = 'https://conference.example.org/site';
    expect(
      toAppPath('https://conference.example.org/site/sponsor-us/gold'),
    ).toBe('/sponsor-us/gold');
  });

  it('keeps a URL that is not under the site', () => {
    expect(toAppPath('https://example.org/Plone/partner')).toBe(
      'https://example.org/Plone/partner',
    );
    expect(toAppPath(`${apiPath}-other/page`)).toBe(`${apiPath}-other/page`);
  });
});

describe('toLinkHref', () => {
  afterEach(() => {
    Reflect.deleteProperty(config.settings, 'apiPath');
  });

  it('leaves external addresses as they are', () => {
    config.settings.apiPath = apiPath;
    expect(toLinkHref('https://example.org/partner')).toBe(
      'https://example.org/partner',
    );
  });

  it('keeps the URL when the app has no site URL configured', () => {
    expect(toLinkHref(`${apiPath}/schedule`)).toBe(`${apiPath}/schedule`);
  });
});

describe('requestJSON', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts a JSON body and reads the JSON answer', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ code: 'ABC' }), { status: 201 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const data = await requestJSON('POST', '/@techevent-registration/event', {
      email: 'a@b.org',
    });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(url).toBe('/@techevent-registration/event');
    expect(init.method).toBe('POST');
    expect(init.headers).toMatchObject({ 'Content-Type': 'application/json' });
    expect(JSON.parse(String(init.body))).toEqual({ email: 'a@b.org' });
    expect(data).toEqual({ code: 'ABC' });
  });

  it('sends no body and no content type for a GET', async () => {
    const fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await requestJSON('GET', '/@techevent-attendees/event');
    const [, init] = fetchMock.mock.calls[0] as unknown as [
      string,
      RequestInit,
    ];
    expect(init.body).toBeUndefined();
    expect(init.headers).not.toHaveProperty('Content-Type');
  });

  it('throws the message and the status of an error answer', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify({ message: 'Token expired' }), {
            status: 400,
          }),
      ),
    );
    const failure = await requestJSON('POST', '/x').catch((error) => error);
    expect(failure).toBeInstanceOf(RequestFailure);
    expect(failure).toMatchObject({ status: 400, message: 'Token expired' });
  });

  it('falls back to the status text when the answer has no message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>', { status: 502 })),
    );
    const failure = await requestJSON('GET', '/x').catch((error) => error);
    expect(failure).toMatchObject({ status: 502 });
    expect((failure as Error).message).toMatch(/^502/);
  });
});

describe('toAppPaths', () => {
  const site = 'http://localhost:8080/aurora';

  it('makes app paths of the URLs of the site, at any depth', () => {
    const answer = {
      items: [{ '@id': `${site}/a`, presenters: [{ '@id': `${site}/b` }] }],
      total: 1,
      next: null,
    };
    expect(toAppPaths(answer, site)).toEqual({
      items: [{ '@id': '/a', presenters: [{ '@id': '/b' }] }],
      total: 1,
      next: null,
    });
  });

  it('keeps the other addresses, and those of a site with a longer name', () => {
    const answer = { a: 'https://plone.org', b: `${site}-old/a`, c: 'Lunch' };
    expect(toAppPaths(answer, site)).toEqual(answer);
  });

  it('keeps the answer when the site is not known', () => {
    const answer = { '@id': `${site}/a` };
    expect(toAppPaths(answer, '')).toBe(answer);
  });
});

describe('siteUrlOf', () => {
  it('takes the site URL off the id of a page', () => {
    expect(
      siteUrlOf('http://localhost:55001/plone/registration', '/registration'),
    ).toBe('http://localhost:55001/plone');
  });

  it('gives the id itself for a page at the site root', () => {
    expect(siteUrlOf('http://localhost:55001/plone/', '/')).toBe(
      'http://localhost:55001/plone',
    );
  });

  it('gives an empty string when the id does not end with the path', () => {
    expect(siteUrlOf('http://example.org/other', '/registration')).toBe('');
    expect(siteUrlOf(undefined, '/registration')).toBe('');
  });

  it('makes the app path of an event root that the browser cannot see configured', () => {
    const site = siteUrlOf(
      'http://localhost:55001/plone/registration',
      '/registration',
    );
    expect(toAppPath('http://localhost:55001/plone', site)).toBe('/');
    expect(toAppPath('http://localhost:55001/plone/event', site)).toBe(
      '/event',
    );
  });
});
