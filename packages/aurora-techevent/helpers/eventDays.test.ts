import { describe, expect, it } from 'vitest';
import { eventDayChoices, setEventDays } from './eventDays';

describe('eventDayChoices', () => {
  it('offers each day of the event as a value and a label', () => {
    setEventDays(['2026-06-10', '2026-06-11']);
    expect(eventDayChoices()).toEqual([
      ['2026-06-10', '2026-06-10'],
      ['2026-06-11', '2026-06-11'],
    ]);
  });

  it('offers no choices for an event without days', () => {
    setEventDays([]);
    expect(eventDayChoices()).toEqual([]);
  });
});
