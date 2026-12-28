// @vitest-environment jsdom
import { afterEach, describe, it, expect } from 'vitest';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import config from '@plone/volto/registry';
import Wrapper from '@plone/volto/storybook';
import View from './View';
import { blockViewProps } from '../Sponsors/fixtures';
import {
  closedStatus,
  ticketsStatus,
  expiredStatus,
  anonymousRegistration,
  memberStatus,
  openStatus,
  registeredStatus,
  registrationStore,
} from '../../Registration/fixtures';
import RegistrationForm from '../../Registration/RegistrationForm';
import RegistrationModal from '../../Registration/RegistrationModal';
import registration from '../../../reducers/registration/registration';
import { renderInVolto } from '../../../testing/render';
import { renderWithServer } from '../../../testing/server';
import type {
  RegistrationFormProps,
  RegistrationModalProps,
} from '@plone-collective/techevent/types/registration';

const props = (data: Record<string, unknown> = {}) =>
  blockViewProps({ type: 'eventRegistration', data });

const button = (container: HTMLElement) =>
  container.querySelector('button.registration-button') as HTMLButtonElement;

/** The modal renders in a portal, outside the block. */
const modal = () => document.body.querySelector('.registration-modal');

function openModal(container: HTMLElement) {
  fireEvent.click(button(container));
  return modal();
}

afterEach(() => {
  // Put the default components back after a test replaced one
  config.registerComponent({
    name: 'TechEventRegistrationModal',
    component: RegistrationModal,
  });
  config.registerComponent({
    name: 'TechEventRegistrationForm',
    component: RegistrationForm,
  });
});

describe('Registration block view', () => {
  it('shows a button, not the form', () => {
    const { container } = renderInVolto(
      <View {...props({ title: 'Join us' })} />,
      registrationStore(openStatus),
    );
    expect(container.querySelector('.registration-title')?.textContent).toBe(
      'Join us',
    );
    expect(button(container).textContent).toBe('Register');
    expect(container.querySelector('form')).toBeNull();
    expect(modal()).toBeNull();
  });

  it('uses the button label of the block', () => {
    const { container } = renderInVolto(
      <View {...props({ buttonLabel: 'Get your ticket' })} />,
      registrationStore(openStatus),
    );
    expect(button(container).textContent).toBe('Get your ticket');
  });

  it('opens the form in a modal', () => {
    const { container } = renderInVolto(
      <View {...props({ title: 'Join us' })} />,
      registrationStore(openStatus),
    );
    const dialog = openModal(container);
    expect(dialog?.querySelector('h2')?.textContent).toBe('Join us');
    expect(dialog?.querySelector('form.registration-form')).not.toBeNull();
    expect(
      dialog?.querySelector('.registration-deadline')?.textContent,
    ).toMatch(/^Registration closes on/);
  });

  it('closes the modal', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(openStatus),
    );
    const dialog = openModal(container);
    fireEvent.click(dialog!.querySelector('.registration-close')!);
    expect(modal()).toBeNull();
  });

  it('pre-fills the form for a logged-in user', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(memberStatus, true),
    );
    const email = openModal(container)?.querySelector(
      'input[name="email"]',
    ) as HTMLInputElement;
    expect(email.value).toBe('ada@example.org');
  });

  it('sends anonymous visitors to log in, and back, when only accounts register', () => {
    const { container } = render(
      <Wrapper
        anonymous
        location="/event/join?day=1"
        customStore={registrationStore(memberStatus)}
      >
        <View {...props()} />
      </Wrapper>,
    );
    expect(container.querySelector('button')).toBeNull();
    expect(container.textContent).toContain(
      'Log in to register for this event.',
    );
    expect(container.querySelector('a')?.getAttribute('href')).toBe(
      '/login?return_url=%2Fevent%2Fjoin',
    );
  });

  it('shows the registration in the modal once registered', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(registeredStatus, true),
    );
    expect(button(container).textContent).toBe('Your registration');
    const dialog = openModal(container);
    expect(dialog?.querySelector('h2')?.textContent).toBe('Your registration');
    expect(dialog?.querySelector('form')).toBeNull();
    expect(dialog?.querySelector('.registration-code')?.textContent).toBe(
      'PYC26-7KQ3M9XD',
    );
    expect(dialog?.textContent).toContain('Cancel my registration');
  });

  it('keeps the registration reachable after registration closes', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(
        { ...registeredStatus, state: 'closed', open: false },
        true,
      ),
    );
    expect(button(container).textContent).toBe('Your registration');
  });

  it('says when no ticket is available', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore({ ...ticketsStatus, tickets: [] }, true),
    );
    expect(button(container)).toBeNull();
    expect(container.querySelector('.registration-notice')?.textContent).toBe(
      'No tickets are available.',
    );
  });

  it('offers registration while a ticket is available', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(ticketsStatus, true),
    );
    expect(button(container)).not.toBeNull();
  });

  it('says registration is not open', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(closedStatus, true),
    );
    expect(button(container)).toBeNull();
    expect(container.querySelector('.registration-notice')?.textContent).toBe(
      'Registration is not open.',
    );
  });

  it('says the deadline passed, although the database is open', () => {
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(expiredStatus, true),
    );
    expect(expiredStatus.state).toBe('open');
    expect(button(container)).toBeNull();
    expect(container.querySelector('.registration-notice')?.textContent).toBe(
      'The registration deadline has passed.',
    );
  });

  it('shows nothing to visitors when the event takes no registrations', () => {
    const { container } = renderInVolto(
      <View {...props({ title: 'Join us' })} />,
      registrationStore(null),
    );
    expect(container.textContent).toBe('');
  });

  it('tells editors the event takes no registrations', () => {
    const { container } = renderInVolto(
      <View {...props()} isEditMode />,
      registrationStore(null),
    );
    expect(container.textContent).toContain(
      'This event has no Attendees container',
    );
  });

  it('does not open the modal while editing', () => {
    const { container } = renderInVolto(
      <View {...props()} isEditMode />,
      registrationStore(openStatus),
    );
    fireEvent.click(button(container));
    expect(modal()).toBeNull();
  });
});

