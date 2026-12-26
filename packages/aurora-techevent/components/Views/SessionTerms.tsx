import type { CSSProperties } from 'react';
import {
  trackStyle,
  type VocabularyName,
} from '@plone-collective/techevent/helpers/colors';
import {
  termList,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import { translate } from '../../helpers/i18n';
import { useVocabularyColors } from './content';

interface TermListProps {
  /** The terms to list, in order. */
  terms?: TermValues;
  /** The vocabulary with the color of each term. */
  vocabulary: VocabularyName;
  /** The class of each term, next to its token. The list has its plural. */
  className: string;
  /** What the list holds, for assistive technology. */
  label: string;
}

/**
 * A list of labels. The color of each term is in its border and in a dot, and
 * never behind the text. Terms without a token are left out.
 */
function TermList({ terms, vocabulary, className, label }: TermListProps) {
  const shown = termList(terms);
  const colors = useVocabularyColors(vocabulary, shown.length > 0);
  if (shown.length === 0) {
    return null;
  }
  return (
    <ul className={`${className}s`} aria-label={label}>
      {shown.map(({ token, title }) => (
        <li
          key={token}
          className={`${className} ${token}`}
          style={trackStyle(colors[token]) as CSSProperties}
        >
          {title}
        </li>
      ))}
    </ul>
  );
}

/**
 * The tracks of a session: the color of each in a square, then its name.
 *
 * @param props - The tracks of the session.
 * @returns The tracks, or nothing.
 */
export function SessionTracks({ terms }: { terms?: TermValues }) {
  const shown = termList(terms);
  const colors = useVocabularyColors('tracks', shown.length > 0);
  return (
    <>
      {shown.map(({ token, title }) => (
        <span
          key={token}
          className={`sessionTrack ${token}`}
          style={trackStyle(colors[token]) as CSSProperties}
        >
          {title}
        </span>
      ))}
    </>
  );
}

/**
 * The audiences a session is for.
 *
 * @param props - The audience terms of the session.
 * @returns The list of audiences, or nothing.
 */
export function SessionAudience({ terms }: { terms?: TermValues }) {
  return (
    <TermList
      terms={terms}
      vocabulary="audience"
      className="sessionAudience"
      label={translate('Audience')}
    />
  );
}

/**
 * The levels of a session.
 *
 * @param props - The level terms of the session.
 * @returns The list of levels, or nothing.
 */
export function SessionLevel({ terms }: { terms?: TermValues }) {
  return (
    <TermList
      terms={terms}
      vocabulary="levels"
      className="sessionLevel"
      label={translate('Level')}
    />
  );
}

export interface SessionTermsProps {
  item: { session_audience?: TermValues; session_level?: TermValues };
  showAudience?: boolean;
  showLevel?: boolean;
}

/**
 * The labels of a session: its audience, then its level.
 *
 * @param props - The session, and which labels to show.
 * @returns The labels, or nothing without any.
 */
export function SessionTerms({
  item,
  showAudience = true,
  showLevel = true,
}: SessionTermsProps) {
  const audience = showAudience ? termList(item.session_audience) : [];
  const level = showLevel ? termList(item.session_level) : [];
  if (audience.length === 0 && level.length === 0) {
    return null;
  }
  return (
    <div className="sessionTerms">
      <SessionAudience terms={audience} />
      <SessionLevel terms={level} />
    </div>
  );
}
