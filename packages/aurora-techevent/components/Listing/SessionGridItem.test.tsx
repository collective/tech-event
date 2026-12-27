import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { SessionGridItem } from './SessionGridItem';
import { sessionTalk, withEventSettings } from '../Views/fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(useRouteLoaderData).mockReturnValue({
    content: withEventSettings,
  } as never);
});

describe('SessionGridItem', () => {
  it('shows the session as a tile of the grid, with its description, audience and level', () => {
    const { container } = renderInRouter(
      <SessionGridItem item={sessionTalk} />,
    );

    expect(
      container.querySelector('.card-container.session .item .sessionTile'),
    ).not.toBeNull();
    expect(
      screen.getByRole('link', { name: 'Building with Volto' }),
    ).toBeInTheDocument();
    expect(screen.getByText('A tour of the frontend')).toBeInTheDocument();
    expect(screen.getByText('Developers')).toBeInTheDocument();
    expect(screen.getByText('Beginner')).toBeInTheDocument();
  });
});
