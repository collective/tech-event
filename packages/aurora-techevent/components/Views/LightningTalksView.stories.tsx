import type { Meta, StoryObj } from '@storybook/react-vite';
import { LightningTalksView } from './LightningTalksView';
import { slotContent } from './fixtures';

/** A lightning talks session, with its talks and their presenters. */
const lightningTalks = {
  ...slotContent,
  '@type': 'LightningTalks',
  title: 'Lightning talks',
  description: 'Five minutes each',
  talks: [
    { id: 'first', title: 'Plone in five minutes', presenters: 'Ada Lovelace' },
    {
      id: 'second',
      title: 'Testing with Vitest',
      presenters: 'Grace Hopper & Alan Turing',
    },
  ],
  session_video: null,
  items: [],
};

const meta = {
  title: 'Aurora add-on/Lightning Talks View',
  component: LightningTalksView,
  parameters: {
    layout: 'fullscreen',
    root: { content: lightningTalks },
  },
} satisfies Meta<typeof LightningTalksView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The talks of the session, each with its presenters. */
export const Default: Story = {};

/** A session without talks yet: the page shows its title and description. */
export const WithoutTalks: Story = {
  parameters: { root: { content: { ...lightningTalks, talks: [] } } },
};
