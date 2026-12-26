import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useRouteLoaderData } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useEventRoot } from '../../hooks/useEventRoot';
import { SessionAudience, SessionLevel, SessionTracks } from './SessionTerms';
import { withEventSettings } from './fixtures';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const fetchMock = vi.fn(
  async () =>
    new Response(
      JSON.stringify({
        eventRoot: '/event',
        eventRootUrl: 'http://localhost:8080/Plone/event',
        colors: {
          audience: { developers: '#ff0000' },
          levels: { beginner: '#00ff00' },
          tracks: { plone: '#0000ff', community: '#f7921e' },
        },
      }),
      { status: 200 },
    ),
);

/** Another component that needs the event of the page. */
function EventRoot() {
  return <p>{useEventRoot(undefined)}</p>;
}

const terms = (
  <>
    <SessionTracks terms={[{ token: 'plone', title: 'Plone' }]} />
    <SessionTracks terms={[{ token: 'community', title: 'Community' }]} />
    <SessionAudience terms={[{ token: 'developers', title: 'Developers' }]} />
    <SessionLevel terms={[{ token: 'beginner', title: 'Beginner' }]} />
    <EventRoot />
  </>
);

/** The terms, on a page that has the content. */
function renderPage(content: unknown, children = terms) {
  vi.mocked(useRouteLoaderData).mockReturnValue({ content } as never);
  return render(
    <MemoryRouter initialEntries={['/schedule']}>{children}</MemoryRouter>,
  );
}

beforeEach(() => {
  fetchMock.mockClear();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('useVocabularyColors', () => {
  it('asks the server for the colors that the page does not carry', async () => {
    renderPage({ '@id': '/schedule' });
    await waitFor(() =>
      expect(screen.getByText('Plone')).toHaveStyle({
        backgroundColor: '#0000ff',
        color: '#ffffff',
      }),
    );
    expect(screen.getByText('Community')).toHaveStyle({
      backgroundColor: '#f7921e',
      color: '#000000',
    });
    expect(screen.getByText('Developers')).toHaveStyle({
      backgroundColor: '#ff0000',
    });
    expect(screen.getByText('Beginner')).toHaveStyle({
      backgroundColor: '#00ff00',
    });
  });

  it('asks once for every component of the page', async () => {
    renderPage({ '@id': '/schedule' });
    await screen.findByText('/event');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      '/@techevent-event-root/schedule',
      expect.anything(),
    );
  });

  it('keeps the answer when other terms take the place of the first', async () => {
    const day = (token: string) => (
      <SessionTracks key={token} terms={[{ token, title: token }]} />
    );
    const { rerender } = renderPage({ '@id': '/schedule' }, day('plone'));
    await waitFor(() =>
      expect(screen.getByText('plone')).toHaveStyle({
        backgroundColor: '#0000ff',
      }),
    );
    rerender(
      <MemoryRouter initialEntries={['/schedule']}>
        {day('community')}
      </MemoryRouter>,
    );
    expect(screen.getByText('community')).toHaveStyle({
      backgroundColor: '#f7921e',
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('asks nothing for a page that carries the settings', () => {
    renderPage(
      withEventSettings,
      <SessionTracks terms={[{ token: 'plone', title: 'Plone' }]} />,
    );
    expect(screen.getByText('Plone')).toHaveStyle({
      backgroundColor: '#0000ff',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks nothing without a term to color', () => {
    renderPage({ '@id': '/schedule' }, <SessionTracks terms={[]} />);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
