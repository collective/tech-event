import type { BrainSessionInfo } from '@plone-collective/techevent/types/schedule';
import { SessionTile } from '../Views/SessionTile';

export interface SessionGridItemProps {
  /** The session, as a listing brain. */
  item: BrainSessionInfo;
}

/**
 * A session in a grid listing: the tile of the session with its description,
 * audience and level, as Volto's session grid item shows it.
 *
 * @param props - The session.
 * @returns The grid item.
 */
export function SessionGridItem({ item }: SessionGridItemProps) {
  return (
    <div className="card-container session techevent">
      <div className="item">
        <SessionTile item={item} showDescription showLevel showAudience />
      </div>
    </div>
  );
}

export default SessionGridItem;
