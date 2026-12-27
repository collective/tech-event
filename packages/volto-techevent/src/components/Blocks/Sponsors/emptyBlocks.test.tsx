// @vitest-environment jsdom
/** What the sponsor blocks show when they have nothing to show. */
import type { ComponentType } from 'react';
import type { BlockViewProps } from '@plone/types';
import { describe, expect, it } from 'vitest';
import { renderInVolto } from '../../../testing/render';
import { goldLevel, sponsorsStore } from '../../Sponsors/fixtures';
import { blockViewProps } from './fixtures';
import LevelBenefits from './LevelBenefits/View';
import LevelComparison from './LevelComparison/View';
import SponsorLevel from './SponsorLevel/View';
import SponsorsShowcase from './SponsorsShowcase/View';

const emptyLevel = { ...goldLevel, items: [], has_sponsors: false };
const page = {
  id: 'gold',
  benefits: [{ code: { token: 'gone' }, value: '' }],
};

/** The text of a block with a title, on the page of the gold level. */
const textOf = (
  View: ComponentType<BlockViewProps>,
  sponsors: Record<string, unknown>,
  { isEditMode = false, data = {}, content = { id: 'gold' } } = {},
) => {
  const { container, unmount } = renderInVolto(
    <View
      {...blockViewProps({ data: { title: 'Title', ...data }, content })}
      isEditMode={isEditMode}
    />,
    {
      ...sponsorsStore,
      sponsors: { ...sponsorsStore.sponsors, ...sponsors },
    },
  );
  const text = container.textContent;
  unmount();
  return text;
};

describe('A sponsor block with nothing to show', () => {
  it.each([
    [
      'SponsorsShowcase',
      SponsorsShowcase,
      { levels: [emptyLevel] },
      {},
      'No level has a published sponsor.',
    ],
    [
      'SponsorsShowcase, for levels without sponsors,',
      SponsorsShowcase,
      {},
      { data: { levels: ['silver'] } },
      'Choose other levels in its settings.',
    ],
    [
      'SponsorLevel',
      SponsorLevel,
      { levels: [emptyLevel] },
      {},
      'This level has no published sponsor.',
    ],
    ['LevelBenefits', LevelBenefits, {}, {}, 'This level has no benefits.'],
    [
      'LevelBenefits, for benefits that are gone,',
      LevelBenefits,
      {},
      { content: page },
      'are no longer in the Sponsors Database.',
    ],
    [
      'LevelComparison',
      LevelComparison,
      { benefits: [] },
      {},
      'No benefits are set.',
    ],
    [
      'LevelComparison, without levels,',
      LevelComparison,
      { levels: [] },
      {},
      'No level shows in the navigation.',
    ],
  ])(
    '%s shows nothing to a visitor, and what is missing to an editor',
    (_, View, sponsors, options, text) => {
      expect(textOf(View, sponsors, options)).toBe('');
      expect(
        textOf(View, sponsors, { ...options, isEditMode: true }),
      ).toContain(text);
    },
  );

  it.each([
    ['LevelBenefits', LevelBenefits],
    ['LevelComparison', LevelComparison],
    ['SponsorLevel', SponsorLevel],
    ['SponsorsShowcase', SponsorsShowcase],
  ])('%s says nothing is missing while it loads', (_, View) => {
    const loading = { levels: [], benefits: [], loading: true };
    const text = textOf(View, loading, { isEditMode: true });
    expect(text).toMatch(/^Title(Loading sponsors…)?$/);
  });

  it('SponsorLevel keeps its price without sponsors, and not its title', () => {
    const levels = [{ ...emptyLevel, price: 'USD 500' }];
    expect(textOf(SponsorLevel, { levels })).toBe('USD 500');
  });
});