describe('Registration block with a server', () => {
  const event = registrationStore(null, true);
  const anonymous = registrationStore(null);
  const setup = (
    answer: Parameters<typeof renderWithServer>[1]['answer'],
    state = event,
  ) =>
    renderWithServer(<View {...props({ title: 'Join us' })} />, {
      reducers: { registration },
      state,
      answer,
    });

  it('says that it did not load, and tries again', async () => {
    let works = false;
    const { container, requests } = setup(() => {
      if (!works) throw new Error('Internal details');
      return openStatus;
    });
    const alert = await screen.findByRole('alert');
    expect(alert.textContent).toBe(
      "The registration didn't loadTry again in a few minutes.",
    );
    works = true;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByRole('button', { name: 'Register' });
    // The button that was pressed is gone: the next one has the focus
    await waitFor(() => expect(document.activeElement).toBe(button(container)));
    expect(requests).toHaveLength(2);
  });

  it('gives the focus back to the button of the block', async () => {
    const { container } = setup(() => openStatus);
    const open = await screen.findByRole('button', { name: 'Register' });
    open.focus();
    fireEvent.click(open);
    await waitFor(() =>
      expect(modal()?.contains(document.activeElement)).toBe(true),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    await waitFor(() => expect(document.activeElement).toBe(button(container)));
  });

  it('shows what happens next in place of the form, with the focus on it', async () => {
    setup(
      (request) => (request.op === 'get' ? openStatus : anonymousRegistration),
      anonymous,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
    const dialog = screen.getByRole('dialog');
    const texts = { 'First name': 'Ada', 'Last name': 'Lovelace' };
    Object.entries({ ...texts, Email: 'ada@example.org' }).forEach(
      ([label, value]) =>
        fireEvent.change(within(dialog).getByLabelText(label), {
          target: { value },
        }),
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Register' }));
    expect(
      await within(dialog).findByText(/check your email/i, { exact: false }),
    ).toBeTruthy();
    expect(dialog.querySelector('.registration-code')).toBeNull();
    const body = dialog.querySelector('.registration-modal-body');
    await waitFor(() => expect(document.activeElement).toBe(body));
    // Without an account, there is no way to know who cancels
    expect(within(dialog).queryByText('Cancel my registration')).toBeNull();
  });

  it('keeps what the visitor typed when the server refuses it', async () => {
    setup((request) => {
      if (request.op === 'get') return openStatus;
      throw new Error('This ticket is not available.');
    }, anonymous);
    fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
    const dialog = screen.getByRole('dialog');
    ['First name', 'Last name', 'Email'].forEach((label) =>
      fireEvent.change(within(dialog).getByLabelText(label), {
        target: { value: 'ada@example.org' },
      }),
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Register' }));
    const alert = await within(dialog).findByRole('alert');
    expect(alert.textContent).toContain('not available');
    expect(document.activeElement).toBe(alert.parentElement);
    const email = within(dialog).getByLabelText('Email') as HTMLInputElement;
    expect(email.value).toBe('ada@example.org');
  });

  it('cancels a registration in the dialog', async () => {
    setup((request) =>
      request.op === 'get'
        ? registeredStatus
        : { ...registeredStatus.registration, state: 'cancelled' },
    );
    fireEvent.click(
      await screen.findByRole('button', { name: 'Your registration' }),
    );
    const dialog = screen.getByRole('dialog');
    const press = (name: string) =>
      fireEvent.click(within(dialog).getByRole('button', { name }));
    press('Cancel my registration');
    press('Yes, cancel it');
    expect((await within(dialog).findByRole('status')).textContent).toBe(
      'Your registration is cancelled.',
    );
    expect(dialog.querySelector('.registration-state')?.textContent).toBe(
      'Cancelled',
    );
  });
});

describe('Registration block components', () => {
  it('uses the modal registered in the component registry', () => {
    const CustomModal = ({ open, status }: RegistrationModalProps) =>
      open ? <div className="custom-modal">{status.state}</div> : null;
    config.registerComponent({
      name: 'TechEventRegistrationModal',
      component: CustomModal,
    });
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(openStatus),
    );
    fireEvent.click(button(container));
    expect(container.querySelector('.custom-modal')?.textContent).toBe('open');
    expect(modal()).toBeNull();
  });

  it('uses the form registered in the component registry', () => {
    const CustomForm = ({ defaults }: RegistrationFormProps) => (
      <p className="custom-form">{defaults?.email}</p>
    );
    config.registerComponent({
      name: 'TechEventRegistrationForm',
      component: CustomForm,
    });
    const { container } = renderInVolto(
      <View {...props()} />,
      registrationStore(memberStatus, true),
    );
    const dialog = openModal(container);
    expect(dialog?.querySelector('.custom-form')?.textContent).toBe(
      'ada@example.org',
    );
    expect(dialog?.querySelector('form.registration-form')).toBeNull();
  });
});
