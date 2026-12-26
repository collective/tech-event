import type { VocabularyName } from '@plone-collective/techevent/helpers/colors';
import { useVocabularyColors, termStyle } from './content';
import type { TermLike } from './types';

export interface TermListProps {
  /** The terms to list, in order. */
  terms?: TermLike[] | null;
  /** The vocabulary whose colors paint the terms. */
  vocabulary: VocabularyName;
  /** The class of the list. */
  className: string;
  /** The class of each term, next to its token. */
  termClassName: string;
}

/**
 * A list of vocabulary terms, each painted with its color of the event
 * settings. Terms without a token are left out, as Volto leaves them out.
 *
 * @param props - The terms, their vocabulary and the classes of the list.
 * @returns The list, or nothing when there is no term.
 */
export function TermList({
  terms,
  vocabulary,
  className,
  termClassName,
}: TermListProps) {
  const shown = (terms ?? []).filter((term) => Boolean(term?.token));
  const colors = useVocabularyColors(vocabulary, shown.length > 0);
  if (shown.length === 0) {
    return null;
  }
  return (
    <ul className={className}>
      {shown.map((term) => (
        <li key={term.token} className={`${termClassName} ${term.token}`}>
          <span
            className={`term ${term.token}`}
            style={termStyle(colors[term.token ?? ''])}
          >
            {term.title}
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * The tracks of a session, as the colored labels that Volto shows above it.
 *
 * @param props - The tracks of the session.
 * @returns The list of tracks, or nothing.
 */
export function SessionTracks({ terms }: { terms?: TermLike[] | null }) {
  return (
    <TermList
      terms={terms}
      vocabulary="tracks"
      className="sessionTracks"
      termClassName="sessionTrack"
    />
  );
}

/**
 * The audiences a session is for.
 *
 * @param props - The audience terms of the session.
 * @returns The list of audiences, or nothing.
 */
export function SessionAudience({ terms }: { terms?: TermLike[] | null }) {
  return (
    <TermList
      terms={terms}
      vocabulary="audience"
      className="sessionAudiences"
      termClassName="sessionAudience"
    />
  );
}

/**
 * The levels of a session.
 *
 * @param props - The level terms of the session.
 * @returns The list of levels, or nothing.
 */
export function SessionLevel({ terms }: { terms?: TermLike[] | null }) {
  return (
    <TermList
      terms={terms}
      vocabulary="levels"
      className="sessionLevels"
      termClassName="sessionLevel"
    />
  );
}
