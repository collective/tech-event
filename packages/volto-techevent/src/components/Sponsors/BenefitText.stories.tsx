import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import BenefitText from './BenefitText';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 720 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Sponsors/BenefitText',
  component: BenefitText,
  decorators: [withWrapper],
  tags: ['autodocs'],
} satisfies Meta<typeof BenefitText>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Included: Story = {
  args: { value: { kind: 'included', text: '' } },
};

export const Value: Story = {
  args: { value: { kind: 'value', text: '20 minutes' } },
};

export const Missing: Story = {
  args: { value: { kind: 'missing', text: '' } },
};
