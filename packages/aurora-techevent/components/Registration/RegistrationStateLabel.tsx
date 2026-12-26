import React from 'react';
import { stateIcon } from '@plone-collective/techevent/helpers/registration';
import type { RegistrationState } from '@plone-collective/techevent/types/registration';
import { translate } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';

/**
 * The translated text of a registration state.
 *
 * @param state - The state of the registration.
 * @returns The text, or the state itself when it is not one of the four.
 */
export function stateLabel(state: RegistrationState): string {
  switch (state) {
    case 'pending':
      return translate('Pending');
    case 'registered':
      return translate('Registered');
    case 'attended':
      return translate('Attended');
    case 'cancelled':
      return translate('Cancelled');
    default:
      return String(state);
  }
}

interface RegistrationStateLabelProps {
  state: RegistrationState;
}

/**
 * The state of a registration: an icon and its name, in its color.
 *
 * @param props - The state to show.
 * @returns A span with the icon and the name.
 */
export const RegistrationStateLabel: React.FC<RegistrationStateLabelProps> = ({
  state,
}) => {
  const icon = stateIcon(state);
  return (
    <span className={`registration-state registration-state-${state}`}>
      {icon && <TechEventIcon name={icon} size={16} />}
      {stateLabel(state)}
    </span>
  );
};

export default RegistrationStateLabel;
