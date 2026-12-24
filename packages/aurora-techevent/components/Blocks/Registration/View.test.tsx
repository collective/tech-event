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

  it('tells a visitor to log in, without a link, when anonymous registration is off', async () => {
    vi.stubGlobal(
      'fetch',
      answerStatus(status({ allow_anonymous_registration: false })),
    );
    render(<RegistrationBlockView {...props()} />);
    expect(
      await screen.findByText('Log in to register for this event.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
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

  it('shows the error of a failed status request', async () => {
    vi.stubGlobal('fetch', answerStatus(500));
    render(<RegistrationBlockView {...props()} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('nope');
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
