import messages from '@plone-collective/volto-techevent/messages';
import type { SponsorsSchemaArgs } from '@plone-collective/volto-techevent/components/Sponsors/types';
import type { SponsorLevel } from '@plone-collective/techevent/types/sponsors';
import type { JSONSchema } from '@plone/types';

/** The arguments of the schema: `Data.tsx` adds the levels of the event. */
export type SponsorsShowcaseSchemaArgs = SponsorsSchemaArgs & {
  levels?: SponsorLevel[];
};

export const sponsorsShowcaseSchema = (
  props: SponsorsShowcaseSchemaArgs,
): JSONSchema => {
  const { intl, levels = [] } = props;

  return {
    title: intl.formatMessage(messages.sponsorsShowcaseBlockTitle),
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: ['title', 'layout', 'levels', 'href', 'label'],
      },
    ],
    properties: {
      title: {
        title: intl.formatMessage(messages.title),
        default: '',
      },
      layout: {
        title: intl.formatMessage(messages.layout),
        choices: [
          ['wall', intl.formatMessage(messages.layoutWall)],
          ['featured', intl.formatMessage(messages.layoutFeatured)],
          ['strip', intl.formatMessage(messages.layoutStrip)],
        ],
        default: 'wall',
        noValueOption: false,
      },
      levels: {
        title: intl.formatMessage(messages.levelsToShow),
        description: intl.formatMessage(messages.levelsToShowHelp),
        isMulti: true,
        default: [],
        choices: levels.map(({ id, title }) => [id, title]),
      },
      href: {
        title: intl.formatMessage(messages.linkTarget),
        widget: 'object_browser',
        mode: 'link',
        selectedItemAttrs: ['Title', 'Description', '@type'],
        allowExternals: true,
      },
      label: {
        title: intl.formatMessage(messages.linkText),
        description: intl.formatMessage(messages.linkTextHelp),
      },
    },
    required: [],
  };
};
