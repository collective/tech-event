// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import SponsorView from './SponsorView';
import { renderInVolto } from '../../testing/render';

const content = {
  title: 'Acme Corp',
  description: 'Makes everything\nFor everyone',
  text: { data: '<em>Since 2010</em>' },
  social_links: null,
};

describe('SponsorView', () => {
  it('shows the title when there is no image', () => {
    const { container } = renderInVolto(<SponsorView content={content} />);
    expect(container.querySelector('h1')?.textContent).toBe('Acme Corp');
    expect(container.querySelector('#sponsorLogo')).toBeNull();
  });

  it('gives the logo the title as its text when the image has no caption', () => {
    const { container } = renderInVolto(
      <SponsorView content={{ ...content, image: { download: 'logo.png' } }} />,
    );
    expect(
      container.querySelector('#sponsorLogo img')?.getAttribute('alt'),
    ).toBe('Acme Corp');
  });

  it('keeps the lines of the description', () => {
    const { container } = renderInVolto(<SponsorView content={content} />);
    expect(container.querySelector('.sponsorDescription')?.textContent).toBe(
      'Makes everything\nFor everyone',
    );
  });

  it('renders the HTML text', () => {
    const { container } = renderInVolto(<SponsorView content={content} />);
    expect(container.querySelector('.sponsorText em')?.textContent).toBe(
      'Since 2010',
    );
  });

  it('hides the links when there are none', () => {
    const { container } = renderInVolto(<SponsorView content={content} />);
    expect(container.querySelector('.sponsorLinks')).toBeNull();
  });

  it('has the name as its only h1 beside the logo', () => {
    const { container, getAllByRole } = renderInVolto(
      <SponsorView
        content={{
          ...content,
          image: { download: 'logo.png' },
          image_caption: 'Acme logo',
        }}
      />,
    );
    expect(
      getAllByRole('heading', { level: 1 }).map((title) => title.textContent),
    ).toEqual(['Acme Corp']);
    expect(
      container.querySelector('#sponsorLogo img')?.getAttribute('alt'),
    ).toBe('Acme logo');
  });

  it('names the level only when the sponsor is in one', () => {
    const levelOf = (type: string) => {
      const { container, unmount } = renderInVolto(
        <SponsorView
          content={{ ...content, parent: { '@type': type, title: 'Gold' } }}
        />,
      );
      const level = container.querySelector('.sponsorLevelName')?.textContent;
      unmount();
      return level;
    };
    expect(levelOf('SponsorLevel')).toBe('Gold');
    expect(levelOf('Document')).toBeUndefined();
  });
});
