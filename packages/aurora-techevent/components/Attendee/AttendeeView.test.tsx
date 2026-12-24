import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useRouteLoaderData } from 'react-router';
import { AttendeeView } from './AttendeeView';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const attendee = {
  id: 'ABC123',
  title: 'Ada Lovelace',
  email: 'ada@example.org',
  email_verified: true,
  review_state: 'registered',
  ticket: { token: 'early', title: 'Early bird' },
};

beforeEach(() => {
  vi.mocked(useRouteLoaderData).mockReturnValue({ content: attendee } as never);
});

describe('AttendeeView', () => {
  it('shows the name, the code, the ticket, the email and the state of the registration', () => {
    render(<AttendeeView />);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Ada Lovelace' }),
    ).toBeInTheDocument();
    expect(screen.getByText('ABC123')).toBeInTheDocument();
    expect(screen.getByText('Early bird')).toBeInTheDocument();
    expect(screen.getByText('ada@example.org')).toBeInTheDocument();
    expect(screen.getByText('Registered')).toBeInTheDocument();
    expect(screen.getByText('(Email confirmed)')).toBeInTheDocument();
  });

  it('says when the email address is not confirmed', () => {
    vi.mocked(useRouteLoaderData).mockReturnValue({
      content: { ...attendee, email_verified: false },
    } as never);
    render(<AttendeeView />);
    expect(screen.getByText('(Email not confirmed)')).toBeInTheDocument();
  });

  it('renders nothing outside of the content', () => {
    vi.mocked(useRouteLoaderData).mockReturnValue(undefined as never);
    const { container } = render(<AttendeeView />);
    expect(container).toBeEmptyDOMElement();
  });
});
