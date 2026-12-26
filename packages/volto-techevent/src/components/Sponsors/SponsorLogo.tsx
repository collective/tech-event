import React from 'react';
import Image from '@plone/volto/components/theme/Image/Image';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import type { SponsorLogo as SponsorLogoInfo } from '@plone-collective/techevent/types/sponsors';

interface SponsorLogoProps {
  /** The sponsor, as a catalog brain or as its own content item. */
  item: { sponsor_logo?: SponsorLogoInfo | null } & Record<string, any>;
  alt?: string;
  title?: string;
}

/**
 * The logo of a sponsor, without the margins of its file. The Aurora add-on
 * renders the same elements and classes, which
 * `@plone-collective/techevent/styles/sponsors.css` styles.
 */
const SponsorLogo: React.FC<SponsorLogoProps> = ({ item, alt, title }) => {
  const { isMeasured, style } = logoFrame(item.sponsor_logo);
  return (
    <span
      className={`sponsorTile-frame${isMeasured ? ' is-measured' : ''}`}
      style={style as React.CSSProperties}
    >
      <Image
        item={item}
        imageField="image"
        alt={alt}
        title={title}
        responsive={true}
        className="sponsorTile-logo"
      />
    </span>
  );
};

export default SponsorLogo;
