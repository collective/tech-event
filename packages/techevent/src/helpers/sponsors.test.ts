import { describe, it, expect } from 'vitest';
import { imageDownloadUrl, sponsorsEndpoint } from './sponsors';

describe('sponsorsEndpoint', () => {
  it('appends @sponsors to the event root', () => {
    expect(sponsorsEndpoint('http://localhost/event')).toBe(
      'http://localhost/event/@sponsors',
    );
  });

  it('drops a trailing slash of the event root', () => {
    expect(sponsorsEndpoint('http://localhost/event/')).toBe(
      'http://localhost/event/@sponsors',
    );
  });
});

describe('imageDownloadUrl', () => {
  const item = {
    image_scales: {
      image: [
        {
          download: 'http://localhost/logo/@@images/image.png',
          scales: {
            preview: {
              download: 'http://localhost/logo/@@images/image-400.png',
            },
          },
        },
      ],
    },
  };

  it('returns the preferred scale of the image field', () => {
    expect(imageDownloadUrl(item, 'image')).toBe(
      'http://localhost/logo/@@images/image-400.png',
    );
  });

  it('falls back to the image itself when the scale is missing', () => {
    expect(imageDownloadUrl(item, 'image', 'thumb')).toBe(
      'http://localhost/logo/@@images/image.png',
    );
  });

  it('returns an empty string without the field', () => {
    expect(imageDownloadUrl({ image_scales: null }, 'image')).toBe('');
    expect(imageDownloadUrl(null, 'image')).toBe('');
  });
});
