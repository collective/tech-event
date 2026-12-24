import type { JSONSchema } from '@plone/types';

/**
 * The settings of the schedule block: its title, whether the days are
 * numbered, and the dates to show. The same fields as the Volto block; an
 * empty date list shows every day.
 *
 * @returns The JSON schema of the block.
 */
export function scheduleSchema(): JSONSchema {
  return {
    title: 'Schedule',
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['title', 'displayDayIndex', 'filterByDay'],
      },
    ],
    properties: {
      title: {
        title: 'Title',
        default: '',
      },
      displayDayIndex: {
        title: 'Show the number of each day',
        default: true,
        type: 'boolean',
      },
      filterByDay: {
        title: 'Days to show (YYYY-MM-DD, empty for all)',
        isMulti: true,
        default: [],
      },
    },
    required: [],
  };
}
