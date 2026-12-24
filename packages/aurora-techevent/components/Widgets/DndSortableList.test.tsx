import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  DndSortableList,
  type SortableItemRenderProps,
} from './DndSortableList';

const items = [
  { '@id': 'step-a', title: 'Intro' },
  { '@id': 'step-b', title: 'Deep dive' },
  { title: 'Wrap-up' },
];

/**
 * Renders each item with its position and its move buttons.
 *
 * @param params - The props of the item.
 * @returns The row.
 */
const renderRow = ({
  uid,
  item,
  index,
  canMoveUp,
  canMoveDown,
  moveUp,
  moveDown,
}: SortableItemRenderProps) => (
  <div>
    <span>{`${index}|${uid}|${item.title}`}</span>
    <button type="button" disabled={!canMoveUp} onClick={moveUp}>
      up {index}
    </button>
    <button type="button" disabled={!canMoveDown} onClick={moveDown}>
      down {index}
    </button>
  </div>
);

describe('DndSortableList', () => {
  it('renders each item with its position and its @id, or its position without one', () => {
    render(
      <DndSortableList items={items} onMove={() => {}}>
        {renderRow}
      </DndSortableList>,
    );
    expect(screen.getByText('0|step-a|Intro')).toBeInTheDocument();
    expect(screen.getByText('1|step-b|Deep dive')).toBeInTheDocument();
    expect(screen.getByText('2|2|Wrap-up')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('reports the move of an item to the position next to it', () => {
    const onMove = vi.fn();
    render(
      <DndSortableList items={items} onMove={onMove}>
        {renderRow}
      </DndSortableList>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'down 1' }));
    expect(onMove).toHaveBeenLastCalledWith(1, 2);
    fireEvent.click(screen.getByRole('button', { name: 'up 1' }));
    expect(onMove).toHaveBeenLastCalledWith(1, 0);
  });

  it('does not let the first item move up or the last one move down', () => {
    render(
      <DndSortableList items={items} onMove={() => {}}>
        {renderRow}
      </DndSortableList>,
    );
    expect(screen.getByRole('button', { name: 'up 0' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'down 2' })).toBeDisabled();
  });

  it('lets no item move when disabled', () => {
    render(
      <DndSortableList items={items} onMove={() => {}} disabled>
        {renderRow}
      </DndSortableList>,
    );
    expect(screen.getByRole('button', { name: 'up 1' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'down 1' })).toBeDisabled();
  });
});
