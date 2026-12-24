import type { ReactNode } from 'react';

/** What the render prop of `DndSortableList` receives for each item. */
export type SortableItemRenderProps = {
  /** The unique identifier of the item: its `@id`, else its position. */
  uid: string;
  /** The item itself. */
  item: Record<string, any>;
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
  items: Array<Record<string, any>>;
  /** Called with the position an item comes from and the one it goes to. */
  onMove: (from: number, to: number) => void;
  /** Whether the items can be moved at all. */
  disabled?: boolean;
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
export const sortableUid = (item: Record<string, any>, index: number): string =>
  String(item['@id'] ?? index);

/**
 * A list whose items are put in order with move buttons: each item gets the
 * callbacks to move it one position up or down, and the list reports the move
 * with `onMove`. The rows keep their identity while they move, so an item that
 * is open stays open.
 *
 * Keyboard and screen reader users reorder with the buttons, which need no
 * pointer and no drag library, so the list works in the Aurora frontend
 * without a new dependency.
 *
 * @param props - The items, the move callback and the render prop of an item.
 * @returns The ordered list.
 */
export const DndSortableList = (props: DndSortableListProps) => {
  const { items, onMove, disabled = false, children } = props;
  const count = items.length;

  return (
    <ol className="m-0 flex list-none flex-col gap-2 p-0">
      {items.map((item, index) => (
        <li key={sortableUid(item, index)}>
          {children({
            uid: sortableUid(item, index),
            item,
            index,
            canMoveUp: !disabled && index > 0,
            canMoveDown: !disabled && index < count - 1,
            moveUp: () => onMove(index, index - 1),
            moveDown: () => onMove(index, index + 1),
          })}
        </li>
      ))}
    </ol>
  );
};

export default DndSortableList;
