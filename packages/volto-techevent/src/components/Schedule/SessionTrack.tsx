import React from 'react';
import { trackStyle } from '@plone-collective/techevent/helpers/colors';
import {
  termList,
  type TermValues,
} from '@plone-collective/techevent/helpers/sessions';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';

interface SessionTrackProps {
  item: { session_track?: TermValues };
}

/** The tracks of a session: the color of each in a square, then its name. */
const SessionTrack: React.FC<SessionTrackProps> = ({ item }) => {
  const colors = useVocabularyColors('tracks');
  return (
    <>
      {termList(item.session_track).map(({ token, title }) => (
        <span
          key={token}
          className={`sessionTrack ${token}`}
          style={trackStyle(colors[token]) as React.CSSProperties}
        >
          {title}
        </span>
      ))}
    </>
  );
};

export default SessionTrack;
