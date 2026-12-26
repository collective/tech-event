import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import PresenterActivities from './PresenterActivities';
import { activityGroups } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Presenter/PresenterActivities',
  component: PresenterActivities,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof PresenterActivities>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { activities: activityGroups } };

/** One type of activity has no tabs. */
export const OneType: Story = {
  args: { activities: activityGroups.slice(0, 1) },
};

export const Empty: Story = { args: { activities: [] } };
