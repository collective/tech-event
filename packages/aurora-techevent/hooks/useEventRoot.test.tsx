import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useEventRoot } from './useEventRoot';

const root = 'http://localhost:8080/Plone/event';

const inheritedBehavior = {
  from: { '@id': root },
  data: { days: [] },
};

/**
 * The hook under a router on the page `/registration`.
 *
 * @param children - Not used; the hook is rendered as the test's own element.
 * @returns The router around the children.
 */
function wrapper({ children }: { children: ReactNode }) {
  return (
    <MemoryRouter initialEntries={['/registration']}>{children}</MemoryRouter>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useEventRoot', () => {
  it('takes the event root the page carries, without a request', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(
      () =>
        useEventRoot({
          '@id': 'http://localhost:8080/Plone/registration',
          '@components': {
            inherit: {
              'collective.techevent.event_settings': inheritedBehavior,
            },
          },
        }),
      { wrapper },
    );
    // The site is cut off the event root: the app path of the event
    expect(result.current).toBe('/event');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks the server when the site of the root is unknown, rather than returning a URL', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({ eventRoot: '/event', eventRootUrl: root }),
          {
            status: 200,
          },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(
      () =>
        useEventRoot({
          '@components': {
            inherit: {
              'collective.techevent.event_settings': inheritedBehavior,
            },
          },
        }),
      { wrapper },
    );
    await waitFor(() => expect(result.current).toBe('/event'));
    expect(fetchMock).toHaveBeenCalled();
  });

  it('asks the server for the event root of the page when the page does not carry it', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ eventRoot: '/' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useEventRoot({ '@id': 'x' }), {
      wrapper,
    });
    await waitFor(() => expect(result.current).toBe('/'));
    expect(fetchMock).toHaveBeenCalledWith(
      '/@techevent-event-root/registration',
      expect.anything(),
    );
  });

  it('asks for the page, not for its form, in the editor', async () => {
    const fetchMock = vi.fn(async () => new Response('{}'));
    vi.stubGlobal('fetch', fetchMock);
    const askedAt = async (path: string) => {
      fetchMock.mockClear();
      const { unmount } = renderHook(() => useEventRoot(undefined), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
        ),
      });
      await waitFor(() => expect(fetchMock).toHaveBeenCalled());
      unmount();
      return (fetchMock.mock.calls as unknown[][])[0][0];
    };
    expect(await askedAt('/@@edit/event/schedule')).toBe(
      '/@techevent-event-root/event/schedule',
    );
    expect(await askedAt('/@@edit')).toBe('/@techevent-event-root/');
    expect(await askedAt('/@@add/event')).toBe('/@techevent-event-root/event');
  });

  it('has no event root when the server has none', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ eventRoot: '' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useEventRoot(undefined), { wrapper });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current).toBe('');
  });

  it('has no event root when the request fails', async () => {
    const fetchMock = vi.fn(async () => new Response('', { status: 500 }));
    vi.stubGlobal('fetch', fetchMock);
    const { result } = renderHook(() => useEventRoot(undefined), { wrapper });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current).toBe('');
  });
});
