import React, { useEffect, useRef } from 'react';
import { Dialog, Heading, Modal, ModalOverlay } from 'react-aria-components';
import config from '@plone/registry';
import { TechEventIcon } from '../Icons/TechEventIcon';
import { REGISTRATION_FORM } from '../../constants/registration';
import { translate } from '../../helpers/i18n';
import RegistrationDeadline from './RegistrationDeadline';
import RegistrationForm from './RegistrationForm';
import RegistrationSummary from './RegistrationSummary';
import type {
  RegistrationFormProps,
  RegistrationModalProps,
} from '@plone-collective/techevent/types/registration';

/**
 * The form registered as `TechEventRegistrationForm`, or the default one.
 *
 * @returns The component to show in the modal.
 */
export function registrationFormComponent(): React.ComponentType<RegistrationFormProps> {
  const registered = config.getComponent({ name: REGISTRATION_FORM })
    .component as React.ComponentType<RegistrationFormProps> | undefined;
  return registered ?? RegistrationForm;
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
 *
 * @param props - The status of the event, and the handlers of the form.
 * @returns The modal, closed unless `open` is set.
 */
export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  open,
  onClose,
  title,
  ...body
}) => {
  const heading =
    title ||
    translate(
      body.status.registration ? 'Your registration' : 'Event Registration',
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
              aria-label={translate('Close')}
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
