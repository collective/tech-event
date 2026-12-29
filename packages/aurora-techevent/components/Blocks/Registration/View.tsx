import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useRouteLoaderData } from 'react-router';
import type { BlockViewProps, RootLoaderData } from '@plone/types';
import { Link } from '@plone/quanta';
import config from '@plone/registry';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import { registrationBlockState } from '@plone-collective/techevent/helpers/registrationBlock';
import type { RegistrationModalProps } from '@plone-collective/techevent/types/registration';
import { REGISTRATION_MODAL } from '../../../constants/registration';
import { useEventRoot, useIsEventRootKnown } from '../../../hooks/useEventRoot';
import { useRegistration } from '../../../hooks/useRegistration';
import { toAppPath } from '../../../helpers/api';
import { translate } from '../../../helpers/i18n';
import RegistrationDeadline from '../../Registration/RegistrationDeadline';
import RegistrationModal from '../../Registration/RegistrationModal';
import RegistrationNotice from '../../Registration/RegistrationNotice';
import RegistrationStateLabel from '../../Registration/RegistrationStateLabel';
import { EmptyBlock } from '../EmptyBlock';

interface RegistrationBlockData {
  title?: string;
  buttonLabel?: string;
}

/**
 * The modal registered as `TechEventRegistrationModal`, or the default one.
 *
 * @returns The component to open for the registration.
 */
export function registrationModalComponent(): React.ComponentType<RegistrationModalProps> {
  const registered = config.getComponent({ name: REGISTRATION_MODAL })
    .component as React.ComponentType<RegistrationModalProps> | undefined;
  return registered ?? RegistrationModal;
}

/** The states that only tell the visitor why there is nothing to do. */
const REASONS = {
  expired: 'The registration deadline has passed.',
  closed: 'Registration is not open.',
  noTickets: 'No tickets are available.',
} as const;

/**
 * The registration block: a button that opens the registration form, or the
 * registrant's registration, in a modal. When there is nothing to do, it
 * says why instead.
 *
 * @param props - The block view props, as the Aurora app passes them.
 * @returns The block, or nothing when the event has no registration.
 */
export const RegistrationBlockView: React.FC<BlockViewProps> = (props) => {
  const { className, isEditMode } = props;
  const data = (props.data ?? {}) as RegistrationBlockData;
  const { title, buttonLabel } = data;
  // The page being shown is the root route's content: the block sits on it
  const root = useRouteLoaderData<RootLoaderData>('root');
  const page = (root?.content ?? props.properties) as
    (WithComponents & { '@id'?: string }) | undefined;
  const eventRoot = toAppPath(useEventRoot(page));
  const isRootKnown = useIsEventRootKnown(page);
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const retrying = useRef(false);
  const isLoggedIn = Boolean(root?.isAuthenticated);
  const { submitting, submitError, register, cancel, reload, ...request } =
    useRegistration(eventRoot, isLoggedIn, isRootKnown);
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
            {translate('Loading registration…')}
          </p>
        );
      case 'error':
        return (
          <>
            <RegistrationNotice
              kind="danger"
              role="alert"
              title={translate("The registration didn't load")}
            >
              <p>{translate('Try again in a few minutes.')}</p>
            </RegistrationNotice>
            <button
              type="button"
              className="registration-button"
              onClick={() => {
                retrying.current = true;
                reload();
              }}
            >
              {translate('Try again')}
            </button>
          </>
        );
      case 'expired':
      case 'closed':
      case 'noTickets':
        return (
          <RegistrationNotice kind="quiet">
            <p>{translate(REASONS[state])}</p>
          </RegistrationNotice>
        );
      case 'login':
        return (
          <>
            <p className="registration-line">
              {translate('Log in to register for this event.')}
            </p>
            <Link
              className="registration-button is-primary"
              href={`/login?return_url=${encodeURIComponent(pathname)}`}
            >
              {translate('Log in')}
            </Link>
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
                    translate(
                      'If you just registered this address, check your email: it has the link to confirm your registration and your code. If the address already had a registration, its owner has received an email about it.',
                    )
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
                  ? translate('Your registration')
                  : buttonLabel || translate('Register')}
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
        title={title || translate('Event Registration')}
        icon="calendar"
      >
        {translate(
          "This event has no Attendees container, so visitors don't see this block.",
        )}
      </EmptyBlock>
    );
  }
  const content = body();
  if (!content) return null;
  return (
    <div className={`block registration techevent ${className ?? ''}`.trim()}>
      <div className="registration-panel" ref={panel} tabIndex={-1}>
        {title && <h2 className="registration-title">{title}</h2>}
        {content}
      </div>
    </div>
  );
};

export default RegistrationBlockView;
