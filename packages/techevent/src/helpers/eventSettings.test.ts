import { describe, it, expect } from 'vitest';
import {
  getEventRoot,
  getEventSettingsBehavior,
  type WithComponents,
} from './eventSettings';

const content = (inherit?: Record<string, unknown>) =>
  ({
    '@id': 'http://localhost/event/session',
    '@type': 'Talk',
    '@components': inherit ? { inherit } : {},
  }) as WithComponents;

describe('getEventRoot', () => {
  it('returns the event root that the content inherits its settings from', () => {
    const item = content({
      'collective.techevent.event_settings': {
        from: { '@id': 'http://localhost/event', title: 'Event' },
        data: {},
      },
    });
    expect(getEventRoot(item)).toBe('http://localhost/event');
  });

  it('returns an empty string without the behavior', () => {
    expect(getEventRoot(content())).toBe('');
    expect(getEventRoot(null)).toBe('');
    expect(getEventRoot(undefined)).toBe('');
  });
});

describe('getEventSettingsBehavior', () => {
  it('returns the inherited behavior with its data', () => {
    const behavior = {
      from: { '@id': 'http://localhost/event', title: 'Event' },
      data: { start: '2026-05-01' },
    };
    const item = content({ 'collective.techevent.event_settings': behavior });
    expect(getEventSettingsBehavior(item)).toEqual(behavior);
  });
});
