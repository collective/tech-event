import { defineMessages } from 'react-intl';

const messages = defineMessages({
  registrationBlockTitle: {
    id: 'Event Registration',
    defaultMessage: 'Event Registration',
  },
  title: {
    id: 'Title',
    defaultMessage: 'Title',
  },
  firstName: {
    id: 'First name',
    defaultMessage: 'First name',
  },
  lastName: {
    id: 'Last name',
    defaultMessage: 'Last name',
  },
  email: {
    id: 'Email',
    defaultMessage: 'Email',
  },
  register: {
    id: 'Register',
    defaultMessage: 'Register',
  },
  loading: {
    id: 'Loading registration…',
    defaultMessage: 'Loading registration…',
  },
  noRegistration: {
    id: "This event has no Attendees container, so visitors don't see this block.",
    defaultMessage:
      "This event has no Attendees container, so visitors don't see this block.",
  },
  notOpen: {
    id: 'Registration is not open.',
    defaultMessage: 'Registration is not open.',
  },
  deadlinePassed: {
    id: 'The registration deadline has passed.',
    defaultMessage: 'The registration deadline has passed.',
  },
  closesOn: {
    id: 'Registration closes on {date}.',
    defaultMessage: 'Registration closes on {date}.',
  },
  logInToRegister: {
    id: 'Log in to register for this event.',
    defaultMessage: 'Log in to register for this event.',
  },
  logIn: {
    id: 'Log in',
    defaultMessage: 'Log in',
  },
  yourCode: {
    id: 'Your registration code',
    defaultMessage: 'Your registration code',
  },
  status: {
    id: 'Status',
    defaultMessage: 'Status',
  },
  checkEmail: {
    id: 'Check your email: follow the link we sent to confirm your registration.',
    defaultMessage:
      'Check your email: follow the link we sent to confirm your registration.',
  },
  anonymousSent: {
    id: 'If you just registered this address, check your email: it has the link to confirm your registration and your code. If the address already had a registration, its owner has received an email about it.',
    defaultMessage:
      'If you just registered this address, check your email: it has the link to confirm your registration and your code. If the address already had a registration, its owner has received an email about it.',
  },
  awaitingConfirmation: {
    id: 'The organizers will confirm your registration.',
    defaultMessage: 'The organizers will confirm your registration.',
  },
  cancelRegistration: {
    id: 'Cancel my registration',
    defaultMessage: 'Cancel my registration',
  },
  confirmCancel: {
    id: 'Yes, cancel it',
    defaultMessage: 'Yes, cancel it',
  },
  keepRegistration: {
    id: 'Keep my registration',
    defaultMessage: 'Keep my registration',
  },
  verifying: {
    id: 'Confirming your email address…',
    defaultMessage: 'Confirming your email address…',
  },
  verified: {
    id: 'Your email address is confirmed.',
    defaultMessage: 'Your email address is confirmed.',
  },
  missingToken: {
    id: 'This link is invalid or has expired.',
    defaultMessage: 'This link is invalid or has expired.',
  },
  statePending: {
    id: 'Pending',
    defaultMessage: 'Pending',
  },
  stateRegistered: {
    id: 'Registered',
    defaultMessage: 'Registered',
  },
  stateAttended: {
    id: 'Attended',
    defaultMessage: 'Attended',
  },
  stateCancelled: {
    id: 'Cancelled',
    defaultMessage: 'Cancelled',
  },
  attendees: {
    id: 'Attendees',
    defaultMessage: 'Attendees',
  },
  all: {
    id: 'All',
    defaultMessage: 'All',
  },
  code: {
    id: 'Code',
    defaultMessage: 'Code',
  },
  name: {
    id: 'Name',
    defaultMessage: 'Name',
  },
  actions: {
    id: 'Actions',
    defaultMessage: 'Actions',
  },
  noAttendees: {
    id: 'No registrations.',
    defaultMessage: 'No registrations.',
  },
  confirm: {
    id: 'Confirm',
    defaultMessage: 'Confirm',
  },
  checkIn: {
    id: 'Check in',
    defaultMessage: 'Check in',
  },
  undoCheckIn: {
    id: 'Undo check-in',
    defaultMessage: 'Undo check-in',
  },
  cancel: {
    id: 'Cancel',
    defaultMessage: 'Cancel',
  },
  revert: {
    id: 'Revert',
    defaultMessage: 'Revert',
  },
  registrationOpen: {
    id: 'Registration is open.',
    defaultMessage: 'Registration is open.',
  },
  search: {
    id: 'Search by name, email or code',
    defaultMessage: 'Search by name, email or code',
  },
  back: {
    id: 'Back',
    defaultMessage: 'Back',
  },
  manageRegistrations: {
    id: 'Manage registrations',
    defaultMessage: 'Manage registrations',
  },
  yourRegistration: {
    id: 'Your registration',
    defaultMessage: 'Your registration',
  },
  buttonLabel: {
    id: 'Button label',
    defaultMessage: 'Button label',
  },
  buttonLabelDescription: {
    id: 'Shown on the button that opens the registration form.',
    defaultMessage: 'Shown on the button that opens the registration form.',
  },
  emailConfirmed: {
    id: 'Email confirmed',
    defaultMessage: 'Email confirmed',
  },
  emailNotConfirmed: {
    id: 'Email not confirmed',
    defaultMessage: 'Email not confirmed',
  },
  registrationCode: {
    id: 'Registration code',
    defaultMessage: 'Registration code',
  },
  ticket: {
    id: 'Ticket',
    defaultMessage: 'Ticket',
  },
  noTickets: {
    id: 'No tickets are available.',
    defaultMessage: 'No tickets are available.',
  },
  loadFailed: {
    id: "The registration didn't load",
    defaultMessage: "The registration didn't load",
  },
  loadFailedHelp: {
    id: 'Try again in a few minutes.',
    defaultMessage: 'Try again in a few minutes.',
  },
  tryAgain: {
    id: 'Try again',
    defaultMessage: 'Try again',
  },
  notRegistered: {
    id: 'Not registered yet',
    defaultMessage: 'Not registered yet',
  },
  checkFields: {
    id: 'Check the fields marked below.',
    defaultMessage: 'Check the fields marked below.',
  },
  firstNameError: {
    id: 'Enter your first name',
    defaultMessage: 'Enter your first name',
  },
  lastNameError: {
    id: 'Enter your last name',
    defaultMessage: 'Enter your last name',
  },
  emailError: {
    id: 'Enter an email address, such as ada@example.org',
    defaultMessage: 'Enter an email address, such as ada@example.org',
  },
  ticketError: {
    id: 'Choose a ticket',
    defaultMessage: 'Choose a ticket',
  },
  registering: {
    id: 'Registering…',
    defaultMessage: 'Registering…',
  },
  close: {
    id: 'Close',
    defaultMessage: 'Close',
  },
  cancelQuestion: {
    id: 'Cancel your registration?',
    defaultMessage: 'Cancel your registration?',
  },
  cancelConsequence: {
    id: 'You lose your place, and your code stops working.',
    defaultMessage: 'You lose your place, and your code stops working.',
  },
  cancelling: {
    id: 'Cancelling…',
    defaultMessage: 'Cancelling…',
  },
  cancelFailed: {
    id: 'Your registration is not cancelled',
    defaultMessage: 'Your registration is not cancelled',
  },
  cancelled: {
    id: 'Your registration is cancelled.',
    defaultMessage: 'Your registration is cancelled.',
  },
  verifyTitle: {
    id: 'Confirm your email address',
    defaultMessage: 'Confirm your email address',
  },
  verifyHelp: {
    id: 'Open the link in the email again, or register once more.',
    defaultMessage: 'Open the link in the email again, or register once more.',
  },
  listFailed: {
    id: "The registrations didn't load",
    defaultMessage: "The registrations didn't load",
  },
  actionFailed: {
    id: 'The registration of {name} did not change',
    defaultMessage: 'The registration of {name} did not change',
  },
  actionFailedHelp: {
    id: 'Check its state, and try again.',
    defaultMessage: 'Check its state, and try again.',
  },
  filterByStatus: {
    id: 'Filter by status',
    defaultMessage: 'Filter by status',
  },
});

export default messages;
