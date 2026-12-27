import { describe, it, expect } from 'vitest';
import type {
  DaySchedule,
  ScheduleSlot,
} from '@plone-collective/techevent/types/schedule';
import {
  formatDay,
  formatFullDay,
  formatDuration,
  layoutDay,
  slotLanguage,
  tabFromKey,
  tileDensity,
  tileVariant,
  toggleRoom,
  type LayoutCell,
} from './scheduleLayout';

/** A slot of the day, with only the keys the layout reads. */
const slot = (
  UID: string,
  start: string,
  end: string | null,
  room: string | null,
  props: Partial<ScheduleSlot> = {},
): ScheduleSlot =>
  ({
    '@type': 'Talk',
    UID,
    start: `2026-05-19T${start}:00-03:00`,
    end: end && `2026-05-19T${end}:00-03:00`,
    room: room ? [{ token: room, title: room }] : null,
    gridRow: '',
    gridColumn: '',
    gridHeight: 0,
    ...props,
  }) as unknown as ScheduleSlot;

const day = (items: ScheduleSlot[], rooms = ['a', 'b', 'c']): DaySchedule => ({
  id: '2026-05-19',
  rooms: [
    ['_all_', '_all_'],
    ...rooms.map((id): [string, string] => [id, id.toUpperCase()]),
  ],
  items,
});

const cells = (schedule: DaySchedule, selected?: string[]) =>
  Object.fromEntries(
    layoutDay(schedule, selected)
      .entries.filter((entry): entry is LayoutCell => entry.kind === 'slot')
      .map((cell) => [cell.slot.UID, cell]),
  );

describe('layoutDay', () => {
  it('keeps the minutes of a keynote whose rows the backend rounds', () => {
    // The backend has rows of 15 minutes: 11:25 becomes 11:30, which makes the
    // 50 minutes of the keynote 45.
    const schedule = day(
      [
        slot('talk', '10:40', '11:20', 'a', {
          gridRow: 'time-1045 / time-1115',
          gridColumn: 'room-1',
          gridHeight: 2,
        }),
        slot('keynote', '11:25', '12:15', 'a', {
          '@type': 'Keynote',
          gridRow: 'time-1130 / time-1215',
          gridColumn: 'room-1 / room-all',
          gridHeight: 3,
        }),
        slot('photo', '12:15', '12:30', null, { '@type': 'Slot' }),
        slot('lunch', '12:30', '14:00', null, { '@type': 'Break' }),
      ],
      ['a'],
    );
    const { talk, keynote, photo, lunch } = cells(schedule);
    expect(talk.minutes).toBe(40);
    expect(keynote.minutes).toBe(50);
    expect(photo.minutes).toBe(15);
    expect(lunch.minutes).toBe(90);
    // The periods: the talk, a pause of 5 minutes, the keynote, and the others
    expect(layoutDay(schedule).gridTemplateRows.match(/\d+(?= \*)/g)).toEqual([
      '40',
      '5',
      '50',
      '15',
      '90',
    ]);
    expect(keynote.gridRow).toBe('3 / 4');
    expect(photo.gridRow).toBe('4 / 5');
  });

  it('gives each period its minutes, to the minute', () => {
    const { gridTemplateRows } = layoutDay(
      day([
        slot('one', '14:00', '14:45', 'a'),
        slot('two', '14:50', '15:35', 'a'),
      ]),
    );
    expect(gridTemplateRows).toBe(
      [45, 5, 45]
        .map((n) => `minmax(calc(${n} * var(--schedule-minute)), auto)`)
        .join(' '),
    );
  });

  it('spans a long slot over the short ones of the other rooms', () => {
    const placed = cells(
      day([
        slot('long', '14:00', '15:30', 'b'),
        slot('first', '14:00', '14:45', 'a'),
        slot('second', '14:45', '15:30', 'a'),
      ]),
    );
    expect(placed.long.gridRow).toBe('1 / 3');
    expect(placed.first.gridRow).toBe('1 / 2');
    expect(placed.second.gridRow).toBe('2 / 3');
    expect(placed.long.gridColumn).toBe('3 / 4');
  });

  it('places a talk of five minutes, which the backend rounds to nothing', () => {
    const placed = cells(day([slot('short', '09:50', '09:55', 'a')]));
    expect(placed.short.gridRow).toBe('1 / 2');
    expect(placed.short.density).toBe('xs');
  });

  it('spreads a slot without a room, and a keynote, over every room', () => {
    const placed = cells(
      day([
        slot('lunch', '12:00', '13:00', null, { '@type': 'Break' }),
        slot('keynote', '13:00', '14:00', 'a', { '@type': 'Keynote' }),
      ]),
    );
    expect(placed.lunch.gridColumn).toBe('2 / 5');
    expect(placed.lunch.isWide).toBe(true);
    expect(placed.keynote.gridColumn).toBe('2 / 5');
  });

  it('keeps a slot for every room off the rooms in use', () => {
    const placed = cells(
      day([
        slot('workshop', '14:00', '17:30', 'b'),
        slot('coffee', '15:30', '16:00', null, { '@type': 'Break' }),
      ]),
    );
    expect(placed.coffee.gridColumn).toBe('2 / 3');
    expect(placed.coffee.isWide).toBe(false);
  });

  it('gives slots at the same time in the same room a lane each', () => {
    const schedule = day([
      slot('one', '09:00', '10:00', 'a'),
      slot('two', '09:30', '10:30', 'a'),
      slot('alone', '11:00', '12:00', 'a'),
      slot('other', '09:00', '10:00', 'b'),
    ]);
    const placed = cells(schedule);
    expect(placed.one.gridColumn).toBe('2 / 3');
    expect(placed.two.gridColumn).toBe('3 / 4');
    expect(placed.alone.gridColumn).toBe('2 / 4');
    expect(placed.other.gridColumn).toBe('4 / 5');
  });

  it('puts a time before the first slot of each start', () => {
    const { entries } = layoutDay(
      day([
        slot('one', '09:00', '10:00', 'a'),
        slot('two', '09:00', '10:00', 'b'),
        slot('three', '10:00', '11:00', 'a'),
      ]),
    );
    expect(entries.map((entry) => entry.kind)).toEqual([
      'time',
      'slot',
      'slot',
      'time',
      'slot',
    ]);
  });

  it('shows only the selected rooms, and the slots for every room', () => {
    const schedule = day([
      slot('a', '09:00', '10:00', 'a'),
      slot('b', '09:00', '10:00', 'b'),
      slot('lunch', '12:00', '13:00', null),
    ]);
    expect(layoutDay(schedule, ['b']).rooms).toEqual([
      { id: 'b', label: 'B', gridColumn: '2 / 3' },
    ]);
    expect(Object.keys(cells(schedule, ['b']))).toEqual(['b', 'lunch']);
  });

  it('shows every room when the selection is of another day', () => {
    expect(layoutDay(day([]), ['gone']).rooms).toHaveLength(3);
  });

  it('reads the column of the backend for a room that is not in the day', () => {
    const placed = cells(
      day([slot('x', '09:00', '10:00', 'gone', { gridColumn: 'room-2' })]),
    );
    expect(placed.x.gridColumn).toBe('3 / 4');
  });

  it('gives a slot without an end 15 minutes', () => {
    expect(cells(day([slot('x', '09:00', null, 'a')])).x.minutes).toBe(15);
  });

  it('handles a day without rooms or slots', () => {
    const layout = layoutDay({ id: '2026-05-19', rooms: [], items: [] });
    expect(layout.entries).toEqual([]);
    expect(layout.rooms).toEqual([]);
  });

  it('tells when the sessions are in more than one language', () => {
    const talk = (UID: string, room: string, token: string) =>
      slot(UID, '09:00', '10:00', room, { session_language: { token } });
    expect(layoutDay(day([talk('x', 'a', 'en')])).isMultilingual).toBe(false);
    expect(
      layoutDay(day([talk('x', 'a', 'en'), talk('y', 'b', 'pt-br')]))
        .isMultilingual,
    ).toBe(true);
  });
});

