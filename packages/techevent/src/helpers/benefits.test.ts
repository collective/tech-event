import { describe, it, expect } from 'vitest';
import { benefitRows, benefitValue, navLevels } from './benefits';
import type { SponsorBenefit } from '../types/sponsors';

const definitions: SponsorBenefit[] = [
  { id: 'logo', title: 'Logo', description: '', levels: null },
  { id: 'booth', title: 'Booth', description: '', levels: null },
];

describe('benefitRows', () => {
  it('keeps the order of the page and joins each benefit with its definition', () => {
    const rows = benefitRows(
      [
        { code: { token: 'booth' }, value: '2' },
        { code: { token: 'logo' }, value: '' },
      ],
      definitions,
    );
    expect(rows.map((row) => row.benefit.title)).toEqual(['Booth', 'Logo']);
    expect(rows[0].value).toBe('2');
  });

  it('shows a check mark for a set benefit without a value, and nothing for one that is unset', () => {
    const rows = benefitRows(
      [{ code: { token: 'logo' }, value: '' }, { code: { token: 'booth' } }],
      definitions,
    );
    expect(rows[0].value).toBe('✅');
    expect(rows[1].value).toBe('');
  });

  it('leaves out a benefit without a definition', () => {
    const rows = benefitRows(
      [{ code: { token: 'unknown' }, value: '1' }],
      definitions,
    );
    expect(rows).toEqual([]);
  });

  it('returns no rows without a page list', () => {
    expect(benefitRows(null, definitions)).toEqual([]);
    expect(benefitRows(undefined, undefined)).toEqual([]);
  });
});

describe('benefitValue', () => {
  const benefit: SponsorBenefit = {
    id: 'booth',
    title: 'Booth',
    description: '',
    levels: { gold: '3x3', bronze: '', silver: undefined as unknown as string },
  };

  it('returns the value of the level, a check mark for an empty set value, and nothing when unset', () => {
    expect(benefitValue(benefit, 'gold')).toBe('3x3');
    expect(benefitValue(benefit, 'bronze')).toBe('✅');
    expect(benefitValue(benefit, 'silver')).toBe('');
    expect(benefitValue(benefit, 'platinum')).toBe('');
  });
});

describe('navLevels', () => {
  it('keeps the levels that the navigation shows, in order', () => {
    const levels = [
      { id: 'gold', exclude_from_nav: false },
      { id: 'hidden', exclude_from_nav: true },
      { id: 'bronze', exclude_from_nav: false },
    ];
    expect(navLevels(levels).map((level) => level.id)).toEqual([
      'gold',
      'bronze',
    ]);
    expect(navLevels(null)).toEqual([]);
  });
});
