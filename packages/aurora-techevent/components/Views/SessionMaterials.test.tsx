import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';
import { SessionMaterials, materialHref } from './SessionMaterials';
import { EVENT_ROOT, sessionContent } from './fixtures';

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

describe('materialHref', () => {
  it('downloads a file through its page', () => {
    expect(
      materialHref({
        '@id': `${EVENT_ROOT}/day-1/slides.pdf`,
        '@type': 'File',
        title: 'Slides',
      }),
    ).toBe('/event/day-1/slides.pdf/@@download/file');
  });

  it('links a remote link to its address', () => {
    expect(
      materialHref({
        '@id': `${EVENT_ROOT}/day-1/repo`,
        '@type': 'Link',
        title: 'Repository',
        remoteUrl: 'https://github.com/example/talk',
      }),
    ).toBe('https://github.com/example/talk');
  });
});

describe('SessionMaterials', () => {
  it('lists each material as a link that opens in a new tab', () => {
    const { container } = render(
      <SessionMaterials items={sessionContent.items} />,
    );

    expect(
      container.querySelectorAll('ul.session-materials-list > li'),
    ).toHaveLength(2);
    const slides = screen.getByRole('link', { name: /Slides/ });
    expect(slides).toHaveTextContent('Slides (opens in a new tab)');
    expect(slides).toHaveAttribute(
      'href',
      '/event/day-1/slides.pdf/@@download/file',
    );
    expect(slides).toHaveAttribute('target', '_blank');
    expect(screen.getByRole('link', { name: /Repository/ })).toHaveAttribute(
      'href',
      'https://github.com/example/talk',
    );
  });

  it('shows nothing without materials', () => {
    const { container } = render(<SessionMaterials items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
