import type { Meta, StoryObj } from '@storybook/react-vite';
import { ScheduleView } from './View';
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
