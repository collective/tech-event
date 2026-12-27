import type { ConfigType } from '@plone/registry';
import { DataGridList } from '../components/Widgets/DataGridList';
import { EventDaysWidget } from '../components/Widgets/EventDaysWidget';
import { SponsorLevelsWidget } from '../components/Widgets/SponsorLevelsWidget';

/**
 * The widgets of the tech event: the days of the event, chosen from the
 * schedule of the site, the sponsor levels of the event, and the lists of objects of the content types
 * (`dataGridList`, the name the backend schemas use).
 *
 * @param config The Plone registry configuration of the app.
 * @returns The same configuration, with the widgets of the add-on.
 */
export default function install(config: ConfigType) {
  config.registerWidget({
    key: 'widget',
    definition: {
      eventDays: EventDaysWidget,
      sponsorLevels: SponsorLevelsWidget,
      dataGridList: DataGridList,
    },
  });
  return config;
}
