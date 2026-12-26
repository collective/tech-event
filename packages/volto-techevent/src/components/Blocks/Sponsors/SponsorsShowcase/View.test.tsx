// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from 'vitest';
import View from './View';
import { blockViewProps } from '../fixtures';
import { goldLevel, sponsorsStore } from '../../../Sponsors/fixtures';
import { renderInVolto } from '../../../../testing/render';

/** The block, with its settings and what the store has of the sponsors. */
const show = (
  data: Record<string, unknown> = {},
  sponsors: Record<string, unknown> = {},
  props: Record<string, unknown> = {},
) =>
  renderInVolto(
    <View
      {...blockViewProps({ type: 'sponsorsShowcaseBlock', data })}
      {...props}
    />,
    { ...sponsorsStore, sponsors: { ...sponsorsStore.sponsors, ...sponsors } },
  );

const headings = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('h2, h3')).map((heading) => [
    heading.tagName,
    heading.textContent,
  ]);

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SponsorsShowcase block view', () => {
  it('shows a block with only a title as a wall of the levels with sponsors', () => {
    const { container } = show({ title: 'Packages' });
    expect(container.querySelector('.block')?.className).toContain('is-wall');
    expect(headings(container)).toEqual([
      ['H2', 'Packages'],
      ['H3', 'Gold'],
    ]);
  });

  it('has no head without a title and a link, and names the levels in an h2', () => {
    const { container } = show();
    expect(container.querySelector('.showcaseHead')).toBeNull();
    expect(headings(container)).toEqual([['H2', 'Gold']]);
  });

  it('links to the target, with the text of the layout or of the editor', () => {
    const href = [{ '@id': '/sponsors' }];
    const text = (data: Record<string, unknown>) => {
      const { container, unmount } = show(data);
      const link = container.querySelector('.showcaseLink')?.textContent;
      unmount();
      return link;
    };
    expect(text({ href })).toBe('Become a sponsor');
    expect(text({ href, layout: 'strip' })).toBe('All sponsors');
    expect(text({ href, label: 'Join us' })).toBe('Join us');
    expect(text({ label: 'Join us' })).toBeUndefined();
  });

  it('gives the top level its description, and one link to each sponsor', () => {
    const { getAllByRole, container } = show({ layout: 'featured' });
    expect(container.querySelector('.showcaseFeatured-text')?.textContent).toBe(
      'Makes everything',
    );
    expect(getAllByRole('link').map((link) => link.textContent)).toEqual([
      'About Acme Corp',
      'About Beta Labs',
    ]);
  });

  it('says that the sponsors load', () => {
    const { getByRole } = show({}, { levels: [], loading: true });
    expect(getByRole('status').textContent).toBe('Loading sponsors…');
  });

  it('says that the sponsors did not load, and logs the reason', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { getByRole, container } = show({}, { levels: [], error: 'Boom' });
    expect(getByRole('status').textContent).toBe(
      'The sponsors can’t be shown right now.',
    );
    expect(container.textContent).not.toContain('Boom');
    expect(log).toHaveBeenCalledWith('The sponsors did not load: Boom');
  });

  it('shows nothing to a visitor and a message to an editor without sponsors', () => {
    const levels = [{ ...goldLevel, items: [], has_sponsors: false }];
    const visitor = show({ title: 'Packages' }, { levels });
    expect(visitor.container.textContent).toBe('');
    visitor.unmount();
    const editor = show(
      { title: 'Packages' },
      { levels },
      { isEditMode: true },
    );
    expect(
      editor.container.querySelector('.techeventEmpty')?.textContent,
    ).toContain('No level has a published sponsor.');
  });
});
