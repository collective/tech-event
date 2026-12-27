import React from 'react';
import type { Meta, StoryObj } from '@storybook/react';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import { blockViewProps } from '../Sponsors/fixtures';
import {
  closedStatus,
  expiredStatus,
  memberStatus,
  openStatus,
  registeredStatus,
  registrationStore,
  ticketsStatus,
} from '../../Registration/fixtures';
import { initialState } from '../../../reducers/registration/registration';
import type { RegistrationStatus } from '@plone-collective/techevent/types/registration';

const meta = {
  title: 'Techevent/Registration/Blocks/Registration/View',
  component: View,
  tags: ['autodocs'],
  args: blockViewProps({
    type: 'eventRegistration',
    data: { title: 'Register for the event' },
  }),
} satisfies Meta<typeof View>;

export default meta;
type Story = StoryObj<typeof meta>;

const withStore = (
  customStore: Record<string, unknown>,
): Story['decorators'] => [
  (Story) => (
    <Wrapper anonymous customStore={customStore}>
      <div style={{ padding: 24, maxWidth: 720 }}>
        <Story />
      </div>
    </Wrapper>
  ),
];

const withStatus = (status: RegistrationStatus | null, loggedIn = false) =>
  withStore(registrationStore(status, loggedIn));

export const AnonymousForm: Story = { decorators: withStatus(openStatus) };

export const LogInToRegister: Story = { decorators: withStatus(memberStatus) };

export const LoggedInForm: Story = {
  decorators: withStatus(memberStatus, true),
};

export const Registered: Story = {
  decorators: withStatus(registeredStatus, true),
};

export const NoTickets: Story = {
  decorators: withStatus({ ...ticketsStatus, tickets: [] }),
};

export const NotLoaded: Story = {
  decorators: withStore({
    ...registrationStore(null),
    registration: { ...initialState, error: 'Error' },
  }),
};

export const Closed: Story = { decorators: withStatus(closedStatus, true) };

export const DeadlinePassed: Story = {
  decorators: withStatus(expiredStatus, true),
};

/** What an editor sees in an event without an Attendees container. */
export const EmptyInTheEditor: Story = {
  args: { ...blockViewProps({ type: 'eventRegistration' }), isEditMode: true },
  decorators: withStatus(null),
};
