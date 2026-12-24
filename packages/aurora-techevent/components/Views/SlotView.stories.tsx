import type { Meta, StoryObj } from '@storybook/react-vite';
import { SlotView } from './SlotView';
import { slotContent } from './fixtures';

const meta = {
  title: 'Aurora add-on/Slot View',
  component: SlotView,
  parameters: {
    layout: 'fullscreen',
    root: { content: slotContent },
  },
} satisfies Meta<typeof SlotView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A break of the programme, with no room. */
export const Break: Story = {};

/** A meeting in a room, with its own description. */
export const Meeting: Story = {
  parameters: {
    root: {
      content: {
        ...slotContent,
        '@type': 'Meeting',
        title: 'Steering committee',
        description: 'Open to the organizers',
        room: [{ token: 'main', title: 'Main room' }],
      },
    },
  },
};
