import type { Content } from '../types/common';

interface RestrictProps {
  properties: Pick<Content, '@type'>;
}

export const sponsorLevelRestrict = ({
  properties,
}: RestrictProps): boolean => {
  const contentType = properties?.['@type'];
  return contentType !== 'SponsorLevel';
};
