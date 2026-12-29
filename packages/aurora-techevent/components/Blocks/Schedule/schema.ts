import type { JSONSchema } from '@plone/types';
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
        fields: [
          'title',
          'displayDayIndex',
          'filterByDay',
          'showPresenterPicture',
          'showPresenterDescription',
        ],
      },
    ],
    properties: {
      title: {
        title: translate('Title'),
        default: '',
      },
      displayDayIndex: {
        title: translate('Display Headline?'),
        // The page shows the weekday until an editor turns this on, and the form
        // of Aurora shows a default as if it were stored
        default: false,
        type: 'boolean',
      },
      showPresenterPicture: {
        title: translate('Show presenter picture'),
        // As for the headline: the form shows a default as if it were stored
        default: false,
        type: 'boolean',
      },
      showPresenterDescription: {
        title: translate('Show presenter description'),
        default: false,
        type: 'boolean',
      },
      filterByDay: {
        title: translate('Filter by Day'),
        description: translate(
          'With no day selected, the block shows them all.',
        ),
        isMulti: true,
        default: [],
        widget: 'eventDays',
      },
    },
    required: [],
  };
}
