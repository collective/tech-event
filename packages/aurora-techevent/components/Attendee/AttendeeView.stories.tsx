import type { Meta, StoryObj } from '@storybook/react-vite';
import { AttendeeView } from './AttendeeView';
import { EVENT_ROOT } from '../Views/fixtures';

/** The registration of a visitor, as the Attendee page of the event shows it. */
const attendee = {
  '@id': `${EVENT_ROOT}/attendees/ada`,
  '@type': 'Attendee',
  id: 'ABC123',
  title: 'Ada Lovelace',
  email: 'ada@example.org',
  email_verified: true,
  review_state: 'registered',
  ticket: { token: 'early', title: 'Early bird' },
};

const meta = {
  title: 'Aurora add-on/Attendee View',
  component: AttendeeView,
  parameters: {
    root: { content: attendee },
  },
} satisfies Meta<typeof AttendeeView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A confirmed registration, with its code, ticket and state. */
export const Default: Story = {};

/** The email address of the registration is not confirmed yet. */
export const EmailNotConfirmed: Story = {
  parameters: {
    root: {
      content: { ...attendee, email_verified: false, review_state: 'pending' },
    },
  },
};

/** A registration that was cancelled. */
export const Cancelled: Story = {
  parameters: {
    root: { content: { ...attendee, review_state: 'cancelled' } },
  },
};
