import React from 'react';
import { useIntl } from 'react-intl';
import type { BenefitValue } from '@plone-collective/techevent/helpers/benefits';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import messages from '@plone-collective/volto-techevent/messages';

interface BenefitTextProps {
  value: BenefitValue;
}

/** What a benefit means for a level: its value, "Included" or "Not included". */
const BenefitText: React.FC<BenefitTextProps> = ({ value: { kind, text } }) => {
  const intl = useIntl();
  return (
    <span className={`benefitText is-${kind}`}>
      {kind === 'included' && <TechEventIcon name="check" size={18} />}
      {kind === 'included' && intl.formatMessage(messages.included)}
      {kind === 'missing' && intl.formatMessage(messages.notIncluded)}
      {kind === 'value' && text}
    </span>
  );
};

export default BenefitText;
