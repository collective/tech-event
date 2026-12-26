import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Video } from './Video';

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
