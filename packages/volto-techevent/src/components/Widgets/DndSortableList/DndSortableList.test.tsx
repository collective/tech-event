// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import DndSortableList, {
  type SortableItemRenderProps,
} from './DndSortableList';
import { renderInVolto } from '../../../testing/render';

const items = [
  { '@id': 'step-a', title: 'Intro' },
  { '@id': 'step-b', title: 'Deep dive' },
];

const describeRow = ({
  item,
  uid,
  index,
  activeObject,
}: SortableItemRenderProps) => (
  <span className="row">{`${index}|${uid}|${item.title}|${activeObject}`}</span>
);

describe('DndSortableList', () => {
  it('renders each item with its index, its @id and the active index', () => {
    const { container } = renderInVolto(
      <DndSortableList
        items={items}
        handleDragEnd={() => {}}
        activeObject={1}
        setActiveObject={() => {}}
      >
        {describeRow}
      </DndSortableList>,
    );
    const rows = Array.from(container.querySelectorAll('.row')).map(
      (row) => row.textContent,
    );
    expect(rows).toEqual(['0|step-a|Intro|1', '1|step-b|Deep dive|1']);
  });

  it('uses the index as the id of an item without an @id', () => {
    const { container } = renderInVolto(
      <DndSortableList
        items={[{ title: 'Only' }]}
        handleDragEnd={() => {}}
        activeObject={-1}
        setActiveObject={() => {}}
      >
        {describeRow}
      </DndSortableList>,
    );
    expect(container.querySelector('.row')?.textContent).toBe('0|0|Only|-1');
  });

  it('renders nothing for an empty list', () => {
    const { container } = renderInVolto(
      <DndSortableList
        items={[]}
        handleDragEnd={() => {}}
        activeObject={-1}
        setActiveObject={() => {}}
      >
        {describeRow}
      </DndSortableList>,
    );
    expect(container.querySelectorAll('.row')).toHaveLength(0);
  });

  it('says in the language of the page how to sort, and what is lifted', async () => {
    renderInVolto(
      <DndSortableList
        items={items}
        nameOf={(item) => item.title}
        handleDragEnd={() => {}}
        activeObject={-1}
        setActiveObject={() => {}}
      >
        {({ item, attributes, listeners }) => (
          <button type="button" {...attributes} {...listeners}>
            {item.title}
          </button>
        )}
      </DndSortableList>,
    );
    const handle = screen.getByRole('button', { name: 'Deep dive' });
    const help = handle.getAttribute('aria-describedby') ?? '';
    expect(document.getElementById(help)?.textContent).toMatch(
      /^Press Space or Enter to lift the row/,
    );
    handle.focus();
    fireEvent.keyDown(handle, { code: 'Space' });
    await waitFor(() =>
      // Without a layout, the first row is as near as the one that is lifted
      expect(screen.getByRole('status').textContent).toMatch(
        /^Deep dive is (lifted, )?at position \d of 2\.$/,
      ),
    );
  });
});
