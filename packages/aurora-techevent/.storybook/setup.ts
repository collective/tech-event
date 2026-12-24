/**
 * What the add-on's components need to render in the Storybook, as the app
 * gives it to them: the add-on's settings in the registry, and the site the
 * app reads its content from. The Aurora app's Storybook imports this module
 * once, in its preview.
 */
import config from '@plone/registry';
import installSettings from '../config/settings';
import './api';

/** The site of the stories: its content is the one of the fixtures. */
export const SITE_URL = 'http://localhost:8080/Plone';

if (!config.settings) config.set('settings', {});
config.settings.apiPath = SITE_URL;
installSettings(config);
