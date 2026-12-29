import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationSummary } from './RegistrationSummary';
import { ADA_REGISTRATION } from '../../.storybook/fixtures';

const noop = () => undefined;

const meta = {
  title: 'Aurora add-on/Registration Summary',
  component: RegistrationSummary,
  decorators: [
    (Story) => (
      <div className="techevent">
        <Story />
      </div>
    ),
  ],
  args: {
    registration: ADA_REGISTRATION,
    canCancel: true,
    onCancel: noop,
  },
} satisfies Meta<typeof RegistrationSummary>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A pending registration, whose email is confirmed: the organizers will confirm it. */
export const Pending: Story = {};

/** A pending registration whose email is not confirmed yet: the next step is the email. */
export const PendingEmailNotConfirmed: Story = {
  args: { registration: { ...ADA_REGISTRATION, email_verified: false } },
};

/** A confirmed registration, which the visitor can still cancel. */
/** An anonymous visitor: no code, and what happens next in both cases. */
export const AnonymousNoCode: Story = {
  args: { registration: { ...ADA_REGISTRATION, code: undefined } },
};

export const Registered: Story = {
  args: { registration: { ...ADA_REGISTRATION, state: 'registered' } },
};

/** A visitor who isn't logged in can't cancel: the summary has no button. */
export const NotLoggedIn: Story = {
  args: { canCancel: false },
};

/** An attended registration: there is nothing left to cancel. */
export const Attended: Story = {
  args: { registration: { ...ADA_REGISTRATION, state: 'attended' } },
};
