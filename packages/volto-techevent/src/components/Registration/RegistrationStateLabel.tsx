import React from 'react';
import { useIntl } from 'react-intl';
import type { IntlShape } from 'react-intl';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import { stateIcon } from '@plone-collective/techevent/helpers/registration';
import messages from './messages';
import type { RegistrationState } from '@plone-collective/techevent/types/registration';

const LABELS = {
  pending: messages.statePending,
  registered: messages.stateRegistered,
  attended: messages.stateAttended,
  cancelled: messages.stateCancelled,
} as const;

/** The translated name of a state, or the state itself when it has none. */
export function stateName(
  intl: Pick<IntlShape, 'formatMessage'>,
  state: RegistrationState,
): string {
  return LABELS[state] ? intl.formatMessage(LABELS[state]) : state;
}

interface RegistrationStateLabelProps {
  state: RegistrationState;
}

/** The state of a registration: an icon and its name, in its color. */
const RegistrationStateLabel: React.FC<RegistrationStateLabelProps> = ({
  state,
}) => {
  const intl = useIntl();
  const icon = stateIcon(state);
  return (
    <span className={`registration-state registration-state-${state}`}>
      {icon && <TechEventIcon name={icon} size={16} />}
      {stateName(intl, state)}
    </span>
  );
};

export default RegistrationStateLabel;
