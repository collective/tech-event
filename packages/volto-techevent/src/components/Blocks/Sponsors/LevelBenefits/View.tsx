import React from 'react';
import cx from 'classnames';
import type { BlockViewProps } from '@plone/types';
import {
  benefitRows,
  type LocalBenefit,
} from '@plone-collective/techevent/helpers/benefits';
import BenefitText from '@plone-collective/volto-techevent/components/Sponsors/BenefitText';
import type { LevelBenefitsBlockData } from '@plone-collective/volto-techevent/components/Sponsors/types';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useSponsors } from '@plone-collective/volto-techevent/hooks/useSponsors';

/**
 * The benefits that the page lists, each with what it means for the level. The
 * Aurora add-on renders the same elements and classes.
 */
const View: React.FC<BlockViewProps> = (props) => {
  const { className, style, content, properties } = props;
  const data = props.data as LevelBenefitsBlockData;
  const localBenefits =
    (content as { benefits?: LocalBenefit[] } | undefined)?.benefits ||
    (properties as { benefits?: LocalBenefit[] } | undefined)?.benefits;
  const eventRoot = useEventSettings()?.eventRoot;
  const { benefits } = useSponsors(eventRoot ?? '');
  const rows = benefitRows(localBenefits, benefits);

  return (
    <div className={cx('block benefits techevent', className)} style={style}>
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
};

export default View;
