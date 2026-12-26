import type { BlockViewProps } from '@plone/types';
import { Container } from '@plone/quanta';
import {
  benefitRows,
  type LocalBenefit,
} from '@plone-collective/techevent/helpers/benefits';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';

interface LevelBenefitsData {
  title?: string;
}

/**
 * The benefits of a sponsor level: the benefits that the level lists, each with
 * its value. The list is the level's own, or the one of the event page.
 */
export function LevelBenefitsView(props: BlockViewProps) {
  const data = (props.data ?? {}) as LevelBenefitsData;
  const localBenefits =
    ((props.content as { benefits?: LocalBenefit[] } | undefined)?.benefits ||
      (props.properties as { benefits?: LocalBenefit[] } | undefined)
        ?.benefits) ??
    [];
  const { benefits } = useSponsors(useEventRootUrl(props.properties));
  const rows = benefitRows(localBenefits, benefits);

  return (
    <Container
      className={`block benefits techevent ${props.className ?? ''}`.trim()}
    >
      {data.title && (
        <Container className="benefits title">{data.title}</Container>
      )}
      {rows.length > 0 && (
        <Container className="benefits wrapper">
          <ul className="list">
            {rows.map((row) => (
              <li key={row.benefit.id} className="benefit item">
                <span className="title">{row.benefit.title}</span>
                <span className="value">{row.value}</span>
              </li>
            ))}
          </ul>
        </Container>
      )}
    </Container>
  );
}

export default LevelBenefitsView;
