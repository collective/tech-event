import React, { useEffect, useState } from 'react';
import { Container, Heading } from '@plone/quanta';
import type { Registration } from '@plone-collective/techevent/types/registration';
import { REGISTRATION_ROUTES } from '../../constants/registration';
import { requestJSON } from '../../helpers/api';
import { resourceUrl } from '../../helpers/registration';
import { translate } from '../../helpers/i18n';
import RegistrationSummary from './RegistrationSummary';

/** Where the verification stands. */
type VerifyState =
  | { status: 'verifying' }
  | { status: 'verified'; registration: Registration }
  | { status: 'failed' };

interface RegistrationVerifyProps {
  /** The token of the emailed link. Without it, the page says the link is invalid. */
  token: string;
  /** The app path of the event root, such as `/event`, or `/` at the site root. */
  eventRoot: string;
}

/**
 * The page of the emailed link: confirms the email address of the
 * registration with its token, through the verify resource route, and shows
 * the registration once it is confirmed.
 *
 * @param props - The token of the link, and the event it belongs to.
 * @returns The page content.
 */
export const RegistrationVerify: React.FC<RegistrationVerifyProps> = ({
  token,
  eventRoot,
}) => {
  const [state, setState] = useState<VerifyState>({ status: 'verifying' });

  useEffect(() => {
    if (!token) return undefined;
    const controller = new AbortController();
    setState({ status: 'verifying' });
    requestJSON<Registration>(
      'POST',
      resourceUrl(REGISTRATION_ROUTES.verify, eventRoot),
      { token },
      controller.signal,
    )
      .then((registration) => setState({ status: 'verified', registration }))
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: 'failed' });
      });
    return () => controller.abort();
  }, [token, eventRoot]);

  const title = translate('Registration');
  return (
    <Container
      className="registration-verify techevent"
      id="page-registration-verify"
    >
      <Heading level={1}>{title}</Heading>
      {!token && (
        <p role="alert" className="registration-error">
          {translate('This link is invalid or has expired.')}
        </p>
      )}
      {token && state.status === 'verifying' && (
        <p role="status">{translate('Confirming your email address…')}</p>
      )}
      {token && state.status === 'failed' && (
        <p role="alert" className="registration-error">
          {translate('This link is invalid or has expired.')}
        </p>
      )}
      {token && state.status === 'verified' && (
        <>
          <p role="status" className="registration-success">
            {translate('Your email address is confirmed.')}
          </p>
          <RegistrationSummary registration={state.registration} />
        </>
      )}
    </Container>
  );
};

export default RegistrationVerify;
