import { describe, expect, it, vi } from 'vitest';
import { loader } from './eventRoot';

vi.mock('@plone/aurora/app/middleware.server', () => ({
  ploneClientContext: {},
}));

const colors = { audience: {}, levels: {}, tracks: { plone: '#0000ff' } };

describe('the event root route', () => {
  it('passes on the event root and the colors and the days of the event', async () => {
    const eventRoot = 'http://localhost:8080/Plone/event';
    const getEventRootOf = vi.fn(async () => ({
      data: { eventRoot, colors, days: ['2026-06-10'] },
    }));
    const response = await loader({
      params: { '*': 'day-1/talk' },
      context: { get: () => ({ getEventRootOf }) },
    } as never);
    expect(getEventRootOf).toHaveBeenCalledWith('/day-1/talk');
    expect(await response.json()).toMatchObject({
      eventRootUrl: eventRoot,
      colors,
      days: ['2026-06-10'],
    });
  });
});
