import { describe, expect, it } from 'vitest';
import { imageSource } from './content';
import type { ImageItem } from './types';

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

  it('takes the path of an image that the item only refers to', () => {
    const brain = {
      '@id': '/sponsor-us/gold',
      image_scales: {
        preview_image_link: [
          {
            base_path: '/images/gold.png',
            download: '@@images/full.png',
            scales: { preview: { download: '@@images/preview.png' } },
          },
        ],
      },
    } as unknown as ImageItem;
    expect(imageSource(brain, 'preview_image_link')).toBe(
      '/images/gold.png/@@images/preview.png',
    );
  });

  it.each(['https://example.org/a.png', 'data:image/png;base64,AAAA'])(
    'keeps a complete address: %s',
    (download) => {
      const brain = {
        '@id': '/presenters/ada',
        image_scales: { image: [{ download, scales: {} }] },
      } as unknown as ImageItem;
      expect(imageSource(brain, 'image')).toBe(download);
    },
  );

  it('gives an empty string without an image', () => {
    expect(imageSource({ image: null } as ImageItem, 'image')).toBe('');
    expect(
      imageSource({ image_scales: { image: [] } } as ImageItem, 'image'),
    ).toBe('');
    expect(imageSource(null, 'image')).toBe('');
  });
});
