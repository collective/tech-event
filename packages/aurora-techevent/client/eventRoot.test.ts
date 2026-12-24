import { afterEach, describe, expect, it, vi } from 'vitest';
import { getEventRootOf } from './index';

const client = {
  config: { apiPath: 'http://localhost:8080/Plone', token: null },
};
const root = 'http://localhost:8080/Plone/event';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('getEventRootOf', () => {
  it('reads the page with the inherit expansion and gives the event root it takes', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            '@components': {
              inherit: {
                'collective.techevent.event_settings': {
                  from: { '@id': root },
                  data: { days: [] },
                },
              },
            },
          }),
          { status: 200 },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { data } = await getEventRootOf.call(client, '/registration');
    expect(data).toEqual({ eventRoot: root });
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/Plone/registration?expand=inherit&expand.inherit.behaviors=collective.techevent.event_settings',
      expect.anything(),
    );
  });

  it('gives an empty event root for a page that has none', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({}), { status: 200 })),
    );
    const { data } = await getEventRootOf.call(client, '/about');
    expect(data).toEqual({ eventRoot: '' });
  });
});
