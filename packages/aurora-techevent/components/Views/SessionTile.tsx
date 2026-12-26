import { Link } from '@plone/quanta';
import type { BrainSessionInfo } from '@plone-collective/techevent/types/schedule';
import { toLinkHref } from '../../helpers/api';
import { SessionMetadata } from './SessionMetadata';
import { SessionAudience, SessionLevel, SessionTracks } from './SessionTerms';
import { SessionPresenters } from './SessionPresenters';

export interface SessionTileProps {
  /** The session, as a catalog brain. */
  item: BrainSessionInfo;
  showDescription?: boolean;
  showAudience?: boolean;
  showLevel?: boolean;
  /** Show the day with the times only when false. */
  shortDate?: boolean;
  showRoom?: boolean;
}

/**
 * A session as a tile: its tracks, its date and room, its title as a link,
 * and, when asked, its description, audience and level. Its presenters come
 * last.
 *
 * @param props - The session and what to show of it.
 * @returns The tile.
 */
export function SessionTile({
  item,
  showDescription = false,
  showAudience = false,
  showLevel = false,
  shortDate = false,
  showRoom = true,
}: SessionTileProps) {
  return (
    <div
      className={`sessionTile techevent ${item['@type']} ${item.UID} state-${item.review_state}`}
    >
      <SessionTracks terms={item.session_track} />
      <SessionMetadata item={item} shortDate={shortDate} showRoom={showRoom} />
      <div className="sessionData">
        <div className="sessionHeader">
          <div className="sessionTitle">
            <Link href={toLinkHref(item['@id'])} className="title">
              {item.title}
            </Link>
          </div>
          {showDescription && (
            <div className="sessionDescription">{item.description}</div>
          )}
          {showAudience && <SessionAudience terms={item.session_audience} />}
          {showLevel && <SessionLevel terms={item.session_level} />}
        </div>
        <div className="sessionBody">
          <SessionPresenters presenters={item.presenters} />
        </div>
      </div>
    </div>
  );
}

export default SessionTile;
