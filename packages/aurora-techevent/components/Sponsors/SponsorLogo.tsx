import type { CSSProperties } from 'react';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import type { SponsorLogo as SponsorLogoInfo } from '@plone-collective/techevent/types/sponsors';

export interface SponsorLogoProps {
  /** The URL of the image. */
  src: string;
  /** The measures of the logo, from the backend. */
  logo?: SponsorLogoInfo | null;
  alt?: string;
  title?: string;
  /** The shape of the tile, width by height. */
  ratio?: number;
}

/**
 * The logo of a sponsor, without the margins of its file. The Volto add-on
 * renders the same elements and classes, which
 * `@plone-collective/techevent/styles/sponsors.css` styles.
 */
export function SponsorLogo({
  src,
  logo,
  alt,
  title,
  ratio,
}: SponsorLogoProps) {
  const { isMeasured, style } = logoFrame(logo, ratio);
  return (
    <span
      className={`sponsorTile-frame${isMeasured ? ' is-measured' : ''}`}
      style={style as CSSProperties}
    >
      <img src={src} alt={alt} title={title} className="sponsorTile-logo" />
    </span>
  );
}

export default SponsorLogo;
