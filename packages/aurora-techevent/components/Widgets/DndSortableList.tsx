import type { ReactNode } from 'react';
import { useDragAndDrop } from 'react-aria-components';
import { GridList, GridListItem } from '@plone/quanta';

/** What the render prop of `DndSortableList` receives for each item. */
export type SortableItemRenderProps = {
  /** The unique identifier of the item: its `@id`, else its position. */
  uid: string;
  /** The item itself. */
  item: Record<string, unknown>;
  /** The position of the item in the list, from zero. */
  index: number;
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
 * A list whose items can be dragged to another place, and that also puts
 * them in order with move buttons: each item gets the callbacks to move it
 * one position up or down, and the list reports every move with `onMove`.
 * The rows keep their identity while they move, so an item that is open
 * stays open.
 *
 * The drag and drop uses react-aria, as the other Aurora add-ons do. The move
 * buttons remain the keyboard and screen reader path: they need no pointer.
 *
 * @param props - The items, the move callback and the render prop of an item.
 * @returns The ordered list.
 */
export const DndSortableList = (props: DndSortableListProps) => {
  const { items, onMove, disabled = false, label, children } = props;
  const count = items.length;
  const uids = items.map((item, index) => sortableUid(item, index));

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
      if (to !== from) onMove(from, to);
    },
  });

  return (
    <GridList
      aria-label={label}
      selectionMode="none"
      dragAndDropHooks={dragAndDropHooks}
      className="flex flex-col gap-2"
    >
      {items.map((item, index) => {
        const uid = uids[index];
        return (
          <GridListItem key={uid} id={uid} textValue={uid}>
            {children({
              uid,
              item,
              index,
              canMoveUp: !disabled && index > 0,
              canMoveDown: !disabled && index < count - 1,
              moveUp: () => onMove(index, index - 1),
              moveDown: () => onMove(index, index + 1),
            })}
          </GridListItem>
        );
      })}
    </GridList>
  );
};

export default DndSortableList;
