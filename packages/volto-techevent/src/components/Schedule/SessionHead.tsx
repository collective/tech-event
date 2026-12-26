import React from 'react';
import {
  sessionIconKey,
  sessionTypeTitle,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import TechEventIcon from '@plone-collective/volto-techevent/components/primitives/TechEventIcon/TechEventIcon';
import SessionTrack from './SessionTrack';

interface SessionHeadProps {
  item: {
    '@type'?: string;
    type_title?: string | null;
    slot_category?: TermValues;
    session_track?: TermValues;
  };
}

/** The line above the title of a session: its tracks, then its type. */
const SessionHead: React.FC<SessionHeadProps> = ({ item }) => {
  const type = sessionTypeTitle(item);
  return (
    <div className="sessionHead">
      <SessionTrack item={item} />
      {type && (
        <span className="sessionType">
          <TechEventIcon name={sessionIconKey(item)} size={16} />
          {type}
        </span>
      )}
    </div>
  );
};

export default SessionHead;
