import { addStyling } from '@plone/volto/helpers/Extensions/withBlockSchemaEnhancer';
import { formatFullDay } from '@plone-collective/techevent/helpers/scheduleLayout';
import messages from '@plone-collective/volto-techevent/messages';
import type { IntlShape } from 'react-intl';
import type { JSONSchema } from '@plone/types';

export interface ScheduleSchemaArgs {
  intl: IntlShape;
  days?: string[];
}

export const scheduleSchema = (props: ScheduleSchemaArgs): JSONSchema => {
  const { intl, days } = props;

  const daysChoices = (days ?? []).map((day) => [
    day,
    formatFullDay(day, intl.locale),
  ]);

  const schema: JSONSchema = {
    title: intl.formatMessage(messages.scheduleBlockTitle),
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: [
          'title',
          'displayDayIndex',
          'filterByDay',
          'showPresenterPicture',
          'showPresenterDescription',
        ],
      },
    ],
    properties: {
      title: {
        title: intl.formatMessage(messages.title),
        default: '',
      },
      displayDayIndex: {
        title: props.intl.formatMessage(messages.displayMenuHeadline),
        default: true,
        type: 'boolean',
      },
      showPresenterPicture: {
        title: intl.formatMessage(messages.showPresenterPicture),
        default: false,
        type: 'boolean',
      },
      showPresenterDescription: {
        title: intl.formatMessage(messages.showPresenterDescription),
        default: false,
        type: 'boolean',
      },
      filterByDay: {
        title: props.intl.formatMessage(messages.filterByDay),
        description: intl.formatMessage(messages.filterByDayHelp),
        isMulti: true,
        default: [],
        choices: daysChoices,
      },
    },
    required: [],
  };

  addStyling({ schema, intl });

  // Add alignment option under styles
  if (schema.properties.styles?.schema) {
    schema.properties.styles.schema.properties['align:noprefix'] = {
      widget: 'blockAlignment',
      title: intl.formatMessage(messages.align),
      default: 'left',
    };
    schema.properties.styles.schema.fieldsets[0].fields = ['align:noprefix'];
  }

  return schema;
};
