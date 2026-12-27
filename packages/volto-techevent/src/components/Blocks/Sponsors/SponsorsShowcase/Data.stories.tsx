import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import { RealStoreWrapper as Wrapper } from '@plone/volto/storybook';
import Data from './Data';
import { blockEditProps } from '../fixtures';
import { allSponsorsStore } from '../../../../testing/sponsorsStore';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous customStore={allSponsorsStore}>
    <div style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/Blocks/SponsorsShowcase/Data',
  component: Data,
  decorators: [withWrapper],
  tags: ['autodocs'],
  parameters: {
    a11y: {
      // The widgets of Volto's form: the link field has no name, and
      // the placeholder of a select is too light
      config: {
        rules: [
          { id: 'aria-input-field-name', enabled: false },
          { id: 'color-contrast', enabled: false },
        ],
      },
    },
  },
} satisfies Meta<typeof Data>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: blockEditProps({
    type: 'sponsorsShowcaseBlock',
    data: { title: 'Packages', layout: 'wall' },
  }),
};
