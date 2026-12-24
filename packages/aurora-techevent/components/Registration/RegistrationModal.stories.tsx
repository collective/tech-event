import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationModal } from './RegistrationModal';
import {
  ADA_REGISTRATION,
  OPEN_STATUS,
} from '../../.storybook/fixtures';

const noop = () => undefined;

const meta = {
  title: 'Aurora add-on/Registration Modal',
  component: RegistrationModal,
  parameters: {
    layout: 'fullscreen',
    // The dialog opens in `document.body`, outside the story.
    a11y: { context: 'body' },
  },
  args: {
    open: true,
    onClose: noop,
    onRegister: noop,
    onCancel: noop,
    title: 'Register for the event',
    status: OPEN_STATUS,
    isLoggedIn: false,
  },
} satisfies Meta<typeof RegistrationModal>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Without a registration, the modal shows the deadline and the form. */
export const Form: Story = {};

/** With a registration, the modal shows it, and can cancel it when logged in. */
export const YourRegistration: Story = {
  args: {
    status: { ...OPEN_STATUS, registration: ADA_REGISTRATION },
    isLoggedIn: true,
    title: undefined,
  },
};

/** A submission in progress, with the error of the last one. */
export const Submitting: Story = {
  args: {
    submitting: true,
    error: 'The server could not register you. Try again.',
  },
};
