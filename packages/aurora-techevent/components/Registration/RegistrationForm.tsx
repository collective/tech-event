import React, { useState } from 'react';
import {
  Button,
  Radio,
  RadioGroup,
  TextField,
} from '@plone/quanta';
import type {
  RegistrationData,
  RegistrationFormProps,
} from '@plone-collective/techevent/types/registration';
import { translate } from '../../helpers/i18n';

/** A valid address has a name, an `@`, and a domain with a dot. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type FieldName = 'first_name' | 'last_name' | 'email';

/**
 * The errors of the form, by field: the text the user reads, which is also
 * linked to the field for assistive technology.
 */
export type RegistrationErrors = Partial<
  Record<FieldName | 'ticket', string>
>;

/**
 * Checks the form before it is sent: the names and the email are required,
 * the email is an address, and a ticket is chosen when the event has several.
 *
 * @param data - The values of the text fields, as the user typed them.
 * @param ticket - The chosen ticket, or an empty string.
 * @param choosing - Whether the user has to choose one of several tickets.
 * @returns The errors, empty when the form may be sent.
 */
export function validateRegistration(
  data: Pick<RegistrationData, FieldName>,
  ticket: string,
  choosing: boolean,
): RegistrationErrors {
  const errors: RegistrationErrors = {};
  if (!data.first_name.trim()) {
    errors.first_name = translate('Enter your first name.');
  }
  if (!data.last_name.trim()) {
    errors.last_name = translate('Enter your last name.');
  }
  if (!EMAIL.test(data.email.trim())) {
    errors.email = translate('Enter a valid email address.');
  }
  if (choosing && !ticket) {
    errors.ticket = translate('Choose a ticket.');
  }
  return errors;
}

/**
 * The registration form: names and email, filled in for a logged-in user,
 * and the choice of a ticket when there are several. The only ticket
 * available needs no choice. Its fields are labelled, and each error text is
 * linked to its field.
 *
 * @param props - The defaults, the tickets, and the submit handler.
 * @returns The form.
 */
export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  defaults,
  tickets = [],
  submitting = false,
  error = null,
  onSubmit,
}) => {
  const [data, setData] = useState<Pick<RegistrationData, FieldName>>({
    first_name: defaults?.first_name ?? '',
    last_name: defaults?.last_name ?? '',
    email: defaults?.email ?? '',
  });
  const [ticket, setTicket] = useState(
    tickets.length === 1 ? tickets[0].UID : '',
  );
  const [errors, setErrors] = useState<RegistrationErrors>({});
  const choosing = tickets.length > 1;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validateRegistration(data, ticket, choosing);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    onSubmit({
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      email: data.email.trim(),
      ...(ticket ? { ticket } : {}),
    });
  };

  const fields: {
    name: FieldName;
    label: string;
    type: 'text' | 'email';
    autoComplete: string;
  }[] = [
    {
      name: 'first_name',
      label: translate('First name'),
      type: 'text',
      autoComplete: 'given-name',
    },
    {
      name: 'last_name',
      label: translate('Last name'),
      type: 'text',
      autoComplete: 'family-name',
    },
    {
      name: 'email',
      label: translate('Email'),
      type: 'email',
      autoComplete: 'email',
    },
  ];

  return (
    <form
      className="registration-form"
      noValidate
      aria-busy={submitting}
      onSubmit={handleSubmit}
    >
      {fields.map(({ name, label, type, autoComplete }) => (
        <TextField
          key={name}
          name={name}
          type={type}
          label={label}
          autoComplete={autoComplete}
          isRequired
          isDisabled={submitting}
          value={data[name]}
          isInvalid={Boolean(errors[name])}
          errorMessage={errors[name]}
          onChange={(value: string) =>
            setData((current) => ({ ...current, [name]: value }))
          }
        />
      ))}
      {choosing && (
        <RadioGroup
          name="ticket"
          label={translate('Ticket')}
          isRequired
          isDisabled={submitting}
          value={ticket}
          isInvalid={Boolean(errors.ticket)}
          errorMessage={errors.ticket}
          onChange={setTicket}
        >
          {tickets.map(({ UID, title, description }) => (
            <Radio
              key={UID}
              value={UID}
              description={description || undefined}
            >
              {title}
            </Radio>
          ))}
        </RadioGroup>
      )}
      {error && (
        <p role="alert" className="registration-error">
          {error}
        </p>
      )}
      <Button
        variant="primary"
        type="submit"
        isDisabled={submitting || (choosing && !ticket)}
      >
        {translate('Register')}
      </Button>
    </form>
  );
};

export default RegistrationForm;
