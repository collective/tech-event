import React from 'react';
import cx from 'classnames';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';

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
 */
const RegistrationNotice: React.FC<RegistrationNoticeProps> = ({
  kind,
  title,
  className,
  role,
  children,
}) => (
  <div
    className={cx('registration-notice', `is-${kind}`, className)}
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
