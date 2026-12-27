import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import SponsorsStatus from './SponsorsStatus';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/SponsorsStatus',
  component: SponsorsStatus,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof SponsorsStatus>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Loading: Story = { args: { loading: true, error: null } };
