import React, { useState } from 'react';
import { useRouteLoaderData } from 'react-router';
import type { BlockViewProps, RootLoaderData } from '@plone/types';
import { Button, Container, Heading } from '@plone/quanta';
import config from '@plone/registry';
import type { WithComponents } from '@plone-collective/techevent/helpers/eventSettings';
import type { RegistrationModalProps } from '@plone-collective/techevent/types/registration';
import { REGISTRATION_MODAL } from '../../../constants/registration';
import { useEventRoot } from '../../../hooks/useEventRoot';
import { useRegistration } from '../../../hooks/useRegistration';
import { toAppPath } from '../../../helpers/api';
import { translate } from '../../../helpers/i18n';
import RegistrationModal from '../../Registration/RegistrationModal';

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

/**
 * The registration block: a button that opens the registration form, or the
 * registrant's registration, in a modal. When there is nothing to do, it
 * says why instead. The Aurora app has no login page, so a visitor who has to
 * log in is told so, without a link.
 *
 * @param props - The block view props, as the Aurora app passes them.
 * @returns The block, or nothing when the event has no registration.
 */
export const RegistrationBlockView: React.FC<BlockViewProps> = (props) => {
  const data = (props.data ?? {}) as RegistrationBlockData;
  const { title, buttonLabel } = data;
  // The page being shown is the root route's content: the block sits on it
  const root = useRouteLoaderData<RootLoaderData>('root');
  const page = (root?.content ?? props.properties) as
    | (WithComponents & { '@id'?: string })
    | undefined;
  const eventRoot = toAppPath(useEventRoot(page));
  const [open, setOpen] = useState(false);
  const isLoggedIn = Boolean(root?.isAuthenticated);
  const {
    status,
    loading,
    error,
    submitting,
    submitError,
    register,
    cancel,
  } = useRegistration(eventRoot, isLoggedIn);
  const Modal = registrationModalComponent();

  const message = (text: string) => <p className="registration-message">{text}</p>;

  const body = () => {
    if (loading && !status) {
      return message(translate('Loading registration…'));
    }
    if (error) {
      return (
        <p role="alert" className="registration-error">
          {error}
        </p>
      );
    }
    // No Attendees container: nothing to show
    if (!status) return null;
    if (!status.registration && !status.open) {
      return message(
        translate(
          status.expired
            ? 'The registration deadline has passed.'
            : 'Registration is not open.',
        ),
      );
    }
    if (
      !status.registration &&
      status.requires_ticket &&
      !status.tickets.length
    ) {
      return message(translate('No tickets are available.'));
    }
    if (
      !status.registration &&
      !isLoggedIn &&
      !status.allow_anonymous_registration
    ) {
      return message(translate('Log in to register for this event.'));
    }
    const label = status.registration
      ? translate('Your registration')
      : buttonLabel || translate('Register');
    return (
      <>
        <Button variant="primary" onPress={() => setOpen(true)}>
          {label}
        </Button>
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
    );
  };

  const content = body();
  if (!content && !title) return null;
  return (
    <Container className={`block registration ${props.className ?? ''}`.trim()}>
      {title && <Heading level={2}>{title}</Heading>}
      {content}
    </Container>
  );
};

export default RegistrationBlockView;
