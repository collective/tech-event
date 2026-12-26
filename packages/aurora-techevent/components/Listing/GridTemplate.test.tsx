import { screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';
import { renderInRouter } from '../testing';
import { presenterAda } from '../Views/fixtures';
import { GridTemplate } from './GridTemplate';
import { PresenterGridItem } from './PresenterGridItem';

const page = {
  '@id': 'http://localhost:8080/Plone/event/about',
  '@type': 'Document',
  title: 'About',
  description: 'The event',
};

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
  config.registerComponent({
    name: 'GridListingItemTemplate',
    component: PresenterGridItem,
    dependencies: 'Presenter',
  });
});

describe('GridTemplate', () => {
  it('shows each item with the card of its type, or with its title', () => {
    const { container } = renderInRouter(
      <GridTemplate items={[presenterAda, page] as never} />,
    );
    const items = container.querySelectorAll('ul.techeventGrid > li');
    expect(items).toHaveLength(2);
    expect(items[0].querySelector('.presenterTile')).not.toBeNull();
    expect(items[1].querySelector('.presenterTile')).toBeNull();
    expect(screen.getByRole('link', { name: /About/ })).toHaveAttribute(
      'href',
      '/event/about',
    );
  });

  it('is the target of the pages of the listing, and has no links to follow in the editor', () => {
    const { container } = renderInRouter(
      <GridTemplate items={[page] as never} anchorId="listing-1" isEditMode />,
    );
    const grid = container.querySelector('#listing-1');
    expect(grid).toHaveClass('techeventGrid');
    expect(grid).toHaveAttribute('inert');
  });
});
