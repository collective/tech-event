import { describe, expect, it } from 'vitest';
import { contextFromPath, formatClosesAt, resourceUrl } from './registration';

describe('resourceUrl', () => {
  it('appends the content path, without its slashes, to the resource route', () => {
    expect(resourceUrl('@techevent-registration', '/event/')).toBe(
      '/@techevent-registration/event',
    );
    expect(resourceUrl('@techevent-attendees', '/event/attendees')).toBe(
      '/@techevent-attendees/event/attendees',
    );
  });

  it('ends the root of the site with a slash', () => {
    expect(resourceUrl('@techevent-registration', '/')).toBe(
      '/@techevent-registration/',
    );
  });
});

describe('contextFromPath', () => {
  it('gives the path before the page', () => {
    expect(
      contextFromPath('/event/registration/verify', '/registration/verify'),
    ).toBe('/event');
    expect(
      contextFromPath(
        '/event/attendees/manage-registrations',
        '/manage-registrations',
      ),
    ).toBe('/event/attendees');
  });

  it('gives the site root for a page at the root', () => {
    expect(
      contextFromPath('/registration/verify', '/registration/verify'),
    ).toBe('/');
    expect(
      contextFromPath('/manage-registrations', '/manage-registrations'),
    ).toBe('/');
  });
});

describe('formatClosesAt', () => {
  it('formats the end of registration as a date and a time', () => {
    const text = formatClosesAt('2026-06-01T18:00:00Z');
    expect(text).toMatch(/2026/);
    expect(text).not.toBe('');
  });

  it('gives nothing for an invalid date', () => {
    expect(formatClosesAt('not a date')).toBe('');
  });
});
