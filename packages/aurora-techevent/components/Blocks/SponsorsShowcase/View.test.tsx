import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import type { BlockViewProps } from '@plone/types';
import config from '@plone/registry';
import { SponsorsShowcaseView } from './View';

// The app's site URL: links to the site lose it, as the app paths do.
config.settings.apiPath = 'http://localhost:8080/Plone';
const eventRoot = 'http://localhost:8080/Plone/event';
const properties = {
  '@id': 'http://localhost:8080/Plone/event/session',
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': eventRoot, title: 'Event' },
        data: {},
      },
    },
  },
};

const sponsorsResponse = {
  '@id': `${eventRoot}/@sponsors`,
  benefits: [],
  items: [
    {
      '@id': `${eventRoot}/sponsors/gold/acme`,
      id: 'gold',
      title: 'Gold',
      has_sponsors: true,
      exclude_from_nav: false,
      image_scales: null,
      items: [
        {
          '@id': `${eventRoot}/sponsors/gold/acme`,
          '@type': 'Sponsor',
          description: 'The Acme company',
          head_title: '',
          image_field: 'image',
          image_scales: null,
          level: 'gold',
          nav_title: 'Acme',
          review_state: 'published',
          title: 'Acme Ltd',
        },
      ],
    },
    {
      '@id': `${eventRoot}/sponsors/bronze`,
      id: 'bronze',
      title: 'Bronze',
      has_sponsors: false,
      exclude_from_nav: false,
      image_scales: null,
      items: [],
    },
  ],
};

const props = (data: Record<string, unknown>) =>
  ({ data, properties, className: '' }) as unknown as BlockViewProps;

/** Renders a block on a page of the app. */
const renderBlock = (block: ReactElement) =>
  render(block, { wrapper: MemoryRouter });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('SponsorsShowcaseView', () => {
  it('shows the levels that have sponsors, with their sponsors', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(JSON.stringify(sponsorsResponse), { status: 200 }),
      ),
    );
    renderBlock(<SponsorsShowcaseView {...props({ title: 'Our sponsors' })} />);

    expect(
      screen.getByRole('heading', { name: 'Our sponsors' }),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByRole('heading', { name: 'Gold' })).toBeInTheDocument(),
    );
    expect(screen.getByRole('link', { name: 'Acme Ltd' })).toHaveAttribute(
      'href',
      '/event/sponsors/gold/acme',
    );
    expect(
      screen.queryByRole('heading', { name: 'Bronze' }),
    ).not.toBeInTheDocument();
  });

  it('asks the @sponsors endpoint of the event root it inherits', async () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify(sponsorsResponse), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    renderBlock(<SponsorsShowcaseView {...props({})} />);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock).toHaveBeenCalledWith(
      `${eventRoot}/@sponsors`,
      expect.anything(),
    );
  });

  it('resolves the logo of a sponsor against the sponsor, not the page', async () => {
    const [gold] = sponsorsResponse.items;
    const image = '@@images/image-800.png';
    const acme = {
      ...gold.items[0],
      image_scales: { image: [{ download: image, scales: {} }] },
    };
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              ...sponsorsResponse,
              items: [{ ...gold, items: [acme] }],
            }),
            { status: 200 },
          ),
      ),
    );
    renderBlock(<SponsorsShowcaseView {...props({})} />);
    expect(await screen.findByRole('img')).toHaveAttribute(
      'src',
      `${acme['@id']}/${image}`,
    );
  });

  it('shows the error of a failed request', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response('', { status: 500, statusText: 'Server Error' }),
      ),
    );
    renderBlock(<SponsorsShowcaseView {...props({})} />);
    expect(
      await screen.findByText(/Error: 500 Server Error/),
    ).toBeInTheDocument();
  });
});
