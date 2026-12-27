import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationNotice } from './RegistrationNotice';

const meta = {
  title: 'Aurora add-on/Registration Notice',
  component: RegistrationNotice,
  decorators: [
    (Story) => (
      <div className="techevent">
        <Story />
      </div>
    ),
  ],
  args: {
    kind: 'info',
    title: 'Your email address is confirmed.',
    children: <p>The organizers will confirm your registration.</p>,
  },
} satisfies Meta<typeof RegistrationNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Something that the visitor waits for. */
export const Info: Story = {};

/** A state in which there is nothing to do. */
export const Quiet: Story = { args: { kind: 'quiet' } };

/** An action that worked. */
export const Success: Story = { args: { kind: 'success' } };

/** A question before something that can't be undone. */
export const Warning: Story = { args: { kind: 'warning' } };

/** Something that didn't work, and what to do. */
export const Danger: Story = { args: { kind: 'danger' } };
