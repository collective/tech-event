import React from 'react';
import { trackStyle } from '@plone-collective/techevent/helpers/colors';
import type { TermLike } from './fields';

interface SessionPillProps {
  term: TermLike;
  className: string;
  /** The color of the term. Without one, the pill is grey. */
  color?: string;
}

const SessionPill: React.FC<SessionPillProps> = ({
  term,
  className,
  color,
}) => {
  const { token, title } = term;
  return (
    term && (
      <div
        className={className}
        style={trackStyle(color) as React.CSSProperties}
      >
        <div className={`audience ${token}`}>{title}</div>
      </div>
    )
  );
};

export default SessionPill;
