import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EventDaysWidget } from './EventDaysWidget';

const pageId = 'http://localhost:8080/Plone/event/programme';
const eventSettings = (days: string[]) => ({
  from: { '@id': 'http://localhost:8080/Plone/event' },
  data: { days },
});

/**
 * Renders the widget under a data router whose root loader returns `content`,
 * the way the Aurora app serves the page being edited.
 *
 * @param content - The content of the root loader.
 * @param props - The props of the widget.
 * @returns The rendered tree.
 */
function renderWidget(
  content: Record<string, unknown>,
  props: Partial<React.ComponentProps<typeof EventDaysWidget>> = {},
) {
  // The root data comes in as hydration data: a loader would make the router
  // build a Request with an AbortSignal that jsdom does not accept.
  const router = createMemoryRouter(
    [
      {
        id: 'root',
        path: '/',
        element: <EventDaysWidget {...props} />,
      },
    ],
    {
      initialEntries: ['/'],
      hydrationData: {
        loaderData: {
          root: { content, site: {}, locale: 'en', isAuthenticated: true },
        },
      },
    },
  );
  return render(<RouterProvider router={router} />);
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('EventDaysWidget', () => {
  it('offers the days of the event settings of the page, and checks the chosen ones', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    renderWidget(
      {
        '@id': pageId,
        '@components': {
          inherit: {
            'collective.techevent.event_settings': eventSettings([
              '2026-06-10',
              '2026-06-11',
            ]),
          },
        },
      },
      { value: ['2026-06-11'] },
    );

    expect(
      await screen.findByRole('checkbox', { name: '2026-06-10' }),
    ).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: '2026-06-11' })).toBeChecked();
    // The page already carries the settings, so nothing is fetched.
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches the event settings of the page when the page does not carry them', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(
          JSON.stringify({
            '@components': {
              inherit: {
                'collective.techevent.event_settings': eventSettings([
                  '2026-06-12',
                ]),
              },
            },
          }),
          { status: 200 },
        ),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderWidget({ '@id': pageId });

    expect(
      await screen.findByRole('checkbox', { name: '2026-06-12' }),
    ).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      `${pageId}?expand=inherit&expand.inherit.behaviors=collective.techevent.event_settings`,
      expect.anything(),
    );
  });

  it('reports the days picked, with the ones already chosen', async () => {
    vi.stubGlobal('fetch', vi.fn());
    const onChange = vi.fn();
    renderWidget(
      {
        '@id': pageId,
        '@components': {
          inherit: {
            'collective.techevent.event_settings': eventSettings([
              '2026-06-10',
              '2026-06-11',
            ]),
          },
        },
      },
      { value: ['2026-06-11'], onChange },
    );

    const first = await screen.findByRole('checkbox', { name: '2026-06-10' });
    fireEvent.click(first);
    expect(onChange).toHaveBeenLastCalledWith(['2026-06-11', '2026-06-10']);
  });

  it('offers no days when the event settings cannot be loaded', async () => {
    let request: Promise<Response> = Promise.resolve(new Response(''));
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        request = Promise.resolve(
          new Response('', { status: 500, statusText: 'Server Error' }),
        );
        return request;
      }),
    );
    renderWidget({ '@id': pageId }, { value: [] });

    // Let the failed request settle inside act, then check nothing was offered.
    await act(async () => {
      await request.catch(() => undefined);
    });
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
