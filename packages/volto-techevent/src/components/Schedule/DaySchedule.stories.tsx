import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import DaySchedule from './DaySchedule';
import type { DaySchedule as Day } from '@plone-collective/techevent/types/schedule';
import {
  day,
  emptyDay,
  eventStore,
  presenterPrivateBio,
  presenterWithPicture,
} from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="techeventSchedule" style={{ padding: 24 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/DaySchedule',
  component: DaySchedule,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof DaySchedule>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { day } };

export const Empty: Story = { args: { day: emptyDay } };

/** The picture and the bio of each presenter, which the block can turn on. */
export const PresenterPictureAndDescription: Story = {
  args: {
    day: {
      ...day,
      items: day.items.map((item) => ({
        ...item,
        presenters: [presenterWithPicture, presenterPrivateBio],
      })),
    } as unknown as Day,
    showPresenterPicture: true,
    showPresenterDescription: true,
  },
};
