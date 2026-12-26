import { screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderInRouter } from '../testing';
import { SessionAudience, SessionLevel, SessionTracks } from './SessionTerms';
import { withEventSettings } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

beforeEach(() => {
  // The terms take their colors from the event settings of the page.
  vi.mocked(useRouteLoaderData).mockReturnValue({
    content: withEventSettings,
  } as never);
});

describe('SessionTracks', () => {
  it('shows each track, painted with its color of the event settings', () => {
    renderInRouter(
      <SessionTracks terms={[{ token: 'plone', title: 'Plone' }]} />,
    );

    expect(screen.getByText('Plone').closest('.sessionTrack')).toHaveClass(
      'sessionTrack',
    );
    expect(screen.getByText('Plone')).toHaveStyle({
      backgroundColor: '#0000ff',
    });
  });

  it('leaves out a term without a token', () => {
    const { container } = renderInRouter(
      <SessionTracks terms={[{ title: 'Unknown' }]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('shows nothing without tracks', () => {
    const { container } = renderInRouter(<SessionTracks terms={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});

describe('SessionAudience and SessionLevel', () => {
  it('lists the audiences and the levels in their own lists', () => {
    const { container } = renderInRouter(
      <>
        <SessionAudience
          terms={[{ token: 'developers', title: 'Developers' }]}
        />
        <SessionLevel terms={[{ token: 'beginner', title: 'Beginner' }]} />
      </>,
    );
    expect(container.querySelector('ul.sessionAudiences')).toHaveTextContent(
      'Developers',
    );
    expect(container.querySelector('ul.sessionLevels')).toHaveTextContent(
      'Beginner',
    );
    expect(screen.getByText('Beginner')).toHaveStyle({
      backgroundColor: '#00ff00',
    });
  });

  it('gives no color to a term that has none in the event settings', () => {
    renderInRouter(
      <SessionLevel terms={[{ token: 'expert', title: 'Expert' }]} />,
    );
    expect(screen.getByText('Expert').getAttribute('style')).toBeNull();
  });
});
