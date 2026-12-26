import React from 'react';
import Image from '@plone/volto/components/theme/Image/Image';
import { initials } from '@plone-collective/techevent/helpers/presenters';
import type { PresenterItem } from './types';

interface PresenterPhotoProps {
  /** The presenter, as its page or a listing has it. */
  item: PresenterItem;
  /** The text of the photo. Without it, a screen reader skips the photo. */
  alt?: string;
}

/**
 * The photo of a presenter, or the initials of who has none. The name is
 * always beside it, so a screen reader skips the initials.
 */
const PresenterPhoto: React.FC<PresenterPhotoProps> = ({ item, alt = '' }) => {
  // A listing has its images in `image_scales`, and a page in the field
  const image = item.image_scales ? item.image_scales.image?.[0] : item.image;
  return image ? (
    <Image
      item={item}
      imageField="image"
      alt={alt}
      className="presenterImage"
      // The widest that it gets, on the page: a listing needs no more
      sizes="320px"
    />
  ) : (
    <span className="presenterInitials" aria-hidden="true">
      {initials(item.title)}
    </span>
  );
};

export default PresenterPhoto;
