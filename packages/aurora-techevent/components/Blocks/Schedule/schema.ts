import type { JSONSchema } from '@plone/types';
import { eventDayChoices } from '../../../helpers/eventDays';
import { translate } from '../../../helpers/i18n';

/**
 * The settings of the schedule block: its title, whether the days are
 * numbered, and the dates to show. The same fields as the Volto block; an
 * empty date list shows every day.
 *
 * @returns The JSON schema of the block.
 */
export function scheduleSchema(): JSONSchema {
  return {
    title: translate('Schedule Block'),
    fieldsets: [
      {
        id: 'default',
        title: translate('Default'),
        fields: ['title', 'displayDayIndex', 'filterByDay'],
      },
    ],
    properties: {
      title: {
        title: translate('Title'),
        default: '',
      },
      displayDayIndex: {
        title: translate('Display Headline?'),
        default: true,
        type: 'boolean',
      },
      filterByDay: {
        title: translate('Filter by Day'),
        isMulti: true,
        default: [],
        choices: eventDayChoices(),
      },
    },
    required: [],
  };
}
