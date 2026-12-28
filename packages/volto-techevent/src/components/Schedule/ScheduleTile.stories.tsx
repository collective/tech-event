import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import {
  layoutDay,
  type LayoutCell,
} from '@plone-collective/techevent/helpers/scheduleLayout';
import type { ScheduleSlot } from '@plone-collective/techevent/types/schedule';
import ScheduleTile from './ScheduleTile';
import {
  day,
  eventStore,
  presenterPrivateBio,
  presenterWithPicture,
  scheduleSlot,
  scheduleTalk,
} from './fixtures';

const cellOf = (slot: Partial<ScheduleSlot>) =>
  layoutDay({
    ...day,
    items: [{ ...scheduleTalk, ...slot } as ScheduleSlot],
  }).entries.find(
    (entry): entry is LayoutCell => entry.kind === 'slot',
  ) as LayoutCell;

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="techeventSchedule" style={{ padding: 24, maxWidth: 320 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/ScheduleTile',
  component: ScheduleTile,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof ScheduleTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Talk: Story = { args: { cell: cellOf({}) } };
export const ShortTalk: Story = {
  args: { cell: cellOf({ end: '2026-10-13T09:15:00-03:00' }) },
};
export const Keynote: Story = {
  args: { cell: cellOf({ '@type': 'Keynote' }) },
};
export const Training: Story = {
  args: {
    cell: cellOf({
      '@type': 'Training',
      type_title: 'Training',
      end: '2026-10-13T12:30:00-03:00',
    }),
  },
};
export const OpenSpace: Story = {
  args: { cell: cellOf({ '@type': 'OpenSpace' }) },
};
export const LightningTalks: Story = {
  args: { cell: cellOf({ '@type': 'LightningTalks', presenters: [] }) },
};
export const Break: Story = {
  args: { cell: cellOf({ ...scheduleSlot, '@type': 'Break' }) },
};
export const Meeting: Story = {
  args: { cell: cellOf({ ...scheduleSlot, '@type': 'Meeting' }) },
};
export const Slot: Story = { args: { cell: cellOf(scheduleSlot) } };

// The fixtures are presenters as the schedule sends them, without their types
const twoPresenters = [
  presenterWithPicture,
  presenterPrivateBio,
] as unknown as ScheduleSlot['presenters'];

/** The picture of each presenter, with a presenter who has no photo. */
export const PresenterPicture: Story = {
  args: {
    cell: cellOf({ presenters: twoPresenters }),
    showPresenterPicture: true,
  },
};

/** The bio of each presenter whose bio the schedule sends. */
export const PresenterDescription: Story = {
  args: {
    cell: cellOf({ presenters: twoPresenters }),
    showPresenterDescription: true,
  },
};

export const PresenterPictureAndDescription: Story = {
  args: {
    cell: cellOf({ presenters: twoPresenters }),
    showPresenterPicture: true,
    showPresenterDescription: true,
  },
};

/** A 30 minute session shows the picture, and the bio in two lines at most. */
export const ShortTalkWithPresenters: Story = {
  args: {
    cell: cellOf({
      presenters: twoPresenters,
      end: '2026-10-13T09:30:00-03:00',
    }),
    showPresenterPicture: true,
    showPresenterDescription: true,
  },
};
