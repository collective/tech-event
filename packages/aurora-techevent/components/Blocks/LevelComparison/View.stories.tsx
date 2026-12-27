import type { Meta, StoryObj } from '@storybook/react-vite';
import { LevelComparisonView } from './View';
import {
  blockProps,
  EVENT_PROPERTIES,
  SPONSORS,
} from '../../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Level Comparison',
  component: LevelComparisonView,
  parameters: {
    layout: 'fullscreen',
    api: { '/@sponsors': { body: SPONSORS } },
  },
  args: blockProps({
    data: { title: 'Compare the levels' },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof LevelComparisonView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One row per benefit, one column per level. */
export const Default: Story = {};

/** The table with its own heading for the benefits column. */
export const WithTableTitle: Story = {
  args: blockProps({
    data: { title: 'Compare the levels', tableTitle: 'Benefit' },
  }),
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  parameters: { api: { '/@sponsors': { body: { items: [], benefits: [] } } } },
  args: blockProps({ data: {}, isEditMode: true }),
};
