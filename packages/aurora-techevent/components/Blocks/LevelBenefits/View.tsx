import type { BlockViewProps } from '@plone/types';
import {
  benefitRows,
  type LocalBenefit,
} from '@plone-collective/techevent/helpers/benefits';
import { useBlockPage } from '../../../hooks/useBlockPage';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';
import { BenefitText } from '../../Sponsors/BenefitText';

interface LevelBenefitsData {
  title?: string;
}

/**
 * The benefits of a sponsor level: the benefits that the level lists, each with
 * its value. The list is the level's own, or the one of the event page. The Volto
 * add-on renders the same elements and classes.
 */
export function LevelBenefitsView(props: BlockViewProps) {
  const data = (props.data ?? {}) as LevelBenefitsData;
  const localBenefits = useBlockPage(props, 'benefits').benefits as
    LocalBenefit[] | undefined;
  const { benefits } = useSponsors(useEventRootUrl(props.properties));
  const rows = benefitRows(localBenefits, benefits);

  return (
    <div className={`block benefits techevent ${props.className ?? ''}`.trim()}>
      {data.title && <h2 className="benefits title">{data.title}</h2>}
      {rows.length > 0 && (
        <ul className="benefitsList list">
          {rows.map(({ benefit, value }) => (
            <li key={benefit.id} className="benefit item">
              <span className="title">{benefit.title}</span>
              <span className="value">
                <BenefitText value={value} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default LevelBenefitsView;
