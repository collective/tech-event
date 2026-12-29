// @vitest-environment jsdom
import React, { useState } from 'react';
import { describe, it, expect, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import RegistrationSummary from './RegistrationSummary';
import {
  anonymousRegistration,
  pendingRegistration,
  registration,
  tickets,
} from './fixtures';
import { renderInVolto } from '../../testing/render';

describe('RegistrationSummary', () => {
  it('shows the code and the state', () => {
    const { container } = renderInVolto(
      <RegistrationSummary registration={registration} />,
    );
    expect(container.querySelector('.registration-code')?.textContent).toBe(
      'PYC26-7KQ3M9XD',
    );
    expect(container.querySelector('.registration-state')?.textContent).toBe(
      'Registered',
    );
    expect(container.querySelector('.registration-next-step')).toBeNull();
  });

  it('shows no code to an anonymous registrant, and what happens next', () => {
    const { container } = renderInVolto(
      <RegistrationSummary registration={anonymousRegistration} />,
    );
    expect(container.querySelector('.registration-code')).toBeNull();
    expect(container.querySelector('.registration-state')).toBeNull();
    expect(
      container.querySelector('.registration-next-step')?.textContent,
    ).toMatch(/check your email/i);
    expect(
      container.querySelector('.registration-next-step')?.textContent,
    ).toMatch(/already had a registration/);
  });

  it('asks an unverified registrant to check the email', () => {
    const { container } = renderInVolto(
      <RegistrationSummary registration={pendingRegistration} />,
    );
    expect(
      container.querySelector('.registration-next-step')?.textContent,
    ).toMatch(/Check your email/);
  });

  it('tells a verified registrant the organizers will confirm', () => {
    const { container } = renderInVolto(
      <RegistrationSummary
        registration={{ ...pendingRegistration, email_verified: true }}
      />,
    );
    expect(
      container.querySelector('.registration-next-step')?.textContent,
    ).toBe('The organizers will confirm your registration.');
  });

  it('cancels only after a confirmation', () => {
    const onCancel = vi.fn();
    renderInVolto(
      <RegistrationSummary
        registration={registration}
        canCancel
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByText('Cancel my registration'));
    expect(onCancel).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText('Yes, cancel it'));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('keeps the registration when the user changes their mind', () => {
    const onCancel = vi.fn();
    renderInVolto(
      <RegistrationSummary
        registration={registration}
        canCancel
        onCancel={onCancel}
      />,
    );
    fireEvent.click(screen.getByText('Cancel my registration'));
    fireEvent.click(screen.getByText('Keep my registration'));
    expect(onCancel).not.toHaveBeenCalled();
    expect(screen.getByText('Cancel my registration')).toBeTruthy();
  });

  it.each(['attended', 'cancelled'] as const)(
    'offers no cancel once %s',
    (state) => {
      renderInVolto(
        <RegistrationSummary
          registration={{ ...registration, state }}
          canCancel
          onCancel={vi.fn()}
        />,
      );
      expect(screen.queryByText('Cancel my registration')).toBeNull();
    },
  );

  it('offers no cancel without permission', () => {
    renderInVolto(
      <RegistrationSummary registration={registration} onCancel={vi.fn()} />,
    );
    expect(screen.queryByText('Cancel my registration')).toBeNull();
  });

  it('has no ticket line without a ticket', () => {
    const { container } = renderInVolto(
      <RegistrationSummary registration={registration} />,
    );
    expect(container.querySelector('.registration-ticket')).toBeNull();
  });

  it('shows the ticket', () => {
    const { container } = renderInVolto(
      <RegistrationSummary
        registration={{ ...registration, ticket: tickets[0] }}
      />,
    );
    expect(container.querySelector('.registration-ticket')?.textContent).toBe(
      'Full conference',
    );
  });

  const summary = (
    props: Partial<Parameters<typeof RegistrationSummary>[0]>,
  ) => (
    <RegistrationSummary
      registration={registration}
      canCancel
      onCancel={vi.fn()}
      {...props}
    />
  );
  const button = (name: string) => screen.getByRole('button', { name });

  it('asks in place, with the safe answer first and focused', () => {
    renderInVolto(summary({}));
    fireEvent.click(button('Cancel my registration'));
    expect(
      screen.getAllByRole('button').map((element) => element.textContent),
    ).toEqual(['Keep my registration', 'Yes, cancel it']);
    expect(document.activeElement).toBe(button('Keep my registration'));
    fireEvent.click(button('Keep my registration'));
    expect(document.activeElement).toBe(button('Cancel my registration'));
  });

  it('keeps the question while it cancels, and does not cancel twice', () => {
    const onCancel = vi.fn();
    function Cancelling() {
      const [submitting, setSubmitting] = useState(false);
      return summary({
        submitting,
        onCancel: () => {
          onCancel();
          setSubmitting(true);
        },
      });
    }
    renderInVolto(<Cancelling />);
    fireEvent.click(button('Cancel my registration'));
    fireEvent.click(button('Yes, cancel it'));
    fireEvent.click(button('Cancelling…'));
    expect(onCancel).toHaveBeenCalledTimes(1);
    fireEvent.click(button('Keep my registration'));
    expect(button('Cancelling…')).toBeTruthy();
  });

  it('says that the registration is cancelled', () => {
    function Cancelled() {
      const [state, setState] = useState(registration.state);
      return summary({
        registration: { ...registration, state },
        onCancel: () => setState('cancelled'),
      });
    }
    renderInVolto(<Cancelled />);
    fireEvent.click(button('Cancel my registration'));
    fireEvent.click(button('Yes, cancel it'));
    const status = screen.getByRole('status');
    expect(status.textContent).toBe('Your registration is cancelled.');
    expect(document.activeElement).toBe(status.parentElement);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('says so when it could not cancel, and lets the user try again', () => {
    const onCancel = vi.fn();
    renderInVolto(summary({ error: 'No answer', onCancel }));
    // An error of before the question
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(button('Cancel my registration'));
    expect(screen.queryByRole('alert')).toBeNull();
    fireEvent.click(button('Yes, cancel it'));
    expect(screen.getByRole('alert').textContent).toBe(
      'Your registration is not cancelled No answer',
    );
    fireEvent.click(button('Yes, cancel it'));
    expect(onCancel).toHaveBeenCalledTimes(2);
  });
});
