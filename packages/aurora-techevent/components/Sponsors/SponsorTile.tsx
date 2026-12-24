import { Link } from '@plone/quanta';
import type { SponsorInfo } from '@plone-collective/techevent/types/sponsors';
import { imageDownloadUrl } from '@plone-collective/techevent/helpers/sponsors';
import { toAppPath } from '../../helpers/api';

export interface SponsorTileProps {
  item: SponsorInfo & { id?: string };
}

/** A sponsor, as the logo that links to the sponsor's page, or as its name. */
export function SponsorTile({ item }: SponsorTileProps) {
  const src = imageDownloadUrl(item, 'image');
  const content = src ? (
    <img
      src={src}
      alt={item.description || item.title}
      title={item.title}
      className="sponsorTile-logo"
    />
  ) : (
    item.title
  );
  return (
    <div id={item.id} className={`sponsorTile ${item.level ?? ''}`.trim()}>
      <Link href={toAppPath(item['@id'])} className="sponsorTile-link">
        {content}
      </Link>
    </div>
  );
}

export default SponsorTile;
