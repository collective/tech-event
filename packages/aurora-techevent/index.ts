import type { ConfigType } from '@plone/registry';
import installBlocks from './config/blocks';
import installRoutes from './config/routes';
import installSettings from './config/settings';
import installViews from './config/views';
import installWidgets from './config/widgets';

/**
 * Plone Aurora add-on of the tech event: the blocks, the views, the settings
 * and the routes of the Volto add-on, with the same data. The registration
 * reads and writes through the resource routes of the add-on, so the user's
 * token stays on the server (see `config/server.ts`).
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the add-on installed.
 */
export default function install(config: ConfigType) {
  installSettings(config);
  installBlocks(config);
  installViews(config);
  installWidgets(config);
  installRoutes(config);

  return config;
}
