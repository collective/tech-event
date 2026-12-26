import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { useRouteLoaderData } from 'react-router';
import config from '@plone/registry';
import type { BlockViewProps } from '@plone/types';
import type { RegistrationStatus } from '@plone-collective/techevent/types/registration';
import { RegistrationBlockView } from './View';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
  useLocation: () => ({ pathname: '/registration' }),
}));

const EVENT = 'http://localhost:8080/Plone/event';

/** The properties of a page that inherits the settings of the event. */
const properties = {
  '@components': {
    inherit: {
      'collective.techevent.event_settings': {
        from: { '@id': EVENT, title: 'Event' },
        data: { days: [] },
      },
    },
  },
} as never;

const status = (
  overrides: Partial<RegistrationStatus> = {},
): RegistrationStatus => ({
  '@id': `${EVENT}/attendees`,
  state: 'open',
  open: true,
  closes_at: null,
  expired: false,
  allow_anonymous_registration: true,
  registration_confirmation: 'email',
  requires_ticket: false,
  tickets: [],
  registration: null,
  defaults: undefined,
  ...overrides,
});

const props = (data: Record<string, unknown> = {}): BlockViewProps =>
  ({ data, properties, className: undefined }) as never;

/** Answers the status route with the status, or with an HTTP status. */
const answerStatus = (value: RegistrationStatus | number) =>
  vi.fn(async (_url: string) =>
    typeof value === 'number'
      ? new Response(JSON.stringify({ message: 'nope' }), { status: value })
      : new Response(JSON.stringify(value), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
  );

beforeAll(() => {
  config.settings.apiPath = 'http://localhost:8080/Plone';
});

beforeEach(() => {
  vi.mocked(useRouteLoaderData).mockReturnValue({
    isAuthenticated: false,
  } as never);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('RegistrationBlockView', () => {
  it('reads the status of the event through the resource route', async () => {
    const fetchMock = answerStatus(status());
    vi.stubGlobal('fetch', fetchMock);
    render(<RegistrationBlockView {...props()} />);
    await screen.findByRole('button', { name: 'Register' });
    expect(fetchMock.mock.calls[0][0]).toBe('/@techevent-registration/event');
  });

  it('opens the registration form in a dialog with a title', async () => {
    vi.stubGlobal('fetch', answerStatus(status()));
    render(<RegistrationBlockView {...props({ title: 'Join us' })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
    const dialog = await screen.findByRole('dialog', { name: 'Join us' });
    expect(
      within(dialog).getByRole('textbox', { name: 'First name' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('textbox', { name: 'Last name' }),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByRole('textbox', { name: 'Email' }),
    ).toBeInTheDocument();
  });

  it('uses the button label of the block', async () => {
    vi.stubGlobal('fetch', answerStatus(status()));
    render(
      <RegistrationBlockView {...props({ buttonLabel: 'Sign up now' })} />,
    );
    expect(
      await screen.findByRole('button', { name: 'Sign up now' }),
    ).toBeInTheDocument();
  });

  it('shows the registration of the user, when there is one', async () => {
    vi.stubGlobal(
      'fetch',
      answerStatus(
        status({
          registration: {
            code: 'ABC123',
            state: 'registered',
            first_name: 'Ada',
            last_name: 'Lovelace',
            email: 'ada@example.org',
            email_verified: true,
            ticket: null,
          },
        }),
      ),
    );
    render(<RegistrationBlockView {...props()} />);
    fireEvent.click(
      await screen.findByRole('button', { name: 'Your registration' }),
    );
    const dialog = await screen.findByRole('dialog', {
      name: 'Your registration',
    });
    expect(within(dialog).getByText('ABC123')).toBeInTheDocument();
  });

  it('says that registration is not open, and why', async () => {
    vi.stubGlobal(
      'fetch',
      answerStatus(status({ open: false, expired: true })),
    );
    render(<RegistrationBlockView {...props()} />);
    expect(
      await screen.findByText('The registration deadline has passed.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('says that no tickets are available when the event sells tickets', async () => {
    vi.stubGlobal(
      'fetch',
      answerStatus(status({ requires_ticket: true, tickets: [] })),
    );
    render(<RegistrationBlockView {...props()} />);
    expect(
      await screen.findByText('No tickets are available.'),
    ).toBeInTheDocument();
  });

  it('sends a visitor to log in, and back to the page, when anonymous registration is off', async () => {
    vi.stubGlobal(
      'fetch',
      answerStatus(status({ allow_anonymous_registration: false })),
    );
    render(<RegistrationBlockView {...props()} />);
    expect(
      await screen.findByText('Log in to register for this event.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/login?return_url=%2Fregistration',
    );
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('offers the form to a logged-in visitor when anonymous registration is off', async () => {
    vi.mocked(useRouteLoaderData).mockReturnValue({
      isAuthenticated: true,
    } as never);
    vi.stubGlobal(
      'fetch',
      answerStatus(status({ allow_anonymous_registration: false })),
    );
    render(<RegistrationBlockView {...props()} />);
    expect(
      await screen.findByRole('button', { name: 'Register' }),
    ).toBeInTheDocument();
  });

  it('shows nothing when the event has no registration', async () => {
    vi.stubGlobal('fetch', answerStatus(404));
    const { container } = render(<RegistrationBlockView {...props()} />);
    await waitFor(() =>
      expect(screen.queryByRole('alert')).not.toBeInTheDocument(),
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('says to an editor that the event has no registration', async () => {
    vi.stubGlobal('fetch', answerStatus(404));
    render(<RegistrationBlockView {...props()} isEditMode />);
    expect(
      await screen.findByText('This event does not take registrations.'),
    ).toBeInTheDocument();
  });

  it('says that it did not load, and tries again', async () => {
    vi.stubGlobal('fetch', answerStatus(500));
    render(<RegistrationBlockView {...props()} />);
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent("The registration didn't load");
    // The answer of the server is for developers
    expect(alert).not.toHaveTextContent('nope');
    vi.stubGlobal('fetch', answerStatus(status()));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    // The button that was pressed is gone: the next one has the focus
    const register = await screen.findByRole('button', { name: 'Register' });
    await waitFor(() => expect(register).toHaveFocus());
  });

  it('keeps the code of a new registration when the next request fails', async () => {
    const answers = [
      () => status(),
      () => ({
        code: 'ABC123',
        state: 'pending',
        first_name: 'Ada',
        last_name: 'Lovelace',
        email: 'ada@example.org',
        email_verified: false,
      }),
    ];
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        const answer = answers.shift();
        return new Response(JSON.stringify(answer?.() ?? {}), {
          status: answer ? 200 : 502,
        });
      }),
    );
    render(<RegistrationBlockView {...props()} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Register' }));
    const dialog = screen.getByRole('dialog');
    ['First name', 'Last name', 'Email'].forEach((name) =>
      fireEvent.change(within(dialog).getByRole('textbox', { name }), {
        target: { value: 'ada@example.org' },
      }),
    );
    fireEvent.click(within(dialog).getByRole('button', { name: 'Register' }));
    expect(await within(dialog).findByText('ABC123')).toBeInTheDocument();
  });

  it('renders nothing without an event', () => {
    const fetchMock = vi.fn(
      async () =>
        new Response(JSON.stringify({ eventRoot: '' }), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    const emptyProps = {
      data: {},
      properties: {},
    } as unknown as BlockViewProps;
    const { container } = render(<RegistrationBlockView {...emptyProps} />);
    expect(container).toBeEmptyDOMElement();
    // Only the event root of the page is asked for, never the registration
    const urls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(urls.every((url) => url.includes('@techevent-event-root'))).toBe(
      true,
    );
  });
});
