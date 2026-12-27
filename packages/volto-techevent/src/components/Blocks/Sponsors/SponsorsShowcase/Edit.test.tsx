// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import Edit from './Edit';
import { blockEditProps, registerSponsorBlocks } from '../fixtures';
import { sponsorsStore } from '../../../Sponsors/fixtures';
import { renderInVolto } from '../../../../testing/render';

registerSponsorBlocks();

describe('SponsorsShowcase edit', () => {
  it('renders the block as it looks on the page', () => {
    const { container } = renderInVolto(
      <Edit
        {...blockEditProps({
          type: 'sponsorsShowcaseBlock',
          data: { title: 'Packages' },
        })}
      />,
      sponsorsStore,
    );
    expect(container.querySelector('.showcaseTitle')?.textContent).toBe(
      'Packages',
    );
    expect(container.querySelectorAll('.showcaseLevel')).toHaveLength(1);
  });

  it('says what to add when no level has sponsors', () => {
    const { container } = renderInVolto(
      <Edit {...blockEditProps({ type: 'sponsorsShowcaseBlock', data: {} })} />,
      { ...sponsorsStore, sponsors: { ...sponsorsStore.sponsors, levels: [] } },
    );
    expect(container.querySelector('.techeventEmpty')).not.toBeNull();
  });
});
