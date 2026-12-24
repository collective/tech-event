import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RegistrationForm, { validateRegistration } from './RegistrationForm';
import type { Ticket } from '@plone-collective/techevent/types/registration';

const ticket = (UID: string, title: string, description = ''): Ticket => ({
  UID,
  title,
  description,
  admission: true,
});

const fill = (label: string, value: string) =>
  fireEvent.change(screen.getByRole('textbox', { name: label }), {
    target: { value },
  });

describe('validateRegistration', () => {
  it('asks for both names and a valid email', () => {
    expect(
      validateRegistration(
        { first_name: ' ', last_name: '', email: 'ada' },
        '',
        false,
      ),
    ).toEqual({
      first_name: 'Enter your first name.',
      last_name: 'Enter your last name.',
      email: 'Enter a valid email address.',
    });
  });

  it('accepts a complete form without tickets', () => {
    expect(
      validateRegistration(
        { first_name: 'Ada', last_name: 'Lovelace', email: 'ada@example.org' },
        '',
        false,
      ),
    ).toEqual({});
  });

  it('asks for a ticket only when the event has several', () => {
    const data = { first_name: 'Ada', last_name: 'L', email: 'a@b.org' };
    expect(validateRegistration(data, '', true)).toEqual({
      ticket: 'Choose a ticket.',
    });
    expect(validateRegistration(data, 'uid', true)).toEqual({});
  });
});

describe('RegistrationForm', () => {
  it('labels each field, and fills in the defaults of a logged-in user', () => {
    render(
      <RegistrationForm
        defaults={{
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
        }}
        tickets={[]}
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveValue(
      'Ada',
    );
    expect(screen.getByRole('textbox', { name: 'Last name' })).toHaveValue(
      'Lovelace',
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue(
      'ada@example.org',
    );
    expect(screen.getByRole('textbox', { name: 'Email' })).toBeRequired();
  });

  it('shows each error next to its field and does not submit', () => {
    const onSubmit = vi.fn();
    render(<RegistrationForm tickets={[]} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    expect(onSubmit).not.toHaveBeenCalled();
    const email = screen.getByRole('textbox', { name: 'Email' });
    expect(email).toHaveAttribute('aria-invalid', 'true');
    const errorId = email.getAttribute('aria-describedby');
    expect(errorId).toBeTruthy();
    expect(document.getElementById(errorId as string)).toHaveTextContent(
      'Enter a valid email address.',
    );
    expect(screen.getByRole('textbox', { name: 'First name' })).toHaveAttribute(
      'aria-invalid',
      'true',
    );
  });

  it('sends the trimmed values of a valid form', () => {
    const onSubmit = vi.fn();
    render(<RegistrationForm tickets={[]} onSubmit={onSubmit} />);
    fill('First name', ' Ada ');
    fill('Last name', 'Lovelace');
    fill('Email', ' ada@example.org ');
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(onSubmit).toHaveBeenCalledWith({
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'ada@example.org',
    });
  });

  it('chooses one of several tickets before it can register', () => {
    const onSubmit = vi.fn();
    render(
      <RegistrationForm
        tickets={[
          ticket('t1', 'Early bird', 'Until June'),
          ticket('t2', 'Regular'),
        ]}
        onSubmit={onSubmit}
      />,
    );
    expect(screen.getByRole('button', { name: 'Register' })).toBeDisabled();
    fireEvent.click(screen.getByRole('radio', { name: /Early bird/ }));
    fill('First name', 'Ada');
    fill('Last name', 'Lovelace');
    fill('Email', 'ada@example.org');
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ ticket: 't1' }),
    );
  });

  it('takes the only ticket without asking', () => {
    const onSubmit = vi.fn();
    render(
      <RegistrationForm
        tickets={[ticket('only', 'Free')]}
        onSubmit={onSubmit}
      />,
    );
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
    fill('First name', 'Ada');
    fill('Last name', 'Lovelace');
    fill('Email', 'ada@example.org');
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ ticket: 'only' }),
    );
  });

  it('shows the error of a refused registration, and waits while sending', () => {
    render(
      <RegistrationForm
        tickets={[]}
        submitting
        error="The registration is not open."
        onSubmit={vi.fn()}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'The registration is not open.',
    );
    expect(screen.getByRole('button', { name: 'Register' })).toBeDisabled();
  });
});
