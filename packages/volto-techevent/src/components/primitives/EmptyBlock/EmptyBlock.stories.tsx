import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import EmptyBlock from './EmptyBlock';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Primitives/EmptyBlock',
  component: EmptyBlock,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof EmptyBlock>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Sponsors',
    icon: 'heart',
    children:
      'No level has a published sponsor. Add one below a sponsor level.',
  },
};
