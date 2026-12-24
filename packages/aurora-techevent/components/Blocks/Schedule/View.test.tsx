import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { BlockViewProps } from '@plone/types';
import { ScheduleView } from './View';
import { eventDayChoices } from '../../../helpers/eventDays';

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

afterEach(() => vi.unstubAllGlobals());

const blockProps = (data: Record<string, unknown>) =>
  ({
    data,
    content: {},
    properties,
    className: '',
  }) as unknown as BlockViewProps;

describe('ScheduleView', () => {
  it('shows the sessions, the slots and the rooms of each day', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(response), { status: 200 })),
    );
    render(<ScheduleView {...blockProps({ title: 'Programme' })} />);

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Opening talk' })).toBeInTheDocument(),
    );
    expect(screen.getByRole('heading', { name: 'Programme' })).toBeInTheDocument();
    // Both days have a main room, so the label shows once per day.
    expect(screen.getAllByText('Main room')).toHaveLength(2);
    expect(screen.getByText('Workshop room')).toBeInTheDocument();
    expect(screen.getByText('Ana Silva')).toBeInTheDocument();
    expect(screen.getByText('Coffee break')).toBeInTheDocument();
  });

  it('offers the days of the event settings as the choices of the day filter', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(response), { status: 200 })),
    );
    const withDays = {
      ...properties,
      '@components': {
        inherit: {
          'collective.techevent.event_settings': {
            from: { '@id': eventRoot, title: 'Event' },
            data: { days: ['2026-06-10', '2026-06-11'] },
          },
        },
      },
    };
    render(<ScheduleView {...({ data: {}, content: {}, properties: withDays, className: '' } as unknown as BlockViewProps)} />);

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Opening talk' })).toBeInTheDocument(),
    );
    expect(eventDayChoices()).toEqual([
      ['2026-06-10', '2026-06-10'],
      ['2026-06-11', '2026-06-11'],
    ]);
  });

  it('shows only the days picked in the block', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(response), { status: 200 })),
    );
    render(<ScheduleView {...blockProps({ filterByDay: ['2026-06-11'] })} />);

    await waitFor(() =>
      expect(screen.getByRole('link', { name: 'Second day talk' })).toBeInTheDocument(),
    );
    expect(screen.queryByRole('link', { name: 'Opening talk' })).not.toBeInTheDocument();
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
    const { container } = render(<ScheduleView {...blockProps({})} />);

    expect(screen.getByText('Loading the schedule')).toBeInTheDocument();
    answer(new Response('', { status: 500, statusText: 'Server Error' }));

    await waitFor(() =>
      expect(screen.queryByText('Loading the schedule')).not.toBeInTheDocument(),
    );
    expect(container.querySelector('.schedule')).toBeNull();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
