import type { Meta, StoryObj } from '@storybook/react-vite';
import { LevelBenefitsView } from './View';
import {
  blockProps,
  EVENT_PROPERTIES,
  SPONSORS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Level Benefits',
  component: LevelBenefitsView,
  parameters: {
    layout: 'fullscreen',
    api: { '/@sponsors': { body: SPONSORS } },
  },
  args: blockProps({
    data: { title: 'What you get' },
    // The level lists its own benefits: the event page has none.
    content: {
      benefits: [
        { code: { token: 'booth' }, value: 'Large' },
        { code: { token: 'talk' }, value: '20 minutes' },
      ],
    },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof LevelBenefitsView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The benefits that the level lists, each with its value. */
export const Default: Story = {};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  args: blockProps({ data: {}, content: { benefits: [] }, isEditMode: true }),
};
