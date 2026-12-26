import { describe, expect, it } from 'vitest';
import config from '@plone/registry';
import type { ConfigType } from '@plone/registry';
import { GridTemplate } from '../components/Listing/GridTemplate';
import { PresenterGridItem } from '../components/Listing/PresenterGridItem';
import { SessionGridItem } from '../components/Listing/SessionGridItem';
import install from './blocks';

const variationsAfterInstall = (variations: object[]) => {
  const listing = { id: 'listing', variations };
  config.set('blocks', { blocksConfig: { listing } } as never);
  install(config as unknown as ConfigType);
  return config.blocks.blocksConfig.listing?.variations;
};

describe('the grid of the Listing block', () => {
  it('is one more variation, with a card for the presenters and the sessions', () => {
    expect(variationsAfterInstall([{ id: 'default' }])).toEqual([
      { id: 'default' },
      { id: 'grid', title: 'Grid', template: GridTemplate },
    ]);
    const card = (type: string) =>
      config.getComponent({
        name: 'GridListingItemTemplate',
        dependencies: [type],
      }).component;
    expect(card('Presenter')).toBe(PresenterGridItem);
    ['Keynote', 'OpenSpace', 'Talk', 'Training'].forEach((type) =>
      expect(card(type)).toBe(SessionGridItem),
    );
  });

  it('leaves the grid of another add-on alone', () => {
    const grid = { id: 'grid', title: 'Theirs' };
    expect(variationsAfterInstall([grid])).toEqual([grid]);
  });
});
