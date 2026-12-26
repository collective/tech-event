import type { BlockViewProps } from '@plone/types';
import type {
  AttendeeItem,
  AttendeesListing,
  Registration,
  RegistrationStatus,
  Ticket,
} from '@plone-collective/techevent/types/registration';
import type {
  DaySchedule,
  ScheduleSlot,
} from '@plone-collective/techevent/types/schedule';
import type {
  SponsorInfo,
  SponsorLevel,
  SponsorsLevels,
} from '@plone-collective/techevent/types/sponsors';
import {
  EVENT_ROOT,
  eventSettingsBehavior,
} from '../components/Views/fixtures';

/*
 * The data of the blocks, the registration and the widgets. The URLs are the
 * ones of the site and the event of the stories (see `setup.ts`): a story has
 * no backend, so its images are inline, and its requests are answered from
 * the `api` parameter, with these bodies.
 */

/** A picture as an inline SVG, so no story loads an image from the network. */
function picture(label: string, fill: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="120" viewBox="0 0 240 120"><rect width="240" height="120" fill="${fill}"/><text x="120" y="68" font-family="sans-serif" font-size="26" text-anchor="middle" fill="#1d2b3a">${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** The logo of a sponsor, as an image field's download. */
export const LOGO_URL = picture('ACME', '#e8f0fe');
/** The picture of a presenter. */
export const PHOTO_URL = picture('AL', '#fde8d7');

/**
 * The props of a block story: the ones the block reads, which the Aurora app
 * gives it with the rest (the block's form data, the page it sits in). The
 * story gives what it reads, and the types of the app's props stay out of it.
 *
 * @param props - The props the block reads.
 * @returns The props, as the story's args.
 */
export function blockProps(props: Record<string, unknown>): Partial<BlockViewProps> {
  return props as Partial<BlockViewProps>;
}

/** The properties of the event page that the blocks are placed in. */
export const EVENT_PROPERTIES = {
  '@id': EVENT_ROOT,
  '@type': 'Document',
  '@components': {
    inherit: { 'collective.techevent.event_settings': eventSettingsBehavior },
  },
} as const;

/** The answer of the schedule, the days of the event. */
const slot = (
  overrides: Record<string, unknown>,
): ScheduleSlot =>
  ({
    '@id': `${EVENT_ROOT}/programme/${overrides.UID}`,
    '@type': 'Talk',
    UID: 'uid',
    title: 'Talk',
    description: '',
    review_state: 'published',
    start: '2026-10-13T09:00:00-03:00',
    end: '2026-10-13T09:30:00-03:00',
    room: [],
    session_audience: [],
    session_duration: [],
    session_level: [],
    session_track: [],
    presenters: [],
    gridRow: 'time-0900 / time-0930',
    gridColumn: 'room-1',
    gridHeight: 2,
    ...overrides,
  }) as unknown as ScheduleSlot;

export const SCHEDULE_DAYS: DaySchedule[] = [
  {
    id: '2026-10-13',
    rooms: [
      ['room-1', 'Main room'],
      ['room-2', 'Workshop room'],
    ],
    items: [
      slot({
        UID: 'opening',
        title: 'Opening keynote',
        description: 'Welcome to the event',
        session_track: [
          { id: 'plone', token: 'plone', title: 'Plone', color: '#0000ff' },
        ],
        presenters: [{ '@id': `${EVENT_ROOT}/presenters/ada`, title: 'Ada Lovelace' }],
        gridRow: 'time-0900 / time-1000',
        gridColumn: 'room-1',
        gridHeight: 4,
      }),
      slot({
        UID: 'volto',
        title: 'Building with Volto',
        session_audience: [
          { id: 'developers', token: 'developers', title: 'Developers', color: '#ff0000' },
        ],
        session_level: [
          { id: 'beginner', token: 'beginner', title: 'Beginner', color: '#00ff00' },
        ],
        presenters: [{ '@id': `${EVENT_ROOT}/presenters/grace`, title: 'Grace Hopper' }],
        gridRow: 'time-1000 / time-1030',
        gridColumn: 'room-2',
        gridHeight: 2,
      }),
      slot({
        '@type': 'Break',
        UID: 'coffee',
        title: 'Coffee break',
        gridRow: 'time-1000 / time-1030',
        gridColumn: 'room-all',
        gridHeight: 2,
      }),
    ],
  },
  {
    id: '2026-10-14',
    rooms: [['room-1', 'Main room']],
    items: [
      slot({
        UID: 'testing',
        title: 'Testing with Vitest',
        start: '2026-10-14T14:00:00-03:00',
        end: '2026-10-14T15:00:00-03:00',
        session_track: [
          { id: 'plone', token: 'plone', title: 'Plone', color: '#0000ff' },
        ],
        gridRow: 'time-1400 / time-1500',
        gridColumn: 'room-1',
        gridHeight: 4,
      }),
    ],
  },
];

/** The ticket of the early birds, and the regular one. */
export const EARLY_TICKET: Ticket = {
  UID: 'ticket-early',
  title: 'Early bird',
  description: 'Until the end of August',
  admission: true,
};
export const REGULAR_TICKET: Ticket = {
  UID: 'ticket-regular',
  title: 'Regular',
  description: '',
  admission: true,
};

const CLOSES_AT = '2026-09-30T23:59:00-03:00';

/** The registration of Ada, pending the confirmation of the organizers. */
export const ADA_REGISTRATION: Registration = {
  '@id': `${EVENT_ROOT}/attendees/ada`,
  code: 'ABC123',
  state: 'pending',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: true,
  ticket: EARLY_TICKET,
};

/** The status of the event while its registration is open, for a visitor. */
export const OPEN_STATUS: RegistrationStatus = {
  '@id': EVENT_ROOT,
  state: 'open',
  open: true,
  closes_at: CLOSES_AT,
  expired: false,
  allow_anonymous_registration: true,
  registration_confirmation: 'email',
  requires_ticket: true,
  tickets: [EARLY_TICKET, REGULAR_TICKET],
  registration: null,
  defaults: { first_name: '', last_name: '', email: '' },
};

/** The status of the event once the registration has closed. */
export const CLOSED_STATUS: RegistrationStatus = {
  ...OPEN_STATUS,
  state: 'closed',
  open: false,
  expired: true,
  closes_at: '2026-06-01T23:59:00-03:00',
  tickets: [],
  requires_ticket: false,
};

/** The Attendees container of the event, with its registrations. */
export const ATTENDEES: AttendeesListing = {
  ...OPEN_STATUS,
  '@id': `${EVENT_ROOT}/attendees`,
  items: [
    {
      ...ADA_REGISTRATION,
      title: 'Ada Lovelace',
      UID: 'uid-ada',
    } as AttendeeItem,
    {
      '@id': `${EVENT_ROOT}/attendees/grace`,
      code: 'DEF456',
      state: 'registered',
      first_name: 'Grace',
      last_name: 'Hopper',
      email: 'grace@example.org',
      email_verified: true,
      ticket: REGULAR_TICKET,
      title: 'Grace Hopper',
      UID: 'uid-grace',
    },
    {
      '@id': `${EVENT_ROOT}/attendees/alan`,
      code: 'GHI789',
      state: 'attended',
      first_name: 'Alan',
      last_name: 'Turing',
      email: 'alan@example.org',
      email_verified: false,
      ticket: EARLY_TICKET,
      title: 'Alan Turing',
      UID: 'uid-alan',
    },
  ],
  items_total: 3,
  counts: { pending: 1, registered: 1, attended: 1, cancelled: 0 },
  can_review: true,
};

/** The sponsors of an event, with one level that has none. */
const sponsor = (title: string, description: string): SponsorInfo =>
  ({
    '@id': `${EVENT_ROOT}/sponsors/${title.toLowerCase()}`,
    '@type': 'Sponsor',
    title,
    head_title: '',
    description,
    image_field: 'image',
    image_scales: {
      image: [
        {
          download: LOGO_URL,
          width: 240,
          height: 120,
          'content-type': 'image/svg+xml',
          scales: { preview: { download: LOGO_URL } },
        },
      ],
    },
    level: 'gold',
    nav_title: title,
    review_state: 'published',
  }) as unknown as SponsorInfo;

const level = (
  id: string,
  title: string,
  items: SponsorInfo[],
  price = '',
): SponsorLevel => ({
  '@id': `${EVENT_ROOT}/sponsors#${id}`,
  id,
  title,
  items,
  has_sponsors: items.length > 0,
  exclude_from_nav: false,
  price,
  image_scales: null,
});

/** The levels of the sponsors, and the benefits of each one. */
export const SPONSORS: SponsorsLevels = {
  '@id': `${EVENT_ROOT}/@sponsors`,
  items: [
    level(
      'gold',
      'Gold',
      [
        sponsor('Acme', 'Makers of tools'),
        sponsor('Initech', 'Software for offices'),
      ],
      'USD 500',
    ),
    level('silver', 'Silver', [sponsor('Globex', 'Plant safety')]),
    level('bronze', 'Bronze', []),
  ],
  benefits: [
    {
      id: 'booth',
      title: 'Booth',
      description: 'A space in the expo hall',
      levels: { gold: 'Large', silver: 'Small', bronze: '' },
    },
    {
      id: 'logo',
      title: 'Logo on the site',
      description: 'The logo in the sponsors page',
      levels: { gold: '', silver: '', bronze: '' },
    },
    {
      id: 'talk',
      title: 'A talk slot',
      description: '',
      levels: { gold: '20 minutes' },
    },
  ],
};
