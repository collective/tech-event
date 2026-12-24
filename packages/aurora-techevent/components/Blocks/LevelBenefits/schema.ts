import type { JSONSchema } from '@plone/types';
import { translate } from '../../../helpers/i18n';

/**
 * The settings of the level benefits block: its heading and the title of its
 * table, as the Volto block has them.
 *
 * @returns The JSON schema of the block.
 */
export function levelBenefitsSchema(): JSONSchema {
  return {
    title: translate('Package Benefits'),
    fieldsets: [
      {
        id: 'default',
        title: translate('Default'),
        fields: ['title', 'tableTitle'],
      },
    ],
    properties: {
      title: {
        title: translate('Heading'),
      },
      tableTitle: {
        title: translate('Title'),
      },
    },
    required: [],
  };
}
