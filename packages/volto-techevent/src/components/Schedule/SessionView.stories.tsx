import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SessionView from './SessionView';
import type { TrainingInfo } from '@plone-collective/techevent/types/schedule';
import {
  eventStore,
  presenterAda,
  presenterGrace,
  sessionContent,
} from './fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <Story />
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SessionView',
  component: SessionView,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SessionView>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    content: {
      ...sessionContent,
      text: {
        'content-type': 'text/html',
        data: '<p>Hands-on blocks for a Volto site.</p>',
        encoding: 'utf-8',
      },
      session_video: 'https://www.youtube.com/watch?v=abc123',
    },
  },
};

const richText = (data: string) => ({
  'content-type': 'text/html',
  data,
  encoding: 'utf-8',
});

/** The presenters go beside the text, or below it on a narrow page. */
export const Training: Story = {
  args: {
    content: {
      ...sessionContent,
      '@type': 'Training',
      presenters: [presenterAda, presenterGrace],
      text: richText(
        '<p>You will learn to:</p><ul><li>Create a block</li><li>Publish it</li></ul>',
      ),
      requirements: richText(
        '<p>A laptop with <a href="https://example.org">the tools</a>.</p>',
      ),
      items: [
        {
          '@id': 'https://example.org/event/day-1/slides',
          '@type': 'File',
          title: 'Slides',
        },
      ],
    } as unknown as TrainingInfo,
  },
};

/** Without a track, the header is grey. Without a text, it is all there is. */
export const NoTrack: Story = {
  args: {
    content: {
      ...sessionContent,
      '@type': 'OpenSpace',
      description: '',
      room: null,
      session_track: [],
    },
  },
};
