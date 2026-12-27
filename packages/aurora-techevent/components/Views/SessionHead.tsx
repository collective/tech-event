import {
  sessionIconKey,
  sessionTypeTitle,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import { TechEventIcon } from '../Icons/TechEventIcon';
import { SessionTracks } from './SessionTerms';

export interface SessionHeadProps {
  item: {
    '@type'?: string;
    type_title?: string | null;
    slot_category?: TermValues;
    session_track?: TermValues;
  };
}

/**
 * The line above the title of a session: its tracks, then its type.
 *
 * @param props - The session or the slot.
 * @returns The line.
 */
export function SessionHead({ item }: SessionHeadProps) {
  const type = sessionTypeTitle(item);
  return (
    <div className="sessionHead">
      <SessionTracks terms={item.session_track} />
      {type && (
        <span className="sessionType">
          <TechEventIcon name={sessionIconKey(item)} size={16} />
          {type}
        </span>
      )}
    </div>
  );
}

export default SessionHead;
