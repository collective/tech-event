// @vitest-environment jsdom
import type { ComponentType } from 'react';
import { describe, it, expect } from 'vitest';
import type { BlockViewProps } from '@plone/types';
import {
  benefits,
  expectedSponsorMarkup,
  levels,
  outline,
  sponsorBlocks,
  sponsorPages,
  type SponsorBlockName,
} from '../../../../techevent/testing/sponsorMarkup';
import { blockViewProps } from '../Blocks/Sponsors/fixtures';
import LevelBenefits from '../Blocks/Sponsors/LevelBenefits/View';
import LevelComparison from '../Blocks/Sponsors/LevelComparison/View';
import SponsorLevel from '../Blocks/Sponsors/SponsorLevel/View';
import SponsorsShowcase from '../Blocks/Sponsors/SponsorsShowcase/View';
import SponsorView from './SponsorView';
import { sponsorsStore } from './fixtures';
import { renderInVolto } from '../../testing/render';

const views: Record<string, ComponentType<BlockViewProps>> = {
  benefits: LevelBenefits,
  comparison: LevelComparison,
  level: SponsorLevel,
  showcase: SponsorsShowcase,
};

const names = Object.keys(sponsorBlocks) as SponsorBlockName[];

function renderBlock(name: SponsorBlockName) {
  const block: {
    type: string;
    data: Record<string, unknown>;
    content?: Record<string, unknown>;
    levels?: unknown[];
  } = sponsorBlocks[name];
  const View = views[block.type];
  return renderInVolto(<View {...blockViewProps(block)} />, {
    ...sponsorsStore,
    sponsors: {
      benefits,
      levels: block.levels ?? levels,
      loading: false,
      error: null,
    },
  }).container.querySelector('.block')!;
}

describe('The sponsor blocks and the sponsor page', () => {
  it.each(names)(
    '%s has the same elements and classes as in Aurora',
    (name) => {
      expect(outline(renderBlock(name))).toBe(expectedSponsorMarkup[name]);
    },
  );

  it('never show the price of a level that the menus hide', () => {
    for (const name of names) {
      expect(renderBlock(name).textContent).not.toContain('A private price');
    }
  });

  it.each(['full', 'bare'] as const)(
    'the %s page has the same elements and classes as in Aurora',
    (name) => {
      const { container } = renderInVolto(
        <SponsorView content={sponsorPages[name] as never} />,
      );
      expect(outline(container.querySelector('.wrapper')!)).toBe(
        expectedSponsorMarkup[`${name}Page`],
      );
    },
  );
});
