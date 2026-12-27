import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import RegistrationForm from './RegistrationForm';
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

  it('shows each error below its field, takes the focus and does not submit', () => {
    const onSubmit = vi.fn();
    render(<RegistrationForm tickets={[]} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));

    expect(onSubmit).not.toHaveBeenCalled();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Check the fields marked below.');
    expect(alert.parentElement).toHaveFocus();
    const email = screen.getByRole('textbox', { name: 'Email' });
    expect(email).toHaveAttribute('aria-invalid', 'true');
    const errorId = email.getAttribute('aria-describedby');
    expect(errorId).toBeTruthy();
    expect(document.getElementById(errorId as string)).toHaveTextContent(
      'Enter an email address, such as ada@example.org',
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

  it('asks to choose one of several tickets', () => {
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
    fireEvent.click(screen.getByRole('button', { name: 'Register' }));
    expect(
      screen.getByRole('radiogroup', { name: 'Ticket' }),
    ).toHaveAccessibleDescription('Choose a ticket');
    expect(onSubmit).not.toHaveBeenCalled();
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

  it('shows why the server refused it, and keeps the text', () => {
    const { rerender } = render(
      <RegistrationForm tickets={[]} onSubmit={vi.fn()} />,
    );
    fill('Email', 'ada@example.org');
    rerender(
      <RegistrationForm
        tickets={[]}
        error="The registration is not open."
        onSubmit={vi.fn()}
      />,
    );
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('The registration is not open.');
    expect(alert.parentElement).toHaveFocus();
    expect(screen.getByRole('textbox', { name: 'Email' })).toHaveValue(
      'ada@example.org',
    );
  });

  it('says that it is sending, and does not send twice', () => {
    const onSubmit = vi.fn();
    render(<RegistrationForm tickets={[]} submitting onSubmit={onSubmit} />);
    const button = screen.getByRole('button', { name: 'Registering…' });
    expect(button).toHaveAttribute('aria-disabled', 'true');
    // It keeps the focus, which a disabled button would lose
    expect(button).toBeEnabled();
    fill('First name', 'Ada');
    fill('Last name', 'Lovelace');
    fill('Email', 'ada@example.org');
    fireEvent.click(button);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
