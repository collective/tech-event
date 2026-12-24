import type { Meta, StoryObj } from '@storybook/react-vite';
import { ManageRegistrations } from './ManageRegistrations';
import { ATTENDEES } from '../../.storybook/fixtures';

const meta = {
  title: 'Aurora add-on/Manage Registrations',
  component: ManageRegistrations,
  parameters: {
    layout: 'fullscreen',
    api: {
      '/@techevent-attendees/event/attendees': { body: ATTENDEES },
    },
  },
  args: {
    container: '/event/attendees',
  },
} satisfies Meta<typeof ManageRegistrations>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The registrations of the event, with the transitions of each one. */
export const Default: Story = {};

/** A reader of the listing: the registrations, without the actions. */
export const ReadOnly: Story = {
  parameters: {
    api: {
      '/@techevent-attendees/event/attendees': {
        body: { ...ATTENDEES, can_review: false },
      },
    },
  },
};

/** The user is not allowed to see the registrations. */
export const NotAllowed: Story = {
  parameters: {
    api: {
      '/@techevent-attendees/event/attendees': {
        status: 403,
        body: { message: 'Forbidden' },
      },
    },
  },
};

/** The event takes no registrations. */
export const NoRegistrations: Story = {
  parameters: {
    api: {
      '/@techevent-attendees/event/attendees': {
        status: 404,
        body: { message: 'Not found' },
      },
    },
  },
};