describe('tileDensity', () => {
  it('follows the duration', () => {
    expect([5, 20, 30, 45, 60, 210].map(tileDensity)).toEqual([
      'xs',
      'xs',
      's',
      'm',
      'l',
      'l',
    ]);
  });
});

describe('tileVariant', () => {
  it('knows each type, and shows the others as talks', () => {
    expect(tileVariant('OpenSpace')).toBe('openspace');
    expect(tileVariant('Panel')).toBe('talk');
  });
});

describe('formatDuration', () => {
  it('shows minutes, hours, or both', () => {
    expect([45, 60, 65, 210].map(formatDuration)).toEqual([
      '45 min',
      '1h',
      '1h05',
      '3h30',
    ]);
  });
});

describe('formatDay', () => {
  it('keeps the day in every time zone', () => {
    expect(formatDay('2026-05-19', 'en-GB')).toEqual({
      weekday: 'Tue',
      date: '19 May',
    });
  });
});

describe('formatFullDay', () => {
  it('writes the whole date, and keeps the day in every time zone', () => {
    expect(formatFullDay('2025-07-31', 'en-US')).toBe(
      'Thursday, July 31, 2025',
    );
    expect(formatFullDay('2025-08-01', 'pt-BR')).toBe(
      'sexta-feira, 1 de agosto de 2025',
    );
  });

  it('gives a value that is no date as it is', () => {
    expect(formatFullDay('someday', 'en')).toBe('someday');
  });
});

describe('slotLanguage', () => {
  it('reads a term, a list of terms, and a missing language', () => {
    const read = (session_language: unknown) =>
      slotLanguage({ session_language } as unknown as ScheduleSlot);
    expect(read({ token: 'en' })).toBe('en');
    expect(read([{ token: 'pt-br' }])).toBe('pt-br');
    expect(read(null)).toBe('');
  });
});

describe('toggleRoom', () => {
  const rooms = ['a', 'b'];

  it('adds and removes a room', () => {
    expect(toggleRoom([], 'a', rooms)).toEqual(['a']);
    expect(toggleRoom(['a'], 'a', rooms)).toEqual([]);
  });

  it('goes back to every room when all are selected', () => {
    expect(toggleRoom(['a'], 'b', rooms)).toEqual([]);
  });

  it('forgets the rooms of another day', () => {
    expect(toggleRoom(['gone'], 'a', rooms)).toEqual(['a']);
  });
});

describe('tabFromKey', () => {
  it('moves around the tabs, and ignores the other keys', () => {
    expect(tabFromKey('ArrowRight', 2, 3)).toBe(0);
    expect(tabFromKey('ArrowLeft', 0, 3)).toBe(2);
    expect(tabFromKey('Home', 2, 3)).toBe(0);
    expect(tabFromKey('End', 0, 3)).toBe(2);
    expect(tabFromKey('a', 0, 3)).toBeNull();
  });
});
