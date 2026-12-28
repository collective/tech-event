import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { BlockViewProps } from '@plone/types';
import { MemoryRouter, useRouteLoaderData } from 'react-router';
import { ScheduleView } from './View';

// The tiles read the colors of the tracks from the page of the app
vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const eventRoot = 'http://localhost:8080/Plone/event';
const properties = {
  '@id': eventRoot,
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': eventRoot, title: 'Event' },
        data: {},
      },
    },
  },
};

const slot = (overrides: Record<string, unknown>) => ({
  '@id': `${eventRoot}/day-1/${overrides.UID}`,
  '@type': 'Talk',
  UID: 'uid',
  title: 'Talk',
  description: '',
  review_state: 'published',
  start: '2026-06-10T09:00:00+00:00',
  end: '2026-06-10T09:30:00+00:00',
  room: [],
  session_audience: [],
  session_duration: [],
  session_level: [],
  session_track: [],
  presenters: [],
  gridRow: 'time-0900 / time-0930',
  gridColumn: 'room-1',
  gridHeight: 2,
  ...overrides,
});

const response = {
  items: [
    {
      id: '2026-06-10',
      rooms: [
        ['room-1', 'Main room'],
        ['room-2', 'Workshop room'],
      ],
      items: [
        slot({
          UID: 'talk-1',
          title: 'Opening talk',
          presenters: [{ title: 'Ana Silva' }],
          session_track: [{ title: 'Plone' }],
        }),
        slot({
          '@type': 'Break',
          UID: 'coffee',
          title: 'Coffee break',
          gridRow: 'time-0930 / time-1000',
          gridColumn: 'room-all',
        }),
      ],
    },
    {
      id: '2026-06-11',
      rooms: [['room-1', 'Main room']],
      items: [
        slot({
          UID: 'talk-2',
          title: 'Second day talk',
          start: '2026-06-11T10:00:00+00:00',
          end: '2026-06-11T10:30:00+00:00',
        }),
      ],
    },
  ],
};

beforeEach(() => {
  vi.mocked(useRouteLoaderData).mockReturnValue({
    content: properties,
  } as never);
});

afterEach(() => vi.unstubAllGlobals());

const blockProps = (data: Record<string, unknown>) =>
  ({
    data,
    content: {},
    properties,
    className: '',
  }) as unknown as BlockViewProps;

describe('ScheduleView', () => {
  it('shows the sessions, the slots and the rooms of the selected day', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    render(
      <MemoryRouter>
        <ScheduleView {...blockProps({ title: 'Programme' })} />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(
        screen.getByRole('link', { name: 'Opening talk' }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.getByRole('heading', { name: 'Programme' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Main room')).toBeInTheDocument();
    expect(screen.getByText('Workshop room')).toBeInTheDocument();
    expect(screen.getByText('Ana Silva')).toBeInTheDocument();
    expect(screen.getByText('Coffee break')).toBeInTheDocument();

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(2);
    fireEvent.click(tabs[1]);
    expect(
      screen.getByRole('link', { name: 'Second day talk' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Opening talk' }),
    ).not.toBeInTheDocument();
  });

  it('shows only the days picked in the block', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () => new Response(JSON.stringify(response), { status: 200 }),
      ),
    );
    render(
      <MemoryRouter>
        <ScheduleView {...blockProps({ filterByDay: ['2026-06-11'] })} />
      </MemoryRouter>,
    );

    await waitFor(() =>
      expect(
        screen.getByRole('link', { name: 'Second day talk' }),
      ).toBeInTheDocument(),
    );
    expect(
      screen.queryByRole('link', { name: 'Opening talk' }),
    ).not.toBeInTheDocument();
    // A single day shows its date in place of the tabs
    expect(screen.queryByRole('tab')).not.toBeInTheDocument();
  });

  it('shows nothing when the schedule cannot be loaded', async () => {
    // The request stays pending until the test answers it with an error.
    let answer: (response: Response) => void = () => undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            answer = resolve;
          }),
      ),
    );
    const { container } = render(
      <MemoryRouter>
        <ScheduleView {...blockProps({})} />
      </MemoryRouter>,
    );

    expect(screen.getByText('Loading the schedule')).toBeInTheDocument();
    answer(new Response('', { status: 500, statusText: 'Server Error' }));

    await waitFor(() =>
      expect(
        screen.queryByText('Loading the schedule'),
      ).not.toBeInTheDocument(),
    );
    expect(container.querySelector('.schedule')).toBeNull();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});

describe('ScheduleView presenter picture and bio', () => {
  const withBio = () => {
    const copy = JSON.parse(JSON.stringify(response));
    copy.items[0].items[0].presenters = [
      {
        '@id': `${eventRoot}/presenters/ana`,
        title: 'Ana Silva',
        description: 'Maintains the Plone docs.',
      },
      {
        '@id': `${eventRoot}/presenters/bruno`,
        title: 'Bruno Lima',
        description: null,
      },
    ];
    return copy;
  };

  const renderWith = async (data: Record<string, unknown>, body = response) => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })),
    );
    const { container } = render(
      <MemoryRouter>
        <ScheduleView {...blockProps(data)} />
      </MemoryRouter>,
    );
    await waitFor(() =>
      expect(
        screen.getByRole('link', { name: 'Opening talk' }),
      ).toBeInTheDocument(),
    );
    return container;
  };

  it('keeps the names on one line when both settings are off', async () => {
    const container = await renderWith({}, withBio());
    expect(container.querySelector('.scheduleTile-speakers')).toBeNull();
    expect(screen.queryByText('Maintains the Plone docs.')).toBeNull();
    expect(screen.getByText('Ana Silva')).toBeInTheDocument();
  });

  it('shows the bio of each presenter that the schedule sends one', async () => {
    const container = await renderWith(
      { showPresenterDescription: true },
      withBio(),
    );
    expect(container.querySelectorAll('.scheduleTile-speaker')).toHaveLength(2);
    expect(screen.getByText('Maintains the Plone docs.')).toBeInTheDocument();
    expect(
      container.querySelectorAll('.scheduleTile-speakerDescription'),
    ).toHaveLength(1);
    expect(container.querySelector('.scheduleTile-speakerPhoto')).toBeNull();
  });

  it('shows initials for a presenter with no picture', async () => {
    const container = await renderWith(
      { showPresenterPicture: true },
      withBio(),
    );
    expect(
      container.querySelectorAll('.scheduleTile-speakerPhoto'),
    ).toHaveLength(2);
    expect(
      container.querySelectorAll(
        '.scheduleTile-speakerPhoto .presenterInitials',
      ),
    ).toHaveLength(2);
    expect(screen.queryByText('Maintains the Plone docs.')).toBeNull();
  });
});
