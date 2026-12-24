import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RegistrationModal from './RegistrationModal';
import type {
  Registration,
  RegistrationStatus,
} from '@plone-collective/techevent/types/registration';

const status = (
  overrides: Partial<RegistrationStatus> = {},
): RegistrationStatus => ({
  '@id': 'http://localhost:8080/Plone/event/attendees',
  state: 'open',
  open: true,
  closes_at: null,
  expired: false,
  allow_anonymous_registration: true,
  registration_confirmation: 'email',
  requires_ticket: false,
  tickets: [],
  registration: null,
  defaults: {
    first_name: 'Ada',
    last_name: 'Lovelace',
    email: 'ada@example.org',
  },
  ...overrides,
});

const registration: Registration = {
  code: 'ABC123',
  state: 'pending',
  first_name: 'Ada',
  last_name: 'Lovelace',
  email: 'ada@example.org',
  email_verified: true,
  ticket: { UID: 't1', title: 'Early bird', description: '', admission: true },
};

const handlers = () => ({
  onClose: vi.fn(),
  onRegister: vi.fn(),
  onCancel: vi.fn(),
});

describe('RegistrationModal', () => {
  it('opens the form in a dialog named by the title, with the deadline', () => {
    const h = handlers();
    render(
      <RegistrationModal
        open
        title="Join us"
        status={status({ closes_at: '2026-06-01T18:00:00+00:00' })}
        isLoggedIn={false}
        {...h}
      />,
    );
    const dialog = screen.getByRole('dialog', { name: 'Join us' });
    expect(
      within(dialog).getByRole('textbox', { name: 'First name' }),
    ).toHaveValue('Ada');
    expect(
      within(dialog).getByText(/Registration closes on/),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Register' }),
    ).toBeInTheDocument();
  });

  it('sends the form to onRegister', () => {
    const h = handlers();
    render(
      <RegistrationModal
        open
        title="Join us"
        status={status()}
        isLoggedIn={false}
        {...h}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(h.onRegister).toHaveBeenCalledWith({
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.org',
    });
  });

  it('shows the registration of the user, with its code and ticket', () => {
    const h = handlers();
    render(
      <RegistrationModal
        open
        status={status({ registration })}
        isLoggedIn
        {...h}
      />,
    );
    const dialog = screen.getByRole('dialog', { name: 'Your registration' });
    expect(within(dialog).getByText('ABC123')).toBeInTheDocument();
    expect(within(dialog).getByText('Early bird')).toBeInTheDocument();
    expect(
      within(dialog).queryByRole('textbox', { name: 'First name' }),
    ).not.toBeInTheDocument();
  });

  it('cancels the registration only after the user confirms', () => {
    const h = handlers();
    render(
      <RegistrationModal
        open
        status={status({ registration })}
        isLoggedIn
        {...h}
      />,
    );
    fireEvent.click(
      screen.getByRole('button', { name: 'Cancel my registration' }),
    );
    expect(h.onCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Yes, cancel it' }));
    expect(h.onCancel).toHaveBeenCalledTimes(1);
  });

  it('offers no cancellation to a visitor who is not logged in', () => {
    render(
      <RegistrationModal
        open
        status={status({ registration })}
        isLoggedIn={false}
        {...handlers()}
      />,
    );
    expect(
      screen.queryByRole('button', { name: 'Cancel my registration' }),
    ).not.toBeInTheDocument();
  });

  it('closes with its close button', () => {
    const h = handlers();
    render(
      <RegistrationModal
        open
        title="Join us"
        status={status()}
        isLoggedIn={false}
        {...h}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(h.onClose).toHaveBeenCalled();
  });

  it('renders no dialog while closed', () => {
    render(
      <RegistrationModal
        open={false}
        status={status()}
        isLoggedIn={false}
        {...handlers()}
      />,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
