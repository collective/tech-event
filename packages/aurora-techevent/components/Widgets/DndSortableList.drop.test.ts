import { describe, expect, it } from 'vitest';
import { dropIndex } from './DndSortableList';

describe('dropIndex', () => {
  it('moves an item down to the place after the item it is dropped after', () => {
    // [a, b, c]: a dropped after b lands at index 1
    expect(dropIndex(0, 1, 'after')).toBe(1);
  });

  it('moves an item down to the place before the item it is dropped before', () => {
    // [a, b, c]: a dropped before c lands at index 1, next to b
    expect(dropIndex(0, 2, 'before')).toBe(1);
  });

  it('moves an item up to the place before the item it is dropped before', () => {
    // [a, b, c]: c dropped before a lands at index 0
    expect(dropIndex(2, 0, 'before')).toBe(0);
  });

  it('moves an item up to the place after the item it is dropped after', () => {
    // [a, b, c]: c dropped after a lands at index 1
    expect(dropIndex(2, 0, 'after')).toBe(1);
  });

  it('leaves the item where it is when it is dropped next to itself', () => {
    expect(dropIndex(1, 1, 'before')).toBe(1);
    expect(dropIndex(1, 1, 'after')).toBe(1);
  });
});
