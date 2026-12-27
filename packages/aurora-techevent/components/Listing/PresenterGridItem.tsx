import { PresenterTile } from '../Views/PresenterTile';
import type { PresenterItem } from '../Views/types';

export interface PresenterGridItemProps {
  /** The presenter, as a listing brain. */
  item: PresenterItem;
}

/**
 * A presenter in a grid listing: the tile of the presenter, as Volto's
 * presenter grid item shows it.
 *
 * @param props - The presenter.
 * @returns The grid item.
 */
export function PresenterGridItem({ item }: PresenterGridItemProps) {
  return (
    <div className="card-container presenter techevent">
      <div className="item">
        <PresenterTile item={item} />
      </div>
    </div>
  );
}

export default PresenterGridItem;
