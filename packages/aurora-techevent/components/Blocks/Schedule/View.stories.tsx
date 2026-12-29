import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScheduleView } from './View';
import type { DaySchedule } from '@plone-collective/techevent/types/schedule';
import {
  blockProps,
  EVENT_PROPERTIES,
  SCHEDULE_DAYS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Schedule',
  component: ScheduleView,
  parameters: {
    layout: 'fullscreen',
    // The page carries the settings, with the colors of the tracks
    root: { content: EVENT_PROPERTIES },
    api: { '/@schedule': { body: { items: SCHEDULE_DAYS } } },
  },
  args: blockProps({
    data: { title: 'Programme', displayDayIndex: true },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof ScheduleView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The days of the event, with the rooms of each day. */
export const Default: Story = {};

/** Only the days that the block filters in. */
export const FilteredByDay: Story = {
  args: blockProps({ data: { title: 'Day one', filterByDay: ['2026-10-13'] } }),
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  parameters: { api: { '/@schedule': { body: { items: [] } } } },
  args: blockProps({ data: {}, isEditMode: true }),
};

/** What an editor sees when the event no longer has the chosen days. */
export const NothingOnTheChosenDays: Story = {
  args: blockProps({ data: { filterByDay: ['2020-01-01'] }, isEditMode: true }),
};

/** A picture of a presenter, as a small inline image: no request leaves the story. */
const PHOTO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><rect width="320" height="320" fill="#7b3fa0"/></svg>',
  );

const ada = {
  '@id': `${EVENT_PROPERTIES['@id']}/presenters/ada`,
  title: 'Ada Lovelace',
  description: 'Writes the first program, in 1843.',
  image_field: 'image',
  image_scales: {
    image: [{ download: PHOTO, width: 320, height: 320, scales: {} }],
  },
};
const grace = {
  '@id': `${EVENT_PROPERTIES['@id']}/presenters/grace`,
  title: 'Grace Hopper',
  description: null,
  image_field: null,
  image_scales: null,
};

/** The days with the given presenters in each of their sessions. */
const daysWith = (presenters: unknown[]): DaySchedule[] =>
  SCHEDULE_DAYS.map((day) => ({
    ...day,
    items: day.items.map((item) => ({ ...item, presenters })),
  })) as DaySchedule[];

/** The picture of each presenter; a presenter without a photo shows initials. */
export const PresenterPicture: Story = {
  args: blockProps({
    data: { title: 'Programme', showPresenterPicture: true },
  }),
  parameters: {
    api: { '/@schedule': { body: { items: daysWith([ada, grace]) } } },
  },
};

/** The bio of each presenter whose bio the schedule sends. */
export const PresenterDescription: Story = {
  args: blockProps({
    data: { title: 'Programme', showPresenterDescription: true },
  }),
  parameters: {
    api: { '/@schedule': { body: { items: daysWith([ada, grace]) } } },
  },
};

export const PresenterPictureAndDescription: Story = {
  args: blockProps({
    data: {
      title: 'Programme',
      showPresenterPicture: true,
      showPresenterDescription: true,
    },
  }),
  parameters: {
    api: { '/@schedule': { body: { items: daysWith([ada, grace]) } } },
  },
};

/** A presenter without a photo shows initials in the place of the picture. */
export const PresenterWithoutPhoto: Story = {
  args: blockProps({
    data: {
      title: 'Programme',
      showPresenterPicture: true,
      showPresenterDescription: true,
    },
  }),
  parameters: { api: { '/@schedule': { body: { items: daysWith([grace]) } } } },
};
