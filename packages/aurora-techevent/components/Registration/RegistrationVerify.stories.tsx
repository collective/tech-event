import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationVerify } from './RegistrationVerify';
import { ADA_REGISTRATION } from '../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Registration Verify',
  component: RegistrationVerify,
  parameters: {
    layout: 'fullscreen',
    // The emailed link confirms the registration at its event's route.
    api: {
      '/@techevent-registration-verify/event': { body: ADA_REGISTRATION },
    },
  },
  args: {
    token: 'a-valid-token',
    eventRoot: '/event',
  },
} satisfies Meta<typeof RegistrationVerify>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The link is valid: the email address is confirmed, with the registration. */
export const Verified: Story = {};

/** The link is expired or was used: the page says so. */
export const Expired: Story = {
  parameters: {
    api: {
      '/@techevent-registration-verify/event': {
        status: 400,
        body: { message: 'The token has expired.' },
      },
    },
  },
};

/** The page without a token: the link was not complete. */
export const NoToken: Story = {
  args: { token: '' },
};
