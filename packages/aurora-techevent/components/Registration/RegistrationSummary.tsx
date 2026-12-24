import React, { useState } from 'react';
import { Button } from '@plone/quanta';
import type { Registration } from '@plone-collective/techevent/types/registration';
import { RegistrationStateLabel } from './RegistrationStateLabel';
import { translate } from '../../helpers/i18n';

/** The states a registration can still be cancelled from. */
const CANCELLABLE = ['pending', 'registered'];

interface RegistrationSummaryProps {
  registration: Registration;
  canCancel?: boolean;
  submitting?: boolean;
  error?: string | null;
  onCancel?: () => void;
}

/**
 * A registration: its code, its ticket and its state, and a way to cancel it
 * once the user confirms. Cancelling asks first, as the Volto add-on does.
 *
 * @param props - The registration, and what the user may do with it.
 * @returns The summary.
 */
export const RegistrationSummary: React.FC<RegistrationSummaryProps> = ({
  registration,
  canCancel = false,
  submitting = false,
  error = null,
  onCancel,
}) => {
  const [confirming, setConfirming] = useState(false);
  const { code, state, email_verified, ticket } = registration;
  const cancellable =
    canCancel && Boolean(onCancel) && CANCELLABLE.includes(state);

  return (
    <div className="registration-summary">
      <dl>
        <dt>{translate('Your registration code')}</dt>
        <dd className="registration-code">{code}</dd>
        {ticket && (
          <>
            <dt>{translate('Ticket')}</dt>
            <dd className="registration-ticket">{ticket.title}</dd>
          </>
        )}
        <dt>{translate('Status')}</dt>
        <dd>
          <RegistrationStateLabel state={state} />
        </dd>
      </dl>
      {state === 'pending' && (
        <p className="registration-next-step">
          {translate(
            email_verified
              ? 'The organizers will confirm your registration.'
              : 'Check your email: follow the link we sent to confirm your registration.',
          )}
        </p>
      )}
      {error && (
        <p role="alert" className="registration-error">
          {error}
        </p>
      )}
      {cancellable && !confirming && (
        <Button
          variant="neutral"
          isDisabled={submitting}
          onPress={() => setConfirming(true)}
        >
          {translate('Cancel my registration')}
        </Button>
      )}
      {cancellable && confirming && (
        <div className="registration-cancel-confirm">
          <p>{translate('Cancel your registration for this event?')}</p>
          <Button
            variant="destructive"
            isDisabled={submitting}
            onPress={() => {
              setConfirming(false);
              onCancel?.();
            }}
          >
            {translate('Yes, cancel it')}
          </Button>{' '}
          <Button variant="neutral" onPress={() => setConfirming(false)}>
            {translate('Keep my registration')}
          </Button>
        </div>
      )}
    </div>
  );
};

export default RegistrationSummary;
