// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import {
  barePresenter,
  expectedPresenterMarkup,
  fullPresenter,
  outline,
} from '../../../../techevent/testing/presenterMarkup';
import PresenterTile from './PresenterTile';
import { presenterAda, presenterWithPhoto } from './fixtures';
import type { PresenterItem } from './types';
import { renderInVolto } from '../../testing/render';

const markup = (item: unknown, props = {}) =>
  outline(
    renderInVolto(
      <PresenterTile item={item as PresenterItem} {...props} />,
    ).container.querySelector('article')!,
  );

describe('PresenterTile', () => {
  it('has the same elements and classes as in Aurora', () => {
    expect(markup(fullPresenter)).toBe(expectedPresenterMarkup.fullTile);
    expect(markup(barePresenter)).toBe(expectedPresenterMarkup.bareTile);
    expect(markup(fullPresenter, { isCompact: true })).toBe(
      expectedPresenterMarkup.compactTile,
    );
  });

  it('links the presenter by name', () => {
    const { getByRole } = renderInVolto(<PresenterTile item={presenterAda} />);
    const link = getByRole('link', { name: 'Ada Lovelace' });
    expect(link.getAttribute('href')).toBe(presenterAda['@id']);
  });

  it('keeps the second link, on the photo, away from the keyboard', () => {
    const { container } = renderInVolto(<PresenterTile item={presenterAda} />);
    const link = container.querySelector('a.imgWrapper');
    expect(link?.getAttribute('href')).toBe(presenterAda['@id']);
    expect(link?.getAttribute('tabindex')).toBe('-1');
    expect(link?.getAttribute('aria-hidden')).toBe('true');
  });

  it('shows the photo, or the initials without one', () => {
    const photo = renderInVolto(<PresenterTile item={presenterWithPhoto} />);
    expect(photo.container.querySelector('img.presenterImage')).not.toBeNull();
    expect(photo.container.querySelector('.presenterInitials')).toBeNull();
    photo.unmount();
    const { container } = renderInVolto(<PresenterTile item={presenterAda} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.presenterInitials')?.textContent).toBe(
      'AL',
    );
  });

  it('names each social network, whose link is only an icon', () => {
    const { getByRole } = renderInVolto(
      <PresenterTile item={fullPresenter as unknown as PresenterItem} />,
    );
    expect(getByRole('link', { name: 'GitHub' }).getAttribute('href')).toBe(
      'https://github.com/ada',
    );
  });

  it('puts the name at the level of the page that it is given', () => {
    const { getByRole } = renderInVolto(
      <PresenterTile item={presenterAda} headingLevel={4} />,
    );
    expect(getByRole('heading', { level: 4 }).textContent).toBe('Ada Lovelace');
  });
});
