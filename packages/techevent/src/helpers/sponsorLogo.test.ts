import { describe, it, expect } from 'vitest';
import { logoFrame } from './sponsorLogo';

const logo = (ratio: number, box = [0, 0, 1, 1], width = 800) => ({
  box,
  ratio,
  width,
  background: 'light',
});

/** The share of the 4 by 3 space that a frame covers. */
const area = (ratio: number) => {
  const width = parseFloat(
    logoFrame(logo(ratio)).style['--sponsor-logo-width'],
  );
  return Number((((width / 100) ** 2 / ratio / 0.75) * 100).toFixed(0));
};

describe('logoFrame', () => {
  it('gives the same area to logos of different shapes', () => {
    expect([1, 1.5, 2.5].map(area)).toEqual([50, 50, 50]);
  });

  it('keeps a very wide and a very tall logo inside the tile', () => {
    expect(logoFrame(logo(12)).style['--sponsor-logo-width']).toBe('100%');
    expect(logoFrame(logo(0.2)).style['--sponsor-logo-width']).toBe('15%');
  });

  it('covers the same share of a tile of 3 by 2', () => {
    const width = (ratio: number, tile?: number) =>
      parseFloat(logoFrame(logo(ratio), tile).style['--sponsor-logo-width']);
    // Half of a space of 1 by 2/3
    expect((width(1, 3 / 2) / 100) ** 2).toBeCloseTo(1 / 3, 3);
    expect(width(1, 4 / 3)).toBe(width(1));
    expect(width(0.2, 3 / 2)).toBeCloseTo(13.33, 2);
  });

  it('cuts the margins of the file off', () => {
    const { style } = logoFrame(logo(4, [0.25, 0.25, 0.5, 0.25], 200));
    expect(style['--sponsor-logo-image-width']).toBe('200%');
    expect(style['--sponsor-logo-image-height']).toBe('400%');
    expect(style['--sponsor-logo-left']).toBe('-50%');
    expect(style['--sponsor-logo-top']).toBe('-100%');
    expect(style['--sponsor-logo-max-width']).toBe('200px');
  });

  it('has no frame for a logo without measures, such as an SVG', () => {
    expect(logoFrame({ background: 'dark' })).toEqual({
      background: 'dark',
      isMeasured: false,
      style: {},
    });
  });

  it('is light without data, and for a background it does not know', () => {
    expect(logoFrame(null).background).toBe('light');
    expect(logoFrame({ background: 'pink' }).background).toBe('light');
  });
});
