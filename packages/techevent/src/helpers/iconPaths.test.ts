import { describe, expect, it } from 'vitest';
import { ICON_PATHS, iconPath } from './iconPaths';
import { CONTENT_ICON_KEYS, SLOT_CATEGORY_ICON_KEYS } from './icons';

describe('ICON_PATHS', () => {
  it('draws every icon of the content types and the slot categories', () => {
    const keys = [
      ...Object.values(CONTENT_ICON_KEYS),
      ...Object.values(SLOT_CATEGORY_ICON_KEYS),
    ];
    expect(keys.filter((key) => !(key in ICON_PATHS))).toEqual([]);
  });

  it.each(Object.entries(ICON_PATHS))(
    'draws %s with path data that starts on the grid',
    (_, path) => {
      expect(path).toMatch(/^M\d[\d.]*[ ,]?\d[\d.]*[ a-zA-Z\d.,-]*$/);
    },
  );
});

describe('iconPath', () => {
  it('gives the drawing of a key', () => {
    expect(iconPath('check')).toBe(ICON_PATHS.check);
  });

  it('gives the clock for a key that it does not know', () => {
    expect(iconPath('nope')).toBe(ICON_PATHS.clock);
    expect(iconPath('toString')).toBe(ICON_PATHS.clock);
  });
});
