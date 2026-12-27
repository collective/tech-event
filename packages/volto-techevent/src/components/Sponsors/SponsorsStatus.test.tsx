// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from 'vitest';
import SponsorsStatus from './SponsorsStatus';
import { renderInVolto } from '../../testing/render';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('SponsorsStatus', () => {
  it('shows nothing once the sponsors are there', () => {
    const { queryByRole } = renderInVolto(
      <SponsorsStatus loading={false} error={null} />,
    );
    expect(queryByRole('status')).toBeNull();
  });

  it('logs the reason of a failure, and does not show it', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { getByRole } = renderInVolto(
      <SponsorsStatus loading={false} error="500 Server Error" />,
    );
    expect(getByRole('status').textContent).toBe(
      'The sponsors can’t be shown right now.',
    );
    expect(log).toHaveBeenCalledWith(
      'The sponsors did not load: 500 Server Error',
    );
  });
});
