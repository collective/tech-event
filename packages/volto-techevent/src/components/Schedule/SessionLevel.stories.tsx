import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SessionLevel from './SessionLevel';
import { brainSession, eventStore } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="techevent" style={{ padding: 24, maxWidth: 480 }}>
      <div className="sessionTerms">
        <Story />
      </div>
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SessionLevel',
  component: SessionLevel,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SessionLevel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { item: brainSession } };

export const NoLevel: Story = { args: { item: { session_level: [] } } };
