import type { ConfigType } from '@plone/registry';

/**
 * Settings of the tech event add-on. Aurora and Volto read the same content
 * settings, so a site keeps its data when it moves between the two frontends.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration.
 */
export default function install(config: ConfigType) {
  return config;
}
