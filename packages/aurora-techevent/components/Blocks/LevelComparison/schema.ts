import type { JSONSchema } from '@plone/types';

/**
 * The settings of the level comparison block: its heading and the title of its
 * table, as the Volto block has them.
 *
 * @returns The JSON schema of the block.
 */
export function levelComparisonSchema(): JSONSchema {
  return {
    title: 'Level comparison',
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['title', 'tableTitle'],
      },
    ],
    properties: {
      title: {
        title: 'Heading',
      },
      tableTitle: {
        title: 'Title',
      },
    },
    required: [],
  };
}
