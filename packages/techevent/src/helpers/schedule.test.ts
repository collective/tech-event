import { describe, it, expect } from 'vitest';
import type { ScheduleSlot } from '@plone-collective/techevent/types/schedule';
import {
  getDayRooms,
  isSessionSlot,
  filterScheduleDays,
  scheduleEndpoint,
} from './schedule';

/** A slot with only the keys the helpers read. */
const slot = (props: Partial<ScheduleSlot>): ScheduleSlot =>
  ({
    '@type': 'Talk',
    start: '2026-10-13T09:00:00-03:00',
    gridRow: '',
    gridColumn: '',
    gridHeight: 0,
    ...props,
  }) as ScheduleSlot;

describe('getDayRooms', () => {
  it('drops the "every room" entry', () => {
    expect(
      getDayRooms([
        ['_all_', '_all_'],
        ['room-a', 'Room A'],
      ]),
    ).toEqual([['room-a', 'Room A']]);
  });
});

describe('isSessionSlot', () => {
  it('treats a plain slot as a slot', () => {
    expect(isSessionSlot(slot({ '@type': 'Slot' }))).toBe(false);
  });

  it.each(['Break', 'Meeting'])('treats a %s as a slot', (portalType) => {
    expect(isSessionSlot(slot({ '@type': portalType }))).toBe(false);
  });

  it.each(['Talk', 'Keynote', 'Training', 'OpenSpace', 'LightningTalks'])(
    'treats a %s as a session',
    (portalType) => {
      expect(isSessionSlot(slot({ '@type': portalType }))).toBe(true);
    },
  );
});

describe('scheduleEndpoint', () => {
  it('appends @schedule to the event root', () => {
    expect(scheduleEndpoint('http://localhost/event/')).toBe(
      'http://localhost/event/@schedule',
    );
  });
});

describe('filterScheduleDays', () => {
  const days = [{ id: '2026-05-01T00:00:00' }, { id: '2026-05-02T00:00:00' }];

  it('shows every day without a filter', () => {
    expect(filterScheduleDays(days, [])).toEqual(days);
    expect(filterScheduleDays(days, null)).toEqual(days);
  });

  it('shows the days of the filter, by their date', () => {
    expect(filterScheduleDays(days, ['2026-05-02'])).toEqual([days[1]]);
  });

  it('returns no days without a schedule', () => {
    expect(filterScheduleDays(null, [])).toEqual([]);
  });
});
