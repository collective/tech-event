import type {
  BrainSessionInfo,
  ScheduleInfo,
} from '@plone-collective/techevent/types/schedule';
import type { EventSettingsBehavior } from '@plone-collective/techevent/types/eventSettings';
import type {
  PresenterActivityGroup,
  PresenterItem,
  SessionContent,
  SponsorContent,
} from './types';

/** The event root that the content of the fixtures inherits its settings from. */
export const EVENT_ROOT = 'http://localhost:8080/Plone/event';

/** The event settings behavior, with a color for each term of the vocabularies. */
export const eventSettingsBehavior = {
  from: { '@id': EVENT_ROOT, title: 'Event' },
  data: {
    audience: [
      {
        id: 'developers',
        token: 'developers',
        title: 'Developers',
        color: '#ff0000',
      },
    ],
    levels: [
      {
        id: 'beginner',
        token: 'beginner',
        title: 'Beginner',
        color: '#00ff00',
      },
    ],
    tracks: [{ id: 'plone', token: 'plone', title: 'Plone', color: '#0000ff' }],
  },
} as unknown as EventSettingsBehavior;

/** The components of a content item that inherits the event settings. */
export const withEventSettings = {
  '@components': {
    inherit: { 'collective.techevent.event_settings': eventSettingsBehavior },
  },
};

export const ADA_URL = `${EVENT_ROOT}/presenters/ada`;

/** A presenter, with its categories, biography, networks and activities. */
export const presenterAda = {
  '@id': ADA_URL,
  '@type': 'Presenter',
  id: 'ada',
  title: 'Ada Lovelace',
  description: 'Mathematician\nWriter of the first program',
  categories: [{ token: 'speaker', title: 'Speaker' }, 'pf-member'],
  text: {
    'content-type': 'text/html',
    data: '<p>She wrote the first program.</p>',
    encoding: 'utf-8',
  },
  social_links: [
    {
      '@id': `${EVENT_ROOT}/presenters/ada/github`,
      id: 'github',
      title: 'GitHub',
      href: [{ '@id': 'https://github.com/ada', title: 'GitHub' }],
    },
    {
      '@id': `${EVENT_ROOT}/presenters/ada/empty`,
      id: 'empty',
      title: 'Empty',
      href: [],
    },
  ],
  image: null,
  activities: [],
} as unknown as PresenterItem;

/** A session that a presenter gives, as a catalog brain. */
export const sessionTalk = {
  '@id': `${EVENT_ROOT}/day-1/building-with-volto`,
  '@type': 'Talk',
  UID: 'talk-1',
  title: 'Building with Volto',
  description: 'A tour of the frontend',
  review_state: 'published',
  start: '2026-10-13T12:00:00-03:00',
  end: '2026-10-13T13:00:00-03:00',
  room: [{ '@id': `${EVENT_ROOT}/rooms/main`, title: 'Main room' }],
  session_audience: [
    {
      id: 'developers',
      token: 'developers',
      title: 'Developers',
      color: '#ff0000',
    },
  ],
  session_duration: [],
  session_level: [
    { id: 'beginner', token: 'beginner', title: 'Beginner', color: '#00ff00' },
  ],
  session_track: [
    { id: 'plone', token: 'plone', title: 'Plone', color: '#0000ff' },
  ],
  presenters: [{ '@id': ADA_URL, title: 'Ada Lovelace' }],
} as unknown as BrainSessionInfo;

/** A group of the activities of a presenter, one tab of them. */
export const activityGroups: PresenterActivityGroup[] = [
  {
    '@id': `${ADA_URL}/talks`,
    title: 'Talks',
    items: [sessionTalk],
  },
  {
    '@id': `${ADA_URL}/training`,
    title: 'Training',
    items: [],
  },
];

/** A session with its details, video and materials. */
export const sessionContent = {
  '@id': `${EVENT_ROOT}/day-1/building-with-volto`,
  '@type': 'Talk',
  title: 'Building with Volto',
  description: 'A tour of the frontend',
  start: '2026-10-13T12:00:00-03:00',
  end: '2026-10-13T13:00:00-03:00',
  room: [{ token: 'main', title: 'Main room' }],
  session_language: { token: 'en', title: 'English' },
  session_audience: [{ token: 'developers', title: 'Developers' }],
  session_level: [{ token: 'beginner', title: 'Beginner' }],
  session_track: [{ token: 'plone', title: 'Plone' }],
  presenters: [presenterAda],
  text: {
    'content-type': 'text/html',
    data: '<p>The details of the talk.</p>',
    encoding: 'utf-8',
  },
  requirements: null,
  session_video: 'https://www.youtube.com/watch?v=abc123',
  items: [
    {
      '@id': `${EVENT_ROOT}/day-1/slides.pdf`,
      '@type': 'File',
      title: 'Slides',
    },
    {
      '@id': `${EVENT_ROOT}/day-1/repo`,
      '@type': 'Link',
      title: 'Repository',
      remoteUrl: 'https://github.com/example/talk',
    },
  ],
  ...withEventSettings,
} as unknown as SessionContent;

/** A break of the programme, with no room. */
export const slotContent = {
  '@id': `${EVENT_ROOT}/day-1/coffee`,
  '@type': 'Break',
  title: 'Coffee break',
  description: 'Time for coffee',
  start: '2026-10-13T10:30:00-03:00',
  end: '2026-10-13T11:00:00-03:00',
  room: [],
} as unknown as ScheduleInfo;

/** A sponsor with a logo and a caption. */
export const sponsorWithLogo = {
  '@id': `${EVENT_ROOT}/sponsors/acme`,
  '@type': 'Sponsor',
  title: 'Acme Ltd',
  description: 'Makers of tools',
  image: {
    'content-type': 'image/png',
    download: `${EVENT_ROOT}/sponsors/acme/@@images/image.png`,
    width: 800,
    height: 400,
    scales: {
      preview: {
        download: `${EVENT_ROOT}/sponsors/acme/@@images/image-400.png`,
      },
      large: {
        download: `${EVENT_ROOT}/sponsors/acme/@@images/image-800.png`,
      },
    },
  },
  image_caption: 'Acme logo',
  social_links: [],
  text: null,
} as unknown as SponsorContent;

/** A sponsor without a logo. */
export const sponsorWithoutLogo = {
  ...sponsorWithLogo,
  image: null,
  image_caption: undefined,
  description: '',
} as unknown as SponsorContent;
