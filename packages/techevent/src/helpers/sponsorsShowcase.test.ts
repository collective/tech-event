import { describe, expect, it } from 'vitest';
import type { SponsorLevel } from '../types/sponsors';
import { showcase } from './sponsorsShowcase';

const level = (id: string, sponsors: number) =>
  ({
    id,
    title: id,
    items: Array.from({ length: sponsors }, (_, i) => ({
      '@id': `${id}-${i}`,
    })),
  }) as unknown as SponsorLevel;

const ids = (rows: { level: SponsorLevel; rank: number }[]) =>
  rows.map(({ level: { id }, rank }) => `${id}:${rank}`);

describe('showcase', () => {
  const levels = [
    level('gold', 2),
    level('empty', 0),
    level('silver', 3),
    level('bronze', 1),
    level('media', 1),
    level('support', 1),
  ];

  it('is a wall, for a block saved before the layouts', () => {
    const { layout, rows, featured } = showcase(levels, {});
    expect(layout).toBe('wall');
    expect(featured).toBeNull();
    expect(ids(rows)).toEqual([
      'gold:1',
      'silver:2',
      'bronze:3',
      'media:4',
      'support:4',
    ]);
  });

  it('is a wall, for a layout it does not know', () => {
    expect(showcase(levels, { layout: 'carousel' }).layout).toBe('wall');
  });

  it('shows the chosen levels only, in the order of the event', () => {
    const { rows } = showcase(levels, { levels: ['bronze', 'gold'] });
    expect(ids(rows)).toEqual(['gold:1', 'bronze:2']);
  });

  it('knows when the settings leave out every level with sponsors', () => {
    const settings = { levels: ['empty', 'gone'] };
    expect(showcase(levels, settings).isFilteredOut).toBe(true);
    expect(
      showcase(levels, { ...settings, layout: 'strip' }).isFilteredOut,
    ).toBe(true);
    expect(showcase(levels).isFilteredOut).toBe(false);
    expect(showcase([level('empty', 0)], settings).isFilteredOut).toBe(false);
  });

  it('puts the top level apart when featured', () => {
    const { featured, rows } = showcase(levels, { layout: 'featured' });
    expect(featured?.id).toBe('gold');
    expect(ids(rows)[0]).toBe('silver:2');
  });

  it('puts every sponsor in one strip', () => {
    const { strip, rows } = showcase(levels, { layout: 'strip' });
    expect(strip).toHaveLength(8);
    expect(rows).toEqual([]);
  });

  it('shares a row when each level has one sponsor', () => {
    const single = [level('gold', 1), level('organizer', 1)];
    expect(showcase(single).isShared).toBe(true);
    expect(showcase([level('gold', 1)]).isShared).toBe(false);
    expect(showcase(levels).isShared).toBe(false);
  });

  it('is empty before the levels load', () => {
    expect(showcase(undefined).rows).toEqual([]);
    expect(showcase(null, { layout: 'featured' }).featured).toBeNull();
  });
});
