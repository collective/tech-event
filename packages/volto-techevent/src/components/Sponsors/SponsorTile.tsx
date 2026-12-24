import React from 'react';
import Image from '@plone/volto/components/theme/Image/Image';
import { Container } from '@plone/components';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import type { SponsorTileItem } from './types';

interface SponsorTileProps {
  item: SponsorTileItem;
}

const SponsorTile: React.FC<SponsorTileProps> = ({ item }) => {
  const sponsorId = item.id;
  const level = item.level;
  return (
    <Container id={sponsorId} className={`sponsorTile ${level}`}>
      <UniversalLink
        href={flattenToAppURL(item['@id'])}
        className="sponsorTile-link"
      >
        <Image
          item={item}
          imageField="image"
          alt={item.description || item.title}
          title={item.title}
          responsive={true}
          className="sponsorTile-logo"
        />
      </UniversalLink>
    </Container>
  );
};

export default SponsorTile;
