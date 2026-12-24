import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BlockViewProps } from '@plone/types';
import { LevelComparisonView } from './View';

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

afterEach(() => vi.unstubAllGlobals());

describe('LevelComparisonView', () => {
  it('shows a row per benefit and a column per level the navigation shows', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    render(
      <LevelComparisonView
        {...({
          data: { title: 'Compare', tableTitle: 'Benefits' },
          properties,
          className: '',
        } as unknown as BlockViewProps)}
      />,
    );
    expect(await screen.findByText('Booth')).toBeInTheDocument();
    expect(screen.getByText('3x3')).toBeInTheDocument();
    expect(
      screen.getByRole('columnheader', { name: /Gold/ }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
    expect(screen.getByText('Compare')).toBeInTheDocument();
    expect(screen.getByText('Benefits')).toBeInTheDocument();
  });
});
