import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SlotRoom from './SlotRoom';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 480 }}>
      <ul className="sessionInfo">
        <Story />
      </ul>
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Schedule/SlotRoom',
  component: SlotRoom,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SlotRoom>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    item: { room: [{ token: 'room-a', title: 'Room A' }] },
    className: 'sessionInfoItem',
  },
};

export const NoRoom: Story = { args: { item: { room: null }, className: '' } };
