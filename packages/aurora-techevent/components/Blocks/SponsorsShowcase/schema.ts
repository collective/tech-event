import type { JSONSchema } from '@plone/types';

/**
 * The settings of the sponsors showcase block, as the sidebar form shows them.
 * The same fields as the Volto block, so the data is the same in both frontends.
 *
 * @returns The JSON schema of the block.
 */
export function sponsorsShowcaseSchema(): JSONSchema {
  return {
    title: 'Packages and Sponsors',
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['title'],
      },
    ],
    properties: {
      title: {
        title: 'Title',
        default: '',
      },
    },
    required: [],
  };
}
