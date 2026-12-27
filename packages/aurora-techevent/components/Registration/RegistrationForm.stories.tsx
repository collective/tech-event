import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationForm } from './RegistrationForm';
import {
  EARLY_TICKET,
  OPEN_STATUS,
  REGULAR_TICKET,
} from '../../.storybook/fixtures';

const noop = () => undefined;

const meta = {
  title: 'Aurora add-on/Registration Form',
  component: RegistrationForm,
  decorators: [
    (Story) => (
      <div className="techevent">
        <Story />
      </div>
    ),
  ],
  args: {
    defaults: {
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.org',
    },
    tickets: [EARLY_TICKET],
    onSubmit: noop,
  },
} satisfies Meta<typeof RegistrationForm>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A logged-in user, with the only ticket of the event: nothing to choose. */
export const Default: Story = {};

/** A visitor: the fields are empty, and the event has two tickets to choose from. */
export const ChooseTicket: Story = {
  args: {
    defaults: OPEN_STATUS.defaults,
    tickets: [EARLY_TICKET, REGULAR_TICKET],
  },
};

/** The submission in progress: the button says so, and a second press does nothing. */
export const Submitting: Story = {
  args: { submitting: true },
};

/** The server refused the registration: its message shows in the form. */
export const WithError: Story = {
  args: { error: 'This email address is already registered for the event.' },
};
