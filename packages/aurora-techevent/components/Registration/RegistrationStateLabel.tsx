import React from 'react';
import type { RegistrationState } from '@plone-collective/techevent/types/registration';
import { translate } from '../../helpers/i18n';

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
 * The state of a registration, translated and styled by state.
 *
 * @param props - The state to show.
 * @returns A span with the label.
 */
export const RegistrationStateLabel: React.FC<RegistrationStateLabelProps> = ({
  state,
}) => (
  <span className={`registration-state registration-state-${state}`}>
    {stateLabel(state)}
  </span>
);

export default RegistrationStateLabel;
