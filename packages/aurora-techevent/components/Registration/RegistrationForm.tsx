import React, { useEffect, useRef, useState } from 'react';
import { TechEventIcon } from '../Icons/TechEventIcon';
import { invalidFields } from '@plone-collective/techevent/helpers/registration';
import type { RegistrationField } from '@plone-collective/techevent/helpers/registration';
import { translate } from '../../helpers/i18n';
import RegistrationNotice from './RegistrationNotice';
import type {
  RegistrationData,
  RegistrationFormProps,
} from '@plone-collective/techevent/types/registration';

const FIELDS = [
  {
    name: 'first_name',
    label: 'First name',
    type: 'text',
    autoComplete: 'given-name',
  },
  {
    name: 'last_name',
    label: 'Last name',
    type: 'text',
    autoComplete: 'family-name',
  },
  {
    name: 'email',
    label: 'Email',
    type: 'email',
    autoComplete: 'email',
  },
] as const;

const ERRORS = {
  first_name: 'Enter your first name',
  last_name: 'Enter your last name',
  email: 'Enter an email address, such as ada@example.org',
  ticket: 'Choose a ticket',
} as const;

/**
 * The registration form: names and email, pre-filled for a logged-in user,
 * and the choice of a ticket when there are several. The only ticket
 * available needs no choice. The default `TechEventRegistrationForm` of the
 * component registry.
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
  const summary = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<RegistrationData>({
    first_name: defaults?.first_name ?? '',
    last_name: defaults?.last_name ?? '',
    email: defaults?.email ?? '',
    ticket: tickets.length === 1 ? tickets[0].UID : '',
  });
  const [invalid, setInvalid] = useState<RegistrationField[]>([]);
  const choosing = tickets.length > 1;
  // What the form refused goes away as soon as it is corrected
  const now = invalidFields(data, choosing);
  const isInvalid = (name: RegistrationField) =>
    invalid.includes(name) && now.includes(name);

  // Each time the form is refused, the reason takes the focus
  useEffect(() => {
    if (invalid.length || error) summary.current?.focus();
  }, [invalid, error]);

  const change = (name: RegistrationField, value: string) =>
    setData((current) => ({ ...current, [name]: value }));

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setInvalid(now);
    if (now.length) return;
    onSubmit({
      first_name: data.first_name.trim(),
      last_name: data.last_name.trim(),
      email: data.email.trim(),
      ...(data.ticket ? { ticket: data.ticket } : {}),
    });
  };

  const errorId = (name: RegistrationField) =>
    isInvalid(name) ? `registration-${name}-error` : undefined;

  const fieldError = (name: RegistrationField) =>
    isInvalid(name) && (
      <p className="registration-field-error" id={errorId(name)}>
        <TechEventIcon name="warning" size={16} />
        <span>{translate(ERRORS[name])}</span>
      </p>
    );

  return (
    // The browser's own messages are not in the language of the page
    <form
      className="registration-form"
      noValidate
      aria-busy={submitting}
      onSubmit={handleSubmit}
    >
      {(invalid.length > 0 || error) && (
        <div className="registration-form-summary" ref={summary} tabIndex={-1}>
          <RegistrationNotice
            kind="danger"
            role="alert"
            title={translate('Not registered yet')}
          >
            <p>
              {invalid.length > 0
                ? translate('Check the fields marked below.')
                : error}
            </p>
          </RegistrationNotice>
        </div>
      )}
      {FIELDS.map(({ name, label, type, autoComplete }) => (
        <div className="registration-field" key={name}>
          <label htmlFor={`registration-${name}`}>{translate(label)}</label>
          <input
            id={`registration-${name}`}
            name={name}
            type={type}
            autoComplete={autoComplete}
            required
            value={data[name]}
            aria-invalid={isInvalid(name) || undefined}
            aria-describedby={errorId(name)}
            onChange={(event) => change(name, event.target.value)}
          />
          {fieldError(name)}
        </div>
      ))}
      {choosing && (
        <fieldset
          className="registration-tickets"
          role="radiogroup"
          aria-required
          aria-invalid={isInvalid('ticket') || undefined}
          aria-describedby={errorId('ticket')}
        >
          <legend>{translate('Ticket')}</legend>
          {tickets.map(({ UID, title, description }) => (
            <label
              className="registration-ticket-card"
              key={UID}
              htmlFor={`registration-ticket-${UID}`}
            >
              <input
                id={`registration-ticket-${UID}`}
                type="radio"
                name="ticket"
                value={UID}
                checked={data.ticket === UID}
                onChange={() => change('ticket', UID)}
              />
              <span>
                <span className="registration-ticket-title">{title}</span>
                {description && (
                  <span className="registration-ticket-description">
                    {description}
                  </span>
                )}
              </span>
            </label>
          ))}
          {fieldError('ticket')}
        </fieldset>
      )}
      <button
        type="submit"
        className="registration-button is-primary"
        aria-disabled={submitting || undefined}
      >
        {translate(submitting ? 'Registering…' : 'Register')}
      </button>
    </form>
  );
};

export default RegistrationForm;
