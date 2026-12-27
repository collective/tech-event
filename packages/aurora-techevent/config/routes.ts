import type { ConfigType } from '@plone/registry';
import { REGISTRATION_ROUTES } from '../constants/registration';
import { MANAGE_ROUTE, VERIFY_ROUTE } from '../helpers/registration';

const PACKAGE = '@plone-collective/aurora-techevent';

/**
 * The routes of the tech event:
 *
 * - the resource routes that the registration calls from the browser. They
 *   use the Plone client of the request, so the browser never calls the REST
 *   API with the user's token. Their names start with a single `@`, which
 *   keeps Aurora from loading the content of their path.
 * - the pages of the emailed verification link and of the registration desk,
 *   below the site root and below an event root (one level deep, the usual
 *   place of an Attendees container). Their paths are the Volto ones, so the
 *   links of the emails and the content keep working.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the routes registered.
 */
export default function install(config: ConfigType) {
  config.registerRoute({
    type: 'prefix',
    path: REGISTRATION_ROUTES.registration,
    children: [
      {
        type: 'route',
        path: '*',
        file: `${PACKAGE}/routes/registration.ts`,
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: REGISTRATION_ROUTES.cancel,
    children: [
      {
        type: 'route',
        path: '*',
        file: `${PACKAGE}/routes/registrationCancel.ts`,
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: REGISTRATION_ROUTES.verify,
    children: [
      {
        type: 'route',
        path: '*',
        file: `${PACKAGE}/routes/registrationVerify.ts`,
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: REGISTRATION_ROUTES.eventRoot,
    children: [
      {
        type: 'route',
        path: '*',
        file: `${PACKAGE}/routes/eventRoot.ts`,
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: REGISTRATION_ROUTES.attendees,
    children: [
      {
        type: 'route',
        path: '*',
        file: `${PACKAGE}/routes/attendees.ts`,
      },
    ],
  });
  config.registerRoute({
    type: 'prefix',
    path: REGISTRATION_ROUTES.transition,
    children: [
      {
        type: 'route',
        path: '*',
        file: `${PACKAGE}/routes/transition.ts`,
      },
    ],
  });

  // The pages: the verification link, and the desk, at any depth below the
  // site root (React Router only takes a splat at the end of a path, so each
  // depth is its own route). They are inside the layout of the public pages,
  // which gives them the document, the header, the styles and the scripts.
  config.registerRoute({
    type: 'layout',
    file: '@plone/publicui/routes/index.tsx',
    options: { id: 'techevent-pages' },
    children: [
      ...pagePaths(VERIFY_ROUTE).map(({ path, depth }) => ({
        type: 'route' as const,
        path,
        file: `${PACKAGE}/routes/verifyPage.tsx`,
        options: { id: `techevent-registration-verify-${depth}` },
      })),
      ...pagePaths(MANAGE_ROUTE).map(({ path, depth }) => ({
        type: 'route' as const,
        path,
        file: `${PACKAGE}/routes/manageRegistrationsPage.tsx`,
        options: { id: `techevent-manage-registrations-${depth}` },
      })),
    ],
  });

  return config;
}

/** The deepest event or container folder the pages are matched below. */
export const MAX_PAGE_DEPTH = 5;

/**
 * The paths of a page below the site root, at each depth up to
 * {@link MAX_PAGE_DEPTH}: `registration/verify`, `:level1/registration/verify`,
 * `:level1/:level2/registration/verify`, and so on.
 *
 * @param route - The page's path, such as {@link VERIFY_ROUTE}.
 * @returns The route path and the depth of each pattern.
 */
export function pagePaths(route: string): { path: string; depth: number }[] {
  const paths: { path: string; depth: number }[] = [];
  for (let depth = 0; depth <= MAX_PAGE_DEPTH; depth++) {
    const params = Array.from({ length: depth }, (_, i) => `:level${i + 1}`);
    paths.push({ path: [...params, route.slice(1)].join('/'), depth });
  }
  return paths;
}
