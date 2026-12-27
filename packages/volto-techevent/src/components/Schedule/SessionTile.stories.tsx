import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SessionTile from './SessionTile';
import { brainSession, eventStore } from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div style={{ padding: 24, maxWidth: 480 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SessionTile',
  component: SessionTile,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SessionTile>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    item: brainSession,
    showDescription: true,
    showAudience: true,
    showLevel: true,
    shortDate: false,
  },
};

export const Compact: Story = {
  args: {
    item: brainSession,
    showDescription: false,
    showAudience: false,
    showLevel: false,
    shortDate: true,
  },
};

const all = { showDescription: true, showAudience: true, showLevel: true };

/** Without a track, the card is grey. */
export const NoTrack: Story = {
  args: { ...all, item: { ...brainSession, session_track: [] } },
};

/** A keynote has the primary color, as in the schedule. */
export const Keynote: Story = {
  args: { ...all, item: { ...brainSession, '@type': 'Keynote' } },
};

/** What a session doesn't have leaves no space behind. */
export const TitleOnly: Story = {
  args: {
    ...all,
    item: {
      ...brainSession,
      '@type': 'OpenSpace',
      description: '',
      start: null,
      end: null,
      room: null,
      presenters: [],
      session_audience: [],
      session_level: [],
      session_track: [],
    },
  },
};
