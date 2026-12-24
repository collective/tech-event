import type { JSONSchema } from '@plone/types';
import { translate } from '../../../helpers/i18n';

/**
 * The settings of the sponsors showcase block, as the sidebar form shows them.
 * The same fields as the Volto block, so the data is the same in both frontends.
 *
 * @returns The JSON schema of the block.
 */
export function sponsorsShowcaseSchema(): JSONSchema {
  return {
    title: translate('Packages & Sponsors'),
    fieldsets: [
      {
        id: 'default',
        title: translate('Default'),
        fields: ['title'],
      },
    ],
    properties: {
      title: {
        title: translate('Title'),
        default: '',
      },
    },
    required: [],
  };
}
