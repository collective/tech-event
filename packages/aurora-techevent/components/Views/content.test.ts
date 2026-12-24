import { describe, expect, it } from 'vitest';
import { imageSource, termStyle, vocabularyColors } from './content';
import { withEventSettings } from './fixtures';
import type { ImageItem } from './types';

describe('vocabularyColors', () => {
  it('gives the color of each term of a vocabulary, by its id', () => {
    expect(vocabularyColors(withEventSettings, 'tracks')).toEqual({
      plone: '#0000ff',
    });
    expect(vocabularyColors(withEventSettings, 'levels')).toEqual({
      beginner: '#00ff00',
    });
  });

  it('is empty without the event settings of the content', () => {
    expect(vocabularyColors({}, 'audience')).toEqual({});
    expect(vocabularyColors(undefined, 'audience')).toEqual({});
  });
});

describe('termStyle', () => {
  it('paints a term with its color', () => {
    expect(termStyle('#0000ff')).toEqual({
      backgroundColor: '#0000ff',
      color: '#ffffff',
    });
  });

  it('gives no style to a term without a color', () => {
    expect(termStyle(undefined)).toBeUndefined();
  });
});

describe('imageSource', () => {
  it('takes the preview scale of an image of a catalog brain', () => {
    const brain = {
      image_scales: {
        image: [
          {
            download: 'full.png',
            scales: { preview: { download: 'preview.png' } },
          },
        ],
      },
    } as unknown as ImageItem;
    expect(imageSource(brain, 'image')).toBe('preview.png');
  });

  it('falls back to the image of a brain when it has no scale', () => {
    const brain = {
      image_scales: { image: [{ download: 'full.png' }] },
    } as unknown as ImageItem;
    expect(imageSource(brain, 'image')).toBe('full.png');
  });

  it('takes the preview scale of the image field of a content item', () => {
    const item = {
      image: {
        download: 'full.png',
        scales: { preview: { download: 'preview.png' } },
      },
    } as unknown as ImageItem;
    expect(imageSource(item, 'image')).toBe('preview.png');
  });

  it('gives an empty string without an image', () => {
    expect(imageSource({ image: null } as ImageItem, 'image')).toBe('');
    expect(
      imageSource({ image_scales: { image: [] } } as ImageItem, 'image'),
    ).toBe('');
    expect(imageSource(null, 'image')).toBe('');
  });
});
