import React from 'react';
import type { RegistrationState } from '@plone-collective/techevent/types/registration';
import { TechEventIcon } from '../Icons/TechEventIcon';
import { useViewContent } from '../Views/content';
import RegistrationStateLabel from '../Registration/RegistrationStateLabel';
import { translate } from '../../helpers/i18n';

/** The fields of an Attendee that its page shows. */
export interface AttendeeContent {
  id: string;
  title: string;
  email?: string;
  email_verified?: boolean;
  review_state?: RegistrationState;
  ticket?: { token: string; title: string } | null;
}

/**
 * A registration, for its registrant and the organizers: the name, the
 * registration code, the ticket, the email address and the state. The same
 * fields as the Volto add-on's view.
 *
 * @returns The page of the registration, or nothing outside of its content.
 */
export const AttendeeView: React.FC = () => {
  const content = useViewContent<AttendeeContent>();
  if (!content) return null;
  const { id, title, email, email_verified, review_state, ticket } = content;
  return (
    <div
      id="page-attendee"
      className="view-wrapper registration-page attendee-view techevent"
    >
      <div className="wrapper">
        <h1 className="registration-page-title">{title}</h1>
        <div className="registration-summary">
          <dl className="registration-facts">
            <div className="registration-code-box">
              <dt>{translate('Registration code')}</dt>
              <dd className="registration-code">{id}</dd>
            </div>
            {ticket && (
              <div>
                <dt>{translate('Ticket')}</dt>
                <dd className="registration-ticket">{ticket.title}</dd>
              </div>
            )}
            {review_state && (
              <div>
                <dt>{translate('Status')}</dt>
                <dd>
                  <RegistrationStateLabel state={review_state} />
                </dd>
              </div>
            )}
            {email && (
              <div>
                <dt>{translate('Email')}</dt>
                <dd className="attendee-email">
                  <span>{email}</span>{' '}
                  <span
                    className={`attendee-email-status${
                      email_verified ? ' is-confirmed' : ''
                    }`}
                  >
                    <TechEventIcon
                      name={email_verified ? 'check' : 'clock'}
                      size={16}
                    />
                    {translate(
                      email_verified
                        ? 'Email confirmed'
                        : 'Email not confirmed',
                    )}
                  </span>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
};

export default AttendeeView;
