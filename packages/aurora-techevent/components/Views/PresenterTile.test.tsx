import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';
import { PresenterTile } from './PresenterTile';
import { ADA_URL, presenterAda } from './fixtures';

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

describe('PresenterTile', () => {
  it('links the name to the presenter, and lists the social networks', () => {
    render(<PresenterTile item={presenterAda} />);

    expect(screen.getByRole('link', { name: 'Ada Lovelace' })).toHaveAttribute(
      'href',
      '/event/presenters/ada',
    );
    expect(screen.getByRole('link', { name: /GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/ada',
    );
  });

  it('shows the picture of the presenter outside of the tab order', () => {
    const { container } = render(
      <PresenterTile
        item={
          {
            ...presenterAda,
            image_scales: {
              image: [
                {
                  download: 'full.png',
                  scales: { preview: { download: 'preview.png' } },
                },
              ],
            },
          } as never
        }
      />,
    );
    const picture = screen.getByRole('img', { hidden: true });
    // The brain's relative image resolves against the presenter's own URL
    expect(picture).toHaveAttribute(
      'src',
      'http://localhost:8080/Plone/event/presenters/ada/preview.png',
    );
    expect(picture).toHaveAttribute('alt', 'Ada Lovelace');
    const pictureLink = container.querySelector('.imgWrapper a');
    expect(pictureLink).toHaveAttribute('tabindex', '-1');
    expect(pictureLink).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows no picture without an image', () => {
    render(<PresenterTile item={{ ...presenterAda, '@id': ADA_URL }} />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
