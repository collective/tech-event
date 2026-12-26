import React from 'react';
import { trackStyle } from '@plone-collective/techevent/helpers/colors';
import type { TermLike } from './fields';

interface SessionPillProps {
  term: TermLike;
  className: string;
  /** The color of the term. Without one, the dot is grey. */
  color?: string;
}

/**
 * The label of an audience or a level, as an item of a list. The color of the
 * term is in the border and in a dot, and never behind the text.
 */
const SessionPill: React.FC<SessionPillProps> = ({
  term,
  className,
  color,
}) => (
  <li
    className={`${className} ${term.token ?? ''}`.trim()}
    style={trackStyle(color) as React.CSSProperties}
  >
    {term.title}
  </li>
);

export default SessionPill;
