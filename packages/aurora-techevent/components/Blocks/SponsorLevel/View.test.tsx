import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import type { BlockViewProps } from '@plone/types';
import config from '@plone/registry';
import { SponsorLevelView } from './View';

// The app's site URL, which the event root is below
config.settings.apiPath = 'http://localhost:8080/Plone';
const eventRoot = 'http://localhost:8080/Plone/event';
const properties = {
  '@id': `${eventRoot}/sponsors/gold`,
  id: 'gold',
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': eventRoot, title: 'Event' },
        data: {},
      },
    },
  },
};

const response = {
  '@id': `${eventRoot}/@sponsors`,
  benefits: [],
  items: [
    {
      '@id': `${eventRoot}/sponsors/gold`,
      id: 'gold',
      title: 'Gold',
      has_sponsors: true,
      exclude_from_nav: false,
      image_scales: null,
      items: [
        {
          '@id': `${eventRoot}/sponsors/gold/acme`,
          '@type': 'Sponsor',
          description: '',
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
  ],
};

/** Renders a block on a page of the app. */
const renderBlock = (block: ReactElement) =>
  render(block, { wrapper: MemoryRouter });

afterEach(() => vi.unstubAllGlobals());

describe('SponsorLevelView', () => {
  it('shows the sponsors of the level it sits in, with its call to action', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    const props = {
      data: {
        title: 'Gold partners',
        displayCTA: true,
        label: 'Become a partner',
        href: [{ '@id': 'https://example.org/partner' }],
      },
      content: {},
      properties,
      className: '',
    } as unknown as BlockViewProps;
    renderBlock(<SponsorLevelView {...props} />);

    // The block shows its content once the sponsors have loaded.
    await waitFor(() =>
      expect(
        screen.getByRole('link', { name: 'Acme Ltd' }),
      ).toBeInTheDocument(),
    );
    expect(screen.getByText('Gold partners')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Become a partner' }),
    ).toHaveAttribute('href', 'https://example.org/partner');
  });

  it('hides the call to action when the block turns it off', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    const props = {
      data: {
        displayCTA: false,
        href: [{ '@id': 'https://example.org/partner' }],
      },
      content: {},
      properties,
      className: '',
    } as unknown as BlockViewProps;
    renderBlock(<SponsorLevelView {...props} />);
    await waitFor(() =>
      expect(
        screen.getByRole('link', { name: 'Acme Ltd' }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('link', { name: 'Sponsor' }),
    ).not.toBeInTheDocument();
  });
});
