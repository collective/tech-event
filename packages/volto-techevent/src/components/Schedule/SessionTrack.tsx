import React from 'react';
import { trackStyle } from '@plone-collective/techevent/helpers/colors';
import { useVocabularyColors } from '@plone-collective/volto-techevent/hooks/useVocabularyColors';
import type { TermLike } from './fields';

interface SessionTrackProps {
  item: { session_track?: TermLike[] | null };
}

const SessionTrack: React.FC<SessionTrackProps> = ({ item }) => {
  const colors = useVocabularyColors('tracks');
  const tracks = item?.session_track || [];
  return (
    <>
      {tracks.map((track) => {
        const token = track?.token;
        const title = track?.title;
        return (
          token && (
            <div
              key={token}
              className="sessionTrack"
              style={trackStyle(colors[token]) as React.CSSProperties}
            >
              <div className={`track ${token}`}>{title}</div>
            </div>
          )
        );
      })}
    </>
  );
};

export default SessionTrack;
