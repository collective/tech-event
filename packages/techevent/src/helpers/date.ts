const DAY: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
};

const TIME: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit' };

/**
 * Formats a date, with plain spaces. Some engines put a narrow no-break space
 * before AM and PM and others don't, so the server and the browser would give
 * different texts.
 */
function format(
  value: Date,
  locale: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(locale, options)
    .format(value)
    .replace(/\u202f/g, ' ');
}

/**
 * The time of day, such as "09:00".
 *
 * @param value - The date and time.
 * @param locale - The language of the interface, such as `en`.
 * @param timeZone - The time zone. The one of the visitor by default.
 * @returns The hour and the minutes, with two digits each.
 */
export function formatHour(
  value: Date,
  locale: string,
  timeZone?: string,
): string {
  return format(value, locale, { ...TIME, timeZone });
}

export interface SlotDateText {
  /** Such as "31 Jul 2025". Empty when `showDay` is false. */
  day: string;
  /** Such as "09:00". */
  start: string;
  end: string;
  /** Such as "19 May 2026", when the slot ends on another day that shows. */
  endDay: string;
}

/**
 * The day and the times of a slot, in the language of the interface.
 *
 * @param slot - The slot, with its start and its end.
 * @param locale - The language of the interface, such as `en`.
 * @param options - `showDay` false leaves the days out. Without a `timeZone`,
 *   the times are in the one of the visitor.
 * @returns The texts, or null without a valid start and end.
 */
export function formatSlotDate(
  slot: { start: string | null; end: string | null },
  locale: string,
  options: { showDay?: boolean; timeZone?: string } = {},
): SlotDateText | null {
  const { showDay = true, timeZone } = options;
  if (!slot.start || !slot.end) return null;
  const start = new Date(slot.start);
  const end = new Date(slot.end);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;

  const day = showDay ? format(start, locale, { ...DAY, timeZone }) : '';
  const endDay = showDay ? format(end, locale, { ...DAY, timeZone }) : '';
  return {
    day,
    start: formatHour(start, locale, timeZone),
    end: formatHour(end, locale, timeZone),
    endDay: endDay === day ? '' : endDay,
  };
}
