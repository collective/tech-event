import { render, waitFor } from '@testing-library/react';
import type { ComponentType } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BlockViewProps } from '@plone/types';
import { LevelBenefitsView } from './LevelBenefits/View';
import { LevelComparisonView } from './LevelComparison/View';
import { SponsorLevelView } from './SponsorLevel/View';
import { SponsorsShowcaseView } from './SponsorsShowcase/View';

const eventRootUrl = 'http://localhost:8080/Plone/event';

const blocks: [string, ComponentType<BlockViewProps>][] = [
  ['LevelBenefits', LevelBenefitsView],
  ['LevelComparison', LevelComparisonView],
  ['SponsorLevel', SponsorLevelView],
  ['SponsorsShowcase', SponsorsShowcaseView],
];

afterEach(() => {
  vi.unstubAllGlobals();
});

// Aurora serves a page without the event settings that it inherits
describe('A sponsor block on a page without its event settings', () => {
  it.each(blocks)('%s asks the server for the event root', async (_, View) => {
    const fetchMock = vi.fn(async (url: string) =>
      url.includes('@techevent-event-root')
        ? new Response(JSON.stringify({ eventRoot: '/event', eventRootUrl }))
        : new Response(JSON.stringify({ items: [], benefits: [] })),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(
      <MemoryRouter initialEntries={['/event/sponsors']}>
        <View
          {...({
            data: {},
            properties: { '@id': '/event/sponsors' },
          } as unknown as BlockViewProps)}
        />
      </MemoryRouter>,
    );
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith(
        `${eventRootUrl}/@sponsors`,
        expect.anything(),
      ),
    );
  });
});
