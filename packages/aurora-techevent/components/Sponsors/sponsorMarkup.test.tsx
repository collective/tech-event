import { act, render, waitFor } from '@testing-library/react';
import type { ComponentType } from 'react';
import { MemoryRouter, useRouteLoaderData } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import config from '@plone/registry';
import type { BlockViewProps } from '@plone/types';
import {
  EVENT,
  benefits,
  expectedSponsorMarkup,
  levels,
  outline,
  sponsorBlocks,
  sponsorPages,
  type SponsorBlockName,
} from '../../../techevent/testing/sponsorMarkup';
import { LevelBenefitsView } from '../Blocks/LevelBenefits/View';
import { LevelComparisonView } from '../Blocks/LevelComparison/View';
import { SponsorLevelView } from '../Blocks/SponsorLevel/View';
import { SponsorsShowcaseView } from '../Blocks/SponsorsShowcase/View';
import { SponsorView } from '../Views/SponsorView';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const views: Record<string, ComponentType<BlockViewProps>> = {
  benefits: LevelBenefitsView,
  comparison: LevelComparisonView,
  level: SponsorLevelView,
  showcase: SponsorsShowcaseView,
};

// The app's site URL, which the event root is below
config.settings.apiPath = 'http://localhost:8080/Plone';

const names = Object.keys(sponsorBlocks) as SponsorBlockName[];

const properties = {
  '@id': `${EVENT}/sponsors`,
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': EVENT, title: 'Event' },
        data: {},
      },
    },
  },
};

async function renderBlock(name: SponsorBlockName) {
  const block: {
    type: string;
    data: Record<string, unknown>;
    content?: Record<string, unknown>;
    levels?: unknown[];
  } = sponsorBlocks[name];
  vi.stubGlobal(
    'fetch',
    vi.fn(
      async () =>
        new Response(
          JSON.stringify({ items: block.levels ?? levels, benefits }),
        ),
    ),
  );
  const View = views[block.type];
  const { container } = render(
    <MemoryRouter>
      <View
        {...({
          data: block.data,
          content: block.content ?? {},
          properties,
        } as unknown as BlockViewProps)}
      />
    </MemoryRouter>,
  );
  await waitFor(() => expect(fetch).toHaveBeenCalled());
  // Lets the answer reach the block
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
  return container.querySelector('.block')!;
}

afterEach(() => vi.unstubAllGlobals());

describe('The sponsor blocks and the sponsor page', () => {
  it.each(names)(
    '%s has the same elements and classes as in Volto',
    async (name) => {
      expect(outline(await renderBlock(name))).toBe(
        expectedSponsorMarkup[name],
      );
    },
  );

  it('never show the price of a level that the menus hide', async () => {
    for (const name of names) {
      expect((await renderBlock(name)).textContent).not.toContain(
        'A private price',
      );
    }
  });

  it.each(['full', 'bare'] as const)(
    'the %s page has the same elements and classes as in Volto',
    (name) => {
      vi.mocked(useRouteLoaderData).mockReturnValue({
        content: sponsorPages[name],
      } as never);
      const { container } = render(<SponsorView />);
      expect(outline(container.querySelector('.wrapper')!)).toBe(
        expectedSponsorMarkup[`${name}Page`],
      );
    },
  );
});
