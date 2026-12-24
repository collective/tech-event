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

  // The pages: the verification link, and the desk
  config.registerRoute({
    type: 'route',
    path: VERIFY_ROUTE.slice(1),
    file: `${PACKAGE}/routes/verifyPage.tsx`,
    options: { id: 'techevent-registration-verify' },
  });
  config.registerRoute({
    type: 'route',
    path: `:event${VERIFY_ROUTE}`,
    file: `${PACKAGE}/routes/verifyPage.tsx`,
    options: { id: 'techevent-registration-verify-event' },
  });
  config.registerRoute({
    type: 'route',
    path: MANAGE_ROUTE.slice(1),
    file: `${PACKAGE}/routes/manageRegistrationsPage.tsx`,
    options: { id: 'techevent-manage-registrations' },
  });
  config.registerRoute({
    type: 'route',
    path: `:container${MANAGE_ROUTE}`,
    file: `${PACKAGE}/routes/manageRegistrationsPage.tsx`,
    options: { id: 'techevent-manage-registrations-container' },
  });

  return config;
}
