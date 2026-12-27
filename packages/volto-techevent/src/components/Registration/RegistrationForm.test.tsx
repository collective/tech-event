// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { fireEvent } from '@testing-library/react';
import RegistrationForm from './RegistrationForm';
import { tickets } from './fixtures';
import { renderInVolto } from '../../testing/render';

const value = (container: HTMLElement, name: string) =>
  (container.querySelector(`input[name="${name}"]`) as HTMLInputElement).value;

describe('RegistrationForm', () => {
  it('is empty for an anonymous visitor', () => {
    const { container } = renderInVolto(
      <RegistrationForm onSubmit={vi.fn()} />,
    );
    expect(value(container, 'first_name')).toBe('');
    expect(value(container, 'email')).toBe('');
  });

  it('is pre-filled from the account', () => {
    const { container } = renderInVolto(
      <RegistrationForm
        defaults={{
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
        }}
        onSubmit={vi.fn()}
      />,
    );
    expect(value(container, 'first_name')).toBe('Ada');
    expect(value(container, 'last_name')).toBe('Lovelace');
    expect(value(container, 'email')).toBe('ada@example.org');
  });

  it('submits the trimmed data', () => {
    const onSubmit = vi.fn();
    const { container } = renderInVolto(
      <RegistrationForm
        defaults={{
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
        }}
        onSubmit={onSubmit}
      />,
    );
    fireEvent.change(container.querySelector('input[name="email"]')!, {
      target: { value: ' work@example.org ' },
    });
    fireEvent.submit(container.querySelector('form')!);
    expect(onSubmit).toHaveBeenCalledWith({
      first_name: 'Ada',
      last_name: 'Lovelace',
      email: 'work@example.org',
    });
  });

  it('shows the error of a refused registration', () => {
    const { container } = renderInVolto(
      <RegistrationForm
        error="This email is already registered for this event."
        onSubmit={vi.fn()}
      />,
    );
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      'Not registered yetThis email is already registered for this event.',
    );
  });

  it('does not ask for a ticket without tickets', () => {
    const { container } = renderInVolto(
      <RegistrationForm onSubmit={vi.fn()} />,
    );
    expect(container.querySelector('.registration-tickets')).toBeNull();
  });

  it('needs no choice for the only ticket, and submits it', () => {
    const onSubmit = vi.fn();
    const { container } = renderInVolto(
      <RegistrationForm
        defaults={{
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
        }}
        tickets={[tickets[0]]}
        onSubmit={onSubmit}
      />,
    );
    expect(container.querySelector('.registration-tickets')).toBeNull();
    fireEvent.submit(container.querySelector('form')!);
    expect(onSubmit.mock.calls[0][0].ticket).toBe('ticket-full');
  });

  it('requires a choice between several tickets', () => {
    const onSubmit = vi.fn();
    const { container } = renderInVolto(
      <RegistrationForm
        defaults={{
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
        }}
        tickets={tickets}
        onSubmit={onSubmit}
      />,
    );
    expect(
      container.querySelector('.registration-ticket-description')?.textContent,
    ).toBe('All days and tutorials');
    fireEvent.submit(container.querySelector('form')!);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(
      container.querySelector('#registration-ticket-error')?.textContent,
    ).toBe('Choose a ticket');
    fireEvent.click(
      container.querySelector('#registration-ticket-ticket-tutorials')!,
    );
    fireEvent.submit(container.querySelector('form')!);
    expect(onSubmit.mock.calls[0][0].ticket).toBe('ticket-tutorials');
  });

  const field = (container: HTMLElement, name: string) =>
    container.querySelector(`input[name="${name}"]`) as HTMLInputElement;
  const submit = (container: HTMLElement) =>
    fireEvent.submit(container.querySelector('form')!);

  it('tells the browser what each field is', () => {
    const { container } = renderInVolto(
      <RegistrationForm onSubmit={vi.fn()} />,
    );
    expect(
      Array.from(container.querySelectorAll('input')).map((input) => [
        input.labels?.[0].textContent,
        input.autocomplete,
        input.required,
      ]),
    ).toEqual([
      ['First name', 'given-name', true],
      ['Last name', 'family-name', true],
      ['Email', 'email', true],
    ]);
  });

  it('says below each field how to correct it, and keeps the text', () => {
    const onSubmit = vi.fn();
    const { container } = renderInVolto(
      <RegistrationForm onSubmit={onSubmit} />,
    );
    fireEvent.change(field(container, 'email'), { target: { value: 'ada@' } });
    submit(container);
    expect(onSubmit).not.toHaveBeenCalled();
    const errors = ['first_name', 'last_name', 'email'].map((name) => {
      const input = field(container, name);
      expect(input.getAttribute('aria-invalid')).toBe('true');
      const id = input.getAttribute('aria-describedby')!;
      return container.querySelector(`#${id}`)?.textContent;
    });
    expect(errors).toEqual([
      'Enter your first name',
      'Enter your last name',
      'Enter an email address, such as ada@example.org',
    ]);
    expect(value(container, 'email')).toBe('ada@');
  });

  it('moves the focus to the reason each time it is refused', () => {
    const { container } = renderInVolto(
      <RegistrationForm onSubmit={vi.fn()} />,
    );
    const summary = () => container.querySelector('.registration-form-summary');
    submit(container);
    expect(document.activeElement).toBe(summary());
    expect(summary()?.textContent).toBe(
      'Not registered yetCheck the fields marked below.',
    );
    field(container, 'email').focus();
    submit(container);
    expect(document.activeElement).toBe(summary());
  });

  it('marks only the fields that are wrong', () => {
    const { container } = renderInVolto(
      <RegistrationForm
        defaults={{ first_name: 'Ada', last_name: 'Lovelace', email: '' }}
        onSubmit={vi.fn()}
      />,
    );
    submit(container);
    expect(
      Array.from(container.querySelectorAll('[aria-invalid]')).map((input) =>
        input.getAttribute('name'),
      ),
    ).toEqual(['email']);
  });

  it('takes an error away once its field is corrected, and leaves the focus', () => {
    const { container } = renderInVolto(
      <RegistrationForm tickets={tickets} onSubmit={vi.fn()} />,
    );
    submit(container);
    const radio = container.querySelector(
      '#registration-ticket-ticket-full',
    ) as HTMLInputElement;
    radio.focus();
    fireEvent.click(radio);
    expect(container.querySelector('#registration-ticket-error')).toBeNull();
    expect(container.querySelector('#registration-email-error')).not.toBeNull();
    expect(document.activeElement).toBe(radio);
  });

  it('says that it is sending, and does not send twice', () => {
    const onSubmit = vi.fn();
    const { container } = renderInVolto(
      <RegistrationForm
        defaults={{
          first_name: 'Ada',
          last_name: 'Lovelace',
          email: 'ada@example.org',
        }}
        submitting
        onSubmit={onSubmit}
      />,
    );
    const button = container.querySelector('button')!;
    expect(button.textContent).toBe('Registering…');
    expect(button.getAttribute('aria-disabled')).toBe('true');
    // It keeps the focus, which a disabled button would lose
    expect(button.disabled).toBe(false);
    submit(container);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
