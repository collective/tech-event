import type { ConfigType } from '@plone/registry';

import installBlocks from './config/blocks';
import installReducers from './config/reducers';
import installRoutes from './config/routes';
import installSettings from './config/settings';
import installToolbar from './config/toolbar';
import installViews from './config/views';
import installWidgets from './config/widgets';
// The styles that the Aurora add-on uses too. The shared values come first.
import '@plone-collective/techevent/styles/tokens.css';
import '@plone-collective/techevent/styles/schedule.css';
import '@plone-collective/techevent/styles/sessions.css';
import '@plone-collective/techevent/styles/presenters.css';
import '@plone-collective/techevent/styles/listing.css';
import '@plone-collective/techevent/styles/sponsors.css';
import '@plone-collective/techevent/styles/showcase.css';
import '@plone-collective/techevent/styles/registration.css';
import '@plone-collective/techevent/styles/editor.css';
// The other styles, for a theme that doesn't load `theme/_main.scss` itself.
import './theme/standalone.scss';

export function applyConfig(config: ConfigType) {
  installSettings(config);
  installBlocks(config);
  installReducers(config);
  installRoutes(config);
  installToolbar(config);
  installViews(config);
  installWidgets(config);
  return config;
}

export default applyConfig;
