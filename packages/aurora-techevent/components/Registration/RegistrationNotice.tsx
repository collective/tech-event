import React from 'react';
import { TechEventIcon } from '../Icons/TechEventIcon';

const ICONS = {
  quiet: 'clock',
  info: 'clock',
  success: 'check',
  warning: 'warning',
  danger: 'warning',
} as const;

interface RegistrationNoticeProps {
  kind: keyof typeof ICONS;
  title?: string;
  className?: string;
  /** `status` or `alert`, for a notice that appears after an action. */
  role?: 'status' | 'alert';
  children?: React.ReactNode;
}

/**
 * A box that tells something about a registration: an icon and a text on a
 * tint of the color of its kind.
 *
 * @param props - The kind, the texts, and the role of a notice that appears.
 * @returns The notice.
 */
export const RegistrationNotice: React.FC<RegistrationNoticeProps> = ({
  kind,
  title,
  className,
  role,
  children,
}) => (
  <div
    className={`registration-notice is-${kind} ${className ?? ''}`.trim()}
    role={role}
  >
    <TechEventIcon name={ICONS[kind]} size={20} />
    <div>
      {title && <p className="registration-notice-title">{title}</p>}
      {children}
    </div>
  </div>
);

export default RegistrationNotice;
