import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import type { BlockViewProps } from '@plone/types';
import config from '@plone/registry';
import { LevelBenefitsView } from './View';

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
  benefits: [
    { code: { token: 'logo' }, value: '' },
    { code: { token: 'booth' }, value: '2' },
  ],
};

const response = {
  '@id': `${eventRoot}/@sponsors`,
  items: [],
  benefits: [
    { id: 'logo', title: 'Logo', description: '', levels: null },
    { id: 'booth', title: 'Booth', description: '', levels: null },
  ],
};

/** Renders a block on a page of the app. */
const renderBlock = (block: ReactElement) =>
  render(block, { wrapper: MemoryRouter });

afterEach(() => vi.unstubAllGlobals());

describe('LevelBenefitsView', () => {
  it('lists the benefits of the page with their values', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    renderBlock(
      <LevelBenefitsView
        {...({
          data: { title: 'Benefits' },
          content: {},
          properties,
          className: '',
        } as unknown as BlockViewProps)}
      />,
    );
    expect(await screen.findByText('Logo')).toBeInTheDocument();
    expect(screen.getByText('Booth')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('✅')).toBeInTheDocument();
    expect(screen.getByText('Benefits')).toBeInTheDocument();
  });

  it('renders no list without benefits on the page', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    renderBlock(
      <LevelBenefitsView
        {...({
          data: {},
          content: {},
          properties: { ...properties, benefits: [] },
          className: '',
        } as unknown as BlockViewProps)}
      />,
    );
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    expect(screen.queryByText('Logo')).not.toBeInTheDocument();
  });
});
