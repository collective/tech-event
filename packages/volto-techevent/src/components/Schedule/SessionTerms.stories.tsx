import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SessionTerms from './SessionTerms';
import { brainSession, eventStore } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="techevent" style={{ padding: 24, maxWidth: 480 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SessionTerms',
  component: SessionTerms,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SessionTerms>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { item: brainSession } };

export const NoColor: Story = {
  args: {
    item: { session_audience: [{ token: 'students', title: 'Students' }] },
  },
};
