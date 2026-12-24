import type { JSONSchema } from '@plone/types';
import { translate } from '../../../helpers/i18n';

/**
 * The settings of the sponsor level block: the title of the level, and an
 * optional call to action. The same fields as the Volto block.
 *
 * @returns The JSON schema of the block.
 */
export function sponsorLevelSchema(): JSONSchema {
  return {
    title: translate('Sponsor Level'),
    fieldsets: [
      {
        id: 'default',
        title: translate('Default'),
        fields: ['title'],
      },
      {
        id: 'cta',
        title: translate('CTA'),
        fields: ['displayCTA', 'href', 'label'],
      },
    ],
    properties: {
      title: {
        title: translate('Title'),
      },
      href: {
        title: translate('Call to action link'),
        widget: 'object_browser',
        mode: 'link',
        selectedItemAttrs: [
          'Title',
          'head_title',
          'Description',
          'hasPreviewImage',
          'image_field',
          'image_scales',
          '@type',
        ],
        allowExternals: true,
      },
      displayCTA: {
        title: translate('Display CTA?'),
        type: 'boolean',
      },
      label: {
        title: translate('CTA Label'),
      },
    },
    required: [],
  };
}
