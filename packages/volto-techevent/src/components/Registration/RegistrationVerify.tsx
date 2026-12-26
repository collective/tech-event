import React, { useEffect } from 'react';
import { useIntl } from 'react-intl';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import Helmet from '@plone/volto/helpers/Helmet/Helmet';
import { verifyRegistration } from '@plone-collective/volto-techevent/actions/registration/registration';
import PageContainer from '@plone-collective/volto-techevent/components/primitives/PageContainer/PageContainer';
import type { RegistrationReducerState } from '@plone-collective/volto-techevent/reducers/registration/registration';
import {
  VERIFY_ROUTE,
  contextFromPath,
} from '@plone-collective/volto-techevent/helpers/registration';
import messages from './messages';
import RegistrationNotice from './RegistrationNotice';
import RegistrationSummary from './RegistrationSummary';

/** The target of the emailed link: verifies the registrant's email. */
const RegistrationVerify: React.FC = () => {
  const intl = useIntl();
  const dispatch = useDispatch();
  const location = useLocation();
  const token = new URLSearchParams(location.search).get('token') ?? '';
  const eventRoot = contextFromPath(location.pathname, VERIFY_ROUTE);
  const { loading, result, error } = useSelector(
    (state: { registration: RegistrationReducerState }) =>
      state.registration.verify,
  );

  useEffect(() => {
    if (token) {
      dispatch(verifyRegistration(eventRoot, token));
    }
  }, [dispatch, eventRoot, token]);

  const failed = !token || (!loading && Boolean(error));
  const verified = !failed && !loading && result;
  const title = intl.formatMessage(messages.verifyTitle);
  return (
    <PageContainer
      id="page-registration-verify"
      className="view-wrapper registration-page registration-verify techevent"
    >
      <Helmet title={title} />
      <div className="wrapper">
        <h1 className="documentFirstHeading registration-page-title">
          {title}
        </h1>
        {failed && (
          <RegistrationNotice
            kind="danger"
            role="alert"
            title={intl.formatMessage(messages.missingToken)}
          >
            <p>{intl.formatMessage(messages.verifyHelp)}</p>
          </RegistrationNotice>
        )}
        {!failed && !verified && (
          <RegistrationNotice
            kind="quiet"
            role="status"
            title={intl.formatMessage(messages.verifying)}
          />
        )}
        {verified && (
          <>
            <RegistrationNotice
              kind="success"
              role="status"
              title={intl.formatMessage(messages.verified)}
            />
            <RegistrationSummary registration={verified} />
          </>
        )}
      </div>
    </PageContainer>
  );
};

export default RegistrationVerify;
