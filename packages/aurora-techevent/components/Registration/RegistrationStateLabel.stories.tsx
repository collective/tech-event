import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationStateLabel } from './RegistrationStateLabel';

const meta = {
  title: 'Aurora add-on/Registration State Label',
  component: RegistrationStateLabel,
  decorators: [
    (Story) => (
      <div className="techevent">
        <Story />
      </div>
    ),
  ],
  args: { state: 'pending' },
} satisfies Meta<typeof RegistrationStateLabel>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A registration that waits for its confirmation. */
export const Pending: Story = {};

/** A registration that the organizers confirmed. */
export const Registered: Story = {
  args: { state: 'registered' },
};

/** A registration whose holder checked in at the event. */
export const Attended: Story = {
  args: { state: 'attended' },
};

/** A registration that was cancelled. */
export const Cancelled: Story = {
  args: { state: 'cancelled' },
};
