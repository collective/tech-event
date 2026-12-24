import type { ConfigType } from '@plone/registry';

/**
 * Settings of the tech event add-on. Aurora and Volto read the same content
 * settings, so a site keeps its data when it moves between the two frontends.
 *
 * The add-on adds Brazilian Portuguese to the languages of the app, with the
 * catalog in `locales/pt-BR`, which translates the same messages as the Volto
 * add-on's `pt_BR` catalog.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration.
 */
export default function install(config: ConfigType) {
  const languages = new Set<string>(config.settings.supportedLanguages ?? ['en']);
  languages.add('pt-BR');
  config.settings.supportedLanguages = [...languages];
  return config;
}
