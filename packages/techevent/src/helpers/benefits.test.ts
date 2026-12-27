import { describe, it, expect } from 'vitest';
import {
  benefitRows,
  benefitValue,
  levelComparison,
  navLevels,
} from './benefits';
import type { SponsorBenefit, SponsorLevel } from '../types/sponsors';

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
    expect(rows[0].value).toEqual({ kind: 'value', text: '2' });
  });

  it('includes a benefit that the page lists, with an empty value or without one', () => {
    const rows = benefitRows(
      [{ code: { token: 'logo' }, value: '' }, { code: { token: 'booth' } }],
      definitions,
    );
    expect(rows.map(({ value }) => value.kind)).toEqual([
      'included',
      'included',
    ]);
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

  it('has the value of the level, includes an empty one, and misses an unset one', () => {
    expect(benefitValue(benefit, 'gold')).toEqual({
      kind: 'value',
      text: '3x3',
    });
    expect(benefitValue(benefit, 'bronze').kind).toBe('included');
    expect(benefitValue(benefit, 'silver').kind).toBe('missing');
    expect(benefitValue(benefit, 'platinum').kind).toBe('missing');
    // The id of a level may be a name that every object has
    expect(benefitValue(benefit, 'constructor').kind).toBe('missing');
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

describe('levelComparison', () => {
  const level = (id: string, more: Partial<SponsorLevel> = {}) =>
    ({ id, title: id, items: [], exclude_from_nav: false, ...more }) as never;
  const booth = {
    ...definitions[1],
    levels: { gold: '3x3', silver: '', secret: '9x9' },
  };

  it('has a value and a price for each level', () => {
    const comparison = levelComparison(
      [level('gold', { price: 'USD 500' }), level('silver', { price: ' ' })],
      [booth],
    );
    expect(comparison?.rows[0].values.map(({ kind }) => kind)).toEqual([
      'value',
      'included',
    ]);
    expect(comparison?.prices).toEqual(['USD 500', '']);
  });

  it('never tells the price or the benefits of a hidden level', () => {
    const comparison = levelComparison(
      [
        level('gold'),
        level('secret', { exclude_from_nav: true, price: 'USD 9000' }),
      ],
      [booth],
    );
    expect(comparison?.levels.map(({ id }) => id)).toEqual(['gold']);
    expect(comparison?.rows[0].values).toHaveLength(1);
    expect(comparison?.prices).toBeNull();
  });

  it('is null without levels, or without benefits and prices', () => {
    expect(levelComparison([], [booth])).toBeNull();
    expect(levelComparison(null, undefined)).toBeNull();
    expect(levelComparison([level('gold')], [])).toBeNull();
    expect(
      levelComparison([level('gold', { price: '1' })], [])?.prices,
    ).toEqual(['1']);
  });
});
