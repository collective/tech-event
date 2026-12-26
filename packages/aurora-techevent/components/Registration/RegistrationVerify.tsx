import React, { useEffect, useState } from 'react';
import type { Registration } from '@plone-collective/techevent/types/registration';
import { REGISTRATION_ROUTES } from '../../constants/registration';
import { requestJSON } from '../../helpers/api';
import { resourceUrl } from '../../helpers/registration';
import { translate } from '../../helpers/i18n';
import RegistrationNotice from './RegistrationNotice';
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

  const failed = !token || state.status === 'failed';
  return (
    <div
      id="page-registration-verify"
      className="view-wrapper registration-page registration-verify techevent"
    >
      <div className="wrapper">
        <h1 className="registration-page-title">
          {translate('Confirm your email address')}
        </h1>
        {failed && (
          <RegistrationNotice
            kind="danger"
            role="alert"
            title={translate('This link is invalid or has expired.')}
          >
            <p>
              {translate(
                'Open the link in the email again, or register once more.',
              )}
            </p>
          </RegistrationNotice>
        )}
        {!failed && state.status !== 'verified' && (
          <RegistrationNotice
            kind="quiet"
            role="status"
            title={translate('Confirming your email address…')}
          />
        )}
        {!failed && state.status === 'verified' && (
          <>
            <RegistrationNotice
              kind="success"
              role="status"
              title={translate('Your email address is confirmed.')}
            />
            <RegistrationSummary registration={state.registration} />
          </>
        )}
      </div>
    </div>
  );
};

export default RegistrationVerify;
