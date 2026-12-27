import React from 'react';
import type { SponsorInfo } from '@plone-collective/techevent/types/sponsors';
import SponsorTile from './SponsorTile';

interface SponsorListProps {
  sponsors: SponsorInfo[];
}

/** The logos of the sponsors of one level, side by side. */
const SponsorList: React.FC<SponsorListProps> = ({ sponsors }) => (
  <div className="sponsorList">
    {sponsors.map((sponsor) => (
      <SponsorTile item={sponsor} key={sponsor['@id']} />
    ))}
  </div>
);

export default SponsorList;
