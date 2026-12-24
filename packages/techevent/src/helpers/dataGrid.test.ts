import { describe, it, expect } from 'vitest';
import {
  createRow,
  moveRow,
  removeRow,
  rowTitle,
  withRowIds,
} from './dataGrid';

describe('withRowIds', () => {
  it('gives each row an @id, from its id when it has none', () => {
    expect(
      withRowIds([
        { '@id': 'a', title: 'Intro' },
        { id: 'b', title: 'Deep dive' },
      ]),
    ).toEqual([
      { '@id': 'a', title: 'Intro' },
      { '@id': 'b', id: 'b', title: 'Deep dive' },
    ]);
  });

  it('gives an empty list for no rows', () => {
    expect(withRowIds(null)).toEqual([]);
    expect(withRowIds(undefined)).toEqual([]);
  });
});

describe('createRow', () => {
  it('gives the row an @id and an id, and the defaults of its fields', () => {
    let next = 0;
    const row = createRow(
      {
        title: {},
        levels: { default: ['gold'] },
        public: { default: false },
      },
      () => `id-${++next}`,
    );
    expect(row).toEqual({
      '@id': 'id-1',
      id: 'id-2',
      levels: ['gold'],
      public: false,
    });
    expect(row).not.toHaveProperty('title');
  });

  it('gives a random UUID by default', () => {
    const row = createRow();
    expect(row['@id']).toMatch(/^[0-9a-f-]{36}$/);
    expect(row.id).toMatch(/^[0-9a-f-]{36}$/);
    expect(row['@id']).not.toBe(row.id);
  });
});

describe('moveRow', () => {
  const rows = ['a', 'b', 'c'];

  it('moves a row up and down', () => {
    expect(moveRow(rows, 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moveRow(rows, 0, 1)).toEqual(['b', 'a', 'c']);
  });

  it('does not change the rows it was given', () => {
    moveRow(rows, 0, 2);
    expect(rows).toEqual(['a', 'b', 'c']);
  });

  it('keeps the order for an index out of the list', () => {
    expect(moveRow(rows, -1, 0)).toEqual(['a', 'b', 'c']);
    expect(moveRow(rows, 0, 3)).toEqual(['a', 'b', 'c']);
  });
});

describe('removeRow', () => {
  it('removes the row at the index and keeps the others', () => {
    expect(removeRow(['a', 'b', 'c'], 1)).toEqual(['a', 'c']);
  });
});

describe('rowTitle', () => {
  it('shows the title of the row', () => {
    expect(rowTitle({ title: 'Intro' }, 'Step', 0)).toBe('Intro');
  });

  it('falls back to the schema title with the position', () => {
    expect(rowTitle({}, 'Step', 1)).toBe('Step #2');
  });
});
