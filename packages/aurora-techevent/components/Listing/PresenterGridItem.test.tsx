import { render, screen } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import config from '@plone/registry';
import { PresenterGridItem } from './PresenterGridItem';
import { presenterAda } from '../Views/fixtures';

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

describe('PresenterGridItem', () => {
  it('shows the presenter as a tile of the grid, linked to the presenter', () => {
    const { container } = render(<PresenterGridItem item={presenterAda} />);

    expect(
      container.querySelector('.card-container.presenter .item .presenterTile'),
    ).not.toBeNull();
    expect(screen.getByRole('link', { name: 'Ada Lovelace' })).toHaveAttribute(
      'href',
      '/event/presenters/ada',
    );
  });
});
