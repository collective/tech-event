import { describe, it, expect } from 'vitest';
import { formatHour, formatSlotDate } from './date';

describe('formatHour', () => {
  it('formats the hour and minutes with two digits each', () => {
    expect(formatHour(new Date(2026, 9, 13, 9, 5), 'pt')).toBe('09:05');
  });

  it('uses the 24 hour clock of a language that has it', () => {
    expect(formatHour(new Date(2026, 9, 13, 14, 30), 'pt')).toBe('14:30');
    expect(formatHour(new Date(2026, 9, 13, 14, 30), 'de')).toBe('14:30');
  });

  it('keeps midnight as 00:00', () => {
    expect(formatHour(new Date(2026, 9, 13, 0, 0), 'pt')).toBe('00:00');
  });

  it('follows the language, with a plain space before AM and PM', () => {
    expect(formatHour(new Date(2026, 9, 13, 14, 30), 'en')).toBe('02:30 PM');
  });
});

describe('formatSlotDate', () => {
  const slot = {
    start: '2025-07-31T12:00:00+00:00',
    end: '2025-07-31T13:30:00+00:00',
  };
  const timeZone = 'UTC';

  it('formats the day and the times in the language that it gets', () => {
    expect(formatSlotDate(slot, 'en-GB', { timeZone })).toEqual({
      day: '31 Jul 2025',
      start: '12:00',
      end: '13:30',
      endDay: '',
    });
    expect(formatSlotDate(slot, 'pt-br', { timeZone })?.day).toBe(
      '31 de jul. de 2025',
    );
    expect(formatSlotDate(slot, 'de', { timeZone })?.day).toBe('31. Juli 2025');
  });

  it('leaves the days out when only the times show', () => {
    const night = { ...slot, end: '2025-08-01T01:00:00+00:00' };
    expect(formatSlotDate(night, 'pt', { showDay: false, timeZone })).toEqual({
      day: '',
      start: '12:00',
      end: '01:00',
      endDay: '',
    });
  });

  it('gives the day of the end when it is another one', () => {
    const long = { ...slot, end: '2025-08-01T13:30:00+00:00' };
    expect(formatSlotDate(long, 'en-GB', { timeZone })?.endDay).toBe(
      '1 Aug 2025',
    );
  });

  it('takes the time zone that it gets', () => {
    expect(
      formatSlotDate(slot, 'pt', { timeZone: 'America/Sao_Paulo' })?.start,
    ).toBe('09:00');
  });

  it('uses the time zone of the visitor without one', () => {
    const local = {
      start: new Date(2025, 6, 31, 9, 0).toISOString(),
      end: new Date(2025, 6, 31, 10, 0).toISOString(),
    };
    expect(formatSlotDate(local, 'pt')).toMatchObject({
      start: '09:00',
      end: '10:00',
      endDay: '',
    });
  });

  it('is null without a valid start and end', () => {
    expect(formatSlotDate({ start: null, end: null }, 'en')).toBeNull();
    expect(formatSlotDate({ ...slot, end: null }, 'en')).toBeNull();
    expect(formatSlotDate({ ...slot, start: 'soon' }, 'en')).toBeNull();
  });
});
