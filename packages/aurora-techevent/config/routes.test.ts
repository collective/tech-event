import type { ConfigType } from '@plone/registry';
import { describe, expect, it } from 'vitest';
import installRoutes, { MAX_PAGE_DEPTH } from './routes';

/** The route entries that the install registers, in order. */
function registeredRoutes() {
  const entries: Record<string, unknown>[] = [];
  const config = {
    registerRoute: (entry: Record<string, unknown>) => entries.push(entry),
  } as unknown as ConfigType;
  installRoutes(config);
  return entries;
}

describe('installRoutes', () => {
  it('registers the resource routes under single-@ names, with a catch-all child', () => {
    const resources = registeredRoutes().filter(
      (entry) => entry.type === 'prefix',
    );
    expect(resources.map((entry) => entry.path)).toEqual([
      '@techevent-registration',
      '@techevent-registration-cancel',
      '@techevent-registration-verify',
      '@techevent-event-root',
      '@techevent-attendees',
      '@techevent-transition',
    ]);
    for (const entry of resources) {
      expect(String(entry.path)).toMatch(/^@(?!@)/);
      const [child] = entry.children as Record<string, unknown>[];
      expect(child).toMatchObject({ type: 'route', path: '*' });
      expect(String(child.file)).toMatch(
        /^@plone-collective\/aurora-techevent\/routes\/[A-Za-z]+\.ts$/,
      );
    }
  });

  it('registers the verification and desk pages at any depth up to the maximum', () => {
    const [layout, ...others] = registeredRoutes().filter(
      (entry) => entry.type !== 'prefix',
    );
    // Without a layout, a page has no document, and no script runs
    expect(others).toEqual([]);
    expect(layout).toMatchObject({
      type: 'layout',
      file: '@plone/publicui/routes/index.tsx',
      options: { id: 'techevent-pages' },
    });
    const pages = layout.children as Record<string, unknown>[];
    const verify = pages.filter((entry) =>
      String(entry.path).endsWith('registration/verify'),
    );
    const manage = pages.filter((entry) =>
      String(entry.path).endsWith('manage-registrations'),
    );
    expect(verify.map((entry) => entry.path)).toEqual([
      'registration/verify',
      ':level1/registration/verify',
      ':level1/:level2/registration/verify',
      ':level1/:level2/:level3/registration/verify',
      ':level1/:level2/:level3/:level4/registration/verify',
      ':level1/:level2/:level3/:level4/:level5/registration/verify',
    ]);
    expect(manage).toHaveLength(MAX_PAGE_DEPTH + 1);
    expect(pages).toHaveLength(2 * (MAX_PAGE_DEPTH + 1));
    const ids = pages.map((entry) => (entry.options as { id: string }).id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const page of pages) {
      expect(String(page.file)).toMatch(
        /^@plone-collective\/aurora-techevent\/routes\/[A-Za-z]+Page\.tsx$/,
      );
    }
  });
});
