import React from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import messages from '@plone-collective/volto-techevent/components/Registration/messages';
import RegistrationStateLabel from '@plone-collective/volto-techevent/components/Registration/RegistrationStateLabel';
import type { RegistrationState } from '@plone-collective/techevent/types/registration';

interface AttendeeContent {
  id: string;
  title: string;
  email?: string;
  email_verified?: boolean;
  review_state?: RegistrationState;
  ticket?: { token: string; title: string } | null;
}

interface AttendeeViewProps {
  content: AttendeeContent;
}

/**
 * A registration, for its registrant and the organizers: the name, the
 * registration code, the ticket, the email address and the state.
 */
const AttendeeView: React.FC<AttendeeViewProps> = ({ content }) => {
  const intl = useIntl();
  const { id, title, email, email_verified, review_state, ticket } = content;
  return (
    <PageContainer
      id="page-attendee"
      className="view-wrapper registration-page attendee-view techevent"
    >
      <div className="wrapper">
        <h1 className="documentFirstHeading registration-page-title">
          {title}
        </h1>
        <div className="registration-summary">
          <dl className="registration-facts">
            <div className="registration-code-box">
              <dt>{intl.formatMessage(messages.registrationCode)}</dt>
              <dd className="registration-code">{id}</dd>
            </div>
            {ticket && (
              <div>
                <dt>{intl.formatMessage(messages.ticket)}</dt>
                <dd className="registration-ticket">{ticket.title}</dd>
              </div>
            )}
            {review_state && (
              <div>
                <dt>{intl.formatMessage(messages.status)}</dt>
                <dd>
                  <RegistrationStateLabel state={review_state} />
                </dd>
              </div>
            )}
            {email && (
              <div>
                <dt>{intl.formatMessage(messages.email)}</dt>
                <dd className="attendee-email">
                  <span>{email}</span>{' '}
                  <span
                    className={cx('attendee-email-status', {
                      'is-confirmed': email_verified,
                    })}
                  >
                    <TechEventIcon
                      name={email_verified ? 'check' : 'clock'}
                      size={16}
                    />
                    {intl.formatMessage(
                      email_verified
                        ? messages.emailConfirmed
                        : messages.emailNotConfirmed,
                    )}
                  </span>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </PageContainer>
  );
};

export default AttendeeView;
