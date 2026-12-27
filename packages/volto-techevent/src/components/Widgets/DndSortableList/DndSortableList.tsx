import * as React from 'react';
import { defineMessages, useIntl } from 'react-intl';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragEndEvent,
  type UniqueIdentifier,
} from '@dnd-kit/core';
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

const messages = defineMessages({
  sortable: {
    id: 'sortable',
    defaultMessage: 'sortable',
  },
  instructions: {
    id: 'Press Space or Enter to lift the row, the arrow keys to move it, Space or Enter to drop it, and Escape to put it back.',
    defaultMessage:
      'Press Space or Enter to lift the row, the arrow keys to move it, Space or Enter to drop it, and Escape to put it back.',
  },
  lifted: {
    id: '{name} is lifted, at position {position} of {count}.',
    defaultMessage: '{name} is lifted, at position {position} of {count}.',
  },
  moved: {
    id: '{name} is at position {position} of {count}.',
    defaultMessage: '{name} is at position {position} of {count}.',
  },
  dropped: {
    id: '{name} is dropped at position {position} of {count}.',
    defaultMessage: '{name} is dropped at position {position} of {count}.',
  },
  cancelled: {
    id: '{name} is back at position {position} of {count}.',
    defaultMessage: '{name} is back at position {position} of {count}.',
  },
});

/** What the render prop receives for each item of the list. */
export type SortableItemRenderProps = {
  /** The unique identifier of the item, its `@id` or its index. */
  uid: string;
  /** The item itself. */
  item: Record<string, any>;
  /** The position of the item in the list. */
  index: number;
  /** The index of the item that is currently active (open). */
  activeObject: number;
  /** The drag attributes to spread on the drag handle. */
  attributes: Record<string, any>;
  /** The drag listeners to spread on the drag handle. */
  listeners: Record<string, any> | undefined;
  /** Whether the item is being moved. */
  isDragging: boolean;
};

export type DndSortableListProps = {
  /** The items to sort. Each should carry an `@id`, else its index is used. */
  items: Array<Record<string, any>>;
  /** The name of an item, for the messages of a screen reader. */
  nameOf?: (item: Record<string, any>, index: number) => string;
  /** Called with the drag event when a drag ends. */
  handleDragEnd: (event: DragEndEvent) => void;
  /** The index of the currently active (open) item. */
  activeObject: number;
  /** Called when a drag starts, to close the active item. */
  setActiveObject: (index: number) => void;
  /** Renders each item. */
  children: (params: SortableItemRenderProps) => React.ReactNode;
};

const uidOf = (item: Record<string, any>, index: number): string =>
  item['@id'] ?? String(index);

/** Whether the visitor asked the system for less motion. */
const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

const SortableItem = (props: {
  uid: string;
  item: Record<string, any>;
  index: number;
  activeObject: number;
  render: DndSortableListProps['children'];
}) => {
  const { uid, item, index, activeObject, render } = props;
  const intl = useIntl();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: uid,
    attributes: { roleDescription: intl.formatMessage(messages.sortable) },
    // Without a transition, the rows take their new place at once
    ...(prefersReducedMotion() ? { transition: null } : {}),
  });

  const style: React.CSSProperties = {
    // The rows have different heights, and must not stretch to swap places
    transform: CSS.Translate.toString(transform),
    transition,
    ...(isDragging ? { position: 'relative', zIndex: 1 } : {}),
  };

  return (
    <div ref={setNodeRef} style={style}>
      {render({
        uid,
        item,
        index,
        activeObject,
        attributes,
        listeners,
        isDragging,
      })}
    </div>
  );
};

/**
 * A vertical list whose items can be reordered with a pointer or with the
 * keyboard, built on dnd-kit. A screen reader hears the position of the item.
 *
 * It replaces the list the Volto light theme used to provide, so the add-on
 * does not depend on that theme.
 */
const DndSortableList = (props: DndSortableListProps) => {
  const {
    items,
    children,
    nameOf,
    handleDragEnd,
    activeObject,
    setActiveObject,
  } = props;
  const intl = useIntl();
  /** Whether the lifted item was over another one, so not where it began. */
  const hasMoved = React.useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const list = items ?? [];
  const uids = list.map((item, index) => uidOf(item, index));

  const say = (
    message: (typeof messages)[keyof typeof messages],
    id: UniqueIdentifier,
    at: UniqueIdentifier = id,
  ): string => {
    const index = uids.indexOf(String(id));
    return intl.formatMessage(message, {
      name: nameOf?.(list[index], index) ?? `#${index + 1}`,
      position: uids.indexOf(String(at)) + 1,
      count: uids.length,
    });
  };

  const announcements: Announcements = {
    onDragStart({ active }) {
      hasMoved.current = false;
      return say(messages.lifted, active.id);
    },
    onDragOver({ active, over }) {
      // The first message would replace the one that says the item is lifted
      if (!over || (!hasMoved.current && over.id === active.id)) return;
      hasMoved.current = true;
      return say(messages.moved, active.id, over.id);
    },
    onDragEnd({ active, over }) {
      return over
        ? say(messages.dropped, active.id, over.id)
        : say(messages.cancelled, active.id);
    },
    onDragCancel({ active }) {
      return say(messages.cancelled, active.id);
    },
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements,
        screenReaderInstructions: {
          draggable: intl.formatMessage(messages.instructions),
        },
      }}
      onDragStart={() => setActiveObject(-1)}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={uids} strategy={verticalListSortingStrategy}>
        {list.map((item, index) => (
          <SortableItem
            key={uids[index]}
            uid={uids[index]}
            item={item}
            index={index}
            activeObject={activeObject}
            render={children}
          />
        ))}
      </SortableContext>
    </DndContext>
  );
};

export default DndSortableList;
