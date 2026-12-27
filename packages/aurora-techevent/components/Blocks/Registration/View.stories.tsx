import type { Meta, StoryObj } from '@storybook/react-vite';
import { RegistrationBlockView } from './View';
import {
  ADA_REGISTRATION,
  blockProps,
  CLOSED_STATUS,
  EVENT_PROPERTIES,
  OPEN_STATUS,
} from '../../../.storybook/fixtures';
import { EVENT_ROOT, eventSettingsBehavior } from '../../Views/fixtures';

/** The page the block sits in: the programme of the event. */
const page = {
  '@id': `${EVENT_ROOT}/programme`,
  '@type': 'Document',
  title: 'Programme',
  // The event settings the page inherits, so the block needs no request for the root
  '@components': {
    inherit: { 'collective.techevent.event_settings': eventSettingsBehavior },
  },
};

const meta = {
  title: 'Aurora add-on/Registration',
  component: RegistrationBlockView,
  parameters: {
    layout: 'fullscreen',
    // The registration of the event goes to its `/@techevent-registration` route.
    api: {
      '/@techevent-registration/event': { body: OPEN_STATUS },
    },
    root: { content: page, isAuthenticated: false },
  },
  args: blockProps({
    data: { title: 'Register for the event', buttonLabel: 'Register' },
    properties: EVENT_PROPERTIES,
  }),
} satisfies Meta<typeof RegistrationBlockView>;

export default meta;
type Story = StoryObj<typeof meta>;

/** The registration is open to a visitor: a button opens the form. */
export const Open: Story = {};

/** A logged-in user, with the event open for registration. */
export const LoggedIn: Story = {
  parameters: { root: { content: page, isAuthenticated: true } },
};

/** The visitor already has a registration: the button shows it. */
export const YourRegistration: Story = {
  parameters: {
    api: {
      '/@techevent-registration/event': {
        body: { ...OPEN_STATUS, registration: ADA_REGISTRATION },
      },
    },
  },
};

/** The deadline has passed: the block says so, and offers no form. */
export const Closed: Story = {
  parameters: {
    api: { '/@techevent-registration/event': { body: CLOSED_STATUS } },
  },
};

/** Anonymous registration is off: a link leads to the login page. */
export const LoginRequired: Story = {
  parameters: {
    api: {
      '/@techevent-registration/event': {
        body: { ...OPEN_STATUS, allow_anonymous_registration: false },
      },
    },
  },
};

/** The event has tickets, and none is available now. */
export const NoTickets: Story = {
  parameters: {
    api: {
      '/@techevent-registration/event': {
        body: { ...OPEN_STATUS, requires_ticket: true, tickets: [] },
      },
    },
  },
};

/** The status of the event didn't load: the visitor can try again. */
export const NotLoaded: Story = {
  parameters: {
    api: {
      '/@techevent-registration/event': {
        status: 502,
        body: { message: 'Bad gateway' },
      },
    },
  },
};

/** What an editor sees in an event without an Attendees container. */
export const EmptyInTheEditor: Story = {
  parameters: {
    api: { '/@techevent-registration/event': { status: 404, body: {} } },
  },
  args: blockProps({ data: {}, isEditMode: true }),
};
