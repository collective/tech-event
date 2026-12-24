import type { ConfigType } from '@plone/registry';
import installBlocks from './config/blocks';
import installSettings from './config/settings';
import installViews from './config/views';
import installWidgets from './config/widgets';

/**
 * Plone Aurora add-on of the tech event: the blocks, the views and the
 * settings of the Volto add-on, with the same data.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the add-on installed.
 */
export default function install(config: ConfigType) {
  installSettings(config);
  installBlocks(config);
  installViews(config);
  installWidgets(config);

  return config;
}
