import type { BlockViewProps } from '@plone/types';
import { Container, Link, Text } from '@plone/quanta';
import type { SponsorLevel as SponsorLevelType } from '@plone-collective/techevent/types/sponsors';
import { getEventRoot } from '@plone-collective/techevent/helpers/eventSettings';
import { toLinkHref } from '../../../helpers/api';
import { useSponsors } from '../../../hooks/useSponsors';
import { SponsorTile } from '../../Sponsors/SponsorTile';
import { translate } from '../../../helpers/i18n';

interface SponsorLevelBlockData {
  title?: string;
  href?: Array<{ '@id': string }>;
  label?: string;
  displayCTA?: boolean;
}

/**
 * The sponsors of the level that holds the block, with an optional call to
 * action. The level is the content the block sits in.
 */
export function SponsorLevelView(props: BlockViewProps) {
  const data = (props.data ?? {}) as SponsorLevelBlockData;
  const levelId =
    (props.content?.id as string | undefined) ||
    (props.properties?.id as string | undefined) ||
    '';
  const eventRoot = getEventRoot(props.properties);
  const { levels, loading } = useSponsors(eventRoot);
  const level: SponsorLevelType | undefined = levels.find(
    (item) => item.id === levelId,
  );
  const ctaHref = data.href?.[0]?.['@id'];

  return (
    <Container
      className={`block sponsorLevelBlock ${props.className ?? ''}`.trim()}
    >
      {!loading && (
        <Container className="level wrapper">
          {data.title && <Container className="title">{data.title}</Container>}
          {level?.has_sponsors && (
            <Container className="sponsorList">
              {level.items.map((sponsor, index) => (
                <SponsorTile key={sponsor['@id'] ?? index} item={sponsor} />
              ))}
            </Container>
          )}
          {data.displayCTA && ctaHref && (
            <Container className="sponsorCTA">
              <Link href={toLinkHref(ctaHref)} className="cta">
                {data.label || <Text>{translate('Sponsor')}</Text>}
              </Link>
            </Container>
          )}
        </Container>
      )}
    </Container>
  );
}

export default SponsorLevelView;
