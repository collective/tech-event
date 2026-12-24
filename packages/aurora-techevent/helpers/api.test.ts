import config from '@plone/registry';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { toAppPath, toLinkHref } from './api';

const apiPath = 'http://localhost:8080/Plone';

describe('toAppPath', () => {
  beforeEach(() => {
    config.settings.apiPath = apiPath;
  });
  afterEach(() => {
    Reflect.deleteProperty(config.settings, 'apiPath');
  });

  it('cuts the configured site URL off a URL of the site', () => {
    expect(toAppPath(`${apiPath}/schedule/2025-07-31/registration`)).toBe(
      '/schedule/2025-07-31/registration',
    );
  });

  it('gives the root of the site for the site URL itself', () => {
    expect(toAppPath(apiPath)).toBe('/');
  });

  it('follows the configured site URL, not a fixed prefix', () => {
    config.settings.apiPath = 'https://conference.example.org/site';
    expect(
      toAppPath('https://conference.example.org/site/sponsor-us/gold'),
    ).toBe('/sponsor-us/gold');
  });

  it('keeps a URL that is not under the site', () => {
    expect(toAppPath('https://example.org/Plone/partner')).toBe(
      'https://example.org/Plone/partner',
    );
    expect(toAppPath(`${apiPath}-other/page`)).toBe(`${apiPath}-other/page`);
  });
});

describe('toLinkHref', () => {
  afterEach(() => {
    Reflect.deleteProperty(config.settings, 'apiPath');
  });

  it('leaves external addresses as they are', () => {
    config.settings.apiPath = apiPath;
    expect(toLinkHref('https://example.org/partner')).toBe(
      'https://example.org/partner',
    );
  });

  it('keeps the URL when the app has no site URL configured', () => {
    expect(toLinkHref(`${apiPath}/schedule`)).toBe(`${apiPath}/schedule`);
  });
});
