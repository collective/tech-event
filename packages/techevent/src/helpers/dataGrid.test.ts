import { afterEach, describe, it, expect, vi } from 'vitest';
import {
  createRow,
  moveRow,
  openAfterRemoval,
  removeRow,
  rowColor,
  rowTitle,
  titleInSentence,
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

describe('createRow on a page without HTTPS', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('still gives each row an id of its own', () => {
    const { crypto } = globalThis;
    vi.stubGlobal('crypto', {
      getRandomValues: (bytes: Uint8Array) => crypto.getRandomValues(bytes),
    });
    const row = createRow();
    expect(row.id).toMatch(
      /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/,
    );
    expect(row['@id']).not.toBe(row.id);
  });
});

describe('rowColor', () => {
  it('is the color of the row, when it has one', () => {
    expect(rowColor({ color: ' #be28bb ' })).toBe('#be28bb');
    expect(rowColor({ color: '' })).toBeUndefined();
    expect(rowColor({ color: null })).toBeUndefined();
    expect(rowColor({})).toBeUndefined();
  });
});

describe('openAfterRemoval', () => {
  it('keeps the same row open, and none when the open one is gone', () => {
    expect(openAfterRemoval(2, 0)).toBe(1);
    expect(openAfterRemoval(0, 2)).toBe(0);
    expect(openAfterRemoval(1, 1)).toBe(-1);
    expect(openAfterRemoval(-1, 0)).toBe(-1);
  });
});

describe('titleInSentence', () => {
  it('has no capital, but in German', () => {
    expect(titleInSentence('Tracks', 'en')).toBe('tracks');
    expect(titleInSentence('Trilhas', 'pt-br')).toBe('trilhas');
    expect(titleInSentence('Spuren', 'de')).toBe('Spuren');
    expect(titleInSentence(undefined, 'en')).toBe('');
  });
});
