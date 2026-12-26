import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import GridTemplate from './GridTemplate';
import { brainSession, eventStore } from '../../Schedule/fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={eventStore}>
    <div className="block listing" style={{ padding: 24 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Blocks/Listing/GridTemplate',
  component: GridTemplate,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof GridTemplate>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Sessions: Story = {
  args: {
    items: ['one', 'two', 'three', 'four'].map((id) => ({
      ...brainSession,
      '@id': `${brainSession['@id']}-${id}`,
    })),
  },
};
