import type { Meta, StoryObj } from '@storybook/react-vite';
import { SponsorLevelsWidget } from './SponsorLevelsWidget';
import { EVENT_PROPERTIES, SPONSORS } from '../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Sponsor Levels Widget',
  component: SponsorLevelsWidget,
  parameters: {
    root: { content: EVENT_PROPERTIES },
    api: { '/@sponsors': { body: SPONSORS } },
  },
  args: {
    name: 'levels',
    label: 'Levels to show',
    description: 'Without a choice, every level shows.',
    value: ['gold'],
    onChange: () => undefined,
  },
} satisfies Meta<typeof SponsorLevelsWidget>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The sponsor levels of the event, with the chosen one checked. */
export const Default: Story = {};
