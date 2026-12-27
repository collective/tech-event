import type { SponsorInfo } from '@plone-collective/techevent/types/sponsors';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import { toAppPath } from '../../helpers/api';
import { imageSource } from '../Views/content';
import { SponsorLogo } from './SponsorLogo';

export interface SponsorTileProps {
  item: SponsorInfo & { id?: string };
  /** The shape of the tile, width by height. The styles set it too. */
  ratio?: number;
  /**
   * Whether a link to the sponsor follows the tile. The logo is then out of
   * the tab order and of the accessibility tree.
   */
  isDuplicate?: boolean;
}

/** A sponsor, as the logo that links to the sponsor's page, or as its name. */
export function SponsorTile({
  item,
  ratio,
  isDuplicate = false,
}: SponsorTileProps) {
  // A large scale, as the frame enlarges the artwork of a file with margins
  const src = imageSource(item, 'image', 'large');
  const { background } = logoFrame(item.sponsor_logo);
  return (
    <div
      id={item.id}
      className={['sponsorTile', 'techevent', item.level, `is-${background}`]
        .filter(Boolean)
        .join(' ')}
    >
      <a
        href={toAppPath(item['@id'])}
        className="sponsorTile-link"
        {...(isDuplicate ? { tabIndex: -1, 'aria-hidden': true } : {})}
      >
        {src ? (
          <SponsorLogo
            src={src}
            logo={item.sponsor_logo}
            alt={isDuplicate ? '' : item.title}
            title={isDuplicate ? undefined : item.title}
            ratio={ratio}
          />
        ) : (
          item.title
        )}
      </a>
    </div>
  );
}

export default SponsorTile;
