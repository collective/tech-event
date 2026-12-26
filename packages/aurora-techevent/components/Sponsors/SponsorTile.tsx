import { Link } from '@plone/quanta';
import type { SponsorInfo } from '@plone-collective/techevent/types/sponsors';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import { toAppPath } from '../../helpers/api';
import { imageSource } from '../Views/content';
import { SponsorLogo } from './SponsorLogo';

export interface SponsorTileProps {
  item: SponsorInfo & { id?: string };
}

/** A sponsor, as the logo that links to the sponsor's page, or as its name. */
export function SponsorTile({ item }: SponsorTileProps) {
  // A large scale, as the frame enlarges the artwork of a file with margins
  const src = imageSource(item, 'image', 'large');
  const { background } = logoFrame(item.sponsor_logo);
  return (
    <div
      id={item.id}
      className={`sponsorTile techevent ${item.level ?? ''} is-${background}`}
    >
      <Link href={toAppPath(item['@id'])} className="sponsorTile-link">
        {src ? (
          <SponsorLogo
            src={src}
            logo={item.sponsor_logo}
            alt={item.description || item.title}
            title={item.title}
          />
        ) : (
          item.title
        )}
      </Link>
    </div>
  );
}

export default SponsorTile;
