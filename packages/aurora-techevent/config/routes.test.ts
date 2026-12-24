import type { ConfigType } from '@plone/registry';
import { describe, expect, it } from 'vitest';
import installRoutes from './routes';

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
    const resources = registeredRoutes().filter((entry) => entry.type === 'prefix');
    expect(resources.map((entry) => entry.path)).toEqual([
      '@techevent-registration',
      '@techevent-registration-cancel',
      '@techevent-registration-verify',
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

  it('registers the verification and desk pages at the Volto paths, with their own ids', () => {
    const pages = registeredRoutes().filter((entry) => entry.type === 'route');
    expect(pages.map((entry) => entry.path)).toEqual([
      'registration/verify',
      ':event/registration/verify',
      'manage-registrations',
      ':container/manage-registrations',
    ]);
    const ids = pages.map((entry) => (entry.options as { id: string }).id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const page of pages) {
      expect(String(page.file)).toMatch(
        /^@plone-collective\/aurora-techevent\/routes\/[A-Za-z]+Page\.tsx$/,
      );
    }
  });
});
