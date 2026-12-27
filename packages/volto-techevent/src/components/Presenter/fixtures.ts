/**
 * Fixtures for the presenter stories and tests.
 *
 * Each fixture carries only the keys the components read, so the casts go
 * through `unknown`.
 */
import type { BrainSessionInfo } from '@plone-collective/techevent/types/schedule';
import type { PresenterActivityGroup } from './PresenterActivities';
import type { PresenterItem } from './types';

const EVENT_ROOT = 'http://example.org/event';

export const presenterAda = {
  '@id': `${EVENT_ROOT}/presenters/ada`,
  '@type': 'Presenter',
  UID: 'presenter-ada',
  title: 'Ada Lovelace',
  description: 'Analytical engine\nFirst programmer',
  review_state: 'published',
  social_links: null,
  activities: [],
  image_scales: null,
  text: { data: '<p>She wrote the first program.</p>' },
  categories: [
    { token: 'speaker', title: 'Speaker' },
    { token: 'pf-member', title: 'Plone Foundation Member' },
  ],
} as unknown as PresenterItem;

/** A presenter as a listing has it, with a photo. */
export const presenterWithPhoto = {
  ...presenterAda,
  social_links: [
    {
      '@id': 'github',
      id: 'github',
      title: 'GitHub',
      href: [{ '@id': 'https://github.com/ada', title: 'GitHub' }],
    },
  ],
  image_scales: {
    image: [
      {
        'content-type': 'image/svg+xml',
        // Together, the address of an inline picture: a story loads none
        base_path: 'data:image',
        download: `svg+xml,${encodeURIComponent(
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4 4"><path fill="#fde8d7" d="M0 0h4v4H0z"/><circle cx="2" cy="1.5" r=".8" fill="#7a4a1f"/><path fill="#7a4a1f" d="M.6 4a1.4 1.4 0 0 1 2.8 0z"/></svg>',
        )}`,
        filename: 'ada.svg',
        height: 400,
        width: 400,
        size: 1024,
        scales: {},
      },
    ],
  },
} as unknown as PresenterItem;

export const sessionTalk = {
  '@id': `${EVENT_ROOT}/day-1/building-with-volto`,
  '@type': 'Talk',
  UID: 'session-volto',
  title: 'Building with Volto',
  description: 'Blocks, from zero to published.',
  review_state: 'published',
  start: '2026-10-13T09:00:00-03:00',
  end: '2026-10-13T09:30:00-03:00',
  room: [{ '@id': `${EVENT_ROOT}/rooms/a`, title: 'Room A' }],
  presenters: [],
  session_audience: [],
  session_duration: [],
  session_level: [],
  session_track: [],
} as unknown as BrainSessionInfo;

export const activityGroups: PresenterActivityGroup[] = [
  {
    '@id': `${EVENT_ROOT}/presenters/ada/talks`,
    title: 'Talks',
    items: [sessionTalk],
  },
  {
    '@id': `${EVENT_ROOT}/presenters/ada/workshops`,
    title: 'Workshops',
    items: [],
  },
];
