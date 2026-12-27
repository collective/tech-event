import { useState, type ReactNode } from 'react';
import {
  Button,
  GridList,
  GridListItem,
  useDragAndDrop,
} from 'react-aria-components';
import { translate } from '../../helpers/i18n';
import { TechEventIcon } from '../Icons/TechEventIcon';

/** What the render prop of `DndSortableList` receives for each item. */
export type SortableItemRenderProps = {
  /** The unique identifier of the item: its `@id`, else its position. */
  uid: string;
  /** The item itself. */
  item: Record<string, unknown>;
  /** The position of the item in the list, from zero. */
  index: number;
  /** The handle that moves the item, or nothing when it can't move. */
  handle: ReactNode;
  /** Whether the item can move one position up. */
  canMoveUp: boolean;
  /** Whether the item can move one position down. */
  canMoveDown: boolean;
  /** Moves the item one position up. */
  moveUp: () => void;
  /** Moves the item one position down. */
  moveDown: () => void;
};

export type DndSortableListProps = {
  /** The items to order. Each should carry an `@id`, or its position is used. */
  items: Array<Record<string, unknown>>;
  /** Called with the position an item comes from and the one it goes to. */
  onMove: (from: number, to: number) => void;
  /** Whether the items can be moved at all. */
  disabled?: boolean;
  /** The name of an item, for its handle and for a screen reader. */
  nameOf?: (item: Record<string, unknown>, index: number) => string;
  /** The accessible name of the list. */
  label?: string;
  /** Renders each item. */
  children: (params: SortableItemRenderProps) => ReactNode;
};

/**
 * The unique identifier of an item of the list.
 *
 * @param item - The item.
 * @param index - The position of the item.
 * @returns Its `@id`, or its position when it has none.
 */
export const sortableUid = (
  item: Record<string, unknown>,
  index: number,
): string => String(item['@id'] ?? index);

/**
 * The position an item lands on when it is dropped on the item `target`.
 * A drop after the target lands one place further, and an item that moves
 * down shifts the others up by one, so the result is the index in the list
 * once the item has left its place.
 *
 * @param from - The position the item comes from.
 * @param targetIndex - The position of the item it is dropped on.
 * @param position - Whether the drop goes before or after that item.
 * @returns The position the item moves to, or `from` when nothing changes.
 */
export function dropIndex(
  from: number,
  targetIndex: number,
  position: 'before' | 'after',
): number {
  let to = position === 'after' ? targetIndex + 1 : targetIndex;
  if (from < to) to -= 1;
  return to;
}

/**
 * A list whose items can be put in another order, with the handle of an item
 * or with move buttons: each item gets the callbacks to move it one position
 * up or down. The list reports every move with `onMove`, and says the new
 * position to a screen reader. The items keep their identity while they move,
 * so an item that is open stays open.
 *
 * The handle works with a pointer and with the keyboard: Enter lifts the item,
 * the arrow keys choose its place, and Enter drops it. The instructions of
 * react-aria say so, in the language of the page.
 *
 * @param props - The items, the move callback and the render prop of an item.
 * @returns The ordered list.
 */
export const DndSortableList = (props: DndSortableListProps) => {
  const { items, onMove, nameOf, disabled = false, label, children } = props;
  const count = items.length;
  const uids = items.map((item, index) => sortableUid(item, index));
  const names = items.map(
    (item, index) => nameOf?.(item, index) ?? `#${index + 1}`,
  );
  const [message, setMessage] = useState('');

  const move = (from: number, to: number) => {
    onMove(from, to);
    setMessage(
      translate('{name} is at position {position} of {count}.')
        .replace('{position}', String(to + 1))
        .replace('{count}', String(count))
        .replace('{name}', () => names[from]),
    );
  };

  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled: disabled,
    getItems: (keys) => [...keys].map((key) => ({ 'text/plain': String(key) })),
    onReorder(event) {
      const from = uids.indexOf(String(event.keys.values().next().value));
      const targetIndex = uids.indexOf(String(event.target.key));
      // A drop on an item, not between two, is no reorder
      if (from < 0 || targetIndex < 0 || event.target.dropPosition === 'on') {
        return;
      }
      const to = dropIndex(from, targetIndex, event.target.dropPosition);
      if (to !== from) move(from, to);
    },
  });

  return (
    <>
      <GridList
        aria-label={label}
        selectionMode="none"
        // The keys belong to the fields of a row, not to the list
        keyboardNavigationBehavior="tab"
        dragAndDropHooks={dragAndDropHooks}
        className="techeventRows"
      >
        {items.map((item, index) => {
          const uid = uids[index];
          return (
            <GridListItem
              key={uid}
              id={uid}
              textValue={names[index]}
              className="techeventRow-item"
            >
              {children({
                uid,
                item,
                index,
                handle: disabled ? null : (
                  <Button
                    slot="drag"
                    className="techeventRow-handle"
                    aria-label={translate('Move {name}').replace(
                      '{name}',
                      () => names[index],
                    )}
                  >
                    <TechEventIcon name="drag" size={20} />
                  </Button>
                ),
                canMoveUp: !disabled && index > 0,
                canMoveDown: !disabled && index < count - 1,
                moveUp: () => move(index, index - 1),
                moveDown: () => move(index, index + 1),
              })}
            </GridListItem>
          );
        })}
      </GridList>
      <div className="techevent">
        <p role="status" className="techeventHidden">
          {message}
        </p>
      </div>
    </>
  );
};

export default DndSortableList;
