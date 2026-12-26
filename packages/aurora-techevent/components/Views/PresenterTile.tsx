import { Link } from '@plone/quanta';
import { linkedNetworks } from '@plone-collective/techevent/helpers/presenters';
import { toLinkHref } from '../../helpers/api';
import { PresenterCategories } from './PresenterCategories';
import { PresenterPhoto } from './PresenterPhoto';
import { SocialLinks } from './SocialLinks';
import type { PresenterItem } from './types';

export interface PresenterTileProps {
  /** The presenter, as a content item or a listing brain. */
  item: PresenterItem;
  /** Only a small photo beside the name, for a sidebar or a long list. */
  isCompact?: boolean;
  /** The level of the name, one below the heading that the tile is under. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * The tile of a presenter. The Volto add-on renders the same elements and
 * classes, which `@plone-collective/techevent/styles/presenters.css` styles.
 * The photo repeats the link of the name, so it is left out of the tab order
 * and the accessibility tree.
 *
 * @param props - The presenter and the form of the tile.
 * @returns The tile.
 */
export function PresenterTile({
  item,
  isCompact = false,
  headingLevel = 3,
}: PresenterTileProps) {
  const href = toLinkHref(item['@id']);
  const Heading = `h${headingLevel}` as 'h3';
  const description = item.description?.trim();
  const networks = linkedNetworks(item.social_links);

  return (
    <article
      className={[
        'techevent',
        'presenterTile',
        item['@type'],
        isCompact && 'is-compact',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <a className="imgWrapper" href={href} tabIndex={-1} aria-hidden="true">
        <PresenterPhoto item={item} />
      </a>
      <Heading className="presenterTitle">
        <Link href={href} className="title">
          {item.title}
        </Link>
      </Heading>
      {!isCompact && (
        <>
          {description && <p className="presenterDescription">{description}</p>}
          <PresenterCategories categories={item.categories} />
          {networks.length > 0 && (
            <div className="presenterLinks">
              <SocialLinks networks={networks} />
            </div>
          )}
        </>
      )}
    </article>
  );
}

export default PresenterTile;
