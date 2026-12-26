import type { BenefitValue } from '@plone-collective/techevent/helpers/benefits';
import { translate } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';

export interface BenefitTextProps {
  value: BenefitValue;
}

/** What a benefit means for a level: its value, "Included" or "Not included". */
export function BenefitText({ value: { kind, text } }: BenefitTextProps) {
  return (
    <span className={`benefitText is-${kind}`}>
      {kind === 'included' && <TechEventIcon name="check" size={18} />}
      {kind === 'included' && translate('Included')}
      {kind === 'missing' && translate('Not included')}
      {kind === 'value' && text}
    </span>
  );
}

export default BenefitText;
