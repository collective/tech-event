import { describe, expect, it } from 'vitest';
import { imageSource } from './content';

describe('imageSource with a relative download', () => {
  it('resolves a relative download against the item URL, not the app', () => {
    const item = {
      '@id': 'http://localhost:8095/Plone/presenters/erico-andrei',
      image_scales: {
        image: [
          {
            scales: {
              preview: { download: '@@images/image-400-abc.jpeg' },
            },
          },
        ],
      },
    };
    expect(imageSource(item as never, 'image')).toBe(
      'http://localhost:8095/Plone/presenters/erico-andrei/@@images/image-400-abc.jpeg',
    );
  });

  it('keeps an absolute download as it is', () => {
    const item = {
      '@id': 'http://localhost:8095/Plone/presenters/erico-andrei',
      image: {
        scales: {
          preview: {
            download:
              'http://localhost:8095/Plone/presenters/erico-andrei/@@images/image-400-abc.jpeg',
          },
        },
      },
    };
    expect(imageSource(item as never, 'image')).toBe(
      'http://localhost:8095/Plone/presenters/erico-andrei/@@images/image-400-abc.jpeg',
    );
  });

  it('keeps a relative download as it is when the item has no URL', () => {
    expect(
      imageSource(
        {
          image: { scales: { preview: { download: '@@images/x.jpeg' } } },
        } as never,
        'image',
      ),
    ).toBe('@@images/x.jpeg');
  });
});
