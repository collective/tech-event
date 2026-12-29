import React, { type ComponentProps } from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import {
  day,
  eventStore,
  presenterPrivateBio,
  presenterWithPicture,
} from '../../Schedule/fixtures';

const withWrapper: Decorator = (Story, { parameters }) => (
  <Wrapper
    anonymous
    customStore={{
      ...eventStore,
      schedule: {
        items: parameters.days ?? [day],
        loading: false,
        loaded: true,
        error: null,
      },
    }}
  >
    <div style={{ padding: 24 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Blocks/Schedule/View',
  component: View,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof View>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    data: { '@type': 'scheduleBlock', title: 'Programme', filterByDay: [] },
  } as unknown as ComponentProps<typeof View>,
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  args: {
    data: { '@type': 'scheduleBlock' },
    isEditMode: true,
  } as unknown as ComponentProps<typeof View>,
  parameters: { days: [] },
};

/** What an editor sees when the event no longer has the chosen days. */
export const NothingOnTheChosenDays: Story = {
  args: {
    data: { '@type': 'scheduleBlock', filterByDay: ['2020-01-01'] },
    isEditMode: true,
  } as unknown as ComponentProps<typeof View>,
};

/** The day with the given presenters in each of its sessions. */
const dayWithPresenters = (presenters: unknown[]) => ({
  ...day,
  items: day.items.map((item) => ({ ...item, presenters })),
});

export const PresenterPicture: Story = {
  args: {
    data: {
      '@type': 'scheduleBlock',
      title: 'Programme',
      showPresenterPicture: true,
    },
  } as unknown as ComponentProps<typeof View>,
  parameters: { days: [dayWithPresenters([presenterWithPicture])] },
};

export const PresenterDescription: Story = {
  args: {
    data: {
      '@type': 'scheduleBlock',
      title: 'Programme',
      showPresenterDescription: true,
    },
  } as unknown as ComponentProps<typeof View>,
  parameters: { days: [dayWithPresenters([presenterWithPicture])] },
};

export const PresenterPictureAndDescription: Story = {
  args: {
    data: {
      '@type': 'scheduleBlock',
      title: 'Programme',
      showPresenterPicture: true,
      showPresenterDescription: true,
    },
  } as unknown as ComponentProps<typeof View>,
  parameters: {
    days: [dayWithPresenters([presenterWithPicture, presenterPrivateBio])],
  },
};

/** A presenter without a photo shows initials in the place of the picture. */
export const PresenterWithoutPhoto: Story = {
  args: {
    data: {
      '@type': 'scheduleBlock',
      title: 'Programme',
      showPresenterPicture: true,
      showPresenterDescription: true,
    },
  } as unknown as ComponentProps<typeof View>,
  parameters: { days: [dayWithPresenters([presenterPrivateBio])] },
};
