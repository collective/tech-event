import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import PresenterView from './PresenterView';
import { activityGroups, presenterAda, presenterWithPhoto } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 1040 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Presenter/PresenterView',
  component: PresenterView,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof PresenterView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { content: presenterAda } };

export const WithPhotoAndActivities: Story = {
  args: { content: { ...presenterWithPhoto, activities: activityGroups } },
};

export const OneTypeOfActivity: Story = {
  args: {
    content: { ...presenterAda, activities: activityGroups.slice(0, 1) },
  },
};
