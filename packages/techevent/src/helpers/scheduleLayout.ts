// The built file imports its siblings with the extension an ES module needs.
// eslint-disable-next-line import/no-unresolved
import { slotIconKey } from './icons.js';
// eslint-disable-next-line import/no-unresolved
import { getDayRooms, isSessionSlot } from './schedule.js';
import type {
  DaySchedule,
  ScheduleRoom,
  ScheduleSlot,
} from '../types/schedule';

/** The number of rooms in a day from which the room filter shows. */
export const ROOM_FILTER_MIN = 4;

/** The minutes a slot without a usable end takes in the grid. */
const FALLBACK_MINUTES = 15;

/**
 * How much a tile can show, from its duration: `xs` up to 20 minutes, `s` up
 * to 40, `m` below an hour, and `l` from there.
 */
export type TileDensity = 'xs' | 's' | 'm' | 'l';

/** What a tile looks like: one variant per kind of slot. */
export type TileVariant =
  | 'talk'
  | 'keynote'
  | 'training'
  | 'openspace'
  | 'lightning'
  | 'break'
  | 'meeting'
  | 'slot';

const VARIANTS: Record<string, TileVariant> = {
  Keynote: 'keynote',
  Training: 'training',
  OpenSpace: 'openspace',
  LightningTalks: 'lightning',
  Break: 'break',
  Meeting: 'meeting',
  Slot: 'slot',
};

/** The start time of one or more slots, for the time column. */
export interface LayoutTime {
  kind: 'time';
  key: string;
  start: string;
  gridRow: string;
  gridColumn: string;
}

/** A slot placed in the grid. */
export interface LayoutCell {
  kind: 'slot';
  key: string;
  slot: ScheduleSlot;
  variant: TileVariant;
  density: TileDensity;
  /** Duration in minutes. */
  minutes: number;
  icon: string;
  isSession: boolean;
  /** Whether the slot covers more than one room. */
  isWide: boolean;
  gridRow: string;
  gridColumn: string;
}

export interface LayoutRoom {
  id: string;
  label: string;
  gridColumn: string;
}

export interface DayLayout {
  rooms: LayoutRoom[];
  /** Times and slots in reading order, for the grid and for the list. */
  entries: (LayoutTime | LayoutCell)[];
  gridTemplateColumns: string;
  gridTemplateRows: string;
  /** The width under which the rooms scroll instead of getting narrower. */
  minWidth: string;
  /** Whether the sessions of the day are in more than one language. */
  isMultilingual: boolean;
}

interface Placed {
  slot: ScheduleSlot;
  from: number;
  to: number;
  /** First and last room (inclusive), as indexes of the visible rooms. */
  first: number;
  last: number;
  lane: number;
  shared: boolean;
}

/** A slot whose place in the rooms isn't settled yet. */
type Timed = Pick<Placed, 'slot' | 'from' | 'to'>;

const overlaps = (a: Timed, b: Timed): boolean =>
  a.from < b.to && a.to > b.from;

/** The density of a tile that lasts `minutes`. */
export function tileDensity(minutes: number): TileDensity {
  if (minutes <= 20) return 'xs';
  if (minutes <= 40) return 's';
  return minutes < 60 ? 'm' : 'l';
}

/** The look of a slot, from its portal type. An unknown type is a talk. */
export function tileVariant(portalType: string): TileVariant {
  return VARIANTS[portalType] ?? 'talk';
}

/** A duration as `45 min`, `1h` or `3h30`. */
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours}h` : `${hours}h${String(rest).padStart(2, '0')}`;
}

/**
 * The weekday and the date of a day of the schedule, for its tab.
 *
 * @param dayId - The day, as `YYYY-MM-DD`.
 * @param locale - The locale of the page.
 */
export function formatDay(
  dayId: string,
  locale: string,
): { weekday: string; date: string } {
  const date = new Date(`${dayId.slice(0, 10)}T12:00:00Z`);
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', ...options }).format(
      date,
    );
  return {
    weekday: format({ weekday: 'short' }),
    date: format({ day: 'numeric', month: 'short' }),
  };
}

/**
 * A day of the schedule with its full date, such as "Thursday 31 July 2025",
 * for the settings that list the days. The day has no time, so it is written in
 * UTC: in a time zone of the Americas it would be the day before.
 *
 * @param dayId - The day, as `YYYY-MM-DD`.
 * @param locale - The locale of the interface.
 * @returns The date, or the value itself when it isn't a date.
 */
export function formatFullDay(dayId: string, locale: string): string {
  const date = new Date(`${dayId.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dayId;
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    dateStyle: 'full',
  }).format(date);
}

