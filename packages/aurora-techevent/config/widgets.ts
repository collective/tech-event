import type { ConfigType } from '@plone/registry';
import { EventDaysWidget } from '../components/Widgets/EventDaysWidget';

/**
 * The widgets of the tech event: the days of the event, chosen from the
 * schedule of the site.
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the widgets of the add-on.
 */
export default function install(config: ConfigType) {
  config.registerWidget({
    key: 'widget',
    definition: { eventDays: EventDaysWidget },
  });
  return config;
}
