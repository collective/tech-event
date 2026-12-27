import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import type { BlockViewProps } from '@plone/types';
import config from '@plone/registry';
import { LevelComparisonView } from './View';

// The app's site URL, which the event root is below
config.settings.apiPath = 'http://localhost:8080/Plone';
const eventRoot = 'http://localhost:8080/Plone/event';
const properties = {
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
  items: [
    {
      id: 'gold',
      title: 'Gold',
      has_sponsors: true,
      exclude_from_nav: false,
      items: [],
    },
    {
      id: 'hidden',
      title: 'Hidden',
      has_sponsors: false,
      exclude_from_nav: true,
      price: 'USD 1',
      items: [],
    },
  ],
  benefits: [
    {
      id: 'booth',
      title: 'Booth',
      description: 'A booth',
      levels: { gold: '3x3' },
    },
  ],
};

/** Renders a block on a page of the app. */
const renderBlock = (block: ReactElement) =>
  render(block, { wrapper: MemoryRouter });

afterEach(() => vi.unstubAllGlobals());

describe('LevelComparisonView', () => {
  it('shows a row per benefit and a column per level the navigation shows', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    renderBlock(
      <LevelComparisonView
        {...({
          data: { title: 'Compare', tableTitle: 'Benefits' },
          properties,
          className: '',
        } as unknown as BlockViewProps)}
      />,
    );
    expect(
      await screen.findByRole('rowheader', { name: /Booth/ }),
    ).toBeInTheDocument();
    // In the table, and in the card of a phone
    expect(screen.getAllByText('3x3')).toHaveLength(2);
    expect(
      screen.getByRole('columnheader', { name: /Gold/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Compare' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Compare' })).toHaveAttribute(
      'tabindex',
      '0',
    );
    // The hidden level has the only price
    expect(screen.queryByText('Price')).not.toBeInTheDocument();
    expect(screen.queryByText('USD 1')).not.toBeInTheDocument();
    expect(screen.getByText('Benefits')).toBeInTheDocument();
  });
});
