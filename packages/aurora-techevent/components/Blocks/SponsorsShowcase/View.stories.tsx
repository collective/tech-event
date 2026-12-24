import type { Meta, StoryObj } from '@storybook/react-vite';
import { SponsorsShowcaseView } from './View';
import {
  blockProps,
  EVENT_PROPERTIES,
  SPONSORS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Sponsors Showcase',
  component: SponsorsShowcaseView,
  parameters: {
    layout: 'fullscreen',
    api: { '/@sponsors': { body: SPONSORS } },
  },
  args: blockProps({
    data: { title: 'Our sponsors' },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof SponsorsShowcaseView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Every level that has sponsors, with its sponsors. The empty level is left out. */
export const Default: Story = {};

/** The block without a title, with the sponsors of the event. */
export const WithoutTitle: Story = {
  args: blockProps({ data: {} }),
};
