/**
 * The icon keys of the tech event. Each frontend maps a key to its own icon:
 * the Volto add-on to its SVG files, the Aurora add-on to its Plone icons.
 */

/** Icon key of each content type of the add-on, keyed by portal type. */
export const CONTENT_ICON_KEYS: Record<string, string> = {
  'Tech Event': 'event',
  Schedule: 'calendar',
  Slot: 'clock',
  Break: 'coffee',
  Meeting: 'meeting',
  OpenSpace: 'meeting',
  Talk: 'microphone',
  Keynote: 'star',
  Training: 'training',
  LightningTalks: 'fast-forward',
  Presenter: 'user',
  Venue: 'home',
  Room: 'map',
  SponsorsDB: 'showcase',
  SponsorLevel: 'trophy',
  Sponsor: 'heart',
  Attendees: 'group',
  Attendee: 'user',
  Ticket: 'ticket',
};

/**
 * Icon key of the slot categories that mean more than their content type.
 *
 * The generic categories (`slot`, `activity`) are left out on purpose: those
 * slots show the icon of their type.
 */
export const SLOT_CATEGORY_ICON_KEYS: Record<string, string> = {
  registration: 'finger-print',
  meeting: 'meeting',
  photo: 'camera',
  'coffee-break': 'coffee',
  lunch: 'lunch',
  party: 'beer',
};

export interface IconSlot {
  '@type'?: string;
  slot_category?: string | null;
}

/**
 * The icon key of a schedule slot: its category first, then its type.
 *
 * @param slot - The slot, with its type and its category.
 * @returns The icon key, such as `clock`.
 */
export function slotIconKey(slot: IconSlot): string {
  const category = slot.slot_category;
  if (category && SLOT_CATEGORY_ICON_KEYS[category]) {
    return SLOT_CATEGORY_ICON_KEYS[category];
  }
  return CONTENT_ICON_KEYS[slot['@type'] ?? ''] ?? CONTENT_ICON_KEYS.Slot;
}
