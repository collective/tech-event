import type { ConfigType } from '@plone/registry';
import installSettings from './config/settings';

/**
 * Plone Aurora add-on of the tech event: the blocks, the views and the
 * settings of the Volto add-on, with the same data.
 */
export default function install(config: ConfigType) {
  installSettings(config);

  return config;
}
