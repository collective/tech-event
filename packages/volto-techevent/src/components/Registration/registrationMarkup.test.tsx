// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import {
  attendee,
  expectedRegistrationMarkup as expected,
  listing,
  outline,
  pending,
  tickets,
} from '../../../../techevent/testing/registrationMarkup';
import AttendeeView from '../Attendee/AttendeeView';
import ManageRegistrations from '../ManageRegistrations/ManageRegistrations';
import RegistrationForm from './RegistrationForm';
import RegistrationSummary from './RegistrationSummary';
import { attendeesStore } from './fixtures';
import { renderInVolto } from '../../testing/render';

const markup = (container: HTMLElement, selector: string) =>
  outline(container.querySelector(selector)!);

describe('The registration has the same elements and classes as in Aurora', () => {
  it('in the form with errors', () => {
    const { container } = renderInVolto(
      <RegistrationForm tickets={tickets} onSubmit={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(markup(container, 'form')).toBe(expected.form);
  });

  it('in the summary, with the question', () => {
    const { container } = renderInVolto(
      <RegistrationSummary
        registration={pending}
        canCancel
        onCancel={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(markup(container, '.registration-summary')).toBe(expected.summary);
  });

  it('on the page of an attendee', () => {
    const { container } = renderInVolto(<AttendeeView content={attendee} />);
    expect(markup(container, '.registration-summary')).toBe(expected.attendee);
  });

  it('at the desk', () => {
    const { container } = renderInVolto(
      <ManageRegistrations />,
      attendeesStore(listing),
    );
    expect(markup(container, '.attendees-list')).toBe(expected.desk);
  });
});
