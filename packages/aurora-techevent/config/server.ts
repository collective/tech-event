import type { ConfigType } from '@plone/registry';
import { clientEndpoints } from '../client';

/**
 * The server-only configuration of the tech event: the registration endpoints
 * on the Plone client of each request, for the resource routes in
 * `config/routes.ts`. Aurora loads it on the server, so the browser never
 * calls the REST API with the user's token.
 *
 * @param config The Plone registry configuration of the server.
 * @returns The same configuration, with the endpoints registered.
 */
export default function install(config: ConfigType) {
  config.registerUtility({
    name: '@plone-collective/aurora-techevent',
    type: 'clientEndpoints',
    method: () => clientEndpoints,
  });

  return config;
}
