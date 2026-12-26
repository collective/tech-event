import { initials } from '@plone-collective/techevent/helpers/presenters';
import { imageSource } from './content';
import type { PresenterItem } from './types';

export interface PresenterPhotoProps {
  /** The presenter, as a content item or a listing brain. */
  item: PresenterItem;
  /** The scale of the image to show. */
  scale?: string;
  /** The text of the photo. Without it, a screen reader skips the photo. */
  alt?: string;
}

/**
 * The photo of a presenter, or the initials of who has none. The name is
 * always beside it, so a screen reader skips the initials.
 *
 * @param props - The presenter and the scale.
 * @returns The photo or the initials.
 */
export function PresenterPhoto({ item, scale, alt = '' }: PresenterPhotoProps) {
  const src = imageSource(item, 'image', scale);
  return src ? (
    <img src={src} alt={alt} className="presenterImage" />
  ) : (
    <span className="presenterInitials" aria-hidden="true">
      {initials(item.title)}
    </span>
  );
}

export default PresenterPhoto;
