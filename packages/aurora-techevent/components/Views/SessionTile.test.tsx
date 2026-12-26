import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { SessionTile } from './SessionTile';
import { sessionTalk, withEventSettings } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(useRouteLoaderData).mockReturnValue({
    content: withEventSettings,
  } as never);
});

describe('SessionTile', () => {
  it('shows the title, the date and room, the tracks and the presenters', () => {
    const { container } = renderInRouter(<SessionTile item={sessionTalk} />);

    expect(
      screen.getByRole('link', { name: 'Building with Volto' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Main room')).toBeInTheDocument();
    expect(screen.getByText('Plone')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Ada Lovelace' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.sessionTile')).toHaveClass(
      'Talk',
      'talk-1',
    );
  });

  it('shows the description, the audience and the level only when asked', () => {
    const { rerender } = renderInRouter(<SessionTile item={sessionTalk} />);
    expect(
      screen.queryByText('A tour of the frontend'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Developers')).not.toBeInTheDocument();
    expect(screen.queryByText('Beginner')).not.toBeInTheDocument();

    rerender(
      <SessionTile item={sessionTalk} showDescription showAudience showLevel />,
    );
    expect(screen.getByText('A tour of the frontend')).toBeInTheDocument();
    expect(screen.getByText('Developers')).toBeInTheDocument();
    expect(screen.getByText('Beginner')).toBeInTheDocument();
  });

  it('hides the room when asked to', () => {
    renderInRouter(<SessionTile item={sessionTalk} showRoom={false} />);
    expect(screen.queryByText('Main room')).not.toBeInTheDocument();
  });
});
