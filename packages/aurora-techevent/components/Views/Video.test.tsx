import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Video, youtubeId } from './Video';

describe('youtubeId', () => {
  it('reads the id of a short link, a watch link and an embed link', () => {
    expect(youtubeId('https://youtu.be/abc123')).toBe('abc123');
    expect(youtubeId('https://www.youtube.com/watch?v=abc123&t=10')).toBe(
      'abc123',
    );
    expect(youtubeId('https://www.youtube.com/embed/abc123')).toBe('abc123');
  });

  it('gives an empty id for an address that is not a YouTube video', () => {
    expect(youtubeId('https://vimeo.com/123')).toBe('');
    expect(youtubeId('not a url')).toBe('');
  });
});

describe('Video', () => {
  it('embeds the YouTube video in a titled frame', () => {
    const { container } = render(<Video url="https://youtu.be/abc123" />);
    const frame = container.querySelector('iframe');
    expect(frame).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/abc123',
    );
    expect(frame).toHaveAttribute('title', 'Video');
  });

  it('renders nothing for an address that is not YouTube', () => {
    const { container } = render(<Video url="https://vimeo.com/123" />);
    expect(container).toBeEmptyDOMElement();
  });
});
