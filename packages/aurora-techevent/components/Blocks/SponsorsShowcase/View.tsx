import type { BlockViewProps } from '@plone/types';
import { Container, Heading } from '@plone/quanta';
import { SponsorLevel } from '../../Sponsors/SponsorLevel';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';
import { translate } from '../../../helpers/i18n';

interface SponsorsShowcaseData {
  title?: string;
}

/**
 * The published sponsors showcase: every level of the event that has sponsors,
 * with the sponsors of each level.
 */
export function SponsorsShowcaseView(props: BlockViewProps) {
  const data = (props.data ?? {}) as SponsorsShowcaseData;
  const eventRoot = useEventRootUrl(props.properties);
  const { levels, loading, error } = useSponsors(eventRoot);

  return (
    <Container
      className={`block sponsors techevent ${props.className ?? ''}`.trim()}
    >
      {data.title && (
        <Heading level={2} className="sponsors title">
          {data.title}
        </Heading>
      )}
      {loading && <p>{translate('Loading sponsors…')}</p>}
      {error && <p className="error">Error: {error}</p>}
      {levels.length > 0 && (
        <Container className="sponsor-levels">
          {levels
            .filter((level) => level.has_sponsors)
            .map((level) => (
              <SponsorLevel key={level.id} item={level} />
            ))}
        </Container>
      )}
    </Container>
  );
}

export default SponsorsShowcaseView;
