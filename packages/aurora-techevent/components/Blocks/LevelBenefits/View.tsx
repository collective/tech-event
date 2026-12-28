import type { BlockViewProps } from '@plone/types';
import {
  benefitRows,
  type LocalBenefit,
} from '@plone-collective/techevent/helpers/benefits';
import { translate } from '../../../helpers/i18n';
import { useBlockPage } from '../../../hooks/useBlockPage';
import { useEventRootUrl } from '../../../hooks/useEventRoot';
import { useSponsors } from '../../../hooks/useSponsors';
import { BenefitText } from '../../Sponsors/BenefitText';
import { EmptyBlock } from '../EmptyBlock';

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
  const { url, site, isKnown } = useEventRootUrl(props.properties);
  const { benefits, error, settled } = useSponsors(url, isKnown, site);
  const rows = benefitRows(localBenefits, benefits);

  if (settled && !error && rows.length === 0) {
    return props.isEditMode ? (
      <EmptyBlock
        title={data.title || translate('Package Benefits')}
        icon="check"
      >
        {translate(
          localBenefits?.length
            ? 'The benefits of this level are no longer in the Sponsors Database. Choose them again in its Benefits field.'
            : 'This level has no benefits. Add them in its Benefits field.',
        )}
      </EmptyBlock>
    ) : null;
  }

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
