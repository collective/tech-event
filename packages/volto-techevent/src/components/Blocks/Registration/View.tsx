import React, { useEffect, useRef, useState } from 'react';
import cx from 'classnames';
import { useIntl } from 'react-intl';
import { useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import UniversalLink from '@plone/volto/components/manage/UniversalLink/UniversalLink';
import config from '@plone/volto/registry';
import { REGISTRATION_MODAL } from '@plone-collective/volto-techevent/constants/Registration';
import { useEventSettings } from '@plone-collective/volto-techevent/hooks/useEventSettings';
import { useRegistration } from '@plone-collective/volto-techevent/hooks/useRegistration';
import EmptyBlock from '@plone-collective/volto-techevent/components/primitives/EmptyBlock/EmptyBlock';
import messages from '@plone-collective/volto-techevent/components/Registration/messages';
import RegistrationDeadline from '@plone-collective/volto-techevent/components/Registration/RegistrationDeadline';
import RegistrationModal from '@plone-collective/volto-techevent/components/Registration/RegistrationModal';
import RegistrationNotice from '@plone-collective/volto-techevent/components/Registration/RegistrationNotice';
import RegistrationStateLabel from '@plone-collective/volto-techevent/components/Registration/RegistrationStateLabel';
import { registrationBlockState } from '@plone-collective/techevent/helpers/registrationBlock';
import type { BlockViewProps } from '@plone/types';
import type { RegistrationModalProps } from '@plone-collective/techevent/types/registration';

interface RegistrationBlockData {
  title?: string;
  buttonLabel?: string;
}

/**
 * The modal registered as `TechEventRegistrationModal`, or the default one.
 */
export function registrationModalComponent(): React.ComponentType<RegistrationModalProps> {
  return (
    (config.getComponent({ name: REGISTRATION_MODAL }).component as
      | React.ComponentType<RegistrationModalProps>
      | undefined) ?? RegistrationModal
  );
}

/** The states that only tell the visitor why there is nothing to do. */
const REASONS = {
  expired: messages.deadlinePassed,
  closed: messages.notOpen,
  noTickets: messages.noTickets,
} as const;

/**
 * The registration block: a button that opens the registration form, or
 * the registrant's registration, in a modal. When there is nothing to do,
 * it says why instead.
 */
const View: React.FC<BlockViewProps & { isEditMode?: boolean }> = ({
  data,
  className,
  style,
  isEditMode,
}) => {
  const intl = useIntl();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const retrying = useRef(false);
  const { title, buttonLabel } = data as RegistrationBlockData;
  const eventRoot = useEventSettings()?.eventRoot ?? '';
  const isLoggedIn = useSelector(
    (state: { userSession?: { token?: string | null } }) =>
      Boolean(state.userSession?.token),
  );
  const { submitting, submitError, register, cancel, reload, ...request } =
    useRegistration(eventRoot, isLoggedIn);
  const { status } = request;
  const state = registrationBlockState({
    ...request,
    loading: !request.settled,
    isLoggedIn,
  });
  const Modal = registrationModalComponent();

  // The button that had the focus goes away while the block loads again
  useEffect(() => {
    if (!retrying.current || state === 'loading') return;
    retrying.current = false;
    const control = panel.current?.querySelector<HTMLElement>('button, a');
    (control ?? panel.current)?.focus();
  }, [state]);

  const body = () => {
    switch (state) {
      case 'none':
        return null;
      case 'loading':
        return (
          <p className="registration-line" role="status">
            {intl.formatMessage(messages.loading)}
          </p>
        );
      case 'error':
        return (
          <>
            <RegistrationNotice
              kind="danger"
              role="alert"
              title={intl.formatMessage(messages.loadFailed)}
            >
              <p>{intl.formatMessage(messages.loadFailedHelp)}</p>
            </RegistrationNotice>
            <button
              type="button"
              className="registration-button"
              onClick={() => {
                retrying.current = true;
                reload();
              }}
            >
              {intl.formatMessage(messages.tryAgain)}
            </button>
          </>
        );
      case 'expired':
      case 'closed':
      case 'noTickets':
        return (
          <RegistrationNotice kind="quiet">
            <p>{intl.formatMessage(REASONS[state])}</p>
          </RegistrationNotice>
        );
      case 'login':
        return (
          <>
            <p className="registration-line">
              {intl.formatMessage(messages.logInToRegister)}
            </p>
            <UniversalLink
              className="registration-button is-primary"
              href={`/login?return_url=${encodeURIComponent(pathname)}`}
            >
              {intl.formatMessage(messages.logIn)}
            </UniversalLink>
          </>
        );
      default:
        return (
          status && (
            <>
              {status.registration ? (
                <p className="registration-line">
                  {status.registration.code ? (
                    <>
                      <span className="registration-code">
                        {status.registration.code}
                      </span>
                      <RegistrationStateLabel
                        state={status.registration.state}
                      />
                    </>
                  ) : (
                    intl.formatMessage(messages.anonymousSent)
                  )}
                </p>
              ) : (
                <RegistrationDeadline closesAt={status.closes_at} />
              )}
              <button
                type="button"
                className="registration-button is-primary"
                onClick={() => !isEditMode && setOpen(true)}
              >
                {status.registration
                  ? intl.formatMessage(messages.yourRegistration)
                  : buttonLabel || intl.formatMessage(messages.register)}
              </button>
              <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={title}
                status={status}
                isLoggedIn={isLoggedIn}
                submitting={submitting}
                error={submitError}
                onRegister={register}
                onCancel={cancel}
              />
            </>
          )
        );
    }
  };

  // No Attendees container: nothing for visitors, a hint for editors
  if (state === 'none' && isEditMode) {
    return (
      <EmptyBlock
        title={title || intl.formatMessage(messages.registrationBlockTitle)}
        icon="calendar"
      >
        {intl.formatMessage(messages.noRegistration)}
      </EmptyBlock>
    );
  }
  const content = body();
  if (!content) return null;
  return (
    <div
      className={cx('block registration techevent', className)}
      style={style}
    >
      <div className="registration-panel" ref={panel} tabIndex={-1}>
        {title && <h2 className="registration-title">{title}</h2>}
        {content}
      </div>
    </div>
  );
};

export default View;
