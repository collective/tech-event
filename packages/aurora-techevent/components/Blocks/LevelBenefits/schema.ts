import type { JSONSchema } from '@plone/types';

/**
 * The settings of the level benefits block: its heading and the title of its
 * table, as the Volto block has them.
 *
 * @returns The JSON schema of the block.
 */
export function levelBenefitsSchema(): JSONSchema {
  return {
    title: 'Level benefits',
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
