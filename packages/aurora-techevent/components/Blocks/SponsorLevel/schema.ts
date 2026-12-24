import type { JSONSchema } from '@plone/types';

/**
 * The settings of the sponsor level block: the title of the level, and an
 * optional call to action. The same fields as the Volto block.
 *
 * @returns The JSON schema of the block.
 */
export function sponsorLevelSchema(): JSONSchema {
  return {
    title: 'Sponsor level',
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['title'],
      },
      {
        id: 'cta',
        title: 'CTA',
        fields: ['displayCTA', 'href', 'label'],
      },
    ],
    properties: {
      title: {
        title: 'Title',
      },
      href: {
        title: 'Call to action link',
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
        title: 'Display the call to action',
        type: 'boolean',
      },
      label: {
        title: 'Call to action label',
      },
    },
    required: [],
  };
}
