import type { Meta, StoryObj } from '@storybook/react-vite';
import { SponsorLevelView } from './View';
import {
  blockProps,
  EVENT_PROPERTIES,
  SPONSORS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Sponsor Level',
  component: SponsorLevelView,
  parameters: {
    layout: 'fullscreen',
    api: { '/@sponsors': { body: SPONSORS } },
  },
  args: blockProps({
    // The block sits in the level it shows: the content is the level.
    content: { id: 'gold', title: 'Gold' },
    data: { title: 'Gold sponsors' },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof SponsorLevelView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sponsors of the level, with no call to action. */
export const Default: Story = {};

/** The level, with the call to action that the block links. */
export const WithCallToAction: Story = {
  args: blockProps({
    data: {
      title: 'Gold sponsors',
      displayCTA: true,
      href: [{ '@id': 'https://example.org/become-a-sponsor' }],
      label: 'Become a sponsor',
    },
  }),
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  parameters: { api: { '/@sponsors': { body: { items: [], benefits: [] } } } },
  args: blockProps({ data: {}, isEditMode: true }),
};