/** The language token of a session, such as `pt-br`, or an empty string. */
export function slotLanguage(slot: ScheduleSlot): string {
  const value = slot.session_language;
  const language = Array.isArray(value) ? value[0] : value;
  if (!language) return '';
  return typeof language === 'string' ? language : language.token ?? '';
}

/**
 * The index of the room of a slot, or -1 when it's for every room. The room
 * token decides; `gridColumn` is only read when the token isn't in the day.
 */
function roomIndex(slot: ScheduleSlot, rooms: ScheduleRoom[]): number {
  if (slot['@type'] === 'Keynote') return -1;
  const token = (slot.room?.[0] as { token?: string } | undefined)?.token;
  const byToken = rooms.findIndex(([id]) => id === token);
  if (byToken >= 0) return byToken;
  const column = slot.gridColumn ?? '';
  if (column.includes('room-all')) return -1;
  const byColumn = column.match(/room-(\d+)/);
  return byColumn ? Math.min(Number(byColumn[1]) - 1, rooms.length - 1) : -1;
}

/** The first longest run of `true`, as `[first, last]`, or null. */
function longestRun(free: boolean[]): [number, number] | null {
  let best: [number, number] | null = null;
  let start = -1;
  [...free, false].forEach((isFree, index) => {
    if (isFree && start < 0) start = index;
    if (!isFree && start >= 0) {
      if (!best || index - start > best[1] - best[0] + 1) {
        best = [start, index - 1];
      }
      start = -1;
    }
  });
  return best;
}

/**
 * Lays out one day as a grid: a time column, then the rooms.
 *
 * There is a row between every two moments at which a slot starts or ends,
 * at least as tall as its minutes. So the height of a slot follows its
 * duration, to the minute, and a row only grows when a tile needs more space
 * for its text; the slots at the same time in the other rooms grow with it.
 *
 * A slot for every room covers the rooms that are free at its time, so it
 * never hides a session. Slots at the same time in the same room share it.
 *
 * @param day - The day, as the `@schedule` service returns it.
 * @param selectedRooms - The ids of the rooms to show; empty shows them all.
 * @returns The rooms, the placed times and slots, and the grid tracks.
 */
