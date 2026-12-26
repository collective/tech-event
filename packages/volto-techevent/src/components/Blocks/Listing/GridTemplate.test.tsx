// @vitest-environment jsdom
import { beforeAll, describe, it, expect } from 'vitest';
import config from '@plone/volto/registry';
import GridTemplate from './GridTemplate';
import SessionGridItem from './SessionGridItem';
import { brainSession, eventStore } from '../../Schedule/fixtures';
import { renderInVolto } from '../../../testing/render';

const page = {
  '@id': '/event/venue',
  '@type': 'Document',
  title: 'The venue',
  description: 'How to get there',
};

describe('GridTemplate', () => {
  beforeAll(() => {
    config.registerComponent({
      name: 'GridListingItemTemplate',
      component: SessionGridItem,
      dependencies: 'Talk',
    });
    config.registerComponent({
      name: 'PreviewImage',
      component: () => null,
    });
  });

  it('shows an item with the template registered for its type', () => {
    const { container } = renderInVolto(
      <GridTemplate items={[{ ...brainSession, '@type': 'Talk' }]} />,
      eventStore,
    );
    expect(
      container.querySelector('.techeventGrid-item .card-container.session'),
    ).not.toBeNull();
  });

  it('shows the title, linked, of any other item', () => {
    const { getByRole } = renderInVolto(<GridTemplate items={[page]} />);
    const link = getByRole('link');
    expect(link.getAttribute('href')).toBe('/event/venue');
    expect(link.textContent).toContain('The venue');
  });

  it('does not link an item in the editor', () => {
    const { queryByRole, getByText } = renderInVolto(
      <GridTemplate items={[page]} isEditMode />,
    );
    expect(queryByRole('link')).toBeNull();
    expect(getByText('The venue')).toBeTruthy();
  });

  it('shows the link to more items', () => {
    const { getByRole } = renderInVolto(
      <GridTemplate
        items={[]}
        linkHref={[{ '@id': '/schedule' }]}
        linkTitle="Full schedule"
      />,
    );
    expect(
      getByRole('link', { name: 'Full schedule' }).getAttribute('href'),
    ).toBe('/schedule');
  });
});
