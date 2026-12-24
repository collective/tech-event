import React from 'react';
import { Container, Heading } from '@plone/quanta';
import type { RegistrationState } from '@plone-collective/techevent/types/registration';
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
    <Container className="view-wrapper attendee-view" id="page-attendee">
      <Heading level={1}>{title}</Heading>
      <div className="registration-summary">
        <dl>
          <dt>{translate('Registration code')}</dt>
          <dd className="registration-code">{id}</dd>
          {ticket && (
            <>
              <dt>{translate('Ticket')}</dt>
              <dd className="registration-ticket">{ticket.title}</dd>
            </>
          )}
          {review_state && (
            <>
              <dt>{translate('Status')}</dt>
              <dd>
                <RegistrationStateLabel state={review_state} />
              </dd>
            </>
          )}
          {email && (
            <>
              <dt>{translate('Email')}</dt>
              <dd className="attendee-email">
                {email}{' '}
                <span className="attendee-email-status">
                  (
                  {translate(
                    email_verified
                      ? 'Email confirmed'
                      : 'Email not confirmed',
                  )}
                  )
                </span>
              </dd>
            </>
          )}
        </dl>
      </div>
    </Container>
  );
};

export default AttendeeView;
