import type { ScheduleRoom, ScheduleSlot } from '../types/schedule';

/** Room id the backend uses for slots without a room. */
export const ALL_ROOMS = '_all_';

/** The rooms that get a column header: all but the "every room" entry. */
export function getDayRooms(rooms: ScheduleRoom[]): ScheduleRoom[] {
  return rooms.filter(([id]) => id !== ALL_ROOMS);
}

/** Portal types that are slots, not sessions, in the backend. */
export const SLOT_TYPES = ['Slot', 'Break', 'Meeting'];

/** Whether the slot is shown as a session rather than a plain slot. */
export function isSessionSlot(slot: ScheduleSlot): boolean {
  return !SLOT_TYPES.includes(slot['@type']);
}

/**
 * The endpoint that lists the days and the slots of an event.
 *
 * @param eventRoot - The URL of the event root.
 * @returns The `@schedule` URL of the event.
 */
export function scheduleEndpoint(eventRoot: string): string {
  return `${eventRoot.replace(/\/+$/, '')}/@schedule`;
}

/**
 * The days that a schedule shows: all of them, or the ones of `filterByDay`,
 * as `YYYY-MM-DD` dates.
 *
 * @param days - The days of the schedule, each with its `id` as a date.
 * @param filterByDay - The dates to show. An empty list shows every day.
 * @returns The days to show, in their order.
 */
export function filterScheduleDays<T extends { id: string }>(
  days: T[] | null | undefined,
  filterByDay: string[] | null | undefined,
): T[] {
  const all = days ?? [];
  if (!filterByDay || filterByDay.length === 0) {
    return all;
  }
  return all.filter((day) => filterByDay.includes(day.id.slice(0, 10)));
}
