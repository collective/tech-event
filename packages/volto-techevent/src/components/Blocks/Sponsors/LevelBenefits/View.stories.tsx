import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import { blockViewProps } from '../fixtures';
import { sponsorsStore } from '../../../Sponsors/fixtures';

const withWrapper: Decorator = (Story, { parameters }) => (
  <Wrapper anonymous customStore={parameters.store ?? sponsorsStore}>
    <div style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/Blocks/LevelBenefits/View',
  component: View,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof View>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: blockViewProps({
    type: 'levelBenefitsBlock',
    data: { title: 'Our Packages' },
    content: {
      benefits: [
        { code: { token: 'logo' }, value: 'Yes' },
        { code: { token: 'booth' } },
      ],
    },
  }),
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  args: {
    ...blockViewProps({ type: 'levelBenefitsBlock', content: { id: 'gold' } }),
    isEditMode: true,
  },
  parameters: {
    store: {
      ...sponsorsStore,
      sponsors: { ...sponsorsStore.sponsors, levels: [], benefits: [] },
    },
  },
};
