import type { JSONSchema } from '@plone/types';
import { translate } from '../../../helpers/i18n';

/**
 * The settings of the registration block: its title, and the label of the
 * button that opens the registration. The same fields as the Volto block.
 *
 * @returns The JSON schema of the block.
 */
export function registrationSchema(): JSONSchema {
  return {
    title: translate('Event Registration'),
    fieldsets: [
      {
        id: 'default',
        title: translate('Default'),
        fields: ['title', 'buttonLabel'],
      },
    ],
    properties: {
      title: {
        title: translate('Title'),
        default: '',
      },
      buttonLabel: {
        title: translate('Button label'),
        description: translate(
          'Shown on the button that opens the registration form.',
        ),
        default: '',
      },
    },
    required: [],
  };
}
