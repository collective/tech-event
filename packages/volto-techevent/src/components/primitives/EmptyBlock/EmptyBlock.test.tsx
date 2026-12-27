// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import EmptyBlock from './EmptyBlock';
import { renderInVolto } from '../../../testing/render';

describe('EmptyBlock', () => {
  it('names the block, and says what to add', () => {
    const { container } = renderInVolto(
      <EmptyBlock title="Sponsors" icon="heart">
        Add a sponsor below a level.
      </EmptyBlock>,
    );
    expect(
      Array.from(container.querySelectorAll('.techeventEmpty p')).map(
        (text) => text.textContent,
      ),
    ).toEqual(['Sponsors', 'Add a sponsor below a level.']);
    expect(container.querySelector('svg.techeventIcon')).not.toBeNull();
  });
});
