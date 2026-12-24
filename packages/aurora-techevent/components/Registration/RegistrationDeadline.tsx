import React from 'react';
import { formatClosesAt } from '../../helpers/registration';
import { translate } from '../../helpers/i18n';

interface RegistrationDeadlineProps {
  closesAt: string | null;
}

/**
 * "Registration closes on <date>.", when the event has a deadline.
 *
 * @param props - The end of registration, as the REST API gives it.
 * @returns The line, or nothing without a deadline.
 */
export const RegistrationDeadline: React.FC<RegistrationDeadlineProps> = ({
  closesAt,
}) => {
  if (!closesAt) return null;
  const date = formatClosesAt(closesAt);
  if (!date) return null;
  return (
    <p className="registration-deadline">
      {translate('Registration closes on {date}.').replace('{date}', date)}
    </p>
  );
};

export default RegistrationDeadline;
