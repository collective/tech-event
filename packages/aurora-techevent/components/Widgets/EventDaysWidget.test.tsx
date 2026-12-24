import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import config from '@plone/registry';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EventDaysWidget } from './EventDaysWidget';

const apiPath = 'http://localhost:8080/Plone';
const schedule = {
  items: [
    { id: '2026-06-10', items: [], rooms: [] },
    { id: '2026-06-11T00:00:00+00:00', items: [], rooms: [] },
  ],
};

beforeEach(() => {
  config.settings.apiPath = apiPath;
});

afterEach(() => {
  Reflect.deleteProperty(config.settings, 'apiPath');
  vi.unstubAllGlobals();
});

describe('EventDaysWidget', () => {
  it('offers the days of the site schedule, and checks the chosen ones', async () => {
    const fetchMock = vi.fn(
      async () => new Response(JSON.stringify(schedule), { status: 200 }),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<EventDaysWidget value={['2026-06-11']} />);

    await waitFor(() =>
      expect(screen.getByRole('checkbox', { name: '2026-06-10' })).toBeInTheDocument(),
    );
    expect(screen.getByRole('checkbox', { name: '2026-06-11' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: '2026-06-10' })).not.toBeChecked();
    expect(fetchMock).toHaveBeenCalledWith(
      `${apiPath}/@schedule`,
      expect.anything(),
    );
  });

  it('reports the days picked, with the ones already chosen', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify(schedule), { status: 200 })),
    );
    const onChange = vi.fn();
    render(<EventDaysWidget value={['2026-06-11']} onChange={onChange} />);

    const first = await screen.findByRole('checkbox', { name: '2026-06-10' });
    fireEvent.click(first);
    expect(onChange).toHaveBeenLastCalledWith(['2026-06-11', '2026-06-10']);
  });

  it('offers no days when the schedule cannot be loaded', async () => {
    let request: Promise<Response> = Promise.resolve(new Response(''));
    vi.stubGlobal(
      'fetch',
      vi.fn(() => {
        request = Promise.resolve(
          new Response('', { status: 500, statusText: 'Server Error' }),
        );
        return request;
      }),
    );
    render(<EventDaysWidget value={[]} />);

    // Let the failed request settle inside act, then check nothing was offered.
    await act(async () => {
      await request.catch(() => undefined);
    });
    expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
  });
});
