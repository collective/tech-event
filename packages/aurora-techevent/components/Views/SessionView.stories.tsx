import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionView } from './SessionView';
import { sessionContent } from './fixtures';

const meta = {
  title: 'Aurora add-on/Session View',
  component: SessionView,
  parameters: {
    layout: 'fullscreen',
    root: { content: sessionContent },
  },
} satisfies Meta<typeof SessionView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A talk: its details, its video, its materials and its presenters. */
export const Default: Story = {};

/** A training: its requirements, and no video. */
export const Training: Story = {
  parameters: {
    root: {
      content: {
        ...sessionContent,
        '@type': 'Training',
        requirements: {
          'content-type': 'text/html',
          data: '<p>A laptop with Node.js 22 and pnpm.</p>',
          encoding: 'utf-8',
        },
        session_video: null,
        items: [],
      },
    },
  },
};

/** Without a track, the header is grey. Without a text, it is all there is. */
export const NoTrack: Story = {
  parameters: {
    root: {
      content: {
        ...sessionContent,
        '@type': 'OpenSpace',
        description: '',
        room: null,
        session_track: [],
        text: null,
        session_video: null,
        items: [],
        presenters: [],
      },
    },
  },
};
