import React, { useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import config from '@plone/volto/registry';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import { REGISTRATION_FORM } from '@plone-collective/volto-techevent/constants/Registration';
import messages from './messages';
import RegistrationDeadline from './RegistrationDeadline';
import RegistrationForm from './RegistrationForm';
import RegistrationSummary from './RegistrationSummary';
import type {
  RegistrationFormProps,
  RegistrationModalProps,
} from '@plone-collective/techevent/types/registration';

/**
 * The registration form registered as `TechEventRegistrationForm`, or the
 * default one.
 */
export function registrationFormComponent(): React.ComponentType<RegistrationFormProps> {
  return (
    (config.getComponent({ name: REGISTRATION_FORM }).component as
      | React.ComponentType<RegistrationFormProps>
      | undefined) ?? RegistrationForm
  );
}

/** The form, or the user's registration once there is one. */
const ModalBody: React.FC<
  Omit<RegistrationModalProps, 'open' | 'onClose' | 'title'>
> = ({
  status,
  isLoggedIn,
  submitting = false,
  error = null,
  onRegister,
  onCancel,
}) => {
  const Form = registrationFormComponent();
  const { registration } = status;
  const body = useRef<HTMLDivElement>(null);
  const hadRegistration = useRef(Boolean(registration));

  // The button that had the focus goes away with the form
  useEffect(() => {
    if (registration && !hadRegistration.current) body.current?.focus();
    hadRegistration.current = Boolean(registration);
  }, [registration]);

  return (
    <div className="registration-modal-body" ref={body} tabIndex={-1}>
      {registration ? (
        <RegistrationSummary
          registration={registration}
          canCancel={isLoggedIn}
          submitting={submitting}
          error={error}
          onCancel={onCancel}
        />
      ) : (
        <>
          <RegistrationDeadline closesAt={status.closes_at} />
          <Form
            defaults={status.defaults}
            tickets={status.tickets}
            submitting={submitting}
            error={error}
            onSubmit={onRegister}
          />
        </>
      )}
    </div>
  );
};

/**
 * The modal of the registration block: the form, or the user's registration
 * once there is one. The default `TechEventRegistrationModal` of the
 * component registry.
 */
const RegistrationModal: React.FC<RegistrationModalProps> = ({
  open,
  onClose,
  title,
  ...body
}) => {
  const intl = useIntl();
  const heading =
    title ||
    intl.formatMessage(
      body.status.registration
        ? messages.yourRegistration
        : messages.registrationBlockTitle,
    );

  return (
    <ModalOverlay
      className="registration-overlay"
      isOpen={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      isDismissable
    >
      <Modal className="registration-modal techevent">
        <Dialog className="registration-dialog">
          <div className="registration-modal-head">
            <Heading
              slot="title"
              level={2}
              className="registration-modal-title"
            >
              {heading}
            </Heading>
            <button
              type="button"
              className="registration-close"
              aria-label={intl.formatMessage(messages.close)}
              onClick={onClose}
            >
              <TechEventIcon name="cross" />
            </button>
          </div>
          <ModalBody {...body} />
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
};

export default RegistrationModal;
