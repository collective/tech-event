import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import config from '@plone/registry';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEventRootUrl } from './useEventRoot';
import { useSchedule } from './useSchedule';
import { useSponsors } from './useSponsors';

const SITE = 'http://localhost:8080/aurora';

/** What the server and the REST API answer, by the end of the URL. */
const answers = (eventRoot: string): Record<string, unknown> => ({
  '@schedule': {
    items: [{ items: [{ '@id': `${SITE}/talk`, title: 'A talk' }] }],
  },
  '@sponsors': {
    benefits: [],
    items: [{ id: 'gold', items: [{ '@id': `${SITE}/gold/acme` }] }],
  },
  '/page': {
    eventRoot,
    eventRootUrl: eventRoot === '/' ? SITE : `${SITE}${eventRoot}`,
  },
});

const wrapper = ({ children }: { children: ReactNode }) => (
  <MemoryRouter initialEntries={['/page']}>{children}</MemoryRouter>
);

/** The hooks as the blocks use them, in a browser: no site is configured. */
describe.each(['/', '/event'])('the answers for the event at %s', (root) => {
  const apiPath = config.settings.apiPath;

  beforeEach(() => {
    config.settings.apiPath = undefined as never;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (url: string) => {
        const [, answer] =
          Object.entries(answers(root)).find(([end]) => url.endsWith(end)) ??
          [];
        return new Response(JSON.stringify(answer), { status: 200 });
      }),
    );
  });

  afterEach(() => {
    config.settings.apiPath = apiPath;
    vi.unstubAllGlobals();
  });

  it('have the app paths of the sessions', async () => {
    const { result } = renderHook(
      () => {
        const { url, site, isKnown } = useEventRootUrl(null);
        return useSchedule(url, isKnown, site);
      },
      { wrapper },
    );
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect(result.current.days[0].items[0]['@id']).toBe('/talk');
  });

  it('have the app paths of the sponsors', async () => {
    const { result } = renderHook(
      () => {
        const { url, site, isKnown } = useEventRootUrl(null);
        return useSponsors(url, isKnown, site);
      },
      { wrapper },
    );
    await waitFor(() => expect(result.current.settled).toBe(true));
    expect(result.current.levels[0].items[0]['@id']).toBe('/gold/acme');
  });
});
