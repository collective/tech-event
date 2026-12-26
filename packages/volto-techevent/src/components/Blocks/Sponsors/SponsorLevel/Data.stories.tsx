import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { RealStoreWrapper as Wrapper } from '@plone/volto/storybook';
import Data from './Data';
import { blockEditProps } from '../fixtures';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/Blocks/SponsorLevel/Data',
  component: Data,
  decorators: [withWrapper],
  tags: ['autodocs'],
  parameters: {
    a11y: {
      // The widgets of Volto's form: the link field has no name
      config: { rules: [{ id: 'aria-input-field-name', enabled: false }] },
    },
  },
} satisfies Meta<typeof Data>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: blockEditProps({
    type: 'sponsorLevelBlock',
    data: { title: 'Our Top Partners' },
  }),
};
