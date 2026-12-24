import React from 'react';
import { Container, Link } from '@plone/quanta';
import type { ScheduleSlot } from '@plone-collective/techevent/types/schedule';
import { toAppPath } from '../../helpers/api';

interface SessionTileProps {
  item: ScheduleSlot;
}

/** A session of the schedule: its title, its presenters, and its track. */
const SessionTile: React.FC<SessionTileProps> = ({ item }) => {
  const presenters = (item.presenters ?? [])
    .map((presenter) => presenter.title)
    .filter(Boolean)
    .join(', ');
  const tracks = (item.session_track ?? [])
    .map((track) => track.title)
    .filter(Boolean)
    .join(', ');

  return (
    <Container
      className={`sessionTile ${item['@type']} ${item.UID} state-${item.review_state}`}
    >
      {tracks && <div className="sessionTrack">{tracks}</div>}
      <div className="sessionTitle">
        <Link href={toAppPath(item['@id'])} className="title">
          {item.title}
        </Link>
      </div>
      {item.description && (
        <div className="sessionDescription">{item.description}</div>
      )}
      {presenters && <div className="sessionPresenters">{presenters}</div>}
    </Container>
  );
};

export default SessionTile;