export function layoutDay(
  day: DaySchedule,
  selectedRooms: string[] = [],
): DayLayout {
  const allRooms = getDayRooms(day.rooms);
  const selected = allRooms.filter(([id]) => selectedRooms.includes(id));
  // A day without rooms still needs a column for its slots.
  const rooms = selected.length > 0 ? selected : allRooms;
  const columnCount = Math.max(rooms.length, 1);

  const forEveryRoom: Timed[] = [];
  const placed: Placed[] = [];
  day.items.forEach((slot) => {
    const from = Date.parse(slot.start ?? '') / 60000;
    if (Number.isNaN(from)) return;
    const end = Date.parse(slot.end ?? '') / 60000;
    const to = end > from ? end : from + FALLBACK_MINUTES;
    const index = roomIndex(slot, allRooms);
    if (index < 0) {
      forEveryRoom.push({ slot, from, to });
      return;
    }
    const room = rooms.indexOf(allRooms[index]);
    if (room >= 0) {
      placed.push({
        slot,
        from,
        to,
        first: room,
        last: room,
        lane: 0,
        shared: false,
      });
    }
  });

  forEveryRoom.forEach((item) => {
    const free = Array.from(
      { length: columnCount },
      (_, room) =>
        !placed.some(
          (other) =>
            room >= other.first && room <= other.last && overlaps(item, other),
        ),
    );
    const [first, last] = longestRun(free) ?? [0, 0];
    placed.push({ ...item, first, last, lane: 0, shared: false });
  });
  placed.sort((a, b) => a.from - b.from || a.first - b.first);

  // Slots at the same time in one room take a lane each.
  const lanes = Array.from({ length: columnCount }, () => 1);
  placed.forEach((item, index) => {
    const before = placed
      .slice(0, index)
      .filter(
        (other) =>
          other.first <= item.last &&
          other.last >= item.first &&
          overlaps(item, other),
      );
    if (before.length === 0) return;
    while (before.some((other) => other.lane === item.lane)) item.lane += 1;
    item.shared = true;
    before.forEach((other) => {
      other.shared = true;
    });
    lanes[item.first] = Math.max(lanes[item.first], item.lane + 1);
  });

  // Grid lines: 1 is the time column, and the first room starts at 2.
  const roomLines = [2];
  lanes.forEach((count, room) => roomLines.push(roomLines[room] + count));

  const moments = Array.from(
    new Set(placed.flatMap(({ from, to }) => [from, to])),
  ).sort((a, b) => a - b);
  const rowLine = (moment: number) => moments.indexOf(moment) + 1;

  const seen = new Set<number>();
  const entries = placed.flatMap((item): (LayoutTime | LayoutCell)[] => {
    const { slot, from, to, first, last, lane, shared } = item;
    const minutes = to - from;
    const columns = shared
      ? [roomLines[first] + lane, roomLines[first] + lane + 1]
      : [roomLines[first], roomLines[last + 1]];
    const cell: LayoutCell = {
      kind: 'slot',
      // A training split around a break gives two slots with the same UID.
      key: `${slot.UID}-${slot.start}`,
      slot,
      variant: tileVariant(slot['@type']),
      density: tileDensity(minutes),
      minutes,
      icon: slotIconKey(slot),
      isSession: isSessionSlot(slot),
      isWide: !shared && last > first,
      gridRow: `${rowLine(from)} / ${rowLine(to)}`,
      gridColumn: columns.join(' / '),
    };
    if (seen.has(from)) return [cell];
    seen.add(from);
    return [
      {
        kind: 'time',
        key: `time-${slot.start}`,
        start: slot.start ?? '',
        gridRow: String(rowLine(from)),
        gridColumn: '1 / -1',
      },
      cell,
    ];
  });

  const languages = new Set(
    placed.map(({ slot }) => slotLanguage(slot)).filter(Boolean),
  );

  const trackCount = roomLines[columnCount] - 2;

  return {
    rooms: rooms.map(([id, label], room) => ({
      id,
      label: label || id,
      gridColumn: `${roomLines[room]} / ${roomLines[room + 1]}`,
    })),
    entries,
    gridTemplateColumns: [
      'var(--schedule-times-width)',
      ...lanes.flatMap((count) =>
        Array.from({ length: count }, () =>
          count === 1
            ? 'minmax(var(--schedule-room-min-width), 1fr)'
            : `minmax(calc(var(--schedule-room-min-width) / ${count}), ${1 / count}fr)`,
        ),
      ),
    ].join(' '),
    gridTemplateRows: moments
      .slice(1)
      .map(
        (moment, index) =>
          `minmax(calc(${moment - moments[index]} * var(--schedule-minute)), auto)`,
      )
      .join(' '),
    minWidth: `calc(var(--schedule-times-width) + ${columnCount} * var(--schedule-room-min-width) + ${trackCount} * var(--schedule-column-gap))`,
    isMultilingual: languages.size > 1,
  };
}

/**
 * The room filter after a click on a room. An empty list means every room, so
 * selecting the last one that was missing gives an empty list too.
 *
 * @param selected - The ids of the selected rooms.
 * @param room - The id of the room that was clicked.
 * @param rooms - The ids of the rooms of the day.
 */
export function toggleRoom(
  selected: string[],
  room: string,
  rooms: string[],
): string[] {
  const current = selected.filter((id) => rooms.includes(id));
  const next = current.includes(room)
    ? current.filter((id) => id !== room)
    : [...current, room];
  return next.length === rooms.length ? [] : next;
}

/**
 * The tab that a key moves to, as the ARIA tabs pattern sets it, or null when
 * the key does nothing.
 */
export function tabFromKey(
  key: string,
  index: number,
  count: number,
): number | null {
  switch (key) {
    case 'ArrowRight':
      return (index + 1) % count;
    case 'ArrowLeft':
      return (index - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
