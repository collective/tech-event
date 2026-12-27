import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SessionHead from './SessionHead';
import { brainSession, eventStore } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="techevent" style={{ padding: 24, maxWidth: 480 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SessionHead',
  component: SessionHead,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SessionHead>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { item: brainSession } };

export const NoTrack: Story = {
  args: { item: { '@type': 'OpenSpace', type_title: 'Open Space' } },
};
