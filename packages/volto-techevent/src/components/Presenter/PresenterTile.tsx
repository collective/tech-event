import React from 'react';
import SocialNetworks from '@plonegovbr/volto-social-media/components/SocialNetworks/SocialNetworks';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { linkedNetworks } from '@plone-collective/techevent/helpers/presenters';
import PresenterCategories from './PresenterCategories';
import PresenterPhoto from './PresenterPhoto';
import type { PresenterItem } from './types';

// The photo links to the same page as the name, so keep that second link
// out of the tab order and the accessibility tree. UniversalLink forwards
// these props, but its types do not declare them.
const duplicateLinkProps = { tabIndex: -1, 'aria-hidden': true };

interface PresenterTileProps {
  item: PresenterItem;
  /** Only a small photo beside the name, for a sidebar or a long list. */
  isCompact?: boolean;
  /** The level of the name, one below the heading that the tile is under. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

/**
 * The tile of a presenter. The Aurora add-on renders the same elements and
 * classes, which `@plone-collective/techevent/styles/presenters.css` styles.
 */
const PresenterTile: React.FC<PresenterTileProps> = ({
  item,
  isCompact = false,
  headingLevel = 3,
}) => {
  const href = flattenToAppURL(item['@id']);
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
      <UniversalLink href={href} className="imgWrapper" {...duplicateLinkProps}>
        <PresenterPhoto item={item} />
      </UniversalLink>
      <Heading className="presenterTitle">
        <UniversalLink href={href} className="title">
          {item.title}
        </UniversalLink>
      </Heading>
      {!isCompact && (
        <>
          {description && <p className="presenterDescription">{description}</p>}
          <PresenterCategories categories={item.categories} />
          {networks.length > 0 && (
            <div className="presenterLinks">
              <SocialNetworks networks={networks} animate={true} />
            </div>
          )}
        </>
      )}
    </article>
  );
};

export default PresenterTile;
