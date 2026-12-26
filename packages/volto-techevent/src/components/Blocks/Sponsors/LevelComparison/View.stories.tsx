import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import { blockViewProps } from '../fixtures';
import { allSponsorsStore } from '../../../../testing/sponsorsStore';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={allSponsorsStore}>
    <div style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/Blocks/LevelComparison/View',
  component: View,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof View>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: blockViewProps({
    type: 'levelComparisonBlock',
    data: { title: 'Our Packages', tableTitle: 'Compare' },
    content: {},
  }),
};

/** Without a title, and with a level that has no benefits and no price. */
export const WithoutTitle: Story = {
  args: blockViewProps({ type: 'levelComparisonBlock', data: {} }),
};
