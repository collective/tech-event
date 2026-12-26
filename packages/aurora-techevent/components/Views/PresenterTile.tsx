import { Link } from '@plone/quanta';
import { toLinkHref } from '../../helpers/api';
import { imageSource } from './content';
import { SocialLinks } from './SocialLinks';
import type { PresenterItem } from './types';

export interface PresenterTileProps {
  /** The presenter, as a content item or a listing brain. */
  item: PresenterItem;
}

/**
 * A presenter as a tile: the picture, the name and the social networks. The
 * picture repeats the link of the name, so it is left out of the tab order
 * and the accessibility tree.
 *
 * @param props - The presenter.
 * @returns The tile.
 */
export function PresenterTile({ item }: PresenterTileProps) {
  const href = toLinkHref(item['@id']);
  const src = imageSource(item, 'image');
  const portalType = item['@type'] ?? '';

  return (
    <div className={`presenterTile techevent ${portalType}`.trim()}>
      {src && (
        <div className="imgWrapper">
          <a href={href} tabIndex={-1} aria-hidden="true">
            <img src={src} alt={item.title} className="presenterImage" />
          </a>
        </div>
      )}
      <div className="presenterTitle">
        <Link href={href} className="title">
          {item.title}
        </Link>
      </div>
      <SocialLinks networks={item.social_links} />
    </div>
  );
}

export default PresenterTile;
