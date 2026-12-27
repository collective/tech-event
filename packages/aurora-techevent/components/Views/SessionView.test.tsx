import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { SessionView } from './SessionView';
import { sessionContent } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const showContent = (content: unknown) =>
  vi.mocked(useRouteLoaderData).mockReturnValue({ content } as never);

beforeEach(() => {
  showContent(sessionContent);
});

describe('SessionView', () => {
  it('shows the title as the page heading, with the description and the room', () => {
    const { container } = renderInRouter(<SessionView />);

    expect(
      screen.getByRole('heading', { level: 1, name: 'Building with Volto' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.sessionDescription')).toHaveTextContent(
      'A tour of the frontend',
    );
    expect(container.querySelector('.slotRoom')).toHaveTextContent('Main room');
  });

  it('shows the details, the video, the materials and the presenters', () => {
    const { container } = renderInRouter(<SessionView />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Details' }),
    ).toBeInTheDocument();
    expect(container.querySelector('.sessionText')).toHaveTextContent(
      'The details of the talk.',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Video' }),
    ).toBeInTheDocument();
    expect(container.querySelector('iframe')).toHaveAttribute(
      'src',
      'https://www.youtube.com/embed/abc123',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: 'Materials' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Slides/ })).toHaveTextContent(
      'Slides (opens in a new tab)',
    );
    expect(
      screen.getByRole('link', { name: 'Ada Lovelace' }),
    ).toBeInTheDocument();
  });

  it('shows the requirements of a training', () => {
    showContent({
      ...sessionContent,
      '@type': 'Training',
      requirements: {
        'content-type': 'text/html',
        data: '<p>A laptop.</p>',
        encoding: 'utf-8',
      },
    });
    renderInRouter(<SessionView />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Requirements' }),
    ).toBeInTheDocument();
    expect(screen.getByText('A laptop.')).toBeInTheDocument();
  });

  it('leaves out the sections that the session does not have', () => {
    showContent({
      ...sessionContent,
      text: null,
      session_video: null,
      items: [],
    });
    renderInRouter(<SessionView />);

    expect(
      screen.queryByRole('heading', { name: 'Details' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Video' }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: 'Materials' }),
    ).not.toBeInTheDocument();
  });

  it('renders nothing outside of the root route', () => {
    showContent(undefined);
    const { container } = renderInRouter(<SessionView />);
    expect(container).toBeEmptyDOMElement();
  });
});
