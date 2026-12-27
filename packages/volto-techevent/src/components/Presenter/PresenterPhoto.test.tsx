// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import PresenterPhoto from './PresenterPhoto';
import { presenterAda, presenterWithPhoto } from './fixtures';
import type { PresenterItem } from './types';
import { renderInVolto } from '../../testing/render';

const photoOf = (item: PresenterItem) =>
  renderInVolto(<PresenterPhoto item={item} />).container.querySelector('img');

describe('PresenterPhoto', () => {
  it('shows the photo of a listing, without a text of its own', () => {
    const photo = photoOf(presenterWithPhoto);
    expect(photo?.getAttribute('src')).toMatch(/^data:image\/svg/);
    expect(photo?.getAttribute('alt')).toBe('');
  });

  it('shows the photo of the page of a presenter', () => {
    const image = { download: 'https://example.org/ada.png', scales: {} };
    const page = { ...presenterAda, image } as unknown as PresenterItem;
    expect(photoOf(page)?.getAttribute('src')).toContain('/ada.png');
  });

  it('has the text that it is given', () => {
    const { getByRole } = renderInVolto(
      <PresenterPhoto item={presenterWithPhoto} alt="Ada" />,
    );
    expect(getByRole('img', { name: 'Ada' })).toBeTruthy();
  });

  it('shows the initials without a photo, or with other images only', () => {
    expect(photoOf(presenterAda)).toBeNull();
    const { container } = renderInVolto(
      <PresenterPhoto item={{ ...presenterAda, image_scales: {} }} />,
    );
    const initials = container.querySelector('.presenterInitials');
    expect(initials?.textContent).toBe('AL');
    expect(initials?.getAttribute('aria-hidden')).toBe('true');
  });
});
