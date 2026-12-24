import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { DndSortableList } from './DndSortableList';

type Item = { '@id': string; title: string };

const ITEMS: Item[] = [
  { '@id': 'item-1', title: 'Opening' },
  { '@id': 'item-2', title: 'Lunch' },
  { '@id': 'item-3', title: 'Closing' },
];

/** The list held in state, which moves its items as the widget reports them. */
function ControlledList({
  initial,
  disabled,
}: {
  initial: Item[];
  disabled?: boolean;
}) {
  const [items, setItems] = useState(initial);
  const move = (from: number, to: number) =>
    setItems((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  return (
    <DndSortableList
      items={items}
      disabled={disabled}
      label="Programme order"
      onMove={move}
    >
      {({ item, index, canMoveUp, canMoveDown, moveUp, moveDown }) => (
        <div className="flex items-center gap-2 rounded border p-2">
          <span className="flex-1">
            {index + 1}. {String(item.title)}
          </span>
          <button type="button" onClick={moveUp} disabled={!canMoveUp}>
            Move {String(item.title)} up
          </button>
          <button type="button" onClick={moveDown} disabled={!canMoveDown}>
            Move {String(item.title)} down
          </button>
        </div>
      )}
    </DndSortableList>
  );
}

const meta = {
  title: 'Aurora add-on/Dnd Sortable List',
  component: DndSortableList,
  render: () => <ControlledList initial={ITEMS} />,
  // The list's own state holds the items: the props are the widget's defaults.
  args: { items: ITEMS, onMove: () => undefined, children: () => null },
} satisfies Meta<typeof DndSortableList>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The items can be reordered, by drag and drop or with the move buttons. */
export const Default: Story = {};

/** A list that can't be reordered: its items keep their place. */
export const Disabled: Story = {
  render: () => <ControlledList initial={ITEMS} disabled />,
};
