import { describe, it, expect } from 'vitest';
import { sponsorsEndpoint } from './sponsors';

describe('sponsorsEndpoint', () => {
  it('appends @sponsors to the event root', () => {
    expect(sponsorsEndpoint('http://localhost/event')).toBe(
      'http://localhost/event/@sponsors',
    );
  });

  it('drops a trailing slash of the event root', () => {
    expect(sponsorsEndpoint('http://localhost/event/')).toBe(
      'http://localhost/event/@sponsors',
    );
  });
});
