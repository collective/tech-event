import { describe, it, expect } from 'vitest';
import { benefitRows } from './benefits';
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
      [
        { code: { token: 'logo' }, value: '' },
        { code: { token: 'booth' } },
      ],
      definitions,
    );
    expect(rows[0].value).toBe('✅');
    expect(rows[1].value).toBe('');
  });

  it('leaves out a benefit without a definition', () => {
    const rows = benefitRows([{ code: { token: 'unknown' }, value: '1' }], definitions);
    expect(rows).toEqual([]);
  });

  it('returns no rows without a page list', () => {
    expect(benefitRows(null, definitions)).toEqual([]);
    expect(benefitRows(undefined, undefined)).toEqual([]);
  });
});
