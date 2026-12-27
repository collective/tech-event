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
        fields: ['title', 'layout', 'levels', 'href', 'label'],
      },
    ],
    properties: {
      title: {
        title: translate('Title'),
        default: '',
      },
      layout: {
        title: translate('Layout'),
        choices: [
          ['wall', translate('Wall: a row for each level')],
          [
            'featured',
            translate('Featured: the top level with its description'),
          ],
          ['strip', translate('Strip: logos only')],
        ],
        default: 'wall',
        noValueOption: false,
      },
      levels: {
        title: translate('Levels to show'),
        description: translate('Without a choice, every level shows.'),
        isMulti: true,
        default: [],
        widget: 'sponsorLevels',
      },
      href: {
        title: translate('Link target'),
        widget: 'object_browser',
        mode: 'link',
        selectedItemAttrs: ['Title', 'Description', '@type'],
        allowExternals: true,
      },
      label: {
        title: translate('Link text'),
        description: translate(
          'Without a text: “Become a sponsor”, or “All sponsors” in the strip.',
        ),
      },
    },
    required: [],
  };
}
