import type { ComponentType, SVGProps } from 'react';

/**
 * The icons of the tech event that `@plone/icons` does not have. They follow
 * its style: a 24 by 24 grid, one filled path that takes the current colour,
 * and no stroke. They are drawn for this add-on, and their keys are the ones
 * of `@plone-collective/techevent` (`CONTENT_ICON_KEYS`, `SLOT_CATEGORY_ICON_KEYS`).
 */

export type ContentIconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/**
 * An icon made of one filled path.
 *
 * @param d - The path data, on the 24 by 24 grid.
 * @param fillRule - `evenodd` to draw the holes of a shape, as a ring does.
 * @returns The icon component.
 */
function glyph(
  d: string,
  fillRule: 'evenodd' | 'nonzero' = 'nonzero',
): ContentIconComponent {
  const Icon: ContentIconComponent = (props) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="currentColor"
      focusable="false"
      aria-hidden="true"
      {...props}
    >
      <path fillRule={fillRule} d={d} />
    </svg>
  );
  return Icon;
}

/** Clock: a slot, and the time it runs. */
export const ClockIcon = glyph(
  'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-1 3h2v5.2l3.2 1.9-1 1.7L11 13V7Z',
  'evenodd',
);

/** Coffee cup: a coffee break. */
export const CoffeeIcon = glyph(
  'M4 8h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6V8Zm13 1h2a2 2 0 0 1 0 4h-2V9ZM8 2h1.5v3H8V2Zm4 0h1.5v3H12V2Zm-4 3h1.5v1H8V5Zm4 0h1.5v1H12V5Z',
  'evenodd',
);

/** Two people: a meeting, or an open space. */
export const MeetingIcon = glyph(
  'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm8 0a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2H2Zm12 0v-2a4 4 0 0 0-1.5-3.1A4 4 0 0 1 22 18v2h-8Z',
);

/** Microphone: a talk. */
export const MicrophoneIcon = glyph(
  'M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3Zm-7 9a1 1 0 0 1 2 0 5 5 0 0 0 10 0 1 1 0 1 1 2 0 7 7 0 0 1-6 6.9V22h-2v-4.1A7 7 0 0 1 5 11Z',
);

/** A star: a keynote. */
export const StarIcon = glyph(
  'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1L12 2Z',
);

/** A graduation cap: a training. */
export const TrainingIcon = glyph(
  'M12 4 1 9l11 5 9-4.1V16h2V9L12 4Zm-6 9.2V17c0 1.7 2.7 3 6 3s6-1.3 6-3v-3.8L12 17l-6-3.8Z',
);

/** Two play triangles: lightning talks, one after another. */
export const FastForwardIcon = glyph('M3 6l8 6-8 6V6Zm9 0l8 6-8 6V6Z');

/** Four squares: a showcase of sponsors. */
export const ShowcaseIcon = glyph(
  'M3 3h8v8H3V3Zm10 0h8v8h-8V3ZM3 13h8v8H3v-8Zm10 0h8v8h-8v-8Z',
);

/** A trophy: a sponsor level. */
export const TrophyIcon = glyph(
  'M6 3h12v3h3v2a5 5 0 0 1-4.5 5A6 6 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A6 6 0 0 1 7.5 13 5 5 0 0 1 3 8V6h3V3Zm-1 5H5a3 3 0 0 0 2 2.8V8Zm10 0v2.8A3 3 0 0 0 19 8h-2Z',
  'evenodd',
);

/** A heart: a sponsor. */
export const HeartIcon = glyph(
  'M12 21l-1.4-1.3C5.4 15.1 2 12 2 8.2 2 5.1 4.4 3 7.5 3c1.7 0 3.4.8 4.5 2.1C13.1 3.8 14.8 3 16.5 3 19.6 3 22 5.1 22 8.2c0 3.8-3.4 6.9-8.6 11.5L12 21Z',
);

/** Three people: a group of attendees. */
export const GroupIcon = glyph(
  'M12 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-6 1a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Zm12 0a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM12 13c-3.3 0-6 1.8-6 4v3h12v-3c0-2.2-2.7-4-6-4Zm-7.5 1.2C3.6 14.3 2 15 2 16.5V19h3.5v-2.6c0-.9.2-1.6.5-2.2Zm15 0c.3.6.5 1.3.5 2.2V19H22v-2.5c0-1.5-1.6-2.2-2.5-2.3Z',
);

/** A ticket: a registration ticket. */
export const TicketIcon = glyph(
  'M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4V6Zm12 2v8h2V8h-2Z',
  'evenodd',
);

/**
 * A fingerprint: the registration slot category. Broken ridges, each with its
 * own gap, so it reads as a fingerprint rather than a signal.
 */
export const FingerPrintIcon = glyph(
  'M7 21.59A10 10.5 0 1 1 8.58 22.37L9.08 21A8.55 9.05 0 1 0 7.73 20.34ZM5.33 16.5A7.7 8 0 1 1 15.85 19.43L15.12 18.17A6.25 6.55 0 1 0 6.59 15.77ZM10.15 17.76A5.4 5.6 0 1 1 17.4 12.5L15.95 12.5A3.95 4.15 0 1 0 10.65 16.4ZM8.95 13.07A3.1 3.3 0 1 1 13.06 15.6L12.56 14.24A1.65 1.85 0 1 0 10.38 12.82Z',
  'evenodd',
);

/** A camera: the photo slot category. */
export const CameraIcon = glyph(
  'M9 4 7.5 6H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-3.5L15 4H9Zm3 5a4 4 0 1 1 0 8 4 4 0 0 1 0-8Z',
  'evenodd',
);

/** Fork and knife: the lunch slot category. */
export const LunchIcon = glyph(
  'M6 2h2v7h1.5V2H11v7h1.5V2H14v8a3 3 0 0 1-2 2.8V22h-2v-9.2A3 3 0 0 1 8 10V2H6Zm13 0c2 0 3 2 3 5v3h-2v-3h-1v12h-2V2h2Z',
);

/** A mug of beer: the party slot category. */
export const BeerIcon = glyph(
  'M4 3h11v4H4V3Zm0 4h11v14H4V7Zm11 2h2.5a3 3 0 0 1 0 6H15v-2h2.5a1 1 0 0 0 0-2H15V9Z',
);

/**
 * The drawn icons by their icon key, the ones the `@plone/icons` set lacks.
 */
export const DRAWN_ICONS: Record<string, ContentIconComponent> = {
  clock: ClockIcon,
  coffee: CoffeeIcon,
  meeting: MeetingIcon,
  microphone: MicrophoneIcon,
  star: StarIcon,
  training: TrainingIcon,
  'fast-forward': FastForwardIcon,
  showcase: ShowcaseIcon,
  trophy: TrophyIcon,
  heart: HeartIcon,
  group: GroupIcon,
  ticket: TicketIcon,
  'finger-print': FingerPrintIcon,
  camera: CameraIcon,
  lunch: LunchIcon,
  beer: BeerIcon,
};
