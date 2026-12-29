import React, { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { isCancellable } from '@plone-collective/techevent/helpers/registration';
import messages from './messages';
import RegistrationNotice from './RegistrationNotice';
import RegistrationStateLabel from './RegistrationStateLabel';
import type { Registration } from '@plone-collective/techevent/types/registration';

interface RegistrationSummaryProps {
  registration: Registration;
  canCancel?: boolean;
  submitting?: boolean;
  error?: string | null;
  onCancel?: () => void;
}

/** A registration: its code, its state, and a way to cancel it. */
const RegistrationSummary: React.FC<RegistrationSummaryProps> = ({
  registration,
  canCancel = false,
  submitting = false,
  error = null,
  onCancel,
}) => {
  const intl = useIntl();
  const { code, state, email_verified, ticket } = registration;
  const [confirming, setConfirming] = useState(false);
  const [cancelled, setCancelled] = useState(false);
  // An error of before the question was asked isn't an answer to it
  const [tried, setTried] = useState(false);
  const cancelLink = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLDivElement>(null);
  const wasConfirming = useRef(false);
  const cancellable = canCancel && onCancel && isCancellable(state);

  // The question stays until the registration is cancelled, so an error shows
  // beside the button that has to be pressed again
  useEffect(() => {
    if (confirming && state === 'cancelled') {
      setConfirming(false);
      setCancelled(true);
    }
  }, [confirming, state]);

  // The control that had the focus goes away at each step
  useEffect(() => {
    if (confirming) {
      keepButton.current?.focus();
    } else if (wasConfirming.current) {
      (cancelLink.current ?? result.current)?.focus();
    }
    wasConfirming.current = confirming;
  }, [confirming]);

  return (
    <div className="registration-summary">
      {cancelled && (
        <div className="registration-cancelled" ref={result} tabIndex={-1}>
          <RegistrationNotice
            kind="success"
            role="status"
            title={intl.formatMessage(messages.cancelled)}
          />
        </div>
      )}
      {/* An anonymous registration has no code: the answer does not tell
          whether the address was already registered, so it says what happens
          in both cases instead */}
      {code ? (
        <>
          <dl className="registration-facts">
            <div className="registration-code-box">
              <dt>{intl.formatMessage(messages.yourCode)}</dt>
              <dd className="registration-code">{code}</dd>
            </div>
            {ticket && (
              <div>
                <dt>{intl.formatMessage(messages.ticket)}</dt>
                <dd className="registration-ticket">{ticket.title}</dd>
              </div>
            )}
            <div>
              <dt>{intl.formatMessage(messages.status)}</dt>
              <dd>
                <RegistrationStateLabel state={state} />
              </dd>
            </div>
          </dl>
          {state === 'pending' && (
            <RegistrationNotice kind="info" className="registration-next-step">
              <p>
                {intl.formatMessage(
                  email_verified
                    ? messages.awaitingConfirmation
                    : messages.checkEmail,
                )}
              </p>
            </RegistrationNotice>
          )}
        </>
      ) : (
        <>
          {ticket && (
            <dl className="registration-facts">
              <div>
                <dt>{intl.formatMessage(messages.ticket)}</dt>
                <dd className="registration-ticket">{ticket.title}</dd>
              </div>
            </dl>
          )}
          <RegistrationNotice kind="info" className="registration-next-step">
            <p>{intl.formatMessage(messages.anonymousSent)}</p>
          </RegistrationNotice>
        </>
      )}
      {cancellable && !confirming && (
        <button
          type="button"
          ref={cancelLink}
          className="registration-button is-quiet"
          onClick={() => {
            setTried(false);
            setConfirming(true);
          }}
        >
          {intl.formatMessage(messages.cancelRegistration)}
        </button>
      )}
      {cancellable && confirming && (
        <RegistrationNotice
          kind="warning"
          className="registration-cancel-confirm"
          title={intl.formatMessage(messages.cancelQuestion)}
        >
          <p>{intl.formatMessage(messages.cancelConsequence)}</p>
          {tried && error && !submitting && (
            <p role="alert">
              <strong>{intl.formatMessage(messages.cancelFailed)}</strong>{' '}
              {error}
            </p>
          )}
          <div className="registration-actions">
            <button
              type="button"
              ref={keepButton}
              className="registration-button"
              aria-disabled={submitting || undefined}
              onClick={() => !submitting && setConfirming(false)}
            >
              {intl.formatMessage(messages.keepRegistration)}
            </button>
            <button
              type="button"
              className="registration-button is-danger"
              aria-disabled={submitting || undefined}
              onClick={() => {
                if (submitting) return;
                setTried(true);
                onCancel();
              }}
            >
              {intl.formatMessage(
                submitting ? messages.cancelling : messages.confirmCancel,
              )}
            </button>
          </div>
        </RegistrationNotice>
      )}
    </div>
  );
};

export default RegistrationSummary;
