import type { Meta, StoryObj } from '@storybook/react-vite';
import { SessionGridItem } from './SessionGridItem';
import { EVENT_ROOT, sessionTalk, withEventSettings } from '../Views/fixtures';

const meta = {
  title: 'Aurora add-on/Session Grid Item',
  component: SessionGridItem,
  // The tile reads the event settings of the page it sits in, from the root data.
  parameters: {
    root: {
      content: { '@id': `${EVENT_ROOT}/programme`, ...withEventSettings },
    },
  },
  decorators: [
    (Story) => (
      <div style={{ width: '20rem' }}>
        <Story />
      </div>
    ),
  ],
  args: { item: sessionTalk },
} satisfies Meta<typeof SessionGridItem>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A session in a grid, with its description, audience and level. */
export const Default: Story = {};

/** Without a track, the card is grey. */
export const NoTrack: Story = {
  args: { item: { ...sessionTalk, session_track: [] } },
};

/** A keynote has the primary color, as in the schedule. */
export const Keynote: Story = {
  args: { item: { ...sessionTalk, '@type': 'Keynote' } },
};

/** What a session doesn't have leaves no space behind. */
export const TitleOnly: Story = {
  args: {
    item: {
      ...sessionTalk,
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
