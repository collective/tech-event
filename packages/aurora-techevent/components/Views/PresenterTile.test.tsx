import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';
import { PresenterTile } from './PresenterTile';
import {
  barePresenter,
  expectedPresenterMarkup,
  fullPresenter,
  outline,
} from '../../../techevent/testing/presenterMarkup';
import { presenterAda } from './fixtures';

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
    const picture = container.querySelector('img.presenterImage');
    // The brain's relative image resolves against the presenter's own URL
    expect(picture).toHaveAttribute(
      'src',
      'http://localhost:8080/Plone/event/presenters/ada/preview.png',
    );
    expect(picture).toHaveAttribute('alt', '');
    const pictureLink = container.querySelector('a.imgWrapper');
    expect(pictureLink).toHaveAttribute('tabindex', '-1');
    expect(pictureLink).toHaveAttribute('aria-hidden', 'true');
  });

  it('shows the initials without an image', () => {
    const { container } = render(<PresenterTile item={presenterAda} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.presenterInitials')).toHaveTextContent(
      'AL',
    );
  });

  it('has the same elements and classes as in Volto', () => {
    const markup = (item: unknown, props = {}) =>
      outline(
        render(
          <PresenterTile item={item as never} {...props} />,
        ).container.querySelector('article')!,
      );
    expect(markup(fullPresenter)).toBe(expectedPresenterMarkup.fullTile);
    expect(markup(barePresenter)).toBe(expectedPresenterMarkup.bareTile);
    expect(markup(fullPresenter, { isCompact: true })).toBe(
      expectedPresenterMarkup.compactTile,
    );
  });

  it('puts the name at the level of the page that it is given', () => {
    render(<PresenterTile item={presenterAda} headingLevel={4} />);
    expect(
      screen.getByRole('heading', { level: 4, name: 'Ada Lovelace' }),
    ).toBeInTheDocument();
  });
});
