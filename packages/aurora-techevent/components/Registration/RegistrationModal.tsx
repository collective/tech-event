import React from 'react';
import { Button, Dialog, Heading, Modal } from '@plone/quanta';
import config from '@plone/registry';
import { REGISTRATION_FORM } from '../../constants/registration';
import type {
  RegistrationFormProps,
  RegistrationModalProps,
} from '@plone-collective/techevent/types/registration';
import RegistrationDeadline from './RegistrationDeadline';
import RegistrationForm from './RegistrationForm';
import RegistrationSummary from './RegistrationSummary';
import { translate } from '../../helpers/i18n';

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

/**
 * The modal of the registration block: the form, or the user's registration
 * once there is one. Its dialog has a title, and a button closes it.
 *
 * @param props - The status of the event, and the handlers of the form.
 * @returns The modal, closed unless `open` is set.
 */
export const RegistrationModal: React.FC<RegistrationModalProps> = ({
  open,
  onClose,
  title,
  status,
  isLoggedIn,
  submitting = false,
  error = null,
  onRegister,
  onCancel,
}) => {
  const Form = registrationFormComponent();
  const { registration } = status;
  const heading =
    title ||
    (registration
      ? translate('Your registration')
      : translate('Event Registration'));

  return (
    <Modal
      isOpen={open}
      onOpenChange={(isOpen: boolean) => {
        if (!isOpen) onClose();
      }}
      isDismissable
    >
      <Dialog className="registration-modal techevent">
        {({ close }) => (
          <>
            <Heading slot="title" level={2}>
              {heading}
            </Heading>
            <div className="registration-modal-body">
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
            <Button variant="neutral" onPress={close}>
              {translate('Close')}
            </Button>
          </>
        )}
      </Dialog>
    </Modal>
  );
};

export default RegistrationModal;
