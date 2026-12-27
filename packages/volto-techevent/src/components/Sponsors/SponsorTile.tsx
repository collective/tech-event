import React from 'react';
import cx from 'classnames';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import SponsorLogo from './SponsorLogo';
import type { SponsorTileItem } from './types';

// UniversalLink forwards these props, but its types do not declare them.
const duplicateLinkProps = { tabIndex: -1, 'aria-hidden': true };

interface SponsorTileProps {
  item: SponsorTileItem;
  /** The shape of the tile, width by height. The styles set it too. */
  ratio?: number;
  /**
   * Whether a link to the sponsor follows the tile. The logo is then out of
   * the tab order and of the accessibility tree.
   */
  isDuplicate?: boolean;
}

/** A sponsor, as the logo that links to the sponsor's page, or as its name. */
const SponsorTile: React.FC<SponsorTileProps> = ({
  item,
  ratio,
  isDuplicate = false,
}) => {
  const hasImage = Boolean(item.image_scales?.image ?? item.image);
  const { background } = logoFrame(item.sponsor_logo);
  return (
    <div
      id={item.id}
      className={cx('sponsorTile techevent', item.level, `is-${background}`)}
    >
      <UniversalLink
        href={flattenToAppURL(item['@id'])}
        className="sponsorTile-link"
        {...(isDuplicate ? duplicateLinkProps : {})}
      >
        {hasImage ? (
          <SponsorLogo
            item={item}
            alt={isDuplicate ? '' : item.title}
            title={isDuplicate ? undefined : item.title}
            ratio={ratio}
          />
        ) : (
          item.title
        )}
      </UniversalLink>
    </div>
  );
};

export default SponsorTile;
