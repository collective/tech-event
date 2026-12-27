/** Two people: a meeting, and any group. */
const PEOPLE =
  'M9 11a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M3 20a6 6 0 0 1 12 0 M16 5.5a3 3 0 0 1 0 5.5 M17 14.5a6 6 0 0 1 4 5.5';

/**
 * The drawing of each icon, for both add-ons: the `d` of one SVG path. It is
 * drawn on a grid of 24 by 24, as a line of `ICON_STROKE_WIDTH` with round
 * caps and joins, and without a fill.
 *
 * The first group has the keys of `helpers/icons`, the second the other icons
 * of the interface.
 */
export const ICON_PATHS = {
  // The content types and the slot categories
  beer: 'M5 8h10v12H5z M15 10h2a2.5 2.5 0 0 1 2.5 2.5v2A2.5 2.5 0 0 1 17 17h-2 M5 8a2.5 2.5 0 0 1 2-4a3.5 3.5 0 0 1 6 0a2.5 2.5 0 0 1 2 4 M8.5 11.5v5 M11.5 11.5v5',
  calendar: 'M5 6h14v14H5z M5 10h14 M9 3v4 M15 3v4',
  camera:
    'M4 8h3.5L9 5.5h6L16.5 8H20v11H4z M12 10.5a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  clock: 'M12 7v5l3 2 M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18',
  coffee:
    'M5 9h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z M16 10h1.5a2.5 2.5 0 0 1 0 5H16 M8.5 3.5v2 M12.5 3.5v2',
  event: 'M5 6h14v14H5z M5 10h14 M9 3v4 M15 3v4 M9 15l2 2 4-4',
  // A bolt, for the lightning talks
  'fast-forward': 'M13 3L5 14h6l-1 7 8-11h-6z',
  // A badge, for the registration
  'finger-print': 'M5 6h14v14H5z M9 3v5 M15 3v5 M9 14h6',
  group: PEOPLE,
  heart: 'M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.4-7 10-7 10z',
  home: 'M4 11l8-7 8 7 M6 9.5V20h12V9.5 M10 20v-6h4v6',
  lunch:
    'M7 3v18 M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3 M17 21V3c-2.5 1-3.5 4-3.5 7.5V13H17',
  map: 'M9 4L4 6v14l5-2 6 2 5-2V4l-5 2z M9 4v14 M15 6v14',
  meeting: PEOPLE,
  microphone:
    'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v4 M9 21h6',
  showcase:
    'M4 4h6.5v6.5H4z M13.5 4H20v6.5h-6.5z M4 13.5h6.5V20H4z M13.5 13.5H20V20h-6.5z',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9L3.5 9.7l5.9-.8z',
  ticket:
    'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z M14 7v2 M14 11v2 M14 15v2',
  training:
    'M3 9l9-4 9 4-9 4-9-4z M7 11v5c0 1.2 2.5 2.5 5 2.5s5-1.3 5-2.5v-5 M21 9v6',
  trophy:
    'M8 4h8v6a4 4 0 0 1-8 0z M8 6H5v1a3 3 0 0 0 3 3 M16 6h3v1a3 3 0 0 1-3 3 M12 14v6 M8.5 20h7',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8z M5 20a7 7 0 0 1 14 0',

  // The interface
  audience: PEOPLE,
  check: 'M5 12.5l4.5 4.5L19 7.5',
  chevron: 'M6 9l6 6 6-6',
  cross: 'M6 6l12 12 M18 6L6 18',
  drag: 'M9 6v.5 M9 12v.5 M9 18v.5 M15 6v.5 M15 12v.5 M15 18v.5',
  external: 'M10 5H5v14h14v-5 M14 4h6v6 M20 4l-9 9',
  file: 'M6 3h8l4 4v14H6z M14 3v4h4',
  // The place of a photo that a person doesn't have
  initials:
    'M4 4h16v16H4z M12 13a3 3 0 1 0 0-6a3 3 0 0 0 0 6z M6.5 20a5.5 5.5 0 0 1 11 0',
  language:
    'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M3 12h18 M12 3c3 3 3 15 0 18 M12 3c-3 3-3 15 0 18',
  level: 'M6 20v-5 M12 20V10 M18 20V4',
  link: 'M10 14a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7L12 7 M14 10a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7L12 17',
  mail: 'M4 6h16v12H4z M4 7l8 6 8-6',
  pin: 'M12 21c4-5 6-8 6-11a6 6 0 1 0-12 0c0 3 2 6 6 11z M12 8a2 2 0 1 0 0 4a2 2 0 1 0 0-4',
  play: 'M8 5l11 7-11 7z',
  plus: 'M12 5v14 M5 12h14',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14 M16 16l5 5',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  warning: 'M12 4l9 16H3z M12 10v4 M12 17v.5',
} as const;

/** The key of an icon that both add-ons draw. */
export type IconName = keyof typeof ICON_PATHS;

/** The width of the line of an icon, on its grid of 24 by 24. */
export const ICON_STROKE_WIDTH = 1.75;

/**
 * The drawing of an icon.
 *
 * @param name - The key of the icon, such as `clock`.
 * @returns The `d` of its path. An unknown key gives the clock, as a slot has.
 */
export function iconPath(name: string): string {
  return Object.hasOwn(ICON_PATHS, name)
    ? ICON_PATHS[name as IconName]
    : ICON_PATHS.clock;
}
