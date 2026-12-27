/** What the blocks show, in the editor and on the page, with nothing to show. */
import { render, screen, waitFor } from '@testing-library/react';
import type { ComponentType } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BlockEditProps, BlockViewProps } from '@plone/types';
import { PageRouter } from '../../testing/PageRouter';
import LevelBenefits from './LevelBenefits';
import LevelComparison from './LevelComparison';
import Registration from './Registration';
import Schedule from './Schedule';
import SponsorLevel from './SponsorLevel';
import SponsorsShowcase from './SponsorsShowcase';

const eventRoot = 'http://localhost:8080/Plone/event';
const level = (id: string, sponsors: number) => ({
  '@id': `${eventRoot}/sponsors/${id}`,
  id,
  title: id,
  has_sponsors: sponsors > 0,
  exclude_from_nav: false,
  items: Array.from({ length: sponsors }, (_, index) => ({
    '@id': `${eventRoot}/sponsors/${id}/${index}`,
    '@type': 'Sponsor',
    title: `${id} ${index}`,
  })),
});
const day = { id: '2026-06-10', items: [], rooms: [] };

interface Block {
  view: ComponentType<BlockViewProps>;
  edit: ComponentType<BlockEditProps>;
}

interface Case {
  data?: Record<string, unknown>;
  page?: Record<string, unknown>;
  answer?: unknown;
}

/** The block on the page of the gold level, with the answer of the backend. */
const show = (
  Block: Block['view'] | Block['edit'],
  { data = {}, page = {}, answer = { items: [], benefits: [] } }: Case,
) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string) =>
      String(url).includes('@techevent-event-root')
        ? new Response(
            JSON.stringify({ eventRoot: '/event', eventRootUrl: eventRoot }),
          )
        : answer === 404
          ? new Response('{}', { status: 404 })
          : new Response(JSON.stringify(answer)),
    ),
  );
  const Component = Block as ComponentType<{ data: Record<string, unknown> }>;
  return render(
    <PageRouter
      path="/@@edit/event/gold"
      content={{ '@id': `${eventRoot}/gold`, id: 'gold', ...page }}
    >
      <Component data={{ title: 'Title', ...data }} />
    </PageRouter>,
  );
};

const cases: [string, Block, Case, RegExp][] = [
  ['Schedule', Schedule, {}, /^No published slot has a start time/],
  [
    'Schedule, for days that are gone,',
    Schedule,
    { data: { filterByDay: ['2020-01-01'] }, answer: { items: [day] } },
    /Choose other days in its settings/,
  ],
  ['SponsorsShowcase', SponsorsShowcase, {}, /^No level has a published/],
  [
    'SponsorsShowcase, for levels without sponsors,',
    SponsorsShowcase,
    {
      data: { levels: ['silver'] },
      answer: { items: [level('gold', 1), level('silver', 0)], benefits: [] },
    },
    /Choose other levels in its settings/,
  ],
  [
    'SponsorLevel',
    SponsorLevel,
    { answer: { items: [level('gold', 0)], benefits: [] } },
    /^This level has no published sponsor/,
  ],
  ['LevelBenefits', LevelBenefits, {}, /^This level has no benefits/],
  [
    'LevelBenefits, for benefits that are gone,',
    LevelBenefits,
    { page: { benefits: [{ code: { token: 'gone' } }] } },
    /are no longer in the Sponsors Database/,
  ],
  [
    'LevelComparison',
    LevelComparison,
    { answer: { items: [level('gold', 1)], benefits: [] } },
    /^No benefits are set/,
  ],
  ['LevelComparison, without levels,', LevelComparison, {}, /^No level shows/],
  [
    'Registration',
    Registration,
    { answer: 404 },
    /^This event has no Attendees container/,
  ],
] as unknown as [string, Block, Case, RegExp][];

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('A block with nothing to show', () => {
  it.each(cases)(
    '%s tells an editor what is missing',
    async (_, block, data, text) => {
      const { container } = show(block.edit, data);
      expect(await screen.findByText(text)).toBeInTheDocument();
      expect(
        container.querySelector('.techeventEmpty-title'),
      ).toHaveTextContent('Title');
    },
  );

  it.each(cases)('%s shows nothing to a visitor', async (_, block, data) => {
    const { container } = show(block.view, data);
    await waitFor(() => expect(container).toBeEmptyDOMElement());
  });

  it.each(cases)(
    '%s says nothing is missing before the event is known',
    (_, block, data) => {
      const { container } = show(block.edit, data);
      expect(container.querySelector('.techeventEmpty')).toBeNull();
    },
  );
});
