import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import { blockViewProps } from '../fixtures';
import { allSponsorsStore } from '../../../../testing/sponsorsStore';

const withWrapper: Decorator = (Story, { parameters }) => (
  <Wrapper anonymous customStore={parameters.store ?? allSponsorsStore}>
    <div style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/Blocks/SponsorLevel/View',
  component: View,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof View>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: blockViewProps({
    type: 'sponsorLevelBlock',
    data: {
      title: 'Our Top Partners',
      href: [{ '@id': '/sponsors/join' }],
      displayCTA: true,
      label: 'Become a sponsor',
    },
    content: { id: 'gold' },
  }),
};

/** The price of the level and its button, and then its sponsors. */
export const WithPrice: Story = {
  args: blockViewProps({
    type: 'sponsorLevelBlock',
    data: {
      title: 'Gold sponsors',
      href: [{ '@id': 'https://example.org/join' }],
      displayCTA: true,
    },
    content: { id: 'gold' },
  }),
};

/** What an editor sees before there is something to show. */
export const EmptyInTheEditor: Story = {
  args: {
    ...blockViewProps({ type: 'sponsorLevelBlock', content: { id: 'gold' } }),
    isEditMode: true,
  },
  parameters: {
    store: {
      ...allSponsorsStore,
      sponsors: { ...allSponsorsStore.sponsors, levels: [], benefits: [] },
    },
  },
};
