import { fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SponsorLevelsWidget } from './SponsorLevelsWidget';

const eventUrl = 'http://localhost:8080/Plone/event';
const pageId = `${eventUrl}/sponsors`;

const settings = {
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': eventUrl },
        data: {},
      },
    },
  },
};

/** The server knows the event of the page, and the event its sponsors. */
const answer = vi.fn(async (url: string) =>
  url.endsWith('/@sponsors')
    ? new Response(
        JSON.stringify({
          items: [
            { id: 'gold', title: 'Gold', items: [] },
            { id: 'silver', title: 'Silver', items: [] },
          ],
          benefits: [],
        }),
      )
    : new Response(
        JSON.stringify({ eventRoot: '/event', eventRootUrl: eventUrl }),
      ),
);

function renderWidget(
  content: Record<string, unknown>,
  props: Partial<React.ComponentProps<typeof SponsorLevelsWidget>> = {},
) {
  vi.stubGlobal('fetch', answer);
  // The root data comes in as hydration data: a loader would make the router
  // build a Request with an AbortSignal that jsdom does not accept.
  const router = createMemoryRouter(
    [{ id: 'root', path: '*', element: <SponsorLevelsWidget {...props} /> }],
    {
      initialEntries: ['/event/sponsors'],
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
  answer.mockClear();
});

describe('SponsorLevelsWidget', () => {
  it('offers the levels of the event of the page, and checks the chosen ones', async () => {
    renderWidget({ '@id': pageId, ...settings }, { value: ['silver'] });
    expect(
      await screen.findByRole('checkbox', { name: 'Gold' }),
    ).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Silver' })).toBeChecked();
    expect(answer).toHaveBeenCalledTimes(1);
  });

  it('asks the server for the event when the page does not carry it', async () => {
    renderWidget({ '@id': pageId });
    expect(
      await screen.findByRole('checkbox', { name: 'Gold' }),
    ).toBeInTheDocument();
    expect(answer.mock.calls.map(([url]) => url)).toEqual([
      '/@techevent-event-root/event/sponsors',
      `${eventUrl}/@sponsors`,
    ]);
  });

  it('reports the ids of the levels picked, with the ones already chosen', async () => {
    const onChange = vi.fn();
    renderWidget({ '@id': pageId, ...settings }, { value: ['gold'], onChange });
    fireEvent.click(await screen.findByRole('checkbox', { name: 'Silver' }));
    expect(onChange).toHaveBeenLastCalledWith(['gold', 'silver']);
  });
});
