import React from 'react';
import { Container } from '@plone/components';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { logoFrame } from '@plone-collective/techevent/helpers/sponsorLogo';
import SponsorLogo from './SponsorLogo';
import type { SponsorTileItem } from './types';

interface SponsorTileProps {
  item: SponsorTileItem;
}

/** A sponsor, as the logo that links to the sponsor's page, or as its name. */
const SponsorTile: React.FC<SponsorTileProps> = ({ item }) => {
  const sponsorId = item.id;
  const level = item.level;
  const hasImage = Boolean(item.image_scales?.image ?? item.image);
  const { background } = logoFrame(item.sponsor_logo);
  return (
    <Container
      id={sponsorId}
      className={`sponsorTile techevent ${level} is-${background}`}
    >
      <UniversalLink
        href={flattenToAppURL(item['@id'])}
        className="sponsorTile-link"
      >
        {hasImage ? (
          <SponsorLogo
            item={item}
            alt={item.description || item.title}
            title={item.title}
          />
        ) : (
          item.title
        )}
      </UniversalLink>
    </Container>
  );
};

export default SponsorTile;
