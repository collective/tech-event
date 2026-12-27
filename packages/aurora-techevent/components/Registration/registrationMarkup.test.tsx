import { fireEvent, render, screen } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  attendee,
  expectedRegistrationMarkup as expected,
  listing,
  outline,
  pending,
  tickets,
} from '../../../techevent/testing/registrationMarkup';
import { AttendeeView } from '../Attendee/AttendeeView';
import { ManageRegistrations } from '../ManageRegistrations/ManageRegistrations';
import { RegistrationForm } from './RegistrationForm';
import { RegistrationSummary } from './RegistrationSummary';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const markup = (container: HTMLElement, selector: string) =>
  outline(container.querySelector(selector)!);

afterEach(() => vi.unstubAllGlobals());

describe('The registration has the same elements and classes as in Volto', () => {
  it('in the form with errors', () => {
    const { container } = render(
      <RegistrationForm tickets={tickets} onSubmit={vi.fn()} />,
    );
    fireEvent.click(screen.getByRole('button'));
    expect(markup(container, 'form')).toBe(expected.form);
  });

  it('in the summary, with the question', () => {
    const { container } = render(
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
    vi.mocked(useRouteLoaderData).mockReturnValue({
      content: attendee,
    } as never);
    const { container } = render(<AttendeeView />);
    expect(markup(container, '.registration-summary')).toBe(expected.attendee);
  });

  it('at the desk', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(listing))),
    );
    const { container } = render(
      <ManageRegistrations container="/event/attendees" />,
    );
    await screen.findByRole('table');
    expect(markup(container, '.attendees-list')).toBe(expected.desk);
  });
});
