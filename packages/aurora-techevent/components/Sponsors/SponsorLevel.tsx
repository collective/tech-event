import { Container, Heading } from '@plone/quanta';
import type { SponsorLevel as SponsorLevelType } from '@plone-collective/techevent/types/sponsors';
import { SponsorTile } from './SponsorTile';

export interface SponsorLevelProps {
  item: SponsorLevelType;
  /** Shown instead of the level's title, when the block sets one. */
  title?: string;
  /** The alignment of the title: left, center or right. */
  align?: 'left' | 'center' | 'right';
}

/** The sponsors of one level, under the level's title. */
export function SponsorLevel({
  item,
  title = '',
  align = 'left',
}: SponsorLevelProps) {
  const heading = title || item.title;
  return (
    <Container className={`sponsorLevel techevent ${item.id}`}>
      <Heading level={3} className={`title ${align}`}>
        {heading}
      </Heading>
      <Container className="sponsorList">
        {(item.items ?? []).map((sponsor, index) => (
          <SponsorTile key={sponsor['@id'] ?? index} item={sponsor} />
        ))}
      </Container>
    </Container>
  );
}

export default SponsorLevel;
