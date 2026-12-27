import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationDeadline } from './RegistrationDeadline';

const meta = {
  title: 'Aurora add-on/Registration Deadline',
  component: RegistrationDeadline,
  decorators: [
    (Story) => (
      <div className="techevent">
        <Story />
      </div>
    ),
  ],
  args: {
    closesAt: '2026-09-30T23:59:00-03:00',
  },
} satisfies Meta<typeof RegistrationDeadline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The end of registration, as the event gives it. */
export const Default: Story = {};
