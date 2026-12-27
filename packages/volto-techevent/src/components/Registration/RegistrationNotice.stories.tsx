import React from 'react';
import type { Decorator, Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import RegistrationNotice from './RegistrationNotice';

const withWrapper: Decorator = (Story) => (
  <Wrapper anonymous>
    <div className="techevent" style={{ padding: 24, maxWidth: 480 }}>
      <Story />
    </div>
  </Wrapper>
);

const meta = {
  title: 'Techevent/Registration/RegistrationNotice',
  component: RegistrationNotice,
  decorators: [withWrapper],
  tags: ['autodocs'],
  args: {
    title: 'Your email address is confirmed.',
    children: <p>The organizers will confirm your registration.</p>,
  },
} satisfies Meta<typeof RegistrationNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Quiet: Story = { args: { kind: 'quiet' } };
export const Info: Story = { args: { kind: 'info' } };
export const Success: Story = { args: { kind: 'success' } };
export const Warning: Story = { args: { kind: 'warning' } };
export const Danger: Story = { args: { kind: 'danger' } };
